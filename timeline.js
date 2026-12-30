// Works out when every shot, line and word happens. Both shows use it.
import { needs } from './fight-list.js';
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, p) => a + (b - a) * p;
export const ease = (a, b, t) => { const p = clamp((t - a) / (b - a || 1e-6)); return p * p * (3 - 2 * p); };
export const seeded = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); let x = (h >>> 0) % 2147483646 + 1; return () => (x = (x * 16807) % 2147483647) / 2147483647; };

const HUSH = /…|\b(alone|quiet|quietly|whispered|dark|gone|died|empty|nobody|never came|goodbye|tears|cried|slowly|silent|secret)\b/i;
/** How a line is said, read from its own words: a shout is quick and high, a short flat line lands slowly, a hushed one drops. No two lines get quite the same pace. */
export function feel(text) {
  const s = String(text || '').trim(), n = s.split(/\s+/).length, r = seeded(s), end = s.replace(/["”']+$/, '').slice(-1), f = end === '!' ? [1.06, 1.045, 1.15] : end === '?' ? [0.97, 1.03, 1] : HUSH.test(s) ? [0.93, 0.975, 0.88] : n < 6 ? [0.91, 0.99, 1.05] : n > 17 ? [1.04, 1, 1] : [1, 1, 1];
  return { speed: f[0] * (0.98 + r() * 0.04), pitch: f[1] * (0.99 + r() * 0.02), gain: f[2] };
}

// The key a voice take is stored under. If the words or the voice change, the take is made again.
export const takeKey = (line, cast) => cast?.file && !line.whisper ? ['own', cast.file, line.text].join('|') : ['d5', 'real', cast?.voice, cast?.speed, cast?.pitch, line.whisper ? 'w' : '', line.text].join('|');

function guess(text, k = 0.68) { // word times before there is a voice
  const w = text.split(/\s+/).filter(Boolean); let t = 0; const out = [];
  for (const x of w) { const d = 0.13 + x.length * 0.045; out.push([x, t, t + d]); t += d + (/[.!?…]$/.test(x) ? 0.28 : /[,;:]$/.test(x) ? 0.14 : 0.03); }
  out.forEach((w) => { w[1] *= k; w[2] *= k; }); return { dur: out.length ? out[out.length - 1][2] + 0.05 : 0.4, words: out, env: null };
}
export function envelope(pcm, rate) { const h = Math.round(rate / 30), out = []; let mx = 0.001; for (let i = 0; i < pcm.length; i += h) { let s = 0; const e = Math.min(pcm.length, i + h); for (let k = i; k < e; k++) s += pcm[k] * pcm[k]; const v = Math.sqrt(s / (e - i)); mx = Math.max(mx, v); out.push(v); } return out.map((v) => v / mx); }

const OUTRO = 2.8; // seconds of end card after the story
/** What the one who tells the story says over the end card. Nobody says it in a story without words. */
export function outroLine(ep) {
  if (ep.ending === 'loop') return null; // nothing after the last word, so the video runs straight back into its start
  const n = new Map(); for (const s of ep.shots) for (const l of s.lines || []) if (l.text) n.set(l.who, (n.get(l.who) || 0) + 1);
  return n.size ? { who: [...n].sort((a, b) => b[1] - a[1])[0][0], text: 'Like, subscribe and comment!' } : null;
}
export function buildTimeline(ep, takes) {
  const shots = [], lines = []; let t = 0;
  const said = (ln, si, li, at) => {
    const cast = ep.cast.find((c) => c.id === ln.who) || ep.cast[0], take = takes?.get(takeKey(ln, cast)) || guess(ln.text, cast?.voice === 'town narrator' ? 0.6 / (cast.speed || 1) : undefined); // the narrator talks faster than the rest (measured)
    const f = (cast?.file ? clamp(cast.fast || 1, 0.8, 1.5) : 1) * clamp(ln.slow || 1, 0.8, 1); // a line that was said too fast can be played slower, and a narration from a file can be played a little faster
    const L = { shot: si, line: li, who: ln.who, whisper: !!ln.whisper, gain: feel(ln.text).gain, start: at, dur: take.dur / f, env: f === 1 || !take.env ? take.env : Array.from({ length: Math.ceil(take.env.length / f) }, (_, i) => take.env[Math.min(take.env.length - 1, Math.round(i * f))]), pcm: take.pcm, rate: take.rate * f, words: take.words.map(([w, a, b]) => [w, at + a / f, at + b / f]) };
    lines.push(L); return L;
  };
  ep.shots.forEach((sh, si) => {
    const start = t; let at = t + (si === 0 ? 0.04 : ep.show === 'town' ? 0.05 : 0.14); const own = [];
    (sh.lines || []).forEach((ln, li) => {
      if (!ln.text) return;
      if (li) at += clamp(ln.gap ?? (ep.show === 'town' ? 0.1 : 0.2), 0, 2.5);
      const L = said(ln, si, li, at); own.push(L); at += L.dur;
    });
    const rest = ep.show !== 'town' ? 0.16 : si === ep.shots.length - 1 ? 0.5 : ep.shots[si + 1].music === 'none' ? 0.3 : 0.05; // a held breath before the quiet moment, and an ending that gets to land
    const end = own.length ? at + clamp(sh.pause ?? rest, 0, 3) : start + clamp(sh.seconds ?? 1.4, 0.6, 5);
    const dur = Math.max(0.7, needs(sh), end - start); shots.push({ start, dur, lines: own }); t = start + dur;
  });
  const outro = t + 0.12, ask = outroLine(ep), L = ask && said(ask, ep.shots.length - 1, -1, outro + 0.15);
  if (ep.ending === 'loop') return { total: outro, outro, asks: [], shots, lines };
  const asks = ASKS.map(([word], i) => { const w = L?.words.find(([x]) => x.toLowerCase().startsWith(word.toLowerCase())); return w ? w[1] - outro : 0.15 + i * 0.35; }); // each button lands on its word
  return { total: outro + Math.max(OUTRO, L ? L.dur + 0.65 : 0), outro, asks, shots, lines }; // the story ends at outro, the video at total
}
export const shotAt = (tl, t) => { let i = tl.shots.length - 1; while (i > 0 && t < tl.shots[i].start) i--; return i; };
export function mouth(tl, who, t) { for (const l of tl.lines) if (l.who === who && t >= l.start - 0.02 && t < l.start + l.dur) return l.env ? clamp((l.env[Math.floor((t - l.start) * 30)] || 0) * 1.5) : 0.35 + 0.35 * Math.abs(Math.sin(t * 17)); return 0; }

const LIPS = [[/^(oo|ou|ow|oa|o|u|w|q)/, 'o'], [/^(m|b|p)/, 'm'], [/^(f|v|ph)/, 'f'], [/^(ee|ea|ie|ei|i|e|y|s|z|c|x|t|d|n|l|k|g|r|h|j)/, 'e'], [/^a/, 'a']];
/** The shape the lips make right now, read from the letters of the word being said: a, e, o, m (closed), f (teeth on lip). */
export function lips(tl, who, t) {
  for (const l of tl.lines) if (l.who === who && t >= l.start - 0.02 && t < l.start + l.dur) for (const [w, a, b] of l.words) if (t >= a && t < b) { const s = w.toLowerCase().replace(/[^a-z]/g, ''); if (!s) return 'e'; const at = Math.min(s.length - 1, Math.floor(clamp((t - a) / Math.max(0.05, b - a)) * s.length)), hit = LIPS.find(([r]) => r.test(s.slice(at))); return hit ? hit[1] : 'e'; } return 'e';
}

/** The looks captions can have, drawn in captions.js, or none. Without any of them it is two or three words with the spoken one lit up. */
export const CAPTIONS = ['one word', 'pop', 'box', 'comic', 'neon', 'type', 'none'];
/** max: how many letters fit in one go. 0 gives every word a caption of its own. */
export function captionChunks(tl, max = 18) {
  const out = [];
  for (const l of tl.lines) { let cur = []; const push = () => { if (cur.length) out.push({ who: l.who, whisper: l.whisper, words: cur }); cur = []; };
    for (const w of l.words) { if (cur.length && cur.map((x) => x[0]).join(' ').length + w[0].length + 1 > max) push(); cur.push(w); if (/[.,?!…:;]["”]?$/.test(w[0]) || cur.map((x) => x[0]).join(' ').length > max * 0.66) push(); } push(); }
  out.forEach((c, i) => { c.a = c.words[0][1] - 0.04; const e = c.words[c.words.length - 1][2] + 0.28, n = out[i + 1]; c.b = n ? Math.min(e, n.words[0][1] - 0.04) : e; });
  return out;
}
export function outlined(g, txt, x, y, size, fill, font, stroke = '#17131f', st = 0.24) { g.font = `${size}px ${font}`; g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = size * st; g.strokeText(txt, x, y); g.fillStyle = fill; g.fillText(txt, x, y); }
export function drawCaption(g, chunks, t, o) {
  const c = chunks.find((q) => t >= q.a && t < q.b); if (!c) return;
  const txt = c.words.map((w) => (c.whisper ? w[0] : o.upper ? w[0].toUpperCase().replace(/[.,;:]$/, '') : w[0].replace(/[.,;:]$/, '')));
  let size = o.size; const f = o.font, only = o.one && !c.whisper; g.font = `${size}px ${f}`; const width = () => txt.reduce((s, w) => s + g.measureText(w).width, 0) + (g.measureText(' ').width + size * 0.06) * (txt.length - 1); let tot = width();
  if (tot > 850) { size *= 850 / tot; g.font = `${size}px ${f}`; tot = width(); }
  const p = clamp((t - c.a) / 0.11), pop = only ? 0.72 + 0.28 * p + 0.16 * Math.sin(p * Math.PI) : 0.9 + 0.1 * clamp((t - c.a) / 0.09); // a single word jumps out
  g.save(); g.translate(o.x, o.y); g.scale(pop, pop); if (c.whisper) g.transform(1, 0, -0.16, 1, 0, 0); g.textAlign = 'left'; g.textBaseline = 'middle';
  let x = -tot / 2; const gp = g.measureText(' ').width + size * 0.06;
  txt.forEach((w, i) => { const on = t >= c.words[i][1] - 0.02 && t < (c.words[i + 1]?.[1] ?? c.b); outlined(g, w, x, 0, size, c.whisper ? '#9ff0ff' : on ? o.on : '#fff', f, o.stroke, only ? 0.32 : undefined); x += g.measureText(w).width + gp; }); g.restore();
}
export function drawTitle(g, lines, o) { // the big words that hold the first seconds
  const L = lines.filter(Boolean).slice(0, 2); if (!L.length) return; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(540, 330); if (o.tilt) g.rotate(o.tilt);
  L.forEach((s, i) => { const txt = o.upper === false ? s : s.toUpperCase(); let z = i ? 150 : 132; g.font = `${z}px ${o.font}`; const w = g.measureText(txt).width; if (w > 900) z *= 900 / w; (o.draw || outlined)(g, txt, 0, i * 136, z, i ? o.accent : o.main, o.font, o.stroke, 0.2); }); g.restore();
}
const ASKS = [['Like', '#2f7bff', 'M2 10h4v11H2zM8 21V10l5-8c2 0 3 1 2.5 3L14.5 9H20c1.5 0 2.3 1 2 2.5l-1.8 7.5c-.4 1.3-1.2 2-2.5 2z'], ['Subscribe', '#e5333d', 'M12 2a2 2 0 0 1 2 2c3 1 4 3.5 4 6v5l2 3H4l2-3v-5c0-2.5 1-5 4-6a2 2 0 0 1 2-2zM9.5 19.5h5a2.5 2.5 0 0 1-5 0z'], ['Comment', '#1f9d61', 'M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-6 5v-5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z']];
/** The end card: like, subscribe and comment over the last picture, clear of the buttons YouTube puts at the right and the bottom. */
export function drawOutro(g, t, font, asks) {
  g.save(); g.fillStyle = `rgba(12,9,22,${0.62 * clamp(t / 0.25)})`; g.fillRect(0, 0, 1080, 1920); g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  ASKS.forEach(([word, color, icon], i) => { const p = clamp((t - asks[i]) / 0.25); if (!p) return; const k = p + 0.18 * Math.sin(p * Math.PI) + 0.025 * Math.sin((t - i * 0.35) * 6) * p; // lands with a bounce, then keeps breathing
    g.save(); g.translate(540, 660 + i * 220); g.scale(k, k); g.fillStyle = color; g.beginPath(); g.roundRect(-350, -88, 700, 176, 88); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 10; g.stroke(); g.fillStyle = '#fff'; g.font = `96px ${font}`; g.fillText(word.toUpperCase(), -160, 6, 430); g.translate(-295, -48); g.scale(4, 4); g.fill(new Path2D(icon)); g.restore(); });
  g.restore();
}
