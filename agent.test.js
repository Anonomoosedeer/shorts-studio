import test from 'node:test'; import assert from 'node:assert/strict';
import { TALES } from './tales.js';
import { parse, pitches, write, swap, edit, retitle, revive, readIdea, cleanThing, KINDS, OPENINGS, ENDINGS, PALS, PLACES, TELLERS } from './agent.js';
const first = (c, n = 0) => pitches(c, n)[0], text = (s) => write(s).lines.map((l) => l.text).join('\n');
const every = function* () { for (const tale of Object.keys(TALES)) for (const problem of [0, 1]) for (const opening of Object.keys(OPENINGS)) for (const ending of Object.keys(ENDINGS)) yield { ...first({ tale, kind: TALES[tale].kind }), problem, opening, ending }; };
const words = (t) => t.split(/\s+/).length;

test('every story has all its parts, and three of every kind', () => {
  for (const k of Object.keys(KINDS)) assert.equal(Object.values(TALES).filter((t) => t.kind === k).length, 3, k);
  for (const k of Object.keys(TALES)) { const P = parse(k); for (const part of ['setup', 'climax', 'problem 0', 'problem 1', ...Object.keys(OPENINGS).map((o) => 'open ' + o), ...Object.keys(ENDINGS).map((e) => 'end ' + e)]) assert.ok(P[part]?.length, `${k}: ${part}`); assert.equal(Object.keys(P).length, 13, k); for (const p of TALES[k].place) assert.ok(PLACES[p], p); for (const p of TALES[k].pal) assert.ok(PALS[p], p); }
});
test('all 720 ways to tell them are whole, and the right size', () => {
  for (const s of every()) { const t = write(s), at = `${s.tale} ${s.problem} ${s.opening} ${s.ending}`, ids = t.cast.map((c) => c.id);
    for (const l of t.lines) { assert.ok(l.id); assert.doesNotMatch(l.text, /[{}[\]]|undefined|  |^[~+!]/, at + ': ' + l.text); assert.match(l.text, /[.!?"]$/, at + ': ' + l.text); assert.match(l.text, /^["\p{Lu}\d]/u, at); assert.ok(ids.includes(l.who), at + ' ' + l.who); for (const q of l.text.split(/(?<=[.!?])\s+/)) assert.ok(words(q) <= 31, `${at}: ${words(q)} words: ${q}`); }
    assert.ok(t.words >= 215 && t.words <= 460, `${at}: ${t.words} words`); assert.ok(t.lines.length > 17, at); const all = text(s); assert.ok(all.includes(s.thing), at + ' has no object'); assert.ok(all.includes(s.say), at + ' has no catchphrase'); assert.ok(all.includes(PLACES[s.place][0]), at + ' has no place'); assert.ok(t.lines.some((l) => l.who === 'pal'), at); }
});
test('longer, funnier and scarier each add lines, and take none away', () => {
  for (const tale of Object.keys(TALES)) for (const problem of [0, 1]) { const s = { ...first({ tale, kind: TALES[tale].kind }), problem }, was = write(s).lines.map((l) => l.id); for (const k of ['long', 'funny', 'scary']) { const now = write({ ...s, [k]: true }).lines.map((l) => l.id); if (k !== 'scary' || TALES[tale].kind !== 'heartfelt') assert.ok(now.length > was.length || k === 'scary', `${tale} ${problem} ${k}`); assert.ok(was.every((id) => now.includes(id))); } }
});
test('no stock phrases', () => { for (const k of Object.keys(TALES)) for (const l of Object.values(parse(k)).flat()) assert.doesNotMatch(l.text, /\b(turn(s|ed) out|little did|that'?s when I (realized|knew|learned)|suddenly|somehow|magical|everything changed|it was (all|just) a dream)\b|[—–]/i, k + ': ' + l.text); });
test('the same choices always give the same script, and other pages give others', () => {
  assert.equal(text(first({})), text(first({}))); const a = pitches({}), b = pitches({}, 1); assert.equal(a.length, 3); assert.equal(new Set(a.map((s) => TALES[s.tale].kind)).size, 3); assert.notDeepEqual(a.map((s) => s.tale), b.map((s) => s.tale));
  for (const kind of Object.keys(KINDS)) for (const s of pitches({ kind }, 2)) assert.equal(TALES[s.tale].kind, kind);
});
test('what somebody chose is in the story', () => {
  const s = first({ kind: 'spooky', teller: 'oldwoman', tellerName: 'agnes', pal: 'dog', palName: 'Noodle', place: 'moon', thing: 'The Banana!', say: 'snacks first', ending: 'funny', opening: 'question' }), t = write(s), all = text(s);
  assert.equal(t.cast[0].name, 'Agnes'); assert.equal(t.cast[0].voice, 'older woman'); assert.match(all, /my dog Noodle/i); assert.equal(all.match(/my dog Noodle/gi).length, 1); assert.ok(all.includes('Snacks first.')); assert.ok(all.includes('the moon')); assert.ok(all.includes('banana')); assert.ok(t.lines.at(-1).id.startsWith('end funny')); assert.ok(t.lines[0].id.startsWith('open question'));
});
test('odd objects still make good sentences', () => {
  assert.equal(cleanThing('a red clock'), 'red clock'); assert.equal(cleanThing('THE MOON'), 'moon'); assert.equal(cleanThing('{thing}'), 'thing'); assert.equal(cleanThing('  '), ''); assert.ok(cleanThing('x'.repeat(200)).length <= 30);
  assert.ok(text(first({ tale: 'mayor', kind: 'funny', thing: 'egg' })).includes('an egg')); assert.ok(text(first({ tale: 'mayor', kind: 'funny', thing: 'unicorn' })).includes('a unicorn')); assert.ok(first({ thing: '   ' }).thing);
});
test('words to avoid stay out, and nothing left is an empty list', () => {
  for (let n = 0; n < 6; n++) for (const s of pitches({ avoid: 'dragons, no storm and ghost' }, n)) { assert.doesNotMatch(text({ ...s, long: true, funny: true, scary: true }), /\b(dragon|storm|ghost)s?\b/i); const e = swap(s, 'ending'); if (e) assert.doesNotMatch(text(e), /\b(dragon|storm|ghost)s?\b/i); }
  assert.deepEqual(pitches({ avoid: 'the, and' }), []);
});
test('one part can be swapped, and the rest stays', () => {
  const s = first({}), n = swap(s, 'ending'), ids = (x, p) => write(x).lines.filter((l) => l.id.startsWith(p)).map((l) => l.text); assert.notEqual(n.ending, s.ending); for (const p of ['setup', 'climax', 'problem', 'open']) assert.deepEqual(ids(n, p), ids(s, p)); let x = s; const seen = new Set(); for (let i = 0; i < 5; i++) { seen.add(x.ending); x = swap(x, 'ending'); } assert.equal(seen.size, 5); assert.equal(swap(s, 'problem').problem, 1 - s.problem);
});
test('an edited line stays through swaps, can be cut, split and brought back', () => {
  const s = first({}), id = write(s).lines.find((l) => l.id.startsWith('setup')).id, was = write(s).lines.find((l) => l.id === id).text; let e = edit(s, id, 'A goose did it.'); assert.ok(text(swap(e, 'ending')).includes('A goose did it.')); assert.deepEqual(s.edits, {});
  e = edit(s, id, 'One.\n\nTwo.'); assert.deepEqual(write(e).lines.filter((l) => l.id === id).map((l) => l.text), ['One.', 'Two.']); e = edit(s, id, '  '); assert.ok(write(e).lines.find((l) => l.id === id).cut); assert.deepEqual(edit(e, id, was).edits, {});
});
test('an idea in plain words is used where it can be, and it says so', () => {
  const a = readIdea('a spooky story about my sister Mia at the library with a clock', ['clock', 'book']); assert.deepEqual(a.choices, { kind: 'spooky', pal: 'sister', palName: 'Mia', place: 'library', thing: 'clock' }); assert.equal(a.used.length, 4);
  assert.equal(readIdea('something with a dragon').choices.tale, 'dragon'); assert.deepEqual(readIdea('quantum taxes'), { choices: {}, used: [] }); assert.deepEqual(readIdea(''), { choices: {}, used: [] });
});
test('a kept story comes back, and a broken one starts fresh', () => {
  const s = edit(first({ long: true }), 'setup:0', 'Hi there.'); assert.deepEqual(revive(JSON.parse(JSON.stringify(s))), s); const own = retitle(s, ' My title '); assert.equal(write(own).title, 'My title'); assert.deepEqual(revive(own), own); assert.deepEqual(retitle(own, ''), s); for (const x of [null, 3, {}, { ...s, tale: 'gone' }, { ...s, ending: 'toString' }, { ...s, problem: 7 }]) assert.equal(revive(x), null);
});
test('every storyteller and every other character works in every story', () => { for (const tale of Object.keys(TALES)) for (const pal of Object.keys(PALS)) for (const teller of Object.keys(TELLERS)) { const t = write(first({ tale, kind: TALES[tale].kind, pal, teller })); assert.ok(t.cast.every((c) => c.name && c.voice)); assert.equal(new Set(t.cast.map((c) => c.id)).size, t.cast.length); } });
