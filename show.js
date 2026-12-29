// What the words say, the picture shows. Reads every line of a story next to its shot and puts in what is missing: the thing
// that breaks really breaks, what is hidden under a bed goes under a bed, and a wished-for mustache grows on a face.
// It only knows words, so it runs anywhere and is easy to test. town.js does the drawing.
import { CREATURES } from './creatures.js';

export const SHOWN = 2; // stories checked by an older version of this file are checked again
/** What somebody can suddenly have on their face or head. */
export const WEAR = ['mustache', 'beard', 'glasses', 'crown', 'clown nose', 'long nose', 'bunny ears', 'cat ears', 'halo', 'horns', 'eye patch', 'party hat'];
export const PUT = ['under', 'in', 'on', 'behind'];
/** Furniture a room already has, so that "under my bed" is the bed in the picture: middle, top, half width, half depth, and whether things are stuck to its front. */
const BED = { x: -2.3, z: -1.35, top: 0.76, w: 0.8, d: 1.18 }, PILLOW = { x: -2.0, z: -2.17, low: 0.7, top: 0.9, w: 0.31, d: 0.26, soft: 1 };
export const ROOM = { bedroom: { bed: BED, pillow: PILLOW }, 'pink bedroom': { bed: BED, pillow: PILLOW }, kitchen: { fridge: { x: -2.95, z: -2.2, top: 2.66, w: 0.62, d: 0.5, front: 1.5 } } };
/** When a thing that breaks lets go, and when it hits the floor, in seconds from the start of its shot. */
export const FALL = 0.36, dropAt = (dur) => Math.min(0.55, dur * 0.28), smashAt = (dur) => dropAt(dur) + FALL;
/** "under bed" as [how, what], or null. */
export const putOf = (v) => { const m = /^(under|in|on|behind) ([a-z0-9 ]{2,28})$/.exec(String(v || '').toLowerCase().trim()); return m && [m[1], m[2]]; };

/** What is on the blackboard, by what the lesson is about. */
export const BOARD = { '': 'A B C  1 2 3', math: '+  -  x  =  +', history: '1492  1776', science: 'H2O = water', music: 'do re mi fa', spelling: 'c-a-t  cat', art: 'red + blue = ?' };
const LESSON = [['math', /\b(math|maths|multiplication|fractions?|algebra|times tables?)\b/i], ['history', /\bhistory\b/i], ['science', /\b(science|chemistry|biology|physics)\b/i], ['music', /\b(music|choir) (class|lesson|test|teacher)\b/i], ['spelling', /\bspelling\b/i], ['art', /\bart (class|lesson|teacher)\b/i]];
/** The lesson of the whole story, so the board never changes between two shots. */
export function boardOf(ep) {
  const said = ep.shots.filter((s) => s.place === 'classroom').flatMap((s) => (s.lines || []).map((l) => l.text)).join(' '); return LESSON.find(([, r]) => r.test(said))?.[0] || '';
}

const NOUN = { // what people say: the thing the studio has
  teapot: 'teapot', vase: 'vase', mug: 'teacup', cup: 'teacup', teacup: 'teacup', plate: 'plates', plates: 'plates', dish: 'plates', dishes: 'plates', bowl: 'bowl', jar: 'jar', lamp: 'lamp', mirror: 'mirror', bottle: 'bottle', glass: 'bottle', window: null, clock: 'clock', phone: 'phone', tv: 'tv', television: 'tv', radio: 'radio', camera: 'camera', trophy: 'trophy', statue: 'statue', snowman: 'snowman', egg: 'egg', lightbulb: 'lightbulb', pot: 'pot', cake: 'cake', chair: 'chair',
  note: 'letter', letter: 'letter', drawing: 'paper', drawings: 'paper', picture: 'paper', pictures: 'paper', paper: 'paper', homework: 'paper', list: 'paper', map: 'paper', photo: 'photo', photos: 'photo', key: 'key', book: 'book', diary: 'book', sock: 'sock', shoe: 'shoe', box: 'box', gift: 'gift', present: 'gift', cookie: 'plates', sandwich: 'sandwich', apple: 'apple', potato: 'potato', ball: 'ball', phone_: null };
const BREAKS = ['teapot', 'vase', 'mug', 'cup', 'teacup', 'plate', 'plates', 'dish', 'dishes', 'bowl', 'jar', 'lamp', 'mirror', 'bottle', 'glass', 'clock', 'phone', 'tv', 'television', 'radio', 'camera', 'trophy', 'statue', 'snowman', 'egg', 'lightbulb', 'pot'];
const LIKE = { 'table lamp': ['lamp'], teapot: ['pot', 'teacup', 'jar', 'bottle'], vase: ['jar', 'pot', 'plant', 'bottle'], letter: ['paper', 'receipt', 'book'], paper: ['letter', 'receipt', 'poster'] }; // what gets used instead when somebody doesn't know the right thing is there
const HOLDERS = { bed: 'bed', pillow: 'pillow', rug: null, table: 'table', desk: 'table', chair: 'chair', box: 'box', bucket: 'bucket', suitcase: 'suitcase', trash: 'trash', bin: 'trash', jar: 'jar', fridge: 'fridge', refrigerator: 'fridge', counter: 'counter', tree: 'tree', door: 'door', statue: 'statue', car: 'car' };
const FACE = { mustache: 'mustache', moustache: 'mustache', beard: 'beard', glasses: 'glasses', crown: 'crown', 'clown nose': 'clown nose', 'long nose': 'long nose', 'bunny ears': 'bunny ears', 'rabbit ears': 'bunny ears', 'cat ears': 'cat ears', halo: 'halo', horns: 'horns', 'eye patch': 'eye patch', eyepatch: 'eye patch', 'party hat': 'party hat' };
const any = (o) => Object.keys(o).filter((k) => o[k]).sort((a, b) => b.length - a.length).join('|');
const OWNER = "(?:(?:my|her|his|the|a|an|our|their|your|its|that|this|some|[a-z]+(?:'s|s'))\\s+)*(?:[a-z-]+\\s+){0,2}?";
const NOT = /\b(don'?t|didn'?t|never|not|no one|nobody|if|almost|nearly|could|would|might|can'?t|won'?t|before|without|wish(es)?|to)\s*(\w+\s*)?$/;
const BROKE = new RegExp(`\\b(broke|breaks|smashed|smashes|shattered|knocked over|dropped)\\s+${OWNER}(${BREAKS.join('|')})\\b`, 'i'), WASBROKE = new RegExp(`\\b(${BREAKS.join('|')})\\s+(?:just\\s+|fell and\\s+)?(broke|shattered|smashed|cracked in (?:half|two))\\b`, 'i');
const PLACED = new RegExp(`\\b(hid|hides?|slid|slides|puts?|shoved|stuffed|tucked|pushed|stuck|taped|hung|placed|found|kept|keeps|left|dropped)\\b([^.,!?]{0,60}?)\\b(under|underneath|inside|into|in|on|behind)\\s+${OWNER}(${any(HOLDERS)})\\b`, 'i');
const LIES = new RegExp(`\\b(${any(NOUN)})\\s+(?:(?:was|is|were|lay|sat|stuck)\\s+)?(under|inside|in|on|behind)\\s+${OWNER}(${any(HOLDERS)})\\b`, 'i');
const WORE = new RegExp(`\\b(wished for|got|grew|grows|gets|woke up with|wore|wears|put on|puts on|has|had|wearing|gave (?:him|her|me|[a-z]+))\\s+(?:himself\\s+|herself\\s+|myself\\s+)?${OWNER}(${any(FACE)})\\b`, 'i');
const TURNED = new RegExp(`\\b(turned|turns|changed|changes)\\s+(?:(him|her|me|them|my|[a-z]+)\\s+)?(?:[a-z]+\\s+)?into\\s+(?:a|an)\\s+(?:[a-z-]+\\s+)?(${CREATURES.slice().sort((a, b) => b.length - a.length).join('|')})\\b`, 'i');
const INSIDE = /room|kitchen|office|hallway|house|shop|store|library|cafe|diner|attic|basement|garage/i, FLAT = ['paper', 'letter', 'photo', 'poster'], NEAR = ['close', 'face', 'high', 'low', 'over'];
const how = (w) => ({ underneath: 'under', inside: 'in', into: 'in' })[w.toLowerCase()] || w.toLowerCase();
const part = (text, i) => Math.round(Math.max(0.12, Math.min(0.85, i / Math.max(1, text.length))) * 100) / 100;

const SHEET = ['paper', 'letter', 'photo', 'receipt'], IDLE = ['stand', 'hide', 'peek', 'reach', 'point', 'look up', 'think', 'freeze', 'hold up', 'shrug', 'gasp', 'nod', 'kneel'];
/** A sheet of paper doesn't hang in the air or stand on its edge: somebody who has their hands free holds it up. Unless the words say that it flies. */
export function inHand(s, ep) {
  const said = (s.lines || []).map((l) => l.text).join(' '), beast = (id) => ep.cast.find((c) => c.id === id)?.kind; if (ep.show !== 'town' || s.powers?.length || s.fight || /\b(float|floats|floated|floating|fl(y|ies|ew|ying)|blew|wind|magic|air|sky)\b/i.test(said)) return s;
  for (const p of s.props || []) { if (!SHEET.includes(p.thing) || p.by || p.put || ![undefined, 'still', 'float', 'shake', 'glow'].includes(p.act) || p.at === 'sky' || p.size === 'giant') continue;
    const free = (s.actors || []).filter((a) => !beast(a.who) && !a.on && !(a.size < 0.5) && IDLE.includes(a.do || 'stand') && !s.props.some((q) => q.by === a.who)), a = free.find((x) => (s.lines || []).some((l) => l.who === x.who)) || free[0]; if (!a) continue;
    p.by = a.who; a.do = 'hold up'; if (a.face !== 'camera') a.face = 'camera'; for (const k of ['at', 'act', 'size']) delete p[k]; if (a.then?.do) delete a.then.do; }
  return s;
}
/** The story with everything its words promise in the picture. Gives back a copy, and leaves alone what is already shown. */
export function showIt(ep) {
  if (ep?.show !== 'town' || ep.shown === SHOWN) return ep; const e = structuredClone(ep), broken = new Map(), worn = new Map(), lies = new Map(), gagged = new Set(), swaps = new Map(); let last = null, he = null, stash = null;
  // Who a few words are about: the last person named in them, or whoever says "I".
  const whoIn = (words, line) => { let best = null, at = -1; for (const c of e.cast) for (const n of new Set([c.name, c.name.split(' ')[0], c.id])) { if (/^(the|old|mr|mrs|ms|dr)\.?$/i.test(n) || n.length < 2) continue; const m = [...words.matchAll(new RegExp(`\\b${n.replace(/[^\w ]/g, '.')}\\b`, 'gi'))].at(-1); if (m && m.index >= at) { at = m.index; best = c.id; } } const me = [...words.matchAll(/\b(I|me)\b/g)].at(-1); if (me && me.index > at) best = line.who; else if (!best && /\b(he|she|him|her)\b/i.test(words)) best = he; return best; };
  const free = (s) => ['right', 'left', 'center', 'back right', 'back left'].find((q) => !(s.actors || []).some((a) => a.spot === q)) || 'back';
  const out = []; for (const s of e.shots) {
    s.props ||= []; s.actors ||= []; const P = s.props, A = s.actors, text = (s.lines || []).map((l) => l.text).join(' '), low = text.toLowerCase(), before = out.at(-1);
    // the right thing instead of the nearest one, now that it's there
    for (const p of P) { const n = swaps.get(p.thing + '|' + (p.by || '')); if (n) p.thing = n; }
    for (const [n, near] of [['tiger', 'cat'], ['lion', 'cat'], ['wolf', 'dog'], ['puppy', 'dog']]) if (CREATURES.includes(n) && new RegExp(`\\b${n}s?\\b`).test(low) && !new RegExp(`\\b${near}s?\\b`).test(low) && !P.some((p) => p.thing === n)) { const p = P.find((q) => q.thing === near); if (p) { swaps.set(near + '|' + (p.by || ''), n); p.thing = n; if (n === 'tiger' || n === 'lion') delete p.color; } }
    for (const n of ['teapot', 'vase']) if (new RegExp(`\\b${n}s?\\b`).test(low) && !P.some((p) => p.thing === n) && !e.things?.[n]) { const p = P.find((q) => LIKE[n].includes(q.thing)); if (p) { p.thing = n; if (broken.get(n)) p.color = broken.get(n); } }
    const indoors = INSIDE.test(s.place); if (indoors && /\blamp\b/.test(low) && !/\bstreet ?lamp/.test(low)) for (const p of P) if (p.thing === 'lamp') p.thing = 'table lamp'; // the other one stands in the street
    for (const line of s.lines || []) {
      const t = line.text;
      // ---- something breaks. The first time it is told is when it is seen.
      let m = BROKE.exec(t), noun = m?.[2], from = m?.index; if (!m && (m = WASBROKE.exec(t))) { noun = m[1]; from = m.index; }
      if (m && !NOT.test(t.slice(0, from)) && !/^(egg|pot)$/i.test(noun) | /broke|smash|shatter/i.test(m[0]) && !/\b(the one|who|whoever|that)\s*$/i.test(t.slice(0, from))) {
        const name = noun.toLowerCase(), thing = e.things?.[name] ? name : name === 'lamp' && indoors ? 'table lamp' : NOUN[name]; if (thing && !broken.has(thing)) {
          const same = (p) => p.thing === thing || (LIKE[thing] || []).includes(p.thing), doer = whoIn(t.slice(0, from), line), mine = P.find(same), color = mine?.color; broken.set(thing, color); last = thing;
          if (![...P, ...(before?.props || [])].some((p) => same(p) && p.act === 'break')) {
            const event = (q) => { const p = q.props.find(same) || (q.props.push({ thing, at: 'center' }), q.props.at(-1)), who = q.actors.find((a) => a.who === doer) || q.actors[0]; Object.assign(p, { thing, act: 'break', key: true }); if (color) p.color = color; delete p.how; delete p.put; delete p.size; if (who && !e.cast.find((c) => c.id === who.who)?.kind) { p.by = who.who; who.then = { mood: 'shocked', ...(who.then || {}), at: 0.34, do: 'gasp' }; if (['hide', 'stand', 'hold up', 'sleep'].includes(who.do)) who.do = 'carry'; } else { delete p.by; p.at = 'center'; } q.cut = false; if (q.camera !== 'wide') q.camera = 'group'; /* the floor has to be in it */ if (['crack', 'thud', 'boom'].includes(q.sound)) delete q.sound; if (!(q.lines || []).length) q.seconds = Math.max(1.5, q.seconds || 0); };
            const later = /\b(hid|hide|swept|glued|pieces|picked up|threw)\b/i.test(t);
            if (before && !(before.lines || []).length && before.place === s.place && before.props.some(same)) event(before);
            else if (later) { const q = { ...structuredClone(s), lines: [], camera: 'mid', move: 'shake', seconds: 1.3, props: P.filter(same).map((p) => ({ ...p })), actors: A.filter((a) => a.who === (doer || A[0]?.who)).map((a) => ({ who: a.who, spot: 'center', face: 'camera', do: 'carry', mood: 'happy' })) }; delete q.focus; delete q.badge; delete q.music; event(q); out.push(q); } else event(s);
            if (later) { const p = P.find(same) || (P.push({ thing, at: 'left' }), P.at(-1)); Object.assign(p, { thing, act: 'broken', key: true }); if (color) p.color = color; delete p.by; delete p.how; delete p.size; }
          }
        }
      }
      // ---- something is under, in, on or behind something else
      let q = PLACED.exec(t), obj = q?.[2], rel = q?.[3], hold = q?.[4]; if (!q && (q = LIES.exec(t))) { obj = q[1]; rel = q[2]; hold = q[3]; }
      if (q && !NOT.test(t.slice(0, q.index))) {
        const target = HOLDERS[hold.toLowerCase()], w = how(rel), names = (obj.toLowerCase().match(/[a-z]+/g) || []).map((x) => NOUN[x]).filter(Boolean), pieces = /\bpieces\b/i.test(obj) && last; const want = pieces ? [pieces] : names.length ? names : last && /\b(it|them)\b/i.test(obj) ? [last] : target === 'fridge' && /\b(it|them)\b/i.test(obj) ? ['paper', 'letter', 'photo'] : [];
        const has = (ROOM[s.place] || {})[target], fits = target && target !== 'fridge' || has; const is = (p) => want.some((n) => p.thing === n || (LIKE[n] || []).includes(p.thing)) && p.thing !== target;
        if (fits && want.length && !P.some((p) => p.put)) { let p = P.find((x) => is(x) && !x.by) || P.find(is); if (!p && P.length < 5) P.push(p = { thing: want[0], at: 'right' });
          if (p) { p.put = `${w} ${target}`; delete p.by; delete p.how; delete p.act; delete p.size; if (pieces) p.act = 'broken'; p.key = true; if (/^(hid|slid|slides|shoved|stuffed|tucked|pushed|puts?)$/i.test(q[1])) p.slide = true;
            if (has) { for (const n of ['bed', 'pillow', 'fridge']) if ((ROOM[s.place] || {})[n]) for (let i = P.length; i--;) if (P[i] !== p && P[i].thing === n) P.splice(i, 1); } else if (!P.some((x) => x.thing === target)) P.push({ thing: target, at: 'right' }); if (target === 'pillow' && !has) { const pillow = P.find((x) => x.thing === 'pillow'), bed = P.find((x) => x.thing === 'bed'); if (pillow && bed) pillow.put = 'on bed'; }
            const side = has && !P.some((x) => x.thing === target && ['right', 'far right', 'back right'].includes(x.at)) ? 'left' : P.find((x) => x.thing === target)?.at || 'right'; const a = A[0];
            if (a && A.length === 1) { a.spot = target === 'fridge' ? 'back left' : has ? 'left' : /right/.test(side) ? 'left' : 'right'; a.face = has ? 'left' : /right/.test(side) ? 'right' : 'left'; if (p.slide && w === 'under' && target === 'bed') { a.do = 'kneel'; delete a.then; } else if (p.slide && target === 'pillow') { a.do = 'reach'; delete a.then; if (has) a.depth = -1.25; } else if (['hide', 'hold up', 'freeze'].includes(a.do)) a.do = 'reach'; }
            s.camera = w === 'under' && (target === 'bed' || target === 'pillow') ? 'high' : target === 'fridge' ? 'wide' : 'group'; s.cut = false; if (!/^on/.test(p.put)) stash = { place: s.place, at: out.length, p: { ...p, key: true } };
            if (target === 'fridge') for (const x of P) if (['paper', 'letter', 'photo'].includes(x.thing) && !x.by && !x.put) x.put = 'on fridge';
          } }
      }
      // ---- somebody suddenly has something on their face
      m = WORE.exec(t); if (m && !NOT.test(t.slice(0, m.index).replace(/\bwish\w*\s*$/i, ''))) {
        const item = FACE[m[2].toLowerCase()], gave = /^gave (\w+)/i.exec(m[1]), who = gave ? whoIn(gave[1], line) || whoIn(t.slice(0, m.index), line) : whoIn(t.slice(0, m.index), line), c = e.cast.find((x) => x.id === who); if (c && !c.kind && !worn.get(who)?.has(item)) {
          let a = A.find((x) => x.who === who); if (!a && A.length < 4) A.push(a = { who, spot: free(s), face: 'camera', do: 'stand', mood: 'happy' }); if (a && !(a.wear || []).includes(item) && !(a.then?.wear || []).includes(item)) {
            if (/wished|got|grew|gets|gave|woke/i.test(m[1])) { const poof = t.search(/\bpoof\b/i); a.then = { at: Math.min(0.55, part(t, poof > 0 ? poof : m.index + m[1].length)), do: 'hands on hips', mood: 'proud', wear: [item] }; if (['hold up', 'hide', 'sleep'].includes(a.do)) a.do = 'stand'; a.face = 'camera'; s.props = P.filter((p) => !(p.by === who && ['photo', 'mirror', 'poster', 'paper'].includes(p.thing))); s.camera = 'close'; s.focus = who; s.cut = false; s.pause = Math.max(s.pause || 0, 0.8); if (s.sound === 'boing') delete s.sound; } else a.wear = [...(a.wear || []), item];
          } worn.set(who, (worn.get(who) || new Set()).add(item)); a && (a.fresh = item);
        }
      }
      // ---- a wish comes true in front of us: it isn't there yet when the line starts
      m = /\b(?:wished (?:for|up)|conjured|magicked up)\s+(?:a|an|some)\s+([a-z]+(?: [a-z]+){0,2})/i.exec(t); if (m && !NOT.test(t.slice(0, m.index))) { const w = m[1].toLowerCase().split(' '), p = P.find((q) => w.includes(q.thing) || w.some((x) => NOUN[x] === q.thing)); if (p && !p.act && !p.put) { delete p.by; delete p.how; p.act = 'appear'; p.key = true; s.cut = false; if (!/^(left|right|center|front)$/.test(p.at)) p.at = free(s); if (A.some((a) => a.spot === p.at)) p.at = free(s); if (A.some((a) => a.do === 'sleep') && ((ROOM[s.place] || {}).bed || P.some((q) => q.thing === 'bed'))) { p.put = 'on bed'; if ((ROOM[s.place] || {}).bed) s.props = P.filter((q) => q.thing !== 'bed'); } } }
      // ---- somebody turns into an animal
      m = TURNED.exec(t); if (m && !NOT.test(t.slice(0, m.index))) { const beast = m[3].toLowerCase(), who = (m[2] && whoIn(m[2], line)) || whoIn(t.slice(0, m.index), line), a = A.find((x) => x.who === who); if (a && e.cast.find((c) => c.id === who)?.kind !== beast && !s.props.some((p) => p.thing === beast) && !a.then?.size) { a.then = { ...(a.then || {}), at: 0.52, poof: true, size: 0.02 }; delete a.then.spot; s.props.push({ thing: beast, at: ['left', 'right', 'center', 'back', 'far left', 'far right', 'back left', 'back right'].includes(a.spot) ? a.spot : 'center', act: 'appear', key: true }); s.cut = false; } }
      const named = whoIn(t, line); if (named && named !== line.who) he = named;
    }
    if (A.length === 1 && A[0].face === 'away' && !A[0].then && (s.lines || []).some((l) => l.who === A[0].who) && !P.some((p) => !p.by && !/^(back|sky)/.test(p.at || '')) && !['walk away', 'walk out', 'run'].includes(A[0].do)) A[0].face = 'camera'; // somebody alone who talks shows their face
    // ---- what stays true afterwards
    for (const a of A) { const has = worn.get(a.who); if (has) { const now = [...has].filter((x) => x !== a.fresh || !(a.then?.wear || []).includes(x)); if (now.length) a.wear = [...new Set([...(a.wear || []), ...now])]; } delete a.fresh; }
    for (const p of s.props) { const k = (p.text || p.thing).toLowerCase(); if (/^on fridge/.test(p.put || '')) lies.set(k, [s.place, p.put]); else if (!p.by && !p.put && p.size !== 'big' && A.length && lies.get(k)?.[0] === s.place) p.put = lies.get(k)[1]; if (p.how === 'head' && gagged.has(p.thing)) p.how = 'mouth'; }
    // a line about the note on the fridge shows the fridge, with whoever it is about standing at it
    if (s.props.some((p) => /^on fridge/.test(p.put || '')) && /\b(notes?|drawings?|letter|picture|photo|fridge)\b/i.test(text)) { for (const p of s.props) if (FLAT.includes(p.thing) && !p.by) { p.put = 'on fridge'; p.key = true; if (p.text && p.thing !== 'photo') p.thing = 'paper'; /* an envelope can't be read, and a poster hides the whole door */ if (p.size) delete p.size; } const who = whoIn(text, (s.lines || [])[0] || {}), a = A.find((x) => x.who === who) || A[0]; if (a && !['back left', 'far left'].includes(a.spot)) { const other = A.find((x) => x !== a && /left/.test(x.spot)); if (other) other.spot = 'right'; a.spot = 'back left'; a.face = 'left'; if (['stand', 'hold up', 'freeze', 'sit', 'point'].includes(a.do)) a.do = 'reach'; if (a.then?.do === 'point') delete a.then; } if (NEAR.includes(s.camera) || s.camera === 'mid' || s.camera === 'group') s.camera = 'wide'; s.cut = false; }
    const gag = /\b(sock|tape|bandana|scarf)\s+(?:over|on|around|in)\s+\w+(?:'s)?\s+(?:mouth|nose|snout)\b/i.exec(text); if (gag) { gagged.add(gag[1].toLowerCase()); for (const p of s.props) if (p.thing === gag[1].toLowerCase()) { const other = A.find((a) => a.who !== p.by); if (p.by && other && p.how !== 'mouth') { p.by = other.who; p.how = 'mouth'; } if (p.how === 'mouth') { s.cut = false; const on = P.find((p) => p.how === 'mouth')?.by; if (on) { s.camera = 'mid'; s.focus = on; } } } }
    // Right after something was hidden, it is still there, and nobody hides behind a box that was never in the story.
    if (stash && stash.place === s.place && out.length > stash.at && out.length - stash.at < 3) { if (!P.some((p) => p.put) && P.length < 5) { const t = stash.p.put.split(' ')[1]; if ((ROOM[s.place] || {})[t]) { s.props = s.props.filter((p) => p.thing !== t); } if ((ROOM[s.place] || {})[t] || s.props.some((p) => p.thing === t)) { s.props.push({ ...stash.p, slide: undefined, key: undefined }); for (const a of A) if (a.do === 'hide') a.do = 'kneel'; } } } else if (out.length > (stash?.at ?? 0)) stash = null;
    inHand(s, e); if (!s.props.length) delete s.props; out.push(s);
  }
  e.shots = out; e.shown = SHOWN; return e;
}

/** Lines that name something the picture doesn't have, for whoever looks at the pictures next. */
export function unshown(ep) {
  const out = [], kinds = new Set(ep.cast.map((c) => c.kind).filter(Boolean)); ep.shots.forEach((s, i) => { const t = (s.lines || []).map((l) => l.text).join(' ').toLowerCase(), has = new Set((s.props || []).map((p) => p.thing)), own = ROOM[s.place] || {}, miss = new Set();
    for (const w of t.match(/[a-z]+/g) || []) { const n = NOUN[w] || (CREATURES.includes(w) ? w : null); if (n && !has.has(n) && !own[n] && !kinds.has(n) && !(LIKE[n] || []).some((x) => has.has(x))) miss.add(w); }
    for (const k in FACE) if (t.includes(k) && !(s.actors || []).some((a) => [...(a.wear || []), ...(a.then?.wear || [])].includes(FACE[k]))) miss.add(k);
    if ((BROKE.test(t) || WASBROKE.test(t)) && !(s.props || []).some((p) => /^(break|broken)$/.test(p.act || ''))) miss.add('something breaking'); if (miss.size) out.push({ shot: i + 1, words: [...miss] }); }); return out;
}
