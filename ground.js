// Keeps everybody on the floor. Each place gets a small height map of what you can actually stand on (rugs, paths, kerbs),
// and each body knows its own outermost points, so its lowest one can be set down exactly on that height, whatever the pose.
import { T } from './world.js';

const X0 = -5.4, Z0 = -9, STEP = 0.15, NX = 73, NZ = 154, A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), M = new T.Matrix4();
/** The floor of one place. base(x, z) is the plain ground; anything flat up to a hand's height above it counts as floor too. */
export function groundOf(place, base) {
  const h = new Float32Array(NX * NZ).fill(-99), low = 0.12, high = 0.17;
  const tri = (a, b, c) => {
    const ny = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z); if (ny <= 1e-7) return; const len = Math.hypot((b.y - a.y) * (c.z - a.z) - (b.z - a.z) * (c.y - a.y), ny, (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)); if (ny / len < 0.8) return;
    const x0 = Math.max(0, Math.ceil((Math.min(a.x, b.x, c.x) - X0) / STEP)), x1 = Math.min(NX - 1, Math.floor((Math.max(a.x, b.x, c.x) - X0) / STEP)), z0 = Math.max(0, Math.ceil((Math.min(a.z, b.z, c.z) - Z0) / STEP)), z1 = Math.min(NZ - 1, Math.floor((Math.max(a.z, b.z, c.z) - Z0) / STEP));
    for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) { const x = X0 + i * STEP, z = Z0 + j * STEP, u = ((b.z - z) * (c.x - x) - (b.x - x) * (c.z - z)) / ny, v = ((c.z - z) * (a.x - x) - (c.x - x) * (a.z - z)) / ny, w = 1 - u - v; if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue; const y = u * a.y + v * b.y + w * c.y, g = base(x, z), k = j * NX + i; if (y > g - low && y < g + high && y > h[k]) h[k] = y; }
  };
  place.updateMatrixWorld(true);
  place.traverse((o) => {
    if (!o.isMesh || !o.visible || [o.material].flat().every((m) => m.transparent)) return; const g = o.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, many = o.isInstancedMesh ? o.count : 1; if (o.isInstancedMesh && (many * n > 240000 || n < 12)) return; // grass and leaves are not floor
    if (!g.boundingBox) g.computeBoundingBox(); for (let q = 0; q < many; q++) { if (o.isInstancedMesh) { o.getMatrixAt(q, M); M.premultiply(o.matrixWorld); const e = M.elements; if (e[13] > 0.6 || Math.abs(e[12]) > 7 || e[14] > 15 || e[14] < -10) continue; } else M.copy(o.matrixWorld);
      for (let i = 0; i < n; i += 3) { A.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(M); if (Math.abs(A.y) > 40) continue; B.fromBufferAttribute(p, ix ? ix.getX(i + 1) : i + 1).applyMatrix4(M); C.fromBufferAttribute(p, ix ? ix.getX(i + 2) : i + 2).applyMatrix4(M); tri(A, B, C); } }
  });
  // One pebble or toy is not a floor: every cell takes the middle height of its neighbourhood.
  const out = new Float32Array(NX * NZ), at = (i, j) => { i = Math.max(0, Math.min(NX - 1, i)); j = Math.max(0, Math.min(NZ - 1, j)); const v = h[j * NX + i]; return v < -90 ? base(X0 + i * STEP, Z0 + j * STEP) : v; };
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const l = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) l.push(at(i + a, j + b)); l.sort((p, q) => p - q); out[j * NX + i] = l[12]; }
  const one = (x, z) => { const u = (x - X0) / STEP, v = (z - Z0) / STEP; if (u < 0 || v < 0 || u >= NX - 1 || v >= NZ - 1) return base(x, z); const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * NX + i; return (out[k] * (1 - a) + out[k + 1] * a) * (1 - b) + (out[k + NX] * (1 - a) + out[k + NX + 1] * a) * b; };
  // Feet are not a point: near a kerb the higher side counts.
  return (x, z) => Math.max(one(x, z), one(x + 0.24, z), one(x - 0.24, z), one(x, z + 0.3), one(x, z - 0.3));
}

// ---- bodies ----
const DIRS = Array.from({ length: 60 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 60, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
/** The outermost points of every part that moves, found once per body. */
function reach(p) {
  const joints = new Set([p.root, p.hips, p.torso, p.neck, p.head, ...(p.arms || []), ...(p.legs || []), ...(p.loose || []), ...(p.arms || []).map((a) => a.userData.elbow), ...(p.legs || []).map((a) => a.userData.knee)].filter(Boolean)), sets = new Map(); p.root.updateMatrixWorld(true);
  const walk = (o, j) => { if (p.look?.animal && o.parent === p.body && !o.isMesh && !(p.legs || []).includes(o)) return; /* a creature stands on its feet, not on its tail or wings */ if (joints.has(o)) j = o; if (o.isMesh) { const q = o.geometry.attributes.position; if (o.isSkinnedMesh) { const b = o.skeleton.bones, ix = o.geometry.attributes.skinIndex, wt = o.geometry.attributes.skinWeight, first = sets.get(b[0]) || [], last = sets.get(b[2]) || []; sets.set(b[0], first); sets.set(b[2], last); for (let i = 0; i < q.count; i++) { const k = ix.getX(i) + wt.getY(i); if (k < 0.5) first.push(A.fromBufferAttribute(q, i).toArray()); else if (k > 1.5) last.push(A.fromBufferAttribute(q, i).sub(b[2].position).toArray()); } return; } const l = sets.get(j) || []; sets.set(j, l); M.copy(j.matrixWorld).invert().multiply(o.matrixWorld); for (let i = 0; i < q.count; i++) l.push(A.fromBufferAttribute(q, i).applyMatrix4(M).toArray()); } o.children.forEach((c) => walk(c, j)); }; walk(p.root, p.root);
  return [...sets].map(([j, l]) => { const keep = new Set(); for (const [x, y, z] of DIRS) { let b = -1e9, k = 0; for (let i = 0; i < l.length; i++) { const v = l[i][0] * x + l[i][1] * y + l[i][2] * z; if (v > b) { b = v; k = i; } } keep.add(k); } return [j, [...keep].map((i) => l[i])]; });
}
/** The lowest point of a body as it stands now. */
export function lowest(p) { p.reach ||= reach(p); p.root.updateMatrixWorld(true); let m = 1e9; for (const [j, l] of p.reach) { const e = j.matrixWorld.elements; for (const [x, y, z] of l) { const v = e[1] * x + e[5] * y + e[9] * z + e[13]; if (v < m) m = v; } } return m; }
/** Sets the body down: its lowest point ends up at y. */
export function setDown(p, y) { p.root.position.y += y - lowest(p); p.root.updateMatrixWorld(true); }
/** Only lifts it, if something went under y. */
export function keepAbove(p, y) { const d = y - lowest(p); if (d > 0) { p.root.position.y += d; p.root.updateMatrixWorld(true); } }
