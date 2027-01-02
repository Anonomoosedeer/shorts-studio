// The editor: where every picture changes, which angle comes next, and which scene changes get a whip pan. The pictures and the sound both follow it.
import { clamp } from './timeline.js';
import { isFight } from './fight-list.js';
import { energyOf } from './punch.js';
const SPLIT = /^(and|but|so|because|then|that|who|when|while|until|if|or|with|like|before|after|just|to|on|in|at|for|from|as)$/i;
// Seconds a picture stays, by what the music says the moment is. In the 20 most watched stories of this kind half of the pictures are gone within 1.4 seconds and four in five move in.
const TEMPO = { battle: 0.9, tense: 1.0, march: 1.05, playful: 1.1, mystery: 1.3, gentle: 1.7, none: 2.1 };
const LOUD = ['scream', 'shocked', 'angry', 'nervous', 'crying'];
/** What the music is at each shot. */
export const scoreOf = (ep) => { let m = ep.music || 'playful'; return ep.shots.map((s) => (m = s.music || m)); };
/** Something happens in the shot that has to be seen in one go. */
const event = (sh) => (sh.actors || []).some((a) => a.then?.poof || a.then?.spot || a.then?.size || a.then?.wear) || (sh.props || []).some((p) => p.key || (p.act && !['none', 'still', 'float'].includes(p.act)));
/** The shots that are entered with a whip pan: a new place, in a lively moment, and never often. */
export function whips(ep, tl) {
  const M = scoreOf(ep), out = new Set(); let last = 3; if (ep.show !== 'town') return out;
  ep.shots.forEach((s, i) => { const p = ep.shots[i - 1]; if (!p || p.place === s.place || s.lens || s.powers?.length || p.powers?.length || isFight(s) || isFight(p) || ['none', 'gentle'].includes(M[i]) || ['none', 'gentle'].includes(M[i - 1]) || ['whip', 'punch', 'shake'].includes(s.move) || tl.shots[i].start - last < 7) return; out.add(i); last = tl.shots[i].start; }); return out;
}
/** Every picture of every shot: {t, end, camera, focus, move, yaw, roll, tight}. Cuts fall where a phrase starts, on whoever starts talking, or on who hears it. */
export function plan(ep, tl) {
  const M = scoreOf(ep), blanket = ep.shots.length > 4 && ep.shots.every((s) => s.cut === false); const calm = energyOf(ep) === 'calm'; let was = '', ins = 0, side = 1, k = 0; // "blanket": written with cuts off everywhere, so nobody chose it for this shot
  return ep.shots.map((sh, i) => {
    const s = tl.shots[i], base = sh.camera || 'group', ids = (sh.actors || []).map((a) => a.who), hold = isFight(sh) || sh.powers?.length || (sh.cut === false && (!blanket || event(sh))), out = [{ t: 0 }], tempo = (TEMPO[M[i]] || 1.1) * (calm ? 1.35 : 1), near = ['close', 'mid', 'face'].includes(base);
    if (!hold && s.dur > tempo * 1.4) {
      const W = s.lines.flatMap((l, li) => l.words.map((w, wi) => ({ t: w[1] - s.start - 0.03, who: l.who, w: w[0], first: wi === 0 && li > 0, phrase: wi > 0 && /[.,!?;:…]["”]?$/.test(l.words[wi - 1][0]) }))); let last = 0;
      while (s.dur - last > tempo * 1.35) { // the best place to cut next: near the beat, and where a phrase starts
        let best = null, top = 0.75; for (const w of W) { const d = w.t - last; if (w.first && ids.includes(w.who) && d > 0.5 && s.dur - w.t > 0.4) { best = w; break; } if (d < 0.7 || d > tempo * 1.9 || s.dur - w.t < 0.65) continue; const cost = Math.abs(d - tempo) / tempo - (w.phrase ? 0.45 : SPLIT.test(w.w) ? 0.22 : 0); if (cost < top) { top = cost; best = w; } } if (!best) break;
        out.push({ t: best.t, who: best.first && ids.includes(best.who) ? best.who : null }); last = best.t;
      }
    }
    const loud = (sh.actors || []).some((a) => LOUD.includes(a.mood)) && ['tense', 'none', 'mystery', 'battle'].includes(M[i]), talker = s.lines.map((l) => l.who).find((w) => ids.includes(w)), star = ids.includes(sh.focus) ? sh.focus : talker || ids[0];
    out.forEach((q, j) => {
      q.end = out[j + 1]?.t ?? s.dur; side = -side; k++; q.yaw = side * (j ? 0.34 : near ? 0.24 : 0.14); if (loud && !sh.crowd) q.roll = side * 3.5;
      if (!j) { was = base; if (blanket && (sh.move || 'in') === 'in') { if (ins++ % 5 === 4) q.move = ['left', 'out', 'right', 'up'][k % 4]; if (/!["”]?$/.test(sh.lines?.at(-1)?.text || '') && !event(sh)) q.move = 'punch'; } return; }
      q.move = k % 5 ? 'in' : ['out', 'left', 'out', 'right'][(k / 5) % 4]; if (!calm && !q.roll && k % 3 === 0) q.lean = side * 2.6;
      if (!ids.length) { if (j % 2 && !sh.crowd) q.camera = 'high'; q.tight = j % 2 ? 0.72 : 0.85; was = base; return; }
      const tears = near && (sh.actors || []).some((a) => ['crying', 'sad'].includes(a.then?.mood || a.mood)); // never cut away from somebody's tears
      const list = tears ? ['close', 'face', 'mid'] : ids.length > 1 || sh.crowd ? ['close', 'mid', 'face', 'low'] : near ? ['low', 'face', 'mid', 'high', 'close'] : ['close', 'low', 'face', 'mid', 'high'];
      q.camera = list.filter((c) => c !== was && !(near && c === base))[(k + i) % 3] || 'mid'; was = q.camera; q.focus = q.who || (j % 2 ? star : ids.find((w) => w !== star) || star);
    });
    return out;
  });
}

// Where people can go about their day behind the story, clear of cars, trees and lamps. go: walks across, 1 to the right. Without it somebody stands there, turned to face.
const LANES = {
  street: [{ x: -2.4, z: -11.6, go: 1 }, { x: 3.1, z: -17.1, go: -1 }, { x: 2.7, z: -9.6, face: 1.3 }, { x: 4.0, z: -9.5, face: -1.3 }, { x: -3.15, z: -3.9, face: 0.9 }],
};
const LONELY = /\b(nobody|no one|alone|empty|silent|quiet|deserted)\b/i, GONE = /\b(every(body|one)|the whole town|people|they all)\b[^.!?]{0,24}\b(gone|vanish\w*|disappear\w*|left|hid(es|ing)?|inside|asleep|froze\w*|stop\w*)\b|\bempty (town|streets?)\b/i, UPSET = ['scream', 'shocked', 'nervous', 'crying'];
const GROUND = /\b(floors?|ground|lava|walk\w*|steps?|outside|standing|stand|moves?|moving|touch\w*|backwards?|float\w*|fly|flies)\b/i; // a rule strangers would be breaking by just being there
/** The people in the background of this shot. None where they would be in the way of the story: danger, night, bad weather, a crowd the story asked for, or a town that should be empty. */
export function passers(ep, sh) {
  const say = (s) => (s.lines || []).map((l) => l.text).join(' ');
  if (ep.show !== 'town' || energyOf(ep) === 'calm' || !LANES[sh.place] || sh.crowd || sh.lens || sh.powers?.length || isFight(sh) || !['day', 'sunset', undefined].includes(sh.time) || ![undefined, 'none', 'leaves', 'petals', 'sparkle', 'dust'].includes(sh.effect)) return [];
  if ((sh.actors || []).some((a) => UPSET.includes(a.mood) || UPSET.includes(a.then?.mood) || a.do === 'panic') || LONELY.test(say(sh)) || ep.shots.slice(0, 2).some((s) => GROUND.test(say(s))) || ep.shots.some((s) => GONE.test(say(s)))) return [];
  return LANES[sh.place];
}
