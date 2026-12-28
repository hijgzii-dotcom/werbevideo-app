// Die KI schreibt eine Beschreibung des Nutzers aus. Sein Ablauf ist Gesetz: Jedes seiner Bilder muss vorkommen, in seiner Reihenfolge, mit seinen Figuren. Das prüft der Bot selbst nach.
import { frageKI } from '../ki.js';
import { baueSkript, verstehe } from '../beschreibung.js';
import { szenenAus } from './geschichten.js';
import { BERUFE } from './leute.js';
import { regiePrompt, pruefeRegie } from './kiregie.js';
import { aussehenWort } from './namen.js';

const kurz = (t, n) => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, n), rein = t => t.replace(/\*/g, '');
const zeilenAus = d => (Array.isArray(d?.zeilen) ? d.zeilen : []).map(z => ({ nr: Math.round(+z?.nr) || 0, text: kurz(z?.text ?? z, 150).replace(/^\d+[.)]\s*/, '') })).filter(z => /\p{L}{2}/u.test(z.text)).slice(0, 34);
// Was fehlt noch? Jedes Bild des Nutzers braucht eine Zeile, in seiner Reihenfolge, jeder Name muss fallen, Verbotenes darf nicht vorkommen
export function treue(zeilen, spec, namen) {
  const m = [], text = zeilen.map(z => rein(z.text)).join(' ').toLowerCase(), erste = spec.zeilen.map((_, i) => zeilen.findIndex(z => z.nr === i + 1));
  erste.forEach((p, i) => { if (p < 0) m.push(`Bild ${i + 1} fehlt: ${rein(spec.zeilen[i].text)}`); else if (erste.slice(0, i).some(q => q > p)) m.push(`Bild ${i + 1} kommt zu früh`); });
  for (const n of namen) if (!text.includes(n.toLowerCase())) m.push(`${n} kommt nicht vor`); for (const o of spec.ohne || []) if (o.length > 3 && !/^musik|^music/i.test(o) && text.includes(o.toLowerCase())) m.push(`„${o}“ ist verboten`); return m;
}
const prompt = (spec, v, sprache, n) => `Ein Nutzer hat beschrieben, welches Zeichentrick-Video er will. Schreib den Text dazu. Sein Ablauf ist Gesetz: Lass kein Bild weg, ändere keine Reihenfolge, keine Figur, keinen Ort und kein Ende. Du darfst nur dazwischen kleine Schritte ergänzen, die man sehen kann.

SEIN ABLAUF:
${spec.zeilen.map((z, i) => `${i + 1}. ${rein(z.text)}`).join('\n')}

FIGUREN: ${v.personen.filter(p => p.genannt).map(p => `${p.name}${p.festeAngaben && aussehenWort(p.festeAngaben) ? ` (${aussehenWort(p.festeAngaben)})` : ''}`).join(', ') || 'keine genannt'}
STIMMUNG: ${spec.stimmung || 'wie im Ablauf'}${spec.zeit ? `\nTAGESZEIT: ${spec.zeit}` : ''}${spec.ohne?.length ? `\nDARF NICHT VORKOMMEN: ${spec.ohne.join(', ')}` : ''}

REGELN:
- Ungefähr ${n} Zeilen, jede 3 bis 10 Wörter, dritte Person, Gegenwart. Wörter, die ein Zehnjähriger kennt.
- Zeile 1 macht sofort neugierig und gehört trotzdem zu Bild 1.
- Jede Zeile zeigt eine Sache, die man sehen kann. Keine Gedanken, keine Moral, nichts doppelt.
- Das wichtigste Wort steht zwischen Sternchen, höchstens eins pro Satz. Keine Emojis, kein Blut.
- Alle Zeilen auf ${sprache === 'en' ? 'Englisch. Eigennamen bleiben gleich' : 'Deutsch'}.
"nr" ist die Nummer des Bildes aus seinem Ablauf, zu dem die Zeile gehört.
"figuren": wort (genau wie in deinen Zeilen), war (genau wie oben unter FIGUREN), g ("m" oder "w"), alter ("kind", "normal", "alt"), beruf (eins von: ${Object.keys(BERUFE).join(', ')}, oder leer).
Antworte exakt so: {"titel":"...","figuren":[{"wort":"...","war":"...","g":"m","alter":"kind","beruf":""}],"zeilen":[{"nr":1,"text":"..."}]${spec.endText && sprache !== spec.sprache ? `,"endtext":"Übersetzung von: ${spec.endText}"` : ''}}`;

export async function schreibeNachPlan(einstellungen, spec, sprache, melde) {
  const v = await verstehe(spec), namen = v.personen.filter(p => p.genannt && p.id === p.name).map(p => p.name), system = { role: 'system', content: sprache === 'en' ? 'You turn a user\'s description into the text of a short animated video. The instructions are in German, every line for viewers is in simple, spoken American English. You answer only with JSON.' : 'Du machst aus der Beschreibung eines Nutzers den Text für ein kurzes Zeichentrick-Video. Einfaches, fehlerfreies Deutsch. Du antwortest nur mit JSON.' };
  const n = Math.max(spec.zeilen.length, Math.min(30, Math.round((spec.dauer || Math.max(20, spec.zeilen.length * 3.6)) / 2.7))), selbst = grund => { melde(`${grund} Der Bot nimmt deine eigenen Sätze.`); return { ...baueSkript(spec, v), ohneKI: true }; };
  let a = null, zeilen = [], offen = ['alles'];
  for (let runde = 0; runde < 3 && offen.length; runde++) try {
    melde(runde ? `Dem Text fehlt noch etwas aus deiner Beschreibung (${offen[0]}). Die KI bessert nach …` : 'Die KI schreibt deine Beschreibung aus …');
    const r = await frageKI(einstellungen, [system, { role: 'user', content: prompt(spec, v, sprache, n) + (runde && zeilen.length ? `\n\nDEIN LETZTER VERSUCH:\n${zeilen.map(z => `${z.nr}: ${z.text}`).join('\n')}\nDAS STIMMT NOCH NICHT:\n- ${offen.join('\n- ')}` : '') }], { temperatur: runde ? 0.4 : 0.8, start: runde }), neu = zeilenAus(r.daten), m = treue(neu, spec, namen);
    if (neu.length && (!a || m.length < offen.length)) { a = r; zeilen = neu; offen = m; }
  } catch (e) { if (!a && runde > 0) return selbst(`Die KI antwortet nicht (${e.message}).`); }
  if (!a || offen.length) return selbst(a ? `Die KI hält sich nicht an deine Beschreibung (${offen[0]}).` : 'Die KI antwortet nicht.');
  const vorgabe = {}; for (const f of (Array.isArray(a.daten.figuren) ? a.daten.figuren : []).slice(0, 6)) { const wort = kurz(f?.wort, 24), p = v.personen.find(q => q.genannt && [q.name, q.id].some(x => x.toLowerCase() === kurz(f?.war, 40).replace(/\s*\(.*/, '').toLowerCase())); if (!wort) continue; const { teil, ...fest } = p?.festeAngaben || {}; void teil; vorgabe[wort] = { geschlecht: /^w/i.test(f.g) ? 'w' : 'm', alter: { kind: 'kind', alt: 'alt' }[f.alter] || '', ...(BERUFE[f.beruf] ? { beruf: f.beruf } : {}), ...fest }; }
  const ende = spec.endText && (kurz(a.daten.endtext, 90) || spec.endText), texte = [...zeilen.map(z => z.text), ...(ende ? [/[.!?…]$/.test(ende) ? ende : `${ende}.`] : [])]; let szenen = szenenAus(texte, sprache);
  try { melde('Die KI führt Regie: Orte, Gesichter und Kamera …'); const extra = (await frageKI(einstellungen, [system, { role: 'user', content: regiePrompt(texte, Object.keys(vorgabe)) }], { temperatur: 0.4, start: 1, halb: true })).daten || {}, regie = pruefeRegie(extra, texte); szenen = szenen.map((s, i) => (regie[i] ? { ...s, regie: regie[i] } : s)); } catch (e) { melde(`KI-Regie übersprungen, der Bot führt selbst Regie: ${e.message}`); }
  if (spec.zeit) szenen = szenen.map(s => ({ ...s, regie: { ...s.regie, zeit: spec.zeit } }));
  return { thema: spec.titel || v.titel, art: 'film', sprache, stil: 'film-flach', szenen, vorgabe, geprueft: true, erfunden: true, ausBeschreibung: true, beschreibung: kurz(a.daten.titel, 60), hashtags: [], quellen: [], anbieter: a.anbieter, modell: a.modell };
}
// Der Eingang für skript.js: mit KI ausschreiben oder seine eigenen Sätze verfilmen
export async function filmNachBeschreibung(einstellungen, spec, mitKI, sprache, melde) {
  if (mitKI) return schreibeNachPlan(einstellungen, spec, spec.videoSprache || sprache, melde); melde('Der Bot verfilmt deine Beschreibung …'); return baueSkript(spec, await verstehe(spec));
}
