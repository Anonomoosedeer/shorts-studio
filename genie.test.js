import test from 'node:test'; import assert from 'node:assert/strict';
import { genies, recipeOf, cleanCreature, ZOO } from './creatures.js';

test('somebody called the genie plays as a genie, not as an avatar', () => {
  const ep = genies({ cast: [{ name: 'The Genie', avatar: 'x' }, { name: 'Milo', avatar: 'y' }, { name: "Genie's mom", avatar: 'z' }] });
  assert.equal(ep.cast[0].kind, 'genie'); assert.equal(ep.cast[0].avatar, undefined); assert.equal(ep.cast[1].avatar, 'y'); assert.equal(ep.cast[2].avatar, 'z');
});
test('an avatar picked by hand is kept', () => { const c = { name: 'Genie', avatar: 'x', picked: 1 }; genies({ cast: [c] }); assert.equal(c.avatar, 'x'); assert.equal(c.kind, undefined); });
test('a genie made up by the writer gets the real body and keeps its colour', () => { const r = recipeOf('lamp genie', { 'lamp genie': { body: 'floating', color: '#2fc9b0' } }); assert.equal(r.body, 'genie'); assert.equal(r.color, '#2fc9b0'); });
test('other creatures are left alone', () => { const own = { blobby: { body: 'blob' } }; assert.equal(recipeOf('blobby', own), own.blobby); assert.equal(recipeOf('dog', own), ZOO.dog); assert.equal(recipeOf(undefined, own), undefined); });
test('the genie is a description the checker accepts', () => { const c = cleanCreature(ZOO.genie); assert.equal(c.body, 'genie'); assert.deepEqual(c.extras, ZOO.genie.extras); });
