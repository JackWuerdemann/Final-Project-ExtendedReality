/**
 * canvas-texture
 * Draws a simple repeating texture (floor tiles or plaster) on a canvas
 * and applies it to the entity's mesh. This gives the demo textures with
 * zero image files. Replace with material="src: #my-texture" once the
 * group's real texture images are in assets/textures/.
 */
AFRAME.registerComponent('canvas-texture', {
    schema: {
        pattern: { type: 'string', default: 'tiles' }, // 'tiles' or 'plaster'
        color1:  { type: 'color',  default: '#dddddd' },
        color2:  { type: 'color',  default: '#bbbbbb' },
        repeat:  { type: 'vec2',   default: { x: 1, y: 1 } }
    },

    init: function () {
        // Wait until the mesh exists before applying the texture.
        if (this.el.getObject3D('mesh')) {
            this.apply();
        } else {
            this.el.addEventListener('object3dset', this.apply.bind(this), { once: true });
        }
    },

    apply: function () {
        var d = this.data;
        var size = 256;
        var canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        var ctx = canvas.getContext('2d');

        if (d.pattern === 'tiles') {
            // 2x2 checker with thin grout lines
            var half = size / 2;
            ctx.fillStyle = d.color1; ctx.fillRect(0, 0, size, size);
            ctx.fillStyle = d.color2;
            ctx.fillRect(half, 0, half, half);
            ctx.fillRect(0, half, half, half);
            ctx.strokeStyle = 'rgba(0,0,0,0.15)';
            ctx.lineWidth = 3;
            ctx.strokeRect(0, 0, half, half);
            ctx.strokeRect(half, half, half, half);
        } else {
            // 'plaster': base colour with soft random speckles
            ctx.fillStyle = d.color1; ctx.fillRect(0, 0, size, size);
            ctx.fillStyle = d.color2;
            for (var i = 0; i < 1500; i++) {
                ctx.globalAlpha = Math.random() * 0.5;
                ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
            }
            ctx.globalAlpha = 1;
        }

        var tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(d.repeat.x, d.repeat.y);
        tex.colorSpace = THREE.SRGBColorSpace;

        var mesh = this.el.getObject3D('mesh');
        mesh.material.map = tex;
        mesh.material.needsUpdate = true;
    }
});
