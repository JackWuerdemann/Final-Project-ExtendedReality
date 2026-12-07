/**
 * museum-manager
 * Lives on <a-scene>. The "brain" of the experience:
 *   - Welcome / instructions screens and starting the tour
 *   - Settings menu (high contrast, large text, lights, sound)
 *   - Tracks which exhibits have been discovered and celebrates completion
 *
 * Other components talk to it with events:
 *   ui-action          { action }  from ui-button
 *   exhibit-discovered { title }   from exhibit
 * and it broadcasts:
 *   settings-changed   (state)     to a11y + ui-button
 */
AFRAME.registerComponent('museum-manager', {

    init: function () {
        this.state = {
            started: false,
            highContrast: false,
            largeText: false,
            lightsOn: true,
            soundOn: true,
            found: [],
            total: 0
        };

        this.onAction = this.onAction.bind(this);
        this.onDiscovered = this.onDiscovered.bind(this);
        this.onKey = this.onKey.bind(this);

        this.el.addEventListener('ui-action', this.onAction);
        this.el.addEventListener('exhibit-discovered', this.onDiscovered);
        window.addEventListener('keydown', this.onKey);

        var self = this;
        Museum.whenLoaded(this.el, function () {
            self.state.total = document.querySelectorAll('[exhibit]').length;
            self.setText('hud-text', 'Artifacts found 0 / ' + self.state.total);

            // X or Y on the left controller toggles the menu
            var left = document.getElementById('leftHand');
            left.addEventListener('xbuttondown', function () { self.toggleMenu(); });
            left.addEventListener('ybuttondown', function () { self.toggleMenu(); });

            Museum.setShown(document.getElementById('instructions'), false);
            Museum.setShown(document.getElementById('menu'), false);
        });
    },

    remove: function () {
        window.removeEventListener('keydown', this.onKey);
    },

    onKey: function (evt) {
        if (evt.key === 'm' || evt.key === 'M') { this.toggleMenu(); }
    },

    /** Route button presses to the right behaviour. */
    onAction: function (evt) {
        var s = this.state;
        switch (evt.detail.action) {
            case 'start':             this.startTour(); break;
            case 'show-instructions': this.swapPanels('welcome', 'instructions'); break;
            case 'back-to-welcome':   this.swapPanels('instructions', 'welcome'); break;
            case 'toggle-menu':       this.toggleMenu(); break;

            case 'toggle-contrast':
                s.highContrast = !s.highContrast;
                this.setLabel('btn-contrast', 'High Contrast', s.highContrast);
                this.broadcast();
                break;

            case 'toggle-text':
                s.largeText = !s.largeText;
                this.setLabel('btn-text', 'Large Text', s.largeText);
                this.broadcast();
                break;

            case 'toggle-lights':
                s.lightsOn = !s.lightsOn;
                this.setLabel('btn-lights', 'Gallery Lights', s.lightsOn);
                document.querySelectorAll('.gallery-light').forEach(function (l) {
                    l.setAttribute('light', 'intensity', s.lightsOn ? 1.2 : 0);
                });
                break;

            case 'toggle-sound':
                s.soundOn = !s.soundOn;
                this.setLabel('btn-sound', 'Sound', s.soundOn);
                if (this.el.audioListener) {
                    this.el.audioListener.setMasterVolume(s.soundOn ? 1 : 0);
                }
                break;
        }
    },

    startTour: function () {
        if (this.state.started) { return; }
        this.state.started = true;
        Museum.setShown(document.getElementById('welcome'), false);
        Museum.setShown(document.getElementById('instructions'), false);
        document.getElementById('hud').setAttribute('visible', true);

        // Browsers only allow audio after a user action - this click is it.
        document.querySelectorAll('.ambient-loop').forEach(function (el) {
            el.components.sound.playSound();
        });
    },

    swapPanels: function (hideId, showId) {
        Museum.setShown(document.getElementById(hideId), false);
        Museum.setShown(document.getElementById(showId), true);
    },

    toggleMenu: function () {
        var menu = document.getElementById('menu');
        Museum.setShown(menu, !menu.object3D.visible);
    },

    onDiscovered: function (evt) {
        var s = this.state;
        if (s.found.indexOf(evt.detail.title) !== -1) { return; }
        s.found.push(evt.detail.title);

        if (s.found.length === s.total) {
            this.setText('hud-text', 'All ' + s.total + ' artifacts found - the pharaohs would be proud!');
            Museum.play('snd-success');
        } else {
            this.setText('hud-text', 'Artifacts found ' + s.found.length + ' / ' + s.total);
        }
    },

    /* ---------- small helpers ---------- */

    broadcast: function () {
        this.el.emit('settings-changed', this.state);
    },

    setLabel: function (id, name, on) {
        document.getElementById(id).setAttribute('ui-button', 'label', name + (on ? ' (ON)' : ' (OFF)'));
    },

    setText: function (id, value) {
        document.getElementById(id).setAttribute('text', 'value', value);
    }
});
