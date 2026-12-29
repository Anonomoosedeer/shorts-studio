// Draws every frame and writes a real MP4 (H.264 picture, AAC sound) on this device.
import * as MB from './lib/mediabunny.js';
import { SR } from './sound.js';
export async function canExport() { try { return typeof VideoEncoder !== 'undefined' && !!(await MB.getFirstEncodableVideoCodec(['avc'], { width: 720, height: 1280, bitrate: 5e6 })); } catch { return false; } }
const yieldNow = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
export async function makeVideo({ engine, ep, tl, sound, width, fps = 60, onProgress, onFrame, onEvery, signal }) {
  const height = (width * 16) / 9, canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height; const g = canvas.getContext('2d', { alpha: false });
  if (!(await MB.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: SR, bitrate: 192000 }).catch(() => false))) (await import('./lib/aac-encoder.js')).registerAacEncoder();
  const parts = []; let size = 0; // pieces, not one big buffer: a long video is about 200 MB, and phones run out
  const output = new MB.Output({ format: new MB.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new MB.StreamTarget(new WritableStream({ write({ data, position }) { if (position !== size) throw new Error('The video file came out of order.'); parts.push(data); size += data.byteLength; } })) });
  const video = new MB.CanvasSource(canvas, { codec: 'avc', bitrate: (width >= 1080 ? 12e6 : 8e6) * (fps > 30 ? 1.5 : 1), keyFrameInterval: 2, latencyMode: 'quality' }), audio = new MB.AudioBufferSource({ codec: 'aac', bitrate: 192000 });
  output.addVideoTrack(video, { frameRate: fps }); output.addAudioTrack(audio); await output.start();
  try {
    const n = Math.floor(tl.total * fps), buf = new AudioBuffer({ length: sound[0].length, numberOfChannels: 2, sampleRate: SR }); buf.copyToChannel(sound[0], 0); buf.copyToChannel(sound[1], 1); await audio.add(buf); audio.close();
    engine.size(width, height, true); const t0 = performance.now();
    for (let i = 0; i < n; i++) { if (signal?.aborted) throw Object.assign(new Error('Stopped'), { stopped: true }); g.setTransform(width / 1080, 0, 0, width / 1080, 0, 0); engine.frame(g, ep, tl, i / fps); onEvery?.(canvas, i / fps); await video.add(i / fps, 1 / fps); if (i % 10 === 0) onFrame?.(canvas); if (i % 6 === 0) { onProgress?.(i / n, ((performance.now() - t0) / (i + 1)) * (n - i - 1) / 1000); await yieldNow(); } }
    video.close(); await output.finalize(); onProgress?.(1, 0); return new Blob(parts, { type: 'video/mp4' });
  } catch (e) { await output.cancel().catch(() => {}); throw e; }
}
/** A small copy of a video for the writer to watch, which only looks at 3 frames a second anyway. A phone drops the connection on a big one. Gives back the video itself when this device can't convert it. */
export async function shrink(file, onProgress) {
  let input; try {
    if (!(await MB.canEncodeAudio('aac', { numberOfChannels: 1, sampleRate: 48000, bitrate: 64000 }).catch(() => false))) (await import('./lib/aac-encoder.js')).registerAacEncoder();
    input = new MB.Input({ formats: MB.ALL_FORMATS, source: new MB.BlobSource(file) }); const v = await input.getPrimaryVideoTrack(), long = await input.computeDuration(), target = new MB.BufferTarget(), output = new MB.Output({ format: new MB.Mp4OutputFormat(), target });
    const wide = v.displayWidth > v.displayHeight, side = Math.min(854, wide ? v.displayWidth : v.displayHeight) & ~1, sound = !!(await input.getPrimaryAudioTrack());
    const c = await MB.Conversion.init({ input, output, video: { [wide ? 'width' : 'height']: side, frameRate: 12, bitrate: Math.round(Math.min(7e5, 6e7 / long)), forceTranscode: true }, audio: { codec: 'aac', numberOfChannels: 1, sampleRate: 48000, bitrate: 64000, forceTranscode: true } });
    if (!c.isValid || (sound && c.discardedTracks.some((d) => d.track.type === 'audio'))) return file; c.onProgress = onProgress; await c.execute();
    const small = new Blob([target.buffer], { type: 'video/mp4' }); return small.size < file.size ? small : file;
  } catch (e) { console.warn('The video stays as it is.', e); return file; } finally { input?.dispose?.(); }
}
