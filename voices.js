import { feel } from './timeline.js';
// The voices people can pick. Each is a real voice in the model, played a little faster, higher or lower.
export const VOICES = {
  'town narrator': { best: ['am_adam', 1.2, 1.2], light: ['expr-voice-5-m', 1.27, 1.16], tight: 0.1, manner: 'am_puck' }, // a normal voice sped up, so it's quick and a little high. Pitch above speed drawls.
  'kid girl': { best: ['af_heart', 1.06, 1.13], light: ['expr-voice-4-f', 1.08, 1.12] },
  'kid boy': { best: ['am_eric', 1.2, 1.2], light: ['expr-voice-2-m', 1.12, 1.2] },
  woman: { best: ['af_sarah', 1, 1], light: ['expr-voice-2-f', 1.02, 1] },
  'woman 2': { best: ['af_nova', 1, 1], light: ['expr-voice-4-f', 1, 0.97] },
  'older woman': { best: ['bf_emma', 0.92, 0.95], light: ['expr-voice-3-f', 0.95, 0.94] },
  man: { best: ['am_michael', 1.08, 1], light: ['expr-voice-4-m', 1.05, 1] },
  'man 2': { best: ['am_liam', 1.04, 1], light: ['expr-voice-3-m', 1.05, 1.04] },
  'young man': { best: ['am_puck', 1.02, 1.03], light: ['expr-voice-2-m', 1.05, 1.03] },
  'older man': { best: ['bm_george', 0.96, 0.96], light: ['expr-voice-3-m', 0.95, 0.95] },
  'deep man': { best: ['am_fenrir', 0.96, 0.9], light: ['expr-voice-5-m', 0.96, 0.9] },
  whisper: { best: ['af_nicole', 1, 1], light: ['expr-voice-3-f', 0.95, 1] },
  'tiny creature': { best: ['af_heart', 1.1, 1.4], light: ['expr-voice-5-f', 1.1, 1.35] },
  monster: { best: ['am_fenrir', 0.94, 0.72], light: ['expr-voice-5-m', 0.94, 0.74] },
};
/** Once per town episode: a boy who tells the story gets the narrator voice, and two people never share one voice. */
export function castVoices(e) {
  if (e.show !== 'town' || e.voiced) return false; e.voiced = true; const said = (c) => e.shots.flatMap((s) => s.lines || []).filter((l) => l.who === c.id).length, lead = e.cast.reduce((a, c) => (said(c) > said(a) ? c : a));
  if (lead.voice === 'kid boy' && !e.cast.some((c) => c.voice === 'town narrator')) lead.voice = 'town narrator';
  const used = new Set(); for (const c of e.cast) { if (used.has(c.voice) && VOICES[c.voice + ' 2']) c.voice += ' 2'; used.add(c.voice); } return true;
}
const okay = (v, a, b) => (Number.isFinite(+v) && +v >= a && +v <= b ? +v : 1);
let worker = null, count = 0, core = null, alive = false; const waiting = new Map(); let quiet = 0;
setInterval(() => { if (!waiting.size) { quiet = 0; return; } if (++quiet >= 180) fail(new Error('The voices stopped answering, so nothing more was recorded. Lines already made are kept. Press the button again, or choose the light voices in Video settings.')); }, 1000); // counts only while the page is awake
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
  return ask({ model, text: line.text, voice: p[0], manner: model === 'best' && !line.whisper ? VOICES[cast?.voice]?.manner : undefined, speed: speed * f.speed, pitch: p[2] * okay(cast?.pitch, 0.6, 1.6) * f.pitch, tight: line.whisper ? 0 : VOICES[cast?.voice]?.tight || 0 });
}
