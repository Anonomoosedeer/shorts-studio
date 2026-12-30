// The thumbnail: the picture every video opens on. It is on screen from the very first frame, while the voice is already talking,
// so it can be picked as the cover on YouTube, TikTok and Instagram without holding the story up.
export const COVER = 0.6; // seconds
const cam = (low, roll, side, more) => ({ low, roll, side, ...more }), aim = (low, roll, side, x, y, h, fov) => ({ low, roll, side, aim: [x, y, 0.4], h, fov });
/** Made by hand for the ready-made stories: one odd thing that shows the rule, big, with a face reacting to it. xz and xyz are exact places. */
const MADE = {
  'starter-kevin': { place: 'cottages', time: 'sunset', lens: aim(0.3, 5, -0.25, 0.1, 1.95, 3.5), actors: [{ who: 'kevin', xz: [-0.15, 0], do: 'carry', mood: 'laughing' }, { who: 'grandma', on: 'kevin', do: 'sit', mood: 'shocked', size: 0.72 }, { who: 'kid', xz: [0.95, -0.7], do: 'hands up', mood: 'scream' }] },
  'starter-dishes': { place: 'kitchen', time: 'night', lens: aim(0.3, -5, 0.2, 0.1, 2.1, 3.7), actors: [{ who: 'grandpa', xz: [-0.3, 0.2], do: 'hold up', mood: 'laughing' }, { who: 'kid', xz: [0.92, 0.7], do: 'freeze', mood: 'nervous' }], props: [{ thing: 'potato', by: 'grandpa', size: 'giant' }, { thing: 'plates', xyz: [-1.25, 0, -1.2], k: 2.3 }] },
  'starter-sorry': { place: 'living room', time: 'day', lens: aim(0.2, 5, 0.3, 0, 1.5, 1.9, 50), actors: [{ who: 'kid', xz: [0.28, 0], do: 'freeze', mood: 'shocked' }, { who: 'dad', xz: [-0.27, 0.75], do: 'wave', mood: 'happy', size: 0.26, lift: 0.93 }], props: [{ thing: 'table', xyz: [0, 0, 0.75], k: 1 }] },
  'starter-candles': { place: 'kitchen', time: 'night', lens: aim(0.12, 5, -0.3, 0, 1.65, 3.4), actors: [{ who: 'maya', xz: [0.82, 0.1], do: 'freeze', mood: 'angry' }, { who: 'kid', xz: [-0.82, -0.1], do: 'freeze', mood: 'scream' }], props: [{ thing: 'cake', xyz: [0, 0, 0.35], k: 1.45 }] },
  'starter-catch': { place: 'yard', time: 'day', lens: aim(0.45, -6, 0.4, 0, 2.55, 4.9, 64), actors: [{ who: 'walt', xz: [-0.2, 0.2], do: 'hands up', mood: 'scream' }, { who: 'kid', xz: [0.95, 0.7], do: 'freeze', mood: 'shocked' }], props: [{ thing: 'bus', xyz: [0, 2.5, -0.4], k: 0.8, ry: -0.75 }] },
  'starter-finish': { place: 'yard', time: 'day', lens: aim(0.3, 5, 0.3, 0, 1.6, 3.4), actors: [{ who: 'kid', xz: [-0.62, 0.7], do: 'hold up', mood: 'nervous' }, { who: 'dad', xz: [0.7, 0], do: 'hands up', mood: 'scream' }], props: [{ thing: 'brick', by: 'kid', size: 'normal' }, { thing: 'wall with a hole', xyz: [-0.15, 0, -0.9], k: 1.6 }] },
  'starter-photo': { place: 'living room', time: 'grey', lens: cam(0.35, -5, 0.3, { crop: 0.45, top: 0.42 }), actors: [{ who: 'kid', spot: 'center', do: 'hold up', mood: 'scream', depth: 0.7 }], props: [{ thing: 'photo', by: 'kid', size: 'giant' }] },
  'starter-hiccup': { place: 'living room', time: 'night', effect: 'sparkle', lens: aim(0.3, 5, -0.3, 0.05, 1.95, 3.7), actors: [{ who: 'gran', xz: [0.4, 0], do: 'float', mood: 'laughing' }, { who: 'kid', xz: [-0.75, 0.7], do: 'freeze', mood: 'scream' }], props: [{ thing: 'teacup', xyz: [-0.62, 2.45, 0.7], k: 1.1 }] },
  'starter-point': { place: 'street', time: 'day', lens: aim(0.6, 5, 0.3, 0, 2.05, 4.3, 66), actors: [{ who: 'biscuit', xz: [0.4, -0.5], do: 'stand', mood: 'happy', size: 2.4 }, { who: 'kid', xz: [-0.75, 0.9], do: 'freeze', mood: 'scream' }] },
  'starter-bless': { place: 'cottages', time: 'day', lens: aim(0.35, -5, 0.3, 0, 1.65, 3.6), actors: [{ who: 'baby', xz: [-0.68, 0.8], do: 'hands on hips', mood: 'smug' }, { who: 'mayor', xz: [0.35, 0], do: 'hands up', mood: 'scream' }], props: [{ thing: 'hat', by: 'baby', how: 'head' }] },
  'starter-dad': { place: 'signal', glow: 'green', lens: aim(0.35, 5, 0.3, 0, 1.4, 3.6), actors: [{ who: 'dad', xz: [0, 0.2], do: 'walk', mood: 'shocked', stay: true }] },
  'ready-bridge': { place: 'old bridge', time: 'day', lens: aim(0.3, 5, 0.2, 0.12, 2.55, 5.0, 64), actors: [{ who: 'pike', xz: [0.3, 0], do: 'hold up', mood: 'angry' }, { who: 'kid', xz: [-0.78, 0.7], do: 'hands up', mood: 'scream' }], props: [{ thing: 'hammer', by: 'pike', size: 'giant' }] },
  'ready-mayor': { place: 'measuring square', time: 'day', lens: aim(0.75, -5, 0.3, 0.05, 2.0, 4.5, 68), actors: [{ who: 'mayor', xz: [0.25, -0.4], do: 'hands on hips', mood: 'smug', size: 1.2 }, { who: 'kid', xz: [-0.72, 0.9], do: 'freeze', mood: 'scream', size: 0.75 }], props: [{ thing: 'chair', xyz: [1.15, 0, 0.8], k: 1 }] },
  'ready-laundry': { place: 'giant underpants', time: 'day', lens: aim(0.3, 5, -0.2, 0, 2.6, 5.0), actors: [{ who: 'kid', xz: [-0.75, 0.7], do: 'point up', mood: 'scream' }], props: [{ thing: 'fire', xyz: [0.55, 0, -0.5], k: 2 }, { thing: 'fire', xyz: [1.35, 0, -0.9], k: 2.4 }, { thing: 'fire', xyz: [-1.5, 0, -1.2], k: 2.2 }] },
  'ready-fence': { place: 'the fence', time: 'sunset', lens: aim(0.3, -5, 0.2, 0.15, 2.4, 4.8), actors: [{ who: 'grandpa', xz: [0.35, 0], do: 'hold up', mood: 'shocked' }, { who: 'kid', xz: [-0.75, 0.7], do: 'freeze', mood: 'scream' }], props: [{ thing: 'fish', by: 'grandpa', size: 'giant' }] },
  'ready-bus': { place: 'beach', time: 'day', lens: aim(0.6, 5, 0.3, 0.2, 1.85, 4.2, 66), actors: [{ who: 'kid', xz: [-0.4, 0.8], do: 'run', mood: 'scream', stay: true }], props: [{ thing: 'bus', xyz: [0.75, 0, -3.4], k: 1.0, ry: -0.35 }] },
  'starter-returns': { place: 'park', time: 'day', lens: aim(0.45, 5, 0.3, 0, 1.8, 3.9, 66), actors: [{ who: 'josie', xz: [-0.65, 0.9], do: 'freeze', mood: 'scream' }], props: [{ thing: 'goose', xyz: [0.4, 0, -0.4], k: 2 }] },
};
const LOUD = { scream: 3, shocked: 3, crying: 2.5, angry: 2, laughing: 2, worried: 1, nervous: 1, sly: 1, smug: 1, proud: 1, sad: 1 }, BUSY = ['run', 'fall over', 'panic', 'hands up', 'float', 'fly', 'hold up', 'jump', 'carry run', 'sneeze', 'scared', 'push', 'dance', 'ride', 'hide'];
/** Which early picture says "wait, what?" the loudest. Only the first part of the story counts, so the ending stays a secret. */
export function pickShot(ep) {
  const words = new Set(String(ep.title || '').toLowerCase().match(/[a-z]+/g) || []), told = (n) => String(n || '').toLowerCase().split(/[^a-z]+/).some((w) => w.length > 2 && words.has(w)); // whoever and whatever the title is about
  const last = Math.max(3, Math.floor(ep.shots.length * 0.42)); let best = 0, top = -1e9;
  ep.shots.slice(0, last).forEach((s, i) => { const A = s.actors || [], P = s.props || [], big = { giant: 5, big: 2.5 }; let n = 0;
    for (const p of P) n += (big[p.size] || 0.6) + (p.key ? -1 : 0) + (['float', 'fall', 'grow', 'shake'].includes(p.act) ? 1 : 0); for (const a of A) n += (LOUD[a.mood] || 0) + (LOUD[a.then?.mood] || 0) * 0.5 + (BUSY.includes(a.do) ? 2 : 0) + (a.size && a.size !== 1 ? 4 : 0) + (a.then?.poof ? 2 : 0) + (a.on ? 5 : 0) + (a.lift ? 2 : 0);
    n += (A.some((a) => told(ep.cast.find((c) => c.id === a.who)?.name)) ? 3 : 0) + (P.some((p) => told(p.thing)) ? 3 : 0) - (A.some((a) => ['sit', 'sleep', 'hide'].includes(a.do)) ? 2 : 0);
    n += (s.crowd ? 1.5 : 0) + ({ fog: 1, 'ground fog': 1, spotlight: 1, confetti: 1, rain: 0.5 }[s.effect] || 0) + (s.place === 'signal' ? 3 : 0) - (A.length ? 0 : 5) - (P.length || A.length > 1 ? 0 : 3) - (s.effect === 'dark' ? 4 : 0) - i * 0.04; if (n > top) { top = n; best = i; } });
  return best;
}
const REACT = { happy: 'shocked', flat: 'shocked', sad: 'crying', worried: 'shocked', nervous: 'scream', proud: 'laughing', smug: 'laughing' }, STILL = ['stand', 'walk in', 'walk out', 'shrug', 'think', 'look back', 'sit down', 'sit', 'cover eyes', 'facepalm', 'hide', 'peek', 'walk away', 'kneel', 'look up', 'cheer', 'clap'];
/** The camera a cover needs: near, low and tilted, with people shoulder to shoulder, the small one in front, and whatever is held up shown big. */
function framed(ep, s, side) {
  const q = structuredClone(s), odd = (q.props || []).some((p) => ['big', 'giant'].includes(p.size) && !p.by) || (q.actors || []).some((a) => a.size > 1.3), up = (q.actors || []).some((a) => a.do === 'hold up'); q.camera = 'group'; delete q.tight; delete q.badge; if (q.effect === 'flash' || q.effect === 'dark') q.effect = 'none';
  for (const p of q.props || []) if (p.by && p.how !== 'head' && q.actors.some((a) => a.who === p.by && a.do === 'hold up')) p.size = 'giant'; for (const a of q.actors || []) if (['run', 'walk', 'walk away', 'carry run', 'limp', 'sneak'].includes(a.do)) a.stay = true;
  if (q.crowd && ['run', 'walk', 'walk away', 'carry run', 'limp', 'sneak', 'panic'].includes(q.crowdDo)) q.crowdDo = 'hands up'; // the camera is so near that a running crowd would run right into it
  const two = (q.actors || []).filter((a) => !a.on && !a.lift); if (two.length === 2) { const small = (a) => ['tiny', 'kid'].includes(ep.cast.find((c) => c.id === a.who)?.build) || a.size < 0.9, [l, m] = /left/.test(two[1].spot) || /right/.test(two[0].spot) ? [two[1], two[0]] : two; l.xz = [-0.62, small(l) && !small(m) ? 0.7 : 0]; m.xz = [0.62, small(m) && !small(l) ? 0.7 : 0]; }
  q.lens = cam(odd ? 0.7 : up ? 0.35 : 0.5, 5 * side, 0.3 * side, { crop: odd ? 0.2 : up ? 0.3 : 0.38, top: up ? 0.38 : odd ? 0.3 : 0.2, fov: odd ? 66 : 62 }); return q;
}
/** A picture from the story, with its feelings turned all the way up, so a face can be read at the size of a stamp. */
function pushed(ep, s, side) {
  const q = structuredClone(s); q.props = (q.props || []).filter((p) => !p.key || p.by);
  for (const a of q.actors || []) { const t = a.then || {}; if (t.mood) a.mood = t.mood; if (t.do && !t.poof) a.do = t.do; delete a.then; delete a.tag; a.mood = REACT[a.mood] || a.mood; if (!a.on && STILL.includes(a.do)) a.do = q.props.some((p) => p.by === a.who) ? 'hold up' : 'hands up'; if (a.face !== 'camera' && a.face !== 'each other') a.face = 'camera'; }
  return framed(ep, q, side);
}
/** The thumbnail of a story, as one shot. ep.cover is the one chosen for it: a shot of its own, or {from: a shot, f: how far into it}. */
export function coverShot(ep) {
  if (ep.cover?.place) return framed(ep, ep.cover, 1); const m = MADE[ep.id]; if (m && m.actors.every((a) => ep.cast.some((c) => c.id === a.who))) return m;
  const i = pickShot(ep); return pushed(ep, ep.shots[i], i % 2 ? 1 : -1);
}
const kept = new WeakMap(); // one per timeline, and the studio makes a new timeline whenever the story changes
/** What to draw during the first moment: the story, the timeline and the time inside it. */
export function coverAt(ep, tl, t) {
  if (ep.cover?.from !== undefined) { const i = Math.min(ep.shots.length - 1, Math.max(0, ep.cover.from)), s = tl.shots[i]; return { ep, tl, t: Math.min(s.start + s.dur - 0.03, s.start + s.dur * ep.cover.f + t * 0.3) }; }
  if (ep.show !== 'town') return { ep, tl, t }; let c = kept.get(tl); if (!c) { const shot = { camera: 'group', move: 'in', time: 'day', cut: false, props: [], ...structuredClone(coverShot(ep)), lines: [] }; shot.actors = (shot.actors || []).map((a) => ({ face: 'camera', do: 'stand', mood: 'shocked', spot: 'center', ...a })); c = { ep: { ...ep, shots: [shot] }, tl: { total: 6, lines: [], shots: [{ start: 0, dur: 6, lines: [] }] }, at: shot.at ?? 1 }; kept.set(tl, c); }
  return { ep: c.ep, tl: c.tl, t: c.at + t * 0.3 };
}
