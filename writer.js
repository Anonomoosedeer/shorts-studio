// Asks Claude for ideas, scripts and changes, and checks everything that comes back, so a bad answer can't break a video.
import { styleOf } from './punch.js';
import { WORDS } from './town.js';
import { VOICES } from './voices.js';
import { SOUNDS, MUSIC } from './sound.js';
import { INK } from './manual.js';
import { HERO, describe } from './pack.js';
import { BUILT, VOCAB, cleanPlace, cleanAdded } from './design.js';
import { MOODS } from './moods.js';
import { ZOO, CREATURES, MONSTERS, PARTS, cleanCreature } from './creatures.js';
import { POWERS, POWER_NAMES } from './power-list.js';
import { FIGHTS, FIGHT_NAMES, FIGHT_HELP, isFight } from './fight-list.js';
import { cleanThing, THING_SHAPES, THING_FEEL } from './things.js';
import { STARTERS } from './starters.js';
import { HIDE } from './gold.js';
import { showIt, unshown, putOf, WEAR, PUT } from './show.js';
const SFX = Object.keys(SOUNDS), VO = Object.keys(VOICES), list = (a) => a.join(', ');
const str = (v, n, d = '') => (typeof v === 'string' || typeof v === 'number' ? String(v).replace(/\s+/g, ' ').trim().slice(0, n) : d);
const one = (v, a, d) => { const s = String(v ?? '').toLowerCase().trim(); return a.includes(s) ? s : a.find((x) => s && (s.includes(x) || x.includes(s))) || d; };
const num = (v, a, b, d) => (Number.isFinite(+v) && v !== null && v !== '' ? Math.max(a, Math.min(b, +v)) : d);
const hex = (v) => (/^#[0-9a-f]{6}$/i.test(v || '') ? v : undefined);
const nums = (v, n) => (Array.isArray(v) && v.length >= n && v.every((x) => Number.isFinite(+x)) ? v.map(Number) : undefined);
const arr = (v) => (Array.isArray(v) ? v : []);
const tidy = (o) => { for (const k in o) if (o[k] === undefined || o[k] === '' || (Array.isArray(o[k]) && !o[k].length && k !== 'actors' && k !== 'lines')) delete o[k]; return o; };

function cleanLines(v, ids) { return arr(v).slice(0, 5).map((l) => tidy({ who: ids.includes(l?.who) ? l.who : ids[0], text: str(l?.text, 260), whisper: l?.whisper ? true : undefined, gap: l?.gap === undefined ? undefined : num(l.gap, 0, 2.5), slow: l?.slow ? num(l.slow, 0.8, 1) : undefined })).filter((l) => l.text); }
const placeName = (v) => str(v, 28).toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
/** New places a story brings along, checked. A name the studio already has is left out, so its own version is used. */
export function cleanPlaces(o) { const out = {}; for (const [k, v] of Object.entries(o && typeof o === 'object' ? o : {}).slice(0, 6)) { const n = placeName(k), p = n && !WORDS.place.includes(n) && cleanPlace(v); if (p) out[n] = p; } return Object.keys(out).length ? out : undefined; }
/** New creatures and objects a story brings along, checked the same way. */
const cleanSet = (o, clean, taken, max) => { const out = {}; for (const [k, v] of Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).slice(0, max)) { const n = placeName(k), p = n && !taken.includes(n) && clean(v); if (p) out[n] = p; } return Object.keys(out).length ? out : undefined; };
export const cleanCreatures = (o) => cleanSet(o, cleanCreature, [...CREATURES, ...WORDS.thing], 6), cleanThings = (o) => cleanSet(o, cleanThing, [...WORDS.thing, ...CREATURES], 8);
const kindOf = (v, own = {}) => { const s = placeName(v); if (!s || s === 'person' || s === 'human') return undefined; if (own[s] || ZOO[s]) return s; return CREATURES.filter((k) => s.split(' ').includes(k) || s.includes(k)).sort((a, b) => b.length - a.length)[0]; };
function cleanPowers(v, ids, names) { const who = (x) => (ids.includes(x) ? x : names.includes(placeName(x)) ? placeName(x) : undefined); return arr(v).slice(0, 4).map((p) => { const power = one(p?.power, POWER_NAMES, null), by = who(p?.by); if (!power || !by) return null; const t = String(p.to ?? '').toLowerCase().trim(), to = who(p.to) || ([...WORDS.spot, 'sky', 'camera', 'away'].includes(t) ? t : undefined); return tidy({ power, by, to: to === by ? undefined : to, at: p.at === undefined ? undefined : num(p.at, 0, 0.9), end: p.end === undefined ? undefined : num(p.end, 0.1, 1), color: hex(p.color) }); }).filter(Boolean); }
/** A fight move needs somebody who does it and, except for a solo one, somebody else. Both have to be in the picture. */
function cleanFight(v, here) { if (!v || typeof v !== 'object') return undefined; const move = one(v.move, FIGHT_NAMES, null), by = here.includes(v.by) ? v.by : undefined, to = here.includes(v.to) && v.to !== by ? v.to : undefined; return move && by && (to || FIGHTS[move].solo) ? tidy({ move, by, to, at: v.at ? num(v.at, 0, 0.6) : undefined, slow: v.slow === false ? false : undefined, color: hex(v.color), color2: hex(v.color2) }) : undefined; }
const cleanWear = (v) => { const w = [...new Set(arr(v).map((x) => placeName(x).replace(/^moustache$/, 'mustache')).filter((x) => WEAR.includes(x)))].slice(0, 3); return w.length ? w : undefined; };
export function cleanShot(s, show, ep) {
  const ids = ep.cast.map((c) => c.id), base = { lines: cleanLines(s?.lines, ids), sound: SFX.includes(s?.sound) ? s.sound : undefined, pause: s?.pause === undefined ? undefined : num(s.pause, 0, 3), seconds: s?.seconds === undefined ? undefined : num(s.seconds, 0.6, 5) };
  if (show === 'town') {
    const actor = (a) => tidy({ who: a?.who, spot: one(a?.spot, WORDS.spot, 'center'), face: one(a?.face, WORDS.face, 'camera'), do: one(a?.do, WORDS.do, 'stand'), mood: one(a?.mood, WORDS.mood, 'happy'), on: ids.includes(a?.on) && a.on !== a.who ? a.on : undefined, back: a?.on && a?.back ? true : undefined, stay: a?.stay ? true : undefined, lift: a?.lift ? num(a.lift, -1.2, 7) : undefined, size: a?.size && +a.size !== 1 ? num(a.size, 0.12, 2.6) : undefined, depth: a?.depth ? num(a.depth, -6, 2) : undefined, wear: cleanWear(a?.wear), tag: str(a?.tag, 14) || undefined, tagColor: hex(a?.tagColor), then: a?.then ? tidy({ at: a.then.at === undefined ? undefined : num(a.then.at, 0.05, 0.95), do: a.then.do ? one(a.then.do, WORDS.do) : undefined, mood: a.then.mood ? one(a.then.mood, WORDS.mood) : undefined, face: a.then.face ? one(a.then.face, WORDS.face) : undefined, spot: a.then.spot ? one(a.then.spot, WORDS.spot) : undefined, poof: a.then.poof ? true : undefined, size: a.then.size ? num(a.then.size, 0.02, 2.2) : undefined, wear: cleanWear(a.then.wear) }) : undefined });
    const seen = new Set(); return tidy({ place: s?.place === 'my set' ? 'my set' : ep.places?.[placeName(s?.place)] ? placeName(s.place) : one(s?.place, WORDS.place, 'street'), time: one(s?.time, WORDS.time, 'day'), camera: one(s?.camera, WORDS.camera, 'group'), move: one(s?.move, WORDS.move, 'in'), focus: ids.includes(s?.focus) ? s.focus : undefined, effect: one(s?.effect, WORDS.effect, 'none'), crowd: s?.crowd ? num(s.crowd, 0, 8) : undefined, crowdDo: s?.crowdDo ? one(s.crowdDo, WORDS.do, 'stand') : undefined, crowdMood: s?.crowdMood ? one(s.crowdMood, WORDS.mood, 'flat') : undefined, crowdMess: s?.crowdMess ? true : undefined, crowdNear: s?.crowdNear ? num(s.crowdNear, -1, 1) : undefined, glow: s?.glow ? one(s.glow, WORDS.glow, 'green') : undefined, music: s?.music ? one(s.music, MUSIC, 'playful') : undefined, tight: s?.tight ? num(s.tight, 0.6, 1.3) : undefined, cut: s?.cut === false ? false : undefined, badge: s?.badge?.text ? tidy({ text: str(s.badge.text, 16), from: s.badge.from === undefined ? undefined : num(s.badge.from, -1e6, 1e6), to: s.badge.to === undefined ? undefined : num(s.badge.to, -1e6, 1e6), color: hex(s.badge.color) }) : undefined, actors: arr(s?.actors).filter((a) => ids.includes(a?.who) && !seen.has(a.who) && seen.add(a.who)).slice(0, 4).map(actor),
      fight: cleanFight(s?.fight, arr(s?.actors).map((a) => a?.who).filter((x) => ids.includes(x))), powers: cleanFight(s?.fight, arr(s?.actors).map((a) => a?.who).filter((x) => ids.includes(x))) ? undefined : cleanPowers(s?.powers, ids, arr(s?.props).map((p) => placeName(p?.thing))), props: arr(s?.props).slice(0, 5).map((p) => { const own = placeName(p?.thing), all = [...WORDS.thing, ...WORDS.animal], t = ep.things?.[own] || ep.creatures?.[own] ? own : one(p?.thing, all, null), live = ZOO[t] || ep.creatures?.[t]; return t && tidy({ thing: t, at: one(p.at, WORDS.at, 'right'), size: p.size ? one(p.size, WORDS.size, 'normal') : undefined, act: p.act ? one(p.act, WORDS.act, 'still') : undefined, color: hex(p.color), text: str(p.text, 28) || undefined, by: ids.includes(p.by) ? p.by : undefined, key: p.key ? true : undefined, how: ['head', 'mouth'].includes(p.how) ? p.how : undefined, put: putOf(p.put)?.join(' '), slide: p.put && p.slide ? true : undefined, hat: live ? hex(p.hat) : undefined, do: live && p.do ? one(p.do, WORDS.do) : undefined, mood: live && p.mood ? one(p.mood, WORDS.mood) : undefined }); }).filter(Boolean), ...base });
  }
  const names = Object.keys(ep.objects || {}); const at = (v) => (v === undefined ? undefined : num(v, 0, 1));
  return tidy({ fig: str(s?.fig, 30), draw: arr(s?.draw).filter((d) => names.includes(d?.object)).slice(0, 5).map((d) => tidy({ object: d.object, x: num(d.x, -200, 1200, 500), y: num(d.y, -200, 1000, 420), scale: num(d.scale, 0.08, 3, 0.7), rotate: num(d.rotate, -360, 360, 0), enter: ['pop', 'drop', 'slide'].includes(d.enter) ? d.enter : undefined, at: at(d.at), count: d.count ? num(d.count, 1, 24) : undefined, hide: arr(d.hide).map(String), show: arr(d.show).map(String) })),
    moves: arr(s?.moves).slice(0, 6).map((m) => tidy({ object: names.includes(m?.object) ? m.object : undefined, part: str(m?.part, 30), turn: m?.turn ? num(m.turn, -1080, 1080) : undefined, about: nums(m?.about, 2), slide: nums(m?.slide, 2), fade: m?.fade ? true : undefined, from: at(m?.from), to: at(m?.to), times: m?.times ? num(m.times, 1, 8) : undefined })),
    labels: arr(s?.labels).slice(0, 4).map((l) => tidy({ text: str(l?.text, 24), x: num(l?.x, 60, 940, 500), y: num(l?.y, 20, 780, 120), to: nums(l?.to, 2), at: at(l?.at), color: INK[l?.color] ? l.color : undefined, size: l?.size ? num(l.size, 34, 90) : undefined })).filter((l) => l.text), ring: nums(s?.ring, 3), arrows: arr(s?.arrows).slice(0, 3).map((a) => tidy({ line: nums(a?.line, 4), turn: ['left', 'right'].includes(a?.turn) ? a.turn : undefined, circle: nums(a?.circle, 3), at: at(a?.at), color: INK[a?.color] ? a.color : undefined })).filter((a) => a.line || a.turn),
    zoom: s?.zoom ? tidy({ x: num(s.zoom.x, 0, 1000, 500), y: num(s.zoom.y, 0, 800, 400), k: num(s.zoom.k, 1, 4, 1.6), from: at(s.zoom.from), to: at(s.zoom.to) }) : undefined, big: s?.big?.text ? tidy({ text: str(s.big.text, 16), sub: str(s.big.sub, 32) || undefined, y: s.big.y === undefined ? undefined : num(s.big.y, 0, 760) }) : undefined, stamp: str(s?.stamp, 16) || undefined, stampY: s?.stampY === undefined ? undefined : num(s.stampY, 60, 740),
    timeline: arr(s?.timeline).slice(0, 5).map((q) => ({ year: str(q?.year, 9), text: str(q?.text, 24) })), ...base });
}
function cleanObjects(o) {
  const out = {}; for (const k of Object.keys(o && typeof o === 'object' ? o : {}).slice(0, 26)) { const parts = arr(o[k]?.parts).slice(0, 12).map((p, i) => tidy({ id: str(p?.id, 30) || 'part' + i, about: nums(p?.about, 2), wobble: p?.wobble ? num(p.wobble, -90, 90) : undefined, shapes: arr(p?.shapes).slice(0, 80).map((s) => { const g = {}; if (typeof s?.d === 'string' && /^[\sMmLlHhVvCcSsQqTtAaZz0-9.,eE+-]+$/.test(s.d) && s.d.length < 4000) g.d = s.d; for (const [q, n] of [['circle', 3], ['ellipse', 4], ['rect', 4], ['line', 4]]) if (!g.d && nums(s?.[q], n)) g[q] = nums(s[q], n); if (s?.text) Object.assign(g, { text: str(s.text, 20), x: num(s.x, 0, 1000, 500), y: num(s.y, 0, 1000, 500), size: num(s.size, 16, 300, 60) }); if (!Object.keys(g).length) return null; return tidy({ ...g, fill: s.fill === 'none' ? 'none' : INK[s.fill] ? s.fill : hex(s.fill), tone: s.tone === undefined ? undefined : num(s.tone, 0, 0.75), lw: s.lw === undefined ? undefined : num(s.lw, 0, 60) }); }).filter(Boolean) })).filter((p) => p.shapes?.length); if (parts.length) out[str(k, 30)] = { parts }; } return out;
}
/** The thumbnail, checked: a picture of its own, or a moment of the story. Anything unusable is dropped, and then the studio picks one by itself. */
export function cleanCover(c, ep) {
  if (c?.from !== undefined && Number.isFinite(+c.from)) return { from: Math.round(num(c.from, 0, Math.max(0, ep.shots.length - 1))), f: num(c.f ?? 0.5, 0, 1) };
  if (ep.show !== 'town' || !c || typeof c !== 'object' || !arr(c.actors).length) return null; const q = cleanShot({ ...c, lines: [] }, 'town', ep); if (!q.actors?.length) return null; delete q.lines; return q;
}
export function cleanEpisode(e, show) {
  const ep = { show, ...(show === 'town' && e?.shown ? { shown: num(e.shown, 0, 99) } : {}), title: str(e?.title, 95) || 'Untitled', bigTitle: arr(e?.bigTitle).map((x) => str(x, 20)).filter(Boolean).slice(0, 2), accent: hex(e?.accent), music: one(e?.music, MUSIC, show === 'town' ? 'playful' : 'march'), captions: one(e?.captions, WORDS.captions, undefined), ...styleOf(e), description: typeof e?.description === 'string' ? e.description.slice(0, 900).trim() : '', hashtags: arr(e?.hashtags).map((h) => str(h, 28).replace(/[^\p{L}\p{N}_]/gu, '')).filter(Boolean).slice(0, 5) };
  const ids = new Set(); if (show === 'town') { ep.creatures = cleanCreatures(e?.creatures); ep.things = cleanThings(e?.things); if (!ep.creatures) delete ep.creatures; if (!ep.things) delete ep.things; } ep.cast = arr(e?.cast).slice(0, 8).map((c, i) => { let id = str(c?.id, 24).toLowerCase().replace(/[^a-z0-9]/g, '') || 'c' + i; while (ids.has(id)) id += i; ids.add(id); const b = { was: c?.id, id, name: str(c?.name, 24) || id, voice: VO.includes(c?.voice) ? c.voice : show === 'town' ? 'woman' : 'man', speed: c?.speed ? num(c.speed, 0.7, 1.4) : undefined, pitch: c?.pitch ? num(c.pitch, 0.7, 1.4) : undefined, file: /^[a-z0-9]{4,16}$/.test(c?.file || '') ? c.file : undefined, fast: c?.file && c.fast ? num(c.fast, 0.8, 1.5) : undefined }; if (show !== 'town') return tidy(b); return tidy({ ...b, kind: kindOf(c?.kind, ep.creatures), build: one(c?.build, WORDS.build, 'adult'), skin: hex(c?.skin) || one(c?.skin, ['light', 'peach', 'tan', 'brown', 'dark', 'deep', 'green', 'blue'], 'peach'), hair: one(c?.hair, WORDS.hair, 'short'), hairColor: hex(c?.hairColor), outfit: one(c?.outfit, WORDS.outfit, 'tee'), pattern: ['plaid', 'stripes', 'knit'].includes(c?.pattern) ? c.pattern : undefined, accent: hex(c?.accent), logo: WORDS.logo.includes(c?.logo) ? c.logo : undefined, top: hex(c?.top), bottom: hex(c?.bottom), shoes: hex(c?.shoes), hat: hex(c?.hat), eyes: hex(c?.eyes), extras: arr(c?.extras).filter((x) => WORDS.extra.includes(x)) }); });
  if (show === 'town') { ep.places = cleanPlaces(e?.places); if (!ep.places) delete ep.places; const dress = Object.fromEntries(Object.entries(e?.dress && typeof e.dress === 'object' ? e.dress : {}).filter(([n]) => ep.places?.[n] || WORDS.place.includes(n)).map(([n, d]) => [n, cleanAdded(d)]).filter(([, d]) => d)); if (Object.keys(dress).length) ep.dress = dress; if (e?.clean) ep.clean = true; if (e?.mute?.voice || e?.mute?.music) ep.mute = tidy({ voice: e.mute.voice ? true : undefined, music: e.mute.music ? true : undefined }); }
  if (!ep.cast.length) ep.cast = [{ id: 'host', name: 'Narrator', voice: 'man' }]; const map = new Map(ep.cast.map((c) => [c.was, c.id])); ep.cast.forEach((c) => delete c.was);
  const fixIds = (s) => { const f = (v) => map.get(v) ?? v; const q = structuredClone(s || {}); arr(q.lines).forEach((l) => l && (l.who = f(l.who))); arr(q.actors).forEach((a) => { if (a) { a.who = f(a.who); if (a.on) a.on = f(a.on); } }); arr(q.props).forEach((p) => p?.by && (p.by = f(p.by))); arr(q.powers).forEach((p) => { if (p) { p.by = f(p.by); if (p.to) p.to = f(p.to); } }); if (q.fight) { q.fight.by = f(q.fight.by); if (q.fight.to) q.fight.to = f(q.fight.to); } q.focus = f(q.focus); return q; };
  if (show === 'manual') { ep.objects = cleanObjects(e?.objects); ep.sources = arr(e?.sources).filter((s) => /^https?:\/\//.test(s?.url || '')).slice(0, 8).map((s) => ({ title: str(s.title, 110) || s.url, url: s.url })); }
  ep.shots = arr(e?.shots).filter((s) => s && typeof s === 'object').slice(0, 160).map((s) => cleanShot(fixIds(s), show, ep)).filter((s) => s.lines.length || s.actors?.length || s.props?.length || s.draw?.length || s.big || s.timeline);
  if (ep.shots.length < 3) throw new Error('The script came back too short. Try again.'); const cv = cleanCover(e?.cover?.place ? { ...fixIds(e.cover), lines: [] } : e?.cover, ep); if (cv) ep.cover = cv; return tidy(ep);
}

// ---------- how a story gets made ----------
// The rule test, the eleven beats with their shares, the seven twist kinds and the pace come from ViewGum's
// in-this-town-story skill (github.com/viewgum/in-this-town-story-skill, CC BY 4.0), reworded and fitted to this studio.
// The narrator says about 4.5 words a second (measured). Silent shots add a few seconds. "three" stays under the 3 minutes a YouTube Short may be.
export const SIZES = {
  short: { secs: '60', words: [220, 270], lines: '20 to 26', others: 'Two to six' },
  long: { secs: '90', words: [370, 430], lines: '34 to 42', others: 'Three to seven' },
  two: { secs: '120', words: [490, 550], lines: '44 to 52', others: 'Four to seven', deep: true },
  three: { secs: '150', words: [620, 680], lines: '56 to 66', others: 'Four to seven', deep: true },
};
export const isDeep = (len) => !!SIZES[len].deep;
const span = (len) => SIZES[len].words.join(' to ');
const RULE_TEST = `THE RULE: one sentence a child gets the first time, 8 to 12 words, starting "In this town,". You can SEE it happen to a body or a thing. It can go badly wrong, and you want to know how. It touches something every family has.`;
/** What the story is for. Everything else in the prompts serves this. */
const HEART = (deep) => `TELL A STORY. A rule is not a story, and neither is a list of tries. A story is somebody we like who wants one thing badly, and what it costs them to go after it. These come first:
- WANT. In the first ten lines we know what the narrator wants, and it hurts a little that they don't have it. "In eleven years, they've never had dinner together. Not once." Not "I wanted to help".
- THE NARRATOR STARTS IT. The trouble comes from something they did: a lie, a dare, a shortcut, a kind thing done the wrong way. Bad luck is never the reason.
- REAL DANGER. By the middle, somebody we love can be lost, right now, where we can see it: the ice cracks, the bus is coming, the last inch is going. A bad mark or an angry neighbour is not enough.
- ONE THING LEADS TO THE NEXT. Between any two moments you can say "and because of that" or "but then". Never "and then also". If two scenes could swap places, one of them doesn't belong.
- THE CHOICE. At the worst moment the narrator can save one thing they want by giving up another. They choose, fast, with their hands, not with a speech. That choice is what people remember.
- THE TURN. One thing we laughed at early on comes back and means something else, so the listener's stomach drops. Best of all: the person who looked weak, silly or cold was doing it out of love the whole time. Show it with one object or one line of talk, and make sure everybody gets it: the listener has to be able to say in one sentence what the narrator just found out.
- SHOW THE FEELING. "She didn't even yell at me. She just picked me up and held on tight" is stronger than "I was so scared".${deep ? `
THIS IS A LONGER EPISODE, so it is a BIGGER story, never a slower one:
- HALF WAY, A PLAN WORKS. One good moment. And because it worked, the same rule now does something far worse. The viewer thinks "oh no, of course".
- A SECOND PERSON wants something of their own that gets in the way, for a good reason. They change what happens, and they get their own small ending.
- ONE QUIET SCENE just before the end: two people, four lines, no jokes, the loudest thing in the story.
- About every 20 seconds a door closes, somebody finds out, or the danger takes a step nearer.` : ''}`;
const VOICE = (deep) => `THE VOICE. A kid tells you what happened to them, out loud, from start to finish, the way you'd tell a friend a really good true story. It FLOWS. That matters more than any single joke.
- WHOLE SENTENCES THAT HOLD HANDS. Most lines are one full sentence of 10 to 20 words, with who, what and why in it, joined with the words people really use: so, because, but, when, until, and then, which, even though. "I didn't want them to see the ducks, so I kicked my cushion into the pond and ran over to play."
- EACH LINE PICKS UP WHERE THE LAST ONE STOPPED. It answers what the listener is wondering right now, and it uses something from the line before: the same person, thing, place or moment. Whenever the place, the day or the person changes, say so in the line itself: "Then one Friday...", "When I got home...", "The next day...".
- NEVER CHOPPY. No strings of tiny sentences, no lists of fragments, no clues. "I ran for the fence. It was on fire. I ran for the goal. It sank." is wrong. "So I ran for the fence, but the grass behind it was already on fire." is right. A very short line is for somebody talking, or for the one moment in the story that deserves it.
- SAY WHAT HAPPENED. The listener hears it once, fast, and can't go back. They always know who, where, what just happened and why. Never hint at something and hope they get it.
- IT IS FUNNY BECAUSE IT IS TOLD STRAIGHT. The kid thinks all of this is normal. The joke is what the rule does to an ordinary person: "The mayor got so tired of climbing onto his desk that now he just lives up there."
- LET THEM TALK. ${deep ? 'Eight to fourteen' : 'Four to nine'} lines belong to other people, in the scene, while it happens. Two to eight words, right after the line that makes us wait for them: "I asked her what happened to them, and this is all she said." "It's fashion."
- STAY IN THE SCENE. Few places, and enough lines in each one for something to happen there.
- EXACT THINGS. A cushion with ducks on it, a Friday, a man inside the piano. Every one of them belongs to this story and isn't there just to be odd.
- Plain words. "He", "she" and "it" clearly mean somebody. A new person gets a name and who they are: "my big sister Dee".
- The voices can only talk. Never write laughing, screaming, humming or singing sounds. "Say sorry ten times", not "ten sorrys".
NEVER: "try one, try two", "turns out", "little did I know", "that's when I realized", "everything changed", "suddenly", "somehow", "magical", a moral, a dash inside a sentence, a dream, a stranger who knows the answer, a power nobody mentioned, a request to follow.`;
const TRUE_RULE = (deep) => `IT MAKES SENSE. A great story is simple, and nobody ever has to ask "wait, why?"
- One rule that always works the same way, one main person, one thing wanted, one danger. If the rule needs an "unless", pick a simpler rule.
- Everybody does things for a reason we have heard. If someone breaks the rule, hides something or runs somewhere, the line says why.
- What saves the day, and what the twist is about, is said clearly early on. Nothing new turns up at the end. When the answer comes, every earlier line still fits it.
- The big moment is one clear action you can see: he picks her up and runs. If it takes three sentences to say why it works, find a simpler one.
- You can tell the whole thing to a friend in ${deep ? 'seven' : 'five'} sentences, and the friend says "wait, no, what did he do?"`;
const BEATS = (deep) => `THE SHAPE. A guide, not a form. Put the number on every line as "beat".
1 The rule, as if it were normal. "In this town, ..." Under 13 words. No hello, no "I'm Milo", no "let me explain".
2 One line on how people live with it, so we understand it. Before the seventh second (about 30 words in), show one person or one fact that doesn't fit the rule. That is the question that keeps people watching, and it isn't answered before the turn.
3 Two or three people it has changed, each a little stranger.
4 Me and the person I love, and the one odd thing about them that we'll need later.
5 The thing I want, and why I can't have it. Around ${deep ? '15' : '25'}% of the way in it stops being only funny.
6 I do something about it, and it goes wrong. Before ${deep ? '30' : '40'}%.
7 It gets worse, three steps, each closer and bigger, talk in between.${deep ? `
7.5 Half way: the plan works, and because it worked, something far worse starts. Everything up to the idea is 7.5. The quiet scene ends it.` : ''}
8 The worst moment and the choice, around ${deep ? '70' : '65'}%.
9 What they do, and the turn. It nearly fails once. Then one beat of quiet.
10 The two people, after. One line of talk that shows what changed between them.
11 "Now ..." What the town is like today. An early joke comes back, changed. The last line is the best line: a laugh, or the rule again with one word different. Best of all, the first line could follow right after it, because the video plays again. Then stop.`;
const FINISH = `BEFORE YOU ANSWER, read it out loud in your head at full speed and be merciless:
- Between every two lines, ask what joins them. If the answer is nothing, rewrite the second one so it follows, or cut it.
- Pretend you have never heard this story. At which line would you ask "who?", "where?" or "why?" Put the answer in that line or the one before it.
- Two or more tiny sentences next to each other? Make them one good sentence.
- Find the two flattest lines and make them funnier or more exact, without making them harder to follow.
- Could a different kid have told it in the same words? Then it has no voice yet.
- Did your throat or your stomach do anything at beat 9? If not, the choice cost too little.`;
const FRESH = `WHAT EVERYBODY ELSE'S AI WRITES. In December 2026 we searched YouTube for rules like these and found page after page of the same Short: paying with memories, a day nobody remembers, photos that show tomorrow, one person too many in the count, knocks from under the floor, secrets that turn into rocks, letters from the future, a bell when you lie, being forgotten makes you disappear, numbers over people's heads, a door you must never open, swapping, freezing, shrinking or floating when you say or do something. If your idea is about time, memory, names, shadows, reflections, dreams, lies, secrets, numbers or doors, you are on that pile. Leave it, unless the PERSON and the TURN are something nobody has done. But a simple story that makes sense on an old rule always beats a confusing one on a new rule.
What is still fresh is small, homely and exact: a job, a chore, a kitchen thing, a bad habit, a neighbour, an animal with an opinion, something a real family argues about. "My dad stops his sentence in the same place every night" beats "in this town, time stops at midnight".`;
/** The series is about everything. Examples in these prompts, and places the studio happens to have, must not pull it to one subject. */
const ANYTHING = `ABOUT ANYTHING. The series has no favourite subject. Home, food, jobs, school, animals, weather, travel, machines, music, money, the sea, space, history, hospitals, holidays, monsters: all of it is open, and the stories should be spread over it. Examples in these instructions show how to think. They are never a hint what to write about. Sport, matches, contests and champions come up only when the creator asks for them. When the creator does name a subject, the story is truly about that subject.`;
const TWISTS = `THE TWIST is one of these, and it only uses what was already planted:
- The love nobody saw: somebody who looked cold, silly or weak has been paying the price for the narrator all along.
- The wording gap: the rule counts one thing, so somebody does the other thing.
- Backwards on purpose: the thing everybody avoids is what helps, this once.
- The weakness is the tool: what makes the narrator the odd one out is the only thing that works.
- The keeper is a victim: whoever runs the rule is stuck in it too.
- The cheat shown up: the one who was winning bent the rule, and a plain act beats him.
- The hand-over: the narrator ends up holding the thing that runs the town.`;
const say = (id) => { const e = STARTERS.find((s) => s.id === id); return e ? e.shots.flatMap((s) => s.lines || []).map((l) => l.who + ': ' + l.text).join('\n') : ''; }, told = (a) => a.map(([w, t]) => w + ': ' + t).join('\n');
const GOLD = (len) => `TWO FINISHED STORIES THAT ARE TOLD THE RIGHT WAY.${isDeep(len) ? ' Yours is longer, so it has the turn in the middle and the quiet scene as well.' : ''} Hear how every line follows from the one before, how the sentences are whole and joined up, and how something said early on (Grandma who never gives up, Rita looking at the empty steps) is what gets you at the end. Copy how they flow. They are examples of HOW to tell it and say nothing about WHAT to tell: never reuse their rules, subjects, people, objects, jokes or endings.

--- one
${say('ready-bus')}

--- two
${told(HIDE)}
---`;

// ---------- a plain check of a script, so weak lines get sent back ----------
const WEAK = [/^(try|attempt|plan|step) (number )?(one|two|three|four|[1-4]|[abc])\b/i, /\bturns out\b/i, /\blittle did (i|we|he|she|they)\b/i, /\bthat'?s when (i|we) (realized|learned|knew|understood)\b/i, /\bi (learned|realized) that\b/i, /\bfor the first time\b/i, /\beverything changed\b/i, /\bbest day (ever|of my life)\b/i, /\bnever been happier\b/i, /\bthe real (treasure|magic|gift|prize)\b/i, /\bwasn'?t (just|only)\b/i, /\bmoral of\b/i, /\b(part two|follow for|like and subscribe)\b/i, /\bit was (all )?(just )?a dream\b/i, /\b(suddenly|somehow|mysterious(ly)?|magical(ly)?)\b/i, /\b(something|it was|very|so) (strange|weird|odd)\b/i, /[—–]/, /\b(ha[ ,!.]*){3,}|\b(ha){3,}\b|\ba{4,}h*\b/i];
const CLOCK = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|ninety|hundred|thousand|once|twice|hours?|minutes?|seconds?|days?|weeks?|months?|years?|midnight|noon|o'clock|birthdays?)\b/i;
// A feeling said out loud, and a line that explains instead of tells.
const FELT = /\b(i|he|she|we|they) (was|were|felt|got|feel) (so |very |really |all )?(sad|happy|scared|afraid|worried|angry|mad|proud|lonely|nervous|excited|embarrassed|guilty|upset|glad)\b|\bi love (my|him|her|them)\b.*\bbecause\b/i, JOIN = /\b(so|because|but|and|when|until|then|which|who|while|after|before|if|even though|since|that)\b/i;
const SMALL = new Set('in this town the a an and but so of to is it its you your i my me he she they we his her their our at on for with if when every time now that never always be been do does get gets got'.split(' '));
const core = (t) => t.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter((x) => x.length > 2 && !SMALL.has(x)).map((x) => x.replace(/(ing|ed|es|s)$/, ''));
/** What is wrong with a script, in words the writer can act on. Empty when it passes. */
export function gradeScript(lines, { len = 'short', plants = [], length = true, mystery } = {}) {
  const L = lines.filter((l) => l?.text), out = [], add = (id, text) => out.push({ id, text }); if (!L.length) return [{ id: 'empty', text: 'There are no lines.' }];
  const all = L.map((l) => l.text).join(' '), count = (t) => t.split(/\s+/).filter(Boolean).length, total = count(all), sent = all.split(/(?<=[.!?…])["”']?\s+/).filter(Boolean), sizes = sent.map(count), mid = [...sizes].sort((a, b) => a - b)[sizes.length >> 1];
  const say = new Map(); L.forEach((l) => say.set(l.who, (say.get(l.who) || 0) + 1)); const share = Math.max(...say.values()) / L.length; let run = 0; const at = L.map((l) => { const s = run / total; run += count(l.text); return s; });
  if (!/^in this (town|world|school)\b/i.test(L[0].text)) add('rule', 'Line one has to be the rule and start with "In this town,".'); else if (sizes[0] > 14) add('rule', `The rule is ${sizes[0]} words long. Get it to 8 to 12.`);
  if (length) { const [a, b] = SIZES[len].words; if (total < a * 0.92) add('length', `It has ${total} words. It needs ${a} to ${b}: give the tries and the plants more room, don't pad.`); else if (total > b * 1.08) add('length', `It has ${total} words. Cut it to ${a} to ${b}.`); }
  if (mid > 19) add('pace', `The usual sentence is ${mid} words. Aim for about 13.`); const big = sent.find((s) => count(s) > 28); if (big) add('pace', `This sentence is too long to say in one breath: "${big.slice(0, 120)}"`);
  { const lead = [...say].sort((a, b) => b[1] - a[1])[0][0], mine = L.filter((l) => l.who === lead), parts = mine.flatMap((l) => l.text.split(/(?<=[.!?…])["”']?\s+/).filter(Boolean)), tiny = parts.filter((s) => count(s) <= 5), usual = parts.map(count).sort((a, b) => a - b)[parts.length >> 1], joined = mine.filter((l) => JOIN.test(l.text)).length / mine.length; // does it flow?
    if (mine.length > 9) { if (usual < 9 || tiny.length / parts.length > 0.22) add('choppy', `It is choppy: ${tiny.length} of the narrator's ${parts.length} sentences are five words or less, like "${tiny.slice(0, 3).join(' ').slice(0, 110)}" Join them into whole sentences of 10 to 20 words that say who, what and why.`); if (joined < 0.5) add('joined', `Only ${Math.round(joined * 100)}% of the narrator's lines have a joining word (so, because, but, when, until, then, and), so it sounds like separate facts. Show how each line follows from the one before.`); } }
  if (mystery !== undefined) { const at0 = mystery?.askedLine, i = +at0 - 1, j = +mystery?.answeredLine - 1; if (!L[i] || !L[j]) add('mystery', 'Say which line plants the thing that doesn\'t add up, and which line answers it.'); else { if (at[i] > 0.45) add('mystery', `The odd thing that pays off at the end only turns up ${Math.round(at[i] * 100)}% of the way in. Hide it in a joke in the first third.`); if (at[j] < 0.6) add('mystery', `The mystery is answered ${Math.round(at[j] * 100)}% of the way in, and then there is nothing left to wait for. Hold it back until about 70 to 85%.`);  } }
  { const open = L.map((l) => (l.text.toLowerCase().match(/[a-z']+/) || [''])[0]); let k = 0; for (let i = 0; i < open.length; i++) { let n = 1; while (open[i + n] === open[i]) n++; if (n > 3) { k = i; add('openers', `Lines ${i + 1} to ${i + n} all start with "${open[i]}". Start at least one of them another way.`); break; } } void k; const me = open.filter((x) => x === 'i').length / L.length, so = open.filter((x) => x === 'so').length / L.length; if (L.length > 14 && me > 0.36) add('openers', `${Math.round(me * 100)}% of the lines start with "I". Start some with the other person, the thing or the moment.`); if (L.length > 14 && so > 0.28) add('openers', `${Math.round(so * 100)}% of the lines start with "So". Join them another way.`); }
  { const vague = L.filter((l) => /\b(some(one|body|thing)|stuff|things|a (man|woman|lady|guy|person)|people)\b/i.test(l.text)); if (L.length > 14 && vague.length / L.length > 0.2) add('exact', `${vague.length} lines talk about "somebody", "people" or "something". Give at least half of them a name or an exact thing, like: "${vague[0].text.slice(0, 90)}"`); }
  const others = L.filter((l) => l.who !== [...say].sort((a, b) => b[1] - a[1])[0][0]).length; if (L.length > 14 && others < 4) add('voices', `Only ${others} lines belong to other people, so it is told about instead of happening. At the moments that matter, let them talk, short and in their own way.`);
  if (share < 0.6) add('chat', `Only ${Math.round(share * 100)}% of the lines belong to the narrator, so it plays like a chat. Give the narrator more of the story.`);
  { const told = L.filter((l) => FELT.test(l.text)); if (told.length > 1) add('felt', `${told.length} lines name a feeling, like "${told[0].text.slice(0, 90)}" Cut the word and show what the person did.`); }
  for (const l of L) { const w = WEAK.find((r) => r.test(l.text)); if (w) add('stock', `Stock phrase, say it a fresh way: "${l.text.slice(0, 120)}"`); }
  const first = new Set(core(L.slice(0, 2).map((l) => l.text).join(' '))), end = L.slice(-3).map((l) => l.text).join(' '); if (!core(L.slice(-6).map((l) => l.text).join(' ')).some((x) => first.has(x) || core(L.slice(0, Math.ceil(L.length * 0.4)).map((l) => l.text).join(' ')).includes(x))) add('circle', 'The ending never comes back to anything from the start. Bring back the rule or an early joke, changed.'); if (count(L[L.length - 1].text) > 18) add('circle', 'The last line is too long. About 12 words.');
  const where = (n) => { const i = L.findIndex((l) => +l.beat >= n); return i < 0 ? null : at[i]; }, deep = isDeep(len), six = where(6), half = deep ? where(7.5) : null, eight = where(8), [lo, hi] = deep ? [0.15, 0.38] : [0.22, 0.5]; if (six !== null && (six < lo || six > hi)) add('shape', `The trouble starts ${Math.round(six * 100)}% of the way in. Move it to ${deep ? '25 to 30' : '35 to 40'}%${six > hi ? ': get there faster' : ': let us like somebody first'}.`); if (half !== null && (half < 0.4 || half > 0.6)) add('shape', `The turn in the middle (beat 7.5) ${half >= eight - 0.01 ? 'is missing' : 'comes ' + Math.round(half * 100) + '% of the way in'}. Half way through, a plan has to work, and because it worked the same rule makes a bigger problem.`);
  if (eight !== null && (eight < (deep ? 0.55 : 0.48) || eight > (deep ? 0.84 : 0.8))) add('shape', `The worst moment and the choice come ${Math.round(eight * 100)}% of the way in. Move it to about ${deep ? 70 : 65}%.`);
  { const n = L.filter((l) => +l.beat <= 2).length; if (n > 4) add('setup', `The rule takes ${n} lines to explain. Say it in one, explain it in one more at most, and then show it happening to somebody.`); }
  for (const q of plants) { const k = core(String(q?.word || q || ''))[0]; if (!k) continue; const hit = L.map((l, i) => (core(l.text).includes(k) ? at[i] : -1)).filter((x) => x >= 0); if (!hit.some((x) => x < 0.45)) add('plant', `"${q.word || q}" is never planted in the first part.`); else if (!hit.some((x) => x > 0.55)) add('plant', `"${q.word || q}" is planted and never pays off.`); }
  return out;
}
const SAFE = 'Keep it suitable for everyone, from about age 9 up. Monsters can be huge and make people run, but nobody is hurt or bleeds. No real people as characters, no brands, no characters from films, shows or games, no guns, nothing scary enough to upset a child. Everything must be original.';
// Puts the series' main character in as the narrator, whatever the writer called them.
export function withHero(story) { const k = Math.max(0, story.cast.findIndex((c) => c.id === HERO.id || c.name === HERO.name) >= 0 ? story.cast.findIndex((c) => c.id === HERO.id || c.name === HERO.name) : story.cast.findIndex((c) => c.voice === HERO.voice)); return { ...story, cast: story.cast.map((c, i) => (i === k ? { ...HERO, id: c.id } : c)) }; }
/** Ten ideas. Each has to make somebody ask a question they can't leave alone. */
const KINDS = `- Somebody always does one odd little thing, and the reason is a kindness.
- Everybody is sure who the villain is, and everybody is wrong.
- A thing in the house or the street doesn't do what all the others do. It is waiting for something.
- The narrator breaks the rule by accident in the first ten seconds, and has until a set time to put it right.
- A tiny legal argument: the exact words of the rule are used against the person who wrote it.
- The worst thing anybody can do here is the only thing that will help today.
- Two people who aren't speaking, and a rule that keeps pushing them together.
- The most useless person in town turns out to be holding the whole place up.
- A rescue, a delivery or a surprise where the plan fails in a new way every ten seconds.
- An animal understands the rule better than the mayor does.
- Everybody has a power, and yours is the useless one. The rule says how people get theirs, and the uselessness is what helps.
- A monster comes to town, everybody is sure what it wants, and it wants something small and homely.
- Two neighbours, two shops or two sisters who have been at it for years. The one who gives in first turns out to have won.
- Everybody's power follows one strange rule, and a rival who seems impossible to beat has never noticed what it costs.`, TOWN_KINDS = 'Each of the ten uses a different one of these as its engine, so no two feel alike:\n' + KINDS;
/** What the writer works on by itself: always its own idea, each time on another engine. */
export const ownIdea = (n) => { const k = KINDS.split('\n').map((x) => x.replace(/^- /, '')); return `your own strongest original rule, one nobody would think of in the first minute. Build it on this: ${k[(n * 5 + 2) % k.length]}`; };
const GEAR_KINDS = `Spread the ten over these, at least six different ones:
- It does a job you'd never guess from looking at it.
- It was hidden in plain sight, on purpose.
- An accident made it, and the accident is the story.
- It worked so well that it caused a disaster, or a fortune, or a new law.
- A word or habit you used this week comes from it.
- The person who used it is not who you'd expect.
- Everybody tells one story about it, and the museum says that story is wrong.
- It was made for an animal.`;
export function ideasPrompt(show, topic, titles, search) {
  const town = show === 'town';
  return `You find ideas for ${town ? 'a Shorts and TikTok series of blocky 3D stories. Each one starts "In this town," and gives one odd rule that everybody there treats as normal.' : 'a faceless Shorts and TikTok channel about strange, clever old things, drawn like an old printed manual. Any trade and any time: sailors, miners, doctors, telegraph offices, kitchens, farms, railways, explorers, lighthouses, theatres, prisons, post offices, wartime field kit. Pick the obscure over the famous. Each video takes ONE real object with one odd detail and shows how it works. No guns, gun parts, ammunition or bombs.'}

${topic ? 'The creator wants something about: ' + topic + '\n' : ''}${titles.length ? 'Already made on this channel, so don\'t repeat them: ' + titles.join('; ') + '\n' : ''}
${town ? `${ANYTHING}

${HEART(false)}

${TRUE_RULE(false)}

${FRESH}

${TOWN_KINDS}

Used up as well: porch lights with secret meanings, rain that follows one person, a lost-and-found for things you haven't lost yet, a statue that moves at night, a goose as mayor, the sun on a rope, the last cookie, never saying goodbye, returning a bad day, a limited number of steps or words, roads that roll up at night, owning what you point at, hiccups that skip time, trophies for being proud, everything you finish disappearing.` : `THE TEST. Say the hook to a bored 12 year old at a bus stop. If they don't say "wait, what?", drop it.
- The hook is ONE true sentence with a picture in it, under 14 words, and it sounds like it can't be true: "These little sticks burned down Parliament." "This teacup has a shelf in it, for your moustache." "There's no envelope. The letter is the lock."
- Not "the strange history of", not "you won't believe", not a question.
- There has to be a second surprise after the hook is explained. An object with only one fact is a caption, not a video. Look for who used it, what went wrong, and what is left of it today.
- Real names, numbers and dates beat adjectives.

${GEAR_KINDS}

Done to death, so avoid them: the leech storm alarm, snow goggles, the knocker-up, candle clocks, the P-38 can opener, escape maps in playing cards or board games, the escape button compass, the Roman dodecahedron, plague doctor masks, coffin bells, vampire kits, the pigeon camera, the cat piano, the Antikythera mechanism. Covered already in this studio: tally sticks, the canary cage with an oxygen tank, the lion throne, incense clocks, stick charts, Greenland's wooden maps, Apollo rope memory, the Wardian case, locked letters, mercury lighthouse lenses, moustache cups, Lethbridge's barrel, boots for turkeys.`}

HOW TO WORK. Think of thirty in silence. Cross out every one you have seen before, every one another writer would think of in the first minute, and every one where you can guess the end from the start. Cross out every one that needs a side explanation. Keep the ten that make you want to know, and write each one so a ten year old gets it in one read.
${search ? (town ? 'Then search the web to see whether each one has been done as a Short. A used rule is fine if the person and the turn are new. Drop the ones whose turn has been done.\n' : 'Then search the web. For each one, find at least two good sources (a museum, a patent, an archive, a serious history site) that back up the odd detail, and check whether the popular version of the story is a myth. If it is, the myth is the better video. Drop anything you can\'t back up.\n') : (town ? '' : 'You can\'t search here, so only use objects you are certain are real and well documented.\n')}${SAFE}

Reply with only a JSON array of 10 objects, best first: ${town ? `{"title": "under 60 characters. The thing that doesn't add up, or the person, never the rule, with two emoji", "question": "the one thing the viewer needs to know, as a question a kid would ask, under 14 words", "pitch": "the rule, starting In this town, under 14 words", "clue": "what is in plain sight early on, and where it hides", "want": "who the narrator loves and what they want so badly, under 16 words", "twist": "the early joke that turns out to mean something else, in plain words, under 24 words", "climax": "the danger, and what the narrator gives up to stop it, under 30 words"` : `{"title": "under 60 characters, plain and odd", "hook": "the first spoken line, under 14 words", "pitch": "what it is and the odd detail, in one plain sentence", "twist": "the second surprise, the one that makes somebody tell a friend, under 24 words", "sources": [{"title": "...", "url": "https://..."}]`}, "closest": "${search ? 'the most similar video you found, or \\"nothing close found\\"' : ''}"}`;
}
const LINES = `"lines": [{"who": cast id, "text": "what is said", "whisper": true or leave out, "gap": seconds of silence before it (leave out unless a pause makes the joke)}]`;
const TOWN_SHOTS = (more = []) => `"shots": [{
   "place": one of ${list([...more, ...WORDS.place])}, "time": one of ${list(WORDS.time)},
   "camera": one of ${list(WORDS.camera)}, "focus": cast id (for mid and close), "move": one of ${list(WORDS.move)},
   "effect": one of ${list(WORDS.effect)}, "crowd": 0 to 8 townspeople, "crowdDo": one of the "do" words (they all do it together), "crowdMood": a mood,
   "glow": only for the place "signal" (the inside of a crossing light): ${list(WORDS.glow)}, "badge": {"text": "LIVES", "from": 3, "to": 2} (a big counter at the top, when the rule can be counted), "music": change the music from here on, "cut": false (keep one picture for the whole shot; longer shots are otherwise cut into closer pictures for you),
   "actors": [{"who": cast id, "spot": one of ${list(WORDS.spot)}, "face": one of ${list(WORDS.face)}, "do": one of ${list(WORDS.do)}, "mood": one of ${list(WORDS.mood)}, "then": {"do": ..., "mood": ..., "poof": true, "spot": a new spot, "size": 0.3 to 2} (a change when the last line starts, or at "at": 0.1 to 0.9 of the shot. "poof" hides it in a cartoon cloud, "spot" makes them reappear somewhere else, "size" makes them grow or shrink with a bounce, "wear" makes something pop onto their face or head. Leave out what doesn't change), "wear": [any of ${list(WEAR)}] (on their face or head, leave out otherwise; somebody who got one in "then" keeps it here in every later shot), "tag": "NAME" (a label over the head, first time we meet them), "on": cast id (carried in that person's arms, with "do": "sit"; add "back": true for a piggyback ride), "size": 0.12 to 2.6, only for somebody the story has made smaller or bigger than they were (put it in every shot they are in while it lasts; "then" changes it from there)}],
   "props": [{"thing": one of ${list(WORDS.thing)} ("ball" is a striped beach ball), or an animal: ${list(WORDS.animal)}, "at": one of ${list(WORDS.at)}, or "by": cast id to put it in their hands (add "how": "head" to put it on their head, or "how": "mouth" to pull it over their mouth), or "put": "under bed" (${PUT.join(", ")} + a thing in this shot or in the room: under bed, under pillow, in box, on fridge, behind door; add "slide": true to see it being pushed there), "size": one of ${list(WORDS.size)}, "act": one of ${list(WORDS.act)}, "color": "#hex", "text": "words on a sign, poster, book, box, paper, counter or tombstone", "hat": "#hex", "do": a do word, "mood": a mood (these three only for an animal or a monster)}],
   "powers": leave out, or [{"power": one of the powers, "by": cast id (or a creature in "props"), "to": cast id, a "thing" in this shot, a spot, or "sky" (who or what it is aimed at, or where they race or teleport to), "at": 0 to 0.9 (when it starts, 0.1 if you leave it out), "end": 0.1 to 1 (when it stops; leave out to keep going), "color": "#hex" (leave out for its usual colour)}],
   "fight": leave out, or {"move": one of ${list(FIGHT_NAMES)}, "by": cast id, "to": cast id, "color": "#hex" (the light of "by"), "color2": "#hex" (the light of "to", in "beam clash", "air battle" and "face off")},
   ${LINES}, "sound": one of ${list(SFX)}, "pause": seconds held after the last line (0.2 is normal, up to 1.2 for a joke or a feeling)
 }]
`;
const CAPTION_HELP = `"one word" (each word pops up big, white and black-edged at the moment it is said: the usual choice, because most people watch without sound), "pop" (a few words that jump in, for quick funny stories), "box" (a coloured box moves from word to word), "comic" (a yellow comic book strip, for fights and superheroes), "neon" (glowing words, for night, space and magic), "type" (typed out, for mysteries) or "none" (nothing on the picture: only for a slow, quiet story that lives on its pictures)`;
const TOWN_HEAD = () => `{
 "title": "In this town, ... (the twist or the person, not the rule, under 70 characters)", "bigTitle": ["LINE ONE", "LINE TWO"] (2 to 4 words in all, shown huge for the first 3 seconds, under 14 characters a line), "accent": "#hex",
 "music": one of ${list(MUSIC)}, "captions": ${CAPTION_HELP},
 "description": "2 or 3 short lines that don't give away the twist, ending in a question", "hashtags": ["inthistown", "story", "animation"],
 "cast": [{"id": "short id", "name": "...", "voice": one of ${list(VO)}, "build": one of ${list(WORDS.build)}, "kind": leave out for a person, or one of these creatures: ${list(WORDS.animal)}, or a short plain name of your own for a creature the story needs and the list doesn't have ("sock monster"), which the studio then builds, "skin": light, peach, tan, brown, dark, deep, "hair": one of ${list(WORDS.hair)}, "hairColor": "#hex", "outfit": one of ${list(WORDS.outfit)}, "logo": one of ${list(WORDS.logo)} or leave out, "accent": "#hex" (second colour for plaid, stripes, sweater), "top": "#hex", "bottom": "#hex", "shoes": "#hex", "eyes": "#hex", "extras": any of ${list(WORDS.extra)}}],`;
export const TOWN_SHAPE = (more) => `${TOWN_HEAD()}
  ${TOWN_SHOTS(more)}
}`;
const STORY_SHAPE = (deep) => `${TOWN_HEAD()}
 "plants": [{"word": "one plain word spoken early and again late"}],
 "mystery": {"question": "what the early joke is hiding", "askedLine": number of the script line where we first laugh at it, counting from 1, "answeredLine": number of the line where it comes back and means something else},
 "script": [{"beat": 1 to 11${deep ? ', and 7.5 from the turn in the middle until the idea' : ''}, "who": cast id, "text": "one spoken line, for the narrator a whole sentence that follows from the line before", "see": "what the picture shows, under 12 words"}]
}`;
const heroNote = () => `The narrator is always the series' one main character: {"id": "kid", "name": "${HERO.name}", "voice": "town narrator"}. ${describe(HERO)} Put him in the cast exactly like that, on screen often, and give nobody else a red hoodie or the voice "town narrator".`;
// Everybody the studio can put on screen, so stories don't keep coming back to the same four people.
const TOWNSFOLK = `CAST WIDELY. The studio has over eighty different people. Pick whoever makes this story funnier, and don't fall back on Mom, the teacher, the mayor and the baker every time: a kid from class, a little sister, a big brother, a baby, a best friend, a rival, a dad, a grandpa, a grandma, an uncle, a nurse, a professor, a detective, a reporter, a judge, a librarian, a lifeguard, a rock musician, a painter, a cowboy, a park ranger, a zookeeper, a janitor, a plumber, a bus driver, a waiter, a banker, a police officer, a firefighter, a farmer, a coach, a mailman, a pirate, a queen, a king, a knight, a wizard, an astronaut, a harmless burglar. Put the job in the name ("Detective Finn", "Nurse Bo", "the bus driver"), so that the right person is given the part. Mix ages, and girls and boys, and women and men.`;
// ---------- places: use one that fits, or design a new one ----------
const PLACE_IS = { street: 'suburban road with houses', yard: 'front yard of a house, picket fence', park: 'pond, bandstand, trees', hill: 'grassy hilltop over town', woods: 'forest path', beach: 'sand, sea, palms', shop: 'grocery and general store', classroom: 'blackboard and desks', bedroom: "a kid's blue bedroom with a bed", kitchen: 'home kitchen', office: "mayor's office with books and a flag", stage: 'theatre stage with red curtains', crossing: 'zebra crossing in front of shops', signal: 'inside a crossing light', cottages: 'village square with old cottages and a well', pool: 'swimming pool behind a house', lake: 'lake with a dock and a log cabin', 'frozen lake': 'the same lake in snow and ice', 'school hallway': 'lockers and notice boards', 'living room': 'fireplace, sofa, bookcase', 'pink bedroom': "a little girl's pink bedroom" };
const PLACE_LIST = () => WORDS.place.map((n) => `- ${n}: ${PLACE_IS[n] || BUILT[n]?.about || ''}`).join('\n');
export const DESIGN = () => `HOW TO DESIGN A NEW PLACE. The people stand in the middle, at x -2 to 2 and z -2 to 1, and are about 2.3 tall. The camera looks at them from the front (from +z towards -z) in a tall phone frame, close up. x goes right, z goes away from us as it gets more negative, y is up.
- WHAT MOST SHOTS SHOW: at the back wall only x -2 to 2 and y 0 to 5, at z -6 x -3 to 3, at z -12 x -5 to 5. Two people cover x -2 to 2 up to y 2.4 on the left and y 3.2 on the right. So what tells us where we are goes HIGH, at y 2.5 to 4.6 and x -1.8 to 1.8, or in the gap between them at x -0.6 to 0.2. Anything only at x -3 or 3, or low behind them, is almost never seen.
- Fill the back: the three or four things that make anybody say "oh, that's a ..." in half a second go right behind the people. Put the biggest one in the middle or just off it. Then small details, then what is far away.
- Indoors the back wall is at z -2.75, so furniture goes at z about -2.4 and stands with its back to the wall. "deep": 3 moves the wall 3 further back for a big hall, and then big things can go at z -4 to -5. Outdoors, near things go at z -2.5 to -5, middle ones at -6 to -12, far ones at -14 to -25.
- 10 to 25 pieces and up to 30 blocks. One sign with one short word is plenty. No real brands, logos or characters.
- ONE COLOUR WORLD FOR EACH PLACE. Pick one strong colour for the walls and a darker one of the same family for wood, ceiling and floor, then one small bright accent. Burnt orange plaster with dark shiny wood. Dark brick with slate-blue roofs. Navy with gold. Two places in one story never share a colour, so a viewer knows where we are at once. No white or beige rooms.
- Light comes from things you can see: a "bell lamp", a lantern, a lit window, a "strip light". Put two or three in every indoor place. "mood" sets the light of the whole room.
- "blocks" are for what the pieces don't have: a ship's wheel, a giant pie, a whale's ribs. "at" is the middle of the block's underside, tilted or not. "size" is width, height, depth before it is tilted: a round window is a flat cylinder with "tilt": [90, 0]. "count" with "step" repeats it in a row.
{"about": "what it is, under 12 words", "inside": true or false,
 inside only: "mood": one of ${Object.entries(MOODS).map(([k, v]) => `${k} (${v.about})`).join(", ")}, "wall": "#hex", "wallKind": one of ${list(VOCAB.WALL)}, "floor": "#hex", "floorKind": one of ${list(VOCAB.FLOOR)}, "panels": "#hex" for wood panels on the lower wall or leave out, "beams": "#hex" for ceiling beams or leave out, "ceiling": "#hex" and "trim": "#hex" when it is no ordinary room (a cave, a whale, a spaceship), "window": none, left, middle or right, "curtain": "#hex", "deep": 0 to 8, "top": ceiling height 4.4 to 9,
 outside only: "ground": one of ${list(VOCAB.GROUND)}, "groundColor": "#hex" or leave out, "path": one of the grounds or leave out, "pathWide": 1 to 9, "blades": false for short grass like a pitch, "backdrop": one of ${list(VOCAB.BACK)}, "high": 2 to 26 if they stand on a deck, roof or ship that far above the ground, "deck": "#hex", "deckKind": one of the grounds, "deckWide": 4 to 16, "sky": "space" or leave out,
 "pieces": [{"use": "piece name", "x": 0, "z": -4, "y": 0 or leave out, "turn": degrees or leave out, "size": 0.3 to 3 or leave out, "color": "#hex", "color2": "#hex", "text": "words on it", "count": how many in a row, "gap": how far the middle of each one is from the middle of the next, at least as wide as the thing}],
 "blocks": [{"shape": one of ${list(VOCAB.SHAPES)}, "feel": one of ${list(VOCAB.SURF)}, "color": "#hex", "size": [w, h, d], "at": [x, y, z], "turn": degrees, "tilt": [forward, sideways], "count": 1, "step": [x, y, z]}]}
PIECES: ${VOCAB.pieces()}.
AN EXAMPLE, "bakery": ${JSON.stringify(BUILT.bakery)}`;
const POWER_LIST = () => POWER_NAMES.map((n) => `- ${n}: ${POWERS[n][0]}`).join('\n');
const POWER_HELP = () => `POWERS, for "powers" in a shot. Light, sound, the hero's pose and the reaction of whoever is hit come with them, so leave both people on "do": "stand" and pick the moods.
${POWER_LIST()}
- One power fills a shot. Two only when they meet, like fire against a "shield" or a "golden vortex" (the one that stops it has "at": 0.05).
- The hero and the target stand at "left" and "right", with "camera": "group" and "cut": false. Give it at least 1.2 seconds. Follow it with a "face" shot of somebody who saw it.
- The same person's power always looks the same: same power, same "color".
- "frost spread" shows cold that creeps up on somebody: give that shot 2 seconds or more. "ice" is the quick way to freeze somebody.
- "lightning ring" makes a thing look precious or dangerous: put the thing in "props" and its name in "to".
- "chain lightning" is for one against many: it hits everybody in the shot except the one who throws it, the crowd too.
- Somebody who gets a power for the first time gets "power up" in the shot before.
- "night" or "sunset" makes powers glow more. "low" makes a hero or a monster look big.

${FIGHT_HELP()}`;
const range = (k) => ({ tall: '0.3 to 9 (a person is 2.6)', long: '0.6 to 2', legs: '0.3 to 2', neck: '0 to 2', chunk: '0.5 thin to 1.9 fat', head: '0.5 to 1.9', snout: '0 flat face to 1.7 crocodile', eyeSize: '0.5 to 2', wingSize: '0.4 to 2', tailLong: '0.4 to 1.8', armLong: '0.5 to 1.9', armWide: '0.6 to 2', shoulders: '0.7 to 1.7' })[k];
/** How to describe a creature or an object nobody has built yet. */
export const MAKING = () => `HOW TO DESIGN A NEW CREATURE. Start from the outline: a viewer has to know what it is from its shadow. Then one odd thing, two or three strong colours, and a face that can act. No characters from films, shows or games.
{"about": "what it is, under 12 words", "body": one of ${Object.entries(PARTS.body).map(([k, v]) => `"${k}" (${v})`).join(', ')}, ${['tall', 'long', 'legs', 'neck', 'chunk', 'head', 'snout', 'eyeSize', 'wingSize', 'tailLong', 'armLong', 'armWide', 'shoulders'].map((k) => `"${k}": ${range(k)}`).join(', ')} (1 is normal for the ones you leave out),
 "skin": one of ${list(PARTS.skin)}, "pattern": one of ${list(PARTS.pattern)}, "color": "#hex", "color2": "#hex" for the pattern, "belly": "#hex", "face": "#hex", "muzzle": "#hex", "limbs": "#hex", "accent": "#hex" for horns, claws and what grows on the back, "glow": "#hex",
 "shape": head, one of ${list(PARTS.shape)}, "eyes": 0 to 8, "eye": one of ${list(PARTS.eye)}, "eyeColor": "#hex", "mouth": one of ${list(PARTS.mouth)}, "beak": "#hex", "ears": one of ${list(PARTS.ears)}, "horns": one of ${list(PARTS.horns)}, "wings": one of ${list(PARTS.wings)}, "wingColor": "#hex", "tail": one of ${list(PARTS.tail)}, "back": one of ${list(PARTS.back)}, "arms": 0 to 6, "hands": one of ${list(PARTS.hands)}, "heads": 1 to 3, "legCount": 6 to 10 for a spider body, "tentacles": 0 to 10 for a floating body, "extras": any of ${list(PARTS.extras)}}
Leave out what it doesn't have. AN EXAMPLE, "yeti": ${JSON.stringify(ZOO.yeti)}

HOW TO DESIGN A NEW OBJECT. 3 to 25 parts. Get the outline and the proportions right, then the small detail that makes it real: a handle, a rim, a screw. It stands on y 0 with its middle at 0, 0 and its front to +z. Build it at any scale, because "tall" sets how high it is in the scene (a person is 2.6, a mug 0.3, a car 1.5).
{"about": "what it is, under 12 words", "tall": 0.08 to 9, "parts": [{"shape": one of ${list(THING_SHAPES)}, "feel": one of ${list(THING_FEEL)}, "color": "#hex", "size": [width, height, depth], "at": [x, y of its underside, z], "turn": degrees, "tilt": [forward, sideways], "count": 1, "step": [x, y, z], "circle": radius, to set the copies in a ring}], "words": [{"text": "UP TO 3 WORDS", "at": [x, y, z just in front of the surface], "size": [w, h], "color": "#hex", "back": "#hex"}], "flame": [[x, y, z, size]] for real fire}
AN EXAMPLE, "magic lamp": {"about": "brass oil lamp with a flame", "tall": 0.45, "parts": [{"shape": "cylinder", "feel": "metal", "color": "#d9a033", "size": [0.6, 0.1, 0.6], "at": [0, 0, 0]}, {"shape": "ball", "feel": "metal", "color": "#e8b23f", "size": [1, 0.6, 0.8], "at": [0, 0.08, 0]}, {"shape": "cone", "feel": "metal", "color": "#e8b23f", "size": [0.3, 0.8, 0.3], "at": [0.55, 0.15, 0], "tilt": [0, -65]}, {"shape": "ring", "feel": "metal", "color": "#d9a033", "size": [0.42, 0.42, 0.08], "at": [-0.6, 0.2, 0]}, {"shape": "gem", "feel": "gloss", "color": "#c8323f", "size": [0.16, 0.2, 0.16], "at": [0, 0.68, 0]}], "flame": [[0.95, 0.52, 0, 0.14]]}`;
/** Creatures in the cast that nobody has built yet. */
export const strangers = (story) => arr(story.cast).filter((c) => c.kind && !ZOO[placeName(c.kind)] && !['person', 'human'].includes(placeName(c.kind)));
/** After the words, before the pictures: where does every line really happen, and what has to be built for it? */
export const placesPrompt = (story) => `You find the locations, creatures and objects for a blocky 3D story on YouTube Shorts. Read the script and decide where every line happens and what has to be built for it.

THE SCRIPT:
${story.script.map((l, i) => i + 1 + '. ' + l.who + ': ' + l.text + (l.see ? ' [' + l.see + ']' : '')).join('\n')}

PLACES THE STUDIO ALREADY HAS:
${PLACE_LIST()}

FOR EACH LINE ask: where would this really happen, and would a viewer with the sound off believe this place?
- If one of the studio's places is truly that place, use it. They look great, so don't rebuild one just to have something new.
- If none of them is, design a new one. A haircut happens at a barber's, not in a grocery store. A treehouse is not a hill with a tree. "Close enough" is not enough when the line names the place or the joke depends on it.
- Two to four places in a story, each with a colour and light of its own. A brick bakery, a lamplit workshop and a foggy harbour tell three parts of a story apart in half a second.
- If the story has a place it keeps coming back to, or a climax that needs a sight nobody has seen before, a place of its own is worth making.
- Up to 4 new places in one story. None at all is fine when everything fits.
- Stay in one place while the same moment goes on, and come back to a place the viewer knows.

${DESIGN()}

CREATURES THE STUDIO ALREADY HAS: ${list(CREATURES)}.
OBJECTS IT ALREADY HAS: ${list(WORDS.thing)}.
Now go through the script again. Is there a creature or an object that matters to the story and isn't on those lists? Design it, up to 4 creatures and 6 objects. Something seen once in the background isn't worth it, and none at all is fine. If the list has it, or something nobody could tell apart from it, use that.${strangers(story).length ? ' These cast members have to be designed, under exactly these names: ' + strangers(story).map((c) => `"${placeName(c.kind)}" (${c.name})`).join(', ') + '.' : ''}

${MAKING()}

Reply with only this JSON: {"lines": ["the place of line 1", "the place of line 2", ... one for every line], "times": ["the light of line 1", ... one for every line, each one of ${list(WORDS.time)}, and the same while a scene goes on], "new": {"short plain name of the place": {the design}}, "creatures": {"short plain name": {the design}}, "things": {"short plain name": {the design}}, "why": "one short line on each new thing you designed"}`;
/** The places were designed blind. This one comes with a photo of each, so what doesn't work can be put right. */
export const lookPrompt = (places) => `You designed these places for a blocky 3D story on YouTube Shorts without seeing them. Now look at the photos, one for each place in this order. Each photo shows the place twice: on the left the way most shots show it, on the right from further back. The people are stand-ins, and they are fine.

${Object.entries(places).map(([n, p], i) => `PHOTO ${i + 1}, "${n}": ${JSON.stringify(p)}`).join('\n')}

LOOK AT EACH LEFT PICTURE FIRST. With the sound off, would a viewer say what this place is in half a second? Then go looking for what is wrong:
- What names the place is cut off at the edge, hidden behind somebody or far too small. Move it to where the left picture shows it.
- Something floats, sinks into the floor, stands inside something else, or hangs in the air where there is no wall.
- A sign is half covered, or two things that hang on the wall overlap.
- A big empty wall, or an empty middle distance outdoors.
- A shape that doesn't read as what it was meant to be. Build it again, simpler and bigger.
- Too dark to see, one flat colour all over, or the same colour as the people's clothes right behind them.
Move, resize, swap, add or take out what you need. Keep what works, keep the idea and the colours of the place, and never turn an inside into an outside.

${DESIGN()}

Reply with only this JSON: {"places": {"the same name": {the whole corrected design}}, "why": "one short line on each change"}. Leave out a place that already looks right.`;
const canShow = () => `WHAT CAN BE SHOWN: people walking, running, tiptoeing, marching, skipping, crawling, sneezing, laughing, crying, gasping, dancing, panicking, carrying each other, hiding, sitting, kneeling, begging, bowing, stomping, throwing, kicking, tripping, fainting, falling over, flying, a mustache, a beard, glasses, a crown or animal ears popping onto a face, things that slip out of a hand and smash to pieces, things hidden under a bed or stuck on a fridge, vanishing in a poof, swapping places, growing and shrinking; about 60 everyday things; superpowers that look like a film (${list(POWER_NAMES)}); big fights and duels, with slow motion and a flying camera (${list(FIGHT_NAMES)}), when the story calls for action and never just to have some; weather from fireflies to an earthquake; ${CREATURES.length} animals and monsters that walk, fly, roar, attack, sit, sleep and talk (${list(CREATURES)}), and any creature you can think of, built to order: say in "see" what it looks like. Any object the story needs is built to order too; these places are ready: ${list(WORDS.place)}. If the story wants to be somewhere else, send it there and say in "see" what the place is: the studio builds new places to order, indoors, outdoors, up high, at sea or in space. Never bend the story to fit a place.`;
/** Everything the studio can film, for somebody who compares it with another video. */
export const abilities = () => `${canShow()}\nCAMERA: ${list(WORDS.camera)}. CAMERA MOVES: ${list(WORDS.move)}. LIGHT: ${list(WORDS.time)}. EFFECTS: ${list(WORDS.effect)}. WHAT THINGS DO: ${list(WORDS.act)}. CAPTIONS: ${CAPTION_HELP}. GROUNDS for a new place: ${list(VOCAB.GROUND)}.`;
const spineShape = (deep) => `{"rule": "In this town, ...", "hits": ["three people it has hit, each stranger than the last"], "love": "the person at the heart of it, the odd habit we laugh at, and how they talk", "want": "what the narrator wants so badly it's a little embarrassing", "act": "the thing the narrator does to get it, which starts the trouble", "worse": ["${deep ? 'four or five' : 'three'} steps, each caused by the one before, each closer to losing somebody"], ${deep ? '"second": "the second person, what they want, why it gets in the way, and their small ending", "middle": "the plan that works half way, and the far worse thing that starts BECAUSE it worked", "quiet": "the quiet scene, and what is not said in it", ' : ''}"danger": "who can be lost, how, and how many seconds are left", "choice": "what the narrator or the one they love gives up, with their hands", "turn": "the early joke that comes back and means something else", "plants": [{"word": "one plain word spoken early, inside a joke, and again late", "early": "the joke", "late": "what it means now"}], "sight": "the one picture nobody has seen before", "after": "the two people afterwards, in one or two lines of talk", "lastLine": "the line people quote", "retell": "the whole story in five plain sentences", "twistKind": "...", "title": "In this town, + the twist or the person, never just the rule"}`;
/** Reads a script cold, the way a viewer hears it, and says where it stops making sense. */
export const listenerPrompt = (lines, gear, deep) => `You are a bright ten year old. Somebody plays you a ${deep ? 'two to three' : 'one'} minute ${gear ? 'video about an old object' : 'story'}. You hear it once and can't go back. You know nothing about it except these words:

${lines.map((l, i) => i + 1 + '. ' + l.text).join('\n')}

${gear ? `Be honest and strict. Don't be kind, and don't work things out that the words don't tell you.
1. Tell it back in at most five plain sentences.
2. For every line where you'd think "wait, what?", say which line and what you didn't get. Look for: a step that's missing, a person or thing nobody explained, a "he" or "it" that could be two things, a number or word you can't picture, an ending you have to work out.
3. Say in one sentence how the object worked, and in one sentence why it matters. If you can't, that's a problem too.` : `Be honest. Don't be kind.
1. Tell it back to a friend in at most ${deep ? 'seven' : 'five'} sentences.
2. LOST: every line where you thought "wait, what?" You couldn't tell who it was, where we were, what just happened or why they did it. Or the line had nothing to do with the one before it. Or the rule worked differently than before. Or the ending needs something you were never told. Don't work it out for them.
3. BORED: up to three lines or stretches where you stopped caring, and why: nothing was at stake, it explained something you already got, it was the same kind of try again, or you saw it coming.
4. FELT: the line where you laughed hardest, and the line where your stomach dropped or your throat went tight. 0 when there was none.
5. FLOW: does it sound like somebody telling you a story, or like a list of separate little sentences? Name up to three places where it jumps.`}

Reply with only this JSON: {"retell": "...", "why": "...", "makesSense": true only if you were never lost, "confusing": [{"line": number, "problem": "what you didn't understand", "fix": "${gear ? 'the plain words that would have helped' : 'the smallest thing that would have helped, a name or a few words'}"}]${gear ? '' : ', "bored": [{"line": number, "problem": "why you stopped caring", "fix": "what you wished would happen there"}], "jumps": [{"line": number, "problem": "what it jumps over", "fix": "how the line could follow from the one before"}], "laughed": line number or 0, "felt": line number or 0'}}`;
export const lostAt = (a) => { const c = arr(a?.confusing).filter((x) => x?.problem).slice(0, 10).map((x) => ({ id: 'lost', text: `A listener got lost${x.line ? ' at line ' + num(x.line, 1, 200, 1) : ''}: ${str(x.problem, 220)}${x.fix ? ' What would have helped: ' + str(x.fix, 220) : ''}` })); for (const x of arr(a?.jumps).filter((x) => x?.problem).slice(0, 3)) c.push({ id: 'jump', text: `The story jumps${x.line ? ' at line ' + num(x.line, 1, 200, 1) : ''}: ${str(x.problem, 220)}${x.fix ? ' ' + str(x.fix, 220) : ''}` }); for (const x of arr(a?.bored).filter((x) => x?.problem).slice(0, 3)) c.push({ id: 'bored', text: `A listener stopped caring${x.line ? ' at line ' + num(x.line, 1, 200, 1) : ''}: ${str(x.problem, 220)}${x.fix ? ' They wished: ' + str(x.fix, 220) : ''}` }); if (a && a.laughed === 0) c.push({ id: 'laugh', text: 'A listener never laughed.' }); if (a && a.felt === 0) c.push({ id: 'heart', text: 'A listener felt nothing at the big moment. The choice has to cost more, and the listener has to understand exactly what the thing that comes back means.' }); return c.length ? c : a?.makesSense === false ? [{ id: 'lost', text: 'A listener could not follow it. They retold it like this: ' + str(a.retell, 500) }] : []; };
/** How many lines a viewer hears before they have to guess: a bit more than half, always before the idea lands. */
export const halfway = (lines, len) => { const n = lines.map((l) => l.text.split(/\s+/).length), all = n.reduce((a, b) => a + b, 0), idea = lines.findIndex((l) => +l.beat >= 8); let sum = 0, at = n.findIndex((x) => (sum += x) > all * (isDeep(len) ? 0.62 : 0.56)) + 1; if (idea > 6) at = Math.min(at, idea); return Math.max(5, Math.min(lines.length - 3, at)); };
/** Somebody who only hears the first half. If they can guess the ending, so can everybody. */
export const guessPrompt = (lines) => `You scroll through Shorts all day and you have seen a thousand stories like this. Here is the first half of one. It stops in the middle.

${lines.map((l, i) => i + 1 + '. ' + l.text).join('\n')}

1. Guess how it ends. Give your three best guesses, the likeliest first: what is the real reason behind the odd thing, and how does the problem get solved?
2. Be honest: at which line would your thumb have moved on, and why? Use 0 if you'd still be watching.

Reply with only this JSON: {"guesses": ["...", "...", "..."], "leaves": line number or 0, "why": "one short sentence"}`;
/** Two finished versions, side by side. The judge doesn't know which one the writer liked better. */
export const judgePrompt = (stories, guesses, cuts, len, heard = []) => `You choose which of two stories gets made into a ${SIZES[len].secs} second Short. Thousands of strangers will see it. You didn't write either of them.

${stories.map((s, k) => `=== STORY ${k} ===
${s.script.map((l, i) => i + 1 + '. ' + l.text).join('\n')}
A test viewer heard only the first ${cuts[k]} lines and guessed the ending: ${JSON.stringify(arr(guesses[k]?.guesses).slice(0, 3))}${+guesses[k]?.leaves ? ` They would have left at line ${num(guesses[k].leaves, 1, 200, 1)}: ${str(guesses[k].why, 200)}` : ' They would have kept watching.'}${heard[k]?.length ? `\nSomebody who heard all of it said:\n${heard[k].slice(0, 8).map((f) => '- ' + f.text).join('\n')}` : ''}`).join('\n\n')}

Compare them on this, most important first:
0. Which one makes complete sense, heard once, by a ten year old? Every line follows from the one before, and you always know who, where and why. A story that jumps, hints or sounds like a list of tiny sentences can't win against one that flows.
1. Which one would you play again, or send to somebody? Say to whom, and for which moment.
2. Which one made you feel something at the end, without telling you what to feel?
3. Which one made you laugh, because of who these people are and what happens?
4. In which one did you need to know what happens next? Look for the line where something could really be lost.
5. Which narrator is a real kid you'd want to hear another story from?
6. Did the test viewer guess the real ending? A guessed ending is a big minus.
If both make sense, the one people would remember tomorrow wins.

Then say what the winner still needs: at most five things, each with its line. Go for the biggest wins: more at stake, a scene played out instead of told, a funnier or truer line. If a step is missing or a line doesn't follow, that comes first. Take the best joke or moment of the loser if the winner has room for it and its rule allows it.

Reply with only this JSON: {"winner": 0 or 1, "why": "one sentence", "guessed": [true or false for story 0, true or false for story 1], "fix": [{"line": line number in the winner, "problem": "...", "fix": "..."}]}`;
/** What the test viewers and the judge found, for the editor. */
export function roomSays(guess, cut, judge, k) {
  const out = [], first = arr(guess?.guesses).map((x) => str(x, 200)).filter(Boolean).slice(0, 3), hit = arr(judge?.guessed)[k];
  if (first.length && hit !== false) out.push({ id: 'guess', text: `A viewer who had only heard the first ${cut} lines guessed the ending: ${first.map((x) => `"${x}"`).join(' or ')}. ${hit ? 'They were right' : 'If one of those is what happens'}, so give away less before line ${cut} or change the reason behind it, and keep it simple.` });
  if (+guess?.leaves) out.push({ id: 'swipe', text: `That viewer would have left at line ${num(guess.leaves, 1, 200, 1)}: ${str(guess.why, 200)} Make something happen there.` });
  for (const f of arr(judge?.fix).slice(0, 5)) if (f?.problem) out.push({ id: 'judge', text: `Line ${num(f.line, 1, 200, 1)}: ${str(f.problem, 220)}${f.fix ? ' ' + str(f.fix, 220) : ''}` });
  return out;
}
/** Step 1: find the story before anybody writes a line. */
export const spinePrompt = (idea, titles, len, hero, chosen) => `You find the stories for a blocky 3D series on YouTube Shorts and TikTok. No script yet: only the bones of the best story in this idea.

THE IDEA: ${idea}
${chosen ? 'The creator chose this story, so all three keep its rule, its problem and its ending. What they add is different: the person, the danger, the choice and the early joke that comes back.\n' : ''}${titles.length ? 'Earlier episodes, so make the turn, the person at the heart of it and the ending different from: ' + titles.join('; ') + '\n' : ''}
Almost every one-line rule has been used in this genre, so the rule alone is worth nothing. What nobody else has is WHO it happens to, what they'd give up, and the turn. Your first three thoughts are the ones everybody has: throw them away.

${ANYTHING}

${HEART(isDeep(len))}

${TRUE_RULE(isDeep(len))}

${FRESH}

${RULE_TEST}

${TWISTS}

Work out THREE different stories, each with another twist kind, another person at the heart of it and another kind of danger. If the idea gives a twist and a climax, make one of the three the strongest version of that. Start each one from the choice and the turn, and work back to the jokes that hide them. Then judge them like this:
- Tell it to a friend. Do they lean in, or do they nod? Nodding loses.
- Do you laugh in the first ten seconds, and does your stomach drop near the end?
- What does it cost the narrator? If the answer is "nothing much", it loses.
- Look back from the turn. Does an early joke suddenly hurt, or suddenly make sense?
- Would the story fall apart if you swapped the rule for another one? It should.
- Could you guess the ending from the first ten seconds? Then it loses.
- Tell it in five sentences joined by "so", "but" and "because". If a join doesn't hold, or somebody would ask "wait, why?", it loses, however clever it is.
${isDeep(len) ? '- Does the turn in the middle follow from the rule, or could it have been any bad luck? Bad luck loses.\n- Take out the second person. If the story still works, it loses.\n' : ''}- Would somebody send this to a parent, a brother or a friend? Who, exactly?
The narrator is always ${HERO.name}, a boy of about ten in a red hoodie. ${len === 'short' ? 'It has to fit in about 60 seconds, so one person, one danger and one turn are enough.' : `It has to carry about ${SIZES[len].secs} seconds.`}
${canShow()}
${SAFE}

Reply with only this JSON: {"stories": [three of ${spineShape(isDeep(len))}], "best": the number of the best one, 0, 1 or 2, "second": the number of the next best}`;
/** The two best stories, best first. */
export const pickSpines = (a) => { const good = (x) => x?.rule && x?.turn, s = arr(a?.stories), order = [s[a?.best], s[a?.second], ...s].filter(good); return (order.length ? [...new Set(order)] : good(a) ? [a] : []).slice(0, 2); };
// The craft, for the size of the story.
const craft = (len) => { const d = isDeep(len); return [HEART(d), VOICE(d), TRUE_RULE(d), BEATS(d)].join('\n\n'); };
/** Step 2: write it. */
export const storyPrompt = (idea, titles, len, hero, spine, chosen) => `You are the best storyteller on YouTube Shorts. People follow every word, laugh on the way, and feel it at the end. Write the story for one ${SIZES[len].secs} second episode of a blocky 3D story series for YouTube Shorts and TikTok. Another step turns it into pictures, so give only the story, the cast and the spoken lines.

${spine ? 'THE STORY TO WRITE (keep its rule, its person, the choice and the turn. These are only the bones: how it is told is up to you. Put in whatever step is missing so that it all makes sense):\n' + JSON.stringify(spine) : chosen ? 'THE STORY TO WRITE (it is chosen, so keep its rule, its problem and its ending. Add what it still needs: a want that hurts, somebody to love, real danger, a choice that costs something, and an early joke that comes back):\n' + idea : 'THE IDEA: ' + idea}
${titles.length ? 'Earlier episodes, so no joke, person or ending from these: ' + titles.join('; ') + '\n' : ''}
${craft(len)}

THE SIZE: ${span(len)} spoken words in all, ${SIZES[len].lines} lines, one full line for each picture.
- ${heroNote()} ${SIZES[len].others} others, each easy to tell apart by hair, shape and one strong colour. Give everyone who speaks their own voice.
- ${TOWNSFOLK}
- The title names the twist or the person, not the rule: "In this town, my dog owns me", not "In this town, whatever you point at is yours".

${GOLD(len)}

${canShow()}
${SAFE}

${FINISH}

Reply with only this JSON:
${STORY_SHAPE(isDeep(len))}`;
/** Step 3: a hard edit. "found" is what the studio's own check caught. */
export const editPrompt = (story, len, found = []) => `You are the script doctor people call when a story is nearly great. You make it easy to follow, you make it flow, and then you make it hit harder.

${JSON.stringify(story)}
${found.length ? '\nNOTES FROM THE ROOM. Fix what is true in them, in the way a storyteller would, inside the lines. Skip a note that is not true:\n' + found.map((f) => '- ' + f.text).join('\n') + '\n' : ''}
1. DOES IT MAKE SENSE? Go through it line by line. For each line say to yourself how it follows from the one before. Where it doesn't, or a step, a reason, a place or a name is missing, write that into the line.
2. DOES IT FLOW? Join tiny sentences and fragments into whole ones, with so, because, but, when and until. Read three lines in a row out loud: it has to sound like one kid telling one story.
3. THE HEART. What the narrator wants, what they did to start the trouble, who can be lost, and what the choice costs. If one of those is weak, fix it.
4. THE EARLY THING THAT COMES BACK. It is said clearly the first time, and the second time nobody can miss what it means.
5. SCENES. Play out the two biggest moments: what somebody does, a line of talk, an answer nobody expected.
6. FUNNY. The two flattest lines get a more exact or a funnier picture, and still follow from the line before.
Keep the best lines as they are.

${craft(len)}

${span(len)} spoken words in all, ${SIZES[len].lines} lines. Keep the same JSON shape, the same cast ids, the "beat" on every line, the "plants" and the "mystery" with its line numbers put right.

${FINISH}

Reply with only the improved JSON.`;
/** The second repair only touches the lines that are still wrong. "facts" is for old gear. */
export const patchPrompt = (story, found, facts, len = 'short') => `You are the last editor of a ${facts ? 'one minute video about a strange old object' : `${SIZES[len].secs} second story`}. It is nearly right. Fix only what is on the list and leave every other line alone.

THE CAST: ${JSON.stringify(arr(story.cast).map((c) => ({ id: c.id, name: c.name })))}
THE SCRIPT:
${story.script.map((l, i) => i + 1 + '. ' + (l.who ? l.who + ': ' : '') + l.text + (l.see ? ' [' + l.see + ']' : '')).join('\n')}
${facts ? 'CHECKED FACTS, and nothing beyond them: ' + JSON.stringify(arr(facts.facts).map((f) => f.fact + (f.sure === false ? ' (not sure)' : ''))) + '\n' : story.plants ? 'THE PLANTS, spoken early and again late: ' + JSON.stringify(story.plants) + '\nTHE MYSTERY: ' + JSON.stringify(story.mystery) + '\n' : ''}
STILL WRONG:
${found.map((f) => '- ' + f.text).join('\n')}

For each problem, find the line where it has to be fixed: often the one before the line that confused somebody. Change as few lines as you can, and check that the lines around them still follow. If it is too long, cut whole lines the story can do without. If a problem isn't real, skip it.

${facts ? MAN_LINES : VOICE(isDeep(len)) + '\n\n' + TRUE_RULE(isDeep(len))}

Reply with only this JSON: {"changes": [{"line": the number of the line you replace, "lines": [{${facts ? '' : '"who": cast id, '}"text": "the new line", "see": "what the picture shows, under 12 words"}]}]}
"lines" holds one new line, two or three when one has to be split or a step was missing, or none to cut the line.`;
/** Puts the changed lines in. "from" says which old line every new line came from, so work done on the old ones still fits. */
export function patched(story, a) {
  const by = new Map(); for (const c of arr(a?.changes)) { const n = +c?.line - 1; if (!story.script[n] || !Array.isArray(c.lines) || by.has(n)) continue; const now = c.lines.filter((l) => str(l?.text, 260) && !story.script.some((x, i) => i !== n && x.text === str(l.text, 260))).slice(0, 3); if (now.length || !c.lines.length) by.set(n, now); }
  const ids = arr(story.cast).map((c) => c.id), last = story.script.length - 1, script = [], from = [];
  story.script.forEach((l, i) => { const now = by.get(i); if (!now || (!now.length && (i === 0 || i === last))) { script.push(l); from.push(i); return; } for (const x of now) { script.push({ ...l, ...(ids.includes(x.who) ? { who: x.who } : {}), text: str(x.text, 260), ...(x.see ? { see: str(x.see, 160) } : {}) }); from.push(i); } });
  const to = (n) => { const i = from.findIndex((x) => x >= n - 1); return i < 0 ? n : i + 1; }, m = story.mystery;
  return { story: { ...story, script, ...(m ? { mystery: { ...m, askedLine: to(+m.askedLine), answeredLine: to(+m.answeredLine) } } : {}) }, from };
}
/** Where to split the staging into parts that can be made at once: where the story moves to another place, near an even split. */
export function seams(lines, n, parts = 2) { const far = Math.floor(n / parts / 2.5), out = []; for (let k = 1; k < parts; k++) { const mid = Math.floor((n * k) / parts); let at = mid; look: for (let d = 0; d <= far; d++) for (const i of [mid + d, mid - d]) if (i > 0 && i < n && lines?.[i] && lines[i - 1] && lines[i] !== lines[i - 1]) { at = i; break look; } out.push(at); } return out; }
const APART = 'The shots before your part are being made at the same time as yours. So your first shot shows clearly who is there and where, and sets "music" to what fits that moment.\n';
/** Shots for lines a to b of the script (counting from 0, b not included). */
export const stagePrompt = (story, a, b, before, scout) => { const at = arr(scout?.lines).map((p, i) => p && p + (WORDS.time.includes(scout.times?.[i]) ? ', ' + scout.times[i] : '')), fresh = Object.entries(scout?.places || {}), beasts = Object.entries(scout?.creatures || {}), stuff = Object.entries(scout?.things || {}); return `Turn part of this story into shots for a blocky 3D studio. The studio turns your JSON straight into the finished video, so use only the words listed.

THE CAST: ${JSON.stringify(story.cast)}
THE WHOLE SCRIPT, so you know what comes before and after:
${story.script.map((l, i) => i + 1 + '. ' + l.who + ': ' + l.text + (l.see ? ' [' + l.see + ']' : '') + (at[i] ? ' {' + at[i] + '}' : '')).join('\n')}
${at.length ? 'The place in {curly brackets}, and the light if it is given, was chosen for each line. Keep to it; a silent reaction shot stays in the same place.\n' : ''}${fresh.length ? 'PLACES BUILT FOR THIS STORY: ' + fresh.map(([n, p]) => n + ' (' + p.about + '; it already has: ' + [...new Set(p.pieces.map((q) => q.use))].join(', ') + ')').join('. ') + '. Don\'t add props a place already has.\n' : ''}${beasts.length ? 'CREATURES BUILT FOR THIS STORY, to use in "props" by name unless they are in the cast: ' + beasts.map(([n, p]) => `${n} (${p.about}, ${p.tall || 1.4} tall)`).join(', ') + '\n' : ''}${stuff.length ? 'OBJECTS BUILT FOR THIS STORY, to use as "thing" by these names: ' + stuff.map(([n, p]) => `${n} (${p.about})`).join(', ') + '\n' : ''}${before ? 'THE LAST SHOT BEFORE YOUR PART: ' + JSON.stringify(before) + '\n' : a ? APART : ''}
MAKE THE SHOTS FOR LINES ${a + 1} TO ${b}, in order. Every one of those lines is spoken once, word for word, by the same person. Usually one line a shot; two when somebody answers fast. You may add a silent shot ("lines": [], "seconds": 0.8) for a reaction${story.script.length > 55 ? ', at most two in your part' : ''}.

THE PICTURES
- A new picture every 1 to 2 seconds: change the place, the camera, the person or the action. Follow a wide shot with a face. Put a reaction after every joke.
- Camera language. Show a new place once, "wide", for about a second, then go close and stay close. Somebody with power (a boss, a principal, a queen) is filmed "low". Somebody small or in trouble is filmed "high". The big feeling is always a "face".
- Put one person nearer the camera now and then ("spot": "left", "depth": 1) with their back to us ("face": "away"), looking at the person who talks. It makes a set feel deep.
- A public place is never empty. In a market, a square, a hallway or a station use "crowd": 4 to 8, unless being alone is the point.
- SHOW the rule. If the whole town does something, use "crowd" with "crowdDo".
- Every shot has one clear action or one change of face, not three. Big moods read best: scream, nervous, laughing, smug, shocked.
- "whip" and "punch" moves are for surprises, "low" makes people look big, "high" makes someone look alone, "face" is for the moment that matters.
- When someone vanishes, swaps places or changes size, use "then" with "poof", "spot" or "size", and "cut": false. Golden light ("sunset") suits warm moments, "night", "grey", rain or fire the climax, and "hearts" one tender moment at most.
- Two actors facing "each other" stand at left and right. Put a counter "at": "front". Moon, sun, cloud, star and balloon can go in the "sky". Mark a prop "key": true if it has to stay in the picture.
- Change the music when the danger starts ("tense"), and again when it's over. Use "music": "none" for the one quiet moment before the turn.
- Creatures act too: roar, attack, stomp, fly, sleep, sit, eat, scared, dance. A monster's first shot is "low" and "wide", with somebody small in front of it.
- If the script has a power, magic or a disaster in it, SHOW it with "powers" and "effect". If two people clash, chase or duel, SHOW it with "fight". If the story has none of that, use neither.
- "effect": "ground fog" lies knee-deep on the ground, parts around whoever walks and closes behind them. Use it for a secret, a graveyard, a night in the woods, a monster's lair or a villain's entrance. "fog" is the thick kind you can't see through.
- "act": "glow" fills a thing with magic, in the air or in somebody's hands: use it for the one object the story turns on. "act": "pull free" shows a thing stuck in a stone that is tugged three times and then snaps out: put it "at": "center" or "right", with "key": true and no "by", somebody next to it with "do": "reach" who faces it, and give the shot 2 seconds or more.
- A sound where something happens, in about a third of the shots.
- THE STUDIO DRAWS THESE BY ITSELF, so pick the word that sets them off: "shocked" gives a burst and an exclamation mark, "angry" steam, "nervous" sweat, "crying" flying tears, "laughing" laugh lines, "smug" a glint, "proud" sparkles, "asleep" floating Zs, "think" a question mark, "dance" notes. "run", "jump", "stomp" and "fall over" kick up dust, a fall shakes the picture, and "hold up" makes the thing shine. Use each of them where the moment is, not all the time: at most one shot in three.
- COMIC TIMING. Set up in one shot, land it in the next. The thing that goes wrong gets its own shot of 0.6 to 0.9 seconds with nobody talking, then the face of the person it happened to.
- MOVEMENT. "stand" is only for listening. In every shot at least one person does something you can name, and it is what the line is about. Nobody does the same thing in two shots in a row, and your part uses at least ten different "do" words. Say exactly what it is: "laugh" instead of standing and laughing, "gasp", "stomp", "beg", "nod", "shake head", "look around", "lean in", "tiptoe", "skip", "march". For slapstick use "trip", "faint" or "fall over". Use "then" to finish the move: walk in, then point. Think, then jump.
- Moods move the whole body, not only the face: laughing shakes, crying sobs, nervous trembles, sad hangs its head, angry leans in. So pick the exact mood for every line, and change it with "then" when the news lands in the middle of a line.
- The studio does this by itself: whoever sits gets a stool, small things stand on a little table, and people nod and gesture on the words they say. For something small that matters, put it in a hand with "by" and use "mid" or "close".
- THE WORDS HAPPEN IN THE PICTURE. This is the rule viewers notice first. Read each line and ask: what happens in it, to what, and where? That exact thing happens on screen while the line is said. Never a stand-in: no photo of a mustache for a mustache, no box when the line says bed, no whole teapot when it is broken.
  - It breaks: "act": "break" with "by" (it slips from their hands and smashes) in the shot that tells it, and "act": "broken" (the pieces) whenever it is seen later.
  - Somebody gets, grows or wishes for something on their face or head: "then": {"wear": ["mustache"]}, close enough to see it, and "wear" on that person in every shot after.
  - It is hidden, put or found somewhere: "put": "under bed", "in box", "on fridge", with that furniture in the shot, and the person next to it with "do": "kneel" or "reach".
  - One line that tells two things that happened (broke it AND hid it) needs two pictures: a silent shot for the first, then the line over the second.
  - Somebody turns into something: "then": {"poof": true, "size": 0.02} and the new thing with "act": "appear" in the same spot.
- A thing somebody talks about is in the picture when they say its name. "photo" takes "text" as the number of people in it, or "car", "tree", "house" or "tree on car", "calendar" as the day.

${POWER_HELP()}

Reply with only this JSON:
{${TOWN_SHOTS(fresh.map(([n]) => n))}}`; };
/** One small question beside the staging: the picture the video opens on. */
export const coverPrompt = (story, scout) => `Design the thumbnail for this blocky 3D story on YouTube Shorts and TikTok. It is the very first thing on screen and the picture people see on the channel, about as big as a stamp, with no words on it.

THE TITLE: ${story.title}
THE CAST: ${JSON.stringify(story.cast.map((c) => ({ id: c.id, name: c.name, kind: c.kind, build: c.build })))}
THE START OF THE SCRIPT:
${story.script.slice(0, Math.ceil(story.script.length * 0.45)).map((l) => '- ' + l.text + (l.see ? ' [' + l.see + ']' : '')).join('\n')}

WHAT WORKS: one impossible thing that shows the rule happening, much too big, too small or in the wrong place, and one face reacting to it. Somebody who has never heard of the story has to think "wait, what?" in half a second.
- A boy screams beside a dog as big as a house, because the dog owns him.
- An old man holds a school bus over his head, because whatever you catch is yours.
- A grinning neighbor runs off with somebody's grandma in his arms, because he borrowed her.
WHAT FAILS: people standing and talking, a nice view, a person holding something ordinary, three ideas at once.

RULES
- One or two people, three at the very most, all facing the camera. The main one does something with the whole body.
- One thing, "size": "giant", or a person made huge or tiny with "size" (0.3 to 2.6). To lift something over their head: "do": "hold up" and the prop "by" them. To carry a person: the carrier has "do": "carry" and the other one has "on": the carrier's id, "do": "sit", "size": 0.72.
- Faces: scream, shocked, laughing, angry, smug, crying. Never happy or flat.
- A bright or colourful place, outdoors when you can.
- It never gives away how the story ends.

Think of five, and keep the one a stranger understands fastest. Reply with only this JSON:
{"place": one of ${list([...Object.keys(scout?.places || {}), ...WORDS.place])}, "time": one of ${list(WORDS.time)}, "actors": [{"who": cast id, "spot": one of center, left, right, back left, back right, "do": one of ${list(WORDS.do)}, "mood": one of ${list(WORDS.mood)}, "size": leave out for normal, "on": leave out}], "props": [{"thing": one of ${list(WORDS.thing)}, or an animal: ${list(WORDS.animal)}, "size": "giant", "at": one of ${list(WORDS.at)}, or "by": cast id, "color": "#hex"}], "powers": leave out, or [{"power": one of ${list(POWER_NAMES)}, "by": cast id, "to": cast id}]}
A power or a monster in full swing makes a strong thumbnail when the story has one.`;
export const factsPrompt = (idea) => `Research one odd old object (from any trade or time) for a 60 second video: ${idea}

Search the web. Use museums, patents, archives, government pages and serious history sites. Never fill a gap with a guess. If sources disagree, say so.
Dig past the first page. The first fact everybody repeats is the least interesting one. Look for:
- the person: a name, a job, a bad day, an odd habit, on record
- the exact numbers: weight, price, date, how many, how long
- what it was like to hold, wear, smell or hear
- what went wrong, who hated it, who got rich, who banned it
- the accident or the mistake behind it
- what is left of it now: a word, a law, a building, a habit
- whether the popular story about it is a myth. Look for a curator who says so. No guns, gun parts, ammunition or bombs as the subject.

Reply with only this JSON: {"object": "...", "oddDetail": "the one detail the video is about, and why it matters", "looks": "what it really looks like: shape, parts, size, materials, how the parts sit together, so someone could draw it", "howItWorks": "step by step", "facts": [12 to 18 of {"fact": "one checked fact, with its name, number or date", "sure": true if two sources agree, "wow": 1 to 5 for how hard it is to keep to yourself, "url": "https://..."}], "hooks": ["three possible first lines, each one true sentence under 14 words that sounds like it can't be true"], "myth": "the popular claim that is wrong, or empty", "sources": [{"title": "...", "url": "https://..."}]}`;
const MAN_LINES = `THE LINES
- It has to make sense the first time. Every line follows from the one before. Use so, but, because and then. Explain a word, a place or a number the moment you use it. Never leave a step out.
- Whole, ordinary sentences of about 8 to 14 words, one picture each. Put the surprise on the last word: "There's a compass inside it", not "A compass is what's inside".
- Talk to one person who is holding the thing. "You drop it over the side."
- Exact beats vague: a number, a colour, a name from the facts. Never "many", "very", "incredible" or "fascinating".
- Never say that something is clever, important or surprising. Show the thing that makes it so.
- Never write "but here's the thing", "turns out", "what if I told you", "it wasn't X, it was Y", a dash in the middle of a sentence, or a closing lesson.`;
const GEAR_BEATS = `THE SHAPE
1. The hook (line 1). The oddest true thing about it, as a flat fact with a picture in it, under 14 words. No greeting, no "this is a", no question.
2. The second look (line 2 or 3). Something that makes line one stranger, not clearer.
3. The person (to 25%). Put somebody in a place, on a day, with a problem. Say what happens if this fails.
4. How it works (to 55%). The trick, step by step, with "you" doing it. One step, one picture.
5. The first turn (at about 50 to 60%). The answer to line one.
6. The second surprise (to 85%). What went wrong, who used it, the myth, or the word we still say. It has to be bigger than the first one. Tell it in order, with the times and names, so it plays like a story.
7. The last line. A fact that ties the thing to something the viewer can see today, and sends them back to line one. It never says what we should learn.
Between them, always leave one thing unanswered.`;
const gearSay = (id) => say(id);
const GEAR_GOLD = () => `TWO FINISHED SCRIPTS AT THE LEVEL WE WANT. Study how the first line is explained late, how every number is a picture, and how the end lands on something you already know. Never reuse their facts or jokes.

--- one
${gearSay('starter-tally')}

--- two
${gearSay('starter-lead')}
---`;
/** Step 2 for old gear: only the words. */
export const gearStoryPrompt = (idea, facts, titles) => `Write the spoken script for one 60 to 90 second video about a strange old object. Another step draws it, so give only the words.

THE OBJECT: ${idea}
CHECKED FACTS. Use only these. Anything marked "sure": false has to be said as "one museum says", "the story goes" or left out.
${JSON.stringify(facts).slice(0, 14000)}
${titles.length ? 'Earlier episodes, so change the opening, the kind of story and the ending: ' + titles.join('; ') + '\n' : ''}
${GEAR_BEATS}

${MAN_LINES}

THE SIZE: 200 to 280 spoken words in 19 to 25 lines, one picture each.

${GEAR_GOLD()}
${SAFE}

First think of five different first lines and three different last lines, and keep the best of each. Reply with only this JSON: {"title": "under 70 characters, plain and odd", "script": [{"text": "one spoken line", "see": "what the drawing shows, and what moves", "from": number of the fact it uses, counting from 1, or 0 when it is only a link or a joke}]}`;
export const gearEditPrompt = (story, facts, found = []) => `You are the toughest editor on a history channel for people who don't like history. Make this one they send to somebody.

THE SCRIPT: ${JSON.stringify(story)}
CHECKED FACTS, numbered from 1: ${JSON.stringify((facts?.facts || []).map((f, i) => i + 1 + '. ' + f.fact + (f.sure === false ? ' (not sure)' : '')))}
${found.length ? '\nALREADY FOUND WRONG, so fix every one:\n' + found.map((f) => '- ' + f.text).join('\n') + '\n' : ''}
Read it three times first.
FIRST, with a thumb on the screen. Where do you leave? Fix the line before it.
SECOND, as the museum curator. Is every line backed by a fact on the list, and does it claim no more than the fact does? Cut or soften the ones that go further. Never add a fact.
THEN, as a ten year old who hears it once. Say what the object did, step by step, using only these words. Where a step is missing, add it in plain words.
THIRD, as a storyteller. Is there a person in it by the fifth line? Is the second surprise bigger than the first? Did you use the best fact on the list, or leave it out?
Then take the five weakest lines and write each one three new ways. Keep the best.

${GEAR_BEATS}

${MAN_LINES}

200 to 280 words, 19 to 25 lines. Keep the same JSON shape. Reply with only the improved JSON.`;
const DULL = /\b(fascinating|incredible|incredibly|amazing|ingenious|remarkable|revolutionary|believe it or not|did you know|have you ever wondered|let'?s dive|in conclusion|a testament to|changed (history|the world) forever|next time you)\b/i;
/** The same kind of plain check, for a script about an object. Numbers that aren't in the facts are the ones to catch. */
export function gradeGear(lines, facts) {
  const L = lines.filter((l) => l?.text), out = [], add = (id, text) => out.push({ id, text }), count = (x) => x.split(/\s+/).filter(Boolean).length; if (L.length < 6) return [{ id: 'empty', text: 'The script is too short.' }];
  const all = L.map((l) => l.text).join(' '), total = count(all), first = L[0].text, last = L[L.length - 1].text, known = JSON.stringify(facts || {});
  if (total < 170) add('length', `It has ${total} words. It needs 200 to 280. Use more of the facts, don't pad.`); else if (total > 300) add('length', `It has ${total} words. Cut it to 200 to 280.`);
  if (count(first) > 15) add('hook', `The first line is ${count(first)} words. Under 14.`); if (/^(this is an?|meet|welcome|today|imagine|did you|have you|what if)\b/i.test(first) || /\?\s*$/.test(first)) add('hook', 'The first line has to be a flat, odd fact, not a greeting, a question or "this is a".');
  for (const l of L) { if (DULL.test(l.text) || WEAK.some((r) => r.test(l.text))) add('stock', `Stock phrase, say it a fresh way: "${l.text.slice(0, 120)}"`); if (count(l.text) > 20) add('pace', `Too long for one picture: "${l.text.slice(0, 120)}"`); }
  if (facts) for (const l of L) for (const n of l.text.match(/\d[\d,.]*\d|\d/g) || []) if (!known.replace(/,/g, '').includes(n.replace(/,/g, ''))) add('fact', `"${n}" isn't in the checked facts: "${l.text.slice(0, 120)}"`);
  if (!CLOCK.test(all)) add('exact', 'There is no number, date or time anywhere. Use the exact ones from the facts.'); if (/\b(we|us|our|lesson|remember|teaches|reminds)\b/i.test(last) && !/\bof us\b/i.test(last)) add('end', 'The last line sounds like a lesson. End on a fact somebody can go and look at.');
  return out;
}
const MAN_HEAD = () => ` "title": "under 70 characters", "bigTitle": ["LINE ONE", "LINE TWO"] (a hook of 3 to 6 words in all), "music": one of ${list(MUSIC)}, "captions": ${CAPTION_HELP},
 "description": "2 short lines, then a question", "hashtags": ["history", "engineering", "..."],
 "cast": [{"id": "host", "name": "Narrator", "voice": one of ${list(VO)}}],
 "sources": [{"title": "...", "url": "https://..."}],`;
const MAN_OBJECTS = ` "objects": {"name": {"parts": [{"id": "part name", "about": [x, y] (the point it turns around), "wobble": degrees it settles from (only for needles and hanging things), "shapes": [ ... ]}]}},`;
const MAN_SHOTS = () => ` "shots": [{"fig": "short caption, under 20 characters",
   "draw": [{"object": "name", "x": 500, "y": 420, "scale": 0.7, "rotate": 0, "enter": "pop", "drop" or "slide", "at": 0 to 1 (when it appears), "hide": ["part"], "count": 1 to 24 copies (use scale 0.12 to 0.16)}],
   "moves": [{"object": "name", "part": "part name", "turn": degrees (plus is clockwise), "about": [x, y], "slide": [dx, dy], "from": 0.2, "to": 0.7, "times": how often it goes there and back}],
   "labels": [{"text": "WORD", "x": ..., "y": ..., "to": [x, y] (the point it names), "at": 0 to 1, "color": "rust" or leave out}],
   "ring": [x, y, radius], "arrows": [{"line": [x1, y1, x2, y2]} or {"turn": "left" or "right", "circle": [x, y, radius]}, with "at" and "color"],
   "zoom": {"x": ..., "y": ..., "k": 1.2 to 3}, "big": {"text": "1942", "sub": "a few words", "y": 40}, "stamp": "NOT PROVEN", "stampY": 640,
   "timeline": [{"year": "1942", "text": "..."}],
   ${LINES}, "sound": one of ${list(SFX)}, "pause": 0.2}]`;
export const MAN_SHAPE = () => `{\n${MAN_HEAD()}\n${MAN_OBJECTS}\n${MAN_SHOTS()}\n}`;
const manualIntro = (idea, facts, story) => `THE OBJECT: ${idea}
WHAT IT REALLY LOOKS LIKE: ${JSON.stringify({ looks: facts?.looks, howItWorks: facts?.howItWorks })}
THE SCRIPT, finished and checked:
${story.script.map((l, i) => i + 1 + '. ' + l.text + (l.see ? ' [' + l.see + ']' : '')).join('\n')}`;
/** Step 4 for old gear: draw the objects the finished script needs. "had" is what an earlier answer already drew. */
export const drawPrompt = (idea, facts, story, had) => { const names = Object.keys(had?.objects || {}), left = (had?.need || []).filter((n) => !names.includes(n)); return `Draw the objects for one episode of a faceless Shorts channel that looks like an old two-ink printed manual. The studio turns your JSON straight into the drawings, and another step arranges them into pictures.

${manualIntro(idea, facts, story)}
TITLE: ${story.title || ''}
SOURCES TO LIST: ${JSON.stringify(facts?.sources || [])}
${names.length ? `\nALREADY DRAWN, so don't draw these again: ${list(names)}.\nDRAW ONLY ${left.length ? 'THESE: ' + list(left) : 'what the script still needs'}. Leave out everything in the JSON except "objects".\n` : ''}
THE DRAWINGS
- Every object is drawn on its own 1000 by 1000 sheet with its middle at 500, 500, filling most of it. Later shapes cover earlier ones. Draw the real shape and proportions: outline, thickness, holes, rivets, edges. 3 to 14 shapes a part. Make a part for everything that moves.
- A shape is one of {"d": "SVG path"}, {"circle": [x, y, r]}, {"ellipse": [x, y, rx, ry]}, {"rect": [x, y, w, h, corner]}, {"line": [x1, y1, x2, y2, ...]}, {"text": "WORD", "x", "y", "size"}, plus "fill": one of ${list(Object.keys(INK))} or "none", "tone": 0 to 0.6 (darker dots), "lw": line width (6 is normal).
- Draw 6 to 10 objects: the object from the front, a side view or a cutaway if that explains the trick, and what it was used on or by. One of them is a hand, a boot or a door, to show the size. Whole numbers only, and no shape nobody will notice.
${SAFE}

Reply with only this JSON:
{
${MAN_HEAD()}
 "need": ["the name of every object you are about to draw"],
${MAN_OBJECTS}
}`; };
/** Step 5 for old gear: turn the script and the drawings into shots, from line "from" on. */
export const manualPrompt = (idea, facts, story, objects, from, to, before) => `Turn a finished script into one episode of a faceless Shorts channel that looks like an old two-ink printed manual. The studio turns your JSON straight into the finished video.

${manualIntro(idea, facts, story)}

THE OBJECTS, already drawn, each on a 1000 by 1000 sheet with its middle at 500, 500. Use only these, by these names:
${JSON.stringify(objects)}
${before ? '\nTHE LAST SHOT BEFORE YOUR PART: ' + JSON.stringify(before) + '\n' : from ? '\nThe shots before your part are being made at the same time as yours, so your first shot shows clearly what we are looking at.\n' : ''}
MAKE THE SHOTS FOR LINES ${from + 1} TO ${to}. Every one of those lines is spoken once, in order, word for word, by "host". Usually one line a shot.

THE PICTURES
- One idea per shot, and something new to look at in every shot. Show the trick WORKING with "moves", not just named.
- Show scale: put the object next to a hand, a boot or a door at least once.
${to === story.script.length ? '- The last shot shows the first object again, or what is left of it today.' : '- Your part stops in the middle of the video, so don\'t end it.'}
- The page area for drawings is 1000 wide and 800 high. "x" and "y" in "draw" are where the object's middle goes. A point p on an object's sheet lands at x + (p - 500) * scale. Work out label targets, rings and arrows with that sum, and keep labels off the object, inside 80 to 920 across and 40 to 760 down.
${SAFE}

Reply with only this JSON:
{
${MAN_SHOTS()}
}`;
const same = (t) => String(t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
/** How many lines of the script these shots have already spoken, so the next answer carries on from there. */
export function reached(shots, script, from, to) { let p = from; for (const s of shots) for (const l of arr(s?.lines)) { const t = same(l?.text); if (!t) continue; let hit = -1; for (let i = p; i < Math.min(p + 4, to); i++) if (same(script[i].text) === t) { hit = i; break; } p = Math.min(to, (hit < 0 ? p : hit) + 1); } return p; }
export const shotPrompt = (ep, i, ask) => { const { shots, ...rest } = ep; return `This is one episode of a Shorts series, as JSON that a studio turns straight into video. Change shot number ${i + 1} the way the creator asks, and nothing else.

THE CREATOR ASKS: ${ask}

THE EPISODE WITHOUT ITS SHOTS: ${JSON.stringify(rest)}
THE SPOKEN SCRIPT: ${shots.map((s, k) => k + 1 + ') ' + (s.lines || []).map((l) => l.who + ': ' + l.text).join(' / ')).join('  ')}
THE SHOT NOW: ${JSON.stringify(shots[i])}

The shape of an episode and the only words allowed:
${ep.show === 'town' ? TOWN_SHAPE(Object.keys(ep.places || {})) : MAN_SHAPE()}
${SAFE}
${ep.show === 'town' ? VOICE(false) : MAN_LINES}
${ep.show === 'town' ? `If the creator wants a place that neither the list nor "places" in the episode has, design it: add "newPlace": {"name": "short plain name", "design": {...}} to the shot and use that name as its "place". Use a place that is already there when it truly fits.\n${DESIGN()}\nIf the creator wants a creature or an object nobody has built yet, design it: add "creatures": {"short plain name": {...}} or "things": {"short plain name": {...}} to the shot and use that name as a "thing".\n${MAKING()}\n\n${POWER_HELP()}\n` : ''}Reply with only the new JSON for that one shot (one object from "shots").`; };
const spoken = (ep) => ep.shots.reduce((n, s) => n + (s.lines || []).reduce((m, l) => m + l.text.split(/\s+/).length, 0), 0);
const byShot = (ep) => ep.show === 'town' && ep.shots.length > 56; // too much to write out again in one answer
export const wholePrompt = (ep, ask) => { const deep = ep.show === 'town' && spoken(ep) > 450; return `This is one episode of a Shorts series, as JSON that a studio turns straight into video. Change it the way the creator asks, and keep the rest.

THE CREATOR ASKS: ${ask}

THE EPISODE: ${JSON.stringify(byShot(ep) ? { ...ep, shots: ep.shots.map((s, i) => ({ shot: i + 1, ...s })) } : ep)}

The shape and the only words allowed:
${ep.show === 'town' ? TOWN_SHAPE(Object.keys(ep.places || {})) : MAN_SHAPE()}
${SAFE}
${ep.show === 'town' ? [HEART(deep), VOICE(deep), TRUE_RULE(deep), BEATS(deep).replace(/ Put the number on every line as "beat"\./, '')].join('\n\n') + '\nKeep to this wherever the creator\'s wish allows it.' : MAN_LINES}
${ep.show === 'town' ? `The episode may carry its own places: "places": {"short plain name": {the design}}. Keep the ones that are used. If the change needs somewhere the studio doesn't have, add a design there and use its name in the shots, up to 4 in all.\n${DESIGN()}\nIt may carry its own "creatures" and "things" in the same way.\n${MAKING()}\n\n${POWER_HELP()}\n` : ''}${byShot(ep) ? `Reply with only what changes, as this JSON: {"changes": [{"shot": the number of the shot you replace, "shots": [the new shots in its place, or none to cut it]}]}. Add "title", "bigTitle", "description", "music", "cast", "places", "creatures" or "things" only when they change, and then give them whole. Put a new shot in by replacing the one before it with both. Every shot you leave out stays as it is, so check that the lines around a change still follow.` : 'Reply with only the whole new episode as JSON.'}`; };
/** The whole episode after such an answer, whether it holds everything or only the changed shots. */
export function rewritten(ep, a) {
  if (!Array.isArray(a?.changes)) { if (byShot(ep) && !arr(a?.shots).length) throw new Error('Nothing was changed. Try asking in another way.'); return a; }
  const by = new Map(a.changes.filter((c) => ep.shots[+c?.shot - 1] && Array.isArray(c.shots)).map((c) => [+c.shot - 1, c.shots])), { changes, shots, ...head } = a;
  if (!by.size && !Object.keys(head).length) throw new Error('Nothing was changed. Try asking in another way.');
  return { ...ep, ...head, ...Object.fromEntries(['places', 'creatures', 'things'].filter((k) => head[k]).map((k) => [k, { ...ep[k], ...head[k] }])), shots: ep.shots.flatMap((s, i) => by.get(i) || [s]) };
}

// ---------- watching it back ----------
/** The staged video with a picture of every shot, for a last hard look before it counts as done. The spoken words are fixed by now. */
const missed = (ep) => { const m = unshown(ep); return m.length ? ' Words a quick look could not find in the picture: ' + m.map((x) => `shot ${x.shot} (${x.words.join(', ')})`).join(', ') + '. Some may be fine.' : ''; };
export const watchPrompt = (ep) => `You directed this short. Now watch it back like the toughest editor on the team. The pictures show one moment of every shot, in order, with the number of the shot in the corner. The studio already cuts long shots into closer pictures, turns the camera so faces can be seen and adds the background sounds, so don't correct those.

THE SHOTS: ${ep.shots.map((s, i) => `${i + 1}) ${JSON.stringify({ ...s, lines: (s.lines || []).map((l) => l.who + ': ' + l.text).join(' / ') })}`).join('\n')}
THE CAST: ${ep.cast.map((c) => `${c.id} (${c.name}${c.kind ? ', ' + c.kind : ''})`).join(', ')}
PLACES IT CAN USE: ${[...Object.keys(ep.places || {}), ...WORDS.place].join(', ')}
OBJECTS IT CAN USE: ${[...Object.keys(ep.things || {}), ...Object.keys(ep.creatures || {}), ...WORDS.thing].join(', ')}

LOOK AT EACH PICTURE AND ITS LINE TOGETHER. With the sound off, would a stranger get what is happening? Find what is weak:
- The picture doesn't show what the line says: the thing isn't there, the wrong person is, or nobody does it. Check this first, for every shot. What breaks has to break ("act": "break", later "broken"), what is hidden under a bed is under a bed ("put"), and what somebody gets on their face is on their face ("wear"). A stand-in counts as wrong.${missed(ep)}
- A face doesn't fit the moment, or somebody only stands there while something big happens. The reaction of whoever it hits hardest is worth more than the talker.
- Two shots in a row that look the same. Change who we look at, the distance, or what they do.
- The biggest moment (the turn, the reveal, the goodbye) isn't the strongest picture. Give it a close face, the right light, an effect or music that stops.
- Something is hidden, cut off, too small to read, or in the way.
- An action the viewer has already seen twice.
Fix the shots that need it most, up to ${Math.max(6, Math.round(ep.shots.length / 4))}. If a shot works, leave it alone. Never change the order, the number of shots or the words.

A shot has this shape, with only these words:
${TOWN_SHAPE(Object.keys(ep.places || {}))}

Reply with only this JSON: {"fixes": [{"shot": its number, "why": "a few words", "now": {the whole shot, without "lines"}}]}`;
/** The video after that look. The words stay exactly as they were, whatever came back. */
export function watched(ep, a) {
  const by = new Map(arr(a?.fixes).filter((f) => ep.shots[+f?.shot - 1] && f.now && typeof f.now === 'object' && arr(f.now.actors).length + arr(f.now.props).length + (f.now.crowd ? 1 : 0)).map((f) => [+f.shot - 1, f.now]));
  return showIt({ ...ep, shown: undefined, shots: ep.shots.map((s, i) => (by.has(i) ? { ...cleanShot({ ...by.get(i), pause: by.get(i).pause ?? s.pause, music: by.get(i).music ?? s.music }, 'town', ep), lines: s.lines } : s)) });
}

// ---------- the director: a last pass over the pictures, done here, so every new video gets it at no cost ----------
const NEAR = ['close', 'face', 'mid'], plainShot = (s) => !isFight(s) && !s.crowd && !s.powers?.length && s.cut !== false && !(s.props || []).some((p) => p.put) && !['wide', 'high', 'over', 'low'].includes(s.camera) && !(s.props || []).some((p) => p.key) && !(s.actors || []).some((a) => a.lift || a.depth || a.on || a.do === 'hold up' || a.do === 'fall over' || a.then?.spot || a.then?.size || a.then?.poof || a.then?.wear);
const REACT = { shocked: ['gasp', 'freeze', 'hands up'], scream: ['hands up', 'panic', 'gasp'], nervous: ['scared', 'look around', 'shiver'], worried: ['think', 'look around', 'scared'], laughing: ['laugh', 'clap', 'fist pump'], proud: ['hands on hips', 'flex', 'bow'], smug: ['crossed arms', 'lean in', 'hands on hips'], sad: ['cry', 'look back', 'sit down'], angry: ['stomp', 'hands on hips', 'crossed arms'], happy: ['nod', 'cheer', 'clap', 'hop'], crying: ['cry'], sly: ['lean in', 'look around', 'whisper'], flat: ['shrug', 'crossed arms', 'nod'] };
/** Fixes what makes a video feel flat: the same picture twice in a row, one kind of camera move all the way through, somebody heard but not seen, music that never changes, people who only stand there. "script" carries the beats. Changes nothing the writer chose on purpose. */
export function direct(ep, script = []) {
  if (ep.show !== 'town') return ep; const S = ep.shots; let b = 0, at = 0; const beat = S.map((s) => { for (const l of s.lines || []) for (let i = at; i < Math.min(at + 4, script.length); i++) if (same(script[i].text) === same(l.text)) { b = +script[i].beat || b; at = i + 1; break; } return b; }), said = new Map(); S.forEach((s) => (s.lines || []).forEach((l) => said.set(l.who, (said.get(l.who) || 0) + 1))); const lead = [...said].sort((x, y) => y[1] - x[1])[0]?.[0];
  // Somebody who speaks and isn't in the picture steps in.
  S.forEach((s) => { for (const l of s.lines || []) { if (l.who === lead || (s.actors || []).some((a) => a.who === l.who) || (s.actors || []).length > 2 || s.place === 'signal') continue; const at = ['right', 'left', 'center', 'back right'].find((q) => !(s.actors || []).some((a) => a.spot === q)) || 'back'; (s.actors ||= []).push({ who: l.who, spot: at, face: 'camera', do: 'stand', mood: 'happy' }); } });
  // The first picture has to stop a thumb: near, and already moving.
  const first = S[0]; if (first) { if (first.camera === 'wide' && !first.crowd) first.camera = 'group'; if (['still', 'in', 'out'].includes(first.move || 'in')) first.move = 'punch'; }
  let run = 0, push = 0, turnOf = 0; S.forEach((s, i) => {
    const p = S[i - 1]; if (!p) return; const alone = (q) => (q.actors || []).map((a) => a.who).join(), twin = p.place === s.place && (p.camera || 'group') === (s.camera || 'group') && (alone(p) === alone(s) || NEAR.includes(s.camera));
    const samey = i > 1 && [S[i - 2], p, s].every((q) => (q.camera || 'group') === (s.camera || 'group')); if ((twin || samey) && plainShot(s) && s.actors?.length) { const was = [p.camera || 'group', S[i - 2]?.camera], many = s.actors.length > 1; s.camera = (many ? ['mid', 'group', 'close', 'face'] : ['close', 'mid', 'group', 'low']).find((c) => !was.includes(c)); if (NEAR.includes(s.camera) && !s.focus) { const w = (s.lines || [])[0]?.who, on = s.actors.map((a) => a.who); s.focus = on.includes(w) ? w : on[i % on.length]; } }
    // moving in is what the most watched stories do four times in five; the fifth one goes another way
    push = (s.move || 'in') === 'in' ? push + 1 : 0; if (push > 4) { s.move = ['left', 'out', 'right'][run++ % 3]; push = 0; }
    // three shots of somebody just standing: let the feeling do something
    if ((s.actors || []).length && [S[i - 2], p, s].every((q) => (q?.actors || []).length && q.actors.every((a) => a.do === 'stand' && !a.then))) { const a = s.actors[0], r = REACT[a.mood]; if (r) a.then = { at: 0.45, do: r[turnOf++ % r.length] }; }
  });
  // Music follows the story, unless the writer already changed it.
  if (S.filter((s, i) => i && s.music).length < 2 && beat.some((x) => x >= 6)) { const from = (n) => beat.findIndex((x) => x >= n), set = (i, m) => { if (i > 0 && !S[i].music) S[i].music = m; }, main = ep.music === 'none' || ep.music === 'tense' ? 'playful' : ep.music || 'playful'; set(from(6), 'tense'); set(from(8), 'none'); set(from(9), main); set(from(10), 'gentle'); set(from(11), main); }
  // A breath before the idea, and a sound where the story turns.
  const idea = beat.findIndex((x) => x >= 8), turn = beat.findIndex((x) => x >= 9), bad = beat.findIndex((x) => x >= 6); if (idea > 1) S[idea - 1].pause = Math.max(S[idea - 1].pause || 0, 0.4); if (turn > 0 && !S[turn].sound) S[turn].sound = 'riser'; if (bad > 0 && !S[bad].sound) S[bad].sound = 'sting';
  return showIt(ep); // last, so nothing above moves what the words need
}

// What still needs a look before posting.
export function checks(ep, tl, voiced) {
  const out = [], words = ep.shots.reduce((n, s) => n + (s.lines || []).reduce((m, l) => m + l.text.split(/\s+/).length, 0), 0), first = ep.shots[0]?.lines?.[0]?.text || ''; const add = (ok, text) => out.push({ ok, text });
  add(tl.outro >= 45 && tl.total <= 180, `${Math.round(tl.total)} seconds long${voiced ? '' : ' (a guess until the voices are made)'}${tl.total > 180 ? ': too long for a YouTube Short, which stops at 3 minutes. Cut a few shots' : tl.outro < 45 ? ': short. Aim for about a minute' : ''}`); add(first.split(/\s+/).length <= 16, first.split(/\s+/).length <= 16 ? 'The first line is short enough to hook' : 'The first line is long: try under 16 words'); if (ep.show === 'town') add(/^in this town/i.test(first), 'Opens with "In this town"');
  const long = ep.shots.findIndex((s, i) => tl.shots[i].dur > (ep.show === 'town' && s.cut !== false ? 9 : 5.5)); const per = tl.outro / Math.max(1, ep.shots.length); if (ep.show === 'town') add(per < 4.2, per < 4.2 ? 'The pictures change fast enough' : 'Few shots for its length: add reactions and examples'); add(long < 0, long < 0 ? 'No picture stays up too long' : `Shot ${long + 1} stays up ${tl.shots[long].dur.toFixed(1)} seconds: split it`); if (ep.show === 'manual') add((ep.sources || []).length >= 2, (ep.sources || []).length >= 2 ? `${ep.sources.length} sources listed. Open them and check the facts yourself` : 'Fewer than two sources: check every fact before posting'); void words; if (ep.show === 'town') { const bad = gradeScript(ep.shots.flatMap((s) => s.lines || []), { length: false }), has = (...k) => bad.find((b) => k.includes(b.id)), row = (good, ...k) => { const b = has(...k); add(!b, b ? b.text : good); }; row('The narrator carries the story', 'chat'); row('The rule is clear', 'rule', 'mystery'); row('The lines are short enough to say', 'pace'); row('Each line follows from the last', 'joined'); row('No stock phrases', 'stock'); row('The ending comes back to the rule', 'circle'); row('The sentences change length', 'choppy'); } else { const bad = gradeGear(ep.shots.flatMap((s) => s.lines || [])), row = (good, id) => { const b = bad.find((q) => q.id === id); add(!b, b ? b.text : good); }; row('The first line is an odd fact', 'hook'); row('No stock phrases', 'stock'); row('It has exact numbers or dates', 'exact'); row('It ends on a fact, not a lesson', 'end'); } return out;
}
