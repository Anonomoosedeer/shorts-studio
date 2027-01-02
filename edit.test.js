import test from 'node:test'; import assert from 'node:assert/strict';
import { buildTimeline } from './timeline.js';
import { plan, passers } from './edit.js';
import { STARTERS } from './starters.js';

const town = STARTERS.filter((e) => e.show === 'town'), cutsOf = (ep) => plan(ep, buildTimeline(ep)).flatMap((c, i) => c.map((q) => ({ ...q, len: q.end - q.t, move: q.move || ep.shots[i].move || 'in' })));
const mid = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
test('the camera mostly moves in, the way the most watched stories do', () => {
  const all = town.flatMap(cutsOf), n = all.filter((q) => ['in', 'punch', 'shake', 'whip'].includes(q.move)).length / all.length; assert.ok(n > 0.65 && n < 0.92, n.toFixed(2));
});
test('pictures change quickly, slower when calm, and never so fast nobody can see them', () => {
  const all = town.flatMap(cutsOf).map((q) => q.len), calm = town.flatMap((e) => cutsOf({ ...e, energy: 'calm' })).map((q) => q.len); assert.ok(mid(all) < 1.7, mid(all).toFixed(2)); assert.ok(mid(calm) > mid(all)); assert.ok(Math.min(...all) > 0.4, Math.min(...all).toFixed(2));
});
test('some pictures lean slowly, never when calm', () => {
  const lean = (e) => cutsOf(e).filter((q) => q.lean).length; assert.ok(town.reduce((n, e) => n + lean(e), 0) > 20); assert.equal(lean({ ...town[0], energy: 'calm' }), 0);
});
test('people pass by in an ordinary street, and stay away when they would spoil the story', () => {
  const s = { place: 'street', actors: [{ who: 'a', mood: 'happy' }], lines: [{ who: 'a', text: 'I had a plan.' }] }, ep = { show: 'town', shots: [s] }, n = (o, e = {}) => passers({ ...ep, ...e }, { ...s, ...o }).length;
  assert.ok(n({}) > 0); assert.equal(n({}, { energy: 'calm' }), 0); assert.equal(n({ crowd: 3 }), 0); assert.equal(n({ powers: [{}] }), 0); assert.equal(n({ place: 'kitchen' }), 0); assert.equal(n({ time: 'night' }), 0); assert.equal(n({ effect: 'storm' }), 0); assert.equal(n({ actors: [{ who: 'a', mood: 'scream' }] }), 0);
  assert.equal(n({ lines: [{ who: 'a', text: 'Nobody was outside.' }] }), 0); assert.equal(n({}, { shots: [s, { lines: [{ text: 'Everybody had vanished.' }] }] }), 0);
  assert.equal(n({}, { shots: [{ lines: [{ text: 'In this town, the floor turns to lava.' }] }, s] }), 0, 'strangers would break the rule');
});
