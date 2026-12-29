// The Director's Review. Every video is watched before it is handed over: the pictures by Claude, every frame and the sound by the studio itself.
// What is wrong gets repaired in the scene, not painted over the picture, so a repair is there in every frame and from every angle.
import * as MB from './lib/mediabunny.js';
import { SR, loudness } from './sound.js';
import { clamp } from './timeline.js';
import { COVER } from './cover.js';
import { WORDS } from './town.js';
import { BUILT, cleanAdded } from './design.js';
import { cleanShot, cleanEpisode, cleanPlaces, cleanThings, cleanCreatures, DESIGN, MAKING, TOWN_SHAPE, MAN_SHAPE } from './writer.js';

export const MARKS = { story: 'Story and script', visual: 'Visual quality', character: 'Characters stay the same', animation: 'Acting and movement', background: 'Places and backgrounds', objects: 'Objects', composition: 'Composition', camera: 'Camera work', pacing: 'Pacing and transitions', audio: 'Voices and sound', production: 'Overall production' };
export const REPAIRS = 2, PASS = 7, LOWEST = 6; // two rounds of repairs, and then a person decides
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
        if (spread < 4) say('empty', t, `The picture is empty at ${at(t)}`);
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
  const out = [], name = (id) => ep.cast.find((c) => c.id === id)?.name || id, add = (level, text, i) => out.push({ level, text, shots: [i + 1] }); if (ep.show !== 'town') return out;
  ep.shots.forEach((s, i) => { const b = book.S.get(i); if (!b || b.n < 2 || s.fight) return; const line = plain((s.lines || []).map((l) => l.text).join(' ')), odd = (s.powers || []).length > 0;
    for (const who of new Set((s.lines || []).map((l) => l.who))) { const a = (s.actors || []).find((q) => q.who === who); if (a && !odd && !['hide', 'peek'].includes(a.do) && !['hide', 'peek'].includes(a.then?.do) && !a.then?.poof && a.face !== 'away' && b.people.has(who) && b.people.get(who) < 0.2) add('major', `${name(who)} talks, but can't be seen`, i); }
    for (const [k, q] of b.props) { const p = s.props?.[k]; if (!p || odd) continue; const said = p.key || named(line, p.thing); const twins = [...b.props].filter(([n]) => n !== k && s.props?.[n]?.thing === p.thing).map(([, x]) => x); if (q.loose > 0.35) add('major', `The ${p.thing} floats beside ${name(p.by)}'s hands`, i); const taken = ['chair', 'stool', 'bench', 'bed'].includes(p.thing) && (s.actors || []).some((x) => ['sit', 'sit down', 'sleep'].includes(x.do) || ['sit', 'sit down', 'sleep'].includes(x.then?.do)); if (q.seen < 0.12 && !taken && !twins.some((x) => x.seen >= 0.12) && p.act !== 'drive by') add(said ? 'major' : 'minor', said ? `The line is about the ${p.thing}, but it can't be seen` : `The ${p.thing} can't be seen`, i); else if (said && q.tall > 0 && q.tall < 0.035 && !twins.some((x) => x.tall >= 0.035)) add('minor', `The ${p.thing} is very small for something the line is about`, i); } });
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
export function moments(tl, cuts, room, odd = []) {
  const C = [...cuts, tl.outro], all = cuts.map((t, i) => ({ a: t, b: C[i + 1] })).filter((c) => c.b - c.a > 0.08), shot = (t) => tl.shots.findLastIndex((s) => t >= s.start - 1e-6), first = new Set();
  const want = all.map((c) => { const s = shot(c.a), lead = !first.has(s); first.add(s); return { t: Math.max(COVER + 0.05, c.a + (c.b - c.a) * 0.5), rank: (lead ? 100 : 50) + c.b - c.a }; }); for (const c of all) if (c.b - c.a > 0.9) want.push({ t: Math.max(COVER + 0.05, c.a + (c.b - c.a) * 0.88), rank: 20 + c.b - c.a }); for (const f of odd) want.push({ t: f.t, rank: 200 });
  return want.sort((a, b) => b.rank - a.rank).slice(0, room).map((w) => w.t).sort((a, b) => a - b).map((t) => ({ t, shot: Math.max(0, shot(t)) }));
}
const pause = () => new Promise((r) => setTimeout(r, 0));
/** Contact sheets with the number of the shot and the time on every picture. Real frames, with the title that is on them. A single spoken word says nothing in a still picture, so those are left off. */
export async function sheets({ engine, ep, tl, list, cols = 4, rows = 2, signal, tell, note = '' }) {
  const out = [], film = ep.captions === 'one word' ? { ...ep, captions: 'none' } : ep, per = cols * rows, w = 1080 / cols, h = (w * 16) / 9; engine.size(540, 960, false);
  for (let i = 0; i < list.length; i += per) { const part = list.slice(i, i + per), c = document.createElement('canvas'); c.width = 1080; c.height = h * Math.ceil(part.length / cols); const g = c.getContext('2d', { alpha: false });
    for (const [j, m] of part.entries()) { if (signal?.aborted) throw stopped(); const x = (j % cols) * w, y = Math.floor(j / cols) * h, k = w / 1080; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.setTransform(k, 0, 0, k, x, y); engine.frame(g, film, tl, m.t); g.restore(); g.setTransform(1, 0, 0, 1, x, y); const s = `${note}${m.shot + 1} · ${m.t.toFixed(1)}s`; g.font = '700 19px sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.globalAlpha = 1; g.fillStyle = '#17131f'; g.fillRect(0, 0, g.measureText(s).width + 16, 28); g.fillStyle = '#fff'; g.fillText(s, 8, 21); g.setTransform(1, 0, 0, 1, 0, 0); tell?.((i + j) / list.length); await pause(); }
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
const lineOf = (s) => (s.lines || []).map((l) => l.who + ': ' + l.text).join(' / ');
const looks = (c) => [c.kind || c.build, c.kind ? '' : c.hair && `${c.hair} hair`, c.hairColor, c.outfit, c.top && 'top ' + c.top, c.bottom && 'legs ' + c.bottom, ...(c.extras || [])].filter(Boolean).join(', ');
/** The close look: a few shots at a time, big pictures, and only what a viewer gets. Whoever looks is not told what was planned, because people who know the plan see the plan and not the picture. */
export function eyesPrompt({ ep, frames, shots }) {
  const town = ep.show === 'town', about = STYLE(town);
  return `You look for mistakes in a finished Short before it is published. Others have looked at it already and missed plenty. You are not told what the makers planned, on purpose: you get what a viewer gets, the pictures and the words.

THE STYLE is ${about}. That is on purpose, and so are the jokes and the odd ideas in the story. A mistake is something that looks broken, wrong or confusing in that style.

THE PICTURES: ${frames.length} frames in order, in contact sheets, left to right and top to bottom. The corner says the number of the shot and the time. The video can be about anything at all, so judge each picture by what THIS line needs.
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
Reply with only this JSON, with one entry for each of these ${shots.length} shots: {"shots": [{"shot": ${shots[0]}, "see": "...", "wrong": [{"what": "what is wrong, in one plain sentence", "should": "what it should be", "level": "...", "kind": one of ${Object.keys(MARKS).join(', ')}, "sure": true or false}]}]}`;
}
/** What came back from a close look: what was seen in each shot, and the mistakes. */
export function readEyes(a, shots) {
  const seen = new Map(), problems = []; for (const s of arr(a?.shots || a)) { const n = shotNo(s?.shot); if (!shots.includes(n) || seen.has(n) || !str(s.see, 400)) continue; seen.set(n, str(s.see, 400)); for (const p of arr(s.wrong).slice(0, 5)) if (p?.what) problems.push({ ...problem(p), shots: [n], sure: p.sure !== false }); }
  return { seen, problems };
}
/** One full look at the video. "earlier" is what the look before found and changed. "last" means nothing will be repaired after this one. */
export function reviewPrompt({ ep, tl, frames, heard, odd, slip, earlier, last, before, seen, found = [], stage = [], miss = [] }) {
  const town = ep.show === 'town', used = [...new Set(ep.shots.map((s) => s.place))].filter(Boolean), plans = town ? used.map((n) => [n, ep.places?.[n] || BUILT[n]]).filter(([, p]) => p) : [], { shots, places, creatures, things, objects, dress, cover, ...head } = ep;
  return `You are the quality department of a small animation studio: director, cinematographer, editor, animator, set designer and continuity supervisor in one. You did NOT make this video and you owe its makers nothing. Decide whether it is good enough to publish${last ? '' : ', and repair what is not'}.

THE STYLE is ${STYLE(town)}. That is on purpose, and so is every joke and odd idea in the story. Judge how well it is done, never that it isn't realistic.

THE PICTURES: ${frames.length} frames in order, in contact sheets. The corner says the number of the shot and the time.${before ? ` The LAST sheet is different: its pictures are marked "was" and show the repaired shots before the repair, so you can compare.` : ''}

THE STORY: ${JSON.stringify({ title: head.title, music: head.music, cast: head.cast })}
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
${earlier.map((p) => `${p.id} [${p.level}${p.tried ? ', repaired' : ''}] shot ${p.shots.join(', ') || 'all'}: ${p.what} It should be: ${p.should}`).join('\n')}
` : ''}
WORK IN THIS ORDER.
1. WHAT SHOULD BE THERE. Before you judge a picture, read the script and work out where each scene is, what is happening there and what a viewer has to see to believe it. Think of what that very place and activity can't do without, not of everything that could be there. It works the same for any subject: a wedding needs two people dressed for it and somebody watching, not a cathedral; a rocket launch needs the rocket, fire under it and somewhere to stand, not a control room; a night in bed needs a bed and the dark. Take what THIS story is about, never the examples. A joke, or a place that is empty on purpose, needs nothing added.
2. WHAT IS THERE. Look at every frame, the edges and the background too, and compare: missing, wrong, broken, unfinished, the wrong size, floating, sunk in, standing inside something, hidden, cut off.
3. THE SAME ALL THE WAY. Do people, clothes, objects, places and light stay the same from shot to shot, unless the story changes them?
4. THE STORY. Does each picture show what the line says? Do faces and bodies fit the moment? Does something important happen out of sight? Do pictures repeat?
5. THE FILM. Framing, who the camera is on, variety, light, depth, pace and cuts.
Report what you can point to in a frame, a line or a measurement, also when you are its only witness. Don't trust the data of a shot: it says what was planned, and only the frame says what is there. If you find nothing at all, go through the frames once more before you say so.

SCORES go from 1 to 10. 5 is an ordinary, cheap-looking video. 7 is good enough to publish. 8 is really good. 9 and 10 are rare. A problem you list has to show in the scores. Score what you see now, not what a repair will make of it.
"level": critical (a viewer would laugh at it or be lost), major (a viewer would notice), minor (only a professional would).
${last ? '' : `
${HOW(ep)}
Repair every critical and major problem you can, and a minor one only when it is easy. What these repairs can't reach, report without one. Never change the words, the order or the number of shots.
The shape of the data and the only words allowed:
${town ? TOWN_SHAPE(Object.keys(ep.places || {})) + '\n' + DESIGN() + '\n' + MAKING() : MAN_SHAPE()}
`}
Reply with only this JSON:
{${seen ? '' : '"seen": [{"shot": 1, "see": "what is really in the picture, under 20 words"}, one for every shot],\n '}"expect": [{"place": "...", "is": "what it has to be in this story", "needs": ["what it can't do without"], "lacks": ["which of those are missing or wrong in the frames"]}],
${earlier?.length ? ' "checked": [{"id": "p1", "now": "fixed", "same" or "worse", "why": "what you see now"}],\n' : ''} ${found.length ? '"dropped": [{"id": "the id of a mistake above that isn\'t one", "why": "what the picture shows instead"}], ' : ''}"problems": [{"shots": [3, 4], "level": "...", "kind": one of ${Object.keys(MARKS).join(', ')}, "what": "what is wrong, in one plain sentence", "should": "what it should be"}]${earlier?.length || found.length ? ' (new ones only)' : ''},
 "scores": {${Object.keys(MARKS).map((k) => `"${k}": 0`).join(', ')}}, "summary": "two honest sentences for the person who made it"${last ? '' : `,
 "repairs": ${town ? '{"swap": [], "add": {}, "places": {}, "shots": [], "cast": [], "things": {}, "creatures": {}}' : '{"shots": [], "objects": {}}'}`}}`;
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
/** The video with the repairs in it. The words, the voices and the number of shots can't change here, whatever came back. */
export function repaired(ep, r) {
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
  for (const f of arr(r.shots)) { const i = +f?.shot - 1, s = e.shots[i]; if (!s || !Object.keys(obj(f.set)).length) continue; const { lines, ...set } = f.set, next = cleanShot({ ...s, ...set }, e.show, e); if (town && !(next.actors?.length || next.props?.length || next.crowd) && (s.actors?.length || s.props?.length || s.crowd)) continue; e.shots[i] = { ...next, lines: s.lines, ...(s.lens ? { lens: s.lens } : {}) }; }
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
    const per = 6 * Math.max(1, Math.min(3, room)), own = new Set(shots), all = moments(tl, cuts, tl.shots.length * 2 + odd.length, odd).filter((q) => own.has(q.shot + 1)), groups = []; for (const n of shots) { const f = all.filter((q) => q.shot + 1 === n).slice(0, 4), g = groups.at(-1); if (!f.length) continue; if (g && g.list.length + f.length <= per) { g.shots.push(n); g.list.push(...f); } else groups.push({ shots: [n], list: f }); }
    const jobs = []; for (const [i, q] of groups.entries()) jobs.push({ ...q, images: await sheets({ engine, ep: e, tl, list: q.list, cols: 3, rows: 2, signal, tell: (p) => tell(name, 0.5 + ((i + p) / groups.length) * 0.15) }) });
    const seen = new Map(), problems = []; let bad = null; const answers = await Promise.allSettled(jobs.map(async (q) => { const r = readEyes(await ask(eyesPrompt({ ep: e, frames: q.list, shots: q.shots }), q.images, 'Looking closely at every shot'), q.shots); rec.frames += q.list.length; return r; }));
    check(); for (const r of answers) { if (r.status === 'rejected') { bad = r.reason; continue; } r.value.seen.forEach((v, k) => seen.set(k, v)); problems.push(...r.value.problems); } if (bad) { if (bad.waiting) throw bad; trip(bad); } return { seen, problems, missed: shots.filter((n) => !seen.has(n)) }; };
  let good = ep, now = ep, seen = null, staged = null; // good: the last version somebody looked at and liked
  for (let round = 0; ; round++) {
    check(); const tl = time(now), cuts = cutsOf(engine, now, tl), m = meter(), last = round >= REPAIRS, name = round ? 'Watching it again' : 'Watching the video'; engine.size(540, 960, false);
    const c = document.createElement('canvas'); c.width = 270; c.height = 480; const g = c.getContext('2d', { alpha: false }), stage = await scan(now, tl, m, (p) => tell(name, p * 0.5));
    const odd = m.faults(now, tl, cuts), heard = hear(now, tl, mix(now, tl)), slip = slips(now); rec.scanned += m.rows.length; rec.heard = heard; rec.odd = odd; rec.stage = stage; staged = now; if (!round) log(`The studio went through ${m.rows.length} moments and the whole sound${stage.length ? `, and measured ${stage.length} ${stage.length === 1 ? 'slip' : 'slips'} in the staging` : ''}`);
    if (!ask) { if (solo) rec.solo = true; else rec.why = 'The writer can\'t look at pictures here, so nobody judged them'; break; }
    const diff = round ? touched(good, now) : [], many = tl.shots.length > room * 4, cols = many ? 5 : 4, rows = many ? 3 : 2, list = moments(tl, cuts, (room - (round ? 1 : 0)) * cols * rows, odd), images = await sheets({ engine, ep: now, tl, list, cols, rows, signal, tell: (p) => tell(name, 0.5 + p * 0.3) });
    if (round && diff.length) { const was = time(good), pick = diff.slice(0, 8).map((n) => ({ shot: n - 1, t: Math.max(COVER + 0.05, was.shots[n - 1].start + was.shots[n - 1].dur * 0.5) })); images.push(...await sheets({ engine, ep: good, tl: was, list: pick, signal, note: 'was ' })); }
    // First somebody looks closely without knowing the plan. Then the one who knows it weighs what they found and repairs it.
    let near = null, found = []; const view = !close ? [] : round ? diff : now.shots.map((_, i) => i + 1); if (view.length) { near = await eyes(now, tl, cuts, odd, view, name); if (near.missed.length && near.seen.size && !rec.why) { const more = await eyes(now, tl, cuts, odd, near.missed, name); more.seen.forEach((v, k) => near.seen.set(k, v)); near.problems.push(...more.problems); near.missed = more.missed; } found = near.problems.map(number); if (!round) { missed(near.missed); log(`Looked closely at ${near.seen.size} of ${view.length} shots and noted ${found.length} ${found.length === 1 ? 'mistake' : 'mistakes'}`); } else missed([...new Set([...(rec.missed || []).filter((n) => !near.seen.has(n)), ...near.missed])]); }
    let a = null; try { const earlier = seen?.open; a = readReview(await ask(reviewPrompt({ ep: now, tl, frames: list, heard, odd, slip, earlier, last, before: images.length > Math.ceil(list.length / (cols * rows)), seen: near?.seen.size ? near.seen : close ? new Map() : null, found, stage, miss: unshown(now) }), images, round ? 'Checking the repairs' : 'Judging every scene'), tl.shots.length, count); if (a) { count += a.problems.length; if (!close && !round) missed(now.shots.map((_, i) => i + 1).filter((n) => a.seen.length && !a.seen.includes(n))); rec.looks++; rec.frames += list.length; } else rec.why = 'The writer\'s review came back unfinished'; } catch (e) { if (signal?.aborted || e?.stopped) throw stopped(); if (e?.waiting) { rec.waiting = true; break; } trip(e); }
    check(); if (!a) { if (!round) rec.problems.push(...found.filter((p) => p.sure)); if (round) { now = good; for (const p of rec.problems) if (p.state === 'trying') p.state = 'open'; log('The repairs couldn\'t be checked, so they were taken back'); } break; } // nothing goes out that nobody looked at
    // What became of the repairs. One that made things worse is taken back, shot by shot.
    const was = new Set(rec.problems.filter((p) => p.state === 'fixed')), verdicts = new Map(a.checked.map((q) => [q.id, q])); let bad = false; for (const p of rec.problems) { if (p.state === 'fixed') continue; const q = verdicts.get(p.id); if (!q) { if (p.state === 'trying') p.state = 'open'; continue; } p.state = q.now === 'fixed' ? 'fixed' : 'open'; p.seen = q.why; if (q.now === 'worse') { bad = true; p.back = true; now = undo(now, good, p.shots.length ? p.shots : diff); } }
    // Whatever else was repaired in a shot that went back is gone too, and so is what was only wrong in the version that went.
    const left = bad ? touched(good, now) : diff, gone = diff.filter((n) => !left.includes(n)), none = bad && !left.length; if (bad) { log('A repair made things worse and was taken back'); for (const p of rec.problems) if (p.state === 'fixed' && !was.has(p) && (none || p.shots.some((n) => gone.includes(n)))) { p.state = 'open'; p.back = true; } }
    const no = new Set(a.dropped.map((d) => d.id)), kept = found.filter((p) => !no.has(p.id)); if (kept.length < found.length) log(`${found.length - kept.length} of the noted mistakes turned out to be none`); const fresh = [...kept, ...a.problems, ...lacking(now, a.expect, [...rec.problems.filter((p) => p.state !== 'fixed'), ...kept, ...a.problems]).map(number)].filter((p) => !bad || !(none || (p.shots.length && p.shots.every((n) => gone.includes(n))))).map((p) => ({ ...p, state: 'open', tries: 0 })); rec.problems.push(...fresh); if (fresh.length) log(`${round ? 'New' : 'Found'}: ${fresh.length} ${fresh.length === 1 ? 'problem' : 'problems'}`); const done = rec.problems.filter((p) => p.state === 'fixed').length; if (round) log(`${done} repaired so far`);
    if (!none) { rec.marks = a.marks; rec.summary = a.summary; } if (a.expect.length) rec.expect = a.expect; good = now; const open = rec.problems.filter((p) => p.state === 'open'); if (last || (!open.length && !stage.some((f) => f.level !== 'minor'))) break;
    let next; try { next = repaired(now, a.repairs); const nt = time(next); engine.size(540, 960, false); for (const n of touched(now, next)) { g.setTransform(0.25, 0, 0, 0.25, 0, 0); engine.frame(g, next, nt, nt.shots[n - 1].start + nt.shots[n - 1].dur / 2); } } catch (e) { if (e?.lost) throw e; log('The repair couldn\'t be built, so it was left out'); break; }
    const hit = touched(now, next); if (!hit.length) break; for (const p of open) if (!p.shots.length || p.shots.some((n) => hit.includes(n))) { p.state = 'trying'; p.tries++; } log(`Repaired ${hit.length === 1 ? 'shot' : 'shots'} ${hit.join(', ')}`); seen = { open: open.map((p) => ({ ...p, tried: p.state === 'trying' })) }; now = next;
  }
  if (staged !== now && !same(staged, now)) rec.stage = await scan(now, time(now), null, (p) => tell('Measuring the last version', 0.9 + p * 0.1));
  rec.scenes = touched(ep, now); rec.seconds = Math.round((Date.now() - t0) / 1000); return { ep: now, rec, changed: !same(ep, now) };
}
/** Puts some shots back the way they were, with what was added to or changed in their places. */
export function undo(now, was, shots) {
  const e = structuredClone(now), put = (k, n) => { if (was[k]?.[n]) e[k] = { ...e[k], [n]: structuredClone(was[k][n]) }; else if (e[k]) delete e[k][n]; };
  for (const n of shots) { const s = was.shots[n - 1]; if (!s) continue; const place = e.shots[n - 1].place; e.shots[n - 1] = structuredClone(s); if (place && place === s.place) { put('dress', place); if (was.places?.[place]) put('places', place); } }
  if (e.dress && !Object.keys(e.dress).length) delete e.dress; return e;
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
/** Works out the end result. The studio decides this from the facts, not whoever gave the scores. */
export function decide(rec) {
  const v = Object.values(rec.marks || {}).filter((x) => x !== null), left = rec.problems.filter((p) => p.state !== 'fixed'), tech = [...(rec.film?.faults || []).filter((f) => f.kind !== 'still'), ...[...(rec.heard?.faults || []), ...(rec.stage || [])].filter((f) => f.level !== 'minor')];
  rec.score = v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 10) / 10 : null; if (rec.score !== null) { const cap = left.some((p) => p.level === 'critical') ? 5.9 : left.some((p) => p.level === 'major') || tech.length ? 6.9 : 10; rec.score = Math.min(rec.score, cap); }
  rec.status = rec.score === null ? (rec.solo ? (tech.length || rec.file?.ok === false ? 'flagged' : 'checked') : 'unwatched') : !rec.why && rec.score >= PASS && Math.min(...v) >= LOWEST && !left.some((p) => p.level !== 'minor') && !tech.length && !rec.missed?.length && rec.file?.ok !== false ? 'passed' : 'flagged'; return rec;
}
