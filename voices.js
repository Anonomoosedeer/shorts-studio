import { feel } from './timeline.js';
// The voices people can pick. Each is a real voice in the model, played a little faster, higher or lower.
export const VOICES = {
  'town narrator': { real: ['Easton', 1.12, 1.2], best: ['am_puck+am_fenrir', 1.25, 1.2], light: ['expr-voice-5-m', 1.27, 1.16], tight: 0.12 }, // a natural voice, played a little faster, so it's quick and a little high. Pitch above speed drawls.
  'town narrator 2': { real: ['Micah', 1.08, 1.04], best: ['am_puck', 1.25, 1.16], light: ['expr-voice-2-m', 1.27, 1.16], tight: 0.12 }, // the bouncy one
  'town narrator 3': { real: ['Sterling', 1.1, 1], best: ['am_michael+am_fenrir', 1.25, 1.05], light: ['expr-voice-4-m', 1.27, 1.05], tight: 0.12 }, // the big, dramatic one
  'kid girl': { real: ['Marlowe', 1.08, 1.14], best: ['af_heart', 1.06, 1.13], light: ['expr-voice-4-f', 1.08, 1.12] },
  'kid boy': { real: ['Fennick', 1.08, 1.04], best: ['am_michael', 1.22, 1.24], light: ['expr-voice-2-m', 1.12, 1.2] },
  woman: { real: ['Harper', 1.04, 1], best: ['af_sarah', 1, 1], light: ['expr-voice-2-f', 1.02, 1] },
  'woman 2': { real: ['Juniper', 1.04, 1], best: ['af_nova', 1, 1], light: ['expr-voice-4-f', 1, 0.97] },
  'older woman': { real: ['Godmother', 1.02, 1], best: ['bf_emma', 0.92, 0.95], light: ['expr-voice-3-f', 0.95, 0.94] },
  man: { real: ['Russell', 1.04, 1], best: ['am_michael', 1.08, 1], light: ['expr-voice-4-m', 1.05, 1] },
  'man 2': { real: ['Trevor', 1.05, 1], best: ['am_michael+am_fenrir', 1.06, 0.97], light: ['expr-voice-3-m', 1.05, 1.04] },
  'young man': { real: ['Miles', 1.05, 1.03], best: ['am_puck', 1.02, 1.03], light: ['expr-voice-2-m', 1.05, 1.03] },
  'older man': { real: ['Aldric', 1.08, 1], best: ['bm_george', 0.96, 0.96], light: ['expr-voice-3-m', 0.95, 0.95] },
  'deep man': { real: ['Preston', 1.02, 0.95], best: ['am_fenrir', 0.96, 0.9], light: ['expr-voice-5-m', 0.96, 0.9] },
  whisper: { real: ['Hadley', 1, 1], best: ['af_nicole', 1, 1], light: ['expr-voice-3-f', 0.95, 1] },
  'tiny creature': { real: ['Zoey', 1.12, 1.36], best: ['af_heart', 1.1, 1.4], light: ['expr-voice-5-f', 1.1, 1.35] },
  monster: { real: ['Grub', 1.04, 0.9], best: ['am_fenrir', 0.94, 0.72], light: ['expr-voice-5-m', 0.94, 0.74] },
};
/** Once per town episode: a boy who tells the story gets the narrator voice, and two people never share one voice. */
export function castVoices(e) {
  if (e.show !== 'town' || e.voiced) return false; e.voiced = true; const said = (c) => e.shots.flatMap((s) => s.lines || []).filter((l) => l.who === c.id).length, lead = e.cast.reduce((a, c) => (said(c) > said(a) ? c : a));
  if (lead.voice === 'kid boy' && !e.cast.some((c) => c.voice === 'town narrator')) lead.voice = 'town narrator';
  const used = new Set(); for (const c of e.cast) { if (used.has(c.voice) && VOICES[c.voice + ' 2']) c.voice += ' 2'; used.add(c.voice); } return true;
}
const okay = (v, a, b) => (Number.isFinite(+v) && +v >= a && +v <= b ? +v : 1);
let worker = null, count = 0, core = null, alive = false; const waiting = new Map(); let quiet = 0;
setInterval(() => { if (!waiting.size) { quiet = 0; return; } if (++quiet >= 600) fail(new Error('The voices stopped answering, so nothing more was recorded. Lines already made are kept. Press the button again, or choose the light voices in Video settings.')); }, 1000); // counts only while the page is awake
function hear(data) { const w = waiting.get(data.id); if (!w) return; quiet = 0; if (data.progress !== undefined) w.onProgress?.(data.progress); if (data.done) { waiting.delete(data.id); w.resolve(data.done); } if (data.error) { waiting.delete(data.id); w.reject(new Error(data.error)); } }
async function onPage() { worker?.terminate(); worker = null; core ||= await import('./voice-core.js'); waiting.forEach((w) => core.handle(w.msg, hear)); } // no background work here: speak on the page instead
function start() {
  alive = false; const mine = (worker = new Worker(new URL('./voice-worker.js', import.meta.url), { type: 'module' }));
  worker.onmessage = async ({ data }) => { if (data.ready) { alive = true; return; } if (data.need) { try { const r = await fetch(data.need); if (!r.ok) throw 0; const bytes = await r.arrayBuffer(); mine.postMessage({ key: data.key, bytes }, [bytes]); } catch { mine.postMessage({ key: data.key }); } return; } hear(data); };
  worker.onerror = (e) => { e.preventDefault?.(); if (worker !== mine) return; if (!alive) { onPage().catch(fail); return; } fail(new Error('The voices stopped. This phone may be low on memory: choose the light voices in Video settings.')); };
  setTimeout(() => { if (worker === mine && !alive) onPage().catch(fail); }, 20000);
}
function fail(e) { const all = [...waiting.values()]; waiting.clear(); worker?.terminate(); worker = null; all.forEach((w) => w.reject(e)); }
const ask = (msg, onProgress) => new Promise((resolve, reject) => { const id = ++count, full = { id, ...msg }; quiet = 0; waiting.set(id, { resolve, reject, onProgress, msg: full }); if (core) { core.handle(full, hear); return; } try { if (!worker) start(); worker.postMessage(full); } catch { onPage().catch(fail); } });
export const stopVoices = () => fail(Object.assign(new Error('Stopped'), { stopped: true })); // also hands the memory back
export const warm = (model, onProgress) => ask({ model, warm: true }, onProgress);
export function speak(line, cast, model) {
  const p = (line.whisper && model === 'best' ? VOICES.whisper : VOICES[cast?.voice] || VOICES.woman)[model]; let speed = p[1] * okay(cast?.speed, 0.6, 1.6); if (line.whisper) speed *= 0.97; const f = feel(line.text);
  return ask({ model, text: line.text, voice: p[0], speed: speed * f.speed, pitch: p[2] * okay(cast?.pitch, 0.6, 1.6) * f.pitch, tight: line.whisper ? 0 : VOICES[cast?.voice]?.tight || 0 });
}
/** The storyteller's lines, spoken as one passage so they sound told and not read out. Gives one recording for each line. */
export async function tell(lines, cast, model) {
  const v = VOICES[cast?.voice] || VOICES.woman, p = v[model];
  return (await ask({ model, parts: lines.map((l) => l.text), voice: p[0], speed: p[1] * okay(cast?.speed, 0.6, 1.6), pitch: p[2] * okay(cast?.pitch, 0.6, 1.6), tight: v.tight || 0 })).parts;
}
/** The passages of whoever tells the story: the lines in order, about 170 letters at a time. The rest of the cast only says a line now and then. */
export function passages(e) {
  const all = e.shots.flatMap((s) => s.lines || []).filter((l) => l.text), n = new Map(); all.forEach((l) => n.set(l.who, (n.get(l.who) || 0) + 1)); const lead = [...n].sort((a, b) => b[1] - a[1])[0]?.[0], out = []; let run = [], size = 0;
  for (const l of all) { if (l.who !== lead || l.whisper) continue; if (run.length && size + l.text.length > 170) { out.push(run); run = []; size = 0; } run.push(l); size += l.text.length + 1; }
  if (run.length) out.push(run); if (out.length > 1 && size < 60 && out.at(-2).reduce((s, l) => s + l.text.length, 0) + size < 230) out.splice(-2, 2, [...out.at(-2), ...run]); return out; // a short tail joins the passage before it
}
