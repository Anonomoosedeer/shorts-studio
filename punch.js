// The editor's instinct: which word in a line carries the weight, where the twist falls, and how one scene turns into the next.
// The pictures, the captions and the sound all ask here, so a camera hit, a big word and a thump always land together.
import { clamp, seeded } from './timeline.js';
import { scoreOf, whips } from './edit.js';
import { isFight } from './fight-list.js';
import { LOOK_IDS } from './film-looks.js';

export const ENERGY = ['calm', 'lively', 'wild'];
export const energyOf = (ep) => (ENERGY.includes(ep.energy) ? ep.energy : 'lively');
/** The look and the energy of a story, as far as the studio knows them. */
export const styleOf = (e) => ({ ...(LOOK_IDS.includes(e?.look) ? { look: e.look } : {}), ...(ENERGY.includes(e?.energy) ? { energy: e.energy } : {}), ...(e?.ending === 'loop' ? { ending: 'loop' } : {}) });
export const GAP = { calm: 7, lively: 2.6, wild: 1.5 }; // seconds between two beats, at least
const ENOUGH = { calm: 0.85, lively: 0.6, wild: 0.5 }, APART = { calm: Infinity, lively: 4.5, wild: 2.6 };

const SMALL = new Set("a an the and or but so because if then than that this these those it its it's he he's his him she she's her hers they they're them their we we're us our i i'm i'd i've i'll me my mine you your you're is am are was were be been being do does did don't didn't has have had having can could can't will would won't should to of in on at by for from with without into onto up down out over off as about after before when while until where who what which how why there here just very too also even still again like got get gets go goes went going one's not no yes oh well some any more most much many other said says say asked told thing things way lot kind really now".split(' '));
const STRONG = /^(never|always|every|everybody|everyone|everything|nobody|nothing|only|whole|worst|best|biggest|smallest|first|last|forever|impossible|secret|suddenly|alone|already|exactly)$/;
const COUNT = /^(\d[\d.,:%$]*|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|hundred|hundreds|thousand|thousands|million|millions|half|double)$/;
const IMPACT = /^(lava|fire|flames?|explod\w*|boom|bang|crash\w*|smash\w*|fell|fall|falls|falling|broke|broken|breaks|cracks?|cracked|scream\w*|yell\w*|roar\w*|punch\w*|hit|hits|kick\w*|flew|froze|frozen|melt\w*|burn\w*|stole|stolen|gone|dead|died|vanish\w*|disappear\w*|giant|huge|monster|dragon|dinosaur|ghost|lightning|storm|tornado|shark|danger\w*|lied|liar|lie|cry|cried|crying|tears|laughed|kiss\w*|wrong|stuck|lost|won|champion|strong|magic|robot|cursed?|blood|bones?|skeleton|underpants|poop|toilet)$/;
const bare = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}'’%$:.,]/gu, '').replace(/^[.,:']+|[.,:']+$/g, '').replace('’', "'");
function weigh(words, i) {
  const raw = words[i][0], w = bare(raw); if (!w || SMALL.has(w)) return 0; let n = 0.22 + Math.min(w.length, 9) * 0.022;
  if (IMPACT.test(w)) n += 0.5; else if (COUNT.test(w)) n += 0.34; else if (STRONG.test(w)) n += 0.3;
  if (/^[^\p{Ll}]*\p{Lu}{2,}[^\p{Ll}]*$/u.test(raw)) n += 0.6; if (/[.!?…]["”]?$/.test(raw)) n += 0.2; if (/!["”]?$/.test(raw)) n += 0.12; return Math.min(1, n);
}
/** The place of the word a person would lean on, or -1 when a line has only small words. */
export function keyWord(words) { let best = -1, top = 0; words.forEach((_, i) => { const n = weigh(words, i); if (n > top) { top = n; best = i; } }); return best; }
/** The words the captions make big: one for each sentence that has a word worth it. They are the very same objects the captions hold. */
export function keysOf(tl) {
  const out = new Set(); for (const l of tl.lines) { let part = []; const end = () => { const k = keyWord(part); if (k >= 0 && weigh(part, k) > 0.42) out.add(part[k]); part = []; }; for (const w of l.words) { part.push(w); if (/[.!?…]["”]?$/.test(w[0])) end(); } end(); } return out;
}
const busy = (s) => !s || isFight(s) || !!s.fight || !!s.powers?.length || !!s.lens; // these have a camera and a thump of their own
/** The shot where the story turns: in the second half, where the music stops to let it land. */
function twistAt(ep, tl) { const M = scoreOf(ep), i = ep.shots.findIndex((s, i) => i && M[i] === 'none' && M[i - 1] !== 'none' && tl.shots[i].start > tl.outro * 0.45 && !busy(s) && tl.shots[i].lines.length); return i; }
/** Every moment the camera and the sound hit together: {t, si, word, k (how hard, 0 to 1), kind: hit | twist}. */
export function beats(ep, tl) {
  if (ep.show !== 'town') return []; const e = energyOf(ep), M = scoreOf(ep), all = [], turn = twistAt(ep, tl);
  tl.lines.forEach((l) => { if (l.line < 0 || busy(ep.shots[l.shot])) return; const i = keyWord(l.words); if (i < 0) return; const w = l.words[i], s = tl.shots[l.shot], twist = l.shot === turn && l === s.lines.at(-1), quiet = ['gentle', 'none'].includes(M[l.shot]); let k = weigh(l.words, i) * (quiet && !twist ? 0.7 : 1); if (l.whisper) k *= 0.6; if (twist) k = 1; if (k < ENOUGH[e] || w[1] - s.start < 0.22) return; all.push({ t: w[1], si: l.shot, word: w, k, kind: twist ? 'twist' : 'hit' }); });
  const out = []; for (const b of all.sort((a, b) => (b.kind === 'twist') - (a.kind === 'twist') || b.k - a.k || a.t - b.t)) if (out.every((q) => Math.abs(q.t - b.t) >= GAP[e])) out.push(b); return out.sort((a, b) => a.t - b.t);
}
/** What a beat does to the camera right now. It snaps in, a touch too far, and lets go slowly. */
export function push(list, t) {
  const o = { zoom: 1, roll: 0, lines: 0, split: 0 }; let b = null, i = -1; for (const [j, q] of list.entries()) if (t >= q.t - 0.03) { b = q; i = j; } if (!b) return o; const u = t - b.t + 0.03, twist = b.kind === 'twist', long = twist ? 1.9 : 1.05; if (u >= long) return o;
  const up = clamp(u / 0.1), snap = 1 - (1 - up) ** 3, back = clamp((u - 0.1) / (long - 0.1)), env = snap * (1 - back * back * (3 - 2 * back)), over = Math.sin(clamp(u / 0.26) * Math.PI) * 0.02, k = twist ? 0.24 : 0.07 + 0.1 * b.k;
  o.zoom = 1 + k * env + over * b.k; o.roll = (i % 2 ? 1 : -1) * (twist ? 0 : 1.6 * b.k) * env; if (u < 0.3 && (twist || b.k > 0.9)) o.lines = 1; if (twist) o.split = 0.007 * Math.exp(-u * 7); return o;
}
const TURNS = { playful: ['iris', 'panel', 'zoom', 'spin'], march: ['panel', 'zoom'], mystery: ['iris', 'zoom'], tense: ['flash', 'zoom'], battle: ['flash', 'zoom', 'spin'], gentle: ['glow'] };
export const LINK_SOUND = { iris: 'swish', panel: 'swish', zoom: 'whoosh', spin: 'whoosh', flash: 'thud', glow: 'shimmer' };
/** How the video gets into a shot, for the ones that aren't a plain cut or a whip pan: shot number → kind. */
export function links(ep, tl) {
  const out = new Map(); if (ep.show !== 'town') return out; const e = energyOf(ep), M = scoreOf(ep), W = whips(ep, tl), r = seeded((ep.id || ep.title || '') + 'links'), at = [...W].map((i) => tl.shots[i].start); let last = 2, was = '';
  ep.shots.forEach((s, i) => { const p = ep.shots[i - 1]; if (!p || W.has(i) || busy(s) || busy(p) || M[i] === 'none' || M[i - 1] === 'none' || (p.place === s.place && (p.time || 'day') === (s.time || 'day'))) return; const t = tl.shots[i].start; if (t - last < APART[e] || at.some((x) => Math.abs(x - t) < 1.8)) return; const list = (TURNS[M[i]] || TURNS.playful).filter((k) => k !== was); if (!list.length) return; was = list[Math.floor(r() * list.length)]; out.set(i, was); last = t; }); return out;
}
