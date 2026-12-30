// "Field manual": prints an episode as pages from an old two-ink manual. Objects are drawn from simple
// shapes the writer describes, and their parts can turn and slide, so a trick can be shown working.
import { COVER, coverAt } from './cover.js';
import { keysOf } from './punch.js';
import { chunksFor, drawWords, isStyle } from './captions.js';
import { clamp, lerp, ease, shotAt, captionChunks, drawCaption, drawTitle, drawOutro } from './timeline.js';
export const INK = { paper: '#F1E7D0', light: '#F8F1E0', ink: '#232E1F', green: '#A5B07A', rust: '#DB5A2E', gold: '#E9B53C', khaki: '#D3BF93', steel: '#C3C8B0', brown: '#A9784A', blue: '#8FB4BE', cream: '#FBF6E8' };
const col = (c, d) => INK[c] || (/^#[0-9a-f]{6}$/i.test(c || '') ? c : d);
const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
const tiles = new Map();
function dots(g, color, density, k = 1) {
  const key = color + density.toFixed(2); if (!tiles.has(key)) { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.fillStyle = color; for (const [a, b] of [[4, 4], [12, 12]]) { x.beginPath(); x.arc(a, b, 4.2 * Math.sqrt(density), 0, 7); x.fill(); } tiles.set(key, c); }
  const p = g.createPattern(tiles.get(key), 'repeat'); p.setTransform(new DOMMatrix().scale(1 / k)); return p;
}
function print(g, p, { fill, tone, density = 0.14, lw = 6, k = 1, off = 5, line = INK.ink, open = false } = {}) { // colour a little out of register, dots, then the ink line
  g.save(); if (!open && fill) { g.fillStyle = INK.paper; g.fill(p, 'evenodd'); g.save(); g.globalCompositeOperation = 'multiply'; g.translate(off / k, (-off * 0.8) / k); g.fillStyle = fill; g.fill(p, 'evenodd'); g.restore(); if (density > 0.01) { g.fillStyle = dots(g, tone || INK.ink, density, k); g.fill(p, 'evenodd'); } }
  if (lw) { g.strokeStyle = line; g.lineWidth = lw / k; g.lineJoin = g.lineCap = 'round'; g.stroke(p); } g.restore();
}
const cache = new WeakMap();
function pathOf(s) {
  if (cache.has(s)) return cache.get(s); const p = new Path2D(), n = (a) => a.map((v) => num(v));
  try { if (s.d) p.addPath(new Path2D(String(s.d))); else if (s.circle) { const [x, y, r] = n(s.circle); p.arc(x, y, Math.abs(r), 0, 6.2832); } else if (s.ellipse) { const [x, y, a, b] = n(s.ellipse); p.ellipse(x, y, Math.abs(a), Math.abs(b), 0, 0, 6.2832); } else if (s.rect) { const [x, y, w, h, r = 0] = n(s.rect); p.roundRect(x, y, w, h, Math.max(0, r)); } else if (s.line) { const q = n(s.line); p.moveTo(q[0], q[1]); for (let i = 2; i + 1 < q.length; i += 2) p.lineTo(q[i], q[i + 1]); } } catch { /* a shape that can't be read is left out */ }
  cache.set(s, p); return p;
}
const box = (g, x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };

export async function createManual() {
  await Promise.all([document.fonts.load('80px Saira'), document.fonts.load('80px Barlow')].map((p) => p.catch(() => {})));
  const D = 'Saira', B = 'Barlow'; let page = null, memo = null, chunks = null, keys = null, single = false, W = 1080;
  function paper() {
    if (page) return page; const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const g = c.getContext('2d'); g.fillStyle = INK.paper; g.fillRect(0, 0, 1080, 1920);
    let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,100,60,.055)' : 'rgba(255,255,255,.12)'; const z = 1 + r() * 3; g.fillRect(r() * 1080, r() * 1920, z, z); }
    for (let i = 0; i < 9; i++) { g.fillStyle = dots(g, INK.khaki, 0.15 + i * 0.1); g.fillRect(0, 1400 + i * 58, 1080, 58); }
    g.fillStyle = INK.ink; g.globalAlpha = 0.16; for (let i = 0; i < 8; i++) for (const k of [0, 1]) g.fillRect(90 + k * 470, 1560 + i * 34, (i + k * 2) % 5 === 4 ? 210 : 400 + ((i * 37 + k * 53) % 30), 11);
    g.globalAlpha = 0.55; g.strokeStyle = INK.ink; g.lineWidth = 3; g.strokeRect(30, 30, 1020, 1860); for (const [x, y] of [[80, 80], [1000, 80], [80, 1840], [1000, 1840]]) { g.beginPath(); g.arc(x, y, 14, 0, 7); g.moveTo(x - 24, y); g.lineTo(x + 24, y); g.moveTo(x, y - 24); g.lineTo(x, y + 24); g.stroke(); } page = c; return c;
  }
  const text = (g, s, x, y, size, o = {}) => { g.font = `${size}px ${o.font || D}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; const mw = o.max || 940, w = g.measureText(s).width; if (w > mw) g.font = `${(size * mw) / w}px ${o.font || D}`; if (o.halo) { g.strokeStyle = INK.paper; g.lineWidth = size * 0.34; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = o.color || INK.ink; g.fillText(s, x, y); return Math.min(w, mw); };

  function object(g, ep, d, tf, moves, f0, u) {
    const ob = ep.objects?.[d.object]; if (!ob) return; g.save(); g.translate(tf.x, tf.y); g.rotate((tf.rotate * Math.PI) / 180); g.scale(tf.scale, tf.scale); g.translate(-500, -500);
    for (const part of ob.parts || []) {
      if (d.hide?.includes(part.id) || (d.show?.length && !d.show.includes(part.id))) continue; g.save();
      for (const m of moves) { if (m.part !== part.id || (m.object && m.object !== d.object)) continue; const f = m.f ?? f0, back = m.back ?? 1; const a = num(m.from, 0.1), b = Math.max(a + 0.02, num(m.to, 0.8)); let p = clamp((f - a) / (b - a)); if (m.times > 1) { const q = p * m.times; p = p >= 1 ? 1 : 0.5 - 0.5 * Math.cos((q % 1) * Math.PI * 2); } else p = ease(0, 1, p); p *= back; const [ax, ay] = (m.about || part.about || [500, 500]).map((v) => num(v, 500)), [sx, sy] = (m.slide || [0, 0]).map((v) => num(v)); g.translate(sx * p, sy * p); if (m.turn) { g.translate(ax, ay); g.rotate((num(m.turn) * p * Math.PI) / 180); g.translate(-ax, -ay); } if (m.fade) g.globalAlpha *= 1 - p; }
      if (part.wobble) { const [ax, ay] = (part.about || [500, 500]).map((v) => num(v, 500)); g.translate(ax, ay); g.rotate(Math.sin(u * 3.1) * Math.exp(-u * 0.7) * num(part.wobble) * 0.0175); g.translate(-ax, -ay); }
      for (const s of part.shapes || []) { if (s.text) { g.save(); g.translate(num(s.x, 500), num(s.y, 500)); text(g, String(s.text).slice(0, 24), 0, 0, num(s.size, 60), { color: col(s.fill, INK.ink) }); g.restore(); continue; } print(g, pathOf(s), { fill: s.line ? null : s.fill === 'none' ? null : col(s.fill, INK.steel), density: clamp(num(s.tone, 0.12), 0, 0.75), lw: num(s.lw, 6), k: tf.scale, open: !!s.line, off: 5 }); }
      g.restore();
    } g.restore();
  }
  const place = (d) => ({ x: num(d.x, 500), y: num(d.y, 400), scale: clamp(num(d.scale, 0.7), 0.05, 4), rotate: num(d.rotate, 0) });

  return {
    size(w) { W = w; void W; }, forget() { memo = null; }, end() {},
    frame(g, ep, tl, t) {
      const card = t - tl.outro; if (card > 0) t = tl.outro; // the last picture holds under the end card
      const opening = t < COVER; if (opening) ({ t } = coverAt(ep, tl, t)); // the page opens big, as its own thumbnail
      if (memo !== tl || single !== (isStyle(ep.captions) && ep.captions)) { memo = tl; single = isStyle(ep.captions) && ep.captions; keys = keysOf(tl); chunks = single ? chunksFor(tl, single) : captionChunks(tl, 18); } const si = shotAt(tl, t), sh = ep.shots[si], ts = tl.shots[si], prev = ep.shots[si - 1], u = t - ts.start, f = clamp(u / ts.dur);
      g.save(); g.drawImage(paper(), 0, 0); const first = (opening || t < Math.min(3.4, tl.shots[0].dur + (tl.shots[1]?.dur || 0))) && (ep.bigTitle || []).length; const intro = ease(0, 0.28, u);
      if (!first && sh.fig) { text(g, 'FIG. ' + si, 90, 300, 58, { align: 'left' }); text(g, String(sh.fig).slice(0, 30).toUpperCase(), 90, 356, 44, { align: 'left', font: B, color: '#55604A', max: 700 }); }
      // the drawing area: 1000 wide, 800 high, starting at (40, 430)
      if (opening) { const wide = Math.max(300, ...(sh.draw || []).map((d) => Math.abs(num(d.x, 500) - 500) + 440 * num(d.scale, 0.7))), k = clamp(480 / wide, 1.02, 1.5); g.save(); g.translate(540, 1080); g.scale(k, k); g.translate(-540, -830); } g.save(); g.translate(40, 430); const z = sh.zoom; if (z) { const p = ease(num(z.from, 0.1), num(z.to, 0.45), f), k = lerp(1, clamp(num(z.k, 1.8), 1, 5), p), zx = num(z.x, 500), zy = num(z.y, 400); g.translate(lerp(0, 500 - zx * k, p) * 1 + (1 - p) * 0, lerp(0, 400 - zy * k, p)); g.scale(k, k); } else { const k = 1 + 0.025 * f; g.translate(500, 400); g.scale(k, k); g.translate(-500, -400); }
      // a part that was turned or moved in the last picture eases home instead of snapping
      const still = (prev?.moves || []).filter((m) => !(m.times > 1) && intro < 1).map((m) => ({ ...m, f: 1, back: 1 - intro }));
      for (const d of sh.draw || []) { const moves = [...(prev?.draw?.some((q) => q.object === d.object) ? still : []), ...(sh.moves || [])], to = place(d), was = prev?.draw?.find((q) => q.object === d.object); let tf = to; if (was) { const a = place(was); tf = { x: lerp(a.x, to.x, intro), y: lerp(a.y, to.y, intro), scale: lerp(a.scale, to.scale, intro), rotate: lerp(a.rotate, to.rotate, intro) }; } else if (si) { const e = ease(num(d.at, 0) * ts.dur, num(d.at, 0) * ts.dur + 0.32, u); const now = !num(d.at, 0) && !['drop', 'slide'].includes(d.enter); if (e <= 0 && !now) continue; /* what a page opens with is there from its first frame, so the page never flashes empty */ const back = 1 + 0.12 * Math.sin(e * Math.PI); tf = d.enter === 'drop' ? { ...to, y: lerp(-900, to.y, e) } : d.enter === 'slide' ? { ...to, x: lerp(1500, to.x, e) } : { ...to, scale: to.scale * (now ? lerp(0.74, 1, e) : Math.max(0.02, e)) * back }; } const n = clamp(Math.round(num(d.count, 1)), 1, 24); for (let i = 0; i < n; i++) object(g, ep, d, n > 1 ? { ...tf, x: tf.x + (i % 6 - 2.5) * 165 * (tf.scale / 0.16), y: tf.y + Math.floor(i / 6) * 175 * (tf.scale / 0.16) } : tf, moves, f, u); }
      if (sh.ring) { const [x, y, r] = sh.ring.map((v) => num(v)); const p = ease(0.25, 0.45, f); g.save(); g.strokeStyle = INK.rust; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, Math.max(4, r), -2.2, -2.2 + 6.2832 * p); if (p > 0) g.stroke(); g.restore(); }
      for (const a of sh.arrows || []) { const p = ease(num(a.at, 0.3), num(a.at, 0.3) + 0.15, f); if (p <= 0) continue; g.save(); g.strokeStyle = g.fillStyle = col(a.color, INK.rust); g.lineWidth = 13; g.lineCap = 'round'; let ex, ey, an; if (a.turn) { const [x, y, r] = (a.circle || [500, 400, 260]).map((v) => num(v)), s = a.turn === 'left' ? -1 : 1, a0 = -1.57 - s * 0.95, a1 = a0 + s * 1.9 * p; g.beginPath(); g.arc(x, y, Math.abs(r), a0, a1, s < 0); g.stroke(); ex = x + Math.cos(a1) * r; ey = y + Math.sin(a1) * r; an = a1 + (s * Math.PI) / 2; } else { const [x0, y0, x1, y1] = (a.line || [300, 400, 700, 400]).map((v) => num(v)); ex = lerp(x0, x1, p); ey = lerp(y0, y1, p); g.beginPath(); g.moveTo(x0, y0); g.lineTo(ex, ey); g.stroke(); an = Math.atan2(y1 - y0, x1 - x0); } g.translate(ex, ey); g.rotate(an); g.beginPath(); g.moveTo(36, 0); g.lineTo(-14, -28); g.lineTo(-14, 28); g.closePath(); g.fill(); g.restore(); }
      (sh.labels || []).slice(0, 5).forEach((l, i) => { const at = l.at === undefined ? 0.15 + i * 0.16 : num(l.at), p = ease(at, at + 0.08, f); if (p <= 0) return; const x = num(l.x, 500), y = num(l.y, 200), size = num(l.size, 46) * (0.8 + 0.2 * p); g.save(); g.globalAlpha = p; if (l.to) { const [tx, ty] = l.to.map((v) => num(v)); g.strokeStyle = INK.ink; g.lineWidth = 4; g.beginPath(); const ang = Math.atan2(ty - y, tx - x); g.moveTo(x + Math.cos(ang) * size * 1.1, y + Math.sin(ang) * size * 0.75); g.lineTo(tx, ty); g.stroke(); g.fillStyle = INK.ink; g.beginPath(); g.arc(tx, ty, 9, 0, 7); g.fill(); } text(g, String(l.text || '').slice(0, 26).toUpperCase(), x, y, size, { color: col(l.color, INK.ink), halo: true, max: 620 }); g.restore(); });
      g.restore(); if (opening) g.restore();
      // things that never zoom: big words, a time line, a stamp
      if (sh.big?.text) { const p = ease(num(sh.big.at, 0.05), num(sh.big.at, 0.05) + 0.1, f), y = 430 + num(sh.big.y, sh.draw?.length ? 40 : 330); if (p > 0) { g.save(); g.globalAlpha = p; g.translate(540, y); g.scale(1.25 - 0.25 * p, 1.25 - 0.25 * p); text(g, String(sh.big.text).slice(0, 18).toUpperCase(), 0, 0, sh.draw?.length ? 150 : 210, { color: col(sh.big.color, INK.rust), max: 900, halo: true }); if (sh.big.sub) text(g, String(sh.big.sub).slice(0, 34), 0, sh.draw?.length ? 104 : 150, 58, { font: B, halo: true }); g.restore(); } }
      if (sh.timeline?.length) { const L = sh.timeline.slice(0, 5), y = 760; g.save(); g.strokeStyle = INK.ink; g.lineWidth = 8; g.lineCap = 'round'; const e = ease(0.02, 0.75, f); g.beginPath(); g.moveTo(130, y); g.lineTo(130 + 820 * e, y); g.stroke(); L.forEach((q, i) => { const x = L.length > 1 ? 160 + (760 * i) / (L.length - 1) : 540, on = ease((0.72 * i) / L.length, (0.72 * i) / L.length + 0.08, f); if (on <= 0) return; g.globalAlpha = on; print(g, pathOf({ circle: [x, y, 24] }), { fill: INK.rust, density: 0 }); const up = i % 2 ? 1 : -1; text(g, String(q.year || '').slice(0, 9), x, y + up * 96, 78, { halo: true, max: 250 }); text(g, String(q.text || '').slice(0, 26), x, y + up * 166, 42, { font: B, halo: true, max: 300 }); }); g.restore(); }
      if (sh.stamp) { const p = ease(0.55, 0.63, f); if (p > 0) { const s = String(sh.stamp).slice(0, 18).toUpperCase(); g.save(); g.translate(540, 430 + num(sh.stampY, 640)); g.rotate(-0.11); g.scale(1.6 - 0.6 * p, 1.6 - 0.6 * p); g.globalAlpha = p; g.font = `76px ${D}`; const w = Math.min(860, g.measureText(s).width) + 60; g.fillStyle = INK.light; const b = box(g, -w / 2, -62, w, 124, 8); g.fill(b); g.strokeStyle = INK.rust; g.lineWidth = 8; g.stroke(b); text(g, s, 0, 4, 76, { color: INK.rust, max: 860 }); g.restore(); } }
      if (opening) { g.translate(540, 330); g.scale(1.12, 1.12); g.translate(-540, -350); } if (first) drawTitle(g, ep.bigTitle, { font: D, main: INK.ink, accent: INK.rust, draw: (c, s, x, y, size, fill) => text(c, s, x, y - 20, size * 0.92, { color: fill, max: 900 }) });
      if (!opening && !(card > 0) && single) drawWords(g, single, chunks, t, { x: 520, y: 1300, size: 0.85, font: B, accent: ep.accent, keys }); else if (!opening && !(card > 0) && ep.captions !== 'none') drawCaption(g, chunks, t, { x: 520, y: 1300, size: 78, font: B, on: '#FFD25A', stroke: '#1C2518' }); g.restore(); if (card > 0) drawOutro(g, card, D, tl.asks);
    },
  };
}
