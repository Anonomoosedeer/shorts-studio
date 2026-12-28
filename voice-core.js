// The voice engine. voice-worker.js runs it in the background; voices.js runs it on the page if that isn't possible.
// Speaks a line with a voice model that runs on this device. Nothing is sent anywhere.
// The voices themselves are in voice-real.js.
import { phonemize } from './lib/phonemizer.js';

const RATE = 24000;

let pageGet = null; // asks the page for a file, when the background isn't allowed to load it itself
async function get(url) {
  try { const r = await fetch(url); if (r.ok) return r; if (!pageGet) throw new Error('The voice file could not be downloaded (' + r.status + ').'); } catch (e) { if (!pageGet) throw e; }
  const b = await pageGet(url); return new Response(b);
}
async function bytesOf(url, onBytes) {
  let cache = null;
  try { cache = await caches.open('studio-voices-1'); const hit = await cache.match(url); if (hit) { const b = await hit.arrayBuffer(); onBytes(b.byteLength); return new Uint8Array(b); } } catch { cache = null; }
  const res = await get(url);
  const chunks = []; let size = 0;
  if (res.body?.getReader) {
    const r = res.body.getReader();
    for (;;) { const { done, value } = await r.read(); if (done) break; chunks.push(value); size += value.length; onBytes(value.length); }
  } else { const b = new Uint8Array(await res.arrayBuffer()); chunks.push(b); size = b.length; onBytes(size); }
  const out = new Uint8Array(size); let o = 0; for (const c of chunks) { out.set(c, o); o += c.length; }
  if (cache) { try { await cache.put(url, new Response(out.slice(0))); } catch { /* no room to keep it: it downloads again next time */ } }
  return out;
}

let real = null; // the voices, once they are asked for
async function load(progress) { real ||= await import('./voice-real.js'); return real.load({ get, bytesOf }, progress); }

// ---- words to say ----
const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
function int(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + int(n % 100) : '');
  for (const [v, w] of [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']]) if (n >= v) return int(Math.floor(n / v)) + ' ' + w + (n % v ? ' ' + int(n % v) : '');
}
const year = (n) => (n % 1000 < 10 ? int(n) : int(Math.floor(n / 100)) + (n % 100 === 0 ? ' hundred' : n % 100 < 10 ? ' oh ' + int(n % 100) : ' ' + int(n % 100)));
const plural = (s) => (/y$/.test(s) ? s.slice(0, -1) + 'ies' : /x$/.test(s) ? s + 'es' : s + 's');
const ORD = { one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth' };
const ordinal = (n) => int(n).replace(/(\w+)$/, (w) => ORD[w] || (/y$/.test(w) ? w.slice(0, -1) + 'ieth' : w + 'th'));
const UNITS = [['lbs?', 'pound', 'pounds'], ['oz', 'ounce', 'ounces'], ['ft', 'foot', 'feet'], ['kg', 'kilo', 'kilos'], ['km', 'kilometer', 'kilometers'], ['mm', 'millimeter', 'millimeters'], ['cm', 'centimeter', 'centimeters'], ['mph', 'mile an hour', 'miles an hour'], ['x', 'time', 'times']];
const ALONE = Object.fromEntries(UNITS.filter((u) => !/^x$/.test(u[0])).flatMap(([k, , many]) => (k === 'lbs?' ? ['lb', 'lbs'] : [k]).map((q) => [q, many])));
/** How each written word of a line is spoken. Most words stand alone; "$5 million" and "10 lb" need their neighbour. */
export function sayWords(words) {
  return words.map((w, i) => {
    const before = words[i - 1] || '', after = words[i + 1] || '', big = /^(hundred|thousand|million|billion)\b/i, bare = w.replace(/[.,!?;:…]+$/, ''), end = w.slice(bare.length);
    if (/^[$£€]\d/.test(w) && big.test(after)) return sayWord(w.slice(1));
    if (big.test(w) && /^[$£€]\d/.test(before)) return bare + { $: ' dollars', '£': ' pounds', '€': ' euros' }[before[0]] + end;
    if (ALONE[bare] && /\d$/.test(before)) return (/^1$/.test(before) ? UNITS.find((u) => u[2] === ALONE[bare])[1] : ALONE[bare]) + (after ? end.replace(/^\./, '') : end);
    if (/^[ap]\.m\.$/i.test(w) && after && !/^[A-Z]/.test(after)) return w[0] + ' m';
    if (/^No\.$/.test(w) && !/^\d/.test(after)) return 'no.';
    return sayWord(w);
  });
}
export function sayWord(word) {
  let w = word.replace(/[‘’]/g, "'").replace(/[“”"«»()[\]*_]/g, '');
  w = w.replace(/^WW(II|2)(?=\W|$)/, 'World War Two').replace(/^WW(I|1)(?=\W|$)/, 'World War One').replace(/^No\.(?=$)/, 'number').replace(/#(?=\d)/, 'number ').replace(/^24\/7/, 'twenty four seven');
  w = w.replace(/(\d)[-–—](?=[$£€]?\d)/g, '$1 to '); // 20-30, 1939–1945
  w = w.replace(/\b(\d{1,2}):(\d\d)/g, (_, h, m) => int(+h) + (+m ? (+m < 10 ? ' oh ' : ' ') + int(+m) : +h === 12 ? '' : " o'clock")); // 9:30, 7:05, 7:00
  w = w.replace(/\b([1-9])\/([2-9])\b/g, (_, a, b) => (a === '1' ? (b === '2' ? '' : 'one ') : int(+a) + ' ') + (b === '2' ? 'half' : b === '4' ? 'quarter' : ordinal(+b)) + (a === '1' ? '' : 's'));
  w = w.replace(/(\d+)'(\d{1,2})"?/g, '$1 foot $2').replace(/^[-−](?=\d)/, 'minus ');
  for (const [k, one, many] of UNITS) w = w.replace(new RegExp('^([\\d.,]+)' + k + '(?=\\W|$)', 'i'), (_, n) => n + ' ' + (+n.replace(/,/g, '') === 1 ? one : many));
  w = w.replace(/^£(\d[\d,]*)/, '$1 pounds').replace(/^€(\d[\d,]*)/, '$1 euros').replace(/°/g, ' degrees');
  w = w.replace(/^([A-Z]{1,4})-?(\d+)/, (_, a, n) => [...a].join(' ') + ' ' + n); // MI9, B17
  w = w.replace(/^\$(\d[\d,]*)(?:\.(\d\d))?/, (_, a, c) => { const n = +a.replace(/,/g, ''); return int(n) + (n === 1 ? ' dollar' : ' dollars') + (+c ? ' and ' + int(+c) + ' cents' : ''); });
  w = w.replace(/(\d),(?=\d{3})/g, '$1');
  w = w.replace(/\b(1[1-9]\d\d|20\d\d)(s?)\b/g, (_, n, s) => (s ? plural(year(+n)) : year(+n)));
  w = w.replace(/\b(\d+)(?:st|nd|rd|th)\b/g, (_, n) => ordinal(+n));
  w = w.replace(/(\d+)\.(\d+)/g, (_, a, b) => int(+a) + ' point ' + [...b].map((d) => ONES[+d]).join(' '));
  w = w.replace(/(\d+)s\b/g, (_, n) => plural(int(+n)));
  w = w.replace(/(\w)-(?=\w)/g, '$1 ').replace(/\d{1,12}/g, (n) => ' ' + int(+n) + ' ').replace(/%/g, ' percent').replace(/&/g, ' and ').replace(/\+/g, ' plus ');
  return w.replace(/(\w)-(?=\w)/g, '$1 ').replace(/\s+/g, ' ').replace(/ ([;:,.!?—…])/g, '$1').trim();
}
const PUNCT = /[;:,.!?—…]+$/;
const fix = (p) => p.replace(/ʲ/g, 'j').replace(/r/g, 'ɹ').replace(/x/g, 'k').replace(/ɬ/g, 'l').replace(/(?<=nˈaɪn)ti(?!ː)/g, 'di').trim();
const ipa = async (s) => fix((await phonemize(s, 'en-us')).join(' '));

// The sounds of a line, with the range of sounds that each written word covers.
export async function sounds(text) {
  const words = text.trim().split(/\s+/).filter(Boolean), out = [], runs = [];
  let run = [];
  const spoken = sayWords(words);
  for (const [i, w] of words.entries()) {
    const said = spoken[i], end = (said.match(PUNCT) || [''])[0];
    run.push({ w, body: said.replace(PUNCT, '') });
    if (end) { runs.push([run, end.includes('…') ? '…' : end[end.length - 1]]); run = []; }
  }
  if (run.length) runs.push([run, '']);
  let str = '';
  for (const [list, mark] of runs) {
    const body = list.map((x) => x.body).filter(Boolean).join(' ');
    if (str) str += ' ';
    if (!body) { str += mark; for (const x of list) out.push([x.w, str.length, str.length]); continue; }
    const whole = await ipa(body), at = str.length, pieces = whole.split(' ');
    // The reader joins some small words ("of the"), so match by count, or else by length.
    const counts = list.map((x) => (x.body ? x.body.split(/\s+/).length : 0)), total = counts.reduce((a, b) => a + b, 0);
    const spans = [];
    if (pieces.length === total) {
      let p = 0, c = at; for (const n of counts) { const a = c; for (let i = 0; i < n; i++) c += pieces[p++].length + 1; spans.push([a, Math.max(a, c - 1)]); }
    } else {
      const lens = []; for (const x of list) lens.push(x.body ? (await ipa(x.body)).length + 1 : 0);
      const sum = lens.reduce((a, b) => a + b, 0) || 1; let c = 0; for (const l of lens) { const a = at + Math.round((c / sum) * whole.length); c += l; spans.push([a, at + Math.round((c / sum) * whole.length)]); }
    }
    list.forEach((x, i) => out.push([x.w, ...spans[i]]));
    str += whole + mark;
  }
  return { str, words: out };
}

// Plays samples a to b at another speed. Each new sample is a windowed blend of its neighbours, so nothing folds back as hiss.
export function respeed(wave, a, b, pitch) {
  if (pitch === 1) return wave.slice(a, b);
  const n = Math.floor((b - a) / pitch), out = new Float32Array(n), cut = Math.min(1, 1 / pitch) * 0.96, R = 16 / cut, FINE = 64, half = Math.ceil(R), tab = new Float32Array((half + 1) * FINE + 2);
  for (let i = 0; i < tab.length; i++) { const d = i / FINE, z = Math.PI * d * cut; tab[i] = d < R ? cut * (z ? Math.sin(z) / z : 1) * (0.5 + 0.5 * Math.cos((Math.PI * d) / R)) : 0; }
  for (let i = 0; i < n; i++) { const x = a + i * pitch, j = Math.floor(x); let s = 0; for (let k = Math.max(0, j - half + 1), e = Math.min(wave.length - 1, j + half); k <= e; k++) { const t = Math.abs(x - k) * FINE, q = t | 0; s += wave[k] * (tab[q] + (tab[q + 1] - tab[q]) * (t - q)); } out[i] = s; }
  return out;
}

// The fast "in this town" delivery: silences inside a line are cut down to a breath, a longer one after a sentence than after a comma, so the phrases can be heard.
function tighten(pcm, words, keep) {
  const h = 120, n = Math.floor(pcm.length / h), most = (i) => { const t = (i * h) / RATE, w = words.findLast((q) => q[1] < t - 0.02), m = /[.!?…]$/.test(w?.[0] || '') ? 2.3 : /[,;:]$/.test(w?.[0] || '') ? 1.35 : 0.8; return Math.round((keep * m * RATE) / h); }, ok = new Uint8Array(n).fill(1); let run = 0; const lvl = new Float32Array(n); let top = 0; for (let i = 0; i < n; i++) { let s = 0; for (let k = i * h; k < (i + 1) * h; k++) s += pcm[k] * pcm[k]; lvl[i] = Math.sqrt(s / h); top = Math.max(top, lvl[i]); }
  for (let i = 0; i <= n; i++) { if (i < n && lvl[i] < top * 0.022) { run++; continue; } const max = run ? most(i - (run >> 1)) : 0; if (run > max && i < n && i > run) { const cut = run - max, a = i - run + Math.floor(max / 2); ok.fill(0, a, a + cut); } run = 0; }
  const at = new Float64Array(n + 1), out = new Float32Array(pcm.length); let o = 0; for (let i = 0; i < n; i++) { at[i] = o / RATE; if (!ok[i]) continue; out.set(pcm.subarray(i * h, (i + 1) * h), o); if (i && !ok[i - 1]) for (let k = 0; k < 60; k++) { out[o + k] *= k / 60; if (o > k) out[o - 1 - k] *= k / 60; } o += h; } at[n] = o / RATE;
  const m = (t) => { const x = Math.min(n - 0.001, (t * RATE) / h), i = Math.max(0, Math.floor(x)); return Math.min(o / RATE, at[i] + (ok[i] ? ((x - i) * h) / RATE : 0)); }; return { pcm: out.slice(0, o), rate: RATE, words: words.map(([w, a, b]) => [w, m(a), m(b)]) };
}

let queue = Promise.resolve();
export function handle(data, post, viaPage) {
  if (viaPage) pageGet = viaPage;
  queue = queue.then(async () => {
    try {
      await load((p) => post({ id: data.id, progress: p }));
      if (data.warm) { post({ id: data.id, done: {} }); return; }
      post({ id: data.id, progress: 1 });
      const r = await real.speak(data, { sounds, sayWords, respeed, tighten }); post({ id: data.id, done: r }, (r.parts || [r]).map((x) => x.pcm.buffer));
    } catch (e) { post({ id: data.id, error: String(e?.message || e) }); }
  });
}
