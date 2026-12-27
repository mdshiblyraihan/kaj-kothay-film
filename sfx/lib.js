// Small shared audio helpers: WAV writing, decoding, filters, loudness. Stereo, 48 kHz, Float32.
const fs = require('fs');
const { execFileSync, spawnSync } = require('child_process');
const RATE = 48000, FPS = 30;
const db2a = d => 10 ** (d / 20);
const a2db = a => 20 * Math.log10(a + 1e-12);

function writeWav(file, L, R) {
  const n = L.length, ch = R ? 2 : 1, out = Buffer.alloc(44 + n * ch * 3);
  out.write('RIFF', 0); out.writeUInt32LE(36 + n * ch * 3, 4); out.write('WAVEfmt ', 8);
  out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(ch, 22);
  out.writeUInt32LE(RATE, 24); out.writeUInt32LE(RATE * ch * 3, 28); out.writeUInt16LE(ch * 3, 32); out.writeUInt16LE(24, 34);
  out.write('data', 36); out.writeUInt32LE(n * ch * 3, 40);
  const clip = v => Math.round(Math.max(-1, Math.min(1, v)) * 8388607);
  for (let i = 0, p = 44; i < n; i++) {
    out.writeIntLE(clip(L[i]), p, 3); p += 3;
    if (R) { out.writeIntLE(clip(R[i]), p, 3); p += 3; }
  }
  fs.writeFileSync(file, out);
}

function decode(file) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '2', '-ar', String(RATE), '-'], { maxBuffer: 1 << 30 });
  const n = Math.floor(raw.length / 8), L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = raw.readFloatLE(i * 8); R[i] = raw.readFloatLE(i * 8 + 4); }
  return [L, R];
}

// RBJ biquad, applied in place
function biquad(x, type, f, q = 0.707) {
  const w = 2 * Math.PI * f / RATE, c = Math.cos(w), al = Math.sin(w) / (2 * q);
  let b0, b1, b2;
  if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
  else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
  else { b0 = al; b1 = 0; b2 = -al; } // band-pass
  const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
  return run(x, b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0);
}
function run(x, b0, b1, b2, a1, a2) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y;
  }
  return x;
}

// BS.1770: K-weighted power per 100 ms block; loudness of any range comes from these
function kBlocks(L, R) {
  const size = RATE / 10, n = Math.ceil(L.length / size), out = new Float64Array(n);
  for (const x of [L, R]) {
    const y = Float32Array.from(x);
    run(y, 1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, 0.73248077421585);
    run(y, 1, -2, 1, -1.99004745483398, 0.99007225036621);
    for (let i = 0; i < y.length; i++) out[(i / size) | 0] += y[i] * y[i] / size;
  }
  return out;
}
const lufs = p => -0.691 + 10 * Math.log10(p + 1e-12);
// gated loudness of blocks[a..b): 400 ms windows, -70 absolute and -10 LU relative gate
function gated(blocks, a = 0, b = blocks.length) {
  const w = [];
  for (let i = Math.max(0, a); i + 4 <= Math.min(b, blocks.length); i++) w.push((blocks[i] + blocks[i + 1] + blocks[i + 2] + blocks[i + 3]) / 4);
  let use = w.filter(p => lufs(p) > -70);
  const mean = v => v.reduce((s, p) => s + p, 0) / (v.length || 1);
  const gate = lufs(mean(use)) - 10;
  use = use.filter(p => lufs(p) > gate);
  return lufs(mean(use));
}

// look-ahead peak limiter on a stereo pair, in place; returns the share of time it works over 1 dB
function limit(x, ceilDb) {
  const N = x[0].length, ceil = db2a(ceilDb), look = 240, rel = 1 - Math.exp(-1 / (0.08 * RATE));
  const need = new Float32Array(N), held = new Float32Array(N), queue = new Int32Array(N);
  for (let n = 0; n < N; n++) need[n] = Math.min(1, ceil / (Math.max(Math.abs(x[0][n]), Math.abs(x[1][n])) || 1e-9));
  // hold each dip `look` samples ahead, release slowly, then average so the attack is a ramp
  let head = 0, tail = 0, ahead = 0, env = 1;
  for (let n = 0; n < N; n++) {
    while (ahead < Math.min(N, n + look + 1)) { while (tail > head && need[queue[tail - 1]] >= need[ahead]) tail--; queue[tail++] = ahead++; }
    while (queue[head] < n - look) head++;
    const target = need[queue[head]];
    env = target < env ? target : env + (target - env) * rel;
    held[n] = env;
  }
  let sum = 0, limited = 0;
  for (let n = 0; n < N; n++) {
    sum += held[n] - (n >= look ? held[n - look] : 0);
    const g = sum / Math.min(n + 1, look);
    if (g < 0.89) limited++;
    x[0][n] *= g; x[1][n] *= g;
  }
  return limited / N;
}

// integrated loudness, true peak and loudness range, by ffmpeg
function measure(file) {
  const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 }).stderr;
  const s = e.slice(e.lastIndexOf('Summary:'));
  return { I: +/I:\s+(-?[\d.]+)/.exec(s)[1], TP: +/Peak:\s+(-?[\d.]+)/.exec(s)[1], LRA: +/LRA:\s+(-?[\d.]+)/.exec(s)[1] };
}

module.exports = { limit, measure, RATE, FPS, db2a, a2db, writeWav, decode, biquad, kBlocks, gated, lufs };
