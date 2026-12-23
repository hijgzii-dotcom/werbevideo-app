// Eigener Song für die Videos, zum Beispiel ein viraler TikTok-Sound. Er bleibt auf dem Gerät und gilt für alle Videos, bis er wieder entfernt wird.
import { hoereSong } from './takt.js';

const SPEICHER = 'wva-song-1', ORT = './song', MERKER = 'wva.song';
export const songInfo = () => { try { return JSON.parse(localStorage.getItem(MERKER)); } catch { return null; } };
export const songDatei = async () => { try { return await (await (await caches.open(SPEICHER)).match(ORT))?.blob(); } catch { return null; } };
export async function merkeSong(datei, einbauen) {
  await (await caches.open(SPEICHER)).put(ORT, new Response(datei));
  localStorage.setItem(MERKER, JSON.stringify({ name: datei.name.replace(/\.[^.]+$/, '').slice(0, 60), einbauen }));
}
export async function vergissSong() { localStorage.removeItem(MERKER); try { await caches.delete(SPEICHER); } catch { /* egal */ } }

// Liefert { song, takt, einbauen, name } oder null, dann nimmt der Bot seinen eigenen Beat.
export async function holeMusik(melde) {
  const info = songInfo(); if (!info) return null;
  const datei = await songDatei(); if (!datei) { await vergissSong(); melde('Dein Song ist nicht mehr auf dem Gerät. Ich nehme eigene Musik.'); return null; }
  melde(`Höre mir „${info.name}“ an …`);
  try { const m = await hoereSong(datei); melde(`Takt gefunden: ${Math.round(m.takt.bpm)} Schläge pro Minute${m.takt.drop != null ? `, stärkste Stelle bei ${Math.round(m.takt.drop)} Sekunden` : ''}.`); return { ...m, ...info }; }
  catch (e) { melde(`${e.message} Ich nehme eigene Musik.`); return null; }
}
