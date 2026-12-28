// The voice engine. voice-worker.js runs it in the background; voices.js runs it on the page if that isn't possible.
// Speaks a line with a voice model that runs on this device. Nothing is sent anywhere.
// The storyteller voices have their own engine, voice-real.js. The two older models have the same inputs and outputs: "best" is Kokoro 82M, "light" is Kitten TTS Nano (both Apache-2.0).
import * as ort from './lib/ort.wasm.min.mjs';
import { phonemize } from './lib/phonemizer.js';

ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL('./lib/', import.meta.url).href;

const MODELS = {
  best: { parts: 4, bytes: 92361055, name: 'voices/best-' },
  light: { parts: 1, bytes: 24369971, name: 'voices/light-' },
};
const RATE = 24000;
const STYLES = { best: ['af_heart', 'af_nova', 'af_nicole', 'am_puck', 'am_michael', 'am_fenrir', 'bm_george', 'bf_emma', 'am_adam', 'am_eric', 'af_sarah', 'am_liam'], light: ['expr-voice-2-m', 'expr-voice-2-f', 'expr-voice-3-m', 'expr-voice-3-f', 'expr-voice-4-m', 'expr-voice-4-f', 'expr-voice-5-m', 'expr-voice-5-f'] }; // the order inside each -styles.bin file
let session = null, loaded = '', tokens = null;
const styles = new Map();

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

let real = null; // the storyteller engine, once it is asked for
async function load(which, progress) {
  if (which === 'real') { if (session) { await session.release().catch(() => {}); session = null; loaded = ''; } real ||= await import('./voice-real.js'); return real.load({ get, bytesOf }, progress); }
  real?.free();
  if (loaded === which && session) return;
  if (session) { await session.release().catch(() => {}); session = null; loaded = ''; }
  const m = MODELS[which], all = new Uint8Array(m.bytes); let at = 0, got = 0;
  for (let i = 0; i < m.parts; i++) {
    const b = await bytesOf(new URL(m.name + i + '.bin', import.meta.url).href, (n) => { got += n; progress(Math.min(1, got / m.bytes)); });
    all.set(b, at); at += b.length;
  }
  if (at !== m.bytes) throw new Error('The voice file did not arrive whole. Try again.');
  tokens ||= await (await get(new URL('voices/tokens.json', import.meta.url).href)).json();
  if (!ort.env.wasm.wasmBinary) ort.env.wasm.wasmBinary = await (await get(new URL('lib/ort-wasm-simd-threaded.wasm', import.meta.url).href)).arrayBuffer();
  session = await ort.InferenceSession.create(all, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  
  loaded = which;
}

const LIGHT_IDS = (() => {
  const s = '$' + ';:,.!?¡¿—…"«»"" ' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz' + "ɑɐɒæɓʙβɔɕçɗɖðʤəɘɚɛɜɝɞɟʄɡɠɢʛɦɧħɥʜɨɪʝɭɬɫɮʟɱɯɰŋɳɲɴøɵɸθœɶʘɹɺɾɻʀʁɽʂʃʈʧʉʊʋⱱʌɣɤʍχʎʏʑʐʒʔʡʕʢǀǁǂǃˈˌːˑʼʴʰʱʲʷˠˤ˞↓↑→↗↘'̩'ᵻ";
  const o = {}; [...s].forEach((c, i) => { o[c] = i; }); return o;
})();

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

// A line on its own is always read the same way: up, along, down. So the storyteller speaks a whole passage in one go ("parts": its lines), and the sound is cut back into lines afterwards.
async function speak({ text, parts, voice, speed, pitch, model, tight }) {
  if (parts) text = parts.join(' '); const { str, words } = await sounds(text), light = model === 'light', table = light ? LIGHT_IDS : tokens;
  const ids = [0], place = new Int32Array(str.length + 1); let k = 0;
  for (const ch of str) { for (let i = 0; i < ch.length; i++) place[k++] = ids.length; const id = table[ch]; if (id !== undefined) ids.push(id); }
  place[k] = ids.length; if (light) ids.push(10); ids.push(0);
  if (ids.length > 505) throw new Error('This line is too long to say in one go. Split it in two.');
  const book = light ? 'light' : 'best', names = STYLES[book];
  if (!styles.has(book)) { const r = await get(new URL('voices/' + (light ? 'light-styles' : 'best-styles-3') + '.bin', import.meta.url).href); styles.set(book, new Float32Array(await r.arrayBuffer())); }
  const all = styles.get(book), size = all.length / names.length, row = Math.min(light ? text.length : Math.max(ids.length - 2, 0), size / 256 - 1), mix = voice.split('+'), style = new Float32Array(256);
  // "a+b" is a voice half way between two others.
  for (const v of mix) { const at = names.indexOf(v) * size + row * 256; for (let i = 0; i < 256; i++) style[i] += all[at + i] / mix.length; }
  const out = await session.run({
    input_ids: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
    style: new ort.Tensor('float32', style, [1, 256]),
    speed: new ort.Tensor('float32', Float32Array.of((light ? 0.85 : 1) * speed / pitch), [1]),
  });
  const wave = out.waveform.data, dur = Array.from((out.durations || out.duration).data, Number), sum = dur.reduce((a, b) => a + b, 0), unit = wave.length / sum;
  const edge = [0]; for (const d of dur) edge.push(edge[edge.length - 1] + d * unit);
  // Cuts out one stretch, trims the silence at both ends, then raises or lowers the voice by playing it at another speed.
  const piece = (from, to, own, rest) => {
    let a = from, b = to - 1; const quiet = 0.012; while (a < b && Math.abs(wave[a]) < quiet) a++; while (b > a && Math.abs(wave[b]) < quiet) b--;
    a = Math.max(from, a - 480); b = Math.min(to, b + rest);
    const pcm = respeed(wave, a, b, pitch), n = pcm.length, fade = Math.min(240, n >> 2); for (let i = 0; i < fade; i++) { pcm[i] *= i / fade; pcm[n - 1 - i] *= i / fade; }
    const t = (s) => Math.min(n / RATE, Math.max(0, (s - a) / pitch / RATE)), timed = own.map(([w, x, y]) => [w, t(edge[place[x]]), t(edge[place[y]])]);
    return tight ? tighten(pcm, timed, tight) : { pcm, rate: RATE, words: timed };
  };
  let made; if (!parts) made = piece(0, wave.length, words, 1200); else {
    const cuts = [0], groups = []; let at = 0; for (const p of parts) { const n = p.trim().split(/\s+/).filter(Boolean).length; groups.push(words.slice(at, at + n)); at += n; }
    for (let g = 1; g < groups.length; g++) { // the quietest moment between the last word of one line and the first word of the next
      const x = Math.max(cuts[g - 1] + 1, Math.floor(edge[place[groups[g - 1].at(-1)[2]]] - 1200)), y = Math.min(wave.length - 1, Math.ceil(edge[place[groups[g][0][1]]] + 1200)); let best = x, low = Infinity;
      for (let i = x; i + 240 <= y; i += 60) { let s = 0; for (let k = i; k < i + 240; k++) s += wave[k] * wave[k]; if (s < low) { low = s; best = i + 120; } } cuts.push(best); }
    cuts.push(wave.length); made = { parts: groups.map((g, i) => piece(cuts[i], cuts[i + 1], g, 2600)) }; // a line keeps a little of the natural pause after it
  }
  Object.values(out).forEach((o) => o.dispose?.()); return made;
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
      await load(data.model, (p) => post({ id: data.id, progress: p }));
      if (data.warm) { post({ id: data.id, done: {} }); return; }
      post({ id: data.id, progress: 1 });
      const r = data.model === 'real' ? await real.speak(data, { sounds, sayWords, respeed, tighten }) : await speak(data); post({ id: data.id, done: r }, (r.parts || [r]).map((x) => x.pcm.buffer));
    } catch (e) { post({ id: data.id, error: String(e?.message || e) }); }
  });
}
