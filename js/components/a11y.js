/**
 * a11y  (ACCESSIBILITY)
 * Put this on any UI text or panel background. It listens for the
 * "settings-changed" event from museum-manager and applies:
 *   - High contrast mode: pure black panels, bright yellow text
 *   - Large text mode:    the whole panel (background, text and buttons)
 *                         is scaled up 25%, so text never spills off the edge
 *
 * type: 'text'  -> entity has a text component (colour only)
 * type: 'panel' -> entity is a plane used as a panel background; its PARENT
 *                  group is the thing that gets scaled for large text
 */
AFRAME.registerComponent('a11y', {
    schema: {
        type: { type: 'string', default: 'text' }
    },

    LARGE_SCALE: 1.25,

    init: function () {
        this.base = null; // original look, captured on first apply
        this.onSettings = this.onSettings.bind(this);
        this.el.sceneEl.addEventListener('settings-changed', this.onSettings);

        // Apply current settings once the entity's other components exist
        // (matters for panels created after a setting was already changed).
        var self = this;
        Museum.whenLoaded(this.el, function () {
            self.onSettings({ detail: Museum.settings() });
        });
    },

    remove: function () {
        this.el.sceneEl.removeEventListener('settings-changed', this.onSettings);
    },

    /** Remember the designer's original colours/sizes so we can restore them. */
    captureBase: function () {
        if (this.data.type === 'text') {
            this.base = { color: this.el.getAttribute('text').color };
        } else {
            var m = this.el.getAttribute('material');
            this.base = {
                color: m.color,
                opacity: m.opacity,
                scale: this.el.parentEl.object3D.scale.x
            };
        }
    },

    onSettings: function (evt) {
        var s = evt.detail;
        if (!this.base) { this.captureBase(); }

        if (this.data.type === 'text') {
            this.el.setAttribute('text', 'color', s.highContrast ? '#ffff00' : this.base.color);
        } else {
            this.el.setAttribute('material', {
                color: s.highContrast ? '#000000' : this.base.color,
                opacity: s.highContrast ? 1 : this.base.opacity
            });
            var k = this.base.scale * (s.largeText ? this.LARGE_SCALE : 1);
            this.el.parentEl.object3D.scale.set(k, k, k);
        }
    }
});
