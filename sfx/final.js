// The finished soundtrack: the private narration plus the CI-built music and effects.
//   node sfx/final.js "path/to/voice.wav" [--no-build] [--video silent.mp4] [--music -5]   (--music: dB added to the music stem; the owner chose -5)
// Runs on the owner's machine only. Nothing here uploads the voice; everything it writes is in
// sfx/out/, which git ignores.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const A = require('./lib');
const { RATE, db2a, a2db, lufs } = A;

const args = process.argv.slice(2);
const video = args.includes('--video') ? args[args.indexOf('--video') + 1] : null;
const musicDb = args.includes('--music') ? +args[args.indexOf('--music') + 1] : -5;
const voicePath = args.find((a, i) => !a.startsWith('--') && !['--video', '--music'].includes(args[i - 1]));
if (!voicePath || !fs.existsSync(voicePath)) { console.error('usage: node sfx/final.js "voice.wav" [--no-build] [--video silent.mp4]'); process.exit(1); }
const ROOT = path.join(__dirname, '..'), OUT = path.join(__dirname, 'out'), STEMS = path.join(OUT, 'stems');
const run = (cmd, a) => execFileSync(cmd, a, { cwd: ROOT, encoding: 'utf8' }).trim();
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const report = [];
const say = s => { report.push(s); console.log(s); };
fs.mkdirSync(OUT, { recursive: true });

// ---------- 1. music and effects, built on GitHub from what is pushed ----------
if (!args.includes('--no-build')) {
  run('git', ['fetch', '-q']);
  if (run('git', ['diff', 'origin/main', '--', 'timing.json', 'sfx'])) throw new Error('timing.json or sfx/ differ from origin/main: commit, pull and push first');
  const list = () => JSON.parse(run('gh', ['run', 'list', '--workflow=sound.yml', '--event=workflow_dispatch', '-L', '1', '--json', 'databaseId']))[0];
  const before = (list() || {}).databaseId;
  run('gh', ['workflow', 'run', 'sound.yml']);
  let id = before;
  for (let i = 0; i < 30 && id === before; i++) { sleep(3000); id = (list() || {}).databaseId; }
  if (id === before) throw new Error('the sound workflow did not start');
  console.log('waiting for CI run ' + id);
  try { run('gh', ['run', 'watch', String(id), '--exit-status']); }
  catch (e) { console.log('WARNING: CI run ' + id + ' reported failed checks: gh run view ' + id + ' --log-failed'); }
  fs.rmSync(STEMS, { recursive: true, force: true });
  run('gh', ['run', 'download', String(id), '-n', 'sound-stems', '-D', STEMS]);
}
const timingText = fs.readFileSync(path.join(ROOT, 'timing.json'), 'utf8').replace(/\r/g, '');
const timing = JSON.parse(timingText);
const sha = crypto.createHash('sha256').update(timingText).digest('hex').slice(0, 16);
if (fs.readFileSync(path.join(STEMS, 'timing.sha'), 'utf8').trim() !== sha) throw new Error('the stems belong to an older timing.json: run without --no-build');
const music = A.decode(path.join(STEMS, 'music.flac')), fx = A.decode(path.join(STEMS, 'effects.flac'));
const N = music[0].length;
for (const c of music) for (let i = 0; i < N; i++) c[i] *= db2a(musicDb);

// ---------- 2. the voice: soft, warm, even ----------
const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', voicePath, '-af', `aresample=${RATE}:resampler=soxr:precision=28`, '-ac', '1', '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
const v = new Float32Array(raw.length / 4);
for (let i = 0; i < v.length; i++) v[i] = raw.readFloatLE(i * 4);
const before = A.measure(voicePath);

// tone: rumble off, a little less box, a little less edge
function peaking(x, f, q, db) {
  const g = 10 ** (db / 40), w = 2 * Math.PI * f / RATE, al = Math.sin(w) / (2 * q), c = Math.cos(w), a0 = 1 + al / g;
  const b0 = (1 + al * g) / a0, b1 = -2 * c / a0, b2 = (1 - al * g) / a0, a1 = -2 * c / a0, a2 = (1 - al / g) / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const s = x[i], y = b0 * s + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = s; y2 = y1; y1 = y; x[i] = y; }
}
A.biquad(v, 'hp', 75);
peaking(v, 420, 1.1, -2);
peaking(v, 3300, 1.0, -2.5);

// gain automation: bring each sentence toward the middle level, then ride sudden jumps inside it
const off = timing.voiceOffset || 0, HOP = RATE / 100; // 10 ms
const sentences = timing.sentences.map(s => [Math.max(0, s.start - off), Math.min(v.length / RATE, s.end - off)]);
const power = (a, b) => { let s = 0; const i0 = Math.max(0, Math.round(a)), i1 = Math.min(v.length, Math.round(b)); for (let i = i0; i < i1; i++) s += v[i] * v[i]; return s / Math.max(1, i1 - i0); };
const db = p => 10 * Math.log10(p + 1e-12);
const level = sentences.map(([a, b]) => { // mean of the spoken 50 ms frames only
  const f = []; for (let t = a; t < b - 0.02; t += 0.05) f.push(power(t * RATE, (t + 0.05) * RATE));
  const top = Math.max(...f), sp = f.filter(p => p > top * 0.05);
  return db(sp.reduce((s, p) => s + p, 0) / sp.length);
});
const mid = [...level].sort((a, b) => a - b)[level.length >> 1];
const lift = level.map(l => Math.max(-7, Math.min(3, (mid - l) * 0.75)));
const M = Math.ceil(v.length / HOP), auto = new Float32Array(M);
for (let k = 0, j = 0; k < M; k++) {
  const t = k / 100;
  while (j < sentences.length - 1 && t > (sentences[j][1] + sentences[j + 1][0]) / 2) j++; // change in the pauses
  auto[k] = lift[j];
}
const gainDb = new Float32Array(M);
for (let k = 0; k < M; k++) { let s = 0, n = 0; for (let d = -12; d <= 12; d++) if (auto[k + d] !== undefined) { s += auto[k + d]; n++; } gainDb[k] = s / n; }
const jump = new Float32Array(M); // dB to take off where 300 ms is far above the middle
for (let k = 0; k < M; k++) jump[k] = -Math.max(0, db(power((k - 15) * HOP, (k + 15) * HOP)) + gainDb[k] - (mid + 2.5));
const hold = new Float32Array(M); // the deepest nearby value, so the cut is in place before the jump
for (let k = 0; k < M; k++) { let low = 0; for (let d = -10; d <= 10; d++) low = Math.min(low, jump[k + d] || 0); hold[k] = low; }
let ridden = 0;
for (let k = 0; k < M; k++) {
  let s = 0; for (let d = -10; d <= 10; d++) s += hold[k + d] || 0;
  const cut = Math.max(-6, s / 21);
  gainDb[k] += cut;
  if (cut < -1) ridden++;
}
for (let i = 0; i < v.length; i++) { const x = i / HOP, k = Math.min(M - 2, x | 0); v[i] *= db2a(gainDb[k] + (gainDb[k + 1] - gainDb[k]) * (x - k)); }

// de-ess: only the 5-9 kHz part, only while it sticks out against the whole voice
const sib = Float32Array.from(v);
A.biquad(sib, 'hp', 5000); A.biquad(sib, 'lp', 9000);
const follow = (x, up, down) => { const u = 1 - Math.exp(-1 / (up * RATE)), d = 1 - Math.exp(-1 / (down * RATE)); let e = 0; return x.map(s => { const p = s * s; e += (p > e ? u : d) * (p - e); return e; }); };
const eS = follow(sib, 0.002, 0.05), eV = follow(v, 0.002, 0.05);
const gate = db2a(mid - 25) ** 2, ratios = [];
for (let i = 0; i < v.length; i += 480) if (eV[i] > gate) ratios.push(eS[i] / eV[i]);
const limitRatio = ratios.sort((a, b) => a - b)[Math.floor(ratios.length * 0.88)];
let essed = 0, g = 1;
for (let i = 0; i < v.length; i++) {
  const want = eV[i] > gate && eS[i] / eV[i] > limitRatio ? Math.max(db2a(-6), Math.sqrt(limitRatio * eV[i] / eS[i])) : 1;
  g += (want - g) * 0.01;
  if (g < 0.8) essed++;
  v[i] -= (1 - g) * sib[i];
}

// slow gentle compression (2:1, soft knee, 20 ms attack, 300 ms release)
const env = follow(v, 0.02, 0.3), thr = mid - 1, knee = 6;
let most = 0, cg = 0;
for (let i = 0; i < v.length; i++) {
  const over = db(env[i]) - thr;
  const cut = over <= -knee / 2 ? 0 : over >= knee / 2 ? over / 2 : (over + knee / 2) ** 2 / (4 * knee);
  cg += (cut - cg) * 0.002;
  most = Math.max(most, cg);
  v[i] *= db2a(-cg);
}

// place on the film clock, level to -16 LUFS, catch peaks
const voice = [new Float32Array(N), new Float32Array(N)];
voice[0].set(v.subarray(0, N - Math.round(off * RATE)), Math.round(off * RATE));
voice[1].set(voice[0]);
const scale = (x, gain) => { for (const c of x) for (let i = 0; i < c.length; i++) c[i] *= gain; };
scale(voice, db2a(-16.1 - A.gated(A.kBlocks(...voice))));
const voiceLimited = A.limit(voice, -3);

// ---------- 3. mix ----------
const mix = [0, 1].map(c => { const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = voice[c][i] + music[c][i] + fx[c][i]; return o; });
scale(mix, db2a(-16 - A.gated(A.kBlocks(...mix))));
const limited = A.limit(mix, -2);
const wav = path.join(OUT, 'final-mix.wav');
A.writeWav(wav, ...mix);
let m = A.measure(wav);
if (m.TP > -1.5) { scale(mix, db2a(-1.6 - m.TP)); A.writeWav(wav, ...mix); m = A.measure(wav); }
const aac = ['-c:a', 'aac', '-b:a', '256k'];
execFileSync('ffmpeg', ['-v', 'error', '-y', '-t', '90', '-i', wav, ...aac, path.join(OUT, 'final-mix-first90.m4a')]);
if (video) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', ...aac, path.join(OUT, 'final-film.mp4')]);

// ---------- measurements ----------
const kv = A.kBlocks(...voice), km = A.kBlocks(...music);
const spoken = []; kv.forEach((p, k) => { if (lufs(p) > -35) spoken.push(k); });
const mean = (b, ks) => lufs(ks.reduce((s, k) => s + b[k], 0) / ks.length);
const under = mean(kv, spoken) - mean(km, spoken);
const momentary = x => { const k = A.kBlocks(...x); let top = -99; for (let i = 0; i + 4 <= k.length; i++) top = Math.max(top, lufs((k[i] + k[i + 1] + k[i + 2] + k[i + 3]) / 4)); return top; };
const peak = x => { let p = 0; for (const c of x) for (const s of c) p = Math.max(p, Math.abs(s)); return a2db(p); };
const spread = a => { const s = [...a].sort((x, y) => x - y); return (s[Math.floor(s.length * 0.95)] - s[Math.floor(s.length * 0.05)]).toFixed(1); };
const voiceAt = timing.sentences.map(s => A.gated(kv, Math.round(s.start * 10), Math.round(s.end * 10))).filter(x => x > -60);
say(`voice in: ${before.I} LUFS, LRA ${before.LRA}, sentence spread ${spread(level)} dB`);
say(`voice out: ${A.gated(kv).toFixed(1)} LUFS, loudest 400 ms ${momentary(voice).toFixed(1)}, sentence spread ${spread(voiceAt)} LU`);
say(`automation: ${(ridden / 100).toFixed(1)} s ridden down, sentences ${Math.min(...lift).toFixed(1)}..${Math.max(...lift).toFixed(1)} dB; compression at most ${most.toFixed(1)} dB; de-ess ${(essed / RATE).toFixed(1)} s; voice limiter ${(100 * voiceLimited).toFixed(2)}%`);
say(`music under speech: ${under.toFixed(1)} dB below the voice; effects peak ${peak(fx).toFixed(1)} dBFS`);
say(`final: ${m.I} LUFS, true peak ${m.TP} dBTP, LRA ${m.LRA}, mix limiter ${(100 * limited).toFixed(2)}%, ${(N / RATE).toFixed(2)} s`);
if (under + musicDb < 15 || under + musicDb > 17.5) say('WARNING: the music stem is outside 15-17 dB under the voice (music-plan.json level.underSpeech)');
if (m.TP > -1.5 || Math.abs(m.I + 16) > 0.5) say('WARNING: loudness or true peak off target');
fs.writeFileSync(path.join(OUT, 'final-report.txt'), report.join('\n') + '\n');
