/**
 * make-placeholder-audio.js
 * Generates simple synthesized WAV files so the demo has working audio
 * before the real sounds arrive. Run with:   node tools/make-placeholder-audio.js
 * Then overwrite the files in assets/audio/ with real sounds (same names).
 */
const fs = require('fs');
const path = require('path');

const RATE = 22050;
const OUT = path.join(__dirname, '..', 'assets', 'audio');
fs.mkdirSync(OUT, { recursive: true });

/** Write mono 16-bit PCM WAV from a generator fn(t) -> sample in [-1, 1]. */
function writeWav(name, seconds, fn) {
    const n = Math.floor(seconds * RATE);
    const buf = Buffer.alloc(44 + n * 2);
    buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
    buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
    buf.writeUInt16LE(1, 22); buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 2, 28);
    buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
    buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
    for (let i = 0; i < n; i++) {
        const t = i / RATE;
        // short fade in/out avoids clicks
        const edge = Math.min(1, t / 0.02, (seconds - t) / 0.02);
        const v = Math.max(-1, Math.min(1, fn(t, i) * edge));
        buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
    }
    fs.writeFileSync(path.join(OUT, name), buf);
    console.log('wrote', name);
}

const TAU = Math.PI * 2;
const sin = (f, t) => Math.sin(TAU * f * t);

/** Low-passed noise generator (simple one-pole filter). */
function noise(smooth) {
    let last = 0;
    return () => (last = last * smooth + (Math.random() * 2 - 1) * (1 - smooth));
}

// --- Loops ---
let n1 = noise(0.97);
writeWav('ambient.wav', 8, () => n1() * 1.5);                                  // soft room tone
let n2 = noise(0.9);
writeWav('savanna.wav', 8, (t) => n2() * (0.6 + 0.4 * sin(0.25, t)) * 1.2);   // wind gusts
let n3 = noise(0.8);
writeWav('ocean.wav', 8, (t) => n3() * Math.pow(0.5 + 0.5 * sin(0.125, t), 2) * 1.5); // waves
writeWav('birds.wav', 6, (t) => {                                              // chirps
    const c = t % 0.75, k = Math.floor(t / 0.75);
    if (c > 0.18 || k % 3 === 2) return 0;
    return 0.4 * sin(2500 + 6000 * c, t) * Math.sin(Math.PI * c / 0.18);
});

// --- Animal calls (one-shots) ---
writeWav('elephant.wav', 1.5, (t) => 0.5 * Math.sign(sin(300 + 200 * t, t)) * Math.exp(-t));
writeWav('giraffe.wav', 1.5, (t) => 0.5 * sin(90, t) * sin(3, t));
let n4 = noise(0.95);
writeWav('lion.wav', 2, (t) => (n4() * 6 + 0.3 * sin(80, t)) * Math.exp(-1.2 * t));
writeWav('penguin.wav', 1.2, (t) => 0.4 * sin(t % 0.3 < 0.15 ? 700 : 500, t));
writeWav('whale.wav', 3, (t) => 0.5 * sin(200 - 40 * t, t) * Math.sin(Math.PI * t / 3));

// --- UI feedback ---
writeWav('click.wav', 0.06, (t) => 0.5 * sin(1200, t) * Math.exp(-60 * t));
let n5 = noise(0.5);
writeWav('teleport.wav', 0.35, (t) => n5() * 0.6 * Math.sin(Math.PI * t / 0.35));
writeWav('chime.wav', 0.8, (t) => 0.3 * (sin(880, t) + sin(1320, t)) * Math.exp(-4 * t));
writeWav('success.wav', 1.6, (t) => {
    const notes = [523, 659, 784, 1047];
    const k = Math.min(3, Math.floor(t / 0.25));
    return 0.4 * sin(notes[k], t) * Math.exp(-3 * (t - k * 0.25));
});
