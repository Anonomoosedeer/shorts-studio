// What show.js asks for, drawn: things a face can suddenly have, and things that fall to pieces.
import { T, mat, mesh } from './world.js';

// ---------- worn on a face or a head ----------
/** A tube along some points that gets thinner or thicker on the way. */
function lick(points, thick, flat = 1, n = 26) {
  const c = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))), g = new T.TubeGeometry(c, n, 1, 12, false), P = g.attributes.position, v = new T.Vector3(), m = new T.Vector3();
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, m); const r = thick(i / n); for (let j = 0; j <= 12; j++) { const k = i * 13 + j; v.fromBufferAttribute(P, k).sub(m); P.setXYZ(k, m.x + v.x * r, m.y + v.y * r, m.z + v.z * r * flat); } } g.computeVertexNormals(); return g;
}
const orb = (r, c, x, y, z, sx = 1, sy = 1, sz = 1, o) => { const q = mesh(new T.SphereGeometry(r, 28, 20), o ? mat(c, o) : c, x, y, z); q.scale.set(sx, sy, sz); return q; };
// Sizes are in heads: 1 is as wide as the face, 0,0 the middle of its front. "top" ones stand on the crown of the head instead.
const both = (f) => [-1, 1].map(f), HAIR = { roughness: 0.75 };
const MADE = {
  mustache: (c) => [...both((d) => mesh(lick([[0, 0.012, 0.04], [d * 0.12, 0.03, 0.05], [d * 0.24, -0.035, 0.035], [d * 0.34, -0.04, 0.02], [d * 0.41, 0.04, 0.012], [d * 0.385, 0.105, 0.012]], (t) => 0.012 + 0.062 * Math.sin(Math.min(1, t * 1.25 + 0.3) * Math.PI) ** 0.8 * (1 - t * 0.55), 0.75), mat(c, HAIR), 0, -0.115, 0))],
  beard: (c) => [orb(0.36, c, 0, -0.52, -0.09, 1.14, 0.56, 0.6, HAIR), orb(0.2, c, 0, -0.68, 0, 0.9, 0.9, 0.7, HAIR), ...both((d) => orb(0.13, c, d * 0.4, -0.3, -0.06, 0.7, 1.4, 0.8, HAIR))],
  glasses: () => [...both((d) => mesh(new T.TorusGeometry(0.125, 0.02, 12, 36), mat('#17151d', { roughness: 0.25 }), d * 0.15, 0.01, 0.05)), mesh(new T.CapsuleGeometry(0.016, 0.05, 4, 10).rotateZ(Math.PI / 2), mat('#17151d', { roughness: 0.25 }), 0, 0.03, 0.055), ...both((d) => mesh(new T.BoxGeometry(0.22, 0.03, 0.03), '#17151d', d * 0.38, 0.03, 0.03))],
  'clown nose': () => [orb(0.105, '#e8262f', 0, -0.08, 0.07, 1, 1, 1, { roughness: 0.25 })],
  'long nose': (c, skin) => [mesh(new T.CylinderGeometry(0.035, 0.07, 0.8, 18).rotateX(Math.PI / 2), skin, 0, -0.08, 0.4), orb(0.05, skin, 0, -0.08, 0.8)],
  'eye patch': () => [mesh(new T.CylinderGeometry(0.13, 0.13, 0.03, 30).rotateX(Math.PI / 2), '#16141b', 0.14, 0.01, 0.015), ...[[-0.24, 0.2, -0.68], [0.34, 0.12, 0.6]].map(([x, y, r]) => { const b = mesh(new T.BoxGeometry(x < 0 ? 0.68 : 0.26, 0.028, 0.02), '#16141b', x * 0.75, y, 0.008); b.rotation.z = -r * 0.8; return b; })],
};
const GOLD = { metalness: 0.75, roughness: 0.28 };
const TOPS = {
  crown: () => [mesh(new T.CylinderGeometry(0.48, 0.45, 0.2, 40, 1, true), Object.assign(mat('#f6bd2e', { ...GOLD, side: T.DoubleSide }), {}), 0, 0.1, 0), mesh(new T.TorusGeometry(0.455, 0.03, 10, 44).rotateX(Math.PI / 2), mat('#f6bd2e', GOLD), 0, 0.01, 0), ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * 6.283 + 1.571; return [mesh(new T.ConeGeometry(0.12, 0.26, 4), mat('#f6bd2e', GOLD), Math.cos(a) * 0.46, 0.3, Math.sin(a) * 0.46), orb(0.045, i % 2 ? '#3f86e0' : '#e0353f', Math.cos(a) * 0.49, 0.1, Math.sin(a) * 0.49, 1, 1, 1, { roughness: 0.15 })]; }).flat()],
  'bunny ears': () => both((d) => [orb(0.13, '#fbf7f4', d * 0.2, 0.42, 0, 1, 3.6, 0.6), orb(0.08, '#f7a8bb', d * 0.2, 0.42, 0.05, 1, 3.9, 0.6)]).flat(),
  'cat ears': (c) => both((d) => { const g = [mesh(new T.ConeGeometry(0.17, 0.34, 4), c, d * 0.28, 0.13, 0), mesh(new T.ConeGeometry(0.1, 0.22, 4), '#f7a8bb', d * 0.28, 0.1, 0.07)]; g.forEach((q) => { q.rotation.set(0, Math.PI / 4, -d * 0.2); }); return g; }).flat(),
  halo: () => [mesh(new T.TorusGeometry(0.36, 0.045, 12, 50).rotateX(Math.PI / 2 - 0.2), mat('#ffe27a', { emissive: '#ffc93a', emissiveIntensity: 1.6 }), 0, 0.42, 0)],
  horns: () => both((d) => mesh(lick([[d * 0.24, -0.05, 0.06], [d * 0.34, 0.14, 0.08], [d * 0.36, 0.3, 0.04], [d * 0.27, 0.44, 0]], (t) => 0.1 * (1 - t * 0.92)), mat('#d1202a', { roughness: 0.35 }))),
  'party hat': () => [mesh(new T.ConeGeometry(0.3, 0.72, 36), '#ef4f8a', 0, 0.34, 0), ...[0.12, 0.3, 0.48].map((y) => mesh(new T.TorusGeometry(0.3 * (1 - (y + 0.02) / 0.72) + 0.004, 0.022, 8, 40).rotateX(Math.PI / 2), '#ffd23f', 0, y, 0)), orb(0.09, '#ffffff', 0, 0.72, 0)],
};
/** Puts these on somebody and takes everything else off. list: [name, how much of it is there, 0 to 1]. */
export function wearing(p, list, hair, top, wide) {
  if (!p.face || (!list.length && !p.worn)) return; const F = p.face; p.worn ||= new Map(); for (const o of p.worn.values()) o.visible = false;
  for (const [n, k] of list) { if (k < 0.01) continue; const key = n + hair; if (!p.worn.has(key)) { const g = new T.Group(), up = TOPS[n], made = (up || MADE[n])?.(hair, F.skin); if (!made) continue; g.add(...made); g.traverse((m) => { m.userData.alone = 1; }); if (up) g.position.set(F.x, top, 0); else g.position.set(F.x, F.y, F.z); g.userData.k = up ? (n === 'crown' ? Math.min(0.9, wide / 1.02) : F.size) : F.size; p.head.add(g); p.worn.set(key, g); }
    const g = p.worn.get(key); g.visible = true; g.scale.setScalar(g.userData.k * k); }
}

// ---------- broken ----------
const inner = new Map(), shell = (m) => { if (!inner.has(m)) { const q = m.clone(); q.side = T.DoubleSide; q.userData = { ...m.userData }; q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; inner.set(m, q); } return inner.get(m); };
/** Cuts a thing into curved pieces along its own surface. The pieces wait, unseen, next to the whole thing. */
export function shatter(o, count = 11) {
  if (o.userData.bits) return o; o.updateMatrixWorld(true); const inv = new T.Matrix4().copy(o.matrixWorld).invert(), m4 = new T.Matrix4(), n3 = new T.Matrix3(), box = new T.Box3(), tris = [], whole = [...o.children];
  o.traverse((m) => { const g = m.isMesh && !m.isSkinnedMesh && m.geometry; if (!g || !g.attributes.position) return; m4.multiplyMatrices(inv, m.matrixWorld); n3.getNormalMatrix(m4); const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, C = g.attributes.color, I = g.index, n = I ? I.count : P.count;
    const vert = (i) => { const p = new T.Vector3().fromBufferAttribute(P, i).applyMatrix4(m4), q = N ? new T.Vector3().fromBufferAttribute(N, i).applyMatrix3(n3).normalize() : new T.Vector3(0, 1, 0); box.expandByPoint(p); return { p, n: q, u: U ? [U.getX(i), U.getY(i)] : [0, 0], c: C ? [C.getX(i), C.getY(i), C.getZ(i)] : null }; };
    const mid = (a, b) => ({ p: a.p.clone().lerp(b.p, 0.5), n: a.n.clone().lerp(b.n, 0.5).normalize(), u: [(a.u[0] + b.u[0]) / 2, (a.u[1] + b.u[1]) / 2], c: a.c && a.c.map((v, i) => (v + b.c[i]) / 2) });
    const cut = (a, b, c, d) => { const x = a.p.distanceTo(b.p), y = b.p.distanceTo(c.p), z = c.p.distanceTo(a.p), w = Math.max(x, y, z); if (d && w > 0.06) { if (w === x) { const q = mid(a, b); cut(a, q, c, d - 1); cut(q, b, c, d - 1); } else if (w === y) { const q = mid(b, c); cut(a, b, q, d - 1); cut(a, q, c, d - 1); } else { const q = mid(c, a); cut(a, b, q, d - 1); cut(q, b, c, d - 1); } } else tris.push([m, a, b, c]); };
    for (let i = 0; i < n; i += 3) cut(...[0, 1, 2].map((k) => vert(I ? I.getX(i + k) : i + k)), n > 9000 ? 0 : 9); });
  if (!tris.length) return o; const size = box.getSize(new T.Vector3()), at = box.getCenter(new T.Vector3()); let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const seeds = Array.from({ length: count }, (_, i) => { const a = i * 2.4 + R(), h = (i + 0.5) / count; return new T.Vector3(at.x + Math.cos(a) * size.x * 0.46, box.min.y + size.y * h, at.z + Math.sin(a) * size.z * 0.46); }), groups = seeds.map(() => new Map()), c = new T.Vector3();
  for (const [m, a, b, d] of tris) { c.copy(a.p).add(b.p).add(d.p).divideScalar(3); const j = Math.sin(c.x * 41 + c.y * 23) * Math.sin(c.z * 37 - c.y * 31) * 0.035 * size.y; let best = 0, near = 1e9; seeds.forEach((s, i) => { const q = c.distanceTo(s) + j * ((i % 3) - 1); if (q < near) { near = q; best = i; } }); const G = groups[best]; if (!G.has(m)) G.set(m, []); G.get(m).push(a, b, d); }
  const bits = new T.Group(); groups.forEach((G, i) => { if (!G.size) return; const all = [...G.values()].flat(), mid = new T.Vector3(), up = new T.Vector3(); for (const v of all) { mid.add(v.p); up.add(v.n); } mid.divideScalar(all.length); if (up.length() < 0.01) up.set(0, 1, 0); up.normalize(); const g = new T.Group();
    for (const [m, V] of G) { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(V.flatMap((v) => [v.p.x - mid.x, v.p.y - mid.y, v.p.z - mid.z]), 3)); q.setAttribute('normal', new T.Float32BufferAttribute(V.flatMap((v) => v.n.toArray()), 3)); q.setAttribute('uv', new T.Float32BufferAttribute(V.flatMap((v) => v.u), 2)); if (V[0].c) q.setAttribute('color', new T.Float32BufferAttribute(V.flatMap((v) => v.c), 3)); const w = new T.Mesh(q, shell(m.material)); w.castShadow = w.receiveShadow = true; w.userData.alone = 1; g.add(w); }
    // it comes to rest on its back or its belly, turned any way, and never sunk into the floor
    const rest = new T.Quaternion().setFromUnitVectors(up, new T.Vector3((R() - 0.5) * 0.7, R() < 0.6 ? 1 : -1, (R() - 0.5) * 0.7).normalize()).premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), R() * 6.28)); let low = 0; for (const v of all) low = Math.min(low, c.copy(v.p).sub(mid).applyQuaternion(rest).y);
    const a = Math.atan2(mid.z - at.z, mid.x - at.x) + (R() - 0.5) * 0.7, far = (0.3 + 0.55 * R()) * Math.max(size.x, size.z, 0.5); g.userData = { from: mid.clone(), to: new T.Vector3(at.x + Math.cos(a) * far, box.min.y - low + 0.004, at.z + Math.sin(a) * far), rest, hop: 0.12 + R() * 0.3, slow: 0.85 + R() * 0.5 }; bits.add(g); });
  bits.visible = false; o.add(bits); o.userData.bits = bits; o.userData.whole = whole; return o;
}
const FLAT = new T.Quaternion();
/** w: seconds since it hit the floor, under 0 while it is still whole. pile: how close together the pieces lie. */
export function pieces(o, w, pile = 1) {
  const B = o.userData.bits; if (!B) return; for (const m of o.userData.whole) m.visible = w < 0; B.visible = w >= 0; if (w < 0) return;
  for (const g of B.children) { const { from, to, rest, hop, slow } = g.userData, k = 1 - Math.exp((-6.5 * w) / slow), f = Math.min(1, w / (0.42 * slow)); g.position.set(from.x + (to.x * pile - from.x) * k, Math.max(to.y, from.y + (to.y - from.y) * f + Math.sin(f * Math.PI) * hop), from.z + (to.z * pile - from.z) * k); g.quaternion.slerpQuaternions(FLAT, rest, f); }
}
