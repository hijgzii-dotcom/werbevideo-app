// Gedächtnis für Screenshots: nur der gelesene Text, die Zahlen und die Beschreibung, nie das Bild. Schlüssel und Kartennummern sind vorher verdeckt.
import { verdecke, wertVon } from './sinn.js';
const ORT = 'wva.schirme', HOECHSTENS = 15;
export const schirme = () => { try { const l = JSON.parse(localStorage.getItem(ORT)); return Array.isArray(l) ? l : []; } catch { return []; } };
export function merkeSchirm(e) { const x = { id: (e.merkId ||= `s${Date.now()}`), zeit: Date.now(), name: e.name, art: e.S.art, app: e.S.app, titel: verdecke(e.S.titel || ''), worte: e.worte, text: e.text.slice(0, 1500), paare: e.S.paare.slice(0, 24).map(p => ({ name: p.name, wert: p.wert })) }; try { localStorage.setItem(ORT, JSON.stringify([x, ...schirme().filter(y => y.id !== x.id)].slice(0, HOECHSTENS))); } catch { /* Speicher voll: dann ohne */ } return x; }
export const wann = t => { const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return d < 1 ? 'heute' : d === 1 ? 'gestern' : `vor ${d} Tagen`; };
// Dieselbe Statistik noch einmal? Dann zeigen, was sich geändert hat.
export function vergleiche(S, l = schirme()) {
  if (!['statistik', 'profil', 'kurzvideo'].includes(S.art)) return ''; for (const v of l) { if (v.art !== S.art || (v.app || '') !== (S.app || '') || ['profil', 'kurzvideo'].includes(S.art) && v.titel !== S.titel) continue; const p = S.paare.map(x => [x, v.paare.find(y => y.name === x.name)]).filter(x => x[1]); if (p.length < 3) continue;
    const a = p.map(([x, y]) => { const n = wertVon(x.wert) - wertVon(y.wert); return Number.isFinite(n) && Math.abs(n) > 1e-9 && !/h:|:\d\d/.test(x.wert) ? `${x.name} ${n > 0 ? '+' : '−'}${Math.abs(n).toLocaleString('de-DE', { maximumFractionDigits: 1 })}${/%/.test(x.wert) ? ' Punkte' : ''}` : ''; }).filter(Boolean); return a.length ? `Verglichen mit deinem vorigen Screenshot (${wann(v.zeit)}), falls es dasselbe ist: ${a.slice(0, 6).join(', ')}.` : ''; } return '';
}
