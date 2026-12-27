// Musik fürs Video: ein Stück aus der eigenen Sammlung (lib/musik1) oder ein Song des Nutzers. Dessen Datei bleibt auf dem Gerät.
import { hoereSong } from './takt.js';
import { MUSIK, musikName, nennung, kurzNennung, STIMMUNGEN, hauptStimmung } from './musikliste.js';

// ---------- Die Songs des Nutzers. Einmal eingetragen, reicht danach der Name.
const SPEICHER = 'wva-song-1', LISTE = 'wva.songs', ALT = 'wva.song', ort = id => (id === 'alt' ? './song' : `./song-${id}`);
// Fans schreiben denselben Song mal S0N6F0RMYD34TH, mal SON6FORMYD34TH: Ziffern zählen wie die Buchstaben, denen sie ähneln.
export const norm = (t, luecke = '') => String(t || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[0134578$]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', $: 's' })[c]).replace(/[^\p{L}\p{N}]+/gu, luecke).trim();
export function ladeSongs() {
  try { const l = JSON.parse(localStorage.getItem(LISTE)); if (Array.isArray(l)) return l; const a = JSON.parse(localStorage.getItem(ALT)); return a ? [{ id: 'alt', name: a.name, datei: a.datei !== false, einbauen: !!a.einbauen }] : []; } catch { return []; }
}
const sichereSongs = l => localStorage.setItem(LISTE, JSON.stringify(l));
export const songZu = wert => ladeSongs().find(s => `song:${s.id}` === wert) || (wert === 'song' ? ladeSongs()[0] : null) || null;
export const findeSong = text => { const n = norm(text); return n.length < 3 ? null : ladeSongs().find(s => { const m = norm(s.name); return m === n || (m.length > 4 && n.includes(m)) || (n.length > 4 && m.includes(n)); }) || null; };
export const vollerName = s => (s.von && !norm(s.name).includes(norm(s.von)) ? `${s.name} von ${s.von}` : s.name);
export const songDatei = async id => { try { return await (await (await caches.open(SPEICHER)).match(ort(id)))?.blob(); } catch { return null; } };
export async function loescheSong(id) { sichereSongs(ladeSongs().filter(s => s.id !== id)); await (await caches.open(SPEICHER)).delete(ort(id)); }
// datei = null: Nur der Name ist bekannt. Dann kommt der Song erst in TikTok dazu, und der Bot schneidet im Tempo bpm, falls er es gefunden hat.
export async function merkeSong({ name, von = '', bpm = null, datei = null, einbauen = false, nennung = '', kurz = '', seite = '' }) {
  name = name.trim().slice(0, 80); const alle = ladeSongs(), alt = alle.find(s => norm(s.name) === norm(name) && (!von || !s.von || norm(s.von) === norm(von))), id = alt?.id || `${norm(name).slice(0, 24) || 'song'}${Date.now().toString(36).slice(-4)}`;
  if (datei) await (await caches.open(SPEICHER)).put(ort(id), new Response(datei));
  const neu = { ...alt, id, name, von: von || alt?.von || '', bpm: bpm || alt?.bpm || null, seite: seite || alt?.seite || '', ...(datei ? { datei: true, einbauen, nennung, kurz } : { datei: !!alt?.datei, einbauen: !!alt?.datei && einbauen }) };
  const liste = [neu, ...alle.filter(s => s.id !== id)]; sichereSongs(liste.slice(0, 20)); for (const s of liste.slice(20)) (await caches.open(SPEICHER)).delete(ort(s.id)); return id;
}

async function holeSong(info, melde) {
  if (!info) return null; const name = vollerName(info), suche = [info.von, info.name].filter(Boolean).join(' '), ohne = { name, suche, einbauen: false, nurName: true };
  // Ohne Datei: gleichmäßiges Raster im gefundenen Tempo. Wo der erste Schlag liegt, weiß der Bot nicht, darum pulsiert das Bild nicht.
  if (info.bpm) { const v = 60 / info.bpm, n = Math.ceil(180 / v); Object.assign(ohne, { nurName: false, takt: { bpm: info.bpm, schlaege: Array.from({ length: n }, (_, i) => i * v), staerke: new Array(n).fill(0), drop: null } }); }
  const roh = o => ({ ...o, songId: info.id, song: o.takt ? { duration: 180 } : null }); if (!info.datei) return roh(ohne);
  const datei = await songDatei(info.id); if (!datei) { melde('Die Datei deines Songs ist nicht mehr auf dem Gerät. Das Video bekommt keine Musik.'); return roh(ohne); }
  melde(`Höre mir „${name}“ an …`);
  try { const m = await hoereSong(datei); melde(`Takt gefunden: ${Math.round(m.takt.bpm)} Schläge pro Minute${m.takt.drop != null ? `, stärkste Stelle bei ${Math.round(m.takt.drop)} Sekunden` : ''}.`); return { ...m, songId: info.id, name, suche, einbauen: info.einbauen, nennung: info.nennung, kurz: info.kurz }; }
  catch (e) { melde(`${e.message} Das Video bekommt keine Musik.`); return roh(ohne); }
}

// ---------- Die eigene Sammlung
let takte = null;
export const stueckAdresse = id => new URL(`./lib/musik1/${id}.ogg`, import.meta.url).href;
const ladeTakte = () => (takte ||= fetch(new URL('./lib/musik1/takte.json', import.meta.url)).then(r => { if (!r.ok) throw new Error(`Taktliste fehlt (${r.status})`); return r.json(); }).catch(e => { takte = null; throw e; }));
export async function ladeStueck(id) {
  const [liste, r] = await Promise.all([ladeTakte(), fetch(stueckAdresse(id))]); if (!r.ok || !liste[id]) throw new Error(`Stück ${id} fehlt (${r.status})`);
  const t = liste[id]; let z = 0; const schlaege = t.s.map(d => (z += d) / 100), song = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await r.arrayBuffer());
  // Die stärkste Stelle zählt nur bei Stücken mit echtem Knall. Bei bekannten Melodien ist der Anfang wichtiger.
  return { id, name: musikName(id), nennung: nennung(id), kurz: kurzNennung(id), einbauen: true, gleichlaut: true, song, takt: { bpm: t.bpm, schlaege, staerke: [...t.k].map(x => x / 9), drop: MUSIK[id].drop ? t.drop : null } };
}

// wahl = { id, grund } aus musikwahl.js, { song: id } für einen Song des Nutzers oder null. Ohne Netz wird das Video ohne Musik fertig.
export async function holeMusik(wahl, melde) {
  if (!wahl) return null; if (wahl.song) return holeSong(songZu(`song:${wahl.song}`), melde);
  melde(`Musik: „${MUSIK[wahl.id].titel}“ (${STIMMUNGEN[hauptStimmung(wahl.id)]}) …`);
  try { return await ladeStueck(wahl.id); } catch (e) { console.warn(e.message); melde('Die Musik konnte nicht geladen werden. Das Video wird ohne Musik gebaut.'); return null; }
}
