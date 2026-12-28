// Every fight move in one place: the picture, the sound, the cutting and the story writer all read this list.
// A move is written in its own seconds ("beats"). A clock stretches those over the shot, stops for an instant on every hit
// and runs in slow motion after the big one. Nothing here keeps a memory, so a preview always matches its video.
const S = Math.sin, C = Math.cos, PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, p) => a + (b - a) * p;
const ease = (a, b, t) => { const p = clamp((t - a) / (b - a || 1e-6)); return p * p * (3 - 2 * p); }, out = (a, b, t) => 1 - (1 - clamp((t - a) / (b - a || 1e-6))) ** 2.4;

// about: for the writer. len: how long it lasts. hits: when somebody is struck. key: the big one. land: when the loser comes down.
// solo: needs nobody else. blocked: the hits do no harm. sounds: [name, when, how loud].
export const FIGHTS = {
  'punch combo': { about: 'dashes in, three fast punches, then an uppercut that sends the other one flying', len: 2.1, hits: [0.26, 0.46, 0.66, 1.02], key: 1.02, land: 1.72, color: '#ffc23a', sounds: [['zoom', 0, 0.12]] },
  'big hit': { about: 'winds up a glowing fist, rushes in, and one huge punch launches the other one', len: 1.85, hits: [0.62], key: 0.62, land: 1.38, color: '#ff8a2e', sounds: [['charge', 0, 0.12], ['zoom', 0.44, 0.14]] },
  'flying kick': { about: 'runs up, leaps and kicks the other one through the air', len: 1.7, hits: [0.52], key: 0.52, land: 1.24, color: '#5fd0ff', sounds: [['whoosh', 0.16, 0.2]] },
  dodge: { about: 'the one in "by" swings three times and the one in "to" slips every punch', len: 1.7, hits: [], misses: [0.36, 0.7, 1.04], color: '#9fe8ff', sounds: [['swish', 0.3, 0.2], ['swish', 0.64, 0.2], ['whoosh', 0.98, 0.22]] },
  block: { about: 'the one in "to" blocks every punch, and the last one throws the attacker back', len: 1.6, hits: [0.3, 0.52, 0.92], key: 0.92, blocked: true, color: '#7fd4ff', sounds: [['zoom', 0, 0.1]] },
  'beam clash': { about: 'two beams push against each other, back and forth, until the one in "by" wins; "to" needs a power too', len: 2.9, hits: [2.0], key: 2.0, land: 2.6, color: '#3fb4ff', color2: '#ff4a3a', sounds: [['charge', 0, 0.14], ['beam', 0.5, 0.14, 1.5]] },
  'air battle': { about: 'both shoot up into the sky and crash into each other again and again, until one is smashed down to the ground', len: 2.6, hits: [0.6, 0.92, 1.24, 1.74], key: 1.74, land: 1.98, color: '#ffd84a', color2: '#b06bff', sounds: [['zoom', 0.04, 0.16], ['whoosh', 0.72, 0.14], ['whoosh', 1.04, 0.14]] },
  'ground slam': { about: 'leaps high and hits the ground so hard that it cracks and throws the other one up', len: 1.9, hits: [0.66], key: 0.66, land: 1.42, color: '#ffb13a', sounds: [['whoosh', 0.08, 0.2]] },
  'spin throw': { about: 'grabs the other one, spins them round and round and lets go', len: 2.0, hits: [0.24, 1.08], key: 1.08, land: 1.7, color: '#7dff9a', sounds: [['whoosh', 0.36, 0.14], ['whoosh', 0.62, 0.16], ['whoosh', 0.86, 0.2]] },
  'final form': { about: 'one person powers all the way up: the ground breaks, light bursts out and they rise, glowing. "to" may watch', len: 2.4, hits: [0.95], key: 0.95, solo: true, color: '#ffe04a', sounds: [['rumble', 0, 0.16], ['charge', 0.2, 0.16], ['powerup', 0.95, 0.16]] },
  'face off': { about: 'the two stare each other down, fists up, with wind and sparks between them. Goes right before a fight', len: 2.2, hits: [], color: '#ffd84a', color2: '#ff5a4a', sounds: [['wind', 0, 0.09, 2.0], ['zap', 0.5, 0.05, 1.3]] },
};
export const FIGHT_NAMES = Object.keys(FIGHTS);
export const isFight = (sh) => !!(sh?.fight && FIGHTS[sh.fight.move]);
/** The least time a shot needs for its move to be read. */
export const needs = (sh) => (isFight(sh) ? Math.min(4.2, FIGHTS[sh.fight.move].len * 0.92 + (slowOf(sh.fight) ? 0.35 : 0)) : 0);
const slowOf = (f) => f.slow !== false && FIGHTS[f.move].key !== undefined;

/** at(u): how far into the move the picture is, u seconds into the shot. when(c): the other way round, for the sound. */
export function fightClock(f, dur) {
  const F = FIGHTS[f.move], knots = [[0, 0]]; let r = 0, c = 0; const to = (c1, speed) => { if (c1 <= c) return; r += (c1 - c) / speed; c = c1; knots.push([r, c]); }, hold = (s) => { r += s; knots.push([r, c + 1e-5]); };
  for (const h of F.hits) { const big = h === F.key; to(h, 1); hold(big ? 0.13 : 0.055); if (big && slowOf(f)) { to(h + 0.05, 0.4); to(h + 0.17, 0.24); to(h + 0.26, 0.5); } }
  to(F.len, 1); const start = clamp(f.at ?? 0, 0, 0.6) * dur, k = clamp((dur - start) / r, 0.5, 1.3);
  const walk = (x, a, b) => { for (let i = 1; i < knots.length; i++) if (x <= knots[i][a]) { const p = knots[i - 1], q = knots[i]; return lerp(p[b], q[b], (x - p[a]) / (q[a] - p[a] || 1)); } return knots[knots.length - 1][b]; };
  return { at: (u) => walk(Math.max(0, (u - start) / k), 0, 1), when: (x) => start + walk(x, 1, 0) * k, start, k };
}

// ---------- poses. Arms: a forward, o outward, e elbow. Legs: h hip, k knee, s apart. tx leans, ty twists. ----------
const GUARD = { la: 1.15, ra: 0.95, le: 1.7, re: 1.8, li: 0.25, ri: 0.25, tx: 0.12, nx: -0.05, lh: 0.3, rh: -0.3, lk: 0.2, rk: 0.12, ty: -0.12 };
const RUSH = (c) => ({ tx: 0.62, nx: -0.45, la: -0.9, ra: -0.9, lo: 0.25, ro: 0.25, le: 0.3, re: 0.3, lh: S(c * 42) * 1.05, rh: -S(c * 42) * 1.05, lk: 0.6, rk: 0.6 });
const JAB = (left, g) => (left ? { la: 1.0 + 0.55 * g, le: 1.8 * (1 - g), ra: 0.95, re: 1.9, ty: -0.12 - 0.5 * g, tx: 0.14 + 0.14 * g } : { ra: 1.0 + 0.55 * g, re: 1.8 * (1 - g), la: 1.0, le: 1.9, ty: -0.12 + 0.62 * g, tx: 0.14 + 0.14 * g });
const WIND = { ra: -0.75, re: 1.5, ro: 0.3, la: 1.2, le: 0.5, ty: -0.7, tx: 0.2, nx: -0.08, lh: 0.55, rh: -0.5, lk: 0.55, rk: 0.35 };
const HOOK = { ra: 1.62, re: 0.02, ro: 0.02, la: -0.55, le: 1.3, lo: 0.25, ty: 0.62, tx: 0.34, nx: -0.12, lh: 0.75, rh: -0.62, lk: 0.6, rk: 0.05 };
const UPPER = { ra: 2.95, re: 0.12, ro: 0.05, la: -0.35, le: 1.2, lo: 0.3, ty: 0.5, tx: -0.14, nx: -0.36, lh: 0.1, rh: -0.35, lk: 0.1, rk: 0.7 };
const KICK = { rh: 1.55, rk: 0, lh: 0.7, lk: 1.75, la: -0.7, ra: 0.8, lo: 0.7, ro: 0.6, le: 0.6, re: 1.0, tx: -0.34, nx: 0.12 };
const LEAP = { la: 2.7, ra: 2.7, le: 0.5, re: 0.5, tx: -0.24, nx: -0.05, lh: 0.7, rh: 0.35, lk: 1.4, rk: 1.3 };
const SLAM = { la: 1.05, ra: 1.05, le: 0.05, re: 0.05, tx: 0.75, nx: -0.45, lh: 1.25, lk: 1.4, rh: 0.35, rk: 1.3 };
const CROUCH = { la: -0.35, ra: 0.75, lo: 0.4, ro: 0.3, le: 0.5, re: 0.7, tx: 0.45, nx: -0.4, lh: 1.05, lk: 1.25, rh: 0.3, rk: 1.15 };
const BLAST = (c) => ({ la: 1.5, ra: 1.5, le: 0.12, re: 0.12, lw: 0.2, rw: 0.2, tx: 0.22, nx: -0.06, lh: 0.5, lk: 0.5, rh: -0.5, rk: 0.05, sway: S(c * 60) * 0.012 });
const GATHER = (c) => ({ la: -0.35, ra: -0.35, lo: 0.35, ro: 0.35, le: 1.1, re: 1.1, tx: 0.12, nx: 0.05, lh: 0.35, rh: -0.3, lk: 0.45, rk: 0.25, sway: S(c * 55) * 0.012 });
const OUCH = (n) => (n % 2 ? { tx: -0.24, ty: 0.5, ny: 0.5, nz: 0.2, la: 0.7, ra: -0.3, lo: 0.6, ro: 0.5, le: 0.6, re: 0.6, lh: 0.35, rh: -0.3, lk: 0.3 } : { tx: -0.3, ty: -0.45, ny: -0.5, nz: -0.2, la: -0.3, ra: 0.7, lo: 0.5, ro: 0.6, le: 0.6, re: 0.6, lh: 0.3, rh: -0.3, rk: 0.2 });
const FLUNG = (c, tip) => ({ Rx: -tip, la: 1.35 + S(c * 13) * 0.25, ra: 1.35 - S(c * 14) * 0.25, lo: 0.5, ro: 0.5, le: 0.25, re: 0.25, lh: 0.95 + S(c * 12) * 0.2, rh: 0.75 - S(c * 12) * 0.2, lk: 0.4, rk: 0.6, tx: 0.1, nx: 0.2 });
const FLAT = { Rx: -1.5, lo: 1.25, ro: 1.25, ls: 0.2, rs: 0.2, lh: 0.14, rh: 0.05, nx: 0.12 };
const ARMOR = { la: 1.72, ra: 1.72, li: 0.42, ri: 0.42, le: 1.55, re: 1.55, tx: 0.16, nx: 0.1, lh: 0.45, rh: -0.5, lk: 0.5, rk: 0.2 };
const HELD = (c) => ({ la: 2.6, ra: 2.6, lo: 0.3, ro: 0.3, lh: -0.3 + S(c * 16) * 0.2, rh: -0.3 - S(c * 16) * 0.2, Rx: 1.25, nx: -0.3 });
const FLOAT = (c) => ({ lo: 0.62, ro: 0.62, la: -0.05, ra: -0.05, le: 0.3, re: 0.3, lh: 0.25 + S(c * 4) * 0.05, rh: -0.1, lk: 0.55, rk: 0.3, nx: -0.12, tx: -0.08 });
const ROAR = (c) => ({ lo: 0.85, ro: 0.85, la: 0.25, ra: 0.25, le: 1.0, re: 1.0, lw: -0.4, rw: -0.4, ls: 0.2, rs: 0.2, tx: -0.2, nx: -0.36, sway: S(c * 64) * 0.014 });
const mix = (a, b, p) => { const o = {}; for (const k in a) o[k] = a[k] * (1 - p) + (b[k] || 0) * p; for (const k in b) if (!(k in a)) o[k] = b[k] * p; return o; };

/** Goes through a list of [when, pose, how long it takes to get there]. */
const track = (c, list) => { let P = list[0][1]; for (let i = 1; i < list.length; i++) { const [at, q, d = 0.08] = list[i]; if (c < at) break; P = mix(P, q, out(at, at + d, c)); } return P; };
/** The way through the air of somebody who was hit: up, over and down, then a small bounce. */
const arc = (c, a, b, h) => { if (c < a) return 0; if (c < b) { const u = (c - a) / (b - a); return h * 4 * u * (1 - u); } const v = (c - b) / 0.24; return v < 1 ? h * 0.12 * 4 * v * (1 - v) : 0; };
const swing = (c, at) => ease(at - 0.09, at, c) * (1 - ease(at + 0.03, at + 0.11, c));

/** Where the two are and what their bodies do. X runs from the attacker (-1) to the other one (+1). near: how close they are when they touch.
 *  Gives {x, z, y, P, turn, beast, hurt}: turn is 1 facing the other one, beast the word a creature's own moves use. */
const MOVES = {
  'punch combo'(c, w) {
    const at = lerp(-1.25, 1 - w.near, out(0, 0.17, c)) + 0.1 * (ease(0.24, 0.3, c) + ease(0.44, 0.5, c) + ease(0.64, 0.7, c)) + 0.12 * ease(0.94, 1.02, c); const push = 0.1 * (ease(0.26, 0.32, c) + ease(0.46, 0.52, c) + ease(0.66, 0.72, c));
    const jab = c < 0.36 ? JAB(1, swing(c, 0.26)) : c < 0.56 ? JAB(0, swing(c, 0.46)) : JAB(1, swing(c, 0.66));
    const A = { x: at, z: 0, y: 0.32 * w.up * S(clamp((c - 1.0) / 0.42) * PI), P: c < 0.14 ? RUSH(c) : c < 0.76 ? { ...GUARD, ...jab } : track(c, [[0, GUARD], [0.76, { ...WIND, tx: 0.5, lh: 0.95, lk: 1.15, rk: 1.0, rh: 0.1 }, 0.16], [0.95, UPPER, 0.08], [1.46, GUARD, 0.2]]), beast: c < 0.14 ? 'run' : 'attack' };
    return [A, thrown(c, w, { x0: 1 + push, x1: 1.55, a: 1.02, b: 1.72, h: 2.1, spin: 1, hurt: [0.26, 0.46, 0.66] })];
  },
  'big hit'(c, w) {
    const A = { x: lerp(-1.35, 1 - w.near + 0.12, ease(0.42, 0.61, c)), z: 0, y: 0, P: track(c, [[0, GUARD], [0.05, { ...WIND, sway: S(c * 60) * 0.02 * (c < 0.5 ? 1 : 0) }, 0.22], [0.54, HOOK, 0.07], [1.3, GUARD, 0.25]]), beast: 'attack' };
    return [A, thrown(c, w, { x0: 1, x1: 1.55, a: 0.62, b: 1.38, h: 1.35, spin: 1, hurt: [] })];
  },
  'flying kick'(c, w) {
    const A = { x: c < 0.52 ? lerp(-1.7, 1 - w.near * 0.92, c / 0.52) : lerp(1 - w.near * 0.92, 0.1, out(0.52, 0.9, c)), z: 0, y: w.up * (c < 0.52 ? 1.0 * S(clamp((c - 0.14) / 0.76) * PI) : 1.0 * (1 - ease(0.52, 0.86, c))), P: track(c, [[0, RUSH(c)], [0.16, KICK, 0.16], [0.7, CROUCH, 0.14], [1.25, GUARD, 0.25]]), beast: c < 0.2 ? 'run' : 'attack' };
    return [A, thrown(c, w, { x0: 1, x1: 1.55, a: 0.52, b: 1.24, h: 1.2, spin: 1, hurt: [] })];
  },
  dodge(c, w) {
    const reach = 1 - w.near * 1.02, jab = c < 0.52 ? JAB(1, swing(c, 0.36)) : c < 0.86 ? JAB(0, swing(c, 0.7)) : null, A = { x: lerp(-1.25, reach, out(0, 0.24, c)) + 0.32 * ease(0.94, 1.06, c), z: 0, y: 0, P: c < 0.2 ? RUSH(c) : jab ? { ...GUARD, ...jab } : track(c, [[0, GUARD], [0.86, WIND, 0.1], [0.98, { ...HOOK, tx: 0.7, nx: 0.1 }, 0.08], [1.3, { ...CROUCH, tx: 0.6 }, 0.2]]), beast: c < 0.2 ? 'run' : 'attack' };
    const a = ease(0.26, 0.36, c) * (1 - ease(0.48, 0.6, c)), b = ease(0.6, 0.7, c) * (1 - ease(0.82, 0.92, c)), d = ease(0.93, 1.03, c), P = mix(mix(mix(GUARD, { ...GUARD, tz: 0.42, nz: 0.2, sway: 0.24, tx: 0.05 }, a), { tx: -0.62, nx: 0.3, la: -0.4, ra: -0.4, lo: 0.5, ro: 0.5, le: 0.3, re: 0.3, lh: 0.45, rh: -0.1, lk: 0.7, rk: 0.7 }, b), { la: 1.02, ra: 0.92, li: 0.74, ri: 0.74, nx: -0.08, tx: -0.06 }, ease(1.15, 1.35, c));
    return [A, { x: 1 + 0.25 * b + 0.3 * d, z: 0.42 * a - 1.0 * d, y: 0, P, turn: 1, beast: b > 0.4 || a > 0.4 ? 'jump' : 'stand', cool: c > 1.1 }];
  },
  block(c, w) {
    const back = out(0.92, 1.35, c), jab = c < 0.41 ? JAB(1, swing(c, 0.3)) : JAB(0, swing(c, 0.52)), A = { x: lerp(-1.25, 1 - w.near, out(0, 0.2, c)) + 0.12 * ease(0.86, 0.92, c) - 1.35 * back, z: 0, y: 0.35 * w.up * S(clamp((c - 0.92) / 0.34) * PI), P: c < 0.16 ? RUSH(c) : c < 0.66 ? { ...GUARD, ...jab } : track(c, [[0, GUARD], [0.66, WIND, 0.14], [0.85, HOOK, 0.07], [0.95, OUCH(0), 0.1], [1.28, CROUCH, 0.14]]), hurt: c > 0.94 && c < 1.4, beast: c > 0.94 ? 'hit' : 'attack' };
    const jolt = (h) => (c < h ? 0 : Math.exp(-(c - h) * 14)); return [A, { x: 1 + 0.1 * jolt(0.3) + 0.1 * jolt(0.52) + 0.16 * out(0.92, 1.1, c), z: 0, y: 0, P: mix({ ...ARMOR, tx: 0.16 - 0.14 * (jolt(0.3) + jolt(0.52) + jolt(0.92)) }, { ...ROAR(c), la: 0.9, ra: 0.9 }, ease(0.93, 1.02, c) * (1 - ease(1.3, 1.5, c))), beast: 'roar' }];
  },
  'beam clash'(c, w) {
    const A = { x: -1.12 - 0.1 * ease(0.5, 0.7, c), z: 0, y: 0, P: track(c, [[0, GATHER(c)], [0.44, BLAST(c), 0.1], [2.45, GUARD, 0.25]]), beast: 'roar' }, D = thrown(c, w, { x0: 1.12 + 0.12 * ease(1.4, 2.0, c), x1: 1.55, a: 2.0, b: 2.6, h: 1.3, spin: 1, hurt: [], calm: track(c, [[0, GATHER(c + 1)], [0.44, BLAST(c + 1), 0.1]]), roar: 1 });
    return [A, D];
  },
  'air battle'(c, w) {
    const sky = w.sky, up = out(0.02, 0.42, c), fall = out(1.78, 2.4, c), pass = (a, b) => ease(a, b, c); // they swap sides on every crash
    const xa = lerp(lerp(lerp(lerp(-1.2, -w.near * 0.5, ease(0.4, 0.6, c)), 1.15, pass(0.62, 0.78)), w.near * 0.5, pass(0.8, 0.92)), -1.15, pass(0.94, 1.08)), hop = 0.35 * S(c * 7), last = 1 - w.near * 0.55, xA = lerp(xa, 0.45 - w.near, pass(1.1, 1.24)), xEnd = lerp(xA, last - w.near * 0.5, pass(1.5, 1.74));
    const turned = c > 0.7 && c < 1.0, A = { x: xEnd, z: 0, y: sky * up * (1 - fall) + hop * up * (1 - pass(1.4, 1.7)) * 0.7 + 0.45 * pass(1.36, 1.6) * (1 - fall), P: track(c, [[0, CROUCH], [0.06, { ...FLOAT(c), ra: 2.9, re: 0.1, tx: 0.1 }, 0.12], [0.48, HOOK, 0.1], [0.72, { ...FLOAT(c), ...WIND }, 0.08], [0.84, HOOK, 0.08], [1.04, FLOAT(c), 0.08], [1.16, KICK, 0.08], [1.36, { ...LEAP }, 0.16], [1.68, { ...SLAM, lh: 0.5, lk: 0.8 }, 0.07], [2.3, CROUCH, 0.18]]), turn: turned ? -1 : 1, beast: 'attack' };
    const xd = lerp(lerp(lerp(lerp(1.2, w.near * 0.5, ease(0.4, 0.6, c)), -1.15, pass(0.62, 0.78)), -w.near * 0.5, pass(0.8, 0.92)), 1.15, pass(0.94, 1.08)), xD = lerp(xd, 0.45, pass(1.1, 1.24)), smash = clamp((c - 1.74) / 0.24), down = smash * smash;
    const D = { x: lerp(xD, last, pass(1.26, 1.5)) + 0.3 * down, z: -0.2 * down, y: c < 1.74 ? sky * up - hop * up * 0.7 * (1 - pass(1.4, 1.7)) : (sky * up) * (1 - down) + arc(c, 1.98, 2.3, 0.5), P: track(c, [[0, CROUCH], [0.06, { ...FLOAT(c + 2), la: 2.9, le: 0.1, tx: 0.1 }, 0.12], [0.48, HOOK, 0.1], [0.62, OUCH(1), 0.05], [0.8, HOOK, 0.1], [0.93, OUCH(0), 0.05], [1.12, ARMOR, 0.1], [1.25, OUCH(1), 0.05], [1.74, FLUNG(c, 1.3), 0.06], [1.98, FLAT, 0.1]]), turn: turned ? -1 : 1, hurt: c > 1.24, flat: c > 1.98, beast: c > 1.98 ? 'fall over' : c > 1.74 ? 'hit' : 'attack' };
    return [A, D];
  },
  'ground slam'(c, w) {
    const u = clamp((c - 0.08) / 0.58), A = { x: lerp(-1.2, 0.35 - w.near * 0.6, ease(0.05, 0.62, c)), z: 0.1, y: w.sky * 1.15 * 4 * (u ** 0.8) * (1 - u ** 1.6) * 0.95, P: track(c, [[0, CROUCH], [0.1, LEAP, 0.14], [0.56, SLAM, 0.09], [1.35, GUARD, 0.3]]), beast: c < 0.56 ? 'jump' : 'stomp' };
    return [A, thrown(c, w, { x0: 1.1, x1: 1.5, a: 0.68, b: 1.42, h: 2.0, spin: 1, hurt: [] })];
  },
  'spin throw'(c, w) {
    const grab = out(0, 0.22, c), spin = ease(0.28, 1.08, c) ** 1.4 * PI * 4, A = { x: lerp(-1.25, 0, grab), z: 0, y: 0, yaw: c < 1.08 ? spin : 0, P: track(c, [[0, RUSH(c)], [0.2, { la: 1.55, ra: 1.55, le: 0.1, re: 0.1, tx: -0.2, nx: 0, lh: 0.3, rh: -0.3, lk: 0.35, rk: 0.35, ls: 0.15, rs: 0.15 }, 0.08], [1.08, { ...HOOK, la: 1.4, le: 0 }, 0.07], [1.6, GUARD, 0.25]]), beast: 'attack' };
    if (c < 1.08) { const r = w.near * 1.12, k = ease(0.24, 0.42, c); return [A, { x: C(spin) * r * lerp(1 / r, 1, grab), z: -S(spin) * r, y: 0.75 * w.up * k, yaw: spin, P: mix(GUARD, HELD(c), k), hurt: c > 0.2, beast: 'hit' }]; }
    return [A, thrown(c, w, { x0: w.near * 1.12, x1: 1.55, a: 1.08, b: 1.7, h: 1.1, y0: 0.75 * w.up, spin: 1, hurt: [] })];
  },
  'final form'(c, w) {
    const A = { x: w.pair ? -0.55 : 0, z: w.pair ? 0.2 : 0, y: 0.75 * w.up * ease(1.0, 1.7, c) + 0.05 * S(c * 3) * ease(1.5, 2, c), P: track(c, [[0, GATHER(c)], [0.25, { ...CROUCH, la: 0.4, lo: 0.5, ro: 0.5, le: 1.5, re: 1.5, sway: S(c * 60) * 0.02 }, 0.3], [0.88, ROAR(c), 0.09], [1.45, FLOAT(c), 0.4]]), turn: 0.18, beast: 'roar' }, back = ease(0.95, 1.15, c);
    return [A, { x: 0.8 + 0.15 * back, z: -1.3 - 0.7 * back, y: 0, P: mix(GUARD, { ...ARMOR, tx: -0.2 }, back), turn: 0.6, beast: 'scared', hurt: c > 0.95 }];
  },
  'face off'(c) { const b = (o) => S(c * 3.1 + o) * 0.03; return [{ x: -1.05 + 0.12 * ease(0, 2.2, c), z: 0.1, y: 0, P: { ...GUARD, tx: 0.16 + b(0), sway: b(1) }, beast: 'stand' }, { x: 1.05 - 0.12 * ease(0, 2.2, c), z: -0.1, y: 0, P: { ...GUARD, tx: 0.16 + b(2), sway: b(3) }, beast: 'stand' }]; },
};
/** The one who loses: stands guard, takes the small hits, flies, lands and stays down. */
function thrown(c, w, o) {
  const { x0, x1, a, b, h, hurt, y0 = 0 } = o; let n = -1; hurt.forEach((q, i) => { if (c >= q) n = i; }); const u = clamp((c - a) / (b - a)), P0 = o.calm || (n < 0 ? GUARD : mix(GUARD, OUCH(n), out(hurt[n], hurt[n] + 0.05, c) * (1 - 0.4 * ease(hurt[n] + 0.08, hurt[n] + 0.2, c))));
  if (c < a) return { x: x0, z: 0, y: 0, P: P0, hurt: n >= 0, beast: n >= 0 ? 'hit' : o.roar ? 'roar' : 'stand' };
  const slide = 0.35 * out(b, b + 0.35, c), P = c < b ? mix(P0, FLUNG(c, 0.35 + 1.1 * u), out(a, a + 0.07, c)) : mix(FLUNG(b, 1.45), FLAT, out(b, b + 0.1, c));
  return { x: lerp(x0, x1, u * w.far) + slide * w.far, z: -w.deep * (u + slide), y: y0 * (1 - u) + arc(c, a, b, h * w.fly), P, hurt: true, flat: c >= b, beast: c < b ? 'hit' : 'fall over' };
}

/** A shot as the picture draws it: whoever fights stands ready, and nothing else moves them about. */
const staged = new WeakMap();
export function stagedShot(sh) { if (!isFight(sh)) return sh; let q = staged.get(sh); const key = JSON.stringify(sh); if (q?.key === key) return q.shot; const f = sh.fight, on = [f.by, f.to]; q = { key, shot: { ...sh, cut: false, actors: (sh.actors || []).map((a) => { if (!on.includes(a.who)) return a; const { then, depth, lift, on: ride, ...rest } = a; return { ...rest, do: 'stand', face: 'camera', mood: a.mood || 'angry' }; }) } }; staged.set(sh, q); return q.shot; }
export const stagedEp = (ep) => (ep.shots.some(isFight) ? { ...ep, shots: ep.shots.map(stagedShot) } : ep);

/** Everything the picture needs to know about the fight in a shot, u seconds in. size: {who: [scale, width]}. */
export function fightNow(sh, u, dur, size, inside) {
  if (!isFight(sh)) return null; const f = sh.fight, F = FIGHTS[f.move], ids = (sh.actors || []).map((a) => a.who); if (!ids.includes(f.by) || (!F.solo && (!ids.includes(f.to) || f.to === f.by))) return null;
  const pair = ids.includes(f.to) && f.to !== f.by, clock = fightClock(f, dur), c = clock.at(u), [sa, wa] = size[f.by] || [1, 1], [sd, wd] = (pair && size[f.to]) || [sa, wa], me = sh.actors.find((a) => a.who === f.by), them = sh.actors.find((a) => a.who === f.to);
  const dir = /right/.test(me.spot || '') || (/left/.test(them?.spot || '') && !/left/.test(me.spot || '')) ? -1 : 1, light = clamp((sa / sd) * 1.1, 0.4, 1.15), mean = (sa + sd) / 2, w = { near: clamp(0.5 * (sa * wa + sd * wd) + 0.32 * mean, 0.7, 2.4), up: inside ? 0.6 : 1, sky: inside ? 0.7 : 2.1, fly: light * (inside ? 0.5 : 1), far: inside ? (f.move === 'beam clash' ? 0.3 : 0.55) : light, deep: inside ? 0.8 : 2.3, pair }, wide = Math.max(1, w.near / 1.15) * (inside && ['beam clash', 'face off'].includes(f.move) ? 0.78 : 1);
  const at = (cc) => MOVES[f.move](cc, w).map((q) => ({ ...q, x: q.x * dir * wide, z: q.z || 0 })), now = at(c), who = new Map([[f.by, now[0]]]); if (pair) who.set(f.to, now[1]);
  return { f, F, c, u, dir, w, pair, who, at, clock, inside, wide, ago: (h) => c - h, color: f.color || F.color, color2: f.color2 || F.color2 || '#ff5a4a',
    /** Which way somebody looks: at the other one, turned a little to the camera. */
    yaw(id) { const q = who.get(id), me = id === f.by, o = now[me ? 1 : 0]; if (q.yaw !== undefined && q.yaw !== 0) return (me ? dir * PI / 2 : -dir * PI / 2) + q.yaw * dir; const to = pair ? Math.atan2(o.x - q.x, (o.z - q.z) * 0.4 + 0.28) : 0; const side = (q.turn ?? 1); return side < 0 ? (me ? -dir : dir) * 1.25 : q.flat || q.hurt ? (me ? dir : -dir) * 1.2 : clamp(to, -1.3, 1.3) * side; } };
}

/** What it sounds like: [sound, seconds from the start of the shot, loudness, seconds it lasts]. */
export function fightSounds(f, dur) {
  const F = FIGHTS[f.move], T = fightClock(f, dur), L = F.sounds.map(([k, c, g, d]) => [k, T.when(c), g, d && T.when(c + d) - T.when(c)]);
  for (const h of F.hits) { const big = h === F.key; if (f.move === 'final form') { L.push(['bigblast', T.when(h), 0.2]); continue; } if (F.blocked) { L.push(['clang', T.when(h), big ? 0.24 : 0.15]); if (big) L.push(['shield', T.when(h), 0.12]); continue; } if (f.move === 'spin throw' && !big) { L.push(['thud', T.when(h), 0.16]); continue; } L.push([['beam clash', 'ground slam'].includes(f.move) ? 'bigblast' : big ? 'bigpunch' : 'smack', T.when(h), big ? 0.27 : 0.2]); if (big && slowOf(f)) L.push(['slowmo', T.when(h) + 0.1, 0.14]); }
  if (F.land) L.push(['crash', T.when(F.land), 0.2]); return L.filter((q) => q[1] < dur - 0.02);
}

/** What the writer is told. */
export const FIGHT_HELP = () => `FIGHT MOVES, for "fight" in a shot. The studio does the whole thing: both bodies, the impact, a split second of freeze on every hit, slow motion on the big one, the flying camera and the sounds. So leave "do" on "stand" for both, pick their moods and use no other "powers" in that shot.
${FIGHT_NAMES.map((n) => `- ${n}: ${FIGHTS[n].about}`).join('\n')}
- "by" does it and wins that exchange, "to" is on the receiving end (in "dodge" and "block", "to" is the one who looks good). Both are in "actors", one at "left" and one at "right", and either can be a creature from the cast.
- One move a shot, 2 to 4 seconds. Give it a short line, or none and "seconds": 2.4.
- USE FIGHTS ONLY WHEN THE STORY CALLS FOR ONE: a rival, a monster, a duel, a rescue, a contest. A story without that has no fight at all.
- A fight is a small story: "face off", a first exchange where the hero LOSES ("by" is the rival), a "face" shot of somebody watching, the hero notices something, then a "dodge" or "block", and one finish like "beam clash", "air battle" or "big hit". Three to six fight shots are plenty, and no move comes twice.
- Between two moves goes a short picture without a fight: a face, somebody getting up, the crowd gasping.
- "final form" comes once at most, right before the finish.
- The same person keeps the same "color" all the way through. "night", "sunset" or "storm" makes it glow. Open places like a street, a park, a hill or an arena leave room to fly. Use "music": "battle" from the first blow, and change it when the fight is over.
- Nobody is really hurt. People fly, land, see stars and get up again. The fight never settles the story by strength alone: the winning move uses the rule, or something shown earlier.`;
