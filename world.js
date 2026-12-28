// Original blocky people, animals and things, all built from simple shapes in code.
import * as T from './lib/three.module.js';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
import { softBox, kind } from './kit.js';
export { T };
const geoCache = new Map(), matCache = new Map();
export const rb = (w, h, d, r = 0.08) => { if (r < 0.065) return softBox(w, h, d, r); const k = [w, h, d, r].join(); if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01))); return geoCache.get(k); };
// A soft block: k = 1 is a ball, k near 0.2 is almost a box.
const pw = (v, p) => Math.sign(v) * Math.abs(v) ** p;
export function soft(w, h, d, k = 0.5, taper = 0, nx = 26, ny = 18) {
  const key = ['soft', w, h, d, k, taper, nx, ny].join(); if (geoCache.has(key)) return geoCache.get(key); const P = [], N = [], U = [], I = [], n = new T.Vector3();
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const v = (Math.PI * j) / ny, a = (Math.PI * 2 * i) / nx - Math.PI, cv = Math.cos(v), sv = Math.sin(v), ca = Math.sin(a), sa = Math.cos(a), y = pw(cv, k), s = 1 + taper * (0.5 - y / 2); P.push((w / 2) * pw(sv, k) * pw(ca, k) * s, (h / 2) * y, (d / 2) * pw(sv, k) * pw(sa, k) * s); n.set((pw(sv, 2 - k) * pw(ca, 2 - k)) / w, pw(cv, 2 - k) / h, (pw(sv, 2 - k) * pw(sa, 2 - k)) / d).normalize(); N.push(n.x, n.y, n.z); U.push(i / nx, 1 - j / ny); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = j * (nx + 1) + i, q = p + nx + 1; I.push(p, q, p + 1, q, q + 1, p + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); geoCache.set(key, g); return g;
}
export const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!matCache.has(k)) { const m = new T.MeshStandardMaterial({ color: c, roughness: 0.5, ...o }); m.userData.bare = !Object.keys(o).length; matCache.set(k, m); } return matCache.get(k); };
export function mesh(g, m, x = 0, y = 0, z = 0, shadow = true) { const o = new T.Mesh(g, typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = shadow; return o; }
export const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// Joins everything in a group that never moves on its own into one mesh for each material, so a phone draws it many times faster.
export function fuse(group, deep = true) {
  const sets = new Map(), old = []; group.updateMatrixWorld(true); const inv = new T.Matrix4().copy(group.matrixWorld).invert(), m = new T.Matrix4(), n3 = new T.Matrix3(), v = new T.Vector3();
  const look = (o) => { if (o.isMesh && !Array.isArray(o.material) && !o.userData.alone && !o.isInstancedMesh && o.visible) { const k = (o.material.userData.bare ? 'plain' : o.material.uuid) + (o.castShadow ? 1 : 0); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(o); } if (deep || o === group) o.children.forEach(look); else if (!deep && o !== group) return; };
  if (deep) group.children.forEach(look); else group.children.forEach((o) => { if (o.isMesh && !o.children.length) look(o); });
  for (const list of sets.values()) {
    const bare = list[0].material.userData.bare; if (list.length < 2) continue; let nv = 0, ni = 0; for (const o of list) { nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni), K = bare ? new Float32Array(nv * 3) : null; let a = 0, b = 0;
    for (const o of list) { const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; m.multiplyMatrices(inv, o.matrixWorld); n3.getNormalMatrix(m); const flip = m.determinant() < 0; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(P, (a + i) * 3); v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize().toArray(N, (a + i) * 3); if (K) o.material.color.toArray(K, (a + i) * 3); if (u) { U[(a + i) * 2] = u.getX(i); U[(a + i) * 2 + 1] = u.getY(i); } } const c = g.index ? g.index.count : p.count; for (let i = 0; i < c; i++) I[b + i] = a + (g.index ? g.index.getX(i) : i); if (flip) for (let i = 0; i < c; i += 3) { const q = I[b + i]; I[b + i] = I[b + i + 1]; I[b + i + 1] = q; } a += p.count; b += c; old.push(o); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(new T.BufferAttribute(I, 1)); if (K) g.setAttribute('color', new T.BufferAttribute(K, 3)); const one = new T.Mesh(g, bare ? kind('plain') : list[0].material); one.castShadow = list[0].castShadow; one.receiveShadow = list[0].receiveShadow; group.add(one);
  }
  old.forEach((o) => o.removeFromParent()); return group;
}
