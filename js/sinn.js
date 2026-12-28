// Der Bot versteht den ganzen Satz, nicht nur einzelne Wörter: Ein kleines Netz (23 MB, läuft auf dem Gerät) vergleicht
// den Sinn eines Satzes mit gut 3000 Beispielsätzen und findet so das passende Bild. „You tell everyone you are fine“ wird zur Maske.
// Nur für englische Texte. Fehlt das Netz (alte Geräte, kein Internet beim ersten Mal), wählt der Bot wie bisher nach Wörtern.
import { ladeGehirn } from './film/gehirn.js';
let arbeiter = null, nr = 0; const offen = new Map();
function frage(art, saetze, frist = 60000) {
  return new Promise((ja, nein) => {
    try { arbeiter ||= new Worker(new URL('./sinn-worker.js', import.meta.url)); } catch (e) { return nein(e); }
    arbeiter.onmessage = ({ data }) => { const o = offen.get(data.nr); if (!o) return; offen.delete(data.nr); clearTimeout(o.uhr); if (data.fehler) o.nein(new Error(data.fehler)); else o.ja(data.erg); };
    arbeiter.onerror = () => { for (const o of offen.values()) { clearTimeout(o.uhr); o.nein(new Error('Satz-Netz startet nicht')); } offen.clear(); arbeiter = null; };
    const n = ++nr; offen.set(n, { ja, nein, uhr: setTimeout(() => { offen.delete(n); arbeiter?.terminate(); arbeiter = null; nein(new Error('Satz-Netz antwortet nicht')); }, frist) });
    arbeiter.postMessage({ nr: n, art, saetze });
  });
}
export function sinnSchliessen() { if (!offen.size) { arbeiter?.terminate(); arbeiter = null; } }
const sauber = t => t.replace(/[*“”„"]/g, '').replace(/[’]/g, "'").trim();

// Hängt an jede Szene s.sinn = [[Bild, Note], …]. Bei Fehlern bleibt das Drehbuch, wie es ist.
export async function mitSinn(skript) {
  if (skript.sprache === 'de') return skript;
  try { const erg = await frage('bilder', skript.szenen.map(s => sauber(s.text))); return { ...skript, szenen: skript.szenen.map((s, i) => ({ ...s, sinn: erg[i] })) }; }
  catch (e) { console.warn('Bilder nur nach Wörtern:', e.message); return skript; } finally { sinnSchliessen(); }
}
// Für die Geschichten mit Figuren: s.netz = { gefuehl: [[Name, Sicherheit] …], pose: […], ort: […] }. Hilft, wenn der Regisseur die Wörter eines Satzes nicht kennt.
export async function mitRegieNetz(skript) {
  if (skript.sprache === 'de') return skript; await ladeGehirn();
  try { const erg = await frage('regie', skript.szenen.map(s => sauber(s.text))); return { ...skript, szenen: skript.szenen.map((s, i) => ({ ...s, netz: erg[i] })) }; }
  catch (e) { console.warn('Regie nur nach Wörtern:', e.message); return skript; } finally { sinnSchliessen(); }
}
// Wie ähnlich sind zwei Themen im Sinn? Gibt zu jedem neuen Thema die größte Ähnlichkeit mit den alten (0 bis 1).
export async function aehnlich(neue, alte) {
  if (!neue.length || !alte.length) return neue.map(() => 0);
  try { const v = await frage('zahlen', [...neue, ...alte].map(sauber)), a = v.slice(neue.length); return v.slice(0, neue.length).map(x => Math.max(...a.map(y => x.reduce((s, q, k) => s + q * y[k], 0)))); }
  catch { return neue.map(() => 0); } finally { sinnSchliessen(); }
}

const kern = e => String(e).replace(/\uFE0F/g, ''), SICHER = 0.5, GEHT = 0.38, IMMER = new Set(['💬', '📲']); // Bitte um Kommentar oder Weiterschicken bleibt immer im Bild
// zeichen = was der Bot bisher zeigen würde (von der KI oder aus einzelnen Wörtern). Gibt die bessere Auswahl zurück.
// gewollt = Bilder, die die KI selbst zum Satz gesetzt hat: Sie kennt die Geschichte, ihre Wahl zählt etwas mehr.
// benutzt = Map Bild -> wie oft es im Video schon war, daneben = Bilder der Nachbarszene
export function bestesBild(zeichen, sinn, { benutzt = new Map(), daneben = [], gewollt = [], notfall = false } = {}) {
  if (!sinn?.length) return zeichen;
  const note = new Map(sinn.map(([e, p]) => [kern(e), p])), wunsch = new Set(gewollt.map(kern)), von = e => (note.get(kern(e)) ?? 0.2) + (wunsch.has(kern(e)) ? 0.1 : 0), nah = new Set(daneben.map(kern));
  const frei = sinn.filter(([e, p]) => p >= sinn[0][1] - 0.14 && !nah.has(kern(e)) && (benutzt.get(kern(e)) || 0) < 2), [bild, p] = frei[0] || sinn[0], jetzt = zeichen.length ? von(zeichen[0]) : 0;
  if (!zeichen.length || notfall) return p >= GEHT && !nah.has(kern(bild)) ? [bild] : zeichen;
  if (p >= SICHER && p - jetzt >= 0.2 && !nah.has(kern(bild))) return [bild, ...zeichen.filter(e => kern(e) !== kern(bild) && (von(e) >= 0.4 || IMMER.has(e)))].slice(0, 3);
  // Beibilder, die mit dem Satz nichts zu tun haben, fallen weg. Kam das erste Bild gerade eben schon, rückt ein anderes passendes nach vorn.
  let gut = [zeichen[0], ...zeichen.slice(1).filter(e => von(e) >= 0.3 || IMMER.has(e))];
  if (nah.has(kern(gut[0]))) { const ersatz = gut.find(e => !nah.has(kern(e))) || (p >= 0.42 && !nah.has(kern(bild)) ? bild : null); if (ersatz) gut = [ersatz, ...gut.filter(e => e !== ersatz)].slice(0, 3); }
  return gut;
}
