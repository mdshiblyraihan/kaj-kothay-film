// Measurements, since nobody in the build can listen. Called by build.js.
const A = require('./lib');
const { RATE, FPS, db2a, a2db, lufs } = A;

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const wr = Math.cos(-2 * Math.PI / len), wi = Math.sin(-2 * Math.PI / len);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2, r = re[b] * cr - im[b] * ci, q = re[b] * ci + im[b] * cr;
        re[b] = re[a] - r; im[b] = im[a] - q; re[a] += r; im[a] += q;
        [cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr];
      }
    }
  }
}
const peakOf = (x, a = 0, b = x.length) => { let p = 0; for (let i = Math.max(0, a); i < Math.min(b, x.length); i++) p = Math.max(p, Math.abs(x[i])); return p; };

module.exports = function check(o) {
  const { say, fail, placed, fx, music, voice, N } = o;

  say('\n== library: peak dBFS | onset ms | centroid Hz | energy above 5 kHz dB | first-sample level dB');
  for (const [name, vs] of Object.entries(o.lib)) {
    let peak = 0, onset = 0, centroid = 0, high = -200, first = -200;
    for (const [L, R] of vs) {
      const p = Math.max(peakOf(L), peakOf(R));
      peak = Math.max(peak, p);
      let i = 0;
      while (i < L.length && Math.max(Math.abs(L[i]), Math.abs(R[i])) < p * 0.1) i++;
      onset = Math.max(onset, i / RATE * 1000);
      let size = 1; while (size < L.length) size *= 2;
      const re = new Float64Array(size), im = new Float64Array(size);
      for (let k = 0; k < L.length; k++) re[k] = (L[k] + R[k]) / 2;
      fft(re, im);
      let all = 0, hi = 0, w = 0;
      for (let k = 1; k < size / 2; k++) { const e = re[k] ** 2 + im[k] ** 2, f = k * RATE / size; all += e; w += e * f; if (f > 5000) hi += e; }
      centroid = Math.max(centroid, w / all);
      high = Math.max(high, 10 * Math.log10(hi / all + 1e-20));
      first = Math.max(first, a2db(Math.abs(L[0])));
    }
    say(`${name.padEnd(12)} ${a2db(peak).toFixed(1)} | ${onset.toFixed(0)} | ${centroid.toFixed(0)} | ${high.toFixed(0)} | ${first.toFixed(0)}`);
    if (high > -20) fail(`${name}: too much energy above 5 kHz`);
    if (first > -40) fail(`${name}: starts with a step (click)`);
    // city and crowd fade up on purpose; every hit must sound within one frame
    if (name !== 'city' && onset > 1000 / FPS) fail(`${name}: onset ${onset.toFixed(0)} ms is later than one frame`);
  }

  // sync: find each cue's sound inside effects.wav by correlation, independent of how it was placed
  say('\n== sync (lag of each effect in effects.wav against its cue, ms)');
  let worst = 0;
  for (const p of placed) {
    const want = Math.round(o.when(p) * RATE), src = p.src[0], len = Math.min(src.length, 14400);
    const lag = d => { let s = 0, e = 1e-12; for (let i = 0; i < len; i += 3) { const v = fx[0][p.pos + d + i] || 0; s += v * src[i]; e += v * v; } return s / Math.sqrt(e); };
    let best = -Infinity, at = 0;
    for (let d = -2400; d <= 2400; d += 6) { const v = lag(d); if (v > best) { best = v; at = d; } }
    const err = (p.pos + at - want) / RATE * 1000;
    worst = Math.max(worst, Math.abs(err));
    if (Math.abs(err) > 1000 / FPS + 0.5) fail(`${p.shot} ${p.snd} at ${p.s}: ${err.toFixed(0)} ms off its cue`);
    for (const q of o.cueFile.quiet) {
      const s = o.timing.sentences.find(x => x.id === q.s), L = s.end - s.start;
      if ((p.db || 0) > -6 && p.t > s.start + q.from * L + 1e-3 && p.t < s.start + q.to * L - 1e-3) fail(`${p.shot} ${p.snd} is too loud while the number in ${q.s} is said (db ${p.db})`);
    }
  }
  say(`${placed.length} effects, worst error ${worst.toFixed(1)} ms (one frame = 33.3 ms). This checks against cues.json; match with the drawn picture needs eyes and ears.`);

  say('\n== clicks: biggest sample step within 100 ms of each music edit, against the film-wide 99.99th percentile step (fails only on a lone spike)');
  const steps = new Float32Array(N - 1);
  for (let i = 1; i < N; i++) steps[i - 1] = Math.abs(music[0][i] - music[0][i - 1]);
  const usual = Float32Array.from(steps).sort()[Math.floor(N * 0.9999)];
  let worstStep = 0;
  for (const e of o.edits) {
    const i = Math.round(e.t * RATE), v = peakOf(steps, i - 4800, i + 4800);
    worstStep = Math.max(worstStep, v / usual);
    // a click is a lone spike: loud, and far above everything a few ms around it (a drum hit is not)
    let j = Math.max(0, i - 4800);
    for (let k = j; k < Math.min(steps.length, i + 4800); k++) if (steps[k] > steps[j]) j = k;
    const around = Math.max(peakOf(steps, j - 480, j - 24), peakOf(steps, j + 24, j + 480));
    if (v > usual && v > around * 3) fail(`click at ${e.t.toFixed(2)} s (${e.what}): step ${(v / usual).toFixed(1)}x`);
  }
  say(`${o.edits.length} edits (${o.starts.length - 1} section changes, rest loops), worst ${worstStep.toFixed(2)}x`);
  o.plan.sections.forEach((s, i) => say(`  ${o.starts[i].toFixed(1).padStart(6)} s  ${s.track.padEnd(10)} ${s.name}  (asked ${Math.max(0, o.when(s)).toFixed(1)})`));

  say('\n== gaps: music below -60 dBFS for over 0.5 s, away from planned dips and fades');
  let run = 0, gaps = 0;
  for (let i = 0; i < N; i += 4800) {
    const quiet = Math.max(peakOf(music[0], i, i + 4800), peakOf(music[1], i, i + 4800)) < db2a(-60);
    const t = i / RATE, planned = t < 2 || t > o.LENGTH - o.plan.fadeOut - 1 || o.dips.some(d => Math.abs(t - d.t) < 1.5);
    run = quiet && !planned ? run + 1 : 0;
    if (run === 6) { gaps++; fail(`music gap near ${(t - 0.5).toFixed(1)} s`); }
  }
  say(`${gaps} unplanned gaps`);

  const km = A.kBlocks(...music), kf = A.kBlocks(...fx), kv = voice ? A.kBlocks(...voice) : null;
  const speaking = k => o.merged.some(([a, b]) => k / 10 >= a + 0.2 && k / 10 <= b - 0.2);
  const power = (blocks, keep) => { let s = 0, n = 0; blocks.forEach((p, k) => { if (keep(k)) { s += p; n++; } }); return n ? s / n : 0; };
  say('\n== loudness over time, LUFS (per part, K-weighted mean): music | effects' + (kv ? ' | voice' : ''));
  for (const part of [...new Set(o.timing.sentences.map(s => s.part))]) {
    const ss = o.timing.sentences.filter(s => s.part === part), a = ss[0].start * 10, b = ss[ss.length - 1].end * 10;
    const inPart = k => k >= a && k < b;
    say(`part ${String(part).padStart(2)}: ${lufs(power(km, inPart)).toFixed(1)} | ${lufs(power(kf, inPart)).toFixed(1)}` + (kv ? ` | ${lufs(power(kv, inPart)).toFixed(1)}` : ''));
  }
  const under = lufs(power(km, speaking)), between = lufs(power(km, k => !speaking(k)));
  say(`music while speech ${under.toFixed(1)}, between speech ${between.toFixed(1)} LUFS; below a -16 LUFS voice by ${(-16 - under).toFixed(1)} dB (target 14-18)`);
  if (-16 - under < 14 || -16 - under > 19.5) fail('music under speech is outside the target');
  let jump = 0;
  const rmsSec = []; for (let k = 0; k + 10 <= km.length; k += 10) rmsSec.push(lufs(km.slice(k, k + 10).reduce((s, v) => s + v, 0) / 10));
  say('music, one value per 10 s: ' + rmsSec.filter((_, i) => i % 10 === 5).map(v => v.toFixed(0)).join(' '));

  const fxPeak = a2db(Math.max(peakOf(fx[0]), peakOf(fx[1])));
  // loudest 400 ms of each effect against a -16 LUFS voice
  const loud = placed.map(p => { let m = 0; for (let k = Math.floor(p.pos / 4800) - 1; k <= p.pos / 4800 + 4; k++) if (k >= 0 && k + 4 <= kf.length) m = Math.max(m, (kf[k] + kf[k + 1] + kf[k + 2] + kf[k + 3]) / 4); return lufs(m); }).sort((a, b) => a - b);
  say(`\n== effects against voice: peak ${fxPeak.toFixed(1)} dBFS; momentary loudness median ${loud[loud.length >> 1].toFixed(1)}, loudest ${loud[loud.length - 1].toFixed(1)} LUFS (voice -16)`);
  if (loud[loud.length - 1] > -22) fail('an effect is within 6 dB of the voice');
  if (voice) {
    const v = A.gated(kv);
    say(`voice ${v.toFixed(1)} LUFS (${o.voiceKind})`);
  }
  say(`mix (${o.voiceKind}): ${o.mixLevel.I} LUFS integrated, true peak ${o.mixLevel.TP} dBTP, limiter working over 1 dB for ${(o.limited * 100).toFixed(2)}% of the time`);
  if (o.mixLevel.TP > -1.5) fail('true peak above -1.5 dB');
  if (voice && Math.abs(o.mixLevel.I + 16) > 1) fail('programme loudness is not about -16 LUFS');

  say('\nOnly ears can judge: whether each sound reads as the thing on screen, whether the tune is sweet and fits the mood, whether the bar edits feel musical, and balance on phone speakers.');
};
