// Run with: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const box = new Map([['studio:ai-key', 'k'], ['studio:ai-models', 'gemini-3.8-flash,gemini-3.5-flash-lite']]);
globalThis.localStorage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v), removeItem: (k) => box.delete(k) };
const { brain } = await import('./brain.js');
const good = () => new Response('data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: '{"ok":1}' }] }, finishReason: 'STOP' }] }) + '\n\n');
const bad = (status, error) => new Response(JSON.stringify({ error }), { status });
test('a moment of trouble at Google is waited out on the same model', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); const asked = []; let n = 0;
  globalThis.fetch = async (u) => { asked.push(String(u).match(/models\/([^:]+)/)[1]); return n++ < 2 ? bad(503, { message: 'busy' }) : good(); };
  const got = brain.json('x'); for (let i = 0; i < 12; i++) { await new Promise((r) => setImmediate(r)); t.mock.timers.tick(2000); }
  assert.deepEqual(await got, { ok: 1 }); assert.deepEqual(asked, Array(3).fill('gemini-3.8-flash'));
});
test('four questions go out at once, and two after Google asks for less', async () => {
  let out = 0, top = 0, limit = false;
  globalThis.fetch = async (u) => { if (limit) { limit = false; return bad(429, { message: 'slow down', details: [{ retryDelay: '0.001s' }] }); } top = Math.max(top, ++out); await new Promise((r) => setTimeout(r, 5)); out--; return good(); };
  await Promise.all(Array.from({ length: 9 }, () => brain.json('x'))); assert.equal(top, 4);
  limit = true; await brain.json('x'); top = 0; await Promise.all(Array.from({ length: 9 }, () => brain.json('x'))); assert.equal(top, 2);
});
test('a question Google never answers is asked once more, and then the next model gets it', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); const asked = [];
  globalThis.fetch = (u, { signal }) => { const m = String(u).match(/models\/([^:]+)/)[1]; asked.push(m); return m === 'gemini-3.8-flash' ? new Promise((ok, no) => signal.addEventListener('abort', () => no(Object.assign(new Error(), { name: 'AbortError' })))) : Promise.resolve(good()); };
  const got = brain.json('x'); for (let i = 0; i < 10; i++) { await new Promise((r) => setImmediate(r)); t.mock.timers.tick(15000); }
  assert.deepEqual(await got, { ok: 1 }); assert.deepEqual(asked, ['gemini-3.8-flash', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']);
});
test('the plans are read by the names the question asks for, so two stories get written', () => {
  const src = readFileSync('writer.js', 'utf8'), shape = src.match(/const spineShape = .*/)[0], reads = src.match(/export const pickSpines = .*/)[0];
  const fields = [...reads.matchAll(/x\?\.(\w+)/g)].map((m) => m[1]); assert.ok(fields.length); for (const f of fields) assert.match(shape, new RegExp(`"${f}":`));
  const pick = new Function('arr', reads.replace('export const pickSpines =', 'return'))((v) => (Array.isArray(v) ? v : [])), s = [0, 1, 2].map((n) => ({ rule: 'r' + n, turn: 't' }));
  assert.deepEqual(pick({ stories: s, best: 2, second: 0 }), [s[2], s[0]]);
});
test('a repair never says a line the story already has', () => {
  const src = readFileSync('writer.js', 'utf8'), code = src.slice(src.indexOf('export function patched')).split('\n}\n')[0].replace('export ', 'return ') + '\n}'; // writer.js itself needs a browser
  const patched = new Function('arr', 'str', code)((v) => (Array.isArray(v) ? v : []), (v, n) => String(v ?? '').trim().slice(0, n)), story = { cast: [{ id: 'kid' }], script: ['One.', 'Two.', 'Three.'].map((text) => ({ who: 'kid', text })) };
  const r = patched(story, { changes: [{ line: 1, lines: [{ who: 'kid', text: 'One, but better.' }, { who: 'kid', text: 'Three.' }] }] });
  assert.deepEqual(r.story.script.map((l) => l.text), ['One, but better.', 'Two.', 'Three.']);
});
