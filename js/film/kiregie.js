// Die KI als Regisseur: der Auftrag an sie und die strenge Prüfung ihrer Antwort. Die KI sagt, WAS zu sehen ist (Ort, Leute, Tiere, Dinge, Wetter).
// WIE die Kamera es zeigt, entscheidet weiter drehbuch.js, denn dort stecken die Regeln gegen langweilige Bildfolgen.
import { ORT_NAMEN } from './orte.js';
import { KRIEGSORT_NAMEN } from './krieg.js';
import { DING_NAMEN, dingFuer } from './dinge.js';
import { HALTUNGEN, GEFUEHLE } from './figur.js';
import { WESEN, WESEN_NAMEN } from './wesen.js';
import { ortIm } from './wortschatz.js';

const NUR_KRIEG = new Set(KRIEGSORT_NAMEN.filter(o => o !== 'buchladen')), ORTE = ORT_NAMEN.filter(o => !NUR_KRIEG.has(o)), DINGE = DING_NAMEN.filter(d => !['akte', 'orden', 'ordenstern', 'verwundeter', 'gewehr', 'visum'].includes(d));
const ZEITEN = ['tag', 'morgen', 'abend', 'nacht', 'regen'], TIERTUT = ['steht', 'sitzt', 'laeuft', 'fliegt', 'greift', 'schlaeft'], rein = t => String(t ?? '').replace(/\*/g, ''), kurz = (t, n) => rein(t).replace(/\s+/g, ' ').trim().slice(0, n);

export const regiePrompt = (zeilen, figuren) => `Du bist Regisseur eines Zeichentrickfilms. Sag für jede Zeile, was man sieht. Nimm nur Wörter aus den Listen.
FIGUREN: ${figuren.join(', ')}
ort: ${ORTE.join(', ')}
zeit: ${ZEITEN.join(', ')}
wetter (nur draußen, sonst leer): schnee, nebel, feuer
tut: ${Object.keys(HALTUNGEN).join(', ')}
gefuehl: ${Object.keys(GEFUEHLE).join(', ')}
ding (nur wenn eins wichtig ist, sonst leer): ${DINGE.join(', ')}
tier (nur wenn eins zu sehen ist, sonst leer): ${WESEN_NAMEN.join(', ')}
tiertut: ${TIERTUT.join(', ')}
blick (nur wenn nötig, sonst leer): detail (nur das Ding, groß), luft (das Gebäude oder die Gegend von außen, wenn ein neuer Ort beginnt), karte (ein weiter Weg auf der Landkarte), leer (nur der Ort, niemand da), augen (nur zwei Augen im Dunkeln, solange man nicht weiß, was es ist)

ZEILEN:
${zeilen.map((z, i) => `${i + 1}. ${rein(z)}`).join('\n')}

REGELN: Lies erst die ganze Geschichte. Der Ort bleibt gleich, bis die Geschichte ihn wechselt. "er", "sie", "es" und "the creature" meinen immer jemanden, der schon da war: Trag ein, wer es wirklich ist. In "leute" steht zuerst, wer in der Zeile handelt oder spricht. Zeig nur, wen die Zeile braucht, und niemanden, der gerade woanders ist. Die Gesichter passen zu dem, was die Figur in diesem Moment weiß, und wechseln oft, "neutral" nur selten. Kommt ein wichtiges Ding zum ersten Mal vor, ist der Blick "detail". Ein Tier kommt in "tier", nicht in "ding". "text" nur, wenn auf dem Ding etwas geschrieben steht, höchstens 6 Wörter. "frueher": true nur bei Rückblicken.
Antworte exakt so, ein Eintrag je Zeile: {"bilder":[{"nr":1,"ort":"cafe","zeit":"morgen","wetter":"","blick":"","leute":[{"wer":"Walter","tut":"steht","gefuehl":"froh"}],"tier":"","tiertut":"","ding":"tasse","text":"","frueher":false}]}`;

// Antwort der KI -> szene.regie. Was nicht in den Listen steht oder nicht sein kann, fliegt raus, dann entscheidet der Bot selbst
export function pruefeRegie(antwort, zeilen) {
  const je = new Map((Array.isArray(antwort?.bilder) ? antwort.bilder : []).map(b => [+b?.nr, b])), roh = zeilen.map((_, i) => je.get(i + 1) || null), ort = roh.map(b => (ORTE.includes(b?.ort) ? b.ort : null));
  for (let i = 1; i < ort.length; i++) ort[i] ||= ort[i - 1];
  // Ein Ort, der nur in einer einzigen Zeile auftaucht und dort gar nicht genannt wird, ist ein Ausrutscher
  for (let i = 1; i + 1 < ort.length; i++) if (ort[i] && ort[i - 1] && ort[i] !== ort[i - 1] && ort[i + 1] === ort[i - 1] && !ortIm(rein(zeilen[i])) && !roh[i].frueher) ort[i] = ort[i - 1];
  let bekannt = new Set(); return roh.map((b, i) => {
    if (!b) return null; const r = { ort: ort[i], zeit: ZEITEN.includes(b.zeit) ? b.zeit : null, frueher: b.frueher === true }, w = String(b.wetter || '').toLowerCase(); if (['schnee', 'nebel', 'feuer'].includes(w)) r[w] = 1;
    const tier = [b.tier].flat().filter(x => WESEN[x]).slice(0, 2); let ding = String(b.ding || '').toLowerCase(); if (WESEN[ding] && !tier.length) { tier.push(ding); ding = ''; } r.ding = DINGE.includes(ding) ? ding : ding ? dingFuer(ding) : null;
    if (b.blick === 'augen') r.augen = 1; else if (tier.length) r.wesen = tier.map(art => ({ art, ...(WESEN[art]?.m ? { m: WESEN[art].m } : {}), tut: TIERTUT.includes(b.tiertut) ? b.tiertut : 'steht' }));
    const leute = (Array.isArray(b.leute) ? b.leute : []).filter(x => x?.wer && !WESEN[String(x.wer).toLowerCase()]).slice(0, 3); r.leute = leute.map(x => ({ wer: kurz(x.wer, 24), pose: HALTUNGEN[x.tut] ? x.tut : null, gefuehl: GEFUEHLE[x.gefuehl] && x.gefuehl !== 'neutral' ? x.gefuehl : null }));
    if (!r.leute.length && !r.wesen && !r.augen && !['detail', 'karte', 'luft', 'leer'].includes(b.blick)) delete r.leute; // niemand genannt: Der Bot schaut selbst in den Satz
    if (b.blick === 'luft') r.luft = 1; else if (b.blick === 'detail' && r.ding || b.blick === 'karte' || b.blick === 'leer' && !r.leute?.length) r.blick = b.blick; r.dingText = kurz(b.text, 48) || null; if (r.ding && !bekannt.has(r.ding)) { bekannt.add(r.ding); r.neuesDing = 1; } return r;
  });
}
