// Run with: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTimeline, captionChunks, drawCaption } from './timeline.js';
import { POWERS, timing } from './power-list.js';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const ep = { show: 'town', cast: [{ id: 'kid', voice: 'man' }], shots: [{ lines: [{ who: 'kid', text: 'I froze, and a bus stopped.' }] }] };
test('one word at a time shows every spoken word once, exactly while it is said', () => {
  const tl = buildTimeline(ep), said = tl.lines.flatMap((l) => l.words), c = captionChunks(tl, 0);
  assert.deepEqual(c.map((q) => q.words.map((w) => w[0]).join(' ')), said.map((w) => w[0]));
  c.forEach((q, i) => { assert.ok(Math.abs(q.a - said[i][1]) <= 0.05, 'starts on its word'); assert.ok(q.b > said[i][1], 'stays while it is said'); if (c[i + 1]) assert.ok(q.b <= c[i + 1].a + 1e-9, 'never two at once'); });
});
test('a single word lands where it is asked to, not in the corner', () => {
  const calls = [], g = new Proxy({ measureText: () => ({ width: 90 }) }, { get: (o, k) => o[k] ?? ((...a) => calls.push([k, ...a])), set: () => true }), c = captionChunks(buildTimeline(ep), 0);
  drawCaption(g, c, c[1].words[0][1] + 0.05, { x: 510, y: 1245, size: 168, font: 'x', on: '#fff', stroke: '#000', upper: true, one: true });
  assert.deepEqual(calls.find((q) => q[0] === 'translate'), ['translate', 510, 1245]); assert.equal(calls.filter((q) => q[0] === 'save').length, calls.filter((q) => q[0] === 'restore').length); assert.equal(calls.find((q) => q[0] === 'fillText')[1], 'FROZE');
});
test('phrases still hold a few words', () => assert.ok(captionChunks(buildTimeline(ep), 11).some((q) => q.words.length > 1)));
test('every power has all it needs, and lands inside its shot', () => {
  for (const [n, P] of Object.entries(POWERS)) { assert.equal(P.length, 7, n); assert.match(P[1], /^#[0-9a-f]{6}$/, n); const w = timing({ power: n }, 1.7); assert.ok(w.start < 1.7 && w.hit < 1.7, n); }
});
test('people are only ever avatars: the old built-in figures stay deleted', () => {
  const src = Object.fromEntries(readdirSync('.').filter((f) => f.endsWith('.js') && !f.endsWith('.test.js')).map((f) => [f, readFileSync(f, 'utf8')]));
  assert.ok(!src['rig.js']); for (const [f, s] of Object.entries(src)) assert.doesNotMatch(s, /rig\.js|Standard character/, f);
  assert.match(src['town.js'], /beastly \? beast\(.*: avatarPerson\(/);
});
test('everything kept for offline use is really there', () => {
  const list = JSON.parse(readFileSync('sw.js', 'utf8').match(/FILES = (\[[^\]]*\])/)[1]); for (const f of list) assert.ok(existsSync(f), f);
});
test('the page asks for every module at once, instead of finding them one after the other', () => {
  const need = new Set(), walk = (f) => { if (need.has(f)) return; need.add(f); for (const [, p] of readFileSync(f, 'utf8').matchAll(/^(?:import|export)\s[^;]*?from\s*'\.\/([^']+)'/gm)) walk((f.startsWith('lib/') ? 'lib/' : '') + p); }; walk('app.js');
  assert.deepEqual([...readFileSync('index.html', 'utf8').matchAll(/rel="modulepreload" href="([^"]+)"/g)].map((m) => m[1]).sort(), [...need].sort());
});
