// Das Videogedächtnis: Was der Bot in einem Video gesehen hat, vergisst er nicht. Berichte bleiben alle, die Videos selbst nur, solange Platz ist.
const DB = 'nipnap-videos', BLOBS = 4, BERICHTE = 30;
let db = null; const auf = () => (db ||= new Promise((ja, nein) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => { r.result.createObjectStore('bericht', { keyPath: 'id' }); r.result.createObjectStore('datei'); }; r.onsuccess = () => ja(r.result); r.onerror = () => nein(r.error); }).catch(e => { db = null; throw e; }));
const tu = async (ort, art, f) => { const d = await auf(); return new Promise((ja, nein) => { const t = d.transaction(ort, art), r = f(t.objectStore(ort)); t.oncomplete = () => ja(r?.result); t.onerror = t.onabort = () => nein(t.error); }); };
// Rohdaten (Ton, Vektoren) gehören nicht ins Gedächtnis
const schlank = ({ id, name, zeit, bericht, ops, bilder, fertig }) => JSON.parse(JSON.stringify({ id, name, zeit, ops, bilder, fertig, bericht: { ...bericht, roh: null } }));
export const alle = async () => { try { return (await tu('bericht', 'readonly', s => s.getAll())).sort((a, b) => b.zeit - a.zeit); } catch { return []; } };
export async function merkeVideo(e) {
  e.zeit = Date.now(); try { await tu('bericht', 'readwrite', s => s.put(schlank(e))); } catch (x) { console.warn('Videogedächtnis', x); return false; }
  const l = await alle(); for (const x of l.slice(BERICHTE)) await vergissVideo(x.id); return true;
}
export async function merkeDatei(e) { // die Datei nur, wenn sie nicht riesig ist; ältere machen Platz
  if (!e.datei || e.datei.size > 200e6) return false; const alt = (await alle()).filter(x => x.id !== e.id); for (const x of alt.slice(BLOBS - 1)) await tu('datei', 'readwrite', s => s.delete(x.id)).catch(() => {}); for (let n = Math.min(alt.length, BLOBS - 1); ; n--) try { await tu('datei', 'readwrite', s => s.put(e.datei, e.id)); return true; } catch (x) { if (n <= 0 || !alt[n - 1]) { console.warn('Kein Platz für das Video', x); return false; } await tu('datei', 'readwrite', s => s.delete(alt[n - 1].id)).catch(() => {}); }
}
export const holeDatei = async id => { try { return await tu('datei', 'readonly', s => s.get(id)); } catch { return null; } };
export const vergissVideo = async id => { await tu('bericht', 'readwrite', s => s.delete(id)).catch(() => {}); await tu('datei', 'readwrite', s => s.delete(id)).catch(() => {}); };
export const vergissVideos = async () => { for (const o of ['bericht', 'datei']) await tu(o, 'readwrite', s => s.clear()).catch(() => {}); };
// „das Video mit dem Häftling“, „das letzte Video“, „das Video von gestern“
const STAMM = w => w.toLowerCase().replace(/(?:en|er|em|es|e|n|s)$/, ''), LEER = new Set('das dem den der die ein eine einen mit von vom über wo was mein meine nochmal noch mal wieder video videos clip aber und mach nimm hol zeig war ist hatten letzte letzten gestern vorhin heute'.split(' '));
export async function sucheVideo(text, jetzt = Date.now()) {
  const l = await alle(); if (!l.length) return null; const tag = t => new Date(t).toDateString(); if (/\bgestern\b/i.test(text)) { const g = l.find(e => tag(e.zeit) === tag(jetzt - 864e5)); if (g) return g; }
  const w = (text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || []).filter(x => !LEER.has(x)).map(STAMM); const wert = e => { const b = e.bericht, t = `${e.name} ${b.mitschrift.map(m => m.text).join(' ')} ${b.texte.filter(s => s.art !== 'untertitel').flatMap(s => s.l.map(z => z.text)).join(' ')} ${b.szenen.map(s => s.satz).join(' ')} ${b.farben.map(f => f.name).join(' ')} ${b.look?.[0]?.wort || ''} ${(e.ops || []).flatMap(o => [o.zu, o.neu, o.text]).filter(x => typeof x === 'string').join(' ')}`.toLowerCase(); return w.filter(x => t.includes(x)).length; };
  if (w.length) { const p = l.map(e => [wert(e), e]).filter(x => x[0] >= Math.max(1, w.length * 0.5)).sort((a, b) => b[0] - a[0] || b[1].zeit - a[1].zeit); return p[0]?.[1] || null; } return l[0];
}
