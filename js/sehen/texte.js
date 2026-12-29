// Rechnet aus, welcher Text wann im neuen Video steht. Reine Rechnung, ohne Bild.
import { glatt } from './spuren.js';
const worte = t => String(t).split(/\s+/).filter(Boolean), kern = w => w.replace(/^[^\p{L}\p{N}#@&€$%]+|[^\p{L}\p{N}#@&€$%]+$/gu, ''), GROSS = t => /\p{L}/u.test(t) && t === t.toUpperCase() && t !== t.toLowerCase();
const folgt = (a, b) => { const p = glatt(a), q = glatt(b); return q.length >= p.length && q.startsWith(p) && p.length > 0; };

// Alle Wörter einer Spur der Reihe nach. Baut sich ein Text Wort für Wort auf, teilen sich die Zustände dieselben Wörter.
export function woerterVon(spur) {
  const l = [], z = spur.l.map(() => []); let vor = null;
  spur.l.forEach((s, i) => { const w = worte(s.text.replace(/\n/g, ' ')), text = w.join(' '); if (vor && spur.l[i].von - vor.bis < 0.4 && folgt(vor.text, text)) { const ab = vor.ids.length; w.forEach((x, k) => { if (k < ab) z[i].push(vor.ids[k]); else { l.push({ alt: x, zust: i, von: s.von }); z[i].push(l.length - 1); } }); for (let k = 0; k < Math.min(ab, w.length); k++) if (l[z[i][k]].alt.length < w[k].length) l[z[i][k]].alt = w[k]; } else w.forEach(x => { l.push({ alt: x, zust: i, von: s.von }); z[i].push(l.length - 1); }); vor = { text, ids: z[i], bis: s.bis }; });
  for (const x of l) x.neu = x.alt; return { l, z };
}
// Neues Wort in der Schreibweise des alten: GROSS bleibt GROSS, Satzzeichen bleiben stehen
function passe(alt, neu, allesGross, erstesGross) {
  if (!neu) return ''; const vorn = /^[^\p{L}\p{N}#@&€$%]*/u.exec(alt)[0], hinten = /[^\p{L}\p{N}#@&€$%]*$/u.exec(alt)[0]; let t = neu; if (allesGross) t = t.toUpperCase(); else if (erstesGross && /^\p{Ll}/u.test(t)) t = t[0].toUpperCase() + t.slice(1); if (!/^[„“"'¿¡(]/.test(t)) t = vorn + t; if (!/[.!?…,:;"”“)]$/.test(t)) t += hinten; return t;
}
export function ersetzeWort(l, von, zu) {
  const ziel = worte(von).map(kern).map(w => w.toLowerCase()).filter(Boolean); if (!ziel.length) return 0; let n = 0; const da = l.map(x => kern(x.neu).toLowerCase()), gross = l.filter(x => GROSS(x.alt)).length > l.length * 0.6 && l.length > 0;
  const gleich = (a, b) => a === b || (b.length > 3 && (a === `${b}s` || a === `${b}'s` || a === `${b}’s`)), genitiv = (a, b) => (a !== b ? a.slice(b.length) : '');
  for (let i = 0; i + ziel.length <= l.length; i++) { if (!ziel.every((w, k) => gleich(da[i + k], w))) continue; const ende = genitiv(da[i + ziel.length - 1], ziel.at(-1)), letzt = l[i + ziel.length - 1].alt, anfang = i === 0 || /[.!?…]["”“]?$/.test(l[i - 1].alt), neu = zu ? zu + ende : '', verteilt = verteile(worte(neu), ziel.length), alleGross = gross || GROSS(kern(l[i].alt)) && kern(l[i].alt).length > 1;
    for (let k = 0; k < ziel.length; k++) { const x = l[i + k], wort = verteilt[k].join(' '); x.neu = wort ? passe(k === ziel.length - 1 ? x.alt : x.alt.replace(/[^\p{L}\p{N}]+$/u, ''), wort, alleGross, k === 0 && anfang && /^\P{L}*\p{Lu}/u.test(x.alt)) : ''; } if (!l[i + ziel.length - 1].neu && zu) { const e = /[.!?…,:;"”]+$/.exec(letzt)?.[0]; for (let k = ziel.length - 1; e && k >= 0; k--) if (l[i + k].neu) { if (!/[.!?…,:;]$/.test(l[i + k].neu)) l[i + k].neu += e; break; } }
    if (!zu) { const e = /[.!?…]+["”]?$/.exec(letzt)?.[0]; if (e && i > 0 && l[i - 1].neu && !/[.!?…]$/.test(l[i - 1].neu)) l[i - 1].neu = l[i - 1].neu.replace(/[,;:]$/, '') + e; } n++; i += ziel.length - 1; }
  return n;
}
// n neue Wörter gleichmäßig auf m Plätze: lieber früh ein Wort zu viel als am Ende ein Haufen
function verteile(w, m) { const aus = Array.from({ length: m }, () => []); if (w.length <= m) { w.forEach((x, i) => aus[i].push(x)); return aus; } w.forEach((x, i) => aus[Math.min(m - 1, Math.floor(i * m / w.length))].push(x)); return aus; }
// Ein ganz neuer Text für die ganze Spur. Gleich viele Sätze? Dann bleibt jeder Satz an seinem Platz. Sonst nach Länge verteilt.
export function neuerText(spur, w, text) {
  const { l, z } = w, gross = l.filter(x => GROSS(x.alt)).length > l.length * 0.6, klein = l.filter(x => /^\P{L}*\p{Lu}/u.test(x.alt)).length === 0, neu = worte(gross ? text.toUpperCase() : klein ? text.toLowerCase() : text), satz = a => { const s = [[]]; a.forEach((x, i) => { s.at(-1).push(i); if (/[.!?…]["”“)]?$/.test(typeof x === 'string' ? x : x.alt) && i < a.length - 1) s.push([]); }); return s; };
  for (const x of l) x.neu = ''; const alt = satz(l), dazu = satz(neu), paare = alt.length === dazu.length ? alt.map((a, i) => [a, dazu[i]]) : [[l.map((_, i) => i), neu.map((_, i) => i)]];
  for (const [a, n] of paare) { // Plätze sind die Zustände (Einblendungen), nicht die einzelnen Wörter: So bleibt der Rhythmus des Videos
    const plaetze = []; for (const i of a) { const s = l[i].zust, da = plaetze.at(-1); if (da && da.s === s) da.ids.push(i); else plaetze.push({ s, ids: [i], dauer: 0 }); } for (const p of plaetze) { p.zeichen = p.ids.reduce((q, i) => q + l[i].alt.length + 1, 0); }
    // Viel weniger neue Wörter als Einblendungen: kurze Stücke bilden und jedes gleich lang stehen lassen, statt ein Wort sekundenlang zu zeigen
    if (n.length < plaetze.length) { const platz = Math.max(10, plaetze.map(p => p.zeichen).sort((x, y) => x - y)[Math.floor(plaetze.length * 0.8)] * 1.2), stuecke = []; for (const i of n) { const u = stuecke.at(-1); if (u && u.join(' ').length + neu[i].length + 1 <= platz && !/[.!?…,]$/.test(u.at(-1))) u.push(neu[i]); else stuecke.push([neu[i]]); } let war = -1; plaetze.forEach((p, j) => { const q = Math.min(stuecke.length - 1, Math.floor(j * stuecke.length / plaetze.length)), v = q === war ? null : verteile(stuecke[q], p.ids.length); war = q; p.ids.forEach((id, k) => { l[id].neu = v ? v[k].join(' ') : ''; }); }); continue; }
    const ges = plaetze.reduce((s, p) => s + p.zeichen, 0), nGes = n.reduce((s, i) => s + neu[i].length + 1, 0); let k = 0, bis = 0, war = 0; plaetze.forEach((p, j) => { bis += p.zeichen; const teil = []; while (k < n.length && (j === plaetze.length - 1 || war + (neu[n[k]].length + 1) / 2 <= bis / ges * nGes)) { war += neu[n[k]].length + 1; teil.push(neu[n[k++]]); } const v = verteile(teil, p.ids.length); p.ids.forEach((id, q) => { l[id].neu = v[q].join(' '); }); });
  }
  // Leere Einblendungen halten den vorigen Text, statt dass die Schrift verschwindet
  return z.map((ids, i) => ids.some(id => l[id].neu) || !i ? null : 'halten');
}
// Alles zusammen: Für jede Spur und jeden Zustand der neue Text (oder null, wenn er bleibt wie er ist)
export function planeTexte(bericht, ops) {
  const hinweise = [], unter = bericht.texte.filter(t => t.art === 'untertitel'), haupt = [...unter].sort((a, b) => b.l.length - a.l.length)[0], titel = [...bericht.texte].filter(t => t.art === 'titel').sort((a, b) => b.zh * Math.min(3, b.l[0].bis - b.l[0].von) - a.zh * Math.min(3, a.l[0].bis - a.l[0].von)).filter((t, i, l) => t.zh * Math.min(3, t.l[0].bis - t.l[0].von) > 0.6 * l[0].zh * Math.min(3, l[0].l[0].bis - l[0].l[0].von)).sort((a, b) => a.y - b.y)[0], treffer = new Map();
  const plan = bericht.texte.map(s => { const w = woerterVon(s); let halten = null; for (const o of ops) {
    if (o.art === 'text' && (s === haupt || (!haupt && s === titel))) halten = neuerText(s, w, o.neu.replace(/\n/g, ' ')); if (o.art === 'titel' && s === titel) neuerText(s, w, o.neu); if (o.art === 'satz' && s === haupt) { const x = bericht.saetze[o.nr], ids = x ? w.l.map((_, i) => i).filter(i => { const z = s.l[w.l[i].zust]; return (z.von + z.bis) / 2 >= x.von - 0.02 && (z.von + z.bis) / 2 <= x.bis + 0.02; }) : []; if (ids.length) { const teil = { l: ids.map(i => w.l[i]), z: [] }; neuerText({ l: s.l }, teil, o.neu); } }
    if (o.art === 'zeile' && s.id === o.id) neuerText({ l: s.l }, { l: w.l.filter(x => o.zust == null || x.zust === o.zust), z: [] }, o.neu);
    if (o.art === 'wort') treffer.set(o, (treffer.get(o) || 0) + ersetzeWort(w.l, o.von, o.zu)); if (o.art === 'textweg' && (o.wo === 'alle' ? s.art !== 'bild' : o.wo === s.art)) for (const x of w.l) x.neu = ''; }
    const erstes = w.z.findIndex((ids, i) => ids.length && !ids.some(id => w.l[id].neu) && halten?.[i] === 'halten'); void erstes; let vor = null;
    return { spur: s, neu: s.l.map((z, i) => { const t = w.z[i].map(id => w.l[id].neu).filter(Boolean).join(' '), alt = z.text.replace(/\s+/g, ' ').trim(); if (halten?.[i] === 'halten' && !t && vor != null) return vor; vor = t; return w.z[i].every(id => w.l[id].neu === w.l[id].alt) || t === alt ? null : t; }) }; });
  for (const [o, n] of treffer) if (!n) hinweise.push(`„${o.von}“ habe ich im Video nicht als Schrift gefunden.`); if (ops.some(o => o.art === 'text') && !haupt && !titel) hinweise.push('In diesem Video steht kein Text, den ich austauschen kann. Mit „schreib oben …“ kommt neuer dazu.'); if (ops.some(o => o.art === 'titel') && !titel) hinweise.push('Einen festen Titel habe ich im Video nicht gefunden.');
  const o = ops.find(q => q.art === 'text'); if (o && haupt) { const a = bericht.mitschrift.reduce((n, m) => n + worte(m.text).length, 0), n = worte(o.neu).length; if (n < a * 0.45) hinweise.push(`Dein Text ist viel kürzer als das Original (${n} statt ${a} Wörter). Jedes Stück steht darum länger im Bild.`); else if (n > a * 1.7) hinweise.push(`Dein Text ist viel länger als das Original (${n} statt ${a} Wörter). Die Schrift wird dichter und ist schwerer zu lesen.`); }
  return { plan, hinweise, haupt, titel };
}
