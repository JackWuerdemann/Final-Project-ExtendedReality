/**
 * teleport-floor  (NAVIGATION + COMFORT)
 * Put on the floor. Point a controller at the floor -> a target ring shows
 * where you will land. Pull the trigger (or click with the mouse) -> the
 * screen fades to black, you are moved, and it fades back in.
 * Teleporting with a fade avoids the motion sickness of smooth movement.
 */
AFRAME.registerComponent('teleport-floor', {
    schema: {
        rig:    { type: 'selector', default: '#rig' },
        fade:   { type: 'selector', default: '#fade' },
        bounds: { type: 'number',   default: 9 },   // keep the player inside the room
        fadeMs: { type: 'number',   default: 150 }
    },

    init: function () {
        this.busy = false;
        this.hands = [];

        // Target ring that follows the laser on the floor
        this.reticle = document.createElement('a-ring');
        this.reticle.setAttribute('radius-inner', 0.2);
        this.reticle.setAttribute('radius-outer', 0.28);
        this.reticle.setAttribute('rotation', '-90 0 0');
        this.reticle.setAttribute('material', 'color: #00e5ff; shader: flat');
        this.reticle.setAttribute('visible', false);
        this.el.sceneEl.appendChild(this.reticle);

        var self = this;
        Museum.whenLoaded(this.el.sceneEl, function () {
            self.hands = [document.getElementById('leftHand'), document.getElementById('rightHand')];
        });

        this.el.addEventListener('click', function (evt) {
            if (evt.detail && evt.detail.intersection) {
                self.teleportTo(evt.detail.intersection.point);
            }
        });
    },

    /** Each frame: show the reticle where a controller ray first hits the floor. */
    tick: function () {
        var shown = false;
        for (var i = 0; i < this.hands.length; i++) {
            var rc = this.hands[i] && this.hands[i].components.raycaster;
            if (!rc || !rc.intersectedEls.length) { continue; }
            if (rc.intersectedEls[0] === this.el) { // floor is the nearest thing hit
                var hit = rc.getIntersection(this.el);
                if (hit) {
                    this.reticle.object3D.position.set(hit.point.x, 0.01, hit.point.z);
                    shown = true;
                    break;
                }
            }
        }
        this.reticle.object3D.visible = shown;
    },

    teleportTo: function (point) {
        if (this.busy) { return; }
        this.busy = true;

        var b = this.data.bounds;
        var x = THREE.MathUtils.clamp(point.x, -b, b);
        var z = THREE.MathUtils.clamp(point.z, -b, b);
        var rig = this.data.rig.object3D;
        var self = this;

        Museum.play('snd-teleport');
        this.fadeTo(1, function () {
            // Move the rig so the CAMERA (your head) lands on the point,
            // even if you have walked away from the rig centre in room-scale.
            var cam = new THREE.Vector3();
            self.el.sceneEl.camera.el.object3D.getWorldPosition(cam);
            rig.position.x += x - cam.x;
            rig.position.z += z - cam.z;
            self.fadeTo(0, function () { self.busy = false; });
        });
    },

    /** Animate the black sphere around the camera to a given opacity. */
    fadeTo: function (opacity, done) {
        var fade = this.data.fade;
        var ms = this.data.fadeMs;
        fade.setAttribute('visible', true);
        fade.setAttribute('animation__fade', {
            property: 'material.opacity', to: opacity, dur: ms, easing: 'linear'
        });
        setTimeout(function () {
            if (opacity === 0) { fade.setAttribute('visible', false); }
            done();
        }, ms + 20);
    }
});
