import test from 'node:test'; import assert from 'node:assert/strict';
import { casting, poseOf } from './moves.js';
import { STARTERS } from './starters.js';

const town = STARTERS.filter((e) => e.show === 'town');
test('everybody keeps their own body language through the whole story', () => {
  for (const e of town) { const ways = new Map(); casting(e).forEach((s, i) => s.people.forEach((p, j) => { const a = e.shots[i].actors[j], k = a.who, w = ways.get(k) || { seed: p.first.seed, walks: new Map(), stands: new Map() }; ways.set(k, w); assert.equal(p.first.seed, w.seed, 'the same pace and blinking');
    const id = (a.do || 'stand') + (a.mood || 'happy'); if (p.first.gait) { assert.equal(w.walks.get(id) ?? p.first.gait, p.first.gait, `${e.id} ${k} walks one way`); w.walks.set(id, p.first.gait); }
    if (p.first.idle) { const set = w.stands.get(id) || new Set(); set.add(p.first.idle); w.stands.set(id, set); assert.ok(set.size <= 3, `${e.id} ${k} has a few ways to stand`); } })); }
});
test('a cut in the same place does not change what somebody is doing', () => {
  const a = (more) => ({ who: 'kid', mood: 'happy', ...more }), shot = (x, place = 'street') => ({ place, time: 'day', actors: [x] });
  for (let n = 0; n < 12; n++) { const c = casting({ id: 'c' + n, cast: [], shots: [shot(a({ do: 'wave' })), shot(a({ do: 'wave' })), shot(a({ do: 'stand' })), shot(a({ do: 'stand', then: { do: 'wave' } })), shot(a({ do: 'wave' }))] }).map((s) => s.people[0]);
    assert.equal(c[1].first, c[0].first); assert.equal(c[3].first, c[2].first); assert.equal(c[4].first, c[3].then); }
});
test('people differ from each other, and every pose is made of real numbers', () => {
  const who = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], c = casting({ id: 'x', cast: [], shots: [{ place: 'park', actors: who.map((w) => ({ who: w, do: 'walk', mood: 'happy' })) }] })[0].people; assert.ok(new Set(c.map((p) => p.first.gait)).size > 1); assert.ok(new Set(c.map((p) => p.first.turn)).size > 1);
  for (const e of town.slice(0, 4)) for (const s of casting(e)) for (const p of s.people) for (const t of [0, 0.4, 1.3]) for (const v of Object.values(poseOf(p.first, t, t, t))) assert.ok(Number.isFinite(v));
});
