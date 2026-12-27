// The effect family. Physical knocks and clicks are CC0 recordings (../samples, see CREDITS.md),
// softened, pitched down and layered with synthesis; the rest is synthesised. Seeded, repeatable.
// Family rules: rounded attack (3 ms or more), low-passed at 4.2 kHz (24 dB/oct), high-passed
// at 70 Hz, one shared small room, peak -6 dBFS, onset at sample 0.
const path = require('path');
const { RATE, db2a, biquad, writeWav, decode } = require('../lib');
const VARIANTS = 4, TOP = 4200;

function rng(seed) { let s = seed % 2147483647 || 1; return () => (s = (s * 48271) % 2147483647) / 2147483647; }
const buf = sec => new Float32Array(Math.round(sec * RATE));
const rise = (t, a) => t >= a ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * t / a);

// decaying sine (a struck mode)
function mode(x, at, f, decay, amp, attack = 0.003) {
  const s = Math.round(at * RATE);
  for (let i = 0; s + i < x.length; i++) {
    const t = i / RATE, e = Math.exp(-t / decay);
    if (e < 1e-4) break;
    x[s + i] += amp * e * rise(t, attack) * Math.sin(2 * Math.PI * f * t);
  }
}
// shaped noise burst: band [lo, hi]
function noise(x, at, len, amp, lo, hi, r, env) {
  const n = buf(len);
  for (let i = 0; i < n.length; i++) n[i] = r() * 2 - 1;
  biquad(n, 'hp', lo); biquad(n, 'lp', hi); biquad(n, 'lp', hi);
  const s = Math.round(at * RATE);
  for (let i = 0; i < n.length && s + i < x.length; i++) x[s + i] += amp * n[i] * env(i / RATE, len);
}
const perc = (a, d) => (t, len) => rise(t, a) * Math.exp(-t / d) * Math.min(1, (len - t) / 0.01);
const bell = (t, len) => Math.sin(Math.PI * t / len) ** 2;

// one small room for the whole family: a few early reflections and a short soft tail
function room(dry, wet) {
  const n = dry.length + Math.round(0.35 * RATE);
  const out = [0, 1].map(ch => {
    const tail = new Float32Array(n);
    for (const d of (ch ? [0.0297, 0.0371, 0.0437, 0.0533] : [0.0283, 0.0353, 0.0419, 0.0511])) {
      const k = Math.round(d * RATE), g = Math.pow(10, -3 * d / 0.45), c = new Float32Array(n);
      let low = 0;
      for (let i = k; i < n; i++) { const v = (dry[i - k] || 0) + g * c[i - k]; low += 0.45 * (v - low); c[i] = low; }
      for (let i = 0; i < n; i++) tail[i] += c[i] / 4;
    }
    for (const [d, g] of (ch ? [[0.0131, 0.35], [0.0213, 0.22]] : [[0.0109, 0.35], [0.0191, 0.22]])) {
      const k = Math.round(d * RATE);
      for (let i = k; i < n; i++) tail[i] += g * (dry[i - k] || 0);
    }
    for (let i = 0; i < n; i++) tail[i] = (dry[i] || 0) + wet * tail[i];
    return tail;
  });
  return out;
}

function step(x, at, amp, r) {
  mode(x, at, 95 + r() * 30, 0.03, 0.7 * amp, 0.005);
  noise(x, at, 0.11, 0.9 * amp, 250, 1500 + r() * 700, r, perc(0.006, 0.022));
  noise(x, at + 0.035 + r() * 0.02, 0.07, 0.35 * amp, 700, 2600, r, perc(0.008, 0.018));
}

// name: [length s, room amount, painter(x, r, pitch)]
const SOUNDS = {
  step: [0.3, 0.25, (x, r) => step(x, 0, 1, r)],
  crowd_steps: [1.7, 0.3, (x, r) => {
    step(x, 0, 0.8, r);
    for (let i = 1; i < 16; i++) step(x, i * 0.085 + r() * 0.06, (0.35 + r() * 0.5) * Math.min(1, (16 - i) / 7), r);
  }],
  tap: [0.3, 0.2, (x, r, p) => { // soft wooden tap, for text landing
    mode(x, 0, 430 * p, 0.035, 0.8); mode(x, 0, 1130 * p, 0.018, 0.35); mode(x, 0, 185 * p, 0.045, 0.4);
    noise(x, 0, 0.02, 0.25, 600, 2500, r, perc(0.003, 0.004));
  }],
  paper: [0.55, 0.15, (x, r) => { // a sheet set down
    noise(x, 0, 0.14, 0.7, 500, 3600, r, perc(0.012, 0.045));
    noise(x, 0.09, 0.28, 0.3, 900, 3800, r, bell);
  }],
  page: [0.75, 0.15, (x, r) => { // quiet page turn
    noise(x, 0, 0.3, 0.5, 600, 2600, r, perc(0.012, 0.09));
    noise(x, 0.22, 0.3, 0.3, 1000, 3400, r, bell);
    noise(x, 0.48, 0.1, 0.4, 500, 2500, r, perc(0.008, 0.025));
  }],
  tile: [0.4, 0.25, (x, r, p) => { // a floor tile laid
    mode(x, 0, 760 * p, 0.03, 0.55); mode(x, 0, 1870 * p, 0.022, 0.28); mode(x, 0, 150, 0.04, 0.5);
    noise(x, 0, 0.05, 0.35, 400, 3000, r, perc(0.003, 0.01));
  }],
  pen: [0.15, 0.12, (x, r, p) => {
    mode(x, 0, 1750 * p, 0.008, 0.5); mode(x, 0, 620 * p, 0.012, 0.4);
    noise(x, 0, 0.05, 0.25, 1200, 3500, r, perc(0.004, 0.012));
  }],
  coin: [0.7, 0.2, (x, r, p) => {
    for (const [at, a] of [[0, 1], [0.075, 0.5], [0.125, 0.25]]) {
      mode(x, at, 2140 * p, 0.11, 0.35 * a); mode(x, at, 3170 * p, 0.07, 0.18 * a); mode(x, at, 1430 * p, 0.06, 0.2 * a);
    }
  }],
  relay: [0.25, 0.2, (x, r, p) => { // contactor / switch click
    for (const [at, a] of [[0, 1], [0.028, 0.55]]) {
      mode(x, at, 1500 * p, 0.006, 0.45 * a); mode(x, at, 330 * p, 0.022, 0.6 * a);
      noise(x, at, 0.015, 0.4 * a, 800, 3200, r, perc(0.003, 0.003));
    }
  }],
  motor: [1.8, 0.15, (x, r, p) => { // a small motor starting; it fades out again, never a drone
    let ph = 0;
    for (let i = 0; i < x.length; i++) {
      const t = i / RATE, f = (45 + 115 * (1 - Math.exp(-t / 0.3))) * p;
      ph += 2 * Math.PI * f / RATE;
      const env = rise(t, 0.12) * Math.min(1, Math.exp(-(t - 0.5) / 0.4));
      x[i] += env * (0.35 * Math.sin(ph) + 0.22 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph) + 0.07 * Math.sin(5 * ph)) * (1 + 0.12 * Math.sin(ph / 4));
    }
    mode(x, 0, 320 * p, 0.02, 0.5);
  }],
  stone: [1.0, 0.45, (x, r, p) => { // the first step drops and lands out of sight
    mode(x, 0, 88 * p, 0.12, 1, 0.006); mode(x, 0, 176 * p, 0.06, 0.4);
    noise(x, 0, 0.2, 0.7, 150, 1400, r, perc(0.006, 0.05));
    for (let i = 0; i < 5; i++) noise(x, 0.12 + i * 0.07 + r() * 0.04, 0.05, 0.22 * (1 - i / 6), 300, 2000, r, perc(0.004, 0.012));
  }],
  water: [1.1, 0.3, (x, r) => { // small pour: a handful of bubbles
    const bubble = (at, f, a) => {
      let ph = 0; const s = Math.round(at * RATE);
      for (let i = 0; i < 0.07 * RATE && s + i < x.length; i++) {
        const t = i / RATE; ph += 2 * Math.PI * f * (1 + 7 * t) / RATE;
        x[s + i] += a * rise(t, 0.006) * Math.exp(-t / 0.018) * Math.sin(ph);
      }
    };
    bubble(0, 620, 0.7);
    for (let i = 1; i < 14; i++) bubble(i * 0.055 + r() * 0.035, 450 + r() * 800, (0.2 + r() * 0.4) * Math.min(1, (14 - i) / 6));
  }],
  bell: [1.6, 0.7, (x, r, p) => { // rickshaw bell, far away
    for (const [at, a] of [[0, 1], [0.16, 0.7]]) {
      mode(x, at, 1910 * p, 0.3, 0.3 * a, 0.004); mode(x, at, 2630 * p, 0.18, 0.16 * a); mode(x, at, 3480 * p, 0.09, 0.07 * a);
    }
    biquad(x, 'lp', 3200);
  }],
  chair: [0.8, 0.3, (x, r, p) => { // a chair set on the floor: two feet, then a short settle
    mode(x, 0, 140 * p, 0.05, 0.8); mode(x, 0, 510 * p, 0.025, 0.45);
    noise(x, 0, 0.04, 0.3, 300, 2200, r, perc(0.004, 0.008));
    mode(x, 0.085, 165 * p, 0.04, 0.45); mode(x, 0.085, 590 * p, 0.02, 0.25);
    for (let i = 0; i < 9; i++) mode(x, 0.19 + i * 0.022 + r() * 0.006, (330 + r() * 60) * p, 0.008, 0.12 * (1 - i / 11));
  }],
  creak: [0.8, 0.3, (x, r, p) => { // wooden wheel or rope taking weight
    for (let at = 0, gap = 0.045; at < 0.5; at += gap, gap *= 0.95 + r() * 0.1) {
      const a = Math.sin(Math.PI * (at + 0.04) / 0.58);
      mode(x, at, (380 + 120 * at) * p, 0.012, 0.45 * a); mode(x, at, 960 * p, 0.006, 0.15 * a);
    }
  }],
  drop: [0.4, 0.45, (x, r, p) => { mode(x, 0, 700 * p, 0.05, 0.6, 0.006); mode(x, 0, 1050 * p, 0.03, 0.3, 0.008); }],
  chime: [1.9, 0.5, (x, r, p) => { // three soft mallet notes, D major, for the hopeful turns
    [587.33, 739.99, 880].forEach((f, i) => {
      const at = i * 0.13;
      mode(x, at, f, 0.35, 0.45, 0.006); mode(x, at, f * 2, 0.12, 0.1, 0.006); mode(x, at, f * 3.9, 0.04, 0.05);
    });
  }],
  city: [3.2, 0.2, (x, r) => { // a breath of city: low, short, fades fully in and out
    noise(x, 0, 3.2, 0.5, 90, 420, r, bell);
    for (const at of [0.9, 2.1]) mode(x, at, 1900, 0.15, 0.025);
    mode(x, 1.5, 392, 0.12, 0.04, 0.05);
  }],
};

// a recording, mono, from just before its attack, at peak 1
const cache = {};
function load(file) {
  if (!cache[file]) {
    const [L, R] = decode(path.join(__dirname, '../samples', file));
    const m = L.map((v, i) => (v + R[i]) / 2);
    let peak = 0;
    for (const v of m) peak = Math.max(peak, Math.abs(v));
    let first = 0;
    while (Math.abs(m[first]) < peak * 0.12) first++;
    cache[file] = m.subarray(Math.max(0, first - 96)).map(v => v / peak);
  }
  return cache[file];
}
// rate < 1 lowers the pitch; cut is a gentle low-pass that takes the edge off
function sample(x, at, file, amp, rate = 1, cut = 4000, length = 0.6) {
  const src = load(file), k = 1 - Math.exp(-2 * Math.PI * cut / RATE), s = Math.round(at * RATE);
  const n = Math.min(Math.round(length * RATE), Math.floor((src.length - 1) / rate));
  let low = 0;
  for (let i = 0; i < n && s + i < x.length; i++) {
    const p = i * rate, j = Math.floor(p), v = src[j] + (src[j + 1] - src[j]) * (p - j);
    low += k * (v - low);
    x[s + i] += amp * low * rise(i / RATE, 0.003) * Math.min(1, (n - i) / (0.04 * RATE));
  }
}

// The card family: a block arrives (thud), a number lands (note, pitched by the cue's rate),
// tiles or small things follow one another (ripple), a step breaks up (crumble).
Object.assign(SOUNDS, {
  thud: [0.5, 0.22, (x, r, p) => {
    sample(x, 0, 'wood_hit_07.ogg', 0.8, 0.45 * p, 1200);
    mode(x, 0, 96 * p, 0.07, 0.55, 0.006); mode(x, 0, 192 * p, 0.035, 0.2, 0.006);
  }],
  note: [1.0, 0.35, x => {
    mode(x, 0, 587.33, 0.24, 0.6, 0.006); mode(x, 0, 1174.66, 0.09, 0.1, 0.006); mode(x, 0, 2290, 0.03, 0.04);
  }],
  ripple: [0.7, 0.2, (x, r, p) => {
    for (let i = 0; i < 7; i++) sample(x, i * 0.058 + (i ? r() * 0.015 : 0), 'wood_hit_08.ogg', 0.55 * (1 - i / 10), (1.25 + r() * 0.2) * p, 3000, 0.07);
  }],
  crumble: [1.5, 0.3, (x, r, p) => {
    sample(x, 0, 'wood_hit_07.ogg', 0.9, 0.55 * p, 1600);
    for (let i = 0; i < 18; i++) sample(x, 0.05 + i * 0.055 + r() * 0.04, 'wood_hit_08.ogg', 0.45 * (1 - i / 22) * (0.5 + r() * 0.5), 0.6 + r() * 0.8, 1500, 0.09);
  }],
});

// recorded versions; same [length, room, painter] shape as SOUNDS, which they replace
const RECORDED = {
  tap: [0.35, 0.2, (x, r, p) => {
    sample(x, 0, 'wood_hit_07.ogg', 0.8, 0.8 * p, 3000); sample(x, 0, 'wood_hit_08.ogg', 0.25, 0.65 * p, 1500);
    mode(x, 0, 185 * p, 0.035, 0.15);
  }],
  tile: [0.4, 0.25, (x, r, p) => {
    sample(x, 0, 'wood_hit_08.ogg', 0.7, 1.15 * p, 3800, 0.2); sample(x, 0, 'click3.wav', 0.2, 0.7 * p, 3000, 0.08);
    mode(x, 0, 760 * p, 0.02, 0.15); mode(x, 0, 150, 0.04, 0.12);
  }],
  stone: [1.0, 0.45, (x, r, p) => {
    sample(x, 0, 'wood_hit_07.ogg', 0.9, 0.55 * p, 1800); sample(x, 0, 'wood_hit_08.ogg', 0.35, 0.45 * p, 900);
    mode(x, 0, 88 * p, 0.1, 0.45, 0.006);
    for (let i = 0; i < 4; i++) sample(x, 0.13 + i * 0.08 + r() * 0.04, 'wood_hit_08.ogg', 0.14 * (1 - i / 5), 0.9 + r() * 0.4, 1800, 0.07);
  }],
  relay: [0.3, 0.2, (x, r, p) => {
    sample(x, 0, 'switch_01.ogg', 0.8, 0.85 * p, 4000); sample(x, 0, 'metal_hit_03.ogg', 0.18, 0.7 * p, 3000, 0.2);
  }],
  pen: [0.18, 0.12, (x, r, p) => sample(x, 0, 'click3.wav', 0.8, 0.85 * p, 3500, 0.08)],
  chair: [0.8, 0.3, (x, r, p) => {
    sample(x, 0, 'wood_hit_07.ogg', 0.8, 0.5 * p, 2200); sample(x, 0.09, 'wood_hit_08.ogg', 0.45, 0.6 * p, 2000);
    sample(x, 0.18, 'metal_06.ogg', 0.1, 0.45 * p, 1200, 0.35);
  }],
  coin: [0.7, 0.2, (x, r, p) => {
    for (const [at, a] of [[0, 1], [0.075, 0.45]]) {
      sample(x, at, 'metal_hit_03.ogg', 0.4 * a, 1.7 * p, 4000, 0.3);
      mode(x, at, 2140 * p, 0.1, 0.12 * a); mode(x, at, 3170 * p, 0.06, 0.06 * a); // the coin's own ring
    }
  }],
};

// returns { name: [ [L, R], ... variants ] }
// recordings kept after comparing spectrum and decay with the synthesised version
const USE_RECORDING = Object.keys(RECORDED);
function make(recorded = USE_RECORDING) {
  const lib = {};
  Object.keys(SOUNDS).forEach((name, si) => {
    const [len, wet, paint] = recorded.includes(name) ? RECORDED[name] : SOUNDS[name];
    lib[name] = [];
    for (let v = 0; v < VARIANTS; v++) {
      const r = rng(1000 * (si + 1) + 77 * v + 5), pitch = 1 + (v ? (r() - 0.5) * 0.08 : 0);
      const x = buf(len);
      paint(x, r, pitch);
      const st = room(x, wet);
      let peak = 0;
      for (const c of st) {
        biquad(c, 'hp', 70); biquad(c, 'lp', TOP, 0.54); biquad(c, 'lp', TOP, 1.31);
        const fade = Math.round(0.03 * RATE);
        for (let i = 0; i < fade; i++) c[c.length - 1 - i] *= i / fade;
        for (const s of c) peak = Math.max(peak, Math.abs(s));
      }
      for (const c of st) for (let i = 0; i < c.length; i++) c[i] *= db2a(-6) / peak;
      lib[name].push(st);
    }
  });
  return lib;
}

module.exports = { make, RECORDED };
if (require.main === module) {
  for (const [name, vs] of Object.entries(make())) vs.forEach(([L, R], v) => writeWav(`${__dirname}/${name}_${v + 1}.wav`, L, R));
}
