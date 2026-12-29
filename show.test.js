import test from 'node:test'; import assert from 'node:assert/strict';
import { showIt, putOf, unshown, boardOf, inHand, dropAt, smashAt } from './show.js'; import { STARTERS } from './starters.js';
const CAST = [{ id: 'milo', name: 'Milo' }, { id: 'dad', name: 'Dad' }, { id: 'mom', name: 'Mom' }, { id: 'pickle', name: 'Pickle', kind: 'dog' }];
const story = (...shots) => ({ show: 'town', cast: CAST, shots: shots.map((s) => ({ place: 'bedroom', camera: 'mid', actors: [{ who: 'milo', spot: 'center', do: 'stand', mood: 'happy' }], props: [], ...s, lines: s.say ? [{ who: 'milo', text: s.say }] : [] })) });
const prop = (s, thing) => (s.props || []).find((p) => p.thing === thing);

test('a wished-for mustache grows on the face, and stays there', () => {
  const e = showIt(story({ say: 'My dad wished for a mustache. Poof.', actors: [{ who: 'dad', do: 'hold up' }], props: [{ thing: 'photo', by: 'dad' }] }, { say: 'He looked great.', actors: [{ who: 'dad', do: 'stand' }] }));
  assert.deepEqual(e.shots[0].actors[0].then.wear, ['mustache']); assert.ok(!prop(e.shots[0], 'photo')); assert.deepEqual(e.shots[1].actors[0].wear, ['mustache']);
});
test('what breaks is seen breaking, and then lies in pieces under the bed', () => {
  const e = showIt(story({ say: 'It was a quiet week.' }, { say: "I broke Grandma's teapot and hid the pieces under my bed.", props: [{ thing: 'pot', at: 'right', by: 'milo' }], actors: [{ who: 'milo', do: 'hide' }] }));
  assert.equal(e.shots.length, 3); assert.equal(prop(e.shots[1], 'teapot').act, 'break'); assert.equal(e.shots[1].lines.length, 0); const p = prop(e.shots[2], 'teapot'); assert.equal(p.act, 'broken'); assert.equal(p.put, 'under bed'); assert.equal(e.shots[2].actors[0].do, 'kneel');
});
test('a wish, a fear or a no is not something that happened', () => {
  for (const say of ["I didn't break the teapot.", "Don't drop the vase.", 'I almost broke the lamp.', 'Nobody has a mustache here.', "I'm the one who broke Mom's lamp!"]) { const e = showIt(story({ say })); assert.equal(e.shots.length, 1, say); assert.ok(!(e.shots[0].props || []).some((p) => p.act === 'break'), say); assert.ok(!e.shots[0].actors.some((a) => a.wear || a.then?.wear), say); }
});
test('a note on the fridge is on the fridge', () => { const e = showIt(story({ place: 'kitchen', say: "Then I saw Mom's note on the fridge.", props: [{ thing: 'paper', at: 'right', text: 'For later' }] })); assert.equal(prop(e.shots[0], 'paper').put, 'on fridge'); });
test('checked once, a story stays as it is, and the one that went in is never touched', () => { const a = story({ say: 'My dad got a beard.', actors: [{ who: 'dad' }] }), was = JSON.stringify(a), b = showIt(a); assert.equal(JSON.stringify(a), was); assert.equal(showIt(b), b); assert.deepEqual(showIt({ ...b, shown: undefined }).shots, b.shots); });
test('no line is lost or moved in any starter story', () => { for (const s of STARTERS.filter((x) => x.show === 'town')) { const say = (e) => e.shots.flatMap((q) => q.lines || []).map((l) => l.text).join('|'), e = showIt(s); assert.equal(say(e), say(s)); for (const q of e.shots) { assert.ok((q.props || []).length <= 5); assert.ok((q.actors || []).length <= 4); } } });
test('only real places to put things are read', () => { assert.deepEqual(putOf('under bed'), ['under', 'bed']); assert.equal(putOf('over there'), null); assert.equal(putOf(undefined), null); });
test('it hits the floor inside even a very short shot', () => { for (const d of [0.9, 1.5, 4]) { assert.ok(dropAt(d) < smashAt(d)); assert.ok(smashAt(d) < d); } });
test('a line that names something missing is reported', () => assert.deepEqual(unshown(story({ say: 'Look at that teapot.' }))[0].words, ['teapot']));
test('what is wished for only arrives when the line says so', () => { const e = showIt(story({ say: 'Milo wished for a tiger cub. Poof.', actors: [{ who: 'milo', do: 'sleep' }], props: [{ thing: 'tiger', by: 'milo' }] })), p = prop(e.shots[0], 'tiger'); assert.equal(p.act, 'appear'); assert.equal(p.put, 'on bed'); assert.ok(!p.by); });

test('the blackboard is about the lesson in the story', () => { assert.equal(boardOf(story({ place: 'classroom', say: 'On Thursday, I had a math test.' }, { place: 'classroom', say: 'Nobody spoke.' })), 'math'); assert.equal(boardOf(story({ place: 'classroom', say: 'Our teacher has secret hands.' })), ''); });
test('a sheet of paper is held, and only flies when the words say so', () => {
  const e = showIt(story({ place: 'kitchen', say: 'Then I found an old receipt.', actors: [{ who: 'milo', do: 'peek' }], props: [{ thing: 'receipt', at: 'right', act: 'float', size: 'big' }] })); assert.equal(prop(e.shots[0], 'receipt').by, 'milo'); assert.equal(prop(e.shots[0], 'receipt').act, undefined); assert.equal(e.shots[0].actors[0].do, 'hold up');
  const f = showIt(story({ say: 'The letter flew away.', props: [{ thing: 'letter', at: 'right', act: 'float' }] })); assert.equal(prop(f.shots[0], 'letter').act, 'float'); const g = { cast: CAST, show: 'town' }; assert.equal(inHand({ actors: [], props: [{ thing: 'paper', at: 'right' }] }, g).props[0].by, undefined);
});
