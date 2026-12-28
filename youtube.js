// Posting to YouTube straight from this page. It talks to Google only, only after a tap, and with a key that belongs to
// the person who set it up. The sign-in lasts an hour and is forgotten when the page closes.
const SCOPE = 'https://www.googleapis.com/auth/youtube.upload', KEY = 'studio:yt-client', PASS = 'studio:yt-pass', ASKED = 'studio:yt-state';
const read = (s, k) => { try { return s.getItem(k) || ''; } catch { return ''; } };
export const clientId = () => read(localStorage, KEY), home = () => location.origin + location.pathname.replace(/index\.html$/, '');
export function setClientId(v) { const t = v.trim(); if (t && !/^[\w-]+\.apps\.googleusercontent\.com$/.test(t)) throw new Error('That isn\'t a client ID. It ends in .apps.googleusercontent.com.'); if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY); sessionStorage.removeItem(PASS); }
const pass = () => { try { const p = JSON.parse(read(sessionStorage, PASS)); return p.until > Date.now() + 60000 ? p.token : ''; } catch { return ''; } };
export const signedIn = () => !!pass(), signOut = () => sessionStorage.removeItem(PASS);
/** Leaves for Google's own sign-in page, which comes straight back here. */
export function signIn() { const state = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem(ASKED, state); location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: clientId(), redirect_uri: home(), response_type: 'token', scope: SCOPE, state })); }
/** Called when the page opens. Null when nobody was signing in, otherwise what happened. */
export function cameBack() {
  const q = new URLSearchParams(location.hash.slice(1)); if (!q.has('state') || (!q.has('access_token') && !q.has('error'))) return null; history.replaceState(null, '', location.pathname + location.search);
  const want = read(localStorage, ASKED); localStorage.removeItem(ASKED); if (!want || q.get('state') !== want) return { ok: false, text: 'That sign-in didn\'t start on this page, so I ignored it. Press Sign in again.' };
  if (!q.get('access_token')) return { ok: false, text: q.get('error') === 'access_denied' ? 'You didn\'t allow the upload, so nothing was posted.' : 'Google said no: ' + q.get('error') };
  if (q.get('scope') && !q.get('scope').split(' ').includes(SCOPE)) return { ok: false, text: 'Google signed you in without the upload permission. Sign in again and tick the YouTube box.' };
  sessionStorage.setItem(PASS, JSON.stringify({ token: q.get('access_token'), until: Date.now() + (+q.get('expires_in') || 3600) * 1000 })); return { ok: true, text: 'Signed in. Press Upload to YouTube.' };
}
const plain = (t, n) => String(t || '').replace(/[<>]/g, '').slice(0, n);
const why = (status, body) => { let r = ''; try { const e = JSON.parse(body).error; r = e.errors?.[0]?.reason || e.message || ''; } catch { /* no reason given */ } if (status === 401) { signOut(); return 'Your sign-in ran out. Sign in again and press Upload.'; } return { youtubeSignupRequired: 'This Google account has no YouTube channel yet. Make one on youtube.com, then try again.', quotaExceeded: 'YouTube\'s daily limit for uploads from this app is reached. Try again tomorrow.', uploadLimitExceeded: 'YouTube says this channel has uploaded enough for today. Try again tomorrow.', accessNotConfigured: 'YouTube Data API v3 isn\'t switched on in your Google project. Do step 1 below again.', forbidden: 'YouTube refused this account. Pick the account that owns the channel.' }[r] || `YouTube didn't take it (${status}${r ? ', ' + r : ''}).`; };
function send(url, blob, from, signal, onProgress) {
  return new Promise((ok, no) => { const x = new XMLHttpRequest(), stop = () => x.abort(); x.open('PUT', url); x.setRequestHeader('Content-Type', 'video/mp4'); if (from === null) x.setRequestHeader('Content-Range', `bytes */${blob.size}`); else if (from) x.setRequestHeader('Content-Range', `bytes ${from}-${blob.size - 1}/${blob.size}`);
    x.upload.onprogress = (e) => from !== null && onProgress((from + e.loaded) / blob.size); x.onload = () => ok(x); x.onerror = () => ok(null); x.onabort = () => no(Object.assign(new Error('Stopped'), { stopped: true })); if (signal?.aborted) return x.onabort(); signal?.addEventListener('abort', stop, { once: true }); x.send(from === null ? null : from ? blob.slice(from) : blob); });
}
/** Uploads one video and gives back its id. A dropped connection carries on where it stopped. */
export async function upload({ blob, title, description, tags, privacy, kids, signal, onProgress }) {
  const token = pass(); if (!token) throw new Error('Sign in with Google first.'); let r; const words = []; for (const t of tags || []) if ([...words, t].join(',').length < 450) words.push(plain(t, 60));
  try { r = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', { method: 'POST', signal, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': String(blob.size) }, body: JSON.stringify({ snippet: { title: plain(title, 100) || 'My short', description: plain(description, 4900), tags: words, categoryId: '1' }, status: { privacyStatus: privacy, selfDeclaredMadeForKids: kids } }) }); }
  catch (e) { if (signal?.aborted) throw Object.assign(new Error('Stopped'), { stopped: true }); throw new Error('I couldn\'t reach YouTube. Check your internet and try again.'); }
  if (!r.ok) throw new Error(why(r.status, await r.text())); const to = r.headers.get('Location'); if (!to) throw new Error('YouTube didn\'t say where to send the video. Try again.');
  let from = 0; for (let tries = 0; ; ) {
    const x = await send(to, blob, from, signal, onProgress); if (x && (x.status === 200 || x.status === 201)) return JSON.parse(x.responseText).id; if (x && x.status !== 308 && x.status < 500) throw new Error(why(x.status, x.responseText));
    if (++tries > 6) throw new Error('The connection kept dropping, so the upload isn\'t finished. Try again on better internet.'); await new Promise((ok) => setTimeout(ok, Math.min(30, 2 ** tries) * 1000)); const s = await send(to, blob, null, signal, onProgress);
    if (s && (s.status === 200 || s.status === 201)) return JSON.parse(s.responseText).id; if (s?.status === 308) { const m = /-(\d+)$/.exec(s.getResponseHeader('Range') || ''); from = m ? +m[1] + 1 : 0; } else if (s && s.status < 500) throw new Error('YouTube let go of this upload. Press Upload to start it again.');
  }
}
