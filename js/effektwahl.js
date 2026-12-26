// Die Effekt-Regie: Welcher Effekt passt zu welchem Satz, wie viele verträgt ein Video, und was kam zuletzt schon zu oft?
// Zwei Durchgänge: planeEffekte liest nur den Text (dann kann eine Szene mehr Zeit bekommen), legeEffekte kennt auch die Bilder.
import { namenZu } from './grafik.js';
import { effektUrteil } from './geschmack.js';

export const EFFEKT_NAMEN = { raum: '3D-Schrift', licht: 'Lichtfunken schreiben den Text', wisch: 'Schrift verschwindet Buchstabe für Buchstabe', kipp: 'gekippte Karte (Perspektive)', ebenen: 'gestapelte Ebenen (Perspektive)', tunnel: 'Flug durch lauter Karten (der große Moment)' };
// In diesen Stilen gehört der tiefe Raum zum Aussehen, darum kommt dort mehr davon
const RAUMSTIL = new Set(['wucht', 'kugel']);
// Wie viele Sekunden eine Szene mehr braucht, damit man trotz Bewegung alles lesen kann
const MEHR = { raum: 0.55, licht: 0.5, wisch: 1, kipp: 0.25, ebenen: 0.5, tunnel: 0.3 };
const HOECHSTENS = { raum: 2, licht: 2, wisch: 2, kipp: 2, ebenen: 1, tunnel: 1 };
const MERK = 'wva.effekte';

const W = {
  gedanke: /\b(what if|imagine|but (why|how|what)|wait|really|seriously|are you|guess what|was wäre|stell dir|aber (warum|wie|was)|moment|echt|wirklich|im ernst|rate mal)\b/i,
  weg: /\b(gone|disappear\w*|vanish\w*|forget\w*|forgot|nothing|nobody|(?:is|was|it's|all) over|stopped|empty|lost|los(?:e|es|ing)|fad(?:e|es|ing)|dead|died|dying|left|silen\w+|quiet|never|weg|verschw\w+|vergess\w+|vergiss\w*|nichts|niemand|vorbei|aufhör\w*|leer|verlor\w+|verlier\w+|tot|stirb\w*|nie)\b/i,
  grund: /\b(because|that's why|so your|the reason|actually|turns out|scientists?|secret|truth|means?|which|weil|darum|deshalb|der grund|eigentlich|in wahrheit|forscher\w*|geheimnis|bedeutet)\b/i,
  innen: /\b(inside|layers?|made of|parts?|consists?|under(neath)?|between|mix\w*|ingredients?|together|stack\w*|both|drin\w*|schicht\w*|besteh\w*|teile?|unter|zwischen|misch\w*|zutaten|zusammen|beide)\b/i,
  schirm: /\b(phone|apps?|screen|video|computer|laptop|card|money|cash|dollars?|price|news|message|picture|photo|page|book|handy|bildschirm|karte|geld|preis|nachricht|bild|foto|seite|buch)\b/i,
  gross: /\b(huge|biggest|giant|world|every|million|billion|crazy|insane|suddenly|boom|riesig\w*|größte\w*|welt|jede\w*|million\w*|verrückt|plötzlich)\b/i,
  aufruf: /\b(comments?|send this|tag (a|the|your)|share|follow|save this|tell me|below|kommentar\w*|schick|markier\w*|teil(e|t) das|folge?t? mir|speicher|sag mir|unten)\b/i,
};
const lies = () => { try { const v = JSON.parse(localStorage.getItem(MERK)); return Array.isArray(v) ? v : []; } catch { return []; } };
const rein = s => String(s.text || '').replace(/\*/g, ''), laenge = s => rein(s).split(/\s+/).filter(Boolean).length;
const zufall = (saat, i) => { const x = Math.sin(saat * 0.731 + i * 91.7) * 43758.5453; return x - Math.floor(x); };

// Wie gut passt ein Effekt zu diesem Satz? 0 = passt nicht.
const PASST = {
  raum(s, i, n) { const t = rein(s), w = laenge(s), zitat = ['frage', 'jammern'].includes(s.stimme); if (w > 11 || w < 2 || i === n - 1 || W.aufruf.test(t) || /\b(or|oder)\b.*\?/i.test(t)) return 0; return (s.stimme === 'frage' ? 3.2 : zitat ? 2.4 : 0) + (/\?$/.test(t.trim()) ? 1.6 : 0) + (W.gedanke.test(t) ? 1.6 : 0) + (i === 0 && /\?/.test(t) ? 0.6 : 0); },
  licht(s, i, n) { const w = laenge(s); if (w < 8 || W.aufruf.test(rein(s)) || i === 0 || i >= n - 1 || ['frage', 'jammern'].includes(s.stimme) || ['zahl', 'jahr', 'kurve', 'gegen'].includes(s.bild?.art)) return 0; return 1.2 + (w - 8) * 0.35 + (W.grund.test(rein(s)) ? 1.3 : 0) + (s.stimme === 'leise' ? 1 : 0); },
  wisch(s, i, n) { const t = rein(s), w = laenge(s); if (w < 2 || i >= n - 1 || s.stimme === 'frage' || W.aufruf.test(t) || /\b(or|oder)\b.*\?/i.test(t)) return 0; return (W.weg.test(t) ? 3 : 0) + (s.stimme === 'jammern' ? 1.4 : 0) + (s.stimme === 'leise' ? 1 : 0) + (w <= 6 && /[.!]$/.test(t.trim()) ? 0.6 : 0); },
};
const PASST_BILD = {
  ebenen(s) { const n = s.zeichen?.length || 0, benannt = new Set(s.zeichen).size; if (n < 2 || benannt < 2 || namenZu(s, 4).filter(Boolean).length < 2 || s.nein || ['frage', 'wahl', 'zahl', 'gegen'].includes(s.ansicht)) return 0; return (n > 2 ? 3 : 1.4) + (W.innen.test(s.satz) ? 2.4 : 0); },
  // Der stärkste Effekt: nur für den Satz mit der größten Behauptung, nur mitten im Video und nur bei kurzen Sätzen
  tunnel(s, i, n, plan) { const w = s.woerter.length, stil = RAUMSTIL.has(plan.stil); if (w < 2 || w > 9 || i < 2 || i > n - 3 || ['frage', 'zahl', 'kurve', 'wahl', 'gegen', 'uhr'].includes(s.ansicht) || new Set(plan.szenen.flatMap(x => x.zeichen || [])).size < 5) return 0; return (stil ? 1.8 : 1) + (W.gross.test(s.satz) ? 2.2 : 0) + (W.grund.test(s.satz) ? 0.6 : 0) + (/!$/.test(s.satz.trim()) ? 0.8 : 0) + (i / n > 0.45 ? 0.5 : 0); },
  kipp(s, i) { if (['frage', 'wort'].includes(s.ansicht)) return 0; return 0.9 + (i === 0 ? 0.8 : 0) + (W.schirm.test(s.satz) ? 1.4 : 0) + (W.gross.test(s.satz) ? 1 : 0) + (['zahl', 'kurve'].includes(s.ansicht) ? 0.9 : 0); },
};

// Was in den letzten Videos oft kam, wird seltener; was dem Nutzer gefallen hat, kommt eher wieder.
function neigung() {
  const alt = lies(), u = effektUrteil(); return art => { const letztes = alt.slice(0, 5).reduce((n, v, k) => n + (v.includes(art) ? 0.8 / (k + 1) : 0), 0), lange = alt.length >= 3 && !alt.slice(0, 3).some(v => v.includes(art)) ? 0.8 : 0; return lange - letztes + (u.arten[art] || 0); };
}
// Höchstens gut ein Drittel der Szenen bekommt einen Effekt: „manchmal“, nicht dauernd. Nach Kritik noch weniger.
const wieViele = (n, saat, stil) => Math.max(2, Math.round(n * (effektUrteil().zuViel ? 0.17 : (RAUMSTIL.has(stil) ? 0.36 : 0.32) + 0.1 * zufall(saat, 3))));

export function planeEffekte(skript, saat = 0) {
  const sz = skript.szenen, n = sz.length, mag = neigung(), wahl = Array(n).fill(null), liste = [];
  sz.forEach((s, i) => { for (const art of Object.keys(PASST)) { const p = PASST[art](s, i, n); if (p >= 1.6) liste.push({ i, art, p: p + mag(art) + zufall(saat, i * 7 + art.length) * 1.7 }); } });
  const zahl = {}, platz = Math.max(1, wieViele(n, saat, skript.stil) - (RAUMSTIL.has(skript.stil) ? 4 : 2)); let da = 0; // zwei Plätze bleiben für die Effekte mit Bild frei
  // Zweimal derselbe Effekt nur, wenn er sehr gut passt, und auch dann nicht immer
  for (const x of liste.sort((a, b) => b.p - a.p)) { if (da >= platz || wahl[x.i] || wahl[x.i - 1] || wahl[x.i + 1] || (zahl[x.art] || 0) >= HOECHSTENS[x.art]) continue; if ((zahl[x.art] || 0) && (x.p < 3 || zufall(saat, 77 + x.i) < 0.55)) continue; wahl[x.i] = x.art; zahl[x.art] = (zahl[x.art] || 0) + 1; da++; }
  return wahl;
}
// Woran man erkennt, dass eine gemerkte Wahl noch zum Video passt
export const effektFuer = skript => `${skript.stil}|${skript.variante || 0}|${skript.szenen.map(s => s.text).join('|')}`;
export const mehrZeit = art => MEHR[art] || 0;

// Zweiter Durchgang, nachdem der Stil seine Ansichten kennt. plan.effekte = Wahl aus dem ersten Durchgang.
export function legeEffekte(plan, wahl, fest = null) {
  const sz = plan.szenen, n = sz.length, mag = neigung(), alle = wieViele(n, plan.saat, plan.stil), hoechstens = art => HOECHSTENS[art] + (art === 'kipp' && RAUMSTIL.has(plan.stil) ? 1 : 0), bilder = [...new Set(sz.flatMap(s => s.zeichen || []))]; let da = wahl.filter(Boolean).length; const zahl = {}, liste = [];
  sz.forEach((s, i) => { s.effekt = wahl[i] && !(wahl[i] === 'raum' && s.ansicht === 'wahl') ? { art: wahl[i], saat: plan.saat } : null; });
  if (fest) sz.forEach((s, i) => { if (fest[i] && !s.effekt && s.ansicht && !s.wahl) s.effekt = { art: fest[i], saat: plan.saat }; });
  else sz.forEach((s, i) => { if (!s.effekt && s.ansicht && !s.wahl) for (const art of Object.keys(PASST_BILD)) { const p = PASST_BILD[art](s, i, n, plan); if (p >= 1) liste.push({ i, art, p: p + mag(art) + zufall(plan.saat, i * 5 + art.length) * 1.5 }); } });
  for (const x of liste.sort((a, b) => b.p - a.p)) { if (da >= alle || sz[x.i].effekt || sz[x.i - 1]?.effekt || sz[x.i + 1]?.effekt || (zahl[x.art] || 0) >= hoechstens(x.art) || ((zahl[x.art] || 0) && zufall(plan.saat, 55 + x.i) < 0.5)) continue; sz[x.i].effekt = { art: x.art, saat: plan.saat }; zahl[x.art] = (zahl[x.art] || 0) + 1; da++; }
  for (const s of sz) if (s.effekt?.art === 'tunnel') s.effekt.alle = [...new Set([...(s.zeichen || []), ...bilder])];
  plan.effekte = sz.map(s => s.effekt?.art || null); return plan;
}
// Die Schrift geht aus, sobald man sie lesen konnte: erst das erste Wort, dann läuft es wie eine Welle bis zum letzten.
export function setzeWisch(s) {
  const buch = s.woerter.reduce((n, w) => n + [...w.wort].length, 0), letztes = s.woerter.at(-1).start + 0.55, ende = s.ende - 0.12, zeit = Math.min(1.5, Math.max(0.5, buch * 0.035 + 0.2)), ab = Math.max(letztes, ende - zeit); let k = 0;
  for (const w of s.woerter) { w.weg = ab + (ende - 0.28 - ab) * (k / buch); k += [...w.wort].length; }
}

// Nach dem Bau eines Videos merkt sich der Bot, was er benutzt hat.
export function merkeEffekte(effekte) { const neu = [...new Set((effekte || []).filter(Boolean))]; if (!neu.length) return; try { localStorage.setItem(MERK, JSON.stringify([neu, ...lies()].slice(0, 8))); } catch { /* voller Speicher */ } }
export const effektBericht = effekte => { const z = new Map(); for (const e of (effekte || []).filter(Boolean)) z.set(e, (z.get(e) || 0) + 1); return [...z].map(([e, n]) => `${EFFEKT_NAMEN[e]}${n > 1 ? ` (${n}-mal)` : ''}`).join(', '); };
