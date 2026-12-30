// Remembers recorded lines in this browser, so an episode opened again tomorrow doesn't have to be recorded again.
// Sound is kept at 16 bits: about 3 MB for a one-minute episode. The oldest lines make room when it fills up.
const NAME = 'studio-voices', STORE = 'takes', LIMIT = 160e6; let opening = null;
const open = () => (opening ||= new Promise((ok) => { try { const q = indexedDB.open(NAME, 1); q.onupgradeneeded = () => q.result.createObjectStore(STORE); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch { ok(null); } }));
const run = async (mode, fn) => { const db = await open(); if (!db) return null; return new Promise((ok) => { try { const t = db.transaction(STORE, mode), r = fn(t.objectStore(STORE)); t.oncomplete = () => ok(r?.result ?? null); t.onerror = t.onabort = () => ok(null); } catch { ok(null); } }); };
export async function recall(keys) { // Map of the lines that are still here
  const out = new Map(); await Promise.all(keys.map(async (k) => { const v = await run('readonly', (s) => s.get(k)); if (!v?.pcm?.length || !v.words) return; const pcm = new Float32Array(v.pcm.length); for (let i = 0; i < pcm.length; i++) pcm[i] = v.pcm[i] / 32767; out.set(k, { pcm, rate: v.rate, words: v.words }); })); return out;
}
export async function keep(k, take) { const pcm = new Int16Array(take.pcm.length); for (let i = 0; i < pcm.length; i++) pcm[i] = Math.max(-1, Math.min(1, take.pcm[i])) * 32767; await run('readwrite', (s) => s.put({ pcm, rate: take.rate, words: take.words, at: Date.now() }, k)); }
export async function tidy() { // drop the oldest once it is too big
  const all = []; await run('readonly', (s) => { const q = s.openCursor(); q.onsuccess = () => { const c = q.result; if (c) { all.push([c.key, c.value.at, c.value.pcm.byteLength]); c.continue(); } }; return null; }); let size = all.reduce((a, b) => a + b[2], 0); if (size <= LIMIT) return; all.sort((a, b) => a[1] - b[1]); const gone = []; for (const [k, , n] of all) { if (size < LIMIT * 0.8) break; gone.push(k); size -= n; } await run('readwrite', (s) => { gone.forEach((k) => s.delete(k)); return null; });
}

/** Another tab saved its stories: takes over what is new or gone there, so neither tab wipes the other's work. Gives back the ids that changed. */
export function mergeStories(eps, before, now, openId) {
  const read = (t) => { try { const l = JSON.parse(t); return Array.isArray(l) ? l : null; } catch { return null; } }, list = read(now), changed = []; if (!list) return changed; const there = new Set(list.map((e) => e.id));
  for (const e of list) { const old = eps.get(e.id); if (!old || old.starter || (e.updated || 0) > (old.updated || 0)) { eps.set(e.id, e); changed.push(e.id); } }
  for (const e of read(before) || []) { const old = eps.get(e.id); if (old && !old.starter && !there.has(e.id) && e.id !== openId && (old.updated || 0) <= (e.updated || 0)) { eps.delete(e.id); changed.push(e.id); } }
  return changed;
}

// Finished videos, kept on this device until they are changed or deleted, so leaving the page doesn't lose them.
// About 65 MB a minute, so the oldest ones make room for new ones.
const FILMS = 'studio-films', ROOM = 1.4e9; let films = null;
const openFilms = () => (films ||= new Promise((ok) => { try { const q = indexedDB.open(FILMS, 1); q.onupgradeneeded = () => q.result.createObjectStore('films'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch { ok(null); } }));
const filmRun = async (mode, fn) => { const db = await openFilms(); if (!db) return null; return new Promise((ok) => { try { const t = db.transaction('films', mode), r = fn(t.objectStore('films')); t.oncomplete = () => ok({ value: r?.result }); t.onerror = t.onabort = () => ok(null); } catch { ok(null); } }); };
// A film is kept in pieces of 8 MB beside a small note about it: Safari doesn't always store whole files, and pieces need little memory.
const PIECE = 8e6, pieces = (id) => IDBKeyRange.bound(id + '|', id + '|\uffff');
/** Every kept video as [id, when, bytes]. */
export async function filmList() { const r = await filmRun('readonly', (s) => s.getAllKeys()), out = []; for (const k of r?.value || []) if (!String(k).includes('|')) { const v = (await filmRun('readonly', (s) => s.get(k)))?.value; if (v?.count) out.push([k, v.at, v.size]); } return out; }
const putFilm = async (id, blob, sig) => {
  await dropFilm(id); const count = Math.ceil(blob.size / PIECE);
  for (let i = 0; i < count; i++) { const data = await blob.slice(i * PIECE, (i + 1) * PIECE).arrayBuffer(); if (!(await filmRun('readwrite', (s) => s.put(data, `${id}|${String(i).padStart(4, '0')}`)))) { await dropFilm(id); return false; } }
  return !!(await filmRun('readwrite', (s) => s.put({ count, size: blob.size, sig, at: Date.now() }, id))); // the note goes last, so half a film never counts
};
/** True when it is really kept. "sig" says which version of the story it shows. */
export async function keepFilm(id, blob, sig) {
  const others = async () => (await filmList()).filter((f) => f[0] !== id).sort((a, b) => a[1] - b[1]); let all = await others(), size = all.reduce((n, f) => n + f[2], 0) + blob.size;
  while (all.length && size > ROOM) { size -= all[0][2]; await dropFilm(all.shift()[0]); }
  try { for (;;) { if (await putFilm(id, blob, sig)) return true; if (!all.length) return false; await dropFilm(all.shift()[0]); } } catch { return false; } // no room: the oldest one goes
}
export async function getFilm(id) { const v = (await filmRun('readonly', (s) => s.get(id)))?.value; if (!v?.count) return null; const parts = (await filmRun('readonly', (s) => s.getAll(pieces(id))))?.value || []; return parts.length === v.count ? { blob: new Blob(parts, { type: 'video/mp4' }), sig: v.sig } : null; }
export const dropFilm = (id) => filmRun('readwrite', (s) => { s.delete(id); return s.delete(pieces(id)); });
