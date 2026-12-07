/**
 * ui-button
 * A reusable VR button. Builds its own background plane + label.
 *   - Hover: changes colour and grows slightly (visual feedback)
 *   - Click: plays a click sound (audio feedback) and emits "ui-action"
 *            on the scene with { action } so museum-manager can respond.
 *
 * Usage: <a-entity ui-button="label: Start; action: start; width: 0.7"></a-entity>
 */
AFRAME.registerComponent('ui-button', {
    schema: {
        label:  { type: 'string', default: 'Button' },
        action: { type: 'string', default: '' },
        width:  { type: 'number', default: 0.7 },
        height: { type: 'number', default: 0.14 }
    },

    COLORS: {
        normal:   '#2f6f9f',
        hover:    '#ffb703',
        hcNormal: '#ffffff', // white buttons on black panels in high contrast
        hcHover:  '#ffff00'
    },

    init: function () {
        var el = this.el;
        var d = this.data;
        this.hovered = false;

        // Background (this is the part the laser hits)
        el.setAttribute('geometry', { primitive: 'plane', width: d.width, height: d.height });
        el.setAttribute('material', { color: this.COLORS.normal, shader: 'flat' });
        el.classList.add('clickable');

        // Label
        this.label = document.createElement('a-entity');
        this.label.setAttribute('position', '0 0 0.005');
        this.label.setAttribute('text', {
            value: d.label, align: 'center', color: '#ffffff',
            width: d.width * 1.3, wrapCount: 20
        });
        el.appendChild(this.label);

        // Bind handlers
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
        // Lets museum-manager change the label, e.g. "Sound (OFF)"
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

    /** Redraw colours/scale based on hover + accessibility settings. */
    refresh: function () {
        var s = Museum.settings();
        var c = this.COLORS;
        var bg = s.highContrast
            ? (this.hovered ? c.hcHover : c.hcNormal)
            : (this.hovered ? c.hover : c.normal);
        var fg = s.highContrast ? '#000000' : '#ffffff';

        // (Large text is handled by a11y scaling the whole panel.)
        this.el.setAttribute('material', 'color', bg);
        this.label.setAttribute('text', 'color', fg);
        var k = this.hovered ? 1.06 : 1;
        this.el.object3D.scale.set(k, k, k);
    }
});
