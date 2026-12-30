import test from 'node:test'; import assert from 'node:assert/strict';
import { mergeStories } from './shelf.js';
const s = (id, updated, more = {}) => ({ id, updated, ...more }), stories = (...l) => new Map(l.map((e) => [e.id, e])), text = JSON.stringify;

test('a story saved in another tab is added, and the ones only here stay', () => {
  const eps = stories(s('mine', 5)); assert.deepEqual(mergeStories(eps, null, text([s('theirs', 6)])), ['theirs']); assert.deepEqual([...eps.keys()], ['mine', 'theirs']);
});
test('the newest version of a story wins, and a changed example counts as changed', () => {
  const eps = stories(s('a', 5, { title: 'here' }), s('b', 5), s('c', 9, { starter: true }));
  assert.deepEqual(mergeStories(eps, null, text([s('a', 4), s('b', 6, { title: 'there' }), s('c', 1)])), ['b', 'c']); assert.equal(eps.get('a').title, 'here'); assert.equal(eps.get('b').title, 'there'); assert.equal(eps.get('c').starter, undefined);
});
test('a story deleted in another tab goes, unless it is open or was changed here since', () => {
  const eps = stories(s('gone', 5), s('open', 5), s('newer', 8)); mergeStories(eps, text([s('gone', 5), s('open', 5), s('newer', 5)]), '[]', 'open'); assert.deepEqual([...eps.keys()], ['open', 'newer']);
});
test('cleared or broken storage never takes a story away', () => {
  for (const now of [null, '', '{', '{}']) { const eps = stories(s('a', 5)); assert.deepEqual(mergeStories(eps, text([s('a', 5)]), now), []); assert.equal(eps.size, 1); }
});
