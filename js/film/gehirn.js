// Das Gehirn des Regisseurs: Weltwissen über Wörter, die in keiner Liste stehen. Für rund 20 000 englische Wörter ist ausgerechnet, was ihnen im Bild am nächsten kommt:
// Ein Imker ist ein Mensch in Arbeitskleidung, ein Kakadu fast ein Papagei, eine Sternwarte fast ein Labor, „he bellows“ heißt schreien.
// Grundlage: WordNet (Verwandtschaft der Bedeutungen) und das Satz-Netz, gelernt an den eigenen Listen des Bots (Skripte: regie-netz/gehirn).
// Vor jeder Geschichte schaut der Bot nach, welche Wörter er nicht kennt, und hängt sie für diese eine Geschichte an seine Listen.
import { regel, ORT_WORTE, ROLLEN, TUT, FUEHLT } from './wortschatz.js';
import { dingFuer, dingPaar, dingDazu } from './dinge.js';
import { findeWesen, wesenDazu } from './wesen.js';
import { kenntGruppe, gruppenDazu } from './gruppen.js';

let G = null, laedt = null;
const karte = o => { const m = new Map(); for (const [ziel, w] of Object.entries(o || {})) for (const x of w.split(' ')) m.set(x, ziel); return m; };
function richteEin(d) { G = { genauer: karte(d.genauer), ding: karte(d.ding), ort: karte(d.ort), wesen: karte(d.wesen), rolle: karte(d.rolle), tut: karte(d.tut), fuehlt: karte(d.fuehlt), fuehltTat: karte(d.fuehlttat), form: new Map((d.form || '').split(' ').map(x => x.split('='))), auchTat: new Set((d.auchtat || '').split(' ')) }; return G; }
export const ladeGehirn = () => (laedt ||= fetch(new URL('./gehirn.json', import.meta.url)).then(r => { if (!r.ok) throw new Error('Gehirn fehlt'); return r.json(); }).then(richteEin).catch(e => { laedt = null; console.warn('Ohne Weltwissen:', e.message); return null; }));

// Grundformen, die in Frage kommen: „hurls“ -> hurl, „pries“ -> pry, „dropped“ -> drop
function grund(w) { const r = [w], d = x => r.push(x); if (G.form.has(w)) d(G.form.get(w)); if (/ies$/.test(w)) d(w.slice(0, -3) + 'y'); if (/ied$/.test(w)) d(w.slice(0, -3) + 'y'); if (/es$/.test(w)) d(w.slice(0, -2)); if (/s$/.test(w) && !/ss$/.test(w)) d(w.slice(0, -1)); if (/ves$/.test(w)) { d(w.slice(0, -3) + 'f'); d(w.slice(0, -3) + 'fe'); } if (/ed$/.test(w)) { d(w.slice(0, -2)); d(w.slice(0, -1)); if (/(.)\1ed$/.test(w)) d(w.slice(0, -3)); } if (/ing$/.test(w)) { d(w.slice(0, -3)); d(w.slice(0, -3) + 'e'); if (/(.)\1ing$/.test(w)) d(w.slice(0, -4)); } return r; }
const suche = (m, w) => { for (const x of grund(w)) if (m.has(x)) return m.get(x); return null; };
const HILFE = /^(to|must|can|will|would|could|should|may|might|cannot|not|i|you|he|she|we|they|let|lets|don't|doesn't|didn't|can't|won't|couldn't)$/;
const BEGLEITER = /^(a|an|the|his|her|their|my|your|our|its|this|that|these|those|some|any|no|every|each|one|two|three|four|five|six|many|several|another|of|with|in|on|at|from|into|onto|behind|under|beside|near|by|through|for)$/, WER = /^(he|she|it|they|who|i|we|you|then|and|to|never|always|just|only|quietly|slowly|suddenly|finally|quickly)$/, EIGEN = /^\p{Lu}/u, SEIN = /^(is|are|was|were|be|been|being|am|gets?|got|it's|he's|she's)$/, WEN = /^(him|her|it|them|me|us|you|himself|herself|itself|the|a|an|his|my|your|their|over|away|up|off|down|open)$/;
// Tätigkeit oder Ding? „she pries the hatch“ gegen „the pries“
function istTat(teile, i) { const vor = (teile[i - 1] || '').toLowerCase(), nach = (teile[i + 1] || '').toLowerCase(), w = teile[i].toLowerCase(); if (BEGLEITER.test(vor) || /[^e]ed$/.test(w) && (G.ding.has(w) || G.genauer.has(w))) return false; if (WER.test(vor) || /(s|ed|ing)$/.test(w) && !/ss$/.test(w)) return true; return BEGLEITER.test(nach) && i > 0 && !(/^(of|with|in|on|at|from|into|onto|behind|under|beside|near|by|through|for)$/.test(nach) && /^(rubber|toy|little|small|big|old|new|wooden|plastic|golden|red|blue|green|yellow|black|white|giant|tiny|broken|empty|heavy)$/.test(vor)); }
const passt = (liste, t) => liste.some(x => { const re = x.re || x.at(-1), m = t.match(re); return m && m[0].length >= t.length; });

let dazu = null; const raus = (l, x) => { const i = l.indexOf(x); if (i >= 0) l.splice(i, 1); };
export function vergiss() { if (dazu) { for (const [l, x] of dazu.eintraege) raus(l, x); dingDazu(null); wesenDazu(null); gruppenDazu([]); dazu = null; } }
// Schaut alle Sätze durch und lernt, was fehlt. Gibt zurück, was dazukam (für Tests und zum Nachschauen).
export function lerne(texte, sprache = 'en') {
  vergiss(); if (!G || sprache === 'de') { dingDazu(null, null); return []; } const neu = [], eintraege = [], dinge = new Map(), tiere = new Map(), gruppen = [], fertig = new Set(), an = (l, x) => { l.push(x); eintraege.push([l, x]); };
  for (const roh of texte) { const teile = roh.replace(/\*/g, '').replace(/[’]/g, "'").match(/\p{L}[\p{L}-]*(?:'\p{L}+)?|[.,!?;:"“”]/gu) || [];
    for (let i = 0; i < teile.length; i++) { if (!/\p{L}/u.test(teile[i])) continue; const wort = teile[i].replace(/'s$/, ''), w = wort.toLowerCase(), paar = teile[i + 1] && /^\p{L}/u.test(teile[i + 1]) ? `${w}_${teile[i + 1].toLowerCase().replace(/'s$/, '')}` : null, mitten = i > 0 && !/^[.,!?;:"“”]$/.test(teile[i - 1]), vor = (teile[i - 1] || '').toLowerCase(), nach = (teile[i + 1] || '').toLowerCase();
      if (mitten && EIGEN.test(wort) && !/^(jupiter|saturn|mars|venus|neptune|pluto|uranus)$/.test(w)) continue; // Namen
      if (paar && !fertig.has(paar)) { const p = [paar, paar.replace(/s$/, '')].find(x => ['ding', 'ort', 'wesen', 'rolle'].some(k => G[k].has(x))); if (p) { fertig.add(paar); if (lege(p, paar.replace('_', ' '))) { fertig.add(w); fertig.add(paar.split('_')[1]); i++; continue; } } }
      if (w.length < 3 || fertig.has(w) || /^(does|has|was|goes|done|this|his|hers|less|ones?|yes|its|ours|always|perhaps|besides|sometimes|towards|afterwards|backwards)$/.test(w)) continue; const tat = istTat(teile, i); if (tat && !(SEIN.test(vor) && !/ing$/.test(w))) { const z = suche(G.tut, w); if (z && !passt(TUT, w)) { fertig.add(w); const [p, g] = z.split(','); an(TUT, [p, g || 'neutral', regel(w)]); neu.push([w, 'tut', z]); continue; } }
      const f = (!tat || /(ed|ing)$/.test(w) ? G.fuehlt.get(w) : null) || (tat ? suche(G.fuehltTat, w) : null); if (f && !passt(FUEHLT, w)) { fertig.add(w); an(FUEHLT, [f, regel(w)]); neu.push([w, 'fuehlt', f]); continue; }
      const kannTat = grund(w).some(x => G.auchTat.has(x)); if ((!tat || /s$/.test(w) && !WER.test(vor)) && !(kannTat && (HILFE.test(vor) || !BEGLEITER.test(vor) && WEN.test(nach))) && (mitten || /s$/.test(w))) { if (lege(w, w)) fertig.add(w); } } }
  // Ein Hauptwort: Mensch, Tier, Ort oder Ding? Was der Bot schon kennt, bleibt, wie es ist
  function lege(w, wie) {
    const einzeln = !/ /.test(wie), ortBekannt = passt(ORT_WORTE, wie), kennt = () => (einzeln ? dingFuer(wie) : dingPaar(wie.replace(/ /g, ''))) || einzeln && findeWesen(wie, sprache).length || passt(ROLLEN, wie);
    if (kennt() || kenntGruppe(wie)) return false; const hol = k => (einzeln ? suche(G[k], w) : G[k].get(w)); let z;
    if (einzeln && G.genauer.has(w)) { dinge.set(w, G.genauer.get(w)); neu.push([w, 'ding', G.genauer.get(w)]); return true; }
    if ((z = hol('rolle'))) { const [g, alter, beruf] = z.split('|'); if (einzeln && /[^s]s$|men$/.test(w) && !G.rolle.has(w)) { gruppen.push([beruf, alter, '', wie]); neu.push([wie, 'gruppe', z]); return true; } an(ROLLEN, { id: wie.replace(/s$/, ''), g, alter, beruf, re: regel(wie) }); neu.push([wie, 'rolle', z]); return true; }
    if (einzeln && (z = hol('wesen'))) { tiere.set(wie, z); neu.push([wie, 'wesen', z]); return true; }
    if (!ortBekannt && (z = hol('ort'))) { an(ORT_WORTE, [z, regel(wie)]); neu.push([wie, 'ort', z]); return true; }
    if ((z = hol('ding'))) { dinge.set(wie.replace(/ /g, ''), z); neu.push([wie, 'ding', z]); return true; }
    return false;
  }
  dingDazu(dinge, G.genauer); wesenDazu(tiere); gruppenDazu(gruppen); dazu = { eintraege }; return neu;
}
