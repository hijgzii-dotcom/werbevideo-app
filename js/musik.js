// Musik fürs Video: ein Stück aus der eigenen Sammlung (lib/musik1) oder ein Song des Nutzers. Dessen Datei bleibt auf dem Gerät.
import { hoereSong } from './takt.js';
import { MUSIK, musikName, STIMMUNGEN, hauptStimmung } from './musikliste.js';

const SPEICHER = 'wva-song-1', ORT = './song', MERKER = 'wva.song';
export const songInfo = () => { try { return JSON.parse(localStorage.getItem(MERKER)); } catch { return null; } };
export const songDatei = async () => { try { return await (await (await caches.open(SPEICHER)).match(ORT))?.blob(); } catch { return null; } };
// datei = null: Nur der Name ist bekannt. Dann kommt der Song erst in TikTok dazu, und der Bot schneidet in einem schnellen Grundtempo.
export async function merkeSong(name, datei, einbauen) {
  const c = await caches.open(SPEICHER); if (datei) await c.put(ORT, new Response(datei)); else await c.delete(ORT);
  localStorage.setItem(MERKER, JSON.stringify({ name: name.trim().slice(0, 80), einbauen: !!datei && einbauen, datei: !!datei }));
}

async function holeSong(melde) {
  const info = songInfo(); if (!info) return null; if (info.datei === false) return { name: info.name, einbauen: false, nurName: true };
  const datei = await songDatei(); if (!datei) { melde('Die Datei deines Songs ist nicht mehr auf dem Gerät. Das Video bekommt keine Musik.'); return { name: info.name, einbauen: false, nurName: true }; }
  melde(`Höre mir „${info.name}“ an …`);
  try { const m = await hoereSong(datei); melde(`Takt gefunden: ${Math.round(m.takt.bpm)} Schläge pro Minute${m.takt.drop != null ? `, stärkste Stelle bei ${Math.round(m.takt.drop)} Sekunden` : ''}.`); return { ...m, ...info }; }
  catch (e) { melde(`${e.message} Das Video bekommt keine Musik.`); return { name: info.name, einbauen: false, nurName: true }; }
}

// ---------- Die eigene Sammlung
let takte = null;
export const stueckAdresse = id => new URL(`./lib/musik1/${id}.ogg`, import.meta.url).href;
const ladeTakte = () => (takte ||= fetch(new URL('./lib/musik1/takte.json', import.meta.url)).then(r => { if (!r.ok) throw new Error(`Taktliste fehlt (${r.status})`); return r.json(); }).catch(e => { takte = null; throw e; }));
export async function ladeStueck(id) {
  const [liste, r] = await Promise.all([ladeTakte(), fetch(stueckAdresse(id))]); if (!r.ok || !liste[id]) throw new Error(`Stück ${id} fehlt (${r.status})`);
  const t = liste[id]; let z = 0; const schlaege = t.s.map(d => (z += d) / 100), song = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await r.arrayBuffer());
  // Die stärkste Stelle zählt nur bei Stücken mit echtem Knall. Bei bekannten Melodien ist der Anfang wichtiger.
  return { id, name: musikName(id), einbauen: true, gleichlaut: true, song, takt: { bpm: t.bpm, schlaege, staerke: [...t.k].map(x => x / 9), drop: MUSIK[id].drop ? t.drop : null } };
}

// wahl = { id, grund } aus musikwahl.js, { song: true } für den eigenen Song oder null. Ohne Netz wird das Video ohne Musik fertig.
export async function holeMusik(wahl, melde) {
  if (!wahl) return null; if (wahl.song) return holeSong(melde);
  melde(`Musik: „${MUSIK[wahl.id].titel}“ (${STIMMUNGEN[hauptStimmung(wahl.id)]}) …`);
  try { return await ladeStueck(wahl.id); } catch (e) { console.warn(e.message); melde('Die Musik konnte nicht geladen werden. Das Video wird ohne Musik gebaut.'); return null; }
}
