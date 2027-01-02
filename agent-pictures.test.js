import test from 'node:test'; import assert from 'node:assert/strict';
import { TALES } from './tales.js'; import { parse, pitches, write, ROLES, SPOTS, TIMES } from './agent.js';
// The words the studio can draw need a page to load, so they get a small stand-in for it. The voices keep a clock running, which may not hold this test open.
globalThis.document ||= { fonts: { load: async () => {} }, createElement: () => ({ getContext: () => ({}) }) }; const clock = setInterval; globalThis.setInterval = (...a) => clock(...a).unref();
const M = await import('./maker.js'), { WORDS } = await import('./town.js'), first = (c) => pitches(c)[0];

test('every picture hint is something the studio has', async () => {
  for (const p of SPOTS) assert.ok(WORDS.place.includes(p), p); for (const t of TIMES) assert.ok(WORDS.time.includes(t)); const bad = new Set();
  for (const k of Object.keys(TALES)) for (const l of Object.values(parse(k)).flat()) for (const h of l.hints) if (!(h === 'pal' || h === 'there' || SPOTS.has(h) || TIMES.includes(h) || h in ROLES || M.hintOf(h))) bad.add(h);
  assert.deepEqual([...bad], []);
});
test('a script becomes shots, with every line said and everybody in place', async () => {
  for (const tale of Object.keys(TALES)) { const t = write({ ...first({ tale, kind: TALES[tale].kind }), long: true }), e = M.stage(t.lines, t); assert.deepEqual(e.shots.map((q) => q.lines[0].text), t.lines.map((l) => l.text)); e.shots.forEach((q, i) => { assert.equal(q.place, t.lines[i].place); assert.ok(q.actors.length && q.actors.every((a) => e.cast.some((c) => c.id === a.who)), tale + i); }); }
  const plain = M.stage([{ who: '', text: 'I ran to the kitchen.' }, { who: '', text: 'My dog was there.' }, { who: '', text: 'It was night.' }], {}); assert.equal(plain.shots[0].place, 'kitchen');
});
