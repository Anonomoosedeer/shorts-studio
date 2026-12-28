// Runs the voice engine away from the page, so the page stays smooth and the memory comes back when it stops.
import { handle } from './voice-core.js';
const asked = new Map(); let n = 0;
const viaPage = (url) => new Promise((resolve, reject) => { const key = ++n; asked.set(key, { resolve, reject }); postMessage({ need: url, key }); });
onmessage = ({ data }) => {
  if (data.key) { const a = asked.get(data.key); asked.delete(data.key); if (data.bytes) a?.resolve(data.bytes); else a?.reject(new Error('The voice file could not be downloaded.')); return; }
  handle(data, (m, t) => postMessage(m, t || []), viaPage);
};
postMessage({ ready: true });
