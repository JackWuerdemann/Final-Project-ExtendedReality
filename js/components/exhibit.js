/**
 * exhibit
 * Turns an entity into an interactive museum exhibit.
 * Expects a child with class "model" (a glTF model or a group of shapes).
 *
 * Interactions:
 *   - Hover the model  -> a glowing ring appears on the plinth (visual feedback)
 *   - Click the model  -> info panel opens beside it, a chime plays from the
 *                         artifact's position (positional audio), and the
 *                         model slowly turns so you can see all sides
 *   - Click again      -> closes the panel and stops turning
 *   - First click      -> counts toward "Exhibits found" (emits exhibit-discovered)
 */
AFRAME.registerComponent('exhibit', {
    schema: {
        title: { type: 'string', default: 'Exhibit' },
        info:  { type: 'string', default: '' },
        sound: { type: 'string', default: '' }, // id of an <audio> asset, e.g. #snd-chime
        panelDistance: { type: 'number', default: 1.5 },  // how far to the side the info panel opens
        ringRadius:    { type: 'number', default: 1.0 },  // size of the hover ring
        ringHeight:    { type: 'number', default: 0.52 }  // height of the plinth top
    },

    init: function () {
        var el = this.el;
        this.isOpen = false;
        this.discovered = false;
        this.model = el.querySelector('.model');

        // The laser only hits entities that own a mesh. Placeholder shapes are
        // children of .model, so mark each of them clickable too. (A glTF model
        // puts its mesh on .model itself, which is already clickable.)
        this.model.querySelectorAll('*').forEach(function (part) {
            part.classList.add('clickable');
        });

        // Positional sound attached to the exhibit itself (interaction-triggered)
        if (this.data.sound) {
            el.setAttribute('sound', {
                src: this.data.sound, positional: true, volume: 1.5,
                refDistance: 1.5, rolloffFactor: 1.2
            });
        }

        this.buildHoverRing();
        this.buildPanel();

        this.onClick = this.onClick.bind(this);
        this.model.addEventListener('click', this.onClick);
        this.model.addEventListener('mouseenter', this.setHover.bind(this, true));
        this.model.addEventListener('mouseleave', this.setHover.bind(this, false));
    },

    /** Yellow ring on the pedestal top, shown while pointing at the exhibit. */
    buildHoverRing: function () {
        this.ring = document.createElement('a-ring');
        this.ring.setAttribute('radius-inner', this.data.ringRadius * 0.92);
        this.ring.setAttribute('radius-outer', this.data.ringRadius * 1.05);
        this.ring.setAttribute('rotation', '-90 0 0');
        this.ring.setAttribute('position', '0 ' + (this.data.ringHeight + 0.01) + ' 0');
        this.ring.setAttribute('material', 'color: #ffd166; shader: flat');
        this.ring.setAttribute('visible', false);
        this.el.appendChild(this.ring);
    },

    /** Info panel: title + description + close button. Hidden until clicked. */
    buildPanel: function () {
        var p = document.createElement('a-entity');
        p.innerHTML =
            '<a-plane class="panel blocker" a11y="type: panel" width="1.5" height="1.05" ' +
            '  material="color: #2b1a0e; opacity: 0.92; transparent: true"></a-plane>' +
            '<a-entity class="title" a11y="type: text" position="0 0.38 0.01" ' +
            '  text="align: center; width: 2.6; color: #ffd166"></a-entity>' +
            '<a-entity class="body" a11y="type: text" position="0 0.0 0.01" ' +
            '  text="align: left; width: 1.35; wrapCount: 38; color: #ffffff"></a-entity>' +
            '<a-entity ui-button="label: Close; action: none; width: 0.45" position="0 -0.38 0.02"></a-entity>';
        this.el.appendChild(p);
        this.panel = p;

        var self = this;
        Museum.whenLoaded(p, function () {
            p.querySelector('.title').setAttribute('text', 'value', self.data.title);
            p.querySelector('.body').setAttribute('text', 'value', self.data.info);
            p.querySelector('[ui-button]').addEventListener('click', function () { self.close(); });
            Museum.setShown(p, false);
        });
    },

    setHover: function (on) {
        this.ring.setAttribute('visible', on);
    },

    onClick: function () {
        if (this.isOpen) { this.close(); } else { this.open(); }
    },

    open: function () {
        this.isOpen = true;
        this.placePanel();
        Museum.setShown(this.panel, true);

        // Positional sound from the artifact itself
        if (this.el.components.sound) {
            this.el.components.sound.stopSound();
            this.el.components.sound.playSound();
        }

        // Slow turntable spin
        this.model.setAttribute('animation__spin', {
            property: 'rotation', from: '0 0 0', to: '0 360 0',
            dur: 12000, loop: true, easing: 'linear'
        });

        // Progress tracking (only the first time)
        if (!this.discovered) {
            this.discovered = true;
            this.el.sceneEl.emit('exhibit-discovered', { title: this.data.title });
        }
    },

    close: function () {
        this.isOpen = false;
        Museum.setShown(this.panel, false);
        this.model.removeAttribute('animation__spin');
        if (this.el.components.sound) { this.el.components.sound.stopSound(); }
    },

    /**
     * Put the panel to the right of the exhibit (as seen by the player),
     * at eye level, turned to face the player.
     */
    placePanel: function () {
        var camPos = new THREE.Vector3();
        var exPos = new THREE.Vector3();
        this.el.sceneEl.camera.el.object3D.getWorldPosition(camPos);
        this.el.object3D.getWorldPosition(exPos);

        var toCam = camPos.clone().sub(exPos);
        toCam.y = 0;
        toCam.normalize();
        var right = new THREE.Vector3(toCam.z, 0, -toCam.x); // player's right-hand side

        var world = exPos.clone()
            .add(right.multiplyScalar(this.data.panelDistance))
            .add(toCam.multiplyScalar(0.6));
        world.y = 1.5;

        var obj = this.panel.object3D;
        obj.position.copy(this.el.object3D.worldToLocal(world.clone()));
        obj.lookAt(camPos.x, world.y, camPos.z);
    }
});
