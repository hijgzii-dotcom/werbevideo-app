// Das Gespräch über ein bestimmtes Video: Beschreibung verstehen, Änderungen einarbeiten, Figuren wiedererkennen, frühere Videos wieder hervorholen.
import * as G from './gedaechtnis.js';
import { liesBeschreibung, verstehe, aendere } from './beschreibung.js';
import { STIL_NAMEN } from './stilwahl.js';
import { ladeEinstellungen, googleZugang } from './speicher.js';
import { videoSprache } from './laender.js';
import { istWeltkrieg } from './film/wahre.js';
import { aussehen } from './film/kleidung.js';
import { aussehenWort, ortWort, tierWort, ZEIT_WORT } from './film/namen.js';
import { ladeGehirn } from './film/gehirn.js';
import { NAME, ROLLEN } from './film/wortschatz.js';

const kurzLook = s => (STIL_NAMEN[s] || s).replace(/ \(.*/, ''), LOS = G.de(/^(?:(?:ja|ok(?:ay)?|gut|super|passt|genau|perfekt|cool)[\s,!.]*)*(?:(?:mach|bau|dreh|start\w*|leg)\s*(?:(?:es|das video|das|jetzt|los|so|bitte|mal|noch\s?mal|noch einmal|genau)\s*)*|(?:passt|bleibt|lass (?:es|das)) so(?: lassen)?|so lassen|los(?: geht'?s)?|so machen|mach es so)?[\s!.]*$/i);
const ANREDE = G.de(/\b(du|dir|dich|dein\w*)\b/i), REDE = G.de(/^\s*(?:ich|mir|mich|mein\w*|merk\w*|vergiss|nimm|wähl\w*|ab jetzt|ab heute|immer|nie|keine?|danke|hallo|hi|hey|gib|zeig mir|such\w*|find\w*|das (?:ist|war|gefällt|finde|sieht|klingt)|es (?:ist|war|gefällt)|warum|wieso|was|wer|wie|wann|welche\w*|kannst|kann|gibt es|hast|bist|hilf|sag|erklär\w*|erzähl\w* mir (?:etwas|was))\b/i);
const hatKI = () => { const e = ladeEinstellungen().schluessel; return !!(e.groq || e.openrouter || e.mistral || googleZugang()); };
export const kannAusschmuecken = hatKI;

// Bekannte Figuren einsetzen: Luna trägt, was sie beim letzten Mal trug
function mitFiguren(spec) { const da = []; spec.figuren ||= {}; const text = spec.zeilen.map(z => z.text).join(' '); for (const f of G.alleFiguren()) if (!spec.figuren[f.name] && new RegExp(`(?<!\\p{L})${f.name}(?!\\p{L})`, 'u').test(text)) { spec.figuren[f.name] = { ...f.figur }; da.push(f.name); } return da; }
// „Merk dir: Luna ist ein Mädchen mit roten Haaren und einem grünen Kleid“
async function figurSatz(t) {
  const m = G.de(/^(?:(?:[Bb]itte\s+)?(?:[Mm]erk\w*\s+(?:dir|es)|[Dd]enk dran)[\s:,]*(?:dass\s+)?)?(\p{Lu}[\p{L}-]{1,18})\s+(?:ist|hat|trägt|sieht so aus|is|has|wears)[\s:]*(.{4,200})$/u).exec(t.replace(/[.!]+$/, '')); if (!m || /^(?:Das|Es|Die|Der|Er|Sie|Ein|Eine|Ich|Mein|Meine|Dein|Heute|Hier|Alles|Was|Wer|Wie|Wir|Mir)$/.test(m[1])) return null;
  await ladeGehirn(); const rest = m[2], nurMerken = /^(?:bitte\s+)?(?:merk|denk)/i.test(t); if (!nurMerken && !NAME.has(m[1])) return null; const rolle = ROLLEN.find(r => r.re.test(rest)), satz = `${m[1]} trägt ${rest.replace(/^.*?\bmit\s+/i, '')}`, f = { ...aussehen([`${m[1]} mit ${rest.replace(/^.*?\bmit\s+/i, '')}`], new RegExp(m[1])), ...aussehen([satz], new RegExp(m[1])) }; for (const teil of rest.split(/\s+und\s+|,\s*/)) Object.assign(f, aussehen([`Person mit ${teil.replace(/^.*?\bmit\s+/i, '')}`], /Person/));
  if (!Object.keys(f).length && !(nurMerken && rolle)) return null; const g = rolle?.g || NAME.get(m[1]);
  return G.merkeFigur(m[1], { ...f, ...(rolle?.alter && { alter: rolle.alter }), ...(rolle?.beruf && { beruf: rolle.beruf }), ...(g && { geschlecht: g }) }, aussehenWort, rest.match(rolle?.re || /$^/)?.[0] || '');
}
// Alles, was die Karte „So habe ich es verstanden“ braucht
export async function karte(spec) { const v = await verstehe(spec); spec.titel = v.titel; return { spec, v }; }
const liste = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} und ${l.at(-1)}`);
export function inWorten({ spec, v }) {
  const wer = [...v.personen.filter(p => p.genannt).map(p => `${p.name}${p.fest ? ` (${p.fest})` : ''}`), ...v.wesen.map(w => (v.tierNamen[w] ? `${v.tierNamen[w]} (${tierWort(w)})` : tierWort(w)))], orte = v.orte.filter(o => o !== 'leer').map(ortWort).filter(Boolean), zeit = v.zeiten.filter(z => z !== 'tag').map(z => ZEIT_WORT[z]).filter(Boolean), look = v.looks[0];
  return { wer, orte, zeit, look: kurzLook(look.stil), grund: look.grund, dauer: Math.round(v.laenge.dauer), eigene: spec.zeilen.length, dazu: v.laenge.zeilen.filter(z => z.dazu).length };
}
function antwort(k, vorab = '', bekannt = []) {
  const w = inWorten(k), s = []; if (vorab) s.push(vorab); s.push(`Das wird „${k.spec.titel}“, etwa ${w.dauer} Sekunden im Look „${w.look}“ (${w.grund}).`); if (w.wer.length) s.push(`Mit: ${liste(w.wer)}.`); else s.push('Du hast niemanden genannt, den ich zeigen kann. Schreib besser dazu, wer etwas tut.');
  if (bekannt.length) s.push(`${liste(bekannt)} kenne ich schon und zeige ${bekannt.length > 1 ? 'sie' : 'die Figur'} wieder genauso.`); if (w.dazu) s.push(`${w.dazu === 1 ? 'Ein Bild habe' : `${w.dazu} Bilder habe`} ich dazugedacht, ${w.dazu === 1 ? 'es ist' : 'sie sind'} mit + markiert.`); s.push(...k.v.hinweise); return s.join(' ');
}
const sprachHinweis = spec => (!hatKI() && videoSprache(ladeEinstellungen()) !== spec.sprache && !(spec.videoSprache === spec.sprache) ? `Der Text im Video bleibt ${spec.sprache === 'de' ? 'deutsch' : 'englisch'}, denn übersetzen kann ich nur mit KI-Schlüssel.` : '');

// Gibt { text, auftrag: { spec, v }, los? } zurück oder null, dann geht es im Gespräch nicht um ein bestimmtes Video
export async function lesAuftrag(roh) {
  const t = String(roh).trim(), jetzt = G.ladeAuftrag(); if (!t || t.length > 3000) return null;
  if (/\?$/.test(t) && !/^(?:kannst|könntest)/i.test(t)) return null; // eine Frage ist kein Auftrag
  const f = await figurSatz(t); if (f) { if (jetzt && jetzt.zeilen.some(z => z.text.includes(f.name))) { jetzt.figuren = { ...jetzt.figuren, [f.name]: f.figur }; G.merkeAuftrag(jetzt); } return { text: `Gemerkt. ${f.text}. So sieht ${f.name} ab jetzt in jedem Video aus.`, figur: f, ...(jetzt?.zeilen.some(z => z.text.includes(f.name)) ? { auftrag: await karte(jetzt) } : {}) }; }
  if (jetzt && t.length < 40 && LOS.test(t) && /\p{L}/u.test(t)) return { text: 'Los geht’s.', auftrag: await karte(jetzt), los: true };
  if (jetzt && G.de(/^(?:nein|nee|nö|ne|falsch|stimmt nicht|das stimmt nicht|nicht so|so nicht|das ist falsch)[\s!.]*$/i).test(t)) return { text: 'Was soll ich ändern? Tippe unten eine Zeile an oder schreib es mir, zum Beispiel „lieber bei Nacht“, „statt Hund eine Katze“ oder „am Ende …“.', auftrag: await karte(jetzt) };
  // Ein früheres Video wieder hervorholen
  const frueher = G.de(/\b(?:das|dieses|jenes)\s+(?:video|geschichte|teil)?\s*(?:mit|über|von|wo)\s+(.{3,60}?)(?:\s+(?:nochmal|noch mal|noch einmal|wieder|aber)\b|[,.]|$)/iu).exec(t); if (frueher && G.de(/\b(nochmal|noch mal|noch einmal|wieder|nimm|hol|zeig|weiter)\b/i).test(t)) { const alt = G.sucheAuftrag(frueher[1]); if (alt) { const rest = t.slice(frueher.index + frueher[0].length).replace(/^\s*(?:nochmal|noch mal|noch einmal|wieder|aber|,)+\s*/i, ''), a = rest.length > 3 ? await aendere(alt, rest) : null, spec = a?.spec || { ...alt }; const k = await karte(spec); G.merkeAuftrag(spec); return { text: antwort(k, `Das hatten wir schon einmal, ich habe es wieder hervorgeholt.${a ? ` Geändert: ${liste(a.was)}.` : ''}`), auftrag: k }; } }
  // Änderung am laufenden Auftrag
  if (jetzt && !G.de(/\b(?:immer|ab jetzt|ab heute|künftig|jedes video|nie)\b|^(?:ich (?:mag|heiße|hasse|liebe|bin)|gib mir|such|wähl)/i).test(t) && !/^(?:mach|erstell|bau|schreib|dreh)\w*\s+(?:mir\s+)?(?:bitte\s+)?(?:ein|eine|einen)\s+(?:neue\w*\s+|andere\w*\s+)?(?:\p{L}+\s+){0,3}(?:video|film|clip|geschichte)/iu.test(t)) { const a = await aendere(jetzt, t); if (a?.fehlt) return { text: a.fehlt, auftrag: await karte(jetzt) }; if (a) { mitFiguren(a.spec); const k = await karte(a.spec); G.merkeAuftrag(a.spec); return { text: antwort(k, `Geändert: ${liste(a.was)}.`), auftrag: k }; } }
  // Eine neue Beschreibung
  if (istWeltkrieg(t)) return null; const spec = await liesBeschreibung(t); if (!spec) return null;
  if (!spec.rahmen) { if (REDE.test(t) || ANREDE.test(t.replace(/[„“"].*?[”“"]/g, '')) || G.hoereHeraus(t).length) return null; if (t.split(/\s+/).length < 5) return null; }
  const bekannt = mitFiguren(spec), k = await karte(spec); if (!spec.rahmen && !k.v.personen.some(p => p.genannt) && !k.v.wesen.length) return null;
  G.merkeAuftrag(spec); return { text: [antwort(k, '', bekannt), sprachHinweis(spec)].filter(Boolean).join(' '), auftrag: k };
}
// Vor dem Bauen: Figuren mit Namen und den Auftrag fürs nächste Mal merken
export function merkeGebaut({ spec, v }) { for (const p of v.personen) if (NAME.has(p.id) && p.genannt && p.figur) { const { teil, ...figur } = p.figur; void teil; G.merkeFigur(p.id, { ...figur, geschlecht: figur.frau ? 'w' : 'm' }, aussehenWort, G.ladeFigur(p.id)?.figur.rolle || (figur.alter === 'kind' ? 'Kind' : figur.alter === 'alt' ? 'alt' : '')); } G.merkeFertig(spec); }
