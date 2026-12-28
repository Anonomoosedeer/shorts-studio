// Finds when each word is said in a recording, from the sounds the words should make: vowels are loud and low, "s" is all hiss, "p" and "t" are tiny silences.
// Every way of laying the sounds over the recording is weighed, and the best one is kept.
const STEP = 240, RATE = 24000, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
//            seconds, loudness, hiss
const KIND = { vowel: [0.085, 0.92, 0.12], glide: [0.055, 0.72, 0.1], nasal: [0.06, 0.62, 0.08], sib: [0.095, 0.5, 0.95], zed: [0.07, 0.5, 0.65], fric: [0.075, 0.3, 0.55], soft: [0.05, 0.5, 0.25], stop: [0.075, 0.22, 0.4], hard: [0.06, 0.35, 0.2] };
const OF = {}; for (const [k, s] of Object.entries({ vowel: 'aeiouyæɑɐɒɔəɘɚɛɜɝɞɨɪʊʌʉɵøœᵻ', glide: 'lɹrjwɫɾ', nasal: 'mnŋ', sib: 'sʃʧ', zed: 'zʒʤ', fric: 'fθ', soft: 'vðhɦ', stop: 'ptkʔ', hard: 'bdɡg' })) for (const c of s) OF[c] = k;
const REST = { ',': 0.12, ';': 0.2, ':': 0.2, '.': 0.32, '!': 0.32, '?': 0.32, '…': 0.4, '—': 0.2 };

/** str: the sounds of the text. words: [word, from, to], places in str. Gives [word, start, end] in seconds, and how badly the recording fits (about 0.1 is good). */
export function align(pcm, str, words) {
  const T = Math.max(1, Math.floor(pcm.length / STEP)), loud = new Float32Array(T), hiss = new Float32Array(T);
  for (let t = 0; t < T; t++) { let e = 0, d = 0; for (let i = Math.max(1, t * STEP - 120), z = Math.min(pcm.length, t * STEP + 360); i < z; i++) { const v = pcm[i], q = v - pcm[i - 1]; e += v * v; d += q * q; } loud[t] = Math.sqrt(e / 480); hiss[t] = clamp((Math.sqrt(d / (e + 1e-7)) - 0.15) / 0.75, 0, 1); }
  const top = [...loud].sort((a, b) => a - b)[Math.floor(T * 0.93)] || 1e-4; for (let t = 0; t < T; t++) loud[t] = clamp(1 + Math.log10(loud[t] / top + 1e-6) / 1.7, 0, 1); // 0 is silence, 1 is the loud part of a vowel
  const units = [{ rest: 0.05, at: 0 }]; [...str].reduce((at, c) => { const k = OF[c]; if (k) units.push({ k, at, sec: KIND[k][0] }); else if (c === 'ː') units.at(-1).sec += 0.04; else if (c === 'ˈ') units.push({ up: true }); else if (REST[c]) units.push({ rest: REST[c], at }); return at + c.length; }, 0);
  const U = []; let up = false; for (const u of units) { if (u.up) { up = true; continue; } if (up && u.k === 'vowel') { u.sec *= 1.25; up = false; } U.push(u); } U.push({ rest: 0.08, at: str.length });
  let talk = 0; for (let t = 0; t < T; t++) if (loud[t] > 0.35) talk++; const scale = clamp((talk * STEP) / RATE / (U.reduce((s, u) => s + (u.sec || 0), 0) || 1), 0.45, 1.8), N = U.length;
  let was = new Float32Array(T + 1).fill(1e9), now; was[0] = 0; const back = new Uint8Array(N * (T + 1)), sum = new Float32Array(T + 1);
  for (let i = 0; i < N; i++) {
    const u = U[i], rest = u.rest !== undefined, K = KIND[u.k], want = rest ? 0 : Math.max(1.5, (u.sec * scale * RATE) / STEP), most = rest ? 200 : Math.min(60, Math.ceil(want * 4)), least = rest ? 0 : 1; now = new Float32Array(T + 1).fill(1e9);
    for (let t = 0; t < T; t++) sum[t + 1] = sum[t] + (rest ? Math.max(0, loud[t] - 0.12) * 1.6 : Math.abs(loud[t] - K[1]) * (loud[t] > K[1] ? 0.5 : 1) + Math.abs(hiss[t] - K[2]) * 0.7 * Math.min(1, loud[t] * 2));
    const fee = new Float32Array(most + 1); for (let d = least; d <= most; d++) fee[d] = rest ? (d ? 0.15 + Math.abs(Math.log((d * STEP) / RATE / u.rest)) * 0.12 : u.rest * 1.5) : 1.1 * Math.log(d / want) ** 2;
    for (let t = 0; t <= T; t++) { let best = 1e9, bd = least; for (let d = least, m = Math.min(most, t); d <= m; d++) { const c = was[t - d] + sum[t] - sum[t - d] + fee[d]; if (c < best) { best = c; bd = d; } } now[t] = best; back[i * (T + 1) + t] = bd; }
    was = now;
  }
  const from = new Float32Array(N), to = new Float32Array(N); for (let i = N - 1, t = T; i >= 0; i--) { const d = back[i * (T + 1) + t]; to[i] = (t * STEP) / RATE; t = Math.max(0, t - d); from[i] = (t * STEP) / RATE; }
  let last = 0; const out = words.map(([w, a, b]) => { let s = null, e = null; for (let i = 0; i < N; i++) if (U[i].k && U[i].at >= a && U[i].at < b) { s ??= from[i]; e = to[i]; } s ??= last; e ??= s + 0.05; last = e; return [w, s, e]; });
  return { words: out, cost: was[T] / T };
}
