import test from 'node:test'; import assert from 'node:assert/strict';
import { buildTimeline, captionChunks, CAPTIONS } from './timeline.js';
import { beats, links, push, keyWord, keysOf, energyOf, styleOf, GAP } from './punch.js';
import { whips } from './edit.js';
import { STARTERS } from './starters.js';
import { LOOKS } from './film-looks.js';
import { coverShot } from './cover.js';

const W = (s) => s.split(' ').map((w, i) => [w, i * 0.3, i * 0.3 + 0.28]), said = (s) => W(s)[keyWord(W(s))]?.[0];
const town = STARTERS.filter((e) => e.show === 'town');
test('the word that matters is the one a person would lean on', () => {
  assert.equal(said('the floor turns to lava every day'), 'lava'); assert.equal(said('I have one fan and she is SIX'), 'SIX'); assert.equal(said('and then he exploded on the way to it'), 'exploded');
  assert.equal(keyWord(W('and so it is the')), -1, 'a line of small words has none');
});
test('beats keep their distance, sit on a spoken word and never land in a fight or a power', () => {
  for (const e of town) for (const energy of ['calm', 'lively', 'wild']) { const ep = { ...e, energy }, tl = buildTimeline(ep), b = beats(ep, tl);
    b.forEach((q, i) => { const s = ep.shots[q.si]; assert.ok(!s.fight && !s.powers?.length); assert.ok(tl.lines.some((l) => l.words.includes(q.word))); assert.ok(q.t < tl.outro); if (i) assert.ok(q.t - b[i - 1].t >= GAP[energy] - 1e-6, `${e.id} ${energy}`); }); }
});
test('more energy means more beats, and every story gets some', () => {
  for (const e of town) { const n = (energy) => beats({ ...e, energy }, buildTimeline(e)).length; assert.ok(n('wild') >= n('lively') && n('lively') >= n('calm')); assert.ok(n('lively') > 0, e.id); }
});
test('a story has one twist at most, in its second half', () => { for (const e of town) { const tl = buildTimeline(e), t = beats(e, tl).filter((q) => q.kind === 'twist'); assert.ok(t.length < 2); if (t[0]) assert.ok(t[0].t > tl.outro * 0.45); } });
test('the camera rests before and after a beat, and is nearest just after it', () => {
  const b = [{ t: 2, k: 1, kind: 'hit' }]; assert.equal(push(b, 1.9).zoom, 1); assert.equal(push(b, 6).zoom, 1); assert.ok(push(b, 2.12).zoom > 1.1); for (let t = 0; t < 6; t += 0.01) assert.ok(push(b, t).zoom >= 1 && push(b, t).zoom < 1.35);
});
test('scene changes only fall on a new place or hour, never on a whip pan, and never twice the same', () => {
  let n = 0; for (const e of town) for (const energy of ['lively', 'wild']) { const ep = { ...e, energy }, tl = buildTimeline(ep), L = links(ep, tl), w = whips(ep, tl); let was; n += L.size; for (const [si, kind] of L) { const a = ep.shots[si - 1], b = ep.shots[si]; assert.ok(a.place !== b.place || (a.time || 'day') !== (b.time || 'day')); assert.ok(!w.has(si)); assert.notEqual(kind, was); was = kind; } }
  assert.ok(n > 20); assert.equal(links({ ...town[0], energy: 'calm' }, buildTimeline(town[0])).size, 0);
});
test('the same story always gets the same edit', () => { const e = town[0], tl = buildTimeline(e); assert.deepEqual([...links(e, tl)], [...links(structuredClone(e), buildTimeline(e))]); });
test('the drawn show has beats for its captions but no camera to move', () => { const e = STARTERS.find((q) => q.show === 'manual'), tl = buildTimeline(e); assert.equal(beats(e, tl).length, 0); assert.equal(links(e, tl).size, 0); assert.ok(keysOf(tl).size > 0); });
test('captions can mark a key word, because both hold the same word', () => { const tl = buildTimeline(town[0]), k = keysOf(tl); assert.ok(captionChunks(tl, 0).some((c) => k.has(c.words[0]))); });
test('a known look and energy are kept, and nonsense is dropped', () => {
  assert.deepEqual(styleOf({ look: 'comic', energy: 'wild' }), { look: 'comic', energy: 'wild' }); assert.deepEqual(styleOf({ look: 'x', energy: 9 }), {}); assert.deepEqual(styleOf(null), {}); assert.equal(energyOf({ energy: 9 }), 'lively');
});
test('every look and caption style has a name to show', () => { for (const l of LOOKS) assert.ok(typeof l.id === 'string' && l.name); for (const c of ['one word', 'pop', 'box', 'comic', 'neon', 'type', 'none']) assert.ok(CAPTIONS.includes(c)); });
test('the ready-made stories say their words on the picture', () => {
  for (const e of town.filter((e) => e.clean)) assert.ok(CAPTIONS.includes(e.captions) && e.captions !== 'none', e.id);
});
test('nobody in the crowd runs into the camera on the thumbnail', () => {
  const e = town.find((x) => x.shots.some((s) => s.crowdDo === 'run')), s = e.shots.find((x) => x.crowdDo === 'run'), c = coverShot({ ...e, id: 'x', cover: undefined, shots: [s] });
  assert.ok(c.crowd > 0); assert.equal(c.crowdDo, 'hands up'); assert.equal(s.crowdDo, 'run', 'the story itself still runs');
});
test('a video that plays again stops right after the last word, and keeps that choice', () => {
  const e = town[0], card = buildTimeline(e), loop = buildTimeline({ ...e, ending: 'loop' });
  assert.equal(loop.total, loop.outro); assert.equal(loop.outro, card.outro); assert.ok(card.total - card.outro > 2); assert.deepEqual(loop.asks, []); assert.ok(loop.lines.every((l) => l.line >= 0));
  assert.equal(styleOf({ ending: 'loop' }).ending, 'loop'); assert.equal(styleOf({ ending: 'x' }).ending, undefined);
});
