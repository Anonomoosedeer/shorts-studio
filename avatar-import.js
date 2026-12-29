// Reads an avatar exported from Roblox Studio (OBJ + MTL + PNG, a ZIP of those, or GLB) and works out
// which limb each of its triangles belongs to. Points are only turned, moved and scaled as a whole,
// so the avatar keeps its exact shape, proportions and textures.
import * as THREE from './lib/three.module.js';

export const LIMBS = ['head', 'torso', 'armL', 'armR', 'legL', 'legR'];
export const LIMB_NAMES = { head: 'Head', torso: 'Torso', armL: 'Left arm', armR: 'Right arm', legL: 'Left leg', legR: 'Right leg' };

const base = p => p.replace(/\\/g, '/').split('/').pop().trim().toLowerCase();
const ext = p => base(p).split('.').pop();
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' };

/** File[] -> Map(lowercase base name -> Uint8Array), opening ZIPs on the way. */
export async function readFiles(files) {
  const out = new Map();
  for (const f of files) {
    const bytes = new Uint8Array(await f.arrayBuffer());
    if (ext(f.name) === 'zip') {
      let inside; const { unzipSync } = await import('./lib/fflate.js');
      try { inside = unzipSync(bytes); } catch { throw new Error(`${f.name} could not be opened as a ZIP.`); }
      for (const [name, data] of Object.entries(inside))
        if (!name.endsWith('/') && !name.includes('__MACOSX')) out.set(base(name), data);
    } else out.set(base(f.name), bytes);
  }
  return out;
}

// ---------- OBJ and MTL. Written here, not taken from three, because the rigging needs the
// file's own vertex numbering: boxes that merely touch must not count as joined.
export function parseMTL(text) {
  const mats = {}; let m = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(); if (!line || line[0] === '#') continue;
    const i = line.search(/\s/), key = (i < 0 ? line : line.slice(0, i)).toLowerCase(), val = i < 0 ? '' : line.slice(i + 1).trim();
    if (key === 'newmtl') m = mats[val] = { color: [1, 1, 1], opacity: 1, map: null };
    else if (!m) continue;
    else if (key === 'kd') m.color = val.split(/\s+/).map(Number).slice(0, 3);
    else if (key === 'd') m.opacity = parseFloat(val.split(/\s+/).pop());
    else if (key === 'map_kd') m.map = base(val.replace(/^(-\w+\s+[-\d.]+\s+)+/, ''));
  }
  return mats;
}

export function parseOBJ(text) {
  const v = [], vt = [], vn = [], chunks = new Map();
  let group = 'part', mtl = '', cur = null; const libs = [];
  const idx = (s, n) => { const i = parseInt(s, 10); return i < 0 ? n + i : i - 1; };
  for (const raw of text.split('\n')) {
    const line = raw.trim(); if (!line || line[0] === '#') continue;
    const p = line.split(/\s+/), k = p[0];
    if (k === 'v') v.push(+p[1], +p[2], +p[3]);
    else if (k === 'vt') vt.push(+p[1], +p[2]);
    else if (k === 'vn') vn.push(+p[1], +p[2], +p[3]);
    else if (k === 'g' || k === 'o') { group = line.slice(1).trim() || 'part'; cur = null; }
    else if (k === 'usemtl') { mtl = line.slice(6).trim(); cur = null; }
    else if (k === 'mtllib') libs.push(base(line.slice(6)));
    else if (k === 'f') {
      if (!cur) {
        const key = group + '\n' + mtl;
        cur = chunks.get(key); if (!cur) chunks.set(key, cur = { name: group, material: mtl, pos: [], uv: [], nor: [], vid: [] });
      }
      const c = p.slice(1).map(s => { const a = s.split('/'); return [idx(a[0], v.length / 3), a[1] ? idx(a[1], vt.length / 2) : -1, a[2] ? idx(a[2], vn.length / 3) : -1]; });
      for (let i = 1; i + 1 < c.length; i++) for (const [a, b, n] of [c[0], c[i], c[i + 1]]) {
        cur.vid.push(a); cur.pos.push(v[a * 3], v[a * 3 + 1], v[a * 3 + 2]);
        cur.uv.push(b < 0 ? 0 : vt[b * 2], b < 0 ? 0 : vt[b * 2 + 1]);
        if (n < 0) cur.nor.push(NaN, NaN, NaN); else cur.nor.push(vn[n * 3], vn[n * 3 + 1], vn[n * 3 + 2]);
      }
    }
  }
  const list = [...chunks.values()];
  if (!list.length) throw new Error('That OBJ has no surfaces in it. Export the whole character model from Studio.');
  for (const c of list) for (const x of c.pos) if (!Number.isFinite(x)) throw new Error('That OBJ is damaged: some of its points are missing.');
  return { chunks: list, libs };
}

/** The ready-made avatars' own small format: the same shapes as their OBJ files at about a tenth of the size. */
export async function parseShape(bytes) {
  const { gunzipSync } = await import('./lib/fflate.js'), raw = gunzipSync(bytes), buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), hl = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))); let at = 4 + hl;
  return { libs: head.libs, chunks: head.chunks.map(({ name, material, n, m, sp, su }) => {
    const D = new Int32Array(buf, at, n), J = new Uint32Array(buf, at + n * 4, m), A = new Int16Array(buf, at + n * 4 + m * 4, n * 8), ids = new Int32Array(n); at += n * 4 + m * 4 + n * 16; let last = 0; for (let i = 0; i < n; i++) ids[i] = last += D[i];
    const pos = new Array(m * 3), nor = new Array(m * 3), uv = new Array(m * 2), vid = new Array(m); for (let i = 0; i < m; i++) { const q = J[i]; vid[i] = ids[q]; for (let k = 0; k < 3; k++) { pos[i * 3 + k] = A[k * n + q] / sp; const v = A[(k + 3) * n + q]; nor[i * 3 + k] = v === -32768 ? NaN : v / 32767; } uv[i * 2] = A[6 * n + q] / su; uv[i * 2 + 1] = A[7 * n + q] / su; }
    return { name, material, pos, uv, nor, vid };
  }) };
}

// A phone short of memory can wipe a picture without a word. An avatar's picture is never all clear, so an empty one was lost.
// "willReadFrequently" keeps it in ordinary memory, which is not cleared when the graphics chip starts over.
export const pen = c => { const g = c.getContext('2d', { willReadFrequently: true }); if (!g) throw new Error('This device is short of memory. Close other apps, then reload the page.'); return g; };
export const empty = c => { if (!c.width || !c.height) return true; const g = pen(c); for (let i = 0; i < 25; i++) if (g.getImageData(((i % 5) + 0.5) / 5 * c.width | 0, ((i / 5 | 0) + 0.5) / 5 * c.height | 0, 1, 1).data[3]) return false; return true; };
async function bitmap(bytes, name) {
  const blob = new Blob([bytes], { type: MIME[ext(name)] || 'image/png' });
  const img = new Image(); img.src = URL.createObjectURL(blob);
  try { await img.decode(); } catch { throw new Error(`The picture ${name} could not be read.`); }
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = pen(c), solid = /^jpe?g$/.test(ext(name)); g.drawImage(img, 0, 0);
  for (let i = 0; solid && i < 3 && empty(c); i++) { await new Promise(ok => setTimeout(ok, 150)); g.drawImage(img, 0, 0); }
  URL.revokeObjectURL(img.src); c.good = !empty(c); if (solid && !c.good) throw new Error(`The picture ${name} came out empty. Reload the page to try again.`); return c;
}

/** Files -> plain chunks {name, pos, uv, nor, vid, color, canvas, opacity} plus warnings. */
export async function readModel(files) {
  const map = await readFiles(files), names = [...map.keys()], warnings = [], text = n => new TextDecoder().decode(map.get(n));
  const solid = n => ext(n) === 'obj' || ext(n) === 'shape', obj = names.find(solid), glb = names.find(n => /^(glb|gltf)$/.test(ext(n)));
  if (names.some(n => ext(n) === 'fbx') && !obj && !glb) throw new Error('FBX files are not supported. In Studio choose Export Selection, which saves an OBJ.');
  if (!obj && !glb) throw new Error(names.some(n => ext(n) === 'rbxm' || ext(n) === 'rbxmx')
    ? 'That is a Studio model file. In Studio, right-click the character and choose Export Selection to get an OBJ.'
    : 'No OBJ or GLB file found. Choose every file that the export made, or a ZIP of them.');
  const images = new Map();
  const image = async n => { if (!images.has(n)) images.set(n, await bitmap(map.get(n), n)); return images.get(n); };
  if (obj) { // one OBJ, or several that were exported from the same place in Studio
    const chunks = [], pngs = names.filter(n => MIME[ext(n)]), missing = new Set(); let off = 0, bare = false;
    for (const one of names.filter(solid)) {
      const { chunks: part, libs } = ext(one) === 'shape' ? await parseShape(map.get(one)) : parseOBJ(text(one)), mtl = libs.find(l => map.has(l)) || names.find(n => ext(n) === 'mtl'), mats = mtl ? parseMTL(text(mtl)) : {}; if (!mtl) bare = true; let top = 0;
      for (const c of part) {
        const m = mats[c.material] || { color: [1, 1, 1], opacity: 1, map: null };
        let pic = m.map; if (!mtl && pngs.length) pic = pngs.find(n => /diff|tex/.test(n)) || pngs[0];
        if (pic && !map.has(pic)) { missing.add(pic); pic = null; }
        for (let i = 0; i < c.vid.length; i++) { if (c.vid[i] > top) top = c.vid[i]; c.vid[i] += off; }
        chunks.push(Object.assign(c, { color: m.color, opacity: m.opacity > 0 ? m.opacity : 1, canvas: pic ? await image(pic) : null, flipY: true }));
      }
      off += top + 1;
    }
    if (bare) warnings.push(pngs.length ? 'The .mtl file is missing, so I guessed which picture goes on the avatar.' : 'The .mtl and picture files are missing, so the avatar has no colors. Choose them along with the OBJ.');
    if (missing.size) warnings.push(`Missing picture${missing.size > 1 ? 's' : ''}: ${[...missing].join(', ')}. Choose ${missing.size > 1 ? 'them' : 'it'} with the OBJ so the clothes show.`);
    return { chunks, warnings };
  }
  const manager = new THREE.LoadingManager(), urls = [];
  manager.setURLModifier(u => { const k = decodeURIComponent(base(u)); if (/^(data|blob):/.test(u)) return u; if (!map.has(k)) return 'data:,'; /* a model may only use the files that came with it, never an address */ const b = URL.createObjectURL(new Blob([map.get(k)])); urls.push(b); return b; });
  const { GLTFLoader } = await import('./lib/GLTFLoader.js');
  const bytes = map.get(glb), unreadable = 'That GLB could not be read. Export it from Studio again.', gltf = await new Promise((ok, no) => { try { new GLTFLoader(manager).parse(ext(glb) === 'glb' ? bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) : text(glb), '', ok, () => no(new Error(unreadable))); } catch { no(new Error(unreadable)); } });
  gltf.scene.updateMatrixWorld(true); const chunks = []; let off = 0;
  gltf.scene.traverse(o => {
    if (!o.isMesh || /_(Outer|Inner)Cage$|_Att$/i.test(o.name)) return;
    const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, n = g.index ? g.index.count : P.count, a = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
    const c = { name: o.name || o.parent?.name || 'part', pos: [], uv: [], nor: [], vid: [], flipY: false };
    const M = o.material, img = M.map?.image; c.color = M.color ? M.color.clone().convertLinearToSRGB().toArray() : [1, 1, 1]; c.opacity = M.transparent ? M.opacity : 1; c.canvas = null;
    if (img) { c.canvas = document.createElement('canvas'); c.canvas.width = img.width; c.canvas.height = img.height; pen(c.canvas).drawImage(img, 0, 0); }
    for (let i = 0; i < n; i++) {
      const k = g.index ? g.index.getX(i) : i; a.fromBufferAttribute(P, k);
      if (o.isSkinnedMesh) o.applyBoneTransform(k, a); a.applyMatrix4(o.matrixWorld);
      c.pos.push(a.x, a.y, a.z); c.vid.push(off + k); U ? c.uv.push(U.getX(k), U.getY(k)) : c.uv.push(0, 0);
      if (N) { a.fromBufferAttribute(N, k).applyMatrix3(nm).normalize(); c.nor.push(a.x, a.y, a.z); } else c.nor.push(NaN, NaN, NaN);
    }
    off += P.count; if (c.pos.length) chunks.push(c);
  });
  urls.forEach(URL.revokeObjectURL); if (!chunks.length) throw new Error('That GLB has no surfaces in it.');
  return { chunks, warnings };
}

// ---------- Sorting triangles onto limbs
const NAMED = [
  [/^(left[ _]?arm|leftupperarm|leftlowerarm|lefthand)\d*$/i, 'armL'], [/^(right[ _]?arm|rightupperarm|rightlowerarm|righthand)\d*$/i, 'armR'],
  [/^(left[ _]?leg|leftupperleg|leftlowerleg|leftfoot)\d*$/i, 'legL'], [/^(right[ _]?leg|rightupperleg|rightlowerleg|rightfoot)\d*$/i, 'legR'],
  [/^(torso|uppertorso|lowertorso)\d*$/i, 'torso'], [/^head\d*$/i, 'head'],
];
const named = n => (NAMED.find(([r]) => r.test(n.replace(/_(Geo|Mesh)$/i, '').replace(/[ .]+/g, '_').replace(/_$/, ''))) || [])[1];
export const bounds = list => { const b = new THREE.Box3(), p = new THREE.Vector3(); for (const a of list) for (let i = 0; i < a.length; i += 3) b.expandByPoint(p.set(a[i], a[i + 1], a[i + 2])); return b; };

/** Finds ground, center, turn and size from the legs, the only thing at the bottom of an avatar. */
function measure(chunks) {
  const all = bounds(chunks.map(c => c.pos)), H = all.max.y - all.min.y; if (!(H > 0)) throw new Error('That model is flat, so it cannot be an avatar.');
  const legs = chunks.filter(c => /^leg/.test(named(c.name) || '')); let b;
  if (legs.length) b = bounds(legs.map(c => c.pos));
  else { const low = []; for (const c of chunks) for (let i = 0; i < c.pos.length; i += 9) { const y = Math.max(c.pos[i + 1], c.pos[i + 4], c.pos[i + 7]); const y1 = Math.min(c.pos[i + 1], c.pos[i + 4], c.pos[i + 7]); if (y1 < all.min.y + H * .06 && y < all.min.y + H * .55) low.push(...c.pos.slice(i, i + 9)); } b = bounds([low]); }
  const w = b.max.x - b.min.x, d = b.max.z - b.min.z, side = d > w * 1.25; let s = (side ? d : w) / 2;
  // Studio always exports in studs, so a body of about the usual height is already the right size, however slim it is.
  if (Math.abs(s - 1) < .15 || (H > 3.6 && H < 11 && s > .3 && s < 1.7)) s = 1; if (!(s > 0)) s = H / 5.2;
  return { ground: all.min.y, cx: (b.min.x + b.max.x) / 2, cz: (b.min.z + b.max.z) / 2, side, s };
}

/** Chunks -> pieces with a limb each. fix: {turn, hip, neck, side, limbs:{pieceId:limb}} */
export function sortPieces(chunks, fix = {}) {
  const m = measure(chunks), turn = (m.side ? 90 : 0) + 180 + (fix.turn || 0); // Studio avatars face -Z; ours face +Z
  const c = Math.round(Math.cos(turn * Math.PI / 180)), s = Math.round(Math.sin(turn * Math.PI / 180));
  const work = chunks.map((k, id) => {
    const pos = new Float32Array(k.pos.length), nor = new Float32Array(k.pos.length);
    for (let i = 0; i < pos.length; i += 3) {
      const x = (k.pos[i] - m.cx) / m.s, y = (k.pos[i + 1] - m.ground) / m.s, z = (k.pos[i + 2] - m.cz) / m.s;
      pos[i] = c * x + s * z; pos[i + 1] = y; pos[i + 2] = -s * x + c * z;
      nor[i] = c * k.nor[i] + s * k.nor[i + 2]; nor[i + 1] = k.nor[i + 1]; nor[i + 2] = -s * k.nor[i] + c * k.nor[i + 2];
    }
    for (let i = 0; i < pos.length; i += 9) if (Number.isNaN(nor[i] + nor[i + 3] + nor[i + 6])) {
      const n = faceNormal(pos, i); for (let j = 0; j < 9; j += 3) { nor[i + j] = n[0]; nor[i + j + 1] = n[1]; nor[i + j + 2] = n[2]; }
    }
    return { ...k, id, pos, nor, box: bounds([pos]), limb: named(k.name) };
  });
  const by = l => { const p = work.filter(k => k.limb === l); return p.length ? bounds(p.map(k => k.pos)) : null; };
  // Names in the file say left or right for certain, so they settle which way it faces.
  const L = by('armL') || by('legL'), R = by('armR') || by('legR');
  if (L && R && L.min.x + L.max.x < R.min.x + R.max.x && !fix.turn && !fix.noflip) return sortPieces(chunks, { ...fix, turn: 180, noflip: true });
  const t = by('torso'), lg = by('legL'), body = { hip: fix.hip ?? lg?.max.y ?? 2, neck: fix.neck ?? t?.max.y ?? 4, side: fix.side ?? (t ? Math.min(t.max.x, (by('armL')?.min.x ?? 9) + .15) : 1) };
  const top = by('armL')?.max.y; body.shoulder = top && body.side < .9 ? top - .3 : body.neck - .5; // slim bodies have their shoulder nearer the top of the arm
  const pieces = [];
  for (const k of work) {
    if (!k.limb) k.limb = null;
    if (fix.limbs?.[k.id]) { pieces.push({ ...k, limb: fix.limbs[k.id], body: false }); continue; }
    if (k.limb) { pieces.push({ ...k, body: true }); continue; }
    const w = k.box.max.x - k.box.min.x, cx = (k.box.max.x + k.box.min.x) / 2;
    const isBody = !/^handle/i.test(k.name) && k.box.min.y < .35 && k.box.max.y > body.neck - .3 && w > body.side * 3.2 && w < body.side * 5.5 && Math.abs(cx) < .5 && !work.some(o => o.limb && o.body);
    if (isBody) pieces.push(...split(k, body)); else pieces.push({ ...k, limb: loose(k.box, body), body: !/^handle/i.test(k.name) && isLimbBox(k.box, body) });
  }
  return { pieces, body, scale: m.s, turn };
}
export function faceNormal(p, i) {
  const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
  const x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l];
}
/** Where a point just inside the surface sits. Touching faces of two limbs end up on the right side. */
const region = (x, y, b) => y > b.neck ? 'head' : y < b.hip ? (x > 0 ? 'legL' : 'legR') : x > b.side ? 'armL' : x < -b.side ? 'armR' : 'torso';
function split(k, b) {
  const n = k.pos.length / 9, limb = new Array(n), up = new Map(), find = a => { let r = a; while ((up.get(r) ?? r) !== r) r = up.get(r); up.set(a, r); return r; };
  for (let t = 0; t < n; t++) {
    const i = t * 9, f = faceNormal(k.pos, i), e = .06;
    limb[t] = region((k.pos[i] + k.pos[i + 3] + k.pos[i + 6]) / 3 - f[0] * e, (k.pos[i + 1] + k.pos[i + 4] + k.pos[i + 7]) / 3 - f[1] * e, b);
    const [p, q, r] = k.vid.slice(t * 3, t * 3 + 3).map(find); up.set(q, p); up.set(find(r), find(p));
  }
  // One connected shell belongs to one limb: a rounded edge that pokes over a line follows its shell.
  const vote = new Map(); for (let t = 0; t < n; t++) { const r = find(k.vid[t * 3]); const o = vote.get(r) || vote.set(r, {}).get(r); o[limb[t]] = (o[limb[t]] || 0) + 1; }
  const groups = {};
  for (let t = 0; t < n; t++) {
    const o = vote.get(find(k.vid[t * 3])), tot = Object.values(o).reduce((a, c) => a + c, 0), [top, cnt] = Object.entries(o).sort((a, c) => c[1] - a[1])[0];
    (groups[cnt / tot > .7 ? top : limb[t]] ||= []).push(t);
  }
  return Object.entries(groups).map(([l, ts]) => {
    const pick = (a, w) => { const out = new Float32Array(ts.length * 3 * w); ts.forEach((t, j) => { for (let i = 0; i < 3 * w; i++) out[j * 3 * w + i] = a[t * 3 * w + i]; }); return out; };
    const pos = pick(k.pos, 3); return { ...k, limb: l, body: true, pos, nor: pick(k.nor, 3), uv: pick(k.uv, 2), box: bounds([pos]) };
  });
}
const isLimbBox = (x, b) => { const s = x.getSize(new THREE.Vector3()), near = (a, c) => Math.abs(a - c) < .3; return near(s.z, 1) && (near(s.x, 1) || near(s.x, 2)) && near(s.y, 2) || (x.min.y > b.neck - .15 && x.min.y < b.neck + .2 && near(s.x, 1.2) && near(s.y, 1.2) && near(s.z, 1.2)); };
/** Accessories stay whole. Hair that hangs past the neck still belongs to the head. */
function loose(x, b) {
  const c = x.getCenter(new THREE.Vector3()), over = Math.min(x.max.y, b.neck + 1.2) - Math.max(x.min.y, b.neck), wide = Math.min(x.max.x, .6) - Math.max(x.min.x, -.6), deep = Math.min(x.max.z, .6) - Math.max(x.min.z, -.6);
  if (c.y > b.neck - .05 || (over > .5 && wide > .5 && deep > .5)) return 'head';
  return region(c.x, c.y, b);
}


// ---------- Keeping it: every import is saved in one plain form, whatever it came as
/** chunks -> [{name, type, blob}], an OBJ, an MTL and PNGs that readModel can read back. */
export async function packModel(chunks) {
  const pics = new Map(), mats = new Map(), files = []; let mtl = '', obj = 'mtllib avatar.mtl\n', nv = 0, nt = 0;
  for (const c of chunks) {
    if (c.canvas && !pics.has(c.canvas)) pics.set(c.canvas, `picture-${pics.size + 1}.png`);
    const key = [c.canvas ? pics.get(c.canvas) : '', c.color.map((x) => x.toFixed(4)), c.opacity].join('|');
    if (!mats.has(key)) { mats.set(key, 'm' + (mats.size + 1)); mtl += `newmtl ${mats.get(key)}\nKd ${c.color.map((x) => +x.toFixed(4)).join(' ')}\nd ${c.opacity}\n${c.canvas ? 'map_Kd ' + pics.get(c.canvas) + '\n' : ''}`; }
    const seen = new Map(), out = [`g ${String(c.name).replace(/\s+/g, ' ')}\nusemtl ${mats.get(key)}`], f = [], n6 = (x) => +x.toFixed(6);
    for (let i = 0; i < c.vid.length; i++) {
      let v = seen.get(c.vid[i]); if (!v) { out.push(`v ${n6(c.pos[i * 3])} ${n6(c.pos[i * 3 + 1])} ${n6(c.pos[i * 3 + 2])}`); seen.set(c.vid[i], v = ++nv); }
      const has = !Number.isNaN(c.nor[i * 3]); out.push(`vt ${n6(c.uv[i * 2])} ${n6(c.flipY ? c.uv[i * 2 + 1] : 1 - c.uv[i * 2 + 1])}`, has ? `vn ${n6(c.nor[i * 3])} ${n6(c.nor[i * 3 + 1])} ${n6(c.nor[i * 3 + 2])}` : 'vn 0 1 0'); nt++; f.push(`${v}/${nt}/${nt}`);
    }
    for (let i = 0; i < f.length; i += 3) out.push(`f ${f[i]} ${f[i + 1]} ${f[i + 2]}`); obj += out.join('\n') + '\n';
  }
  files.push({ name: 'avatar.obj', type: 'text/plain', blob: new Blob([obj], { type: 'text/plain' }) }, { name: 'avatar.mtl', type: 'text/plain', blob: new Blob([mtl], { type: 'text/plain' }) });
  for (const [c, name] of pics) files.push({ name, type: 'image/png', blob: await new Promise((ok) => c.toBlob(ok, 'image/png')) }); return files;
}
