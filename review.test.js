import test from 'node:test'; import assert from 'node:assert/strict';
const every = globalThis.setInterval; globalThis.setInterval = (...a) => every(...a).unref(); // the voices keep a watch that would hold the test open
globalThis.document ??= { fonts: { load: async () => [] } }; // the drawing part of the studio asks for its letters as soon as it is loaded
const { readEyes, repaired, moments, panels, repeats, tally, eyesPrompt, repairPrompt, reviewPrompt, readReview, decide, MARKS } = await import('./review.js');
const ep = { show: 'town', cast: [{ id: 'kid', name: 'Dash' }, { id: 'mayor', name: 'Mayor' }], shots: ['In this town, the tallest person is in charge.', 'My grandma cooks for everyone.', 'The mayor is seven feet tall.'].map((text, i) => ({ place: 'street', camera: 'mid', actors: [{ who: i === 2 ? 'mayor' : 'kid', spot: 'center', do: 'stand', mood: 'happy' }], props: [], lines: [{ who: 'kid', text }] })) };
const marks = (n) => Object.fromEntries(Object.keys(MARKS).map((k) => [k, n]));

test('every shot has its own panel, with only its own pictures in it', () => {
  const list = [{ t: 0.5, shot: 0 }, { t: 1, shot: 0 }, { t: 2, shot: 1 }, { t: 3, shot: 2 }, { t: 3.5, shot: 2 }];
  assert.deepEqual(panels(list).map((p) => [p.shot, p.at.length]), [[0, 2], [1, 1], [2, 2]]);
});
test('no shot takes the room of another one', () => {
  const tl = { outro: 9, shots: [{ start: 0, dur: 6 }, { start: 6, dur: 1.5 }, { start: 7.5, dur: 1.5 }] }, got = moments(tl, [0, 1.5, 3, 4.5, 6, 7.5], 99, [], 2);
  for (const s of [0, 1, 2]) { const n = got.filter((m) => m.shot === s).length; assert.ok(n >= 1 && n <= 2, `shot ${s} has ${n}`); }
});
test('a mistake goes to the shot whose words were read, not to the number of the picture', () => {
  const r = readEyes({ shots: [{ shot: 1, says: 'The mayor is seven feet', see: 'a tall man', wrong: [{ what: 'He floats' }] }, { shot: 2, says: 'My grandma cooks', see: 'an old lady', wrong: [] }] }, [1, 2, 3], ep);
  assert.equal(r.seen.get(3), 'a tall man'); assert.equal(r.seen.has(1), false); assert.deepEqual(r.problems[0].shots, [3]); assert.equal(r.seen.get(2), 'an old lady');
});
test('an answer with one entry for every picture still counts all its mistakes', () => {
  const r = readEyes({ shots: [{ shot: 1, see: 'wide', wrong: [{ what: 'a' }] }, { shot: 1, see: 'close', wrong: [{ what: 'b' }] }] }, [1], ep);
  assert.equal(r.problems.length, 2); assert.match(r.seen.get(1), /wide.*close/);
});
test('a repair counts in whatever shape it comes', () => {
  for (const shots of [[{ shot: 2, set: { camera: 'wide' } }], [{ shot: 2, camera: 'wide' }], { 2: { camera: 'wide' } }, [{ shot: 'shot 2', change: { camera: 'wide' } }]]) assert.equal(repaired(ep, { shots }).shots[1].camera, 'wide', JSON.stringify(shots));
});
test('a repair never changes the words', () => assert.deepEqual(repaired(ep, { shots: [{ shot: 2, camera: 'wide', lines: [{ who: 'kid', text: 'Nope.' }] }] }).shots[1].lines, ep.shots[1].lines));
test('the same mistake is counted once', () => {
  const had = [{ shots: [2], kind: 'objects', what: 'The receipt is not in his hand.' }];
  assert.ok(repeats({ shots: [2], kind: 'objects', what: 'Dash is not holding the receipt in his hand.' }, had)); assert.ok(!repeats({ shots: [3], kind: 'objects', what: 'The receipt is not in his hand.' }, had)); assert.ok(!repeats({ shots: [2], kind: 'background', what: 'The sky is black at noon.' }, had));
});
test('a bad video stays a bad video: nothing lifts a low mark or hides an open mistake', () => {
  const rec = (m, problems) => decide({ marks: marks(m), problems, why: '', heard: { faults: [] }, stage: [] });
  assert.equal(rec(3, []).score, 3); assert.equal(rec(3, []).status, 'flagged'); assert.equal(rec(8, []).status, 'passed');
  assert.ok(rec(9, [{ level: 'critical', state: 'open' }]).score < 6); assert.ok(rec(9, [{ level: 'major', state: 'open' }]).score < 7); assert.equal(tally({ marks: marks(8), problems: [{ level: 'major', state: 'fixed' }] }), 8);
});
test('whoever looks is asked for the words over each shot', () => assert.match(eyesPrompt({ ep, frames: [1, 2], shots: [1, 3] }), /"shot": 1, "says"[\s\S]*"shot": 3, "says"/));
test('the one who repairs gets only the shots that need it, and hears when a repair failed before', () => {
  const t = repairPrompt({ ep, shots: [3], problems: [{ level: 'major', shots: [3], what: 'He is alone.', should: 'Somebody small beside him.', tries: 1 }, { level: 'major', shots: [1], what: 'Not this one.', should: '' }], seen: new Map([[3, 'a man']]) });
  assert.match(t, /SHOT 3\. The line/); assert.match(t, /He is alone/); assert.match(t, /Do it in another way/); assert.doesNotMatch(t, /Not this one/); assert.match(t, /"shot": 3, "plan"/);
});
test('one wrong bracket does not cost a whole review', async () => {
  const { readAnswer } = await import('./answer.js'), tail = `"problems": [], "scores": ${JSON.stringify(marks(8))}, "summary": "Good."}`;
  for (const t of [`{"expect": [{"place": "a", "lacks": ["b"}], ${tail}`, `{"expect": [{"place": "a", "lacks": ["b" } } ], ${tail}`]) assert.equal(readReview(readAnswer(t)?.value, 3)?.marks.story, 8, t);
});
test('somebody in an avatar is not compared with the looks from before the avatar', () => {
  const e = { ...ep, cast: [{ id: 'mom', name: 'Mom', voice: 'woman', hair: 'bun', hairColor: '#a02a2a', outfit: 'apron', avatar: 'rbxnova' }, ep.cast[0]] }, t = reviewPrompt({ ep: e, tl: { shots: e.shots.map((_, i) => ({ start: i, dur: 1 })) }, frames: [], heard: { lufs: -14, over: 9, faults: [] }, odd: [], slip: [], apart: true });
  assert.doesNotMatch(t, /a02a2a|apron/); assert.match(t, /"name":"Mom"/);
});
