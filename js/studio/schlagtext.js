// Der Text zur Schlag-Vorlage. Für Nip-Nap ein eigener Ablauf, für andere Produkte einer aus dem, was der Nutzer gesagt hat.
// Eine Zeile: [Form, Grund, halbe Schläge, Text, Daten, kurz]. kurz = 1: auch in der kurzen Fassung dabei, mit eigenem Satz, wo der lange ohne seinen Vorgänger falsch klingt.
import { TAKT } from './schlag.js';
const D = 'dunkel', X = 'hell', F = 'farbe', G = 'grau';

const NAP = {
  en: { claim: 'your social media agent', schluss: 'Just sign in.', l: [
    ['start', D, 4, '', {}, 1], ['wort', D, 2, 'WHO', { ein: 'schlag' }, 1], ['wort', F, 2, '/MADE/', { ein: 'breit' }, 1], ['wort', X, 3, 'THIS?', { ein: 'schlag' }, 1], ['wort', X, 4, 'WHO\n/MADE/\nTHIS?', { ein: 'hoch', ab: 'hochweg' }],
    ['wort', F, 4, 'WELL,', { rufe: ['ha', 'ha'], ein: 'fall' }], ['wort', D, 5, 'NOBODY.', { ein: 'breit', ab: 'zoom' }, 1],
    ['wort', D, 5, 'I DID\n*NOT* EVEN\nOPEN', { ein: 'hoch', ab: 'hart' }], ['fenster', D, 8, 'AN EDITOR\nFOR *THIS VIDEO.*', { art: 'zeit', titel: 'Editor', kreuz: 1 }],
    ['fragen', X, 9, 'AND BEFORE\nYOU\n*ASK*', {}], ['wort', F, 3, 'NO.', { ein: 'schlag', ab: 'zoom' }],
    ['wort', D, 3, 'THIS\n*ISN’T*', { ein: 'zug', ab: 'hart' }], ['kette', D, 10, 'ANOTHER\n*EDITOR*', { knoten: [{ k: 'you', n: 'Record' }, { k: 'you', n: 'Edit' }, { k: 'you', n: 'Upload' }], stempel: 'NOPE.' }],
    ['wort', D, 2, 'THIS', { ein: 'breit' }, 1], ['wort', F, 2, 'IS', { ein: 'schlag' }, 1], ['marke', D, 10, 'NIP-NAP', {}, 1],
    ['wort', X, 4, 'ALL\nYOU DO\nIS', { ein: 'hoch' }], ['fenster', D, 9, '*SIGN IN.*', { art: 'anmelden' }, 'JUST\n*SIGN IN.*'], ['pille', D, 4, 'NIP-NAP', { ab: 'zoom' }], ['wort', F, 4, 'DOES\n/THE REST/', { ein: 'schlag' }],
    ['fenster', D, 9, 'IT FINDS\nTHE *TOPIC*', { art: 'themen', titel: 'Topics today', zeilen: ['Why cats purr', 'Why ice is slippery', 'Why we yawn', 'Why the sky is blue'], wahl: 2 }, 1],
    ['feld', D, 10, 'IT WRITES\nTHE *SCRIPT*', { tippt: 'You see someone *yawn.* Now you have to yawn too. But *why?*' }],
    ['wort', F, 3, 'IT DRAWS', { ein: 'breit' }], ['formen', D, 6, 'EVERY\nSINGLE\nSCENE', {}], ['wuerfel', X, 6, 'EVEN\nIN 3D', {}], ['fahrt', D, 10, 'IT CUTS\nIT CHECKS\nIT MIXES', {}],
    ['wort', D, 4, 'AND\nTHEN', { ein: 'fall' }], ['strecken', X, 8, 'IT POSTS', {}, 1], ['sucher', D, 6, 'ON ITS\nOWN', {}, 1], ['fenster', D, 9, 'YOU *SLEEP*', { art: 'post', titel: 'Posting …', fertig: 'Posted.', zeilen: ['TikTok', 'Reels', 'Shorts'] }],
    ['warten', D, 8, 'and you\njust sit there\nand—', {}], ['knall', X, 13, 'HOW\nIS THIS\nEVEN\nREAL?!', { blitz: 1 }],
    ['still', G, 10, 'REMEMBER\n~doing all this~', { kursiv: 'the old way?' }], ['stapel', G, 5, 'IDEAS.', { zeilen: ['Idea 1', 'Idea 2', 'Too boring', 'Already done', 'Idea 3', 'No idea'] }], ['raster', X, 5, 'EDITING.', {}], ['kurve', G, 5, 'NO\nVIEWS.', {}], ['turm', G, 6, '', { zeilen: ['Ideas.', 'Editing.', 'Posting.'] }], ['wort', X, 5, 'EVERY\nSINGLE\nDAY...', { ein: 'hoch' }], ['laden', G, 6, '_WAITING._', { was: 'Exporting' }],
    ['schraeg', D, 4, 'OR THIS?', {}], ['marke', D, 4, 'NIP-NAP', { claim: '' }], ['dreier', D, 10, 'TOPIC\nVIDEO\nPOSTED', {}, 1],
    ['spieler', D, 8, '~AND THIS~\nVIDEO', {}], ['weg', D, 14, 'FROM THE\nFIRST *IDEA*\nTO THE\n*FINAL POST*', {}], ['wort', F, 6, '~MADE BY~\nTHE APP\nITSELF.', { ein: 'schlag' }], ['dehnen', F, 7, 'AND IT’S\nFREE', {}, 1], ['marke', D, 13, 'NIP-NAP', { schluss: 1 }, 1]] },
  de: { claim: 'dein Social-Media-Agent', schluss: 'Nur anmelden.', l: [
    ['start', D, 4, '', {}, 1], ['wort', D, 2, 'WER', { ein: 'schlag' }, 1], ['wort', F, 2, '/HAT/', { ein: 'breit' }, 1], ['wort', X, 3, 'DAS\nGEMACHT?', { ein: 'schlag' }, 1], ['wort', X, 4, 'WER\n/HAT DAS/\nGEMACHT?', { ein: 'hoch', ab: 'hochweg' }],
    ['wort', F, 4, 'TJA,', { rufe: ['ha', 'ha'], ein: 'fall' }], ['wort', D, 5, 'NIEMAND.', { ein: 'breit', ab: 'zoom' }, 1],
    ['wort', D, 5, 'ICH HABE\n*NICHT*\nMAL', { ein: 'hoch', ab: 'hart' }], ['fenster', D, 8, 'EIN PROGRAMM\n*GEÖFFNET.*', { art: 'zeit', titel: 'Schnittprogramm', kreuz: 1 }],
    ['fragen', X, 9, 'UND BEVOR\nDU\n*FRAGST*', {}], ['wort', F, 3, 'NEIN.', { ein: 'schlag', ab: 'zoom' }],
    ['wort', D, 3, 'DAS IST\n*KEIN*', { ein: 'zug', ab: 'hart' }], ['kette', D, 10, 'SCHNITT-\n*PROGRAMM*', { knoten: [{ k: 'du', n: 'Filmen' }, { k: 'du', n: 'Schneiden' }, { k: 'du', n: 'Posten' }], stempel: 'NÖ.' }],
    ['wort', D, 2, 'DAS', { ein: 'breit' }, 1], ['wort', F, 2, 'IST', { ein: 'schlag' }, 1], ['marke', D, 10, 'NIP-NAP', {}, 1],
    ['wort', X, 4, 'DU\nMUSST\nNUR', { ein: 'hoch' }], ['fenster', D, 9, 'DICH\n*ANMELDEN.*', { art: 'anmelden', titel: 'Willkommen', konto: 'du@mail.de', knopf: 'Anmelden' }, 'NUR\n*ANMELDEN.*'], ['pille', D, 4, 'NIP-NAP', { ab: 'zoom' }], ['wort', F, 4, 'MACHT\n/DEN REST/', { ein: 'schlag' }],
    ['fenster', D, 9, 'SUCHT SICH\nDAS *THEMA*', { art: 'themen', titel: 'Themen heute', zeilen: ['Warum Katzen schnurren', 'Warum Eis rutscht', 'Warum wir gähnen', 'Warum es blitzt'], wahl: 2 }, 'ER FINDET\nDAS *THEMA*'],
    ['feld', D, 10, 'SCHREIBT\nDEN *TEXT*', { tippt: 'Jemand *gähnt.* Jetzt musst du auch gähnen. Aber *warum?*' }],
    ['wort', F, 3, 'ZEICHNET', { ein: 'breit' }], ['formen', D, 6, 'JEDE\nEINZELNE\nSZENE', {}], ['wuerfel', X, 6, 'SOGAR\nIN 3D', {}], ['fahrt', D, 10, 'SCHNEIDET\nPRÜFT\nMISCHT', {}],
    ['wort', D, 4, 'UND\nDANN', { ein: 'fall' }], ['strecken', X, 8, 'POSTET ER', {}, 'ER POSTET'], ['sucher', D, 6, 'GANZ\nALLEIN', {}, 1], ['fenster', D, 9, 'DU *SCHLÄFST*', { art: 'post', titel: 'Postet …', fertig: 'Online.', zeilen: ['TikTok', 'Reels', 'Shorts'] }],
    ['warten', D, 8, 'und du\nsitzt nur da\nund—', {}], ['knall', X, 13, 'WIE\nGEHT DAS\nDENN\nBITTE?!', { blitz: 1 }],
    ['still', G, 10, 'WEISST DU\nNOCH\n~wie das war~', { kursiv: 'alles selbst?' }], ['stapel', G, 5, 'IDEEN.', { zeilen: ['Idee 1', 'Idee 2', 'Zu langweilig', 'Gibt es schon', 'Idee 3', 'Keine Idee'] }], ['raster', X, 5, 'SCHNEIDEN.', {}], ['kurve', G, 5, 'KEINE\nAUFRUFE.', {}], ['turm', G, 6, '', { zeilen: ['Ideen.', 'Schneiden.', 'Posten.'] }], ['wort', X, 5, 'JEDEN\nEINZELNEN\nTAG...', { ein: 'hoch' }], ['laden', G, 6, '_WARTEN._', { was: 'Export läuft' }],
    ['schraeg', D, 4, 'ODER SO?', {}], ['marke', D, 4, 'NIP-NAP', { claim: '' }], ['dreier', D, 10, 'THEMA\nVIDEO\nGEPOSTET', {}, 1],
    ['spieler', D, 8, '~UND DIESES~\nVIDEO', {}], ['weg', D, 14, 'VON DER\nERSTEN *IDEE*\nBIS ZUM\n*FERTIGEN POST*', {}], ['wort', F, 6, '~GEBAUT VON~\nDER APP\nSELBST.', { ein: 'schlag' }], ['dehnen', F, 7, 'UND ALLES\nGRATIS', {}, 1], ['marke', D, 13, 'NIP-NAP', { schluss: 1 }, 1]] },
};
const bau = (l, claim, schluss) => l.map(([form, welt, hs, text, d, kurz]) => { const { ein, ab, blitz, schluss: ende, ...daten } = d; if (form === 'marke' && daten.claim === undefined) daten.claim = ende ? schluss : claim; return { form, welt, dauer: +(hs * TAKT).toFixed(4), text, daten, ...(ein && { ein }), ...(ab && { ab }), ...(blitz && { blitz }), ...(kurz && { kurz }) }; });

const VERB = { en: /^\p{L}+s\s/u, de: /^\p{L}+t\s/u }, NENNFORM = /\s\p{Ll}+(?:en|ern|eln)$/u, grossWort = /^\p{Lu}\p{Ll}+(?:en|er|e|s|n)?\s/u;
const alsSatz = (k, b, de) => { if (!b.app || b.allgemein) return k; if (de && NENNFORM.test(k)) return `Es kann ${grossWort.test(k) ? k : k.charAt(0).toLowerCase() + k.slice(1)}`; return VERB[de ? 'de' : 'en'].test(k) ? `${de ? 'Es' : 'It'} ${k.charAt(0).toLowerCase()}${k.slice(1)}` : k; };
// Ein Pluspunkt in höchstens drei Zeilen: das letzte wichtige Wort in Farbe
function inZeilen(text) {
  const w = text.replace(/[.,!?]+$/, '').split(/\s+/).slice(0, 7); if (w.length === 1) return `*${w[0]}*`; const z = []; let l = []; for (const x of w) { if (l.length && [...l, x].join(' ').length > 11 && z.length < 2) { z.push(l); l = []; } l.push(x); } z.push(l); z.at(-1)[z.at(-1).length - 1] += '*'; z.at(-1)[z.at(-1).length - 1] = `*${z.at(-1).at(-1)}`; return z.map(x => x.join(' ')).join('\n');
}
// b = Steckbrief aus werbung.js. kurz: 25 bis 30 Sekunden statt einer Minute
export function schreibeSchlag(b, sprache = 'en', kurz = false) {
  const de = sprache === 'de', L = de ? 'de' : 'en'; if (b.eigen) { const n = NAP[L], l = bau(n.l, n.claim, n.schluss); return kurz ? l.filter(s => s.kurz).map(s => (typeof s.kurz === 'string' ? { ...s, text: s.kurz } : s)) : l; }
  const name = b.name || (de ? 'DEIN PRODUKT' : 'YOUR PRODUCT'), P = b.punkte.slice(0, kurz ? 3 : 6), ort = !b.app, FORM = [['wort', F, 6, 'schlag'], ['formen', D, 7], ['strecken', X, 7], ['wuerfel', X, 6], ['sucher', D, 6], ['wort', D, 6, 'fall']];
  const l = [['start', D, 4, '', {}], ['wort', D, 2, de ? 'HALT' : 'WAIT', { ein: 'schlag' }], ['wort', F, 3, de ? '/KURZ/' : '/A SEC/', { ein: 'breit' }], ['wort', X, 5, de ? 'KENNST\nDU DAS\n*SCHON?*' : 'DO YOU\nKNOW\n*THIS?*', { ein: 'hoch', ab: 'hochweg' }], ['wort', D, 2, de ? 'DAS' : 'THIS', { ein: 'breit' }], ['wort', F, 2, de ? 'IST' : 'IS', { ein: 'schlag' }], ['marke', D, 9, name.toLocaleUpperCase(), { claim: b.unter || '' }]];
  if (P.length > 1 && !b.allgemein) l.push(['wort', X, 4, de ? `${P.length}\n*GRÜNDE*` : `${P.length}\n*REASONS*`, { ein: 'schlag' }]);
  P.forEach((p, i) => { const [form, welt, hs, ein] = FORM[i % FORM.length], t = inZeilen(alsSatz(p.kurz, b, de)); if (form === 'strecken' && t.includes('\n')) { l.push(['wort', welt, hs + Math.max(0, t.split(/\s+/).length - 3), t, { ein: 'hoch' }]); return; } l.push([form, welt, hs + Math.max(0, t.split(/\s+/).length - 3), form === 'wort' || form === 'sucher' ? t : t.replace(/\*/g, ''), ein ? { ein } : {}]); });
  const dinge = P.map(p => p.kurz.replace(/[.,!?]+$/, '')).filter(x => x.length < 16).slice(0, 3); if (dinge.length === 3 && !kurz) l.push(['dreier', D, 10, dinge.join('\n'), {}]);
  if (!kurz) l.push(['warten', D, 7, de ? 'und du\nwartest noch\nweil—' : 'and you are\nstill waiting\nbecause—', {}]); l.push(['knall', X, 11, de ? 'WORAUF\nWARTEST\nDU NOCH?!' : 'WHAT\nARE YOU\nWAITING\nFOR?!', { blitz: 1 }]);
  if (b.gratis) l.push(['dehnen', F, 7, de ? 'UND ALLES\nGRATIS' : 'AND IT’S\nFREE', {}]); l.push(['marke', D, 12, name.toLocaleUpperCase(), { schluss: 1 }]); return bau(l, '', b.claim?.[L] || (ort ? (de ? 'Komm vorbei.' : 'Come and see.') : (de ? 'Probier es aus.' : 'Try it.')));
}
// Verspricht der Film etwas, das die App heute noch nicht kann? Dann sagt der Bot es, und auf Wunsch nimmt er es heraus
const POST = /(?<!\p{L})(?:posts?|posted|posting|postet|gepostet)(?!\p{L})/iu, SCHLAF = /\b(?:sleep|schläfst)/i, ANMELDEN = /\bsign in\b|\banmelden\b/i;
export const versprichtPosten = szenen => szenen.some(s => POST.test(s.text) || s.daten?.art === 'post');
export const versprichtAnmelden = szenen => szenen.some(s => ANMELDEN.test(s.text) || s.daten?.art === 'anmelden');
export function nurWahres(szenen, de) {
  const weg = s => s.daten?.art === 'post' || SCHLAF.test(s.text) || s.form === 'sucher' || s.form === 'wort' && /^(?:AND\nTHEN|UND\nDANN)$/.test(s.text);
  return szenen.filter(s => !weg(s)).map(s => {
    if (s.daten?.art === 'anmelden') return { ...s, form: 'feld', text: de ? 'EINEN SATZ\n*SCHREIBEN.*' : 'WRITE ONE\n*SENTENCE.*', daten: { tippt: de ? 'Mach ein Video übers *Weltall.*' : 'Make a video about *space.*' } };
    if (s.form === 'marke' && ANMELDEN.test(s.daten.claim || '')) return { ...s, daten: { ...s.daten, claim: de ? 'Schreib einen Satz.' : 'Just write one line.' } };
    if (s.form === 'marke' && s.daten.claim) return { ...s, daten: { ...s.daten, claim: de ? 'dein Video-Bot' : 'your video bot' } };
    const neu = { strecken: de ? 'FERTIG' : 'IT’S DONE', dreier: de ? 'THEMA\nTEXT\nVIDEO' : 'TOPIC\nSCRIPT\nVIDEO', weg: de ? 'VON DER\nERSTEN *IDEE*\nBIS ZUM\n*LETZTEN BILD*' : 'FROM THE\nFIRST *IDEA*\nTO THE\n*FINAL FRAME*' }[s.form]; return neu ? { ...s, text: neu } : s; });
}
// Der Nutzer gibt den Text selbst vor: Satz für Satz auf die Formen verteilt, der Name bekommt den großen Auftritt
export function eigenerSchlag(text, b, sprache) {
  const saetze = text.split(/\n+|(?<=[.!?…])\s+/).map(x => x.trim()).filter(Boolean).slice(0, 30), FORM = [['wort', X, 'hoch'], ['wort', F, 'schlag'], ['formen', D], ['wort', D, 'fall'], ['strecken', X], ['wuerfel', X], ['wort', F, 'breit'], ['sucher', D]]; if (!saetze.length) return null; let nr = 0; const l = [['start', D, 4, '', {}]], name = (b.name || '').toLowerCase();
  for (const x of saetze) for (const teil of x.split(/\s+/).length > 7 ? x.split(/(?<=[,:;])\s+|(?<=^(?:\S+\s+){5}\S+)\s+/) : [x]) { const w = teil.split(/\s+/); if (name && w.length < 4 && teil.toLowerCase().includes(name)) { l.push(['marke', D, 9, b.name.toLocaleUpperCase(), { claim: '' }]); continue; } const [form, welt, ein] = FORM[nr++ % FORM.length], z = inZeilen(teil); l.push([/\?$/.test(teil) && w.length > 2 ? 'knall' : form, welt, 3 + w.length, ['wort', 'sucher'].includes(form) ? z : z.replace(/\*/g, ''), ein ? { ein } : {}]); }
  if (b.name) l.push(['marke', D, 12, b.name.toLocaleUpperCase(), { schluss: 1 }]); return bau(l, '', b.claim?.[sprache] || '');
}
