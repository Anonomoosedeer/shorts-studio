// Lets anyone in an episode wear one of the person's own avatars. An avatar answers to the same calls
// as the creatures, so shots, props, moods and talking all work on it unchanged.
import { T } from './world.js';
import { bounds, faceNormal, empty } from './avatar-import.js';
import { hero, roundEdges } from './hero.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const p = clamp((v - a) / (b - a)); return p * p * (3 - 2 * p); };
const HALF = 0.5; // the studio's people have legs 1 unit long; R6 legs are 2 studs
const ready = new Map(); let set = null; // filled by cast.js: id -> { sorted, face, cover, art, rev }
export const wardrobe = { put(id, v) { ready.set(id, v); }, drop(id) { ready.delete(id); }, has: (id) => ready.has(id), get: (id) => ready.get(id), ids: () => [...ready.entries()].sort((a, b) => (a[1].odd ? 1 : 0) - (b[1].odd ? 1 : 0) || (a[1].made || 0) - (b[1].made || 0)).map((e) => e[0]), putSet(v) { set = v; }, set: () => set };
Object.assign(wardrobe, { want: () => {}, roster: () => [], faded: () => {}, playing: (ep) => new Map(ep.cast.map((c) => [c.id, c.avatar])) }); // cast.js fills these in: want(id) loads somebody who is needed, roster() is everybody there is, playing(ep) says which avatar plays each person
const lot = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
export const chance = lot;
/** Who stands around in the back. Every video gets its own mix, always the same one for that video. Nobody from the cast, never the main character, no pirates. */
const RARE = [' main ', ' odd ', ' king ', ' queen ', ' wizard ', ' knight ', ' pirate ', ' thief ', ' baby ', ' astronaut ', ' lifeguard ', ' fire '];
export function crowdPick(n, ep, school) {
  const busy = new Set(wardrobe.playing(ep).values()), is = (r, w) => (r.tags || '').includes(` ${w} `), all = wardrobe.roster().filter((r) => !busy.has(r.id) && !RARE.some((w) => (r.tags || '').includes(w))), kids = all.filter((r) => is(r, 'pupil') || is(r, 'kid')), pool = school && kids.length > 3 ? kids : all.filter((r) => !is(r, 'pupil'));
  return pool.map((r) => [lot((ep.id || ep.title || '') + r.id) + (school && is(r, 'pupil') ? 0.35 : 0), r.id]).sort((a, b) => b[0] - a[0]).slice(0, n).map((q) => q[1] + '#0');
}
export const wearKey = (c) => (c.avatar && ready.has(c.avatar) ? c.avatar + ':' + ready.get(c.avatar).rev : '');

const css = (c) => '#' + new T.Color().setRGB(...c, T.SRGBColorSpace).getHexString();
function material(p, tone) {
  let map = null, cut = false;
  if (p.canvas) {
    let c = p.canvas; const px = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data; let clear = 0; for (let i = 3; i < px.length; i += 16) if (px[i] < 128) clear++;
    if (clear) { if (p.body) { const f = document.createElement('canvas'); f.width = c.width; f.height = c.height; const g = f.getContext('2d', { willReadFrequently: true }); g.fillStyle = css(p.color); g.fillRect(0, 0, f.width, f.height); g.drawImage(c, 0, 0); c = f; } else cut = true; }
    map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.flipY = p.flipY; map.wrapS = map.wrapT = T.RepeatWrapping; map.anisotropy = 4;
  }
  const m = new T.MeshStandardMaterial({ map, roughness: map || p.body ? 0.62 : /cloth/.test(p.name) ? 0.92 : 0.36, side: p.body ? T.FrontSide : T.DoubleSide }); if (!map) m.color.setRGB(...p.color, T.SRGBColorSpace);
  if (cut) m.alphaTest = 0.5; if (p.opacity < 0.99) { m.transparent = true; m.opacity = p.opacity; } return tone === undefined ? m : hero(m, { skin: tone, cloth: p.body ? 1 : 0, rim: p.body ? 1 : 1.25 });
}
function geometry(pos, nor, uv, o) { const g = new T.BufferGeometry(), q = new Float32Array(pos.length); for (let i = 0; i < q.length; i += 3) { q[i] = (pos[i] - o[0]) * HALF; q[i + 1] = (pos[i + 1] - o[1]) * HALF; q[i + 2] = (pos[i + 2] - o[2]) * HALF; } g.setAttribute('position', new T.BufferAttribute(q, 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); return g; }

// ---------- limbs that bend ----------
/** Cuts every triangle along level planes, so a plain block has edges where a joint has to bend. */
function sliced(p, planes) {
  let tris = []; for (let i = 0; i < p.pos.length / 3; i += 3) tris.push([0, 1, 2].map((k) => { const v = i + k; return [p.pos[v * 3], p.pos[v * 3 + 1], p.pos[v * 3 + 2], p.nor[v * 3], p.nor[v * 3 + 1], p.nor[v * 3 + 2], p.uv[v * 2], p.uv[v * 2 + 1]]; }));
  for (const y of planes) { const next = []; for (const t of tris) { const up = t.map((v) => v[1] > y + 1e-5), dn = t.map((v) => v[1] < y - 1e-5); if (!up.some(Boolean) || !dn.some(Boolean)) { next.push(t); continue; }
    const A = [], B = []; for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3]; if (!dn[k]) A.push(a); if (!up[k]) B.push(a); if ((up[k] && dn[(k + 1) % 3]) || (dn[k] && up[(k + 1) % 3])) { const q = (y - a[1]) / (b[1] - a[1]), m = a.map((v, i) => v + (b[i] - v) * q); A.push(m); B.push(m); } }
    for (const l of [A, B]) for (let k = 1; k + 1 < l.length; k++) next.push([l[0], l[k], l[k + 1]]); } tris = next; }
  const v = tris.flat(); return { pos: v.flatMap((q) => q.slice(0, 3)), nor: v.flatMap((q) => q.slice(3, 6)), uv: v.flatMap((q) => q.slice(6, 8)) };
}
const I4 = new T.Matrix4();
/** One moving piece over three joints: the upper part, a joint that turns half as far (so the bend stays full and round), and the lower part. */
function bendy(p, o, y, soft, mat, skeleton) {
  const Y = y / HALF + o[1], D = soft / HALF, q = sliced(p, [Y + D, Y + D * 0.5, Y, Y - D * 0.5, Y - D]), g = (p.body ? roundEdges : (v) => v)(geometry(q.pos, q.nor, q.uv, o)), n = q.pos.length / 3, ix = new Uint16Array(n * 4), w = new Float32Array(n * 4), at = g.attributes.position;
  for (let i = 0; i < n; i++) { const u = Math.max(0, Math.min(2, 1 - (at.getY(i) - y) / soft)), a = Math.min(1, Math.floor(u)), k = u - a; ix[i * 4] = a; ix[i * 4 + 1] = a + 1; w[i * 4] = 1 - k; w[i * 4 + 1] = k; }
  g.setAttribute('skinIndex', new T.BufferAttribute(ix, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(w, 4)); const m = new T.SkinnedMesh(g, mat); m.bind(skeleton, I4); m.frustumCulled = false; return m;
}
/** Gives a joint a second one below it, y down from it. */
function hinge(top, y) { const half = new T.Bone(), low = new T.Bone(), back = new T.Matrix4().makeTranslation(0, -y, 0); half.position.y = low.position.y = y; top.add(half, low); return { half, low, y, skeleton: new T.Skeleton([top, half, low], [I4.clone(), back, back.clone()]), turn(x, z = 0) { low.rotation.set(x, 0, z); half.rotation.set(x / 2, 0, z / 2); } }; }

/** The avatar's own skin color, read from the sides and back of its head where there is no face. */
function skin(parts) {
  const count = new Map();
  for (const p of parts) { const px = p.canvas?.getContext('2d', { willReadFrequently: true }); for (let i = 0; i < p.pos.length / 9; i++) { if (faceNormal(p.pos, i * 9)[2] > 0.1) continue; let c = p.color; if (px) { let u = 0, v = 0; for (let k = 0; k < 3; k++) { u += p.uv[i * 6 + k * 2] / 3; v += p.uv[i * 6 + k * 2 + 1] / 3; } u -= Math.floor(u); v -= Math.floor(v); if (p.flipY) v = 1 - v; const d = px.getImageData(Math.min(p.canvas.width - 1, (u * p.canvas.width) | 0), Math.min(p.canvas.height - 1, (v * p.canvas.height) | 0), 1, 1).data; if (d[3] > 127) c = [d[0] / 255, d[1] / 255, d[2] / 255]; } const key = c.map((x) => Math.round(x * 24)).join(), o = count.get(key) || { n: 0, c }; o.n++; count.set(key, o); } }
  return [...count.values()].sort((a, b) => b.n - a.n)[0]?.c || parts[0].color;
}
/** A skin over the front of the avatar's own head, so a face picture follows whatever head shape it has. */
function facePatch(parts, joint, pivot) {
  const pos = [], nor = [], uv = [], b = bounds(parts.map((p) => p.pos)), s = b.getSize(new T.Vector3()), size = Math.min(s.x, s.y) * 0.96, cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2;
  for (const p of parts) for (let i = 0; i < p.pos.length; i += 9) { if (faceNormal(p.pos, i)[2] < 0.12) continue; for (let k = i; k < i + 9; k += 3) { pos.push(p.pos[k], p.pos[k + 1], p.pos[k + 2]); nor.push(p.nor[k], p.nor[k + 1], p.nor[k + 2]); uv.push((p.pos[k] - cx) / size + 0.5, (p.pos[k + 1] - cy) / size + 0.5); } }
  if (!pos.length) return null; const g = roundEdges(geometry(pos, nor, uv, pivot)), tone = skin(parts), mk = (n) => hero( new (n > 1 ? T.MeshPhysicalMaterial : T.MeshStandardMaterial)({ roughness: 0.62, ...(n > 1 ? { specularIntensity: 0 } : {}), /* drawn eyes never catch a shine, or a lamp close by greys one out */ transparent: n > 1, polygonOffset: true, polygonOffsetFactor: -n, polygonOffsetUnits: -n * 2, depthWrite: false }), n > 1 ? { rim: 0 } : { skin: tone });
  const cover = new T.Mesh(g, mk(1)), art = new T.Mesh(g, mk(2)); cover.renderOrder = 1; art.renderOrder = 2; cover.receiveShadow = art.receiveShadow = true; cover.material.color.setRGB(...tone, T.SRGBColorSpace); joint.add(cover, art); return { cover, art, tone };
}

// Plain block-avatar faces: small solid black eyes, a thin curved mouth, and brows only when the mood needs them.
// Drawn from scratch here. eyes: 'tall', 'round', 'lashes', or 'shiny' for eyes with a white glint.
const mixHex = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();
export function flatFace(g, f, look) {
  const o = { lx: 0, ly: 0, blink: 0, brow: 0, mouth: 'smile', open: 0, wide: 1, lid: 0, lips: 'a', ...f }, tone = new T.Color(look.skin), dark = tone.r * 0.3 + tone.g * 0.6 + tone.b * 0.1 < 0.09, ink = '#0c0b10', rim = mixHex(look.skin, '#ffffff', 0.3), P = (d) => new Path2D(d); g.clearRect(0, 0, 512, 512); g.save(); g.lineCap = g.lineJoin = 'round';
  // On very dark skin every line gets a thin light edge, so the face still reads on a phone.
  const stroke = (p, w, c = ink) => { if (dark) { g.strokeStyle = rim; g.lineWidth = w + 5; g.stroke(p); } g.strokeStyle = c; g.lineWidth = w; g.stroke(p); }, oval = (x, y, a, b) => { const p = new Path2D(); p.ellipse(x, y, a, b, 0, 0, 7); return p; }, fill = (p, c) => { if (dark) { g.strokeStyle = rim; g.lineWidth = 5; g.stroke(p); } g.fillStyle = c; g.fill(p); };
  const ey = 252, dx = 66, kind = look.eyes || 'tall', big = o.wide > 1.2 ? 1.22 : o.wide > 1.05 ? 1.1 : 1, a = (kind === 'round' ? 26 : 22) * big, b = (kind === 'round' ? 28 : 43) * big;
  for (const s of [-1, 1]) {
    const x = 256 + s * dx + o.lx * 13, y = ey + o.ly * 12, shut = o.blink > 0.7, hb = b * (1 - Math.min(0.7, o.blink) * 1.1);
    if (shut) stroke(o.mouth === 'grin' ? P(`M${x + s * 26} ${y - 26} L${x - s * 24} ${y} L${x + s * 26} ${y + 26}`) : P(`M${x - 26} ${y + 2} Q${x} ${y + 20} ${x + 26} ${y + 2}`), 15);
    else { // half-shut eyes are the same eyes with the top cut straight
      const cut = o.lid ? y - b + b * 2 * Math.min(0.5, o.lid + 0.08) : null; g.save(); if (cut !== null) { g.beginPath(); g.rect(x - 90, cut, 180, 200); g.clip(); } fill(oval(x, y, a, hb), ink); const gx = x + 6 - o.lx * 5, big2 = kind === 'shiny' ? 1.25 : 1; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(gx, y - hb * 0.42, a * 0.33 * big2, hb * 0.21 * big2, 0.2, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(gx - 11, y + hb * 0.45, a * 0.17, hb * 0.1, 0, 0, 7); g.fill(); g.restore(); if (cut !== null) stroke(P(`M${x - a - 9} ${cut} L${x + a + 9} ${cut}`), 10);
    }
    if (kind === 'lashes') { const t = shut ? y + 4 : y - b * 0.6; for (const [p, q, r, u] of [[0.8, 0, 20, -13], [0.96, 15, 23, -2]]) stroke(P(`M${x + s * a * p} ${t + q} l${s * r} ${u}`), 8); }
    { const calm = Math.abs(o.brow) <= 0.35 && !look.brows, bx = 256 + s * (dx + 4), by = ey - 74 - (o.lift || 0) * 16 - (big - 1) * 60 + (o.lid ? 8 : 0) + (o.brow > 0.4 ? 10 : 0), t = Math.max(-1, Math.min(1.1, o.brow)) * 17; stroke(P(`M${bx - s * 30} ${by + t} Q${bx} ${by - 6} ${bx + s * 32} ${by - t * 0.8}`), calm ? 12 : 17, dark ? ink : look.browC || ink); } // + angry, - worried
    if (o.tear) { g.fillStyle = '#63c3ff'; g.beginPath(); g.roundRect(256 + s * dx - 11 + s * 12, ey + 46, 22, 92, 11); g.fill(); g.fillStyle = '#d9f2ff'; g.beginPath(); g.ellipse(256 + s * dx - 4 + s * 12, ey + 116, 3.5, 10, 0, 0, 7); g.fill(); }
    if (look.blush) { g.fillStyle = 'rgba(240,96,110,.3)'; g.beginPath(); g.ellipse(256 + s * 132, ey + 72, 29, 16, 0, 0, 7); g.fill(); } if (look.freckles) { g.fillStyle = 'rgba(140,66,36,.5)'; for (const [u, v] of [[-14, 62], [8, 73], [30, 62]]) { g.beginPath(); g.arc(256 + s * (dx + 30) + u, ey + v, 5, 0, 7); g.fill(); } }
  }
  if (o.sweat) { g.fillStyle = '#7fd0ff'; g.fill(P('M420 150 Q448 198 420 208 Q392 198 420 150 Z')); }
  const x = 256, y = 362, hole = (p, teeth, tongue) => { if (dark) { g.strokeStyle = rim; g.lineWidth = 15; g.stroke(p); } g.save(); g.fillStyle = '#4a0f16'; g.fill(p); g.clip(p); if (tongue) { g.fillStyle = '#d9414a'; g.beginPath(); g.ellipse(x, tongue, 42, 24, 0, 0, 7); g.fill(); } if (teeth) { g.fillStyle = '#fff'; g.fillRect(x - 140, teeth[0], 280, teeth[1]); } g.restore(); g.strokeStyle = ink; g.lineWidth = 9; g.stroke(p); }, m = o.open > 0.12 ? 'talk' : o.mouth;
  if (m === 'talk' && o.lips === 'm' && o.open < 0.85) stroke(P(`M${x - 36} ${y - 2} Q${x} ${y + (/sad|worry|teeth/.test(o.mouth) ? -10 : 12)} ${x + 36} ${y - 2}`), 17); // lips together: m, b, p
  else if (m === 'talk' && o.lips === 'f') { hole(P(`M${x - 44} ${y - 14} H${x + 44} Q${x + 38} ${y + 16} ${x} ${y + 17} Q${x - 38} ${y + 16} ${x - 44} ${y - 14} Z`), [y - 14, 17]); }
  else if (m === 'talk') { const k = Math.min(1, o.open), round = o.lips === 'o' || o.mouth === 'o', wide = o.lips === 'e', h = 13 + k * (wide ? 24 : round ? 32 : 40), w = round ? 25 + k * 6 : wide ? 50 : 42; hole(/grin|smile|sly/.test(o.mouth) ? P(`M${x - w - 8} ${y - h * 0.6} Q${x} ${y - h * 0.4} ${x + w + 8} ${y - h * 0.6} Q${x + w} ${y + h} ${x} ${y + h} Q${x - w} ${y + h} ${x - w - 8} ${y - h * 0.6} Z`) : oval(x, y, w, h), round || h < 20 ? null : [y - h - 2, /grin|smile|sly/.test(o.mouth) ? h * 0.42 + 14 : h * 0.62], y + h); }
  else if (m === 'grin') hole(P(`M${x - 66} ${y - 30} Q${x} ${y - 16} ${x + 66} ${y - 30} Q${x + 56} ${y + 42} ${x} ${y + 42} Q${x - 56} ${y + 42} ${x - 66} ${y - 30} Z`), [y - 40, 28], y + 42); else if (m === 'scream') hole(oval(x, y + 6, 42, 52), null, y + 52); else if (m === 'o') hole(oval(x, y, 21, 27), null, y + 26);
  else if (m === 'teeth') { hole(P(`M${x - 62} ${y - 20} H${x + 62} V${y + 20} H${x - 62} Z`), [y - 20, 40]); g.strokeStyle = ink; g.lineWidth = 5; for (let i = -1; i <= 1; i++) g.stroke(P(`M${x + i * 31} ${y - 18} V${y + 18}`)); g.stroke(P(`M${x - 60} ${y} H${x + 60}`)); }
  else if (m === 'worry') stroke(P(`M${x - 44} ${y + 6} Q${x - 28} ${y - 15} ${x - 11} ${y + 3} T${x + 20} ${y + 2} T${x + 46} ${y - 2}`), 15); else if (m === 'sad') stroke(P(`M${x - 46} ${y + 18} Q${x} ${y - 30} ${x + 46} ${y + 18}`), 16); else if (m === 'sly') stroke(P(`M${x - 44} ${y} Q${x + 10} ${y + 24} ${x + 52} ${y - 26}`), 16); else if (m === 'flat') stroke(P(`M${x - 38} ${y} H${x + 38}`), 16); else stroke(P(`M${x - 62} ${y - 32} C${x - 46} ${y + 32} ${x + 46} ${y + 32} ${x + 62} ${y - 32}`), 16);
  g.restore();
}

const SLOT = { smile: 'happy', grin: 'happy', sly: 'happy', flat: 'neutral', sad: 'sad', worry: 'scared', teeth: 'angry', o: 'shocked', scream: 'shocked' };
/** File name -> which face it is, or null when the name says nothing. */
export function faceSlot(name) {
  const n = name.toLowerCase().replace(/\.\w+$/, ''), talk = /talk|open|speak|mouth/.test(n); if (/blink|closed-?eyes/.test(n)) return 'blink';
  const mood = ['neutral', 'happy', 'sad', 'scared', 'angry', 'shocked'].find((m) => n.includes(m)) || (/smile|joy/.test(n) ? 'happy' : /fear|afraid|worr/.test(n) ? 'scared' : /mad|rage/.test(n) ? 'angry' : /surprise/.test(n) ? 'shocked' : /cry/.test(n) ? 'sad' : /normal|default|face/.test(n) || talk ? 'neutral' : null); return mood && mood + (talk ? '-talk' : '');
}
function pickArt(art, f) { const mood = f.mouth === 'teeth' && (f.brow || 0) < 0 ? 'scared' : SLOT[f.mouth] || 'neutral', open = (f.open || 0) > 0.16; if (f.blink && !open && art.blink) return art.blink; return (open && (art[mood + '-talk'] || (!art[mood] && art['neutral-talk']))) || art[mood] || (open && art['neutral-talk']) || art.neutral || Object.values(art)[0] || null; }

/** L is the look the episode gives this person; only its size is used. */
// Somebody whose avatar is still on its way: the same joints with nothing on them, so nothing is drawn.
/** Has the device wiped this avatar's pictures since they were loaded? Drawn like that it would be white and bald. */
export const washedOut = (a) => [...new Set(a.sorted.pieces.map((p) => p.canvas))].some((c) => c?.good && empty(c));
const NOBODY = { sorted: { pieces: [], body: { hip: 2, neck: 4, side: 1, shoulder: 3.5 } }, face: 'own' };
export function avatarPerson(id, L) {
  const kept = ready.get(id), lost = kept && washedOut(kept); if (lost) wardrobe.faded(id); const a = (!lost && kept) || NOBODY, { pieces, body } = a.sorted, root = Object.assign(new T.Group(), { ownPictures: true }), hips = new T.Group(), torso = new T.Group(), neck = new T.Group(), head = new T.Group(), S = body.shoulder ?? body.neck - 0.5, side = body.side;
  const legUp = body.hip * HALF, neckUp = (body.neck - body.hip) * HALF; root.add(hips); hips.position.y = legUp; hips.add(torso); neck.position.y = neckUp; torso.add(neck); neck.add(head);
  const limb = (parent, x, y) => { const g = new T.Group(); g.position.set(x * HALF, y * HALF, 0); parent.add(g); return g; };
  // Index 0 is on -x and 1 on +x. The avatar faces +z, so -x is its right side.
  const arms = [limb(torso, -side, S - body.hip), limb(torso, side, S - body.hip)], legs = [limb(hips, -side / 2, 0), limb(hips, side / 2, 0)];
  const joint = { head: [head, [0, body.neck, 0]], torso: [torso, [0, body.hip, 0]], armR: [arms[0], [-side, S, 0]], armL: [arms[1], [side, S, 0]], legR: [legs[0], [-side / 2, body.hip, 0]], legL: [legs[1], [side / 2, body.hip, 0]] }, mats = new Map();
  // Elbows and knees sit where they would on a real arm or leg, and long hair hangs from a joint of its own.
  const span = (l) => { const b = bounds(pieces.filter((p) => p.limb === l).map((p) => p.pos)), y = joint[l][1][1]; return [(b.min.y - y) * HALF, (b.max.y - y) * HALF]; }, has = (l) => pieces.some((p) => p.limb === l && p.pos.length), bends = {};
  for (const [l, k] of [['armR', 0.5], ['armL', 0.5], ['legR', 0.5], ['legL', 0.5]]) if (has(l)) { const [a, b] = span(l); bends[l] = Object.assign(hinge(joint[l][0], a + (b - a) * k), { soft: Math.min(0.17, (b - a) * 0.17), end: a }); }
  const skull = pieces.filter((p) => p.limb === 'head' && p.body); let hair = null; if (skull.length) { const b = bounds(skull.map((p) => p.pos)), y0 = body.neck, low = (b.min.y - y0) * HALF, mid = low + (b.max.y - b.min.y) * HALF * 0.45, long = pieces.filter((p) => p.limb === 'head' && !p.body && (bounds([p.pos]).min.y - y0) * HALF < low - 0.06); if (long.length) hair = Object.assign(hinge(head, mid), { soft: 0.34, long: new Set(long) }); }
  const flesh = skull.length ? skin(skull) : null;
  for (const p of pieces) { const key = [p.canvas && (p.canvas.uid ||= Math.random()), p.body, p.color, p.opacity, /cloth/.test(p.name)].join(); if (!mats.has(key)) mats.set(key, material(p, flesh)); const [g, o] = joint[p.limb], B = p.limb === 'head' ? (hair?.long.has(p) ? hair : null) : bends[p.limb], m = B ? bendy(p, o, B.y, B.soft, mats.get(key), B.skeleton) : new T.Mesh((p.body ? roundEdges : (v) => v)(geometry(p.pos, p.nor, p.uv, o)), mats.get(key)); m.castShadow = m.receiveShadow = true; m.userData.alone = 1; m.userData.skin = 1; g.add(m); }
  const heads = pieces.filter((p) => p.limb === 'head' && p.body), patch = heads.length && a.face !== 'own' ? facePatch(heads, head, joint.head[1]) : null, top = (pieces.length ? bounds(pieces.map((p) => p.pos)).max.y : 5.2) * HALF, scale = L.scale === 0.74 ? 0.84 : L.scale || 1;
  let ink = null, tex = null; if (patch) { patch.cover.visible = a.cover !== false; if (a.face === 'moving') { const c = document.createElement('canvas'); c.width = c.height = 512; ink = c.getContext('2d'); tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; patch.art.material.map = tex; } else patch.art.visible = false; }
  const look = { ...L, scale, headScale: 0.76, avatar: id, waiting: a === NOBODY, skin: patch ? css(patch.tone) : '#e9a878', eyes: a.eyes || 'tall', blush: a.marks?.includes('blush') ? 1 : 0, freckles: a.marks?.includes('freckles') ? 1 : 0, browC: a.brow || '#15131a' };
  const armB = [bends.armR, bends.armL], legB = [bends.legR, bends.legL], api = { root, hips, torso, neck, head, arms, legs, loose: hair ? [hair.low] : [], look, s: scale, prev: '', headY: legUp + neckUp + 0.3, h: top + 0.03 };
  if (skull.length) { const b = bounds(skull.map((p) => p.pos)); api.face = { x: ((b.min.x + b.max.x) / 2) * HALF, y: ((b.min.y + b.max.y) / 2 - joint.head[1][1]) * HALF, z: b.max.z * HALF, size: Math.min(b.max.x - b.min.x, b.max.y - b.min.y) * HALF * 0.96, skin: '#' + new T.Color().setRGB(...flesh, T.SRGBColorSpace).getHexString() }; } // where the face is, for whatever goes on it
  api.setFace = (f) => { if (!patch) return; const k = JSON.stringify(f, (_, v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v)); if (k === api.prev) return; api.prev = k; if (ink) { flatFace(ink, JSON.parse(k), look); tex.needsUpdate = true; } else { const m = pickArt(a.art || {}, f); patch.art.visible = !!m; if (m && patch.art.material.map !== m) { patch.art.material.map = m; patch.art.material.needsUpdate = true; } } };
  // Every pose says where a hand and a foot should be. The arm points there and the elbow folds on the way, the knee is worked out
  // from the foot, so feet stay exactly where the steps put them.
  arms.forEach((o, i) => { o.userData.elbow = armB[i]?.low; o.userData.hand = armB[i] ? [armB[i].low, armB[i].end - armB[i].y - 0.05] : [o, -0.8]; }); legs.forEach((o, i) => { o.userData.knee = legB[i]?.low; });
  const base = [...arms, ...legs].map((o) => o.position.clone());
  api.pose = (P) => {
    api.now = P; const g = (k) => P[k] || 0, sway = g('sway'); hips.position.set(sway, legUp, 0); hips.rotation.set(g('hx'), g('hy'), g('hz')); torso.rotation.set(g('tx'), g('ty'), g('tz')); neck.rotation.set(g('nx'), g('ny'), g('nz'));
    [0, 1].forEach((i) => { const c = i ? 'r' : 'l', m = i ? 1 : -1, e = g(c + 'e'), bend = Math.atan2(0.45 * Math.sin(e), 0.36 + 0.45 * Math.cos(e)), w = g(c + 'w'), inn = g(c + 'i'), out = g(c + 'o'), q = clamp((out - 1.1) / 0.9), high = q * q * (3 - 2 * q), fwd = g(c + 'a') + bend * Math.cos(w);
      // A block arm lifted high sideways would cut through the chest, so past shoulder height it goes up in front, as R6 arms do.
      const aim = fwd + (Math.max(fwd, out + 0.2) - fwd) * high, B = armB[i];
      // How far the elbow folds: what the pose asks for, more when the hand is brought in to the chest or face, a little always, and nothing much on an arm held out straight.
      const near = smooth(0.24, 0.66, inn) * (1 - smooth(2.35, 2.75, aim)), swingy = smooth(0.12, 0.5, aim) * (1 - smooth(0.9, 1.35, aim)), fold = P.hold ? 0.1 : Math.min(2.05, Math.max(e * 1.15, 0.14 + 1.25 * near + 0.42 * swingy + 0.3 * high + 0.25 * smooth(0.1, 0.6, -aim))), up = B ? -B.y : 0.3, lo = B ? B.y - B.end : 0.5, part = B ? Math.atan2(lo * Math.sin(fold), up + lo * Math.cos(fold)) : 0;
      arms[i].rotation.set(-(aim - part), -m * Math.max(-0.7, Math.min(0.76, bend * Math.sin(w) + inn)) * (1 - high), (0.03 + out + (-0.2 - out) * high - inn * high) * m, 'ZYX'); arms[i].position.y = base[i].y + g('sh'); B?.turn(-fold);
      const L = legs[i], K = legB[i], b = base[i + 2], h = g(c + 'h'), lift = g(c + 'q'), side = g(c + 's') * m - sway * 0.95; L.position.set(b.x, b.y, b.z);
      if (!K) { L.rotation.set(-h, 0, side); L.position.set(b.x, b.y + lift, b.z + g(c + 'j')); return; }
      if (h < -1) { L.rotation.set(0.04, 0, side); K.turn(1.54); return; } if (P.seat && !P.ride) { const s = clamp(P.seat), t = h - 0.24 * s; L.rotation.set(-t, 0, side); K.turn(Math.max(0, t + Math.min(0, g(c + 'k') - 1.45)) * s); return; }
      const T1 = -K.y, T2 = K.y - K.end, F = T1 + T2, z = (g(c + 'j') + Math.sin(h)) * F, y = (Math.cos(h) - lift) * F, d = Math.min(F * 0.9985, Math.max(0.22 * F, Math.hypot(z, y))), inside = Math.acos(clamp((T1 * T1 + T2 * T2 - d * d) / (2 * T1 * T2), -1, 1)), hip = Math.acos(clamp((T1 * T1 + d * d - T2 * T2) / (2 * T1 * d), -1, 1));
      L.rotation.set(-(Math.atan2(z, y) + hip), 0, side); K.turn(Math.PI - inside); });
    hair?.turn(Math.max(-0.5, Math.min(0.75, g('lx') - g('nx') * 0.55 - g('tx') * 0.5 + (api.drag?.[0] || 0))), Math.max(-0.5, Math.min(0.5, g('lz') - g('nz') * 0.6 - g('tz') * 0.5 + (api.drag?.[1] || 0))));
  };
  api.reset = () => { root.visible = false; root.rotation.set(0, 0, 0); root.scale.setScalar(api.s); api.drag = null; api.pose({}); }; api.at = (x, z, ry = 0, y = 0) => { root.visible = true; root.position.set(x, y, z); root.rotation.y = ry; return api; }; root.scale.setScalar(scale); api.pose({}); api.setFace({}); return api;
}

/** The person's own set. Two studs make one studio unit, the same as the avatars. */
export function buildSet(g) {
  const { chunks, turn = 0 } = set, inner = new T.Group(), box = new T.Box3(), mats = new Map(), v = new T.Vector3();
  for (const c of chunks) { const key = [c.canvas ? (c.canvas.uid ||= Math.random()) : '', c.color, c.opacity].join(); if (!mats.has(key)) { const m = material({ ...c, body: false }); m.side = T.FrontSide; mats.set(key, m); } const nor = c.nor.slice(); for (let i = 0; i < c.pos.length; i += 9) if (Number.isNaN(nor[i] + nor[i + 3] + nor[i + 6])) { const n = faceNormal(c.pos, i); for (let k = 0; k < 9; k++) nor[i + k] = n[k % 3]; } const me = new T.Mesh(geometry(c.pos, nor, c.uv, [0, 0, 0]), mats.get(key)); me.castShadow = me.receiveShadow = true; inner.add(me); me.geometry.computeBoundingBox(); box.union(me.geometry.boundingBox); }
  box.getCenter(v); inner.position.set(-v.x, 0, -v.z); const spin = new T.Group(); spin.rotation.y = turn * Math.PI / 180; spin.add(inner); g.add(spin); g.updateMatrixWorld(true);
  // Stand people on the floor: the lowest upward-facing surface under the middle, not the roof and not the underside.
  const down = new T.Raycaster(new T.Vector3(0.03, box.max.y + 5, 0.04), new T.Vector3(0, -1, 0)).intersectObject(inner, true).map((q) => q.point.y); inner.position.y = -(down.length ? Math.min(...down) : box.min.y); g.userData.mine = true;
}
