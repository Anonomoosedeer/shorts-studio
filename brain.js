// The AI behind the writer when the studio runs on its own page. The person's own key goes from this device straight to
// Google Gemini, and nowhere else. It answers to the same calls as the writer built into a Claude account.
const KEY = 'studio:ai-key', MODEL = 'studio:ai-model', LIST = 'studio:ai-models', SEARCH = 'studio:ai-search';
const read = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } }, write = (k, v) => { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); };
const GOOGLE = 'https://generativelanguage.googleapis.com/v1beta/';
const GEMINI = [{ id: 'gemini-helium', name: 'Helium, free' }, { id: 'gemini-4-hydrogen', name: 'Hydrogen, free' }, { id: 'gemini-3.8-flash', name: '3.8 Flash, free' }, { id: 'gemini-flash-latest', name: 'Flash, newest' }, { id: 'gemini-3.6-flash', name: '3.6 Flash, free' }, { id: 'gemini-3.5-flash-lite', name: '3.5 Flash-Lite, free, most per day' }, { id: 'gemini-3.1-flash-lite', name: '3.1 Flash-Lite, free, most per day' }, { id: 'gemini-4-carbon', name: 'Carbon, needs billing on' }, { id: 'gemini-4-neon', name: 'Neon, needs billing on' }];
const fail = (code, message, text) => Object.assign(new Error(message || code), { code, ...(code === 'cancelled' ? { name: 'AbortError' } : {}), ...(text ? { text } : {}) });
export const connected = () => !!read(KEY), canSearch = () => !!read(SEARCH);
// How hard it thinks. Not the very hardest setting: that can use up the whole answer on thinking and leave nothing written.
// A question that comes back empty or breaks off is asked again with less thinking.
const LEVELS = ['high', 'medium', 'low'], effort = (o, less) => LEVELS[Math.min(2, (o.modelTier === 'complex' || o.deep ? 0 : 1) + less)];
export const models = () => { const has = read(LIST).split(','), some = GEMINI.filter((m) => has.includes(m.id)); return some.length ? some : GEMINI; };
export const model = () => (models().find((m) => m.id === read(MODEL)) || models()[0]).id, setModel = (id) => write(MODEL, id);
export function forget() { away.clear(); for (const k of [KEY, MODEL, LIST, SEARCH]) write(k, ''); }

const toText = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => no(r.error); r.readAsDataURL(b); });

const google = (path, key, o = {}) => fetch(GOOGLE + path, { ...o, headers: { 'x-goog-api-key': key, ...(o.body ? { 'Content-Type': 'application/json' } : {}) } }).catch((e) => { throw e?.name === 'AbortError' ? fail('cancelled', 'Stopped') : fail('upstream_error', 'I couldn\'t reach Google.'); });
/** What went wrong at Google. "wait" is how long it asked to be left alone, in milliseconds. */
async function googleTrouble(r) {
  const e = (await r.json().catch(() => null))?.error, m = e?.message || '', d = Array.isArray(e?.details) ? e.details : [], daily = d.some((x) => x.violations?.some((v) => /PerDay/i.test(v.quotaId || ''))), s = parseFloat(d.find((x) => x.retryDelay)?.retryDelay);
  if (d.some((x) => x.reason === 'API_KEY_INVALID') || [401, 403].includes(r.status)) return fail('bad_key', m); if (r.status === 429) return Object.assign(fail('rate_limited', m), { why: daily ? 'day' : 'minute', wait: daily ? 0 : (s || 20) * 1000 + 1000 });
  return r.status >= 500 ? Object.assign(fail(r.status === 503 ? 'rate_limited' : 'upstream_error', m), { why: 'busy', wait: 8000 }) : fail('', 'Google said: ' + m);
}
const nap = (ms, signal) => new Promise((ok, no) => { const stop = () => { clearTimeout(t); no(fail('cancelled', 'Stopped')); }, t = setTimeout(() => { signal?.removeEventListener('abort', stop); ok(); }, ms); if (signal?.aborted) return stop(); signal?.addEventListener('abort', stop, { once: true }); });
// Four questions may be out at the same time and the rest stand in line. The free tier only takes a few a minute: once Google says so, it's two from then on.
let out = 0, most = 4; const queue = [], turn = async () => { if (out >= most) await new Promise((ok) => queue.push(ok)); else out++; }, next = () => { out--; while (out < most && queue.length) { out++; queue.shift()(); } };
// A model that is used up or overloaded is left alone for a while, and the next free one takes over. Never one that costs money.
// Each counts by itself. In December 2026 a free key got about 20 questions a day on each Flash model and 500 on each Flash-Lite, and one
// video takes a dozen or more. So the Lite ones come last: they write a little plainer, but they are what keeps a video from stopping half way.
const FREE = ['gemini-helium', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'], away = new Map(), here = (id) => !(away.get(id)?.until > Date.now());
const usable = () => [model(), ...models().map((m) => m.id).filter((id) => FREE.includes(id))], pickModel = () => usable().find(here);
/** Google counts a day from midnight to midnight in California. */
const newDay = () => { const [h, m, s] = new Date().toLocaleTimeString('en-GB', { timeZone: 'America/Los_Angeles' }).split(':').map(Number); return Date.now() + (86400 - (h % 24) * 3600 - m * 60 - s + 60) * 1000; };
const SAID = { day: 'Today\'s Gemini questions are used up', minute: 'Google only takes a few questions a minute', busy: 'Google\'s servers are overloaded, which has nothing to do with your key' };
/** No model is left. Says why, and when the first one is back. */
const noneLeft = () => { const { why, until } = usable().map((id) => away.get(id)).sort((a, b) => a.until - b.until)[0]; return Object.assign(fail('rate_limited', SAID[why]), { limit: { said: SAID[why], until } }); };
const QUIET = 100000, FIRST = (id) => (/lite/.test(id) ? 20000 : 45000); // a connection with nothing on it for this long is dead. An answer mostly starts within seconds, so one that never starts is given up sooner. The bigger models can stand in line for a while
/** Asks once. Gives back the text and why it ended. */
async function askOnce(id, level, prompt, { signal, onText, onState, images = [], webSearch }) {
  const mine = new AbortController(), stop = () => mine.abort(); let timer, quiet = false, begun = false, text = ''; const heard = (ms = QUIET) => { clearTimeout(timer); timer = setTimeout(() => { quiet = true; stop(); }, ms); };
  if (signal?.aborted) throw fail('cancelled', 'Stopped'); signal?.addEventListener('abort', stop, { once: true });
  // The thoughts are asked for only because they keep the connection busy: phones cut one that is silent for a minute.
  const body = JSON.stringify({ contents: [{ role: 'user', parts: [...images.map(({ type, data }) => ({ inlineData: { mimeType: type, data }, ...(type.startsWith('video/') ? { mediaProcessing: 'STATIC', videoMetadata: { fps: 3 } } : {}) })), { text: prompt }] }], generationConfig: { maxOutputTokens: 65536, thinkingConfig: { thinkingLevel: level, includeThoughts: true }, ...(webSearch ? {} : { responseMimeType: 'application/json' }) }, ...(webSearch ? { tools: [{ google_search: {} }] } : {}) });
  heard(FIRST(id) + body.length / 100); // nothing comes back while a video is still on its way up, so a slow connection gets a second for every 100 KB
  try {
    const r = await google(`models/${id}:streamGenerateContent?alt=sse`, read(KEY), { method: 'POST', body, signal: mine.signal }); begun = true; if (!r.ok) throw await googleTrouble(r); heard();
    let rest = '', why = '', blocked = false; const line = (l) => { if (!l.startsWith('data:')) return; let d; try { d = JSON.parse(l.slice(5)); } catch { return; } if (d.error) throw fail('upstream_error', d.error.message); if (d.promptFeedback?.blockReason) blocked = true; const c = d.candidates?.[0]; why = c?.finishReason || why; for (const p of c?.content?.parts || []) if (p.thought) onState?.('thinking'); else if (p.text) { text += p.text; onText?.({ text }); } };
    const bytes = r.body.getReader(), dec = new TextDecoder(); for (;;) { const { done, value } = await bytes.read(); heard(); rest += done ? dec.decode() : dec.decode(value, { stream: true }); const all = rest.split(/\r?\n/); rest = done ? '' : all.pop(); all.forEach(line); if (done) break; }
    if (blocked || /SAFETY|PROHIBITED|BLOCKLIST|RECITATION|SPII/.test(why)) throw fail('refused', 'Refused'); if (!why) throw fail('upstream_error', 'The answer broke off.'); return { text, why };
  } catch (e) {
    if (signal?.aborted) throw fail('cancelled', 'Stopped', text); if (quiet && !begun) throw Object.assign(fail('rate_limited', 'Google didn\'t answer.'), { why: 'busy', wait: 0, silent: true }); if (quiet) throw fail('upstream_error', 'Google went quiet.', text);
    if (typeof e?.code === 'string') throw Object.assign(e, text ? { text } : {}); throw fail('upstream_error', e?.message, text);
  } finally { clearTimeout(timer); signal?.removeEventListener('abort', stop); }
}
async function askGemini(prompt, o) {
  await turn(); let less = 0, waits = 0, busy = 0; try {
    for (;;) {
      const id = pickModel(); let e, got; if (!id) throw noneLeft();
      try { got = await askOnce(id, effort(o, less), prompt, o); } catch (x) { e = x; }
      if (got && (got.text.trim() && (got.why !== 'MAX_TOKENS' || o.partial) || less > 1)) return got.text;
      if (e) {
        if (e.wait === undefined && e.code !== 'upstream_error') throw e; // stopped, refused, a bad key: asking again changes nothing
        if (e.code === 'rate_limited') { if (e.why === 'minute') most = 2; // a short wait is worth it once, and after that another free model is quicker
          if (e.why === 'busy' && busy < 3) { o.onState?.('Google is busy, trying again'); if (e.silent) busy = 3; else await nap(2000 * 2 ** busy++, o.signal); continue; } // mostly over in seconds, and a weaker model writes worse
          if (e.why !== 'busy' && e.wait && e.wait < 90000 && waits++ < 1) { o.onState?.('waiting for Google'); await nap(e.wait, o.signal); continue; }
          away.set(id, { why: e.why, until: e.why === 'day' ? newDay() : Date.now() + 6e4 }); waits = busy = 0; continue;
        }
        if (less > 1 || (e.text && o.partial)) throw e; await nap(e.wait || 1500, o.signal);
      }
      less++; o.onText?.({ text: '' }); o.onState?.('trying again');
    }
  } finally { next(); }
}

const named = async (r) => ((await r.json()).models || []).map((m) => String(m.name).replace('models/', '')), known = (has) => GEMINI.map((m) => m.id).filter((id) => has.includes(id)).join(',');
/** Looks up again which models the key can use, so one that was put in long ago gets the newer ones too. Costs no question. */
async function relist() { const key = read(KEY), r = await google('models?pageSize=1000', key); if (!r.ok) return; const list = known(await named(r)); if (list && read(KEY) === key) write(LIST, list); }
/** Says why a new key wasn't taken. */
const notTaken = (e) => new Error(e.code === 'bad_key' ? 'Google didn\'t accept that key. Copy it again and paste all of it.' : e.code === 'upstream_error' ? 'I couldn\'t reach Google. Check your internet and try again.' : e.message);
/** Tries a key, and keeps it on this device when it works. Asking for the list of models costs nothing. */
export async function connect(typed) {
  const key = typed.trim(); if (key.length < 20 || /\s/.test(key)) throw new Error('That isn\'t a whole key. Copy it again and paste all of it.');
  const r = await google('models?pageSize=1000', key).catch((e) => { throw notTaken(e); }); if (!r.ok) throw notTaken(await googleTrouble(r)); const has = await named(r);
  // Google only lets keys with billing on search the web, and doesn't say so beforehand. One small question tells.
  const pick = GEMINI.find((m) => has.includes(m.id))?.id || GEMINI[0].id, search = await google(`models/${pick}:generateContent`, key, { method: 'POST', body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Search the web: what is the date today?' }] }], tools: [{ google_search: {} }], generationConfig: { thinkingConfig: { thinkingLevel: 'low' } } }) }).then((x) => x.ok, () => false);
  forget(); try { write(KEY, key); write(LIST, known(has)); write(SEARCH, search ? '1' : ''); } catch { throw new Error('This browser can\'t keep the key. Private windows can\'t save.'); }
}
/** The writer's own way of asking: a prompt goes in, data comes out. */
export const brain = {
  limits: async () => (relist().catch(() => {}), { images: { maxCount: 10 }, webSearch: canSearch(), modelTiers: ['complex'] }),
  async json(prompt, o = {}) {
    const images = await Promise.all((o.images || []).map(async (b) => ({ type: b.type || 'image/jpeg', data: await toText(b) }))), text = await askGemini(prompt, { ...o, images });
    try { const v = JSON.parse(text); if (v && typeof v === 'object') return v; } catch { /* the studio mends it */ } throw fail('invalid_json', 'Not data', text);
  },
};
