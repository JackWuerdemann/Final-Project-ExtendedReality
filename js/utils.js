/**
 * utils.js
 * Small shared helpers used by several components.
 * Exposed on window.Museum so every component file can use them.
 */
window.Museum = {

    /**
     * Show or hide a group of entities (e.g. a panel).
     * Hidden panels also get the class "off" on their clickable parts, so the
     * laser pointer ignores them (the raycasters only target ".clickable:not(.off)").
     */
    setShown: function (el, show) {
        el.object3D.visible = show;
        el.querySelectorAll('.clickable, .blocker').forEach(function (child) {
            child.classList.toggle('off', !show);
        });
        if (el.classList.contains('clickable') || el.classList.contains('blocker')) {
            el.classList.toggle('off', !show);
        }
        Museum.refreshRaycasters();
    },

    /** Ask every raycaster (mouse + both controllers) to re-read its target list. */
    refreshRaycasters: function () {
        document.querySelectorAll('[raycaster]').forEach(function (el) {
            var rc = el.components.raycaster;
            if (rc) { rc.refreshObjects(); }
        });
    },

    /** Play a one-shot sound entity by id (restarts it if already playing). */
    play: function (id) {
        var el = document.getElementById(id);
        if (!el || !el.components.sound) { return; }
        el.components.sound.playSound();
    },

    /**
     * Run fn once the entity has fully loaded. ("loaded" events from child
     * entities bubble up, so we check the event really came from el itself.)
     */
    whenLoaded: function (el, fn) {
        if (el.hasLoaded) { fn(); return; }
        el.addEventListener('loaded', function handler(evt) {
            if (evt.target !== el) { return; }
            el.removeEventListener('loaded', handler);
            fn();
        });
    },

    /** Read the current accessibility settings from the museum-manager. */
    settings: function () {
        var scene = document.querySelector('a-scene');
        var mgr = scene && scene.components['museum-manager'];
        return mgr ? mgr.state : { highContrast: false, largeText: false };
    }
};
