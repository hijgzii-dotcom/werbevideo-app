// Was der Bot dauerhaft über deine Wünsche weiß: feste Regeln, eigene Stile, eigene Wörter, Gewohnheiten. Und die Schritte zurück und vor je Video.
import { ladeLehre } from './bezug.js';
import { einmalig } from './wunsch.js';
const ORT = 'wva.lehre', kiste = { get: () => localStorage.getItem(ORT) };
export const lehre = () => ladeLehre(kiste);
export const merkeLehre = l => { try { localStorage.setItem(ORT, JSON.stringify(l)); return true; } catch (e) { console.warn('Lehre', e); return false; } };
export const vergissLehre = () => { try { localStorage.removeItem(ORT); } catch { /* egal */ } };
const gleich = (a, b) => JSON.stringify(a || []) === JSON.stringify(b || []);
// Neuer Stand der Änderungen, der alte bleibt für „zurück“ erhalten
export function setzeStand(e, ops) { ops = einmalig(ops); if (gleich(ops, e.ops)) return false; e.staende = [...(e.staende || []), e.ops || []].slice(-60); e.wieder = []; e.ops = ops; return true; }
export function zurueck(e, n = 1) { let da = 0; while (da < n && e.staende?.length) { e.wieder = [...(e.wieder || []), e.ops]; e.ops = e.staende.pop(); da++; } return da; }
export function vor(e) { if (!e.wieder?.length) return false; e.staende = [...(e.staende || []), e.ops]; e.ops = e.wieder.pop(); return true; }
export function merkeFassung(e, ops) { const l = e.fassungen || []; if (gleich(l.at(-1)?.ops, ops)) { l.at(-1).zeit = Date.now(); return l.length; } e.fassungen = [...l, { ops: structuredClone(ops), zeit: Date.now() }].slice(-20); return e.fassungen.length; }
// ---------- Alles sichern und zurückholen
export async function sichern() { const { alsDatei } = await import('./archiv.js'), G = await import('../gedaechtnis.js'); return new Blob([JSON.stringify({ ...(await alsDatei()), art: 'nipnap-gedaechtnis', version: 1, zeit: Date.now(), lehre: lehre(), bot: G.sichereAlles() })], { type: 'application/json' }); }
export async function zurueckholen(datei) {
  let d; try { d = JSON.parse(await datei.text()); } catch { throw new Error('Das ist keine Gedächtnis-Datei von Nip-Nap.'); } if (!Array.isArray(d.videos) || !d.lehre) throw new Error('Das ist keine Gedächtnis-Datei von Nip-Nap.'); const { ausDatei } = await import('./archiv.js'), G = await import('../gedaechtnis.js'), n = await ausDatei(d), a = lehre(), neu = (x, y, k) => [...x, ...(y || []).filter(q => !x.some(p => k(p) === k(q)))];
  merkeLehre({ immer: neu(a.immer, d.lehre.immer, x => JSON.stringify(x.op)), stile: neu(a.stile, d.lehre.stile, x => x.name.toLowerCase()), woerter: neu(a.woerter, d.lehre.woerter, x => x.wort.toLowerCase()), oft: { ...d.lehre.oft, ...a.oft } }); const f = G.holeAlles(d.bot); return { videos: n, fakten: f };
}
