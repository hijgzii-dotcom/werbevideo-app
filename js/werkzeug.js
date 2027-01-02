// Werkzeuge für das Gespräch: genau rechnen, Datum und Uhr, Wikipedia, Internetsuche und Webseiten lesen.
import { ladeEinstellungen } from './speicher.js';

// ---------- Rechnen: Ein Sprachmodell rät Zahlen, das hier rechnet wirklich
const zahl = t => { t = t.replace(/\s/g, ''); if (/,\d+$/.test(t)) t = t.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(?:\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); return Number(t); };
export const schreibZahl = (n, stellen = 6) => Number(n.toPrecision(12)).toLocaleString('de-DE', { maximumFractionDigits: stellen });
const WORTZAHL = { null: 0, eins: 1, ein: 1, eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, zwanzig: 20, dreißig: 30, vierzig: 40, fünfzig: 50, hundert: 100, tausend: 1000 };
export function rechne(frage) {
  let t = String(frage).toLowerCase().trim(); const euro = /€|euro/.test(t); if (!/\d|wurzel/.test(t) && !/\b(?:mal|plus|minus|geteilt)\b/.test(t)) return null;
  if (/^\s*\d+\s*[-:/.]\s*\d+\s*$/.test(t) && !/\s[-/]\s/.test(t) || /(?<![\d.,])0\d{2,}/.test(t)) return null; // Uhrzeit, Spielstand, Telefonnummer
  t = t.replace(/^(?:(?:bitte|und|ok|okay|hey|also)[, ]+)*(?:was (?:ist|sind|ergibt|macht|gibt)|wie ?viel (?:ist|sind|ergibt|macht)|rechne?(?: mir)?(?: bitte)?(?: aus)?|berechne|ergebnis von)\s+/, '').replace(/[?=!]+\s*$/, '').replace(/\s+aus$/, '').replace(/€|\beuro\b/g, ' ');
  t = t.replace(/\p{L}+/gu, w => (w in WORTZAHL ? String(WORTZAHL[w]) : w)).replace(/\b(?:multipliziert mit|mal)\b|[x×·](?=\s*[\d(])/g, '*').replace(/\b(?:geteilt durch|dividiert durch|durch)\b|[÷:]/g, '/').replace(/\b(?:plus|und)\b/g, '+').replace(/\bminus\b|[–−]/g, '-').replace(/\bhoch\b|\*\*/g, '^').replace(/\b(?:quadrat)?wurzel (?:aus|von)\b|√/g, 'W').replace(/(?:%|\bprozent\b)\s*(?:von|aus)\b/g, 'P').replace(/%|\bprozent\b/g, 'p');
  const l = t.match(/\d[\d.,]*(?:\s\d{3}\b)*|[-+*/^()WPp]|\S/g) || []; if (!l.length || l.some(x => !/^(?:\d[\d.,]*(?:\s\d{3})*|[-+*/^()WPp])$/.test(x)) || !l.some(x => /^[-+*/^WPp]$/.test(x))) return null; let i = 0;
  const wert = () => { const x = l[i++]; if (x === undefined) throw 0; if (x === '(') { const r = summe(); if (l[i++] !== ')') throw 0; return r; } if (x === '-') return -wert(); if (x === 'W') return Math.sqrt(hoch()); if (!/^\d/.test(x)) throw 0; return zahl(x.replace(/[.,]$/, '')); };
  const hoch = () => { const a = wert(); if (l[i] === '^') { i++; return a ** hoch(); } return a; }, punkt = () => { let a = hoch(); for (;;) { if (l[i] === '*') { i++; a *= hoch(); } else if (l[i] === '/') { i++; a /= hoch(); } else if (l[i] === 'P') { i++; a = a / 100 * hoch(); } else return a; } };
  const summe = () => { let a = punkt(); while (l[i] === '+' || l[i] === '-') { const v = l[i++] === '+' ? 1 : -1, b = punkt(); if (l[i] === 'p') { i++; a *= 1 + v * b / 100; } else a += v * b; } return a; };
  try { const r = summe(); if (i !== l.length) return null; if (!Number.isFinite(r)) return { text: 'Das lässt sich nicht ausrechnen, durch null kann man nicht teilen.' }; const genau = euro ? r.toLocaleString('de-DE', { minimumFractionDigits: r % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €' : schreibZahl(r); return { text: `${genau}${!euro && Math.abs(r - Number(r.toFixed(6))) > 1e-9 ? ' (gerundet)' : ''}`, wert: r }; } catch { return null; }
}

// ---------- Datum und Uhr
const MONATE = ['januar', 'februar', 'märz', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'dezember'], FESTE = { weihnachten: [24, 11], heiligabend: [24, 11], silvester: [31, 11], neujahr: [1, 0], nikolaus: [6, 11], halloween: [31, 9], valentinstag: [14, 1] };
const lang = d => d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
function tagAus(t, jetzt) {
  const heute = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate()); let m, tag, mon, jahr; const fest = Object.keys(FESTE).find(f => t.includes(f));
  if ((m = /(\d{1,2})\.\s*(?:(\d{1,2})\.|(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember))\s*(\d{4})?/.exec(t))) { tag = +m[1]; mon = m[2] ? m[2] - 1 : MONATE.indexOf(m[3]); jahr = m[4] && +m[4]; } else if (fest) [tag, mon] = FESTE[fest]; else return null;
  const d = new Date(jahr || heute.getFullYear(), mon, tag); if (d.getMonth() !== mon) return null; if (!jahr && d < heute) d.setFullYear(d.getFullYear() + 1); return { d, tage: Math.round((d - heute) / 864e5) };
}
export function zeitfrage(frage, jetzt = new Date()) {
  const t = frage.toLowerCase(); if (t.length > 90) return null;
  if (/^(?:wie sp[äa]t (?:ist es|haben wir)|wie viel uhr|wieviel uhr|welche uhrzeit)/.test(t)) return { text: `Es ist ${jetzt.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr.` };
  if (/^(?:welche[rns]? (?:tag|datum|wochentag)|was für ein (?:tag|datum)|der wievielte)\b.*\b(?:heute|haben wir)\b|^(?:der )?wievielte\w* ist heute/.test(t)) return { text: `Heute ist ${lang(jetzt)}.` };
  if (/\bwie ?viele? tage\b|\bwie lange\b.*\bbis\b|\bwann ist\b/.test(t)) { const x = tagAus(t, jetzt); if (x) return { text: x.tage ? `${/wann ist/.test(t) ? '' : `Bis ${lang(x.d)} sind es noch `}${/wann ist/.test(t) ? `Am ${lang(x.d)}, in ${x.tage} ${x.tage === 1 ? 'Tag' : 'Tagen'}` : `${x.tage} ${x.tage === 1 ? 'Tag' : 'Tage'}`}.` : 'Das ist heute.' }; }
  if (/\b(?:welcher (?:wochen)?tag|was für ein (?:wochen)?tag)\b/.test(t)) { const x = tagAus(t, jetzt); if (x) return { text: `Der ${x.d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })} ist ein ${x.d.toLocaleDateString('de-DE', { weekday: 'long' })}.` }; }
  return null;
}

// ---------- Internet
const ADRESSE = /\bhttps?:\/\/[^\s<>"„“]+|\b(?:www\.)?[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:de|com|org|net|io|at|ch|eu|info|tv|app|dev|co)(?:\/[^\s<>"„“]*)?\b/i;
export function adresseAus(t) { const m = ADRESSE.exec(t); if (!m || /@$/.test(t.slice(0, m.index))) return ''; const u = m[0].replace(/[).,;!?]+$/, ''); try { const x = new URL(/^https?:/i.test(u) ? u : `https://${u}`); return /^(?:localhost|\d+\.|192\.|10\.)/.test(x.hostname) ? '' : x.href; } catch { return ''; } }
// Eine Webseite als Text. Geht ohne Schlüssel über einen Lesedienst, darum nie für Seiten mit persönlichen Adressen benutzen.
export async function leseWebseite(url, signal) { const { leseSeite } = await import('./suche.js'), s = await leseSeite(url, 9000); if (signal?.aborted) throw new Error('Abgebrochen.'); const text = typeof s === 'string' ? s : s?.text || s?.inhalt || ''; if (!text || text.length < 40) throw new Error('Auf der Seite finde ich keinen lesbaren Text.'); return text; }
async function wikipedia(wort, signal) {
  const api = `https://de.wikipedia.org/w/api.php?origin=*&format=json&action=query&generator=search&gsrlimit=3&gsrsearch=${encodeURIComponent(wort)}&prop=extracts|info&inprop=url&explaintext=1&exlimit=3&exintro=1`, r = await fetch(api, { signal }); if (!r.ok) throw new Error('Wikipedia antwortet nicht.');
  return Object.values((await r.json()).query?.pages || {}).sort((a, b) => a.index - b.index).filter(s => s.extract?.length > 60).map(s => ({ titel: s.title, url: s.fullurl, text: s.extract.slice(0, 1400), von: 'Wikipedia' }));
}
// Mit Firecrawl- oder Jina-Schlüssel sucht er im ganzen Internet, ohne Schlüssel in Wikipedia
export async function sucheWeb(wort, signal) {
  const e = ladeEinstellungen(); let l = []; if (e.schluessel.firecrawl || e.schluessel.jina) try { const { suche } = await import('./suche.js'), r = await suche(e, wort, { mitInhalt: true, max: 4, land: e.land || 'DE' }); l = (r?.treffer || r || []).map(x => ({ titel: x.titel || x.title || x.url, url: x.url, text: String(x.inhalt || x.text || x.markdown || x.beschreibung || x.description || '').slice(0, 1600), von: 'Internet' })).filter(x => x.url); } catch (x) { console.warn('Suche', x); }
  if (signal?.aborted) throw new Error('Abgebrochen.'); return l.length ? l : wikipedia(wort, signal);
}
