// Builds effects.wav, music.wav, mix.wav (level-test.wav with --standin) and two 60 s files for ears from timing.json, cues.json and music-plan.json.
//   node sfx/build.js [--voice voice.wav] [--standin] [--out dir]
// --voice    the real narration, starting at 0 s of the film (never commit it)
// --standin  no voice yet: mix a speech-shaped noise in its place, only to measure levels
// Every time comes from a sentence cue, so a new timing.json only needs a rerun.
const fs = require('fs'), path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const A = require('./lib');
const { make } = require('./library/make');
const { RATE, FPS, db2a, a2db } = A;

const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const OUT = path.resolve(arg('--out') || path.join(__dirname, 'out'));
const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const timing = json(path.join(__dirname, '../timing.json'));
const cueFile = json(path.join(__dirname, 'cues.json'));
const plan = json(path.join(__dirname, 'music-plan.json'));
const voiceFile = arg('--voice');
const standin = !voiceFile && process.argv.includes('--standin');
fs.mkdirSync(OUT, { recursive: true });

const S = Object.fromEntries(timing.sentences.map(s => [s.id, s]));
const sentence = id => { if (!S[id]) throw new Error('timing.json has no sentence ' + id); return S[id]; };
const when = c => { const s = sentence(c.s); return s.start + (c.at || 0) * (s.end - s.start) + (c.off || 0); };
const LENGTH = timing.length, N = Math.round(LENGTH * RATE);
const stereo = () => [new Float32Array(N), new Float32Array(N)];
const problems = [], report = [];
const say = s => { report.push(s); console.log(s); };
const fail = s => { problems.push(s); say('FAIL ' + s); };

// ---------- voice (or where speech will be) ----------
let voice = null;
let speech = timing.sentences.map(s => [s.start, s.end]);
if (voiceFile) {
  voice = stereo();
  const d = A.decode(voiceFile);
  for (let c = 0; c < 2; c++) voice[c].set(d[c].subarray(0, N));
  // where the voice actually speaks: 20 ms steps above -40 dB of its own loud level
  const step = RATE / 50, lv = [];
  for (let i = 0; i < N; i += step) { let s = 0; for (let j = i; j < i + step && j < N; j++) s += voice[0][j] ** 2; lv.push(Math.sqrt(s / step)); }
  const loud = [...lv].sort((a, b) => a - b)[Math.floor(lv.length * 0.95)];
  speech = [];
  lv.forEach((v, i) => { if (v > loud * 0.05) speech.push([i / 50, (i + 1) / 50]); });
} else if (standin) {
  voice = stereo();
  let n = 1;
  for (let i = 0; i < N; i++) voice[0][i] = ((n = (n * 48271) % 2147483647) / 2147483647) * 2 - 1;
  A.biquad(voice[0], 'hp', 150); A.biquad(voice[0], 'lp', 1800);
  const env = new Float32Array(N);
  for (const [a, b] of speech) {
    for (let i = Math.round(a * RATE); i < Math.min(N, Math.round(b * RATE)); i++) {
      const t = i / RATE - a;
      env[i] = Math.min(1, t / 0.03, (b - a - t) / 0.06) * (0.55 + 0.45 * Math.sin(2 * Math.PI * 4 * t) ** 2);
    }
  }
  for (let i = 0; i < N; i++) voice[0][i] *= env[i];
  voice[1].set(voice[0]);
}
if (voice) {
  const g = db2a(-16 - A.gated(A.kBlocks(...voice)));
  for (const c of voice) for (let i = 0; i < N; i++) c[i] *= g;
}
const merged = [];
for (const [a, b] of speech) {
  const last = merged[merged.length - 1];
  if (last && a - last[1] < 0.9) last[1] = Math.max(last[1], b); else merged.push([a, b]);
}

// ---------- effects ----------
const EFFECT_PEAK = -17; // dBFS of a db:0 cue; the voice peaks far above this
const lib = make();
for (const [name, vs] of Object.entries(lib)) vs.forEach(([L, R], v) => A.writeWav(path.join(__dirname, 'library', `${name}_${v + 1}.wav`), L, R));
const fx = stereo(), placed = [], used = {};
for (const shot of cueFile.shots) for (const c of shot.cues) {
  if (!lib[c.snd]) throw new Error('unknown sound ' + c.snd);
  const k = used[c.snd] = (used[c.snd] || 0) + 1;
  const t = Math.round(when(c) * FPS) / FPS;
  const src = lib[c.snd][(k - 1) % lib[c.snd].length];
  const g = db2a(EFFECT_PEAK + 6 + (c.db || 0) + ((k * 7) % 5 - 2) * 0.5); // small repeatable level variation
  const pan = (c.pan || 0) * 0.7;
  const gl = g * Math.min(1, 1 - pan), gr = g * Math.min(1, 1 + pan), at = Math.round(t * RATE);
  for (let i = 0; i < src[0].length && at + i < N; i++) { fx[0][at + i] += src[0][i] * gl; fx[1][at + i] += src[1][i] * gr; }
  placed.push({ ...c, shot: shot.shot, t, pos: at, src, gl, gr });
}

// ---------- music ----------
const tracks = {};
for (const [name, t] of Object.entries(plan.tracks)) tracks[name] = { ...t, pcm: A.decode(path.join(__dirname, t.file)) };
// section starts, each on a bar line of the section before it
const starts = [];
plan.sections.forEach((sec, i) => {
  const want = Math.max(0, when(sec));
  if (!i) return starts.push(0);
  const prev = starts[i - 1], bar = tracks[plan.sections[i - 1].track].barSec;
  starts.push(prev + Math.max(1, Math.round((want - prev) / bar)) * bar);
});
const music = stereo(), edits = [];
plan.sections.forEach((sec, i) => {
  const tr = tracks[sec.track], bar = tr.barSec;
  const from = starts[i], to = i + 1 < starts.length ? starts[i + 1] : LENGTH;
  if (from >= LENGTH) return;
  const inFade = i ? 1.2 : 0.02, outFade = i + 1 < starts.length ? 1.2 : 0.02;
  const a = from - inFade / 2, b = to + outFade / 2; // cross-fade centred on the bar line
  const s0 = Math.round(Math.max(0, a) * RATE), s1 = Math.min(N, Math.round(b * RATE));
  const seg = [new Float32Array(s1 - s0), new Float32Array(s1 - s0)];
  const [first, last] = sec.bars, loop = (last - first) * bar, src0 = tr.firstBar + first * bar;
  const X = 0.08; // loop cross-fade
  for (let n = s0; n < s1; n++) {
    const rel = n / RATE - from;
    const turn = Math.max(0, Math.floor(rel / loop)), pos = rel - turn * loop;
    let g0 = 1, p1 = null, g1 = 0;
    if (turn > 0 && pos < X) { const u = pos / X; g0 = Math.sin(u * Math.PI / 2); g1 = Math.cos(u * Math.PI / 2); p1 = src0 + loop + pos; }
    const p0 = Math.round((src0 + pos) * RATE);
    for (let c = 0; c < 2; c++) {
      let v = (tr.pcm[c][p0] || 0) * g0;
      if (p1 !== null) v += (tr.pcm[c][Math.round(p1 * RATE)] || 0) * g1;
      seg[c][n - s0] = v;
    }
  }
  for (let t = from + loop; t < to; t += loop) edits.push({ t, what: 'loop in ' + sec.name });
  if (i) edits.push({ t: from, what: 'into ' + sec.name });
  for (const c of seg) { A.biquad(c, 'hp', 110); A.biquad(c, 'lp', sec.lp); A.biquad(c, 'lp', sec.lp); }
  const g = db2a(plan.level.open + (sec.db || 0) - A.gated(A.kBlocks(...seg)));
  for (let n = 0; n < seg[0].length; n++) {
    const t = (s0 + n) / RATE;
    const u = Math.max(0, Math.min(1, (t - a) / inFade, (b - t) / outFade));
    const w = g * Math.sin(u * Math.PI / 2);
    music[0][s0 + n] += seg[0][n] * w; music[1][s0 + n] += seg[1][n] * w;
  }
});
// ducking, dips and the two long fades, as one smooth gain curve (1 ms steps)
const M = Math.ceil(LENGTH * 1000), gain = new Float32Array(M), open = new Float32Array(M); // open = no ducking
const duckDb = plan.level.underSpeech - plan.level.open;
const smooth = u => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)));
let si = 0;
const dips = plan.dips.map(d => ({ ...d, t: sentence(d.s).start }));
for (let k = 0; k < M; k++) {
  const t = k / 1000;
  while (si < merged.length - 1 && t > merged[si][1] + 1.2) si++;
  let duck = 0;
  for (const [a, b] of [merged[si - 1], merged[si], merged[si + 1]].filter(Boolean)) {
    duck = Math.max(duck, t < a ? smooth((t - (a - 0.35)) / 0.35) : t <= b ? 1 : 1 - smooth((t - b) / 1.2));
  }
  let db = 0;
  for (const d of dips) db += d.depth * (t < d.t ? smooth((t - (d.t - 0.7)) / 0.55) : 1 - smooth((t - d.t - 0.25) / 1.1));
  const fade = smooth(t / plan.fadeIn) * smooth((LENGTH - t) / plan.fadeOut);
  open[k] = db2a(Math.max(-60, db)) * fade;
  gain[k] = db2a(Math.max(-60, db + duckDb * duck)) * fade;
}
const unducked = stereo();
for (let n = 0; n < N; n++) {
  const x = n / 48, k = Math.min(M - 2, x | 0), f = x - k;
  for (let c = 0; c < 2; c++) {
    unducked[c][n] = music[c][n] * (open[k] + (open[k + 1] - open[k]) * f);
    music[c][n] *= gain[k] + (gain[k + 1] - gain[k]) * f;
  }
}

// ---------- mix, look-ahead limiter at -2 dBFS ----------
const mix = stereo();
for (let c = 0; c < 2; c++) for (let n = 0; n < N; n++) mix[c][n] = music[c][n] + fx[c][n] + (voice ? voice[c][n] : 0);
const ceil = db2a(-2), look = 240, rel = 1 - Math.exp(-1 / (0.08 * RATE));
const need = new Float32Array(N);
for (let n = 0; n < N; n++) need[n] = Math.min(1, ceil / (Math.max(Math.abs(mix[0][n]), Math.abs(mix[1][n])) || 1e-9));
// hold each dip for `look` samples ahead, release slowly, then average so the attack is a ramp
const held = new Float32Array(N), queue = new Int32Array(N);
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
  mix[0][n] *= g; mix[1][n] *= g;
}

const MIX = standin ? 'level-test' : 'mix'; // a file holding the stand-in noise is never something to listen to
const files = { effects: fx, music, [MIX]: mix };
for (const [name, x] of Object.entries(files)) A.writeWav(path.join(OUT, name + '.wav'), x[0], x[1]);
function measure(file) {
  const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 }).stderr;
  const sumry = e.slice(e.lastIndexOf('Summary:'));
  return { I: +/I:\s+(-?[\d.]+)/.exec(sumry)[1], TP: +/Peak:\s+(-?[\d.]+)/.exec(sumry)[1] };
}
// true peak must be at most -1.5 dB: trim if inter-sample peaks overshoot
let m = measure(path.join(OUT, MIX + '.wav'));
if (m.TP > -1.5) {
  const g = db2a(-1.6 - m.TP);
  for (const c of mix) for (let n = 0; n < N; n++) c[n] *= g;
  A.writeWav(path.join(OUT, MIX + '.wav'), mix[0], mix[1]);
  m = measure(path.join(OUT, MIX + '.wav'));
}

// ---------- 60 s for ears: no voice, no stand-in, music and effects as between sentences ----------
const p04 = timing.sentences.filter(s => s.part === 4).pop().end;
const spans = [[0, 31], [p04 - 20, p04], [LENGTH - 10, LENGTH]];
function excerpt(x) {
  const parts = spans.map(([a, b]) => [Math.round(a * RATE), Math.round(b * RATE)]);
  return x.map(ch => {
    const out = new Float32Array(parts.reduce((s, [a, b]) => s + b - a, 0));
    let at = 0;
    for (const [a, b] of parts) {
      for (let i = a; i < b; i++) out[at + i - a] = ch[i] * Math.min(1, (i - a) / 1440, (b - 1 - i) / 1440);
      at += b - a;
    }
    return out;
  });
}
const onlyFx = excerpt(fx), ears = excerpt(unducked).map((ch, c) => ch.map((v, i) => v + onlyFx[c][i]));
const lift = db2a(-18 - A.gated(A.kBlocks(...ears))); // the same lift for both files
for (const [name, x] of [['preview-60s', ears], ['effects-only-60s', onlyFx]]) {
  for (const ch of x) for (let i = 0; i < ch.length; i++) ch[i] *= lift;
  const wav = path.join(OUT, name + '.wav');
  A.writeWav(wav, x[0], x[1]);
  const r = measure(wav);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-c:a', 'aac', '-b:a', '192k', path.join(OUT, name + '.m4a')]);
  say(`${name}: ${r.I} LUFS, true peak ${r.TP} dBTP`);
  if (r.TP > -1.5) fail(name + ': true peak above -1.5 dB');
}

require('./check')({ say, fail, measure, mixLevel: m, limited: limited / N, OUT, lib, placed, fx, music, voice, voiceKind: voiceFile ? 'real voice' : standin ? 'stand-in noise' : 'no voice', starts, edits, dips, cueFile, plan, timing, when, merged, N, LENGTH });
fs.writeFileSync(path.join(OUT, 'report.txt'), report.join('\n') + '\n');
if (problems.length) { console.error(problems.length + ' check(s) failed'); process.exit(1); }
