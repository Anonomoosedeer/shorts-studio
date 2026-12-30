// The Director's Review. Every video is watched before it is handed over: the pictures by Claude, every frame and the sound by the studio itself.
// What is wrong gets repaired in the scene, not painted over the picture, so a repair is there in every frame and from every angle.
import * as MB from './lib/mediabunny.js';
import { SR, loudness } from './sound.js';
import { clamp } from './timeline.js';
import { COVER } from './cover.js';
import { inHand } from './show.js';
import { WORDS } from './town.js';
import { BUILT, cleanAdded } from './design.js';
import { cleanShot, cleanEpisode, cleanPlaces, cleanThings, cleanCreatures, DESIGN, MAKING, TOWN_SHAPE, MAN_SHAPE } from './writer.js';

export const MARKS = { story: 'Story and script', visual: 'Visual quality', character: 'Characters stay the same', animation: 'Acting and movement', background: 'Places and backgrounds', objects: 'Objects', composition: 'Composition', camera: 'Camera work', pacing: 'Pacing and transitions', audio: 'Voices and sound', production: 'Overall production' };
export const REPAIRS = 3, PASS = 7, LOWEST = 6, BATCH = 5; // up to three rounds of repairs, and then a person decides
const LEVELS = ['critical', 'major', 'minor'], arr = (v) => (Array.isArray(v) ? v : []), str = (v, n) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, n), obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const low = (v) => str(v, 28).toLowerCase().replace(/[^a-z0-9 ]/g, '').trim(), at = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

// ---------- what the studio checks by itself, at no cost ----------
/** Looks at every frame it is given, very small, and remembers what a broken one looks like. "keep" are moments to hold on to, to compare with the finished file. */
export function meter(keep = []) {
  const W = 27, H = 48, c = document.createElement('canvas'), mid = document.createElement('canvas'); c.width = mid.width = W; c.height = mid.height = H; const k = c.getContext('2d', { willReadFrequently: true }), shrink = mid.getContext('2d', { alpha: false }), rows = [], held = []; let a = null, b = null, next = 0;
  const gap = (x, y) => { let s = 0; for (let i = 0; i < x.length; i++) s += Math.abs(x[i] - y[i]); return s / x.length; };
  const small = (src) => { shrink.drawImage(src, 0, 0, W, H); k.drawImage(mid, 0, 0); /* made small on the graphics chip first, so not every full frame has to come back from it */ const d = k.getImageData(0, 0, W, H).data, o = new Uint8Array(W * H * 3); for (let i = 0, j = 0; i < d.length; i += 4) { o[j++] = d[i]; o[j++] = d[i + 1]; o[j++] = d[i + 2]; } return o; };
  return { rows, held, gap, small,
    see(src, t) { const v = small(src); let m = 0, q = 0; for (const x of v) { m += x; q += x * x; } m /= v.length; rows.push([t, m, Math.sqrt(Math.max(0, q / v.length - m * m)), b ? gap(v, b) : 0, a ? gap(v, a) : 0]); a = b; b = v; if (next < keep.length && t >= keep[next]) { held.push([t, v]); while (next < keep.length && t >= keep[next]) next++; } },
    /** Empty pictures, single frames that don't belong, and pictures that stand still. Cuts and flashes that are meant are left alone. */
    faults(ep, tl, cuts) {
      const out = [], meant = (t) => { const i = tl.shots.findIndex((s) => t < s.start + s.dur), s = ep.shots[i] || {}; return t < COVER + 0.1 || ['flash', 'dark', 'glitch'].includes(s.effect) || s.powers?.length || s.fight; }, near = (t) => cuts.some((x) => Math.abs(x - t) < 0.12), say = (kind, t, text) => { if (!out.some((o) => o.kind === kind && Math.abs(o.t - t) < 1)) out.push({ kind, t, text }); };
      let still = null; rows.forEach(([t, , spread, d], i) => { if (meant(t)) { still = null; return; }
        if (spread < 4 && !near(t)) say('empty', t, `The picture is empty at ${at(t)}`);
        const n = rows[i + 1]; if (n && d > 26 && n[3] > 26 && n[4] < 9 && !near(t)) say('flicker', t, `One frame flickers at ${at(t)}`);
        if (d < 0.02) { still ??= t; if (t - still > 2) say('still', still, `Nothing moves from ${at(still)}`); } else still = null; });
      return out;
    } };
}
/** Listens to the finished mix with numbers: too loud, too quiet, holes, clicks, lines on top of each other or said too fast. */
export function hear(ep, tl, [L, R]) {
  const out = [], add = (level, text, shots) => out.push({ level, text, shots }), rms = (a, b) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(a * SR)); i < Math.min(L.length, b * SR); i += 3) { const v = (L[i] + R[i]) / 2; s += v * v; n++; } return Math.sqrt(s / (n || 1)); }, dB = (v) => 20 * Math.log10(Math.max(v, 1e-6));
  let peak = 0, clip = 0, click = 0; for (let i = 1; i < L.length; i++) { const v = Math.abs(L[i]); if (v > peak) peak = v; if (v > 0.995) clip++; if (Math.abs(L[i] - L[i - 1]) > 0.8) click++; }
  const mute = ep.mute?.voice, lines = tl.lines, lufs = Math.round(loudness([L, R]) * 10) / 10, own = lines.map((l) => dB(rms(l.start, l.start + l.dur))), mid = [...own].sort((a, b) => a - b)[own.length >> 1] || 0; if (clip > SR / 200) add('major', 'The sound is distorted: it hits the ceiling'); if (click > 20) add('minor', `${click} hard clicks in the sound`);
  if (!mute) { const none = lines.filter((l) => !l.pcm); if (none.length) add('critical', `${none.length} lines have no voice`, [...new Set(none.map((l) => l.shot + 1))]);
    lines.forEach((l, i) => { if (!l.pcm) return; if (own[i] < mid - 11 && !l.whisper) add('major', `Line "${str(l.words.map((w) => w[0]).join(' '), 40)}" is much quieter than the rest`, [l.shot + 1]); const p = l.words.length / l.dur; if (l.words.length > 5 && p > 6.5) add('minor', `A line is said very fast, ${p.toFixed(1)} words a second`, [l.shot + 1]); const n = lines[i + 1]; if (n && n.start < l.start + l.dur - 0.15) add('major', 'Two lines are spoken on top of each other', [l.shot + 1]); }); }
  let hole = null; for (let t = 0; t < tl.total - 0.6; t += 0.2) { if (rms(t, t + 0.2) < 0.0012) { hole ??= t; if (t - hole > 1.8) { add('minor', `Silence from ${at(hole)} for more than ${Math.round(t - hole)} seconds`, [tl.shots.findIndex((s) => hole < s.start + s.dur) + 1]); t += 4; hole = null; } } else hole = null; }
  const talk = lines.length ? lines.reduce((s, l) => s + rms(l.start, l.start + l.dur), 0) / lines.length : 0, gaps = lines.slice(1).map((l, i) => [lines[i].start + lines[i].dur + 0.05, l.start - 0.05]).filter(([a, b]) => b - a > 0.15), bed = gaps.length ? gaps.reduce((s, [a, b]) => s + rms(a, b), 0) / gaps.length : 0, over = bed ? Math.round(dB(talk) - dB(bed)) : null; if (!mute && over !== null && over < 3) add('major', 'The music and effects are almost as loud as the voices');
  return { lufs, peak: Math.round(peak * 100) / 100, over, faults: out };
}
/** Things in the data that look like slips: something gone for one shot and then back, or a day that turns to night and back. */
export function slips(ep) {
  const out = [], S = ep.shots; if (ep.show !== 'town') return out; const who = (id) => ep.cast.find((c) => c.id === id)?.name || id;
  S.forEach((s, i) => { const p = S[i - 1], n = S[i + 1]; if (!p || !n || p.place !== n.place || s.place !== p.place) return; const has = (q, t) => (q.props || []).some((x) => x.thing === t);
    for (const x of p.props || []) if (!['vanish', 'slide out', 'drive by'].includes(x.act) && has(n, x.thing) && !has(s, x.thing)) out.push(`"${x.thing}" is in shots ${i} and ${i + 2} but not in ${i + 1}`); if (p.time === n.time && s.time !== p.time) out.push(`The light changes to "${s.time}" for shot ${i + 1} only`);
    for (const a of p.actors || []) { const b = (s.actors || []).find((q) => q.who === a.who); if (b && (a.size || 1) !== (b.size || 1) && !a.then?.size && !b.then?.size) out.push(`${who(a.who)} changes size between shots ${i} and ${i + 1}`); } });
  return out.slice(0, 14);
}

const plain = (t) => ' ' + String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ', named = (line, thing) => { const t = low(thing); return line.includes(` ${t} `) || line.includes(` ${t}s `) || line.includes(` ${t}es `); };
/** Gathers what the engine measured in the pictures of every shot. A thing only has to be right in one of them. */
export function stageBook() {
  const S = new Map(); return { S, add(m) { if (!m) return; const s = S.get(m.si) || S.set(m.si, { n: 0, people: new Map(), props: new Map() }).get(m.si); s.n++; for (const p of m.people) s.people.set(p.who, Math.max(s.people.get(p.who) || 0, p.seen)); m.props.forEach((p, i) => { const q = s.props.get(i) || { thing: p.thing, by: p.by, seen: 0, tall: 0, loose: undefined }; q.seen = Math.max(q.seen, p.seen); if (p.seen > 0.3) q.tall = Math.max(q.tall, p.tall); if (p.loose !== undefined) q.loose = Math.min(q.loose ?? 9, p.loose); s.props.set(i, q); }); } };
}
/** Mistakes in the staging that can be measured, whatever the story is about: a speaker nobody sees, a thing hidden from the camera, a thing that hangs in the air beside the hand that should hold it. */
export function staging(ep, book) {
  const out = [], name = (id) => ep.cast.find((c) => c.id === id)?.name || id, add = (level, text, i, on) => out.push({ level, text, shots: [i + 1], ...on }); if (ep.show !== 'town') return out;
  ep.shots.forEach((s, i) => { const b = book.S.get(i); if (!b || b.n < 2 || s.fight) return; const line = plain((s.lines || []).map((l) => l.text).join(' ')), odd = (s.powers || []).length > 0;
    for (const who of new Set((s.lines || []).map((l) => l.who))) { const a = (s.actors || []).find((q) => q.who === who); if (a && !odd && !['hide', 'peek'].includes(a.do) && !['hide', 'peek'].includes(a.then?.do) && !a.then?.poof && a.face !== 'away' && b.people.has(who) && b.people.get(who) < 0.2) add('major', `${name(who)} talks, but can't be seen`, i, { who }); }
    for (const [k, q] of b.props) { const p = s.props?.[k]; if (!p || odd) continue; const said = p.key || named(line, p.thing); const twins = [...b.props].filter(([n]) => n !== k && s.props?.[n]?.thing === p.thing).map(([, x]) => x); if (q.loose > 0.35) add('major', `The ${p.thing} floats beside ${name(p.by)}'s hands`, i, { prop: k, how: 'loose' }); const taken = ['chair', 'stool', 'bench', 'bed'].includes(p.thing) && (s.actors || []).some((x) => ['sit', 'sit down', 'sleep'].includes(x.do) || ['sit', 'sit down', 'sleep'].includes(x.then?.do)); if (q.seen < 0.12 && !taken && !twins.some((x) => x.seen >= 0.12) && p.act !== 'drive by') add(said ? 'major' : 'minor', said ? `The line is about the ${p.thing}, but it can't be seen` : `The ${p.thing} can't be seen`, i, { prop: k, how: 'hidden', said: !!said }); else if (said && q.tall > 0 && q.tall < 0.035 && !twins.some((x) => x.tall >= 0.035)) add('minor', `The ${p.thing} is very small for something the line is about`, i, { prop: k, how: 'small' }); } });
  return out;
}
/** Things a line names that are not in its picture. Often that is fine, so these are only questions for whoever looks. */
export function unshown(ep) {
  if (ep.show !== 'town') return []; const all = [...new Set([...Object.keys(ep.things || {}), ...Object.keys(ep.creatures || {}), ...WORDS.thing, ...WORDS.animal])].filter((t) => t.length > 2).sort((a, b) => b.length - a.length);
  return ep.shots.flatMap((s, i) => { const line = plain((s.lines || []).map((l) => l.text).join(' ')), got = plain([...(s.props || []).map((p) => p.thing), ...(s.actors || []).map((a) => ep.cast.find((c) => c.id === a.who)).map((c) => `${c?.name} ${c?.kind}`), s.place, ...(ep.places?.[s.place] || BUILT[s.place])?.pieces?.map((q) => q.use) || []].join(' ')); const miss = all.filter((t) => named(line, t) && !got.includes(low(t))).slice(0, 3); return miss.length ? [`Shot ${i + 1} talks about ${miss.map((t) => `"${t}"`).join(' and ')}`] : []; }).slice(0, 20);
}

// ---------- the pictures Claude watches ----------
export const cutsOf = (engine, ep, tl) => engine.cuts?.(ep, tl) || tl.shots.map((s) => s.start);
/** Which moments to look at: every camera picture, twice when there is room, and whatever looked odd. */
export function moments(tl, cuts, room, odd = [], per = Infinity) {
  const C = [...cuts, tl.outro], all = cuts.map((t, i) => ({ a: t, b: C[i + 1] })).filter((c) => c.b - c.a > 0.08), shot = (t) => tl.shots.findLastIndex((s) => t >= s.start - 1e-6), first = new Set();
  const want = all.map((c) => { const s = shot(c.a), lead = !first.has(s); first.add(s); return { t: Math.max(COVER + 0.05, c.a + (c.b - c.a) * 0.5), rank: (lead ? 100 : 50) + c.b - c.a }; }); for (const c of all) if (c.b - c.a > 0.9) want.push({ t: Math.max(COVER + 0.05, c.a + (c.b - c.a) * 0.88), rank: 20 + c.b - c.a }); for (const f of odd) want.push({ t: f.t, rank: 200 });
  const had = new Map(), fits = (w) => { const s = shot(w.t), n = had.get(s) || 0; had.set(s, n + 1); return n < per; };
  return want.sort((a, b) => b.rank - a.rank).filter(fits).slice(0, room).map((w) => w.t).sort((a, b) => a - b).map((t) => ({ t, shot: Math.max(0, shot(t)) }));
}
const pause = () => new Promise((r) => setTimeout(r, 0));
/** The moments, sorted into one panel for each shot. */
export function panels(list) { const out = []; for (const m of list) { if (out.at(-1)?.shot === m.shot) out.at(-1).at.push(m.t); else out.push({ shot: m.shot, at: [m.t] }); } return out; }
/** Contact sheets with one panel for each shot: a strip with its number and its words, and only its own pictures under it. With loose pictures in a
 * grid, whoever looked took the 4th picture for shot 4 and called a good video wrong from start to end. Captions are left off: half a sentence, caught
 * between two words, was reported as a spelling mistake. "across" is how many panels stand side by side, "wide" how many pictures are in one. */
export async function sheets({ engine, ep, tl, list, across = 2, wide = 2, rows = 2, signal, tell, note = '' }) {
  const out = [], film = { ...ep, captions: 'none', look: undefined, energy: 'calm' }, all = panels(list), per = across * rows, pw = 1080 / across, w = pw / wide, h = (w * 16) / 9, top = across === 1 ? 84 : 108, tall = top + h + 10; engine.size(540, 960, false);
  for (let i = 0; i < all.length; i += per) { const part = all.slice(i, i + per), c = document.createElement('canvas'); c.width = 1080; c.height = Math.round(tall * Math.ceil(part.length / across)); const g = c.getContext('2d', { alpha: false });
    for (const [j, p] of part.entries()) { const px = (j % across) * pw, py = Math.floor(j / across) * tall;
      for (const [k, t] of p.at.slice(0, wide).entries()) { if (signal?.aborted) throw stopped(); const x = px + k * w, z = w / 1080; g.save(); g.beginPath(); g.rect(x, py + top, w - 2, h); g.clip(); g.setTransform(z, 0, 0, z, x, py + top); engine.frame(g, film, tl, t); g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); await pause(); }
      g.globalAlpha = 1; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#17131f'; g.fillRect(px, py, pw, top); g.fillStyle = '#ffd83d'; g.font = '800 26px sans-serif'; g.fillText(`${note}SHOT ${p.shot + 1}`, px + 10, py + 28); g.fillStyle = '#fff'; g.font = '600 20px sans-serif';
      const words = (lineOf(ep.shots[p.shot]) || '(nobody talks)').split(' '), rowsOf = ['']; for (const v of words) { if (g.measureText(rowsOf.at(-1) + ' ' + v).width > pw - 20) rowsOf.push(v); else rowsOf[rowsOf.length - 1] += (rowsOf.at(-1) ? ' ' : '') + v; } rowsOf.slice(0, Math.floor((top - 34) / 23)).forEach((r, k) => g.fillText(r, px + 10, py + 53 + k * 23));
      g.fillStyle = '#ffd83d'; g.fillRect(px, py, 3, tall - 8); tell?.((i + j) / all.length); }
    out.push(await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.86))); }
  return out;
}
const stopped = () => Object.assign(new Error('Stopped'), { stopped: true });

// ---------- the question ----------
const HOW = (ep) => (ep.show === 'town' ? `HOW TO REPAIR. The video is a live 3D scene, so a repair goes into the scene and shows in every frame from every angle. Use the smallest one that solves it, and leave everything else exactly as it is:
- "swap": an object that is the wrong thing, or drawn wrong, becomes the right one in every shot it is in: [{"from": "the thing in the shots", "to": "the right thing"}]. Design "to" under "things" when the studio doesn't have it.
- "add": something missing from a place, while the place itself stays as it is: {"the name of the place": {"pieces": [...], "blocks": [...]}}. Outdoors, "lawn": "short" cuts tall grass that hides something. It shows in every shot of that place. If the place already has something added, give the whole new list.
- "places": the place itself is wrong or unfinished: {"the same name": {the whole corrected design}}.
- "shots": staging, acting, camera, light, effect, music, sound, or what is in one shot: [{"shot": 3, "set": {only the fields that change, each one whole}}]. An empty value removes a field. Never "lines".
- "cast": somebody looks wrong all through: [{"id": "leo", "set": {"top": "#hex"}}]. Never the voice or the name.${ep.cast.some((c) => c.avatar) ? ` These wear a finished avatar, so their looks can't be changed: ${ep.cast.filter((c) => c.avatar).map((c) => c.id).join(', ')}.` : ''}
- "things" and "creatures": a corrected or new design under its name.` : `HOW TO REPAIR. Every page is drawn from data. Use the smallest repair that solves it, and leave everything else exactly as it is:
- "shots": what is on a page: [{"shot": 3, "set": {only the fields that change, each one whole}}]. An empty value removes a field. Never "lines".
- "objects": an object that is drawn wrong or unfinished: {"the same name": {the whole corrected drawing}}.`);
const STYLE = (town) => (town ? 'a blocky, toy-like 3D cartoon with big simple heads and bright colours' : 'an old printed manual in a few inks, with flat drawings that move');
/** What whoever looks has to know about still pictures of this studio, or they report the style and the way stills are cut as mistakes. */
const STILLS = (town) => `HOW THE SHEETS WORK. Every shot has ONE panel: a dark strip that says "SHOT 4" and the words spoken over it, and under the strip one or more pictures of that same shot, from its start to its end. A panel can hold several pictures, so never count pictures to find a shot: read the strip. Judge a shot by all its pictures together: when one of them shows what the line says, it is shown.
THEY ARE STILLS OF A MOVING VIDEO. Somebody caught in the middle of a step, a hop or a run has a foot off the ground, and arms are caught on their way. That is movement and not floating. The spoken words are also written on the video, in a band about two thirds of the way down; they are left off here so that you can see everything.${town ? ' Block bodies with thick square arms, flat hands without fingers and printed faces are the style. So are comic signs next to a head: a red anger mark, a drop of sweat, an exclamation mark, sparkles. The camera cuts inside a shot to the face of who talks or listens.' : ''}`;
const lineOf = (s) => (s.lines || []).map((l) => l.who + ': ' + l.text).join(' / ');
const looks = (c) => [c.kind || c.build, c.kind ? '' : c.hair && `${c.hair} hair`, c.hairColor, c.outfit, c.top && 'top ' + c.top, c.bottom && 'legs ' + c.bottom, ...(c.extras || [])].filter(Boolean).join(', ');
/** The close look: a few shots at a time, big pictures, and only what a viewer gets. Whoever looks is not told what was planned, because people who know the plan see the plan and not the picture. */
export function eyesPrompt({ ep, frames, shots }) {
  const town = ep.show === 'town', about = STYLE(town);
  return `You look for mistakes in a finished Short before it is published. Others have looked at it already and missed plenty. You are not told what the makers planned, on purpose: you get what a viewer gets, the pictures and the words.

THE STYLE is ${about}. That is on purpose, and so are the jokes and the odd ideas in the story. A mistake is something that looks broken, wrong or confusing in that style.

${STILLS(town)}
The video can be about anything at all, so judge each shot by what THIS line needs.
WHO IS WHO: ${ep.cast.map((c) => `${c.name}${town && !c.avatar ? ` (${looks(c)})` : ''}`).join('; ')}.
THE WORDS OVER EACH SHOT. Somebody who tells the story doesn't have to be in the picture:
${shots.map((n) => `${n}) ${lineOf(ep.shots[n - 1]) || '(nobody talks)'}`).join('\n')}

DO THIS FOR EVERY SHOT ON THE LIST, one at a time, none left out:
A. "see": write down what is really in the picture before you think about the line. Who is there, what each hand does, which face they make, every object and where it is, what place it is. If you can't tell what something is, say so: that is a mistake too.
B. Then go through these questions, and write down every "no":
1. Is what the line talks about in the picture, the right thing, the right number of them, and big enough to know on a phone?
2. Is it happening? A picture of somebody just standing there while the line tells of something big is a mistake.
3. Is this where the line says we are, at the right time of day? Does the place have what makes it that place?
4. Do hands touch what they hold, feet stand on something, things rest on something? Nothing floats, sinks in, or goes through something else?
5. Do arms, heads and bodies look right, with nothing twisted, missing or doubled?
6. Does each face fit the moment?
7. Is everything that matters inside the frame, lit, in front, and not covered by somebody or by the words?
8. Is every written word spelled right, whole and readable?
9. Do people, clothes, things, places and light match the shots before and after?
10. Does it look different enough from the shot before?
When you are not certain, report it with "sure": false. Somebody else checks it. A mistake you keep to yourself gets published. But every mistake has to be something you can point at in a picture.

"level": critical (a viewer would laugh at it or be lost), major (a viewer would notice), minor (only a professional would).
Reply with only this JSON. It has exactly one entry for each of these ${shots.length} shots, however many pictures a shot has. "says" is the first five words in the strip of that shot, copied from the picture:
{"shots": [${shots.map((n) => `{"shot": ${n}, "says": "...", "see": "...", "wrong": []}`).join(', ')}]}
Every mistake in "wrong" looks like this: {"what": "what is wrong, in one plain sentence", "should": "what it should be", "level": "...", "kind": one of ${Object.keys(MARKS).join(', ')}, "sure": true or false}`;
}
/** Which shot somebody really looked at. The words they read in the strip count for more than the number they gave it. */
function shotSaid(s, shots, ep) {
  const n = shotNo(s?.shot), read = plain(s?.says).trim(), has = (k) => plain(lineOf(ep.shots[k - 1])).includes(` ${read} `) || plain((ep.shots[k - 1].lines || []).map((l) => l.text).join(' ')).includes(` ${read} `); if (!ep || read.split(' ').length < 3) return n;
  if (shots.includes(n) && has(n)) return n; const hit = shots.filter(has); return hit.length === 1 ? hit[0] : n;
}
/** What came back from a close look: what was seen in each shot, and the mistakes. */
export function readEyes(a, shots, ep) {
  const seen = new Map(), problems = []; for (const s of arr(a?.shots || a)) { const n = shotSaid(s, shots, ep), see = str(s?.see, 400); if (!shots.includes(n) || !see) continue; seen.set(n, seen.has(n) ? str(seen.get(n) + ' / ' + see, 500) : see); for (const p of arr(s.wrong).slice(0, 5)) if (p?.what && !repeats({ ...problem(p), shots: [n] }, problems)) problems.push({ ...problem(p), shots: [n], sure: p.sure !== false }); }
  return { seen, problems };
}
const DULL = new Set('the a an is are was not no in on of to and or it its his her their with that this be should does show shows shown but by for at as from while line says shot picture character'.split(' '));
/** Whether this mistake is on the list already, in other words. */
export function repeats(p, list) {
  const words = (q) => new Set(plain(q.what).trim().split(' ').filter((w) => w.length > 2 && !DULL.has(w)).map((w) => w.replace(/s$/, ''))), a = words(p);
  return list.some((q) => { if (!p.shots.some((n) => q.shots.includes(n))) return false; const b = words(q), both = [...a].filter((w) => b.has(w)).length; return both / Math.max(1, Math.min(a.size, b.size)) >= (p.kind === q.kind ? 0.5 : 0.67); });
}
/** One full look at the video. "earlier" is what the look before found and changed. "last" means nothing will be repaired after this one. */
export function reviewPrompt({ ep, tl, frames, heard, odd, slip, earlier, last, before, seen, found = [], stage = [], miss = [], apart, after }) {
  if (apart) last = true; /* somebody else repairs */ const town = ep.show === 'town', used = [...new Set(ep.shots.map((s) => s.place))].filter(Boolean), plans = town ? used.map((n) => [n, ep.places?.[n] || BUILT[n]]).filter(([, p]) => p) : [], { shots, places, creatures, things, objects, dress, cover, ...head } = ep;
  return `You are the quality department of a small animation studio: director, cinematographer, editor, animator, set designer and continuity supervisor in one. You did NOT make this video and you owe its makers nothing. Decide whether it is good enough to publish${last ? '' : ', and repair what is not'}.

THE STYLE is ${STYLE(town)}. That is on purpose, and so is every joke and odd idea in the story. Judge how well it is done, never that it isn't realistic.

${STILLS(town)}${before ? `\nThe LAST sheet is different: its panels are marked "BEFORE" and show the repaired shots before the repair, so you can compare.` : ''}

THE STORY: ${JSON.stringify({ title: head.title, music: head.music, cast: head.cast.map((c) => (c.avatar ? { id: c.id, name: c.name, voice: c.voice, ...(c.kind ? { kind: c.kind } : {}), looks: 'a finished figure, as the pictures show it' } : c)) })}
THE SHOTS, with what is said over each: ${shots.map((s, i) => `${i + 1}) ${tl.shots[i].start.toFixed(1)}s, ${tl.shots[i].dur.toFixed(1)}s long, "${lineOf(s)}" ${JSON.stringify({ ...s, lines: undefined })}`).join('\n')}
${plans.length ? 'HOW ITS PLACES ARE BUILT: ' + plans.map(([n, p]) => `"${n}": ${JSON.stringify(p)}`).join('\n') + '\n' : ''}${dress ? 'ALREADY ADDED TO PLACES: ' + JSON.stringify(dress) + '\n' : ''}${things ? 'ITS OWN OBJECTS: ' + JSON.stringify(things) + '\n' : ''}${creatures ? 'ITS OWN CREATURES: ' + JSON.stringify(creatures) + '\n' : ''}${objects ? 'ITS DRAWINGS: ' + JSON.stringify(objects) + '\n' : ''}
MEASURED BY THE STUDIO, because you can't hear it: loudness ${heard.lufs} LUFS (about -14 is right), voices ${heard.over === null || heard.over === undefined ? 'too close together to compare with the music' : heard.over + ' dB above the music and effects'}. The mouths move with the recorded voice itself. ${[...heard.faults.map((f) => f.text + (f.shots ? ` (shot ${f.shots.join(', ')})` : '')), ...odd.map((f) => f.text), ...stage.map((f) => `${f.text} (shot ${f.shots.join(', ')})`), ...slip].join('. ') || 'Nothing odd was measured'}.
${miss.length ? `NAMED IN A LINE BUT NOT PUT IN ITS SHOT, so look whether anybody misses it: ${miss.join('. ')}.
` : ''}${seen?.size ? `
WHAT INSPECTORS SAW in big pictures of each shot. They didn't know the plan, so where this differs from the data of a shot, the picture is what a viewer gets:
${[...seen].sort((a, b) => a[0] - b[0]).map(([n, t]) => `${n}) ${t}`).join('\n')}
` : ''}${found.length ? `
THE MISTAKES THEY FOUND. They count, and they need a repair, unless a picture plainly shows that it isn't so. Then say so in "dropped", with what the picture shows instead. "It is only a small thing" and "it was planned like that" are no reasons:
${found.map((p) => `${p.id} [${p.level}${p.sure ? '' : ', not certain'}] shot ${p.shots.join(', ')}: ${p.what} It should be: ${p.should}`).join('\n')}
` : ''}
${earlier?.length ? `
THE LAST LOOK FOUND THESE, and tried to repair the ones marked "repaired". Look for each one again and say in "checked" what became of it:
${earlier.map((p) => `${p.id} [${p.level}${p.tried ? ', repaired' : ''}${p.tries > 1 ? `, tried ${p.tries} times without luck, so repair it in another way: other staging, another camera or another object` : ''}] shot ${p.shots.join(', ') || 'all'}: ${p.what} It should be: ${p.should}`).join('\n')}
` : ''}
WORK IN THIS ORDER.
1. WHAT SHOULD BE THERE. Before you judge a picture, read the script and work out where each scene is, what is happening there and what a viewer has to see to believe it. Think of what that very place and activity can't do without, not of everything that could be there. It works the same for any subject: a wedding needs two people dressed for it and somebody watching, not a cathedral; a rocket launch needs the rocket, fire under it and somewhere to stand, not a control room; a night in bed needs a bed and the dark. Take what THIS story is about, never the examples. A joke, or a place that is empty on purpose, needs nothing added.
2. WHAT IS THERE. Look at every frame, the edges and the background too, and compare: missing, wrong, broken, unfinished, the wrong size, floating, sunk in, standing inside something, hidden, cut off.
3. THE SAME ALL THE WAY. Do people, clothes, objects, places and light stay the same from shot to shot, unless the story changes them?
4. THE STORY. Does each picture show what the line says? Do faces and bodies fit the moment? Does something important happen out of sight? Do pictures repeat?
5. THE FILM. Framing, who the camera is on, variety, light, depth, pace and cuts.
Report what you can point to in a frame, a line or a measurement, also when you are its only witness. Don't trust the data of a shot: it says what was planned, and only the frame says what is there. ${after ? `THIS VIDEO WAS REVIEWED BEFORE, and shots ${after.join(', ')} were just repaired. Score all of it as it is now, but under "problems" list only what those repairs broke.` : 'If you find nothing at all, go through the frames once more before you say so.'}

SCORES go from 1 to 10. 5 is an ordinary, cheap-looking video. 7 is good enough to publish. 8 is really good. 9 and 10 are rare. Score what you see now, not what a repair will make of it.
Every mark follows from what you can point at. Go through the mistakes of that kind, yours and the inspectors', and weigh them by how much of the video they touch: it has ${shots.length} shots. One weak shot among many costs that mark about a point and leaves the others alone. Weak in a quarter of the shots is a 5 or 6, in half of them a 4, in most of them a 3 or lower. A 6 or less without a mistake on the list to explain it is wrong, and so is a 7 or more for something that goes wrong again and again.
"level": critical (a viewer would laugh at it or be lost), major (a viewer would notice), minor (only a professional would).
${last ? '' : `
${HOW(ep)}
Repair every critical and major problem you can, and a minor one only when it is easy. What these repairs can't reach, report without one. Never change the words, the order or the number of shots.
The shape of the data and the only words allowed:
${town ? TOWN_SHAPE(Object.keys(ep.places || {})) + '\n' + DESIGN() + '\n' + MAKING() : MAN_SHAPE()}
`}
Reply with only this JSON:
{${seen ? '' : '"seen": [{"shot": 1, "see": "what is really in the picture, under 20 words"}, one for every shot],\n '}"expect": [{"place": "...", "is": "what it has to be in this story", "needs": ["what it can't do without"], "lacks": ["which of those are missing or wrong in the frames"]}],
${earlier?.length ? ' "checked": [{"id": "p1", "now": "fixed", "same" (it is still there) or "worse" (the repair broke something that was fine before), "why": "what you see now"}],\n' : ''} ${found.length ? '"dropped": [{"id": "the id of a mistake above that isn\'t one", "why": "what the picture shows instead"}], ' : ''}"problems": [{"shots": [3, 4], "level": "...", "kind": one of ${Object.keys(MARKS).join(', ')}, "what": "what is wrong, in one plain sentence", "should": "what it should be"}]${earlier?.length || found.length ? ' (new ones only)' : ''},
 "scores": {${Object.keys(MARKS).map((k) => `"${k}": 0`).join(', ')}}, "summary": "two honest sentences for the person who made it"${last ? '' : `,
 "repairs": ${town ? '{"swap": [], "add": {}, "places": {}, "shots": [], "cast": [], "things": {}, "creatures": {}}' : '{"shots": [], "objects": {}}'}`}}`;
}

/** Only the repair, for a few shots at a time. Judging a whole video and rebuilding ten shots of it in one answer is more than the free models can do: they judged, and then sent back half a repair. */
export function repairPrompt({ ep, shots, problems, seen, words }) {
  const town = ep.show === 'town', { shots: S } = ep, some = (o, names) => { const e = Object.entries(o || {}).filter(([k]) => names.has(k)); return e.length ? Object.fromEntries(e) : null; }, mine = shots.map((n) => S[n - 1]);
  const used = new Set(mine.flatMap((s) => [s.place, ...(s.props || []).map((p) => p.thing), ...(s.draw || []).map((d) => d.object)])), own = town ? { places: some(ep.places, used), things: some(ep.things, used), creatures: some(ep.creatures, used), dress: some(ep.dress, used) } : { objects: some(ep.objects, used) };
  return `You are the director who saves shots that didn't work. A Short was looked at, and ${shots.length === 1 ? 'one shot has' : `${shots.length} shots have`} mistakes a viewer would notice. Rebuild ${shots.length === 1 ? 'it' : 'each of them'} so that with the sound off a stranger sees exactly what the line says.

${STILLS(town)}
The pictures show these shots as they are now.

THE CAST: ${ep.cast.map((c) => `${c.id} (${c.name}${c.kind ? ', ' + c.kind : ''})`).join(', ')}
THE WHOLE STORY, so you know what comes before and after: ${S.map((s, i) => `${i + 1}) ${lineOf(s) || '(nobody talks)'}`).join(' ')}
${Object.entries(own).filter(([, v]) => v).map(([k, v]) => `ITS OWN ${k.toUpperCase()}: ${JSON.stringify(v)}\n`).join('')}
THE SHOTS TO REBUILD:
${shots.map((n) => `SHOT ${n}. The line: ${lineOf(S[n - 1]) || '(nobody talks)'}
  Its data now: ${JSON.stringify({ ...S[n - 1], lines: undefined })}
  ${seen?.get(n) ? `What a viewer sees: ${seen.get(n)}\n  ` : ''}What is wrong: ${problems.filter((p) => p.shots.includes(n)).map((p) => `[${p.level}] ${p.what} It should be: ${p.should}${p.tries ? ' (The data above is already a repair, and it did not work. Do it in another way.)' : ''}`).join(' ')}`).join('\n')}

${HOW(ep)}${words ? `
- "words": [{"shot": 3, "line": 1, "text": "the new line"}] only when what is said is itself the mistake and no picture can solve it. The same person says it, about as long, and it fits the lines around it.` : ''}
${town ? `
WHAT WORKS HERE:
- "actors" and "props" are replaced whole. Name everybody and everything that has to be in the shot, also what was there already and was good.
- A thing the line is about is in somebody's hands ("by": who, with "do": "hold up" for paper and small things), or "at": "front" or "center" with a bigger "size", and the camera is "group" or "mid". A sheet of paper is always held or has a "put": it never hangs in the air or stands by itself.
- A size is only seen next to somebody of another size: put both in the shot, side by side, with "camera": "group".
- Something that happens has to happen in the picture: "act": "break" for what breaks, "then" for a change, "do": "run", "act": "slide in". One clear action is better than three small ones.
- Whoever the line is about is in the shot, also when somebody else tells it.
- When the exact thing isn't on the list, design it under "things", or show what it did: the face of the owner, the pieces on the floor.
- Clothes and shoes can't be taken off. Show the lost thing by itself on the ground, at the front.
- Text on paper: at most 5 short words.
` : ''}
The shape of the data and the only words allowed:
${town ? TOWN_SHAPE(Object.keys(ep.places || {})) + '\n' + DESIGN() + '\n' + MAKING() : MAN_SHAPE()}

Work shot by shot. First say in "plan" what a viewer will see, in one sentence, and check that every mistake above is gone in it. Then write the data that shows it. Reply with only this JSON:
{"shots": [${shots.map((n) => `{"shot": ${n}, "plan": "...", "set": {the fields that change, each one whole}}`).join(', ')}]${town ? ', "swap": [], "add": {}, "places": {}, "cast": [], "things": {}, "creatures": {}' : ', "objects": {}'}${words ? ', "words": []' : ''}}`;
}
/** Only the check of a few repairs, with the shots before and after. */
export function checkPrompt({ ep, shots, problems }) {
  return `A Short had mistakes, and somebody tried to repair them. You did not do that. Look whether it worked.

THE STYLE is ${STYLE(ep.show === 'town')}. ${STILLS(ep.show === 'town')}
The first pictures show the shots as they are NOW. Panels marked "BEFORE" show the same shots before the repair.
THE WORDS OVER THEM: ${shots.map((n) => `${n}) ${lineOf(ep.shots[n - 1]) || '(nobody talks)'}`).join('\n')}

THE MISTAKES:
${problems.map((p) => `${p.id} shot ${p.shots.join(', ') || 'all'}: ${p.what} It should be: ${p.should}`).join('\n')}

For each one, first say what the pictures show NOW, then decide. "fixed": a viewer can't see this mistake any more, even if you could imagine something nicer. "same": it is still there. "worse": the repair broke something that was fine before. Be honest: what you call fixed is shown to the owner as repaired.
Reply with only this JSON, one entry for every mistake: {"checked": [{"id": "${problems[0].id}", "why": "what the pictures show now", "now": "fixed", "same" or "worse"}]}`;
}

// ---------- the answer ----------
const shotNo = (v) => { const n = parseInt(String(v ?? '').replace(/^\D+/, ''), 10); return n > 0 ? n : 0; };
// A level written another way must never turn into the smallest one.
const levelOf = (v) => { const t = String(v ?? '').toLowerCase(); return LEVELS.find((l) => t.includes(l)) || (/serious|severe|high|block/.test(t) ? 'critical' : /small|low|tiny|nit/.test(t) ? 'minor' : 'major'); }, kindOf = (v) => { const t = String(v ?? '').toLowerCase(); return MARKS[t] ? t : Object.keys(MARKS).find((k) => MARKS[k].toLowerCase() === t) || 'visual'; };
const problem = (p) => ({ level: levelOf(p.level), kind: kindOf(p.kind), what: str(p.what, 260), should: str(p.should, 260) });
/** A checked copy of what came back, or null when there is no review in it. */
export function readReview(a, n, from = 0) {
  const s = obj(a?.scores), marks = Object.fromEntries(Object.keys(MARKS).map((k) => [k, Number.isFinite(+s[k]) && +s[k] > 0 ? Math.round(clamp(+s[k], 1, 10) * 10) / 10 : null])); if (Object.values(marks).filter((v) => v !== null).length < 6) return null;
  const problems = arr(a.problems).filter((p) => p?.what).slice(0, 40).map((p, i) => ({ id: 'p' + (from + i + 1), shots: [...new Set((Array.isArray(p.shots) ? p.shots : [p.shots ?? p.shot]).map(shotNo).filter((x) => x > 0 && x <= n))], ...problem(p) }));
  const expect = arr(a.expect).slice(0, 10).map((e) => ({ place: str(e?.place, 40), is: str(e?.is, 140), needs: arr(e?.needs).slice(0, 12).map((x) => str(x, 60)), lacks: arr(e?.lacks).slice(0, 12).map((x) => str(x, 60)) })).filter((e) => e.place || e.is);
  return { marks, problems, expect, seen: arr(a.seen).map((q) => shotNo(q?.shot)).filter((x) => x > 0 && x <= n), dropped: arr(a.dropped).filter((d) => d?.id && str(d.why, 200)).map((d) => ({ id: String(d.id), why: str(d.why, 200) })), checked: arr(a.checked).filter((c) => c?.id).map((c) => ({ id: String(c.id), now: ['fixed', 'worse'].includes(c.now) ? c.now : 'same', why: str(c.why, 200) })), summary: str(a.summary, 400), repairs: obj(a.repairs) };
}
/** What a place can't do without and doesn't have is a problem, also when the answer only mentions it in passing. */
export function lacking(ep, expect, problems) {
  const out = []; for (const e of expect) { const shots = ep.shots.flatMap((s, i) => (low(s.place) && low(s.place) === low(e.place) ? [i + 1] : [])); for (const lack of e.lacks) { const words = plain(lack).split(' ').filter((w) => w.length > 3), near = (p) => !shots.length || !p.shots.length || p.shots.some((n) => shots.includes(n)); if (!words.length || /^(none|nothing)\b/i.test(lack) || [...problems, ...out].some((p) => near(p) && words.some((w) => plain(p.what + ' ' + p.should).includes(w.replace(/s$/, ''))))) continue; out.push({ shots, level: 'major', kind: 'background', what: `Missing or wrong in "${e.place || e.is}": ${lack}`, should: str(`${e.is}. It can't do without: ${lack}`, 260) }); } }
  return out.slice(0, 8);
}
/** The changes to shots, whatever shape they came in: {"shot": 3, "set": {...}}, the fields next to the number, or a list by number. The smaller models mix these up, and a repair that is dropped for its shape is a mistake that stays in the video. */
const changes = (v) => (Array.isArray(v) ? v : Object.entries(obj(v)).map(([shot, set]) => ({ shot, set }))).map((f) => { const { shot, set, change, now, why, what, plan, says, ...rest } = obj(f), own = [set, change, now].find((x) => Object.keys(obj(x)).length); return { shot: shotNo(shot), set: { ...obj(own || rest) } }; });
/** The video with the repairs in it. The voices and the number of shots can't change here, whatever came back, and the words only with "words". */
export function repaired(ep, r, words = false) {
  const e = structuredClone(ep), town = e.show === 'town'; r = obj(r);
  if (!town) { const own = Object.fromEntries(Object.entries(obj(r.objects)).filter(([k]) => e.objects?.[k])); if (Object.keys(own).length) { const o = cleanEpisode({ ...e, objects: own }, 'manual').objects; e.objects = { ...e.objects, ...o }; } }
  else {
    for (const [k, clean] of [['things', cleanThings], ['creatures', cleanCreatures]]) { const v = clean(obj(r[k])); if (v) e[k] = { ...e[k], ...v }; }
    // A place of the studio's own is never changed for other videos: this one gets its own version, under its own name.
    for (const [k, v] of Object.entries(obj(r.places))) { const n = low(k), to = WORDS.place.includes(n) ? low(n + ' 2') : n, p = cleanPlaces({ [to]: v }); if (!p || (!e.places?.[n] && !e.shots.some((s) => s.place === n)) || (!e.places?.[to] && Object.keys(e.places || {}).length > 5)) continue; e.places = { ...e.places, ...p }; if (to !== n) for (const s of [...e.shots, e.cover]) if (s?.place === n) s.place = to; }
    for (const [k, v] of Object.entries(obj(r.add))) { let n = low(k); if (!e.shots.some((s) => s.place === n) && e.places?.[n + ' 2']) n += ' 2'; const d = e.shots.some((s) => s.place === n) && cleanAdded(v); if (d) e.dress = { ...e.dress, [n]: d }; }
    for (const w of arr(r.swap)) { const from = low(w?.from), to = low(w?.to); if (!from || from === to || !(e.things?.[to] || e.creatures?.[to] || WORDS.thing.includes(to) || WORDS.animal.includes(to))) continue; for (const s of [...e.shots, e.cover]) for (const p of s?.props || []) if (p.thing === from) { p.thing = to; delete p.color; } }
    const looks = arr(r.cast).filter((c) => c?.set && e.cast.some((q) => q.id === c.id && !q.avatar)); if (looks.length) { const clean = cleanEpisode({ ...e, cast: e.cast.map((c) => ({ ...c, ...obj(looks.find((l) => l.id === c.id)?.set) })) }, 'town').cast; for (const l of looks) { const c = e.cast.find((q) => q.id === l.id), q = clean.find((x) => x.id === l.id); if (q) for (const k of ['build', 'skin', 'hair', 'hairColor', 'outfit', 'pattern', 'accent', 'logo', 'top', 'bottom', 'shoes', 'hat', 'eyes', 'extras']) if (k in l.set) { if (q[k] === undefined) delete c[k]; else c[k] = q[k]; } } }
  }
  for (const { shot, set: { lines, ...set } } of changes(r.shots)) { const i = shot - 1, s = e.shots[i]; if (!s || !Object.keys(set).length) continue; const next = inHand(cleanShot({ ...s, ...set }, e.show, e), e); if (town && !(next.actors?.length || next.props?.length || next.crowd) && (s.actors?.length || s.props?.length || s.crowd)) continue; e.shots[i] = { ...next, lines: s.lines, ...(s.lens ? { lens: s.lens } : {}) }; }
  if (words) for (const w of arr(r.words)) { const l = e.shots[shotNo(w?.shot) - 1]?.lines?.[(+w?.line || 1) - 1], text = str(w?.text, 260); if (l && text && !e.cast.find((c) => c.id === l.who)?.file) l.text = text; } // a narration the owner recorded stays as it is
  return e;
}
/** The shots that look different now, for whatever reason. */
export const touched = (a, b) => b.shots.flatMap((s, i) => { const o = a.shots[i], use = (e, q) => [q, e.dress?.[q.place], e.places?.[q.place], (q.props || []).map((p) => e.things?.[p.thing] || e.creatures?.[p.thing]), (q.actors || []).map((x) => { const c = e.cast.find((k) => k.id === x.who); return [c, e.creatures?.[c?.kind]]; }), (q.draw || []).map((d) => e.objects?.[d.object])]; return o && same(use(a, o), use(b, s)) ? [] : [i + 1]; });

// ---------- the whole round: look, repair, look again ----------
/** Watches the video and repairs it until it is good or the rounds are used up. Gives the best version that was really looked at, and the record of it. */
export async function inspect({ ep, engine, time, mix, ask, room, tell, signal, solo, close }) {
  const t0 = Date.now(), rec = { v: 1, at: t0, looks: 0, frames: 0, scanned: 0, problems: [], expect: [], marks: null, summary: '', scenes: [], log: [], why: '' }, log = (text) => rec.log.push(text), check = () => { if (signal?.aborted) throw stopped(); };
  let count = 0; const number = (p) => ({ ...p, id: 'p' + ++count, state: 'open', tries: 0 }), missed = (n) => { rec.missed = n; }, trip = (e) => { rec.why = e?.code === 'rate_limited' ? e.limit?.said || 'The writer is at its limit right now' : e?.code === 'not_granted' ? 'Claude isn\'t allowed on this page yet' : 'The writer couldn\'t be reached'; rec.code = e?.code; };
  const scan = async (e, tl, m, say) => { // every quarter of a second, small: empty pictures, flicker, and where everybody and everything stands
    const book = stageBook(), c = document.createElement('canvas'); c.width = 270; c.height = 480; const g = c.getContext('2d', { alpha: false }); engine.size(270, 480, false);
    for (let t = 0, i = 0; t < tl.total; t += 0.25, i++) { check(); g.setTransform(0.25, 0, 0, 0.25, 0, 0); engine.frame(g, e, tl, t); m?.see(c, t); if (t > COVER && t < tl.outro) book.add(engine.look?.()); if (i % 4 === 0) { say?.(t / tl.total); await pause(); } }
    return staging(e, book); };
  /** The close look at some shots, a few at a time, each question with its own big pictures. */
  const eyes = async (e, tl, cuts, odd, shots, name) => {
    const per = 2 * Math.max(1, Math.min(3, room)), own = new Set(shots), all = moments(tl, cuts, Infinity, odd, 3).filter((q) => own.has(q.shot + 1)), groups = []; for (const n of shots) { const f = all.filter((q) => q.shot + 1 === n), g = groups.at(-1); if (!f.length) continue; if (g && g.shots.length < per) { g.shots.push(n); g.list.push(...f); } else groups.push({ shots: [n], list: f }); }
    const jobs = []; for (const [i, q] of groups.entries()) jobs.push({ ...q, images: await sheets({ engine, ep: e, tl, list: q.list, across: 1, wide: 3, rows: 2, signal, tell: (p) => tell(name, 0.5 + ((i + p) / groups.length) * 0.15) }) });
    const seen = new Map(), problems = []; let bad = null; const answers = await Promise.allSettled(jobs.map(async (q) => { const r = readEyes(await ask(eyesPrompt({ ep: e, frames: q.list, shots: q.shots }), q.images, 'Looking closely at every shot'), q.shots, e); rec.frames += q.list.length; return r; }));
    check(); for (const r of answers) { if (r.status === 'rejected') { bad = r.reason; continue; } r.value.seen.forEach((v, k) => seen.set(k, v)); problems.push(...r.value.problems); } if (bad) { if (bad.waiting) throw bad; trip(bad); } return { seen, problems, missed: shots.filter((n) => !seen.has(n)) }; };
  /** Asks for the repair of the shots that need one, the worst first, eight to a question. */
  const mend = async (e, tl, cuts, odd, open, stage, seen, name) => {
    const all = [...open, ...stage.filter((f) => f.level !== 'minor').map((f) => ({ level: f.level, shots: f.shots, what: f.text + '.', should: 'Everybody and everything the line is about can be seen, and is really held.' }))], weight = { critical: 9, major: 4, minor: 1 }, need = new Map(); for (const p of all) for (const n of p.shots) need.set(n, (need.get(n) || 0) + weight[p.level]);
    const worst = [...need].filter(([, w]) => w > 3 || need.size < 5).sort((a, b) => b[1] - a[1]).slice(0, 16).map(([n]) => n), parts = []; for (let i = 0; i < worst.length; i += 8) parts.push(worst.slice(i, i + 8).sort((a, b) => a - b)); if (!parts.length) return {};
    const jobs = []; for (const shots of parts) jobs.push({ shots, images: await sheets({ engine, ep: e, tl, list: moments(tl, cuts, Infinity, odd, 2).filter((q) => shots.includes(q.shot + 1)), signal, tell: (p) => tell(name, 0.85 + p * 0.05) }) });
    const got = await Promise.allSettled(jobs.map((j) => ask(repairPrompt({ ep: e, shots: j.shots, problems: all, seen }), j.images, 'Repairing the weak shots'))), out = { shots: [] }; check();
    for (const r of got) { if (r.status === 'rejected') { if (r.reason?.stopped) throw stopped(); log('A repair didn\'t come back, so those shots stayed as they were'); continue; } const { shots, ...rest } = obj(r.value); out.shots.push(...changes(shots)); for (const [k, v] of Object.entries(rest)) if (Array.isArray(v)) out[k] = [...arr(out[k]), ...v]; else if (v && typeof v === 'object') out[k] = { ...obj(out[k]), ...v }; }
    return out; };
  let good = ep, now = ep, seen = null, staged = null, best = null; // good: the last version somebody looked at and liked
  for (let round = 0; ; round++) {
    check(); const tl = time(now), cuts = cutsOf(engine, now, tl), m = meter(), last = round >= REPAIRS, name = round ? 'Watching it again' : 'Watching the video'; engine.size(540, 960, false);
    const c = document.createElement('canvas'); c.width = 270; c.height = 480; const g = c.getContext('2d', { alpha: false }), stage = await scan(now, tl, m, (p) => tell(name, p * 0.5));
    const odd = m.faults(now, tl, cuts), heard = hear(now, tl, mix(now, tl)), slip = slips(now); rec.scanned += m.rows.length; rec.heard = heard; rec.odd = odd; rec.stage = stage; staged = now; if (!round) log(`The studio went through ${m.rows.length} moments and the whole sound${stage.length ? `, and measured ${stage.length} ${stage.length === 1 ? 'slip' : 'slips'} in the staging` : ''}`);
    if (!ask) { if (solo) rec.solo = true; else rec.why = 'The writer can\'t look at pictures here, so nobody judged them'; break; }
    const diff = round ? touched(good, now) : [], space = room - (round ? 1 : 0), [across, wide, rows] = [[2, 2, 2], [2, 3, 3], [4, 1, 3]].find(([a, , r]) => tl.shots.length <= space * a * r) || [5, 1, 4], list = moments(tl, cuts, Infinity, odd, wide).filter((q) => q.shot < space * across * rows), images = await sheets({ engine, ep: now, tl, list, across, wide, rows, signal, tell: (p) => tell(name, 0.5 + p * 0.3) });
    if (round && diff.length) { const was = time(good), pick = diff.slice(0, 8).map((n) => ({ shot: n - 1, t: Math.max(COVER + 0.05, was.shots[n - 1].start + was.shots[n - 1].dur * 0.5) })); images.push(...await sheets({ engine, ep: good, tl: was, list: pick, across: 4, wide: 1, rows: 2, signal, note: 'BEFORE · ' })); }
    // First somebody looks closely without knowing the plan. Then the one who knows it weighs what they found and repairs it.
    let near = null, found = []; const view = !close ? [] : round ? diff : now.shots.map((_, i) => i + 1); if (view.length) { near = await eyes(now, tl, cuts, odd, view, name); if (near.missed.length && near.seen.size && !rec.why) { const more = await eyes(now, tl, cuts, odd, near.missed, name); more.seen.forEach((v, k) => near.seen.set(k, v)); near.problems.push(...more.problems); near.missed = more.missed; } found = near.problems.map(number); if (!round) { missed(near.missed); log(`Looked closely at ${near.seen.size} of ${view.length} shots and noted ${found.length} ${found.length === 1 ? 'mistake' : 'mistakes'}`); } else missed([...new Set([...(rec.missed || []).filter((n) => !near.seen.has(n)), ...near.missed])]); }
    let a = null; try { const earlier = seen?.open; const judge = () => ask(reviewPrompt({ ep: now, tl, frames: list, heard, odd, slip, earlier, last, before: round && diff.length, seen: near?.seen.size ? near.seen : close ? new Map() : null, found, stage, miss: unshown(now), apart: !!close }), images, round ? 'Checking the repairs' : 'Judging every scene'); a = readReview(await judge(), tl.shots.length, count); if (!a && close) a = readReview(await judge(), tl.shots.length, count); /* one slip in an answer is no reason to throw repairs away */ if (a) { count += a.problems.length; if (!close && !round) missed(now.shots.map((_, i) => i + 1).filter((n) => a.seen.length && !a.seen.includes(n))); rec.looks++; rec.frames += list.length; } else rec.why = 'The writer\'s review came back unfinished'; } catch (e) { if (signal?.aborted || e?.stopped) throw stopped(); if (e?.waiting) { rec.waiting = true; break; } trip(e); }
    check(); if (!a) { if (!round) rec.problems.push(...found.filter((p) => p.sure)); if (round) { now = good; for (const p of rec.problems) if (p.state === 'trying') p.state = 'open'; log('The repairs couldn\'t be checked, so they were taken back'); } break; } // nothing goes out that nobody looked at
    // What became of the repairs. One that made things worse is taken back, shot by shot.
    const was = new Set(rec.problems.filter((p) => p.state === 'fixed')), verdicts = new Map(a.checked.map((q) => [q.id, q])); let bad = false; for (const p of rec.problems) { if (p.state === 'fixed') continue; const q = verdicts.get(p.id); if (!q) { if (p.state === 'trying') p.state = 'open'; continue; } p.state = q.now === 'fixed' ? 'fixed' : 'open'; p.seen = q.why; if (q.now === 'worse' && !/\bstill\b|\bsame\b|not (been )?(fixed|repaired)/i.test(q.why)) { bad = true; p.back = true; now = undo(now, good, p.shots.length ? p.shots : diff); } }
    // Whatever else was repaired in a shot that went back is gone too, and so is what was only wrong in the version that went.
    const left = bad ? touched(good, now) : diff, gone = diff.filter((n) => !left.includes(n)), none = bad && !left.length; if (bad) { log('A repair made things worse and was taken back'); for (const p of rec.problems) if (p.state === 'fixed' && !was.has(p) && (none || p.shots.some((n) => gone.includes(n)))) { p.state = 'open'; p.back = true; } }
    const no = new Set(a.dropped.map((d) => d.id)), old = rec.problems.filter((p) => p.state !== 'fixed'); a.problems = a.problems.filter((p, i) => !repeats(p, [...old, ...found, ...a.problems.slice(0, i)])); const kept = found.filter((p) => !no.has(p.id) && !repeats(p, old)); if (kept.length < found.length) log(`${found.length - kept.length} of the noted mistakes turned out to be none, or were on the list already`); const fresh = [...kept, ...a.problems, ...lacking(now, a.expect, [...rec.problems.filter((p) => p.state !== 'fixed'), ...kept, ...a.problems]).map(number)].filter((p) => !bad || !(none || (p.shots.length && p.shots.every((n) => gone.includes(n))))).map((p) => ({ ...p, state: 'open', tries: 0 })); rec.problems.push(...fresh); if (fresh.length) log(`${round ? 'New' : 'Found'}: ${fresh.length} ${fresh.length === 1 ? 'problem' : 'problems'}`); const done = rec.problems.filter((p) => p.state === 'fixed').length; if (round) log(`${done} repaired so far`);
    if (!none) { rec.marks = a.marks; rec.summary = a.summary; } if (a.expect.length) rec.expect = a.expect; good = now; const open = rec.problems.filter((p) => p.state === 'open'), score = tally(rec); if (!none && (!best || score >= best.score)) best = { ep: now, score, rec: structuredClone({ problems: rec.problems, marks: rec.marks, summary: rec.summary, expect: rec.expect, heard, odd, stage }) };
    if (last || (!open.some((p) => p.level !== 'minor') && !stage.some((f) => f.level !== 'minor') && (!open.length || score >= PASS))) break;
    if (close) { a.repairs = await mend(now, tl, cuts, odd, open, stage, near?.seen, name); check(); }
    let next; try { next = repaired(now, a.repairs); const nt = time(next); engine.size(540, 960, false); for (const n of touched(now, next)) { g.setTransform(0.25, 0, 0, 0.25, 0, 0); engine.frame(g, next, nt, nt.shots[n - 1].start + nt.shots[n - 1].dur / 2); } } catch (e) { if (e?.lost) throw e; log('The repair couldn\'t be built, so it was left out'); break; }
    const hit = touched(now, next); if (!hit.length) break; for (const p of open) if (!p.shots.length || p.shots.some((n) => hit.includes(n))) { p.state = 'trying'; p.tries++; } log(`Repaired ${hit.length === 1 ? 'shot' : 'shots'} ${hit.join(', ')}`); seen = { open: open.map((p) => ({ ...p, tried: p.state === 'trying' })) }; now = next;
  }
  // Every version was looked at. When a repair left the video worse than an earlier one, the earlier one is handed over, with what was said about that one.
  if (best && best.ep !== now && rec.marks && tally(rec) < best.score) { log(`The version from before scored higher, ${best.score} against ${tally(rec)}, so that one was kept`); now = best.ep; staged = best.ep; Object.assign(rec, best.rec); for (const p of rec.problems) if (p.state === 'trying') p.state = 'open'; }
  if (staged !== now && !same(staged, now)) rec.stage = await scan(now, time(now), null, (p) => tell('Measuring the last version', 0.9 + p * 0.1));
  rec.scenes = touched(ep, now); rec.seconds = Math.round((Date.now() - t0) / 1000); return { ep: now, rec, changed: !same(ep, now) };
}
/** Puts some shots back the way they were, with what was added to or changed in their places. */
export function undo(now, was, shots) {
  const e = structuredClone(now), put = (k, n) => { if (was[k]?.[n]) e[k] = { ...e[k], [n]: structuredClone(was[k][n]) }; else if (e[k]) delete e[k][n]; };
  for (const n of shots) { const s = was.shots[n - 1]; if (!s) continue; const place = e.shots[n - 1].place; e.shots[n - 1] = structuredClone(s); if (place && place === s.place) { put('dress', place); if (was.places?.[place]) put('places', place); } }
  if (e.dress && !Object.keys(e.dress).length) delete e.dress; return e;
}

// ---------- Repair all ----------
/** What can be done about something that was measured, the gentlest change first. Each one is a function that changes one shot. Nobody has to look: the studio tries them and measures again. */
export function remedies(ep, f) {
  const s0 = ep.shots[f.shots?.[0] - 1]; if (!s0 || ep.show !== 'town') return []; const cam = (camera, focus) => (s) => { s.camera = camera; s.cut = false; delete s.tight; if (focus) s.focus = focus; }, both = (...l) => (s) => l.forEach((q) => q(s)), out = [];
  if (f.who) {
    const me = (s) => s.actors.find((a) => a.who === f.who), stand = (spot) => (s) => { const a = me(s), was = a.spot, other = s.actors.find((q) => q !== a && q.spot === spot); if (other) other.spot = was === spot ? 'right' : was; a.spot = spot; for (const k of ['depth', 'lift']) delete a[k]; };
    out.push(cam('group'), cam('mid', f.who), cam('wide'), ...['center', 'left', 'right', 'front'].flatMap((q) => [both(stand(q), cam('group')), both(stand(q), cam('mid', f.who))]), both(stand('center'), (s) => { const a = me(s); delete a.on; delete a.back; if (a.size < 0.6) delete a.size; }, cam('group')));
  } else if (f.prop !== undefined) {
    const it = (s) => s.props[f.prop], p0 = it(s0); if (!p0) return []; const put = (at, size) => (s) => { const p = it(s); for (const k of ['by', 'put', 'how', 'slide']) delete p[k]; if (['vanish', 'slide out', 'drive by', 'fall'].includes(p.act)) delete p.act; p.at = at; if (size) p.size = size; }, bigger = (size) => (s) => { it(s).size = size; }, hold = (how) => (s) => { const a = s.actors?.find((q) => q.who === it(s).by); if (!a) return; a.do = how; a.face = 'camera'; if (a.then) { delete a.then.do; delete a.then.face; } for (const k of ['how', 'size']) delete it(s)[k]; };
    const held = p0.by ? [hold('hold up'), hold('carry')] : [], free = ['front', 'left', 'right', 'center'];
    if (f.how === 'loose') out.push(...held, ...held.map((q) => both(q, cam('group'))), both((s) => { const a = s.actors?.find((q) => q.who === it(s).by); if (a) { a.spot = 'center'; delete a.depth; } }, hold('hold up')), ...free.map((q) => put(q)));
    else if (f.how === 'small') out.push(...held.map((q) => both(q, cam('mid', p0.by))), bigger('big'), both(bigger('big'), cam('mid')), put('front', 'big'), both(put('front', 'big'), cam('mid')), bigger('giant'), both(put('front', 'giant'), cam('mid')));
    else out.push(cam('group'), cam('wide'), ...held.map((q) => both(q, cam('group'))), ...free.map((q) => both(put(q), cam('group'))), ...free.map((q) => both(put(q, 'big'), cam('group'))), ...(f.said || p0.key ? [] : [(s) => { s.props.splice(f.prop, 1); if (!s.props.length) delete s.props; }])); // nobody misses a thing that no line names and no picture shows
  } else if (f.kind === 'empty') out.push(cam('group'), (s) => { delete s.effect; }, cam('wide'), both(cam('group'), (s) => { delete s.effect; s.time = 'day'; }));
  else if (f.kind === 'still') out.push((s) => { s.move = 'in'; }, (s) => { s.move = 'left'; }, (s) => { s.move = 'in'; s.effect = 'dust'; });
  else if (f.kind === 'flicker') out.push((s) => { s.cut = false; }, (s) => { delete s.effect; s.cut = false; }, (s) => { delete s.effect; s.cut = false; s.move = 'still'; });
  else if (/^Silence/.test(f.text)) out.push((s) => { s.pause = Math.min(s.pause ?? 0.2, 0.2); if (s.music === 'none') delete s.music; }, (s) => { s.pause = 0; s.music = 'gentle'; if (s.seconds > 1.4) s.seconds = 1.4; });
  else if (/said very fast/.test(f.text)) out.push(...[0.94, 0.88, 0.82].map((q) => (s) => { for (const l of s.lines || []) if (l.text.split(/\s+/).length > 5) l.slow = q; }));
  return out;
}
/** What a measured fault is, without its times and quotes, so that it can be found again after a repair. */
const keyOf = (f) => f.kind || f.text.replace(/"[^"]*"/g, '').replace(/\d[\d.:]*/g, '').replace(/\s+/g, ' ').trim();
/** Repairs everything a review left behind. First the studio itself does what it can measure, which costs nothing. Then the writer, if there is one, gets the
 * rest a few at a time, and every repair is looked at again before it counts. "voice" records lines that were reworded. */
export async function repairAll({ ep, from, engine, time, mix, ask, room, tell, signal, voice }) {
  const t0 = Date.now(), rec = { ...structuredClone(from), at: t0, why: '', code: undefined }, log = (t) => rec.log.push(t), check = () => { if (signal?.aborted) throw stopped(); }, c = document.createElement('canvas'); c.width = 270; c.height = 480; const g = c.getContext('2d', { alpha: false }); log('Repair all was pressed'); delete rec.waiting;
  let now = structuredClone(ep), count = 0; const newId = () => 'r' + t0.toString(36) + ++count, done = (f, shots) => rec.problems.push({ id: newId(), shots: shots || [], level: f.level || 'major', kind: f.kind ? 'animation' : f.who || f.prop !== undefined ? 'composition' : 'audio', what: f.text, should: '', seen: 'measured again, and it is gone.', state: 'fixed', tries: 1 });
  const walk = async (e, tl, a, b, step, say) => { const book = stageBook(), m = meter(); engine.size(270, 480, false); for (let t = a, i = 0; t < b; t += step, i++) { check(); g.setTransform(0.25, 0, 0, 0.25, 0, 0); engine.frame(g, e, tl, t); m.see(c, t); if (t > COVER && t < tl.outro) book.add(engine.look?.()); if (i % 4 === 0) { say?.((t - a) / (b - a)); await pause(); } } return { book, odd: m.faults(e, tl, cutsOf(engine, e, tl)), stage: staging(e, book), rows: m.rows.length }; };
  const measure = async (say) => { const tl = time(now), r = await walk(now, tl, 0, tl.total, 0.25, say); rec.scanned = r.rows; rec.stage = r.stage; rec.odd = r.odd; rec.heard = hear(now, tl, mix(now, tl)); return r; };
  const span = (tl, n) => [tl.shots[n - 1].start, tl.shots[n - 1].start + tl.shots[n - 1].dur], seenIn = (book, n) => book.S.get(n - 1)?.people || new Map();
  /** Tries one change after the other on a shot until its fault is gone. A change that hides somebody or brings another fault doesn't count. */
  const byItself = async (f) => {
    const n = f.shots[0], fine = f.kind ? 1 / 60 : 0.25, look = async (e) => { const tl = time(e), [a, b] = span(tl, n); return walk(e, tl, Math.max(a, f.kind ? 0 : COVER + 0.01), Math.min(b, tl.outro) - 0.01, Math.min(fine, (b - a) / 6)); }, all = (r) => [...r.stage, ...r.odd].map(keyOf), was = await look(now), had = all(was), key = keyOf(f), seen0 = seenIn(was.book, n);
    if (!had.includes(key)) return true; // already gone with another repair
    for (const change of remedies(now, was.stage.find((q) => keyOf(q) === key) || f)) { check(); const e = structuredClone(now); change(e.shots[n - 1]); if (same(e, now)) continue; const r = await look(e), has = all(r), people = seenIn(r.book, n); if (has.includes(key) || has.some((k) => !had.includes(k)) || [...seen0].some(([who, v]) => v >= 0.2 && (people.get(who) || 0) < 0.2)) continue; now = e; return true; }
    return false;
  };
  const measured = async () => {
    const tl = time(now), nOf = (t) => tl.shots.findLastIndex((s) => t >= s.start - 1e-6) + 1, film = [...(rec.film?.faults || []), ...rec.odd].filter((f, i, l) => f.t < tl.outro && l.findIndex((q) => q.kind === f.kind && nOf(q.t) === nOf(f.t)) === i).map((f) => ({ ...f, level: 'major', shots: [Math.max(1, nOf(f.t))] })), list = [...rec.stage, ...film]; let ok = 0;
    for (const [i, f] of list.entries()) { tell(`Repairing what was measured, ${i + 1} of ${list.length}`, 0.1 + (i / list.length) * 0.25); if (await byItself(f)) { done(f, f.shots); ok++; } }
    // The sound takes one mix for each round, so all its faults are tried together.
    const key = (f) => keyOf(f) + '|' + (f.shots || []); let left = rec.heard.faults; for (let go = 0; go < 3 && left.some((f) => remedies(now, f)[go]); go++) { tell('Repairing the sound', 0.36); await pause(); const e = structuredClone(now); for (const f of left) { const change = remedies(now, f)[go]; if (change) change(e.shots[f.shots[0] - 1]); } const heard = hear(e, time(e), mix(e, time(e))), still = new Set(heard.faults.map(key)), gone = left.filter((f) => !still.has(key(f))); if (!gone.length || heard.faults.length >= left.length) continue; now = e; rec.heard = heard; for (const f of gone) { done(f, f.shots); ok++; } left = heard.faults; }
    if (list.length + ok) log(`The studio repaired ${ok} of the faults it measured, and measured each one again`);
  };
  tell('Measuring the video', 0); await measure((p) => tell('Measuring the video', p * 0.1)); await measured();

  // The writer repairs what only somebody who can see understands.
  const question = async (prompt, images, word) => { try { return await ask(prompt, images, word); } catch (e) { if (signal?.aborted || e?.stopped) throw stopped(); if (['rate_limited', 'not_granted', 'bad_key'].includes(e?.code)) { rec.why = e.code === 'rate_limited' ? e.limit?.said || 'The writer is at its limit right now' : 'The writer isn\'t allowed to answer'; rec.code = e.code; } return null; } };
  const shotsOf = (p) => (p.shots.length ? p.shots : now.shots.map((_, i) => i + 1).filter((_, i, l) => i % Math.ceil(l.length / 6) === 0)); // something that is wrong all through is repaired where it shows
  const show = (e, shots, note, wide = 2) => { const tl = time(e); return sheets({ engine, ep: e, tl, list: moments(tl, cutsOf(engine, e, tl), Infinity, [], wide).filter((q) => shots.includes(q.shot + 1)), signal, note }); };
  const mend = async (batch, name, at0) => {
    for (let go = 0; go < REPAIRS; go++) {
      const open = batch.filter((p) => p.state !== 'fixed'); if (!open.length) return; check(); tell(name, at0); const shots = [...new Set(open.flatMap(shotsOf))].sort((a, b) => a - b).slice(0, 8), before = now, asked = open.map((p) => ({ ...p, shots: shotsOf(p), tries: go }));
      const a = await question(repairPrompt({ ep: now, shots, problems: asked, words: true }), await show(now, shots, ''), name); check(); if (rec.why) return; for (const p of open) p.tries++; if (!a) continue;
      let next; try { next = repaired(now, a, true); if (touched(now, next).length) { await voice?.(next); const tl = time(next); engine.size(540, 960, false); for (const n of touched(now, next)) { g.setTransform(0.25, 0, 0, 0.25, 0, 0); engine.frame(g, next, tl, tl.shots[n - 1].start + tl.shots[n - 1].dur / 2); } } } catch (e) { if (e?.lost || e?.stopped || signal?.aborted) throw e; continue; }
      const hit = touched(now, next); if (!hit.length) continue; const b = await question(checkPrompt({ ep: next, shots, problems: open }), [...await show(next, shots, ''), ...await show(now, shots, 'BEFORE · ', 1)], 'Checking the repairs'); check(); if (!b) { if (rec.why) return; continue; } // a repair nobody looked at doesn't go in
      const said = new Map(arr(b.checked || b).filter((q) => q?.id).map((q) => [String(q.id), q])), bad = new Set(), good = []; for (const p of open) { const q = said.get(p.id); if (!q) continue; p.seen = str(q.why, 200); p.back = q.now === 'worse'; if (q.now === 'worse') shotsOf(p).forEach((n) => bad.add(n)); else if (q.now === 'fixed') good.push(p); }
      now = bad.size ? hit.every((n) => bad.has(n)) ? before : undo(next, before, [...bad]) : next; if (bad.size) log('A repair made things worse and was taken back'); else log(`Repaired ${hit.length === 1 ? 'shot' : 'shots'} ${hit.join(', ')}`); for (const p of good) if (!shotsOf(p).some((n) => bad.has(n))) p.state = 'fixed'; rec.looks++; rec.frames += shots.length * 2;
    }
  };
  let todo = rec.problems.filter((p) => p.state !== 'fixed'); const start = now;
  if (ask) for (let round = 0; todo.length && !rec.why; round++) {
    const was = now, first = (p) => Math.min(...shotsOf(p)); todo.sort((a, b) => first(a) - first(b)); for (const p of todo) { p.state = 'open'; p.tries = 0; p.back = false; } const parts = Array.from({ length: Math.ceil(todo.length / BATCH) }, (_, i) => todo.slice(i * BATCH, (i + 1) * BATCH));
    for (const [i, part] of parts.entries()) if (!rec.why) await mend(part, `Repairing ${todo.length === 1 ? 'the problem' : todo.length + ' problems'}${parts.length > 1 ? `, part ${i + 1} of ${parts.length}` : ''}`, 0.4 + (0.4 * i) / parts.length);
    log(`${todo.filter((p) => p.state === 'fixed').length} of ${todo.length} problems repaired`); const diff = touched(was, now); if (!diff.length || rec.why) break;
    await measure((p) => tell('Measuring it again', 0.8 + p * 0.05)); await measured(); if (!rec.marks) break; const tl = time(now), [across, wide, rows] = [[2, 2, 2], [2, 3, 3], [4, 1, 3]].find(([a, , r]) => tl.shots.length <= room * a * r) || [5, 1, 4], list = moments(tl, cutsOf(engine, now, tl), Infinity, [], wide).filter((q) => q.shot < room * across * rows);
    const a = readReview(await question(reviewPrompt({ ep: now, tl, frames: list, heard: rec.heard, odd: rec.odd, slip: slips(now), stage: rec.stage, seen: new Map(), apart: true, after: diff }), await sheets({ engine, ep: now, tl, list, across, wide, rows, signal, tell: (p) => tell('Scoring the repaired video', 0.86 + p * 0.05) }), 'Scoring the repaired video'), tl.shots.length); check(); if (!a) { rec.why ||= 'The repaired video couldn\'t be scored again, so the scores are from before'; break; }
    rec.looks++; rec.frames += list.length; rec.marks = a.marks; rec.summary = a.summary; todo = a.problems.filter((p) => !repeats(p, rec.problems.filter((q) => q.state !== 'fixed'))).map((p) => ({ ...p, id: newId(), state: 'open', tries: 0 })); rec.problems.push(...todo); if (todo.length) log(`New: ${todo.length} ${todo.length === 1 ? 'problem' : 'problems'}`); if (round) break; // what a repair broke is repaired too, once
  }
  delete rec.film; delete rec.file; await measure((p) => tell('Measuring the last version', 0.93 + p * 0.06)); rec.scenes = [...new Set([...(from.scenes || []), ...touched(ep, now)])].sort((a, b) => a - b); rec.seconds = Math.round((Date.now() - t0) / 1000); return { ep: now, rec, changed: !same(ep, now) };
}

// ---------- the finished file ----------
/** Opens the file that will be handed over and compares it with the frames that were drawn, so it really is the checked version. */
export async function openFile(blob, m, total) {
  let input; try {
    input = new MB.Input({ formats: MB.ALL_FORMATS, source: new MB.BlobSource(blob) }); const v = await input.getPrimaryVideoTrack(), s = await input.getPrimaryAudioTrack(); if (!v || !s) return { ok: false, why: v ? 'The file has no sound' : 'The file has no picture' }; const long = await v.computeDuration(), heard = await s.computeDuration(); if (Math.abs(long - total) > 0.6 || Math.abs(heard - total) > 0.8) return { ok: false, why: 'The picture and the sound aren\'t equally long' };
    if (!(await v.canDecode())) return { ok: null, why: 'This device can\'t open the finished file to check it' }; const sink = new MB.CanvasSink(v, { width: 270, height: 480, fit: 'fill' }); let worst = 0, n = 0; for (const [t, want] of m.held) { const f = await sink.getCanvas(t + 0.001); if (!f) return { ok: false, why: `A frame is missing at ${at(t)}` }; worst = Math.max(worst, m.gap(m.small(f.canvas), want)); n++; }
    return worst < 16 ? { ok: true, frames: n } : { ok: false, why: 'The file doesn\'t show what was drawn' };
  } catch (e) { return { ok: null, why: 'The finished file couldn\'t be opened to check it' }; } finally { input?.dispose?.(); }
}
const faultsOf = (rec) => [...(rec.film?.faults || []).filter((f) => f.kind !== 'still'), ...[...(rec.heard?.faults || []), ...(rec.stage || [])].filter((f) => f.level !== 'minor')];
/** The score out of 10: the average of the marks, held down by whatever is still wrong. */
export function tally(rec) {
  const v = Object.values(rec.marks || {}).filter((x) => x !== null), left = rec.problems.filter((p) => p.state !== 'fixed'); if (!v.length) return null;
  return Math.min(Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10, left.some((p) => p.level === 'critical') ? 5.9 : left.some((p) => p.level === 'major') || faultsOf(rec).length ? 6.9 : 10);
}
/** Works out the end result. The studio decides this from the facts, not whoever gave the scores. */
export function decide(rec) {
  const v = Object.values(rec.marks || {}).filter((x) => x !== null), left = rec.problems.filter((p) => p.state !== 'fixed'), tech = faultsOf(rec); rec.score = tally(rec);
  rec.status = rec.score === null ? (rec.solo ? (tech.length || rec.file?.ok === false ? 'flagged' : 'checked') : 'unwatched') : !rec.why && rec.score >= PASS && Math.min(...v) >= LOWEST && !left.some((p) => p.level !== 'minor') && !tech.length && !rec.missed?.length && rec.file?.ok !== false ? 'passed' : 'flagged'; return rec;
}
