// The words on the picture. Each style shows them at the moment they are said, and makes the word that matters big and coloured.
import { captionChunks, clamp, outlined, seeded } from './timeline.js';
export const STYLES = [['one word', 'Big word'], ['pop', 'Pop'], ['box', 'Moving box'], ['comic', 'Comic'], ['neon', 'Neon'], ['type', 'Typed out']];
const FIT = { 'one word': 0, pop: 13, box: 17, comic: 17, neon: 13, type: 30 }, WIDE = 830; // letters in one go, and how much room there is beside YouTube's buttons
export const isStyle = (n) => n in FIT;
export const chunksFor = (tl, name) => captionChunks(tl, FIT[name]);
const ink = '#0e0a18', clean = (w, quiet) => (quiet ? w : w.replace(/[.,;:]$/, '')), luma = (h) => { const v = parseInt(h.slice(1), 16) || 0; return ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255; };
/** An accent that can be read on a dark edge: a dark one is lifted. */
const bright = (c) => { const h = /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#ffd83d', l = luma(h); if (l > 0.42) return h; const k = (0.5 - l) / (1 - l), v = parseInt(h.slice(1), 16); return '#' + [v >> 16, (v >> 8) & 255, v & 255].map((q) => Math.round(q + (255 - q) * k).toString(16).padStart(2, '0')).join(''); };
const jump = (u, d = 0.13) => { const p = clamp(u / d); return 0.62 + 0.38 * p + 0.2 * Math.sin(p * Math.PI); };
/** o: x, y (the middle of the words), size (1 is normal), font, accent, keys (the words that matter) */
export function drawWords(g, name, chunks, t, o) {
  const c = chunks.find((q) => t >= q.a && t < q.b); if (!c) return; const hot = bright(o.accent), F = o.font, Z = (o.size || 1) * { 'one word': 164, pop: 122, box: 92, comic: 92, neon: 124, type: 66 }[name], up = name !== 'type', r = seeded(c.words[0][0] + c.a.toFixed(2)), tilt = r() * 2 - 1;
  const W = c.words.map((w) => ({ s: up && !c.whisper ? clean(w[0]).toUpperCase() : clean(w[0], true), a: w[1], key: !c.whisper && o.keys?.has(w) })); W.forEach((w, i) => { w.on = t >= w.a - 0.02 && t < (W[i + 1]?.a ?? c.b); w.said = t >= w.a - 0.02; w.z = Z * (w.key && ['pop', 'neon'].includes(name) ? 1.34 : 1); });
  const size = (w) => { g.font = `${w.z}px ${F}`; return g.measureText(w.s).width; }, space = Z * 0.3, wide = (row) => row.reduce((n, w) => n + w.w, 0) + space * (row.length - 1);
  g.save(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; W.forEach((w) => { w.w = size(w); });
  // One row, or two when it doesn't fit. What is still too wide gets smaller.
  let rows = [W]; if (W.length > 1 && wide(W) > WIDE * (name === 'type' ? 1 : 0.92)) { let cut = 1, best = 1e9; for (let i = 1; i < W.length; i++) { const m = Math.max(wide(W.slice(0, i)), wide(W.slice(i))); if (m < best) { best = m; cut = i; } } rows = [W.slice(0, cut), W.slice(cut)]; }
  const most = Math.max(...rows.map(wide)), k = Math.min(1, WIDE / most); g.translate(o.x, o.y); const u = t - c.a;
  if (name === 'one word') { const w = W[0], big = w.key ? 1.22 : 1, q = Math.min(k, WIDE / (w.w * big)); g.rotate((w.key ? tilt * 4 + Math.sin(u * 46) * 2.2 * Math.exp(-u * 9) : 0) * Math.PI / 180); g.scale(q * big * jump(u), q * big * jump(u)); if (c.whisper) g.transform(1, 0, -0.16, 1, 0, 0); if (w.key) outlined(g, w.s, -w.w / 2 + 7, 11, w.z, ink, F, ink, 0.34); outlined(g, w.s, -w.w / 2, 0, w.z, c.whisper ? '#9ff0ff' : w.key ? hot : '#fff', F, ink, 0.3); g.restore(); return; }
  g.scale(k, k); const tall = Z * (name === 'type' ? 1.3 : 1.12), back = (pad, fill, edge, lw, rad, dx = 0, dy = 0) => { const h = tall * rows.length + pad; g.beginPath(); g.roundRect(-most / 2 - pad + dx, -h / 2 + dy, most + pad * 2, h, rad); g.fillStyle = fill; g.fill(); if (edge) { g.strokeStyle = edge; g.lineWidth = lw; g.stroke(); } };
  if (name === 'comic') { const p = jump(u, 0.12); g.rotate(tilt * 2.4 * Math.PI / 180); g.scale(p, p); back(30, ink, null, 0, 4, 11, 13); back(30, '#ffe45c', ink, 9, 4); } else if (name === 'type') { g.globalAlpha = clamp(u / 0.08); back(26, 'rgba(12,9,22,.8)', null, 0, 20); }
  const at = []; rows.forEach((row, j) => { let x = -wide(row) / 2; for (const w of row) { at.push([w, x, (j - (rows.length - 1) / 2) * tall]); x += w.w + space; } });
  if (name === 'box') { const i = Math.max(0, W.findLastIndex((w) => w.said)), [a, x, y] = at[i], p = clamp((t - a.a + 0.02) / 0.09), e = 1 - (1 - p) ** 3, prev = i && at[i - 1][2] === y ? at[i - 1] : at[i], mixed = (m, n) => m + (n - m) * e, bx = mixed(prev[1], x), bw = mixed(prev[0].w, a.w), s = 1 + 0.07 * Math.sin(p * Math.PI); g.fillStyle = ink; g.beginPath(); g.roundRect(bx - 27, y - tall * 0.54 + 9, bw + 54, tall * 1.02, 28); g.fill(); g.fillStyle = hot; g.beginPath(); g.roundRect(bx - 25 * s, y - tall * 0.52 * s - 2, bw + 50 * s, tall * 0.98 * s, 26); g.fill(); }
  for (const [w, x, y] of at) { const v = t - w.a, one = (fill, f) => { g.save(); g.translate(x + w.w / 2, y); f?.(); g.translate(-w.w / 2, 0); fill(); g.restore(); };
    if (name === 'pop') { if (!w.said) continue; one(() => outlined(g, w.s, 0, 0, w.z, w.key ? hot : '#fff', F, ink, 0.26), () => { const p = jump(v, 0.11); g.scale(p, p); if (w.key) g.rotate(tilt * 0.06); }); }
    else if (name === 'box') outlined(g, w.s, x, y + 4, w.z, w.on ? ink : '#fff', F, w.on ? 'rgba(0,0,0,0)' : ink, 0.22);
    else if (name === 'comic') { g.font = `${w.z}px ${F}`; g.fillStyle = w.key ? '#d3202f' : ink; g.globalAlpha = w.said ? 1 : 0.32; g.fillText(w.s, x, y + 5); g.globalAlpha = 1; }
    else if (name === 'neon') { if (!w.said) continue; const c0 = w.key ? hot : '#6ff4ff', f = v < 0.16 ? (Math.floor(v * 50) % 2 ? 0.45 : 1) : 1; g.globalAlpha = f; one(() => { g.font = `${w.z}px ${F}`; g.shadowColor = c0; g.strokeStyle = 'rgba(8,4,24,.85)'; g.lineWidth = w.z * 0.2; g.strokeText(w.s, 0, 0); g.shadowBlur = 46; g.strokeStyle = c0; g.lineWidth = w.z * 0.075; g.strokeText(w.s, 0, 0); g.strokeText(w.s, 0, 0); g.shadowBlur = 0; g.fillStyle = '#fff'; g.fillText(w.s, 0, 0); }); g.globalAlpha = 1; }
    else if (w.said) { const n = Math.max(1, Math.ceil(w.s.length * clamp((v + 0.03) / 0.12))); g.font = `${w.z}px ${F}`; g.fillStyle = w.key ? hot : '#fff'; g.fillText(w.s.slice(0, n), x, y + 2); if (w.on && t % 0.4 < 0.25) g.fillRect(x + g.measureText(w.s.slice(0, n)).width + 7, y - w.z * 0.4, 6, w.z * 0.8); } }
  g.restore();
}

// ---------- the sound written next to where it happens ----------
const NOISE = { boom: 'BOOM!', thud: 'THUD!', smash: 'SMASH!', crash: 'CRASH!', splash: 'SPLASH!', poof: 'POOF!', pop: 'POP!', ding: 'DING!', bell: 'DING DONG!', boing: 'BOING!', honk: 'HONK!', horn: 'HOOONK!', clunk: 'CLUNK!', crack: 'CRACK!', smack: 'SMACK!', whoosh: 'WHOOSH!', roar: 'ROAR!', growl: 'GRRR!', bark: 'WOOF!', buzz: 'BZZZ!', sneeze: 'ACHOO!', rumble: 'RUMBLE!', gasp: 'GASP!', squeak: 'SQUEAK!', clap: 'CLAP!', blast: 'BLAST!', freeze: 'FREEZE!', click: 'CLICK!', stomp: 'STOMP!', drum: 'BA-DUM!' };
export const noiseWord = (sound) => NOISE[sound] || '';
/** A star with the sound in it. u: seconds since it started. */
export function drawNoise(g, word, u, seed, accent) {
  const long = 0.85; if (!word || u < 0 || u > long) return; const r = seeded('n' + seed), side = r() < 0.5 ? -1 : 1, p = jump(u, 0.12) * (1 - clamp((u - long + 0.12) / 0.12)), n = 13, R = 200;
  g.save(); g.translate(540 + side * 255, 330 + r() * 70); g.rotate(side * (0.12 + r() * 0.08) + Math.sin(u * 40) * 0.03 * Math.exp(-u * 8)); g.scale(p, p); g.lineJoin = 'round';
  const star = (k) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, q = (i % 2 ? 0.74 : 1 + 0.16 * Math.sin(i * 2.7)) * R * k; g.lineTo(Math.cos(a) * q * 1.2, Math.sin(a) * q * 0.78); } g.closePath(); };
  g.save(); g.translate(12, 14); star(1); g.fillStyle = ink; g.fill(); g.restore(); star(1); g.fillStyle = '#e8303c'; g.fill(); g.strokeStyle = ink; g.lineWidth = 11; g.stroke(); star(0.78); g.fillStyle = bright(accent); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '96px Lilita'; const z = Math.min(96, (96 * 330) / g.measureText(word).width); outlined(g, word, 0, 4, z, '#fff', 'Lilita', ink, 0.24); g.restore();
}

// ---------- one scene turning into the next ----------
export const SEAM = 0.17, OPEN = 0.24; // seconds before the cut, and after it
/** Draws the picture on its way out (p from 0 to 1) or on its way in. Every one is done with the one picture there is, so any moment can be drawn by itself. */
export function drawSeam(g, pic, kind, out, p, accent) {
  const s = out ? p * p : (1 - p) ** 2, hot = bright(accent), full = () => g.drawImage(pic, 0, 0, 1080, 1920), about = (k, a, f = 1) => { g.save(); g.globalAlpha = f; g.translate(540, 860); g.rotate(a); g.scale(k, k); g.translate(-540, -860); full(); g.restore(); };
  if (kind === 'zoom') { for (let i = 0; i < 9; i++) about(1 + s * (out ? 0.9 : 0.55) * (0.55 + i * 0.075), 0, 1 / (i + 1)); }
  else if (kind === 'spin') { const d = out ? 1 : -1; for (let i = 0; i < 9; i++) { const q = s * (0.6 + i * 0.06); about(1 + q * 1.5, d * q * 0.75, 1 / (i + 1)); } }
  else if (kind === 'flash') { about(1 + s * 0.09, 0); g.fillStyle = `rgba(255,252,240,${(out ? 0.25 : 0.95) * s})`; g.fillRect(0, 0, 1080, 1920); }
  else if (kind === 'glow') { full(); for (const [x, y, r, c, k] of [[980, 260, 1300, '255,170,90', 0.95], [80, 1500, 1200, '255,110,140', 0.7]]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${k * s})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, 1080, 1920); } }
  else if (kind === 'iris') { full(); const r = 1250 * (1 - s); g.fillStyle = ink; g.beginPath(); g.rect(0, 0, 1080, 1920); g.moveTo(540 + Math.max(0.1, r), 800); g.arc(540, 800, Math.max(0.1, r), 0, 7, true); g.fill('evenodd'); if (r > 4) { g.strokeStyle = hot; g.lineWidth = 22; g.beginPath(); g.arc(540, 800, r, 0, 7); g.stroke(); } }
  else { full(); const n = 6, h = 1920 / n; for (let i = 0; i < n; i++) { const q = clamp((out ? p : 1 - p) * 1.9 - (out ? i : n - 1 - i) * 0.17), w = 1500 * (1 - (1 - q) ** 2); if (!q) continue; g.fillStyle = i % 2 ? hot : ink; g.beginPath(); const a = out ? -210 : 1290 - w, b = out ? -210 + w : 1290; g.moveTo(a, i * h - 1); g.lineTo(b + 90, i * h - 1); g.lineTo(b - 90, (i + 1) * h + 1); g.lineTo(a - (out ? 0 : 180), (i + 1) * h + 1); g.fill(); } }
}
