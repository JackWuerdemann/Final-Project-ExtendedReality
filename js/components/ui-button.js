/**
 * ui-button
 * a reusable VR button. Builds its own background plane + label.
 *   - Hover: changes colour and grows slightly (visual feedback)
 *   - Click: plays a click sound (audio feedback) and emits "ui-action"
 *            on the scene with { action } so museum-manager can respond.
 *
 * options:
 *   icon  - small picture shown on a white circle at the left of the label
 *   image - use a picture as the whole button instead of a coloured plane
 *
 * usage:
 *   <a-entity ui-button="label: How to Play; action: show-instructions; icon: #img-question"></a-entity>
 *   <a-entity ui-button="label: ; action: start; image: #img-start; width: 0.6; height: 0.3"></a-entity>
 */
AFRAME.registerComponent('ui-button', {
    schema: {
        label:  { type: 'string', default: '' },  // leave out for picture-only buttons
        action: { type: 'string', default: '' },
        width:  { type: 'number', default: 0.7 },
        height: { type: 'number', default: 0.14 },
        icon:   { type: 'string', default: '' },
        image:  { type: 'string', default: '' }
    },

    COLORS: {
        normal:   '#8a5a1c', // bronze, to suit the Egyptian theme
        hover:    '#ffb703',
        hcNormal: '#ffffff', // white buttons on black panels in high contrast
        hcHover:  '#ffff00'
    },

    init: function () {
        var el = this.el;
        var d = this.data;
        this.hovered = false;

        // background (this is the part the laser hits)
        el.setAttribute('geometry', { primitive: 'plane', width: d.width, height: d.height });
        if (d.image) {
            el.setAttribute('material', { src: d.image, shader: 'flat', transparent: true, alphaTest: 0.1 });
        } else {
            el.setAttribute('material', { color: this.COLORS.normal, shader: 'flat' });
        }
        el.classList.add('clickable');

        // optional icon on a white disc at the left
        var labelX = 0;
        if (d.icon) {
            var r = d.height * 0.4;
            var iconX = -d.width / 2 + r + 0.02;
            var disc = document.createElement('a-circle');
            disc.setAttribute('radius', r);
            disc.setAttribute('position', iconX + ' 0 0.003');
            disc.setAttribute('material', 'color: #ffffff; shader: flat');
            var img = document.createElement('a-image');
            img.setAttribute('src', d.icon);
            img.setAttribute('width', r * 1.7);
            img.setAttribute('height', r * 1.7);
            img.setAttribute('position', iconX + ' 0 0.006');
            img.setAttribute('material', 'transparent: true; alphaTest: 0.1');
            el.appendChild(disc);
            el.appendChild(img);
            labelX = r; // nudge the label right so it clears the icon
        }

        // label
        this.label = document.createElement('a-entity');
        this.label.setAttribute('position', labelX + ' 0 0.005');
        this.label.setAttribute('text', {
            value: d.label, align: 'center', color: '#ffffff',
            width: d.width * 1.3, wrapCount: 20
        });
        el.appendChild(this.label);

        // bind handlers
        this.onEnter = this.onEnter.bind(this);
        this.onLeave = this.onLeave.bind(this);
        this.onClick = this.onClick.bind(this);
        this.refresh = this.refresh.bind(this);
        el.addEventListener('mouseenter', this.onEnter);
        el.addEventListener('mouseleave', this.onLeave);
        el.addEventListener('click', this.onClick);
        el.sceneEl.addEventListener('settings-changed', this.refresh);
    },

    update: function (old) {
        // lets museum-manager change the label, e.g. "Sound (OFF)"
        if (this.label && old.label !== this.data.label) {
            this.label.setAttribute('text', 'value', this.data.label);
        }
    },

    remove: function () {
        this.el.sceneEl.removeEventListener('settings-changed', this.refresh);
    },

    onEnter: function () { this.hovered = true;  this.refresh(); },
    onLeave: function () { this.hovered = false; this.refresh(); },

    onClick: function (evt) {
        evt.stopPropagation(); // don't let the click fall through to things behind
        Museum.play('snd-click');
        this.el.sceneEl.emit('ui-action', { action: this.data.action });
    },

    /** redraw colours/scale based on hover + accessibility settings. */
    refresh: function () {
        var s = Museum.settings();
        var c = this.COLORS;
        var k = this.hovered ? 1.08 : 1;
        this.el.object3D.scale.set(k, k, k);

        if (this.data.image) {
            // picture buttons: tint slightly when pointed at
            this.el.setAttribute('material', 'color', this.hovered ? '#ffe08a' : '#ffffff');
            return;
        }

        var bg = s.highContrast
            ? (this.hovered ? c.hcHover : c.hcNormal)
            : (this.hovered ? c.hover : c.normal);
        var fg = s.highContrast ? '#000000' : '#ffffff';

        // (large text is handled by a11y scaling the whole panel.)
        this.el.setAttribute('material', 'color', bg);
        this.label.setAttribute('text', 'color', fg);
    }
});
