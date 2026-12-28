// Everything the studio needs to run by itself, away from any account: saving to the device, a backup that moves
// your stories and avatars to another device, and the words on the page that differ.
export const SOLO = !window.claude;
const touch = () => matchMedia('(pointer:coarse)').matches;
/** Hands a file to the person: the share sheet on a phone or tablet, a download on a computer. */
export const toDevice = { async save({ filename, data }) {
  const file = new File([data], filename, { type: data.type || 'application/octet-stream' });
  if (touch() && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e?.name === 'AbortError') throw { code: 'declined' }; /* the tap is too long ago, or no app takes it: download instead */ } }
  const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
} };
/** Several files at once: one share sheet on a phone or tablet, one download after the other on a computer. */
export async function allToDevice(files) {
  if (touch() && navigator.canShare?.({ files })) { try { await navigator.share({ files }); return true; } catch (e) { if (e?.name === 'AbortError') return false; } }
  for (const f of files) { const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); await new Promise((r) => setTimeout(r, 350)); }
  return true;
}
const AV = 'shorts-studio-avatars';
const toText = (b) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(b); });
const toBlob = async (u) => (await fetch(u)).blob();
/** One file with every story you made and every avatar you added. */
export async function backup(episodes, avatars, learned) {
  const files = async (l) => Promise.all((l || []).map(async ({ blob, ...f }) => ({ ...f, ...(blob ? { data: await toText(blob) } : {}) })));
  const people = await Promise.all(avatars.map(async (r) => ({ ...r, files: await files(r.files), art: await files(r.art) })));
  return new Blob([JSON.stringify({ app: 'shorts-studio', version: 1, made: new Date().toISOString(), learned, episodes, avatars: people })], { type: 'application/json' });
}
/** Reads a backup. Nothing is changed here: the caller decides what is new. */
export async function restore(file) {
  let d; try { d = JSON.parse(await file.text()); } catch { d = null; } if (d?.app !== 'shorts-studio' || !Array.isArray(d.episodes)) throw new Error('That isn\'t a backup from this studio. Pick the file that ends in .json.');
  const files = async (l) => Promise.all((Array.isArray(l) ? l : []).map(async ({ data, ...f }) => (String(data || '').startsWith('data:') ? { ...f, blob: await toBlob(data) } : f)));
  const avatars = []; for (const r of Array.isArray(d.avatars) ? d.avatars : []) if (r?.id && r.files?.length) avatars.push({ ...r, files: await files(r.files), art: await files(r.art) });
  return { learned: d.learned, episodes: d.episodes.filter((e) => e?.id && e.shots?.length && e.cast && ['town', 'manual'].includes(e.show)).map((e) => ({ ...e, sources: (Array.isArray(e.sources) ? e.sources : []).filter((s) => /^https?:\/\//i.test(s?.url)) })), avatars };
}
export { AV };
