// The storyteller voices: Phonon 31M by Gradium (Apache-2.0), running on this device. It says a whole passage the way a person would, breath and all.
import init, { Model } from './lib/phonon_tts.js';
import { align } from './align.js';
const RATE = 24000, PARTS = 3, BYTES = 64512352, ONE = 256136, PACE = 0.15; // PACE: how long the voices take over their words. Below 0 is quicker
export const PEOPLE = ['Easton', 'Micah', 'Russell', 'Sterling', 'Miles', 'Trevor', 'Preston', 'Harper', 'Juniper', 'Marlowe', 'Zoey', 'Hadley', 'Fennick', 'Godmother', 'Aldric', 'Grub'];
const file = (n) => new URL(n, import.meta.url).href;
// Newer browsers have a faster way to do the sums. This tiny program only loads where they do.
const quick = () => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 61, 1, 59, 0, 253, 12, ...Array(16).fill(0), 253, 12, ...Array(16).fill(0), 253, 12, ...Array(16).fill(0), 253, 133, 2, 11])); } catch { return false; } };
let model = null, book = null, ready = null; const known = new Map();
export function free() { model?.free(); model = null; ready = null; known.clear(); }
export const load = (io, progress) => (ready ||= (async () => {
  let got = 0; const more = (n) => { got += n; progress(Math.min(1, got / (BYTES + ONE * PEOPLE.length))); }, all = new Uint8Array(BYTES); let at = 0;
  await init({ module_or_path: await (await io.get(file(quick() ? 'lib/phonon_tts_bg.wasm' : 'lib/phonon_tts_simd_bg.wasm'))).arrayBuffer() });
  for (let i = 0; i < PARTS; i++) { const b = await io.bytesOf(file(`voices/real-${i}.bin`), more); all.set(b, at); at += b.length; } if (at !== BYTES) throw new Error('The voice file did not arrive whole. Try again.');
  book = await io.bytesOf(file('voices/real-people.bin'), more); const small = async (n) => new Uint8Array(await (await io.get(file(n))).arrayBuffer());
  model = await Model.load(all, await small('voices/real-tokenizer.json'), await small('voices/real-config.json'), 'q8', 'en', 'none', ['duration_delta=' + PACE], 'cpu');
})().catch((e) => { ready = null; throw e; }));
async function person(name) { if (!known.has(name)) { const i = Math.max(0, PEOPLE.indexOf(name)); known.set(name, model.add_voice(book.slice(i * ONE, (i + 1) * ONE))); await model.flush(); } return known.get(name); }
async function read(text, voice, seed) {
  const who = await person(voice), list = []; let n = 0; model.start_generation(who, text, 0.45, BigInt(seed));
  while (model.next_chunk() !== undefined) for (;;) { const p = await model.generation_step(); if (p === undefined) break; list.push(p); n += p.length; if (n > RATE * 60) { model.stop_generation(); break; } }
  try { model.stop_generation(); } catch { /* it had finished */ } const out = new Float32Array(n); let at = 0; for (const p of list) { out.set(p, at); at += p.length; } return out;
}
/** Faster or slower without changing how high the voice is: short overlapping slices, each placed where it fits the last one best. */
export function stretch(x, by) {
  if (Math.abs(by - 1) < 0.02) return x; const W = 960, H = 480, seek = 240, n = Math.floor(x.length / by), out = new Float32Array(n + W), win = Float32Array.from({ length: W }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / W)); let prev = 0;
  for (let o = 0; o < n; o += H) { let a = Math.round(o * by); if (o) { const want = prev + H; let best = -1e9, q = a; for (let d = -seek; d <= seek; d += 4) { const s = a + d; if (s < 0 || s + H >= x.length) continue; let c = 0, e = 1e-6; for (let i = 0; i < H; i += 4) { c += x[s + i] * (x[want + i] || 0); e += x[s + i] * x[s + i]; } c /= Math.sqrt(e); if (c > best) { best = c; q = s; } } a = q; } prev = a; for (let i = 0; i < W; i++) out[o + i] += (x[a + i] || 0) * (o || i > H ? win[i] : 1); }
  return out.slice(0, n);
}
/** The storyteller's sound: a close, bright voice that stays loud and clear over music. Rumble out, bite up, boxiness down, and the quiet words lifted to the loud ones. */
export function polish(x) {
  const n = x.length, y = Float32Array.from(x), pass = (kind, hz, db, q = 0.8) => { const A = 10 ** (db / 40), w = (2 * Math.PI * hz) / RATE, c = Math.cos(w), al = Math.sin(w) / 2 / q, r = 2 * Math.sqrt(A) * al; let b0, b1, b2, a0, a1, a2;
    if (kind === 'cut') { b0 = (1 + c) / 2; b1 = -1 - c; b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (kind === 'bell') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
    else { const s = kind === 'low' ? 1 : -1; b0 = A * (A + 1 - s * (A - 1) * c + r); b1 = s * 2 * A * (A - 1 - s * (A + 1) * c); b2 = A * (A + 1 - s * (A - 1) * c - r); a0 = A + 1 + s * (A - 1) * c + r; a1 = -s * 2 * (A - 1 + s * (A + 1) * c); a2 = A + 1 + s * (A - 1) * c - r; }
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < n; i++) { const v = y[i], o = (b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o; } };
  pass('cut', 70, 0, 0.7); pass('low', 180, 1); pass('bell', 380, -2, 1); pass('bell', 3400, 2.5, 0.8); pass('high', 8000, 1.5);
  let s = 0, m = 0; for (const v of y) if (Math.abs(v) > 0.02) { s += v * v; m++; } const g = 0.13 / (Math.sqrt(s / (m || 1)) || 1); let e = 0; const up = 1 - Math.exp(-1 / (0.004 * RATE)), dn = 1 - Math.exp(-1 / (0.09 * RATE));
  for (let i = 0; i < n; i++) { const v = y[i] * g, a = Math.abs(v); e += (a > e ? up : dn) * (a - e); const over = Math.max(1, e / 0.1); y[i] = Math.tanh(v * over ** -0.5 * 1.3) * 0.84; } return y;
}
/** Same job as the other voices: a line, or a passage cut back into its lines, each with the time of every word. */
export async function speak({ text, parts, voice, speed, pitch, tight }, { sounds, sayWords, respeed, tighten }) {
  if (parts) text = parts.join(' '); const written = text.trim().split(/\s+/).filter(Boolean), { str, words } = await sounds(text), said = sayWords(written).join(' ').replace(/…/g, '...').replace(/\s+/g, ' ').trim();
  // Now and then a reading skips or adds something. The timing shows it, and then it is read again.
  let got = null; for (const seed of [42, 7, 1234]) { const pcm = await read(said, voice, seed); if (!pcm.length) continue; const m = align(pcm, str, words), per = pcm.length / RATE / Math.max(1, str.replace(/[^\p{L}]/gu, '').length), odd = m.cost + (per < 0.045 || per > 0.17 ? 1 : 0); if (!got || odd < got.odd) got = { pcm, odd, words: m.words }; if (odd < 0.3) break; }
  if (!got) throw new Error('This line could not be spoken. Change a word and try again.');
  const { pcm } = got, S = (t) => Math.round(t * RATE);
  const piece = (from, to, own, rest) => {
    let top = 0; for (let i = from; i < to; i++) top = Math.max(top, Math.abs(pcm[i])); let a = from, b = to - 1; const q = Math.max(0.004, top * 0.025); while (a < b && Math.abs(pcm[a]) < q) a++; while (b > a && Math.abs(pcm[b]) < q) b--; a = Math.max(from, a - 480); b = Math.min(to, b + rest);
    const wave = stretch(respeed(pcm, a, b, pitch), speed / pitch), n = wave.length, fade = Math.min(240, n >> 2); for (let i = 0; i < fade; i++) { wave[i] *= i / fade; wave[n - 1 - i] *= i / fade; }
    const t = (s) => Math.min(n / RATE, Math.max(0, (s - a / RATE) / speed)), timed = own.map(([w, x, y]) => [w, t(x), t(y)]); if (tight) { const r = tighten(wave, timed, tight * 1.5); r.pcm = polish(r.pcm); return r; } return { pcm: wave, rate: RATE, words: timed };
  };
  if (!parts) return piece(0, pcm.length, got.words, 1200);
  const groups = [], cuts = [0]; let at = 0; for (const p of parts) { const n = p.trim().split(/\s+/).filter(Boolean).length; groups.push(got.words.slice(at, at + n)); at += n; }
  for (let g = 1; g < groups.length; g++) { const x = Math.max(cuts[g - 1] + 1, S(groups[g - 1].at(-1)[2]) - 1900), y = Math.min(pcm.length - 1, S(groups[g][0][1]) + 1900); let best = x, low = Infinity; for (let i = x; i + 480 <= y; i += 60) { let s = 0; for (let k = i; k < i + 480; k++) s += pcm[k] * pcm[k]; if (s < low) { low = s; best = i + 240; } } cuts.push(best); }
  cuts.push(pcm.length); return { parts: groups.map((g, i) => piece(cuts[i], cuts[i + 1], g, 2600)) };
}
