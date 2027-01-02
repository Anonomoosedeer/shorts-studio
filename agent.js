// The Story agent: writes whole stories from tales.js, on this device, without asking anybody. Nothing in here needs a page or the internet.
// A story is a small list of choices (the "state"). The same state always gives the same script, so swapping one part leaves the rest alone.
import { TALES } from './tales.js';
import { HERO } from './pack.js';
import { seeded } from './timeline.js';

export const KINDS = { funny: 'Funny', spooky: 'Spooky', adventure: 'Adventure', heartfelt: 'Heartfelt', mystery: 'Mystery', action: 'Action' };
export const OPENINGS = { rule: 'The rule of the town', action: 'Right in the action', confession: 'A confession', question: 'A question' };
export const ENDINGS = { twist: 'Twist', happy: 'Happy', bittersweet: 'Bittersweet', funny: 'Funny', cliffhanger: 'Cliffhanger' };
const look = (voice, build, hair, hairColor, outfit, top, o = {}) => ({ voice, build, skin: 'tan', hair, hairColor, outfit, top, bottom: '#3a4660', shoes: '#f4f1ea', ...o });
/** Who can tell the story. */
export const TELLERS = {
  dash: { label: 'Dash, our hero', name: HERO.name, look: { ...HERO } },
  girl: { label: 'A girl', name: 'Maya', look: look('kid girl', 'kid', 'ponytail', '#3a2618', 'hoodie', '#ffb02e') },
  boy: { label: 'A boy', name: 'Eli', look: look('kid boy', 'kid', 'curly', '#20181a', 'stripes', '#3f86e0', { skin: 'brown' }) },
  woman: { label: 'A woman', name: 'Nora', look: look('woman', 'adult', 'long', '#5a3520', 'sweater', '#3fa9a0', { skin: 'light' }) },
  man: { label: 'A man', name: 'Sam', look: look('young man', 'adult', 'short', '#3a2618', 'plaid', '#4f7a4a', { accent: '#2f4a2c' }) },
  oldwoman: { label: 'An old woman', name: 'Edith', look: look('older woman', 'adult', 'bun', '#dcd8e2', 'dress', '#b45fd6', { skin: 'light', extras: ['glasses'] }) },
  oldman: { label: 'An old man', name: 'Otto', look: look('older man', 'adult', 'bald', '#cfcad4', 'sweater', '#7d8a6a', { skin: 'peach', extras: ['glasses', 'stache'] }) },
};
const SHE = ['she', 'her', 'her'], HE = ['he', 'him', 'his'], grown = { extras: ['glasses'] };
/** Who the story is about besides the storyteller. "as" is how they are called the first time. */
export const PALS = {
  friendgirl: { label: 'Best friend (girl)', as: 'my best friend', names: ['Nia', 'Rosie', 'June', 'Tess'], is: SHE, look: look('kid girl', 'kid', 'puffs', '#20181a', 'dress', '#ffd23f', { skin: 'dark' }) },
  friendboy: { label: 'Best friend (boy)', as: 'my best friend', names: ['Omar', 'Theo', 'Gus', 'Finn'], is: HE, look: look('kid boy', 'kid', 'curly', '#2a1d18', 'tee', '#58b04a', { skin: 'brown' }) },
  sister: { label: 'Little sister', as: 'my little sister', names: ['Pia', 'Lulu', 'Dee', 'Wren'], is: SHE, look: look('kid girl', 'kid', 'ponytail', '#5a3320', 'overalls', '#ff7eb0', { skin: 'light' }) },
  brother: { label: 'Little brother', as: 'my little brother', names: ['Leo', 'Max', 'Benji', 'Ollie'], is: HE, look: look('kid boy', 'kid', 'spiky', '#5a3320', 'stripes', '#ff8a3d', { skin: 'light' }) },
  grandma: { label: 'Grandma', as: 'my', call: 'Grandma', is: SHE, look: look('older woman', 'adult', 'curly', '#dcd8e2', 'dress', '#b45fd6', { skin: 'light', ...grown }) },
  grandpa: { label: 'Grandpa', as: 'my', call: 'Grandpa', is: HE, look: look('older man', 'adult', 'bald', '#cfcad4', 'sweater', '#7d8a6a', { skin: 'light', extras: ['glasses', 'stache'] }) },
  mom: { label: 'Mom', as: 'my', call: 'Mom', is: SHE, look: look('woman', 'adult', 'long', '#5a3520', 'sweater', '#3fa9a0', { skin: 'light' }) },
  dad: { label: 'Dad', as: 'my', call: 'Dad', is: HE, look: look('man', 'tall', 'short', '#5a3520', 'plaid', '#4f7a4a', { skin: 'light', accent: '#2f4a2c', extras: ['beard'] }) },
  dog: { label: 'A talking dog', as: 'my dog', names: ['Biscuit', 'Waffles', 'Pepper'], is: HE, look: { kind: 'dog', voice: 'man 2' } },
  robot: { label: 'A robot', as: 'my robot', names: ['Bolt', 'Beep', 'Socket'], is: HE, look: { kind: 'robot', voice: 'tiny creature' } },
};
/** Where it can happen: how it is called, and how you say that something is there. */
export const PLACES = {
  'town square': ['the town square', 'in the town square'], park: ['the park', 'in the park'], hill: ['the big hill', 'on the big hill'], woods: ['the woods', 'in the woods'], beach: ['the beach', 'on the beach'], lake: ['the lake', 'by the lake'], farm: ['the old farm', 'on the old farm'],
  playground: ['the playground', 'at the playground'], graveyard: ['the graveyard', 'in the graveyard'], rooftop: ['the highest roof', 'on the highest roof'], library: ['the library', 'in the library'], museum: ['the museum', 'in the museum'], bakery: ['the bakery', 'at the bakery'], diner: ['the diner', 'at the diner'],
  supermarket: ['the supermarket', 'in the supermarket'], train: ['the old train', 'in the old train'], 'castle hall': ['the castle', 'in the castle'], stage: ['the theater', 'in the theater'], 'football field': ['the football field', 'on the football field'], arena: ['the arena', 'in the arena'], pool: ['the pool', 'at the pool'], workshop: ['the workshop', 'in the workshop'], moon: ['the moon', 'on the moon'],
};
export const ROLES = {
  mayor: { name: 'The mayor', voice: 'deep man', build: 'tall', skin: 'peach', hair: 'tophat', hairColor: '#4a4048', hat: '#23232e', outfit: 'suit', top: '#23232e', bottom: '#23232e', shoes: '#15151c', extras: ['stache'] },
  grubb: { name: 'Mr. Grubb', ...look('man 2', 'adult', 'swoop', '#2a1d18', 'suit', '#7a2f3a', { skin: 'peach', extras: ['tie', 'stache'] }) },
  lady: { name: 'The lady', ...look('woman 2', 'adult', 'bun', '#8a8490', 'shirt', '#5f7fb8', { extras: ['glasses'] }) },
  giant: { name: 'The giant', ...look('monster', 'giant', 'long', '#6a5a48', 'overalls', '#8a7a5a', { skin: 'tan', extras: ['beard'] }) },
  vane: { name: 'Captain Vane', ...look('woman 2', 'tall', 'long', '#a8322d', 'cloak', '#2b2b45', { skin: 'light' }) },
  ona: { name: 'Mrs. Ona', ...look('older woman', 'adult', 'bun', '#e6e2ea', 'apron', '#d8574a', { skin: 'brown', ...grown }) },
  caller: { name: 'Mrs. Finch', ...look('older woman', 'adult', 'curly', '#dcd8e2', 'dress', '#6aa5c9', { skin: 'light', ...grown }) },
  machine: { name: 'The robot', kind: 'giant robot', voice: 'monster' },
  man: { name: 'The man', ...look('man 2', 'adult', 'cap', '#3a2618', 'uniform', '#4a5f8a', { skin: 'brown' }) },
};

// ---------- reading the material ----------
const OPT = { '+': 'long', '~': 'funny', '!': 'scary' }, read = new Map();
/** One story's text as parts: { "open rule": [{ id, who, text, hints, opt }], setup: [...] } */
export function parse(key) {
  if (read.has(key)) return read.get(key); const parts = {}; let part = '';
  for (const raw of TALES[key].text.split('\n')) {
    let row = raw.trim(); if (!row) continue; const head = /^== (.+)$/.exec(row); if (head) { parts[(part = head[1])] = []; continue; }
    const opt = /^([+~!]) /.exec(row)?.[1]; if (opt) row = row.slice(2); const hints = /\s*\[([^\]]*)\]$/.exec(row); if (hints) row = row.slice(0, hints.index);
    const who = /^([A-Za-z]+): /.exec(row), id = who && (who[1] === 'Me' ? 'kid' : who[1]); if (who) row = row.slice(who[0].length);
    parts[part].push({ id: `${part}:${parts[part].length}`, who: id || 'kid', text: row, hints: hints ? hints[1].split(',').map((x) => x.trim()).filter(Boolean) : [], ...(opt ? { opt: OPT[opt] } : {}) });
  }
  read.set(key, parts); return parts;
}

// ---------- what somebody typed ----------
const plain = (v, n) => String(v ?? '').replace(/[\u0000-\u001f{}[\]<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n).trim();
/** "The Red Clocks!" becomes "red clocks". */
export const cleanThing = (v) => plain(v, 30).replace(/^(an?|the|my|our|some|his|her)\s+/i, '').replace(/[.,!?;:"]+/g, '').replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase()).replace(/^[A-Z\s]+$/, (x) => x.toLowerCase()).trim();
const cleanName = (v) => plain(v, 18).replace(/[^\p{L}\p{N}' .-]/gu, '').trim().replace(/^\p{Ll}/u, (x) => x.toUpperCase());
const cleanSay = (v) => { const s = plain(v, 60).replace(/^["“']+|["”']+$/g, ''); return !s ? '' : (/[.!?…]$/.test(s) ? s : s + '.').replace(/^\p{Ll}/u, (x) => x.toUpperCase()); };
const withA = (t) => (/^(a few|two|three|four|five|ten) /.test(t) ? t : (/^(hour|honest)/i.test(t) || (/^[aeiou]/i.test(t) && !/^(uni|use|euro|one\b|once)/i.test(t)) ? 'an ' : 'a ') + t);
const bans = (v) => plain(v, 200).toLowerCase().split(/[,;]| and /).map((x) => x.trim().replace(/^(no|any)\s+/, '')).filter((x) => x.length > 2).map((x) => new RegExp(`\\b${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/(es|s)$/, '')}(s|es)?\\b`, 'i'));
/** Only choices the agent knows, in the form it needs. Anything else counts as "Surprise me". */
export function cleanChoices(c) {
  const o = {}, pick = (k, from) => { if (c?.[k] && Object.hasOwn(from, c[k])) o[k] = c[k]; };
  pick('kind', KINDS); pick('teller', TELLERS); pick('pal', PALS); pick('place', PLACES); pick('opening', OPENINGS); pick('ending', ENDINGS); pick('tale', TALES);
  for (const [k, f] of [['tellerName', cleanName], ['palName', cleanName], ['thing', cleanThing], ['say', cleanSay]]) { const v = f(c?.[k]); if (v) o[k] = v; }
  const avoid = plain(c?.avoid, 200); if (avoid) o.avoid = avoid; if (c?.long) o.long = true; return o;
}
const MOODS = [['funny', /\b(funny|funniest|comedy|silly|hilarious|joke)\b/], ['spooky', /\b(spooky|scary|creepy|horror|haunted|ghosts?|halloween)\b/], ['adventure', /\b(adventure|quest|journey|treasure|explor\w+|pirates?)\b/], ['heartfelt', /\b(heartfelt|sad|emotional|touching|sweet|cry|love|family)\b/], ['mystery', /\b(mystery|mysterious|detective|clues?|who did it|secret)\b/], ['action', /\b(action|fights?|battle|chase|explosions?|superhero)\b/]];
const KIN = [['grandma', /\b(grandma|granny|nana|grandmother)\b/i], ['grandpa', /\b(grandpa|granddad|grandfather)\b/i], ['sister', /\bsister\b/i], ['brother', /\bbrother\b/i], ['mom', /\b(mom|mum|mother)\b/i], ['dad', /\b(dad|father)\b/i], ['dog', /\b(dog|puppy)\b/i], ['robot', /\b(my robot|robot (friend|buddy|pal))\b/i], ['friendgirl', /\b(best )?friend\b(?= (nia|rosie|june|tess)\b)/i], ['friendboy', /\bfriend\b/i]];
/** Takes what it can from an idea in plain words, and says what that was. "things" are the objects the studio can draw. */
export function readIdea(text, things = []) {
  const t = plain(text, 400), low = t.toLowerCase(), c = {}, used = []; if (!t) return { choices: c, used };
  const kind = MOODS.find(([, r]) => r.test(low)); if (kind) { c.kind = kind[0]; used.push(KINDS[kind[0]].toLowerCase()); }
  const kin = KIN.find(([, r]) => r.test(t)); if (kin) { c.pal = kin[0]; const name = new RegExp(`(?:${kin[1].source})\\s+(?:named\\s+|called\\s+)?([A-Z][a-z]+)`).exec(t), n = name?.at(-1); if (n && /^[A-Z]/.test(n)) c.palName = n; used.push(n ? `${PALS[c.pal].label.replace(/ \(.*/, '').toLowerCase()} ${n}` : PALS[c.pal].label.replace(/ \(.*/, '').toLowerCase()); }
  const place = Object.keys(PLACES).sort((a, b) => b.length - a.length).find((p) => new RegExp(`\\b${{ 'castle hall': 'castle', stage: 'theat(er|re)', rooftop: '(roof|rooftop)', woods: '(woods|forest)' }[p] || p}\\b`).test(low)); if (place) { c.place = place; used.push(PLACES[place][0]); }
  const thing = things.filter((x) => x.length > 2 && !PLACES[x]).sort((a, b) => b.length - a.length).find((x) => new RegExp(`\\b${x}\\b`).test(low) && !(c.place && PLACES[c.place][0].includes(x))); if (thing && !['tree', 'house', 'sun', 'star', 'moon', 'door', 'fire', 'hole'].includes(thing)) { c.thing = thing; used.push(withA(thing)); }
  const words = new Set(low.match(/[a-z']+/g)), best = Object.keys(TALES).filter((k) => !c.kind || TALES[k].kind === c.kind).map((k) => [TALES[k].words.split(' ').filter((w) => words.has(w)).length, k]).sort((a, b) => b[0] - a[0])[0]; if (best?.[0]) c.tale = best[1];
  return { choices: c, used };
}

// ---------- writing ----------
const from = (r, list) => list[Math.floor(r() * list.length)], up = (t) => t.replace(/^(["“]?)(\p{Ll})/u, (_, q, x) => q + x.toUpperCase()).replace(/([.!?]["”]?\s+)(\p{Ll})/gu, (_, a, x) => a + x.toUpperCase());
const fullName = (s) => { const p = PALS[s.pal]; return p.call ? p.call + (s.palName ? ' ' + s.palName : '') : s.palName; };
function filler(s) {
  const p = PALS[s.pal], [the, at] = PLACES[s.place], name = fullName(s), long = p.call ? `my ${p.call.toLowerCase()}${s.palName ? ' ' + s.palName : ''}` : `${p.as} ${name}`; let met = false;
  const map = { thing: s.thing, athing: withA(s.thing), the, at, say: s.say, he: p.is[0], him: p.is[1], his: p.is[2], me: s.tellerName };
  return (text, told = true) => up(text.replace(/\{(\w+)\}/gi, (_, k) => { k = k.toLowerCase(); if (k !== 'pal') return map[k] ?? ''; if (!told || met) return name; met = true; return long; })); // the first time we hear who it is
}
/** The lines a state is made of, before names go in. */
function rows(s) {
  const P = parse(s.tale), all = ['open ' + s.opening, 'setup', 'problem ' + s.problem, 'climax', 'end ' + s.ending].flatMap((k) => P[k]), no = bans(s.avoid);
  return all.filter((l) => !l.opt || (s[l.opt] && !no.some((r) => r.test(l.text))));
}
/** The finished script: title, cast and lines. Each line carries what its picture needs. */
export function write(s) {
  const T = TALES[s.tale], say = filler(s), lines = []; let place = s.place, time = 'day';
  for (const l of rows(s)) {
    const base = say(l.text, l.who === 'kid'), given = s.edits?.[l.id], h = l.hints.map((x) => (x === 'there' ? s.place : x)), here = h.find((x) => SPOTS.has(x)), when = h.find((x) => TIMES.includes(x)); if (here) { if (here !== place && !when) time = 'day'; place = here; } if (when) time = when;
    const names = /\{(pal|he|him|his)\}/i.test(l.text) || h.includes('pal'), star = h.includes('pal') ? 'pal' : h.find((x) => Object.hasOwn(ROLES, x));
    const pic = { place, time, ...(star ? { star } : {}), ...(names && l.who !== 'pal' ? { with: 'pal' } : {}), ...(/\{a?thing\}/.test(l.text) ? { thing: s.thing } : {}), hints: h.filter((x) => x !== here && x !== when && x !== 'pal' && x !== star) };
    if (given === undefined) { lines.push({ id: l.id, who: l.who, text: base, ...pic }); continue; }
    if (!given) { lines.push({ id: l.id, who: l.who, text: '', was: base, cut: true }); continue; }
    given.split('\n').forEach((text, i) => lines.push({ id: l.id, who: l.who, text, was: base, edited: true, more: i > 0, ...pic }));
  }
  const told = lines.filter((l) => l.text), used = new Set(['kid', ...told.flatMap((l) => [l.who, l.with, l.star]).filter(Boolean)]), words = told.reduce((n, l) => n + l.text.split(' ').length, 0), t = TELLERS[s.teller];
  const cast = [{ ...t.look, id: 'kid', name: s.tellerName }, { ...PALS[s.pal].look, id: 'pal', name: fullName(s) }, ...Object.keys(ROLES).map((id) => ({ ...ROLES[id], id }))].filter((c) => used.has(c.id));
  return { title: s.title || T.title, ...(s.title ? {} : { bigTitle: T.big }), description: filler(s)(T.pitch), cast, lines, words, secs: Math.round(words / 4.3 / 5) * 5 };
}
/** The place names and times of day a line can ask for. */
export const TIMES = ['day', 'sunset', 'night'];
export const SPOTS = new Set([...Object.keys(PLACES), 'street', 'yard', 'frozen lake', 'bedroom', 'kitchen', 'living room', 'office', 'classroom', 'school yard', 'staircase', 'shop']);

// ---------- pitching and shaping ----------
const fits = (s) => { const no = bans(s.avoid); if (!no.length) return true; const t = write(s); return !no.some((r) => r.test(t.title + ' ' + t.description) || t.lines.some((l) => r.test(l.text))); };
const around = (list, at) => list.map((_, i) => list[(i + at) % list.length]);
function build(c, tale, seed) {
  const T = TALES[tale], r = seeded(seed + tale), pal = c.pal || from(r, T.pal), P = PALS[pal], teller = c.teller || 'dash', names = (P.names || []).filter((n) => n !== c.tellerName);
  const s = { tale, seed, teller, tellerName: c.tellerName || TELLERS[teller].name, pal, palName: c.palName || (P.names ? from(r, names) : ''), thing: c.thing || from(r, T.thing), place: c.place || from(r, T.place), say: c.say || from(r, T.say), opening: '', problem: 0, ending: '', edits: {}, ...(c.long ? { long: true } : {}), ...(c.avoid ? { avoid: c.avoid } : {}) };
  const opens = c.opening ? [c.opening] : around(Object.keys(OPENINGS), Math.floor(r() * 4)), ends = c.ending ? [c.ending] : around(Object.keys(ENDINGS), r() < 0.5 ? 0 : Math.floor(r() * 5)), first = Math.floor(r() * 2);
  const things = c.thing ? [c.thing] : [s.thing, ...T.thing]; for (const thing of c.avoid ? things : [s.thing]) for (const ending of ends) for (const problem of [first, 1 - first]) for (const opening of opens) { const v = { ...s, thing, ending, problem, opening }; if (fits(v)) return v; }
  return null;
}
export const about = (s) => { const t = write(s); return { kind: TALES[s.tale].kind, title: t.title, hook: t.lines.find((l) => l.text)?.text || '', pitch: t.description, problem: filler(s)(TALES[s.tale].problems[s.problem]), secs: t.secs }; };
/** Three different stories to choose from. "page" counts up when somebody asks for others. Fewer, or none, when the words to avoid rule them out. */
export function pitches(choices, page = 0, base = 'a') {
  const c = cleanChoices(choices), r = seeded(base), mix = Object.keys(TALES).map((k) => [r(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), pool = mix.filter((k) => !c.kind || TALES[k].kind === c.kind);
  const list = c.kind ? around(pool, page) : around(pool, (page * 3) % pool.length), out = []; if (c.tale && !page && pool.includes(c.tale)) { list.splice(list.indexOf(c.tale), 1); list.unshift(c.tale); }
  for (const fresh of [true, false]) for (const k of list) { if (out.length > 2) break; if (out.some((s) => s.tale === k) || (fresh && !c.kind && out.some((s) => TALES[s.tale].kind === TALES[k].kind))) continue; const s = build(c, k, `${base}:${page}`); if (s) out.push(s); }
  return out;
}
/** Another version of one part: "problem", "ending" or "opening". Gives null when the words to avoid leave nothing else. */
export function swap(s, what, to) {
  const all = { problem: [0, 1], ending: Object.keys(ENDINGS), opening: Object.keys(OPENINGS) }[what], list = to !== undefined ? [to] : around(all, all.indexOf(s[what]) + 1).slice(0, -1);
  for (const v of list) { const n = { ...s, [what]: v }; if (fits({ ...n, edits: {} })) return n; } return null;
}
export const problemsOf = (s) => TALES[s.tale].problems.map((p) => filler(s)(p));
/** Puts somebody's own words in a line. Empty cuts the line, and the old words bring it back as it was. */
export function edit(s, id, text) {
  const edits = { ...s.edits }, said = String(text ?? '').split('\n').map((x) => plain(x, 250)).filter(Boolean).join('\n'), was = write({ ...s, edits: { ...edits, [id]: undefined } }).lines.find((l) => l.id === id)?.text;
  if (said === was) delete edits[id]; else edits[id] = said; return { ...s, edits };
}
/** Somebody's own title. Empty brings the story's own one back. */
export const retitle = (s, v) => { const { title: _, ...n } = s, t = plain(v, 70); return t && t !== TALES[s.tale].title ? { ...n, title: t } : n; };
/** A state that was kept on the device, or null when it is from another time or damaged. */
export function revive(s) {
  if (!s || typeof s !== 'object' || ![[s.tale, TALES], [s.teller, TELLERS], [s.pal, PALS], [s.place, PLACES], [s.opening, OPENINGS], [s.ending, ENDINGS]].every(([k, o]) => typeof k === 'string' && Object.hasOwn(o, k)) || ![0, 1].includes(s.problem)) return null;
  const c = cleanChoices(s); if (!c.thing || !c.say || !c.tellerName) return null; const edits = Object.fromEntries(Object.entries(s.edits && typeof s.edits === 'object' ? s.edits : {}).filter(([, v]) => typeof v === 'string'));
  return { tale: s.tale, seed: String(s.seed || ''), teller: s.teller, tellerName: c.tellerName, pal: s.pal, palName: c.palName || '', thing: c.thing, place: s.place, say: c.say, opening: s.opening, problem: s.problem, ending: s.ending, edits, ...(plain(s.title, 70) ? { title: plain(s.title, 70) } : {}), ...(c.avoid ? { avoid: c.avoid } : {}), ...Object.fromEntries(['long', 'funny', 'scary'].filter((k) => s[k]).map((k) => [k, true])) };
}
