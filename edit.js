// The editor: where every picture changes, which angle comes next, and which scene changes get a whip pan. The pictures and the sound both follow it.
import { clamp } from './timeline.js';
import { isFight } from './fight-list.js';
const SPLIT = /^(and|but|so|because|then|that|who|when|while|until|if|or|with|like|before|after|just|to|on|in|at|for|from|as)$/i;
const TEMPO = { battle: 1.05, tense: 1.2, march: 1.3, playful: 1.4, mystery: 1.6, gentle: 1.95, none: 2.3 }; // seconds a picture stays, by what the music says the moment is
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
  const M = scoreOf(ep), blanket = ep.shots.length > 4 && ep.shots.every((s) => s.cut === false); let was = '', ins = 0, side = 1, k = 0; // "blanket": written with cuts off everywhere, so nobody chose it for this shot
  return ep.shots.map((sh, i) => {
    const s = tl.shots[i], base = sh.camera || 'group', ids = (sh.actors || []).map((a) => a.who), hold = isFight(sh) || sh.powers?.length || (sh.cut === false && (!blanket || event(sh))), out = [{ t: 0 }], tempo = TEMPO[M[i]] || 1.4, near = ['close', 'mid', 'face'].includes(base);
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
      if (!j) { was = base; if (blanket && (sh.move || 'in') === 'in') { if (ins++ % 3) q.move = ['left', 'out', 'right', 'up'][k % 4]; if (/!["”]?$/.test(sh.lines?.at(-1)?.text || '') && !event(sh)) q.move = 'punch'; } return; }
      q.move = ['in', 'left', 'out', 'right'][k % 4];
      if (!ids.length) { if (j % 2 && !sh.crowd) q.camera = 'high'; q.tight = j % 2 ? 0.72 : 0.85; was = base; return; }
      const tears = near && (sh.actors || []).some((a) => ['crying', 'sad'].includes(a.then?.mood || a.mood)); // never cut away from somebody's tears
      const list = tears ? ['close', 'face', 'mid'] : ids.length > 1 || sh.crowd ? ['close', 'mid', 'face', 'low'] : near ? ['low', 'face', 'mid', 'high', 'close'] : ['close', 'low', 'face', 'mid', 'high'];
      q.camera = list.filter((c) => c !== was && !(near && c === base))[(k + i) % 3] || 'mid'; was = q.camera; q.focus = q.who || (j % 2 ? star : ids.find((w) => w !== star) || star);
    });
    return out;
  });
}
