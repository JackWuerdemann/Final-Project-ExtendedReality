/**
 * snap-turn  (COMFORT)
 * Put on the player rig. Pushing the right thumbstick left/right turns the
 * player instantly by a fixed angle instead of smoothly spinning, which is
 * far more comfortable in VR. Q / E do the same on a keyboard.
 */
AFRAME.registerComponent('snap-turn', {
    schema: {
        angle: { type: 'number', default: 45 }
    },

    init: function () {
        this.armed = true; // stick must return to centre before the next turn
        this.onStick = this.onStick.bind(this);
        this.onKey = this.onKey.bind(this);

        var self = this;
        Museum.whenLoaded(this.el.sceneEl, function () {
            var right = document.getElementById('rightHand');
            if (right) { right.addEventListener('thumbstickmoved', self.onStick); }
        });
        window.addEventListener('keydown', this.onKey);
    },

    remove: function () {
        window.removeEventListener('keydown', this.onKey);
    },

    onStick: function (evt) {
        var x = evt.detail.x;
        if (this.armed && Math.abs(x) > 0.7) {
            this.armed = false;
            this.turn(x > 0 ? -1 : 1);
        } else if (Math.abs(x) < 0.3) {
            this.armed = true;
        }
    },

    onKey: function (evt) {
        if (evt.key === 'q' || evt.key === 'Q') { this.turn(1); }
        if (evt.key === 'e' || evt.key === 'E') { this.turn(-1); }
    },

    /** Rotate the rig around the player's head so they don't shift sideways. */
    turn: function (dir) {
        var rig = this.el.object3D;
        var camObj = this.el.sceneEl.camera.el.object3D;
        var before = new THREE.Vector3();
        var after = new THREE.Vector3();

        camObj.getWorldPosition(before);
        rig.rotation.y += THREE.MathUtils.degToRad(this.data.angle) * dir;
        rig.updateMatrixWorld(true);
        camObj.getWorldPosition(after);

        rig.position.x += before.x - after.x;
        rig.position.z += before.z - after.z;
    }
});
