// A narration made somewhere else, as one sound file: finds every line and every word in it.
// The studio's own reading of the same words is the map. Both are turned into pictures of sound, and the best path that
// walks through the two together shows which moment of the file belongs to which word.
const RATE = 24000, HOP = 480, WIN = 1024, BANDS = 22, SEC = HOP / RATE;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let l = 2; l <= n; l <<= 1) { const a = (-2 * Math.PI) / l, h = l >> 1; for (let k = 0; k < h; k++) { const c = Math.cos(a * k), s = Math.sin(a * k); for (let i = k; i < n; i += l) { const x = re[i + h] * c - im[i + h] * s, y = re[i + h] * s + im[i + h] * c; re[i + h] = re[i] - x; im[i + h] = im[i] - y; re[i] += x; im[i] += y; } } } }
const HANN = Float32Array.from({ length: WIN }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / WIN)), mel = (f) => 2595 * Math.log10(1 + f / 700), hz = (m) => 700 * (10 ** (m / 2595) - 1);
const EDGE = Array.from({ length: BANDS + 2 }, (_, i) => (hz(mel(110) + ((mel(7400) - mel(110)) * i) / (BANDS + 1)) * WIN) / RATE);

/** Fifty times a second: how loud each band is, and how that is changing. The colour of the voice itself is taken out. */
function picture(pcm) {
  const n = Math.max(1, Math.floor(pcm.length / HOP)), W = BANDS * 2, F = new Float32Array(n * W), loud = new Float32Array(n), re = new Float64Array(WIN), im = new Float64Array(WIN), B = new Float32Array(n * BANDS);
  for (let f = 0; f < n; f++) { im.fill(0); const at = f * HOP + HOP / 2 - WIN / 2; let e = 0; for (let i = 0; i < WIN; i++) { const v = pcm[at + i] || 0; re[i] = v * HANN[i]; e += v * v; } loud[f] = Math.sqrt(e / WIN); fft(re, im); for (let b = 0; b < BANDS; b++) { const [lo, mid, hi] = [EDGE[b], EDGE[b + 1], EDGE[b + 2]]; let s = 0; for (let k = Math.ceil(lo); k < hi; k++) s += (re[k] * re[k] + im[k] * im[k]) * (k < mid ? (k - lo) / (mid - lo) : (hi - k) / (hi - mid)); B[f * BANDS + b] = Math.log(s + 1e-9); } }
  const top = [...loud].sort((a, b) => a - b)[Math.floor(n * 0.95)] || 1e-4, talks = (f) => loud[f] > top * 0.06; const floor = Math.log(1e-9 + (top * 0.02) ** 2 * 40);
  for (let b = 0; b < BANDS; b++) { let m = 0, c = 0, v = 0; for (let f = 0; f < n; f++) { B[f * BANDS + b] = Math.max(B[f * BANDS + b], floor); if (talks(f)) { m += B[f * BANDS + b]; c++; } } m /= c || 1; for (let f = 0; f < n; f++) if (talks(f)) v += (B[f * BANDS + b] - m) ** 2; const sd = Math.sqrt(v / (c || 1)) || 1; for (let f = 0; f < n; f++) B[f * BANDS + b] = clamp((B[f * BANDS + b] - m) / sd, -3, 3); }
  for (let f = 0; f < n; f++) for (let b = 0; b < BANDS; b++) { F[f * W + b] = B[f * BANDS + b]; F[f * W + BANDS + b] = (B[Math.min(n - 1, f + 2) * BANDS + b] - B[Math.max(0, f - 2) * BANDS + b]) * 0.7; }
  return { n, F, W, loud, top };
}

/** Where in the file each moment of the studio's reading is. */
async function match(A, B, tick) {
  const n = A.n, m = B.n, W = A.W, slope = m / n, wide = Math.ceil(Math.max(250, m * 0.16)), span = Math.min(m, 2 * wide + 1), from = new Int32Array(n), back = new Uint8Array(n * span); let was = new Float32Array(span).fill(1e9), now = new Float32Array(span);
  for (let i = 0; i < n; i++) from[i] = clamp(Math.round(i * slope) - wide, 0, m - span);
  let t = performance.now(); for (let i = 0; i < n; i++) {
    const s = from[i], d = i ? s - from[i - 1] : 0; for (let k = 0; k < span; k++) { const j = s + k; let c = 0; for (let b = i * W, q = j * W, e = b + W; b < e; b++, q++) { const x = A.F[b] - B.F[q]; c += x < 0 ? -x : x; } c /= W;
      if (!i) { now[k] = c + (k ? now[k - 1] : 0); back[k] = 1; continue; } const up = k + d < span ? was[k + d] + c * 1.0 + 0.12 : 1e9, dia = k + d - 1 >= 0 && k + d - 1 < span ? was[k + d - 1] + c * 1.35 : 1e9, left = k ? now[k - 1] + c * 0.75 + 0.06 : 1e9;
      if (dia <= up && dia <= left) { now[k] = dia; back[i * span + k] = 0; } else if (left <= up) { now[k] = left; back[i * span + k] = 1; } else { now[k] = up; back[i * span + k] = 2; } }
    [was, now] = [now, was]; if (performance.now() - t > 40) { tick?.(i / n); await new Promise((r) => setTimeout(r)); t = performance.now(); } }
  const lo = new Int32Array(n).fill(m), hi = new Int32Array(n); let i = n - 1, j = m - 1; const cost = was[clamp(j - from[i], 0, span - 1)] / (n + m); while (i >= 0 && j >= 0) { lo[i] = Math.min(lo[i], j); hi[i] = Math.max(hi[i], j); const w = back[i * span + clamp(j - from[i], 0, span - 1)]; if (i === 0) { j--; continue; } if (w === 0) { i--; j--; } else if (w === 1) j--; else i--; }
  return { cost, at: (f) => { const q = clamp(f, 0, n - 1), a = Math.floor(q), z = Math.min(n - 1, a + 1), c = (x) => (lo[x] + hi[x]) / 2; return c(a) * (1 - q + a) + c(z) * (q - a); } };
}

const trim = (pcm) => { let top = 0; for (const v of pcm) top = Math.max(top, Math.abs(v)); let a = 0, b = pcm.length; while (a < b && Math.abs(pcm[a]) < top * 0.03) a++; while (b > a && Math.abs(pcm[b - 1]) < top * 0.03) b--; return pcm.subarray(Math.max(0, a - 1200), Math.min(pcm.length, b + 1200)); };
/** refs: the studio's own takes of the lines, in order. file: the narration, 24000 a second, one channel. Gives a take for each line. */
export async function findLines(refs, file, tick) {
  const pcm = trim(file), gap = Math.round(0.16 * RATE), size = refs.reduce((n, r) => n + r.pcm.length + gap, 0), whole = new Float32Array(size), starts = []; let at = 0; for (const r of refs) { starts.push(at); whole.set(r.pcm, at); at += r.pcm.length + gap; }
  const said = size / RATE, got = pcm.length / RATE; if (got < said * 0.45 || got > said * 2.6) throw new Error(`This recording is ${Math.round(got)} seconds, but these words take about ${Math.round(said)}. It looks like a different story, or only part of it.`);
  const A = picture(whole), B = picture(pcm), M = await match(A, B, tick), to = (s) => M.at((s * RATE) / HOP), cuts = [0];
  // Between two lines the cut goes to the longest quiet stretch near where they meet.
  for (let i = 1; i < refs.length; i++) { const a = refs[i - 1], end = to(starts[i - 1] / RATE + (a.words.at(-1)?.[2] ?? a.pcm.length / RATE)), go = to(starts[i] / RATE + (refs[i].words[0]?.[1] ?? 0)), mid = (end + go) / 2; let best = 1e9, q = Math.round(mid); for (let f = Math.max(cuts[i - 1] + 5, Math.floor(Math.min(end, go) - 9)); f <= Math.min(B.n - 1, Math.ceil(Math.max(end, go) + 9)); f++) { let e = 0; for (let k = -2; k <= 2; k++) e += B.loud[clamp(f + k, 0, B.n - 1)]; const s = e / 5 / B.top + Math.abs(f - mid) * 0.004; if (s < best) { best = s; q = f; } } cuts.push(q); }
  cuts.push(B.n);
  const lines = refs.map((r, i) => { let a = cuts[i], b = cuts[i + 1]; const quiet = B.top * 0.05; while (a < b - 4 && B.loud[a] < quiet) a++; while (b > a + 4 && B.loud[b - 1] < quiet) b--; const s0 = Math.max(cuts[i] * HOP, a * HOP - 700), s1 = Math.min(cuts[i + 1] * HOP, b * HOP + 1700, pcm.length), out = pcm.slice(s0, s1), fade = Math.min(240, out.length >> 2), dur = out.length / RATE; for (let k = 0; k < fade; k++) { out[k] *= k / fade; out[out.length - 1 - k] *= k / fade; }
    let last = 0; const words = r.words.map(([w, x, y]) => { const p = clamp(to(starts[i] / RATE + x) * SEC - s0 / RATE, last, dur), e = clamp(to(starts[i] / RATE + y) * SEC - s0 / RATE, p + 0.04, Math.max(p + 0.04, dur)); last = p; return [w, p, e]; }); return { pcm: out, rate: RATE, words }; });
  return { lines, cost: M.cost };
}
/** Any sound file (or a few, one after the other) as plain sound the studio can cut. */
export async function openSound(files) {
  const parts = []; for (const f of files) { const C = window.OfflineAudioContext || window.webkitOfflineAudioContext; let b; try { b = await new C(1, 1, 44100).decodeAudioData(await f.arrayBuffer()); } catch { throw new Error('This file isn\'t a sound the browser can open. MP3, WAV and M4A work.'); } if (b.duration > 600) throw new Error('This recording is longer than ten minutes. Pick the one for this story.'); const c = new C(1, Math.max(1, Math.ceil(b.duration * RATE)), RATE), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(); parts.push((await c.startRendering()).getChannelData(0)); }
  const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out;
}
