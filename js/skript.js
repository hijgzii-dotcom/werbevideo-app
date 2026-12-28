// Schreibt das Drehbuch für ein Erklärvideo: erst nachlesen, dann schreiben, dann von einer zweiten KI prüfen lassen.
import { landVon, themenLand, videoSprache } from './laender.js';
import { frageKI, vielFrei } from './ki.js';
import { suche } from './suche.js';
import { hole, warte } from './netz.js';
import { besteStellen, stichworte, suchworte } from './stellen.js';
import { dinge, verneint, haltung } from './bildwoerter.js';
import { TATEN2 } from './taten2.js';
import { ESSEN, verstehe, bildAusSatz, poseZu } from './verstehen.js';
import { kommtVor } from './scout.js';
import { saetzeVon } from './sprechtext.js';
import { LEUTE_POSEN as POSEN, ROLLEN_NAMEN } from './leute.js';
import { ZEIGT_TAT } from './taten.js';
import { ORT_NAMEN } from './orte.js';
import { abgeschrieben } from './vorbild.js';
import { bilderGestoert } from './geschmack.js';
import { schreibePower } from './schreiber.js';
import { chefPruefung, redetUeberText } from './chef.js';

export const TYPEN = ['hook', 'bild', 'vergleich', 'ablauf', 'zahl', 'balken', 'menge', 'figur', 'kurve', 'schluss'];
const MIN_SZENEN = 4, MAX_SZENEN = 8, WOERTER_ZIEL = 75;

// Wikipedia ist gratis und ohne Schlüssel lesbar.
async function frageWikipedia(sprache, mehr) {
  const url = `https://${sprache}.wikipedia.org/w/api.php?${new URLSearchParams({ origin: '*', format: 'json', action: 'query', prop: 'extracts|info', inprop: 'url', explaintext: '1', ...mehr })}`;
  let r = await hole(url);
  for (const sekunden of [3, 10]) { if (r.status !== 429) break; await warte(Math.max(sekunden, Math.min(30, parseFloat(r.headers.get('retry-after')) || 0)) * 1000); r = await hole(url); } // „zu viele Anfragen“: kurz warten
  if (!r.ok) throw new Error(`Wikipedia ${r.status}`);
  return Object.values((await r.json()).query?.pages || {});
}
// Erst nur die Einleitungen, dann die zwei passendsten Artikel ganz: Der Grund steht fast nie in der Einleitung.
async function leseWikipedia(thema, sprache) {
  const frage = stichworte(`${thema.thema} ${thema.suchbegriff || ''} ${thema.wiki || ''}`), da = new Map(); let fehler = null;
  for (const begriff of [...new Set([thema.wiki, thema.suchbegriff, suchworte(thema.thema)].map(x => kurz(x, 80)).filter(Boolean))]) {
    try { for (const s of await frageWikipedia(sprache, { generator: 'search', gsrsearch: begriff, gsrlimit: '4', exlimit: 'max', exintro: '1' })) if ((s.extract || '').length > 150 && !da.has(s.title)) da.set(s.title, s); } catch (e) { fehler = e; if (/429/.test(e.message)) break; }
  }
  if (!da.size && fehler) throw fehler;
  const punkte = s => { const t = stichworte(s.title), text = new Set(stichworte(s.extract)); return frage.reduce((n, w) => n + (t.includes(w) ? 2 : 0) + (text.has(w) ? 1 : 0), 0) - 0.3 * (s.index || 1); };
  const beste = [...da.values()].map(s => ({ s, p: punkte(s) })).sort((x, y) => y.p - x.p).filter((x, i) => i === 0 || x.p > 1).slice(0, 2);
  return Promise.all(beste.map(async ({ s }) => {
    let inhalt = s.extract; try { inhalt = (await frageWikipedia(sprache, { pageids: String(s.pageid), exlimit: '1' }))[0]?.extract || inhalt; } catch { /* dann reicht die Einleitung */ }
    return { titel: `Wikipedia: ${s.title}`, url: s.fullurl, inhalt: inhalt.slice(0, 60000) };
  }));
}

const sucheText = async (einstellungen, frage, max) => (await suche(einstellungen, frage, { max, land: themenLand(einstellungen) })).filter(q => (q.inhalt || '').length > 400);
const gelesen = new Map(); // ein zweiter Versuch zum selben Thema kostet keine Suchpunkte mehr
async function sammleQuellen(einstellungen, thema, sprache, melde) {
  const merker = `${sprache}|${thema.thema}`; if (gelesen.has(merker)) return gelesen.get(merker);
  const quellen = [];
  melde('Lese nach, was zum Thema stimmt …');
  try { quellen.push(...await sucheText(einstellungen, `${thema.thema} ${sprache === 'en' ? 'explained' : 'einfach erklärt'}`, 3)); } catch (e) { melde(`Suche übersprungen: ${e.message}`); }
  try { quellen.push(...await leseWikipedia(thema, sprache)); } catch (e) { melde(`Wikipedia übersprungen: ${e.message}`); }
  if (!quellen.length) throw new Error('Zu diesem Thema habe ich keine Quellen gefunden. Nimm bitte ein anderes Thema.');
  gelesen.set(merker, quellen); if (gelesen.size > 3) gelesen.delete(gelesen.keys().next().value);
  return quellen;
}

export const SYSTEM = {
  de: `Du schreibst Drehbücher für kurze deutsche TikTok-Erklärvideos. Du antwortest nur mit JSON.
Du schreibst fehlerfreies, einfaches, gesprochenes Deutsch mit kurzen Sätzen. Du duzt die Zuschauer.
Jede Aussage muss in den Quellen stehen. Erfinde keine Fakten, keine Zahlen und keine Zitate. Lass weg, was unsicher ist.
Keine Gesundheits-, Finanz- oder Rechtstipps, keine echten Personen, keine Marken.`,
  en: `You write scripts for short English TikTok explainer videos. You answer only with JSON.
The instructions are in German, but EVERY text a viewer hears or reads (text, titel, name, von, bis, marke, einheit, neu, beschreibung, hashtags) must be in natural, simple, spoken American English with short sentences. Never use German words in them.
Keep the JSON keys and the fixed values (typ, art, pose, effekt, stimme, form, zeichen) exactly as given. Write numbers the English way (18,000 and 2.5).
Every claim must be in the sources. Do not invent facts, numbers or quotes. Leave out what is uncertain.
No health, financial or legal advice, no real people, no brands.`,
};


function skriptPrompt(thema, quellen, zeichen, sprache) {
  const en = sprache === 'en';
  return `Schreib ein Erklärvideo mit ungefähr 30 Sekunden (insgesamt 65 bis 85 gesprochene Wörter) zum Thema: ${thema.thema}
Idee: ${thema.idee || '-'}
Vorschlag für den ersten Satz: ${thema.hook || '-'}

Aufbau: 6 bis 7 Szenen. Szene 1 macht neugierig, die mittleren erklären Schritt für Schritt, warum es so ist, die letzte fasst in einem Satz zusammen und stellt eine Frage an die Zuschauer.
Pro Szene 1 bis 2 kurze Sätze (höchstens 16 Wörter). Schreib Abkürzungen aus und nutze keine Klammern. Fang nicht mit ${en ? '"Hello" oder "Did you know"' : '"Hallo" oder "Wusstest du"'} an.

Zu jeder Szene gehört eine Grafik, die genau das zeigt, was gesagt wird. "titel" steht groß im Bild: höchstens 4 kurze Wörter, nicht der ganze Satz.
Bilder sind Emojis: genau ein Emoji pro Feld, möglichst Gegenstände statt Gesichter.
Diese Grafiken gibt es:
- hook: {"typ":"hook","text":"...","titel":"...","icon":"🧊"}
- bild (ein großes Bild, dazu bis zu 3 kleine): {"typ":"bild","text":"...","titel":"...","icon":"💧","klein":["❄️","🌡️"]}
- vergleich (zwei Dinge nebeneinander): {"typ":"vergleich","text":"...","titel":"...","links":{"icon":"💧","name":"${en ? 'Water' : 'Wasser'}"},"rechts":{"icon":"🧊","name":"${en ? 'Ice' : 'Eis'}"},"zeichen":"<"}   zeichen: "<", ">", "=", "≠" oder "vs"
- ablauf (2 bis 4 Schritte): {"typ":"ablauf","text":"...","titel":"...","schritte":[{"icon":"❄️","name":"${en ? 'Water freezes' : 'Wasser friert'}"},{"icon":"📈","name":"${en ? 'It expands' : 'Es dehnt sich aus'}"}]}
- zahl (nur mit einer Zahl aus den Quellen): {"typ":"zahl","text":"...","titel":"...","wert":9,"einheit":"%","icon":"📈"}
- balken (2 bis 4 Werte aus den Quellen): {"typ":"balken","text":"...","titel":"...","werte":[{"name":"${en ? 'Water' : 'Wasser'}","wert":1000},{"name":"${en ? 'Ice' : 'Eis'}","wert":917}],"einheit":"kg"}
- menge (Anteil als 10 kleine Bilder): {"typ":"menge","text":"...","titel":"...","icon":"🧊","davon":9,"name":"${en ? 'under water' : 'unter Wasser'}"}
- kurve (Verlauf über die Zeit, ohne Zahlen): {"typ":"kurve","text":"...","titel":"...","icon":"💪","form":"abflachend","von":"Start","bis":"${en ? '1 year' : '1 Jahr'}"}   form: "abflachend", "steigend" oder "fallend"
- figur (gezeichnete Person, die Liegestütze macht, nur bei Themen über Liegestütze oder Muskeltraining): {"typ":"figur","text":"...","titel":"...","icon":"💪","staerke":3,"marke":"${en ? 'Week 1' : 'Woche 1'}"}   staerke 0 bis 10: wie muskulös sie ist
- schluss: {"typ":"schluss","text":"...","titel":"...","icon":"💬"}
Namen in den Grafiken: höchstens 3 Wörter. Benutze mindestens 3 verschiedene Grafiken zwischen hook und schluss.

Antworte exakt so: {"szenen":[ ... ],"beschreibung":"${en ? 'text for the TikTok post, 1 to 2 sentences' : 'Text für den TikTok-Beitrag, 1 bis 2 Sätze'}","hashtags":["${en ? '#facts' : '#wissen'}","#..."]}

QUELLEN:
${besteStellen(quellen, `${thema.thema} ${thema.suchbegriff || ''}`, zeichen, sprache)}`;
}

// ---------- Stil „Power": viele kurze, laute Szenen
const EFFEKTE = ['puls', 'stampft', 'waechst', 'klingelt', 'dreht', 'zeigt'], STIMMEN = ['laut', 'jammern', 'leise', 'staunt', 'frage'];
const MIN_POWER = 9;
const TIER_TUN = ['steht', 'laeuft', 'springt', 'schwimmt', 'fliegt', 'faellt', 'schlaeft', 'frisst', 'laut', 'versteckt', 'zittert', 'waechst'];

const NEUE_POSEN = Object.keys(TATEN2).map(p => `"${p}"`).join(', ');
export const bildKatalog = () => `"stimme" ist "laut" (normal), "staunt" (Fragen), "leise" (Geheimnis, höchstens einmal), "frage" (nur der Zuschauer) oder "jammern" (nur der Gedanke).
Zu jeder Szene gehört ein "bild". Es zeigt genau das Ding oder die Handlung, von der der Satz spricht (Tippen = ⌨️, nicht 📌). Sieht man in der Zeile einen Menschen etwas tun, nimm die Person. Spricht sie von einem Ding, nimm das Symbol von genau diesem Ding. Wechsle ständig ab, nie zweimal hintereinander das gleiche:
- Symbol, 1 Emoji groß, bis zu 2 klein: {"art":"icon","icon":"🧠","icons":["⚡"],"effekt":"puls"}   Sagt der Satz, dass etwas NICHT da ist oder NICHT schuld ist, dazu "nein":true, dann wird es durchgestrichen.   effekt: ${EFFEKTE.map(e => `"${e}"`).join(', ')}
- Gezeichnete Person an einem Ort, für etwa die Hälfte der Szenen: {"art":"figur","pose":"geht","ort":"kueche"}   Sie tut genau das, was der Satz sagt.
  pose: "steht", "geht", "rennt", "sitzt", "schlaeft", "denkt", "zeigt", "haelt" (dazu "haelt":"🔑", genau 1 Emoji in der Hand), "handy", "erschrickt", "muede", "jubelt", "schreit", "wundert", "erklaert", "zuckt" (weiß es nicht), "fluestert", "daumen", "isst" und "trinkt" (dazu "haelt" mit dem Essen oder Getränk), "tippt" (am Laptop), "wischt", "kocht", "putzt" (Zähne), "oeffnet" (eine Tür), "liest", "traegt", "sucht", "lauscht", "telefoniert", "friert", "schwitzt", "weint", "lacht", "niest", "gaehnt", ${NEUE_POSEN}; nimm wenn möglich eine echte Handlung statt "zeigt"; nur bei Training auch "liegestuetz", "zittert" (mit "staerke" 0 bis 10 für die Muskeln)
  rolle: Nur wenn der Satz von jemand anderem spricht, dazu "rolle": ${ROLLEN_NAMEN.map(r => `"${r}"`).join(', ')}. Beispiel für „A doctor checked it.“: {"art":"figur","rolle":"arzt","pose":"untersucht","ort":"krankenhaus"}
  ort: ${ORT_NAMEN.map(o => `"${o}"`).join(', ')}   ("flur" hat eine Tür, die aufgeht, "kopf" ist das Innere vom Gehirn). Der Ort passt zum Satz und bleibt gleich, solange die Geschichte dort spielt. Passt keiner, lass "ort" weg.
- Tier, wenn ein Tier etwas tut: {"art":"tier","icon":"🐙","tut":"schwimmt"}   tut: ${TIER_TUN.map(x => `"${x}"`).join(', ')}
- Viele Leute auf einmal: {"art":"gruppe","rolle":"forscher","pose":"untersucht","ort":"labor"}   rolle wie oben, "freund" für normale Leute
- Gedankenblase, wenn sich jemand etwas vorstellt, wünscht oder erinnert: {"art":"gedanke","icon":"🍩"}
- Uhr, wenn Zeit vergeht: {"art":"uhr"}
- Zahl aus den Quellen, die im selben Satz gesagt wird, größer als 3: {"art":"zahl","wert":70,"einheit":"%"}
- Kalender, der Tage hochzählt: {"art":"kalender","tage":30}
- Verlauf: {"art":"kurve","form":"steigend","icon":"📈"}, nur wenn der Satz sagt, dass etwas mehr oder weniger wird   form: "abflachend", "steigend", "fallend"
- Farbtafeln, wenn die Szene aus genau 3 Sätzen mit je 1 bis 2 Wörtern besteht: {"art":"tafeln"}
- Ablauf, erst das eine, dann das andere, mit Pfeilen (2 bis 3 Emojis): {"art":"kette","icons":["🎵","🧠","🔁"]}
- Zwei Dinge gegeneinander: {"art":"gegen","icon":"🐘","icon2":"🐜","zeichen":">"}   zeichen: "<", ">", "=", "≠" oder "vs"
- Zettel für 3 kurze Tipps oder Punkte: {"art":"liste"}
Benutze mindestens 3 verschiedene Arten und nimm Emojis, die Gegenstände zeigen. Dasselbe Emoji höchstens 2 Mal im ganzen Video.`;

export const WERBE_REGELN = `Es ist Werbung und muss ehrlich sein:
- Nur Eigenschaften, die in den Quellen stehen. Steht dort nichts zu Akku, Größe oder Material, sag nichts dazu.
- Kein Preis, kein Rabatt, kein Zeitdruck ("nur heute"), keine Superlative, kein "perfekt", keine Heil- oder Gesundheitsversprechen.
- Tu nie so, als hättest du es selbst gekauft oder benutzt. Keine erfundenen Kunden, Bewertungen oder Zahlen.
- Keine Marken und keine echten Personen nennen.`;

// Kleine KIs geben bei der großen Prüfung oft eine leere Liste zurück. Dann bleibt die einfachste Aufgabe: jede Zeile noch einmal richtig schreiben.
const korrekturPrompt = (szenen, sprache) => `Du bist Korrektor. Lies die ${szenen.length} Zeilen auf ${sprache === 'de' ? 'Deutsch' : 'Englisch'} Wort für Wort und schreib sie fehlerfrei ab.
Verbessere falsch geschriebene, abgeschnittene oder falsch gebeugte Wörter und Sätze, die so niemand sagt. Alles andere bleibt genau gleich, auch die Anführungszeichen. Ändere nie, was eine Zeile aussagt.
Antworte exakt so, mit genau ${szenen.length} Zeilen: {"zeilen":["…","…"]}

${szenen.map((s, nr) => `${nr + 1}. ${ohneStern(s.text)}`).join('\n')}`;

// Faktenprüfung Zeile für Zeile. Vergleiche und Witze müssen nicht belegt sein, Zahlen, Versuche und Ursachen schon.
const zeilenPrompt = (szenen, quellen, zeichen, offen, sprache, werbung) => `Vergleiche jede Zeile dieses TikTok-Textes streng mit den QUELLEN.
ZEILEN:
${szenen.map((s, nr) => `${nr + 1}. ${ohneStern(s.text)}`).join('\n')}

urteil: zu jeder Nummer genau ein Wort.
"ja" = steht so in den Quellen.
"bild" = Alltagsszene, Vergleich, Witz, Frage, Gedanke oder Bitte an den Zuschauer. Das muss nirgends stehen.
"nein" = Eine Behauptung, die in den Quellen fehlt oder dort anders steht: Zahl, Ort, Versuch, Ergebnis, Ursache.${werbung ? ' Bei Werbung gilt das für jede Eigenschaft des Produkts.' : ''}
"schief" = Der Satz ist falsch gebaut, ergibt keinen Sinn, oder niemand würde ihn so sagen.
neu: zu jedem "nein" und "schief" ein richtiger, einfacher Satz mit höchstens 9 Wörtern, ${sprache === 'en' ? 'auf Englisch' : 'auf Deutsch'}. Er muss an diese Stelle passen.${offen.length ? `\nDiese Zahlen habe ich in den Quellen nicht gefunden: ${offen.join(', ')}.` : ''}
Antworte exakt so, mit allen ${szenen.length} Nummern: {"urteil":{${szenen.map((_, i) => `"${i + 1}":"..."`).join(',')}},"neu":{"7":"..."}}

QUELLEN:
${besteStellen(quellen, szenen.map(s => s.text).join(' '), zeichen, sprache, werbung ? ['handgriff', 'haken'] : ['grund', 'versuch'])}`;

// „Wie ein Schnellkochtopf“ steht in keiner Quelle und muss es auch nicht. Ohne bessere Zeile bleibt so ein Vergleich stehen, mit einer Zahl darin nicht.
const VERGLEICH = /^(?!.*\d)(?!.*\b(times|twice|half|mal|doppelt|halb)\b).*\b((is|are|was|works|sounds|looks|feels|acts?)( just| basically| kind of)? like an?|(ist|sind|klingt|fühlt sich an|sieht aus|funktioniert)( genau| fast)? wie (ein\p{L}*|bei\p{L}*))\b/iu;
// Falsche Zeilen werden ersetzt. Hat die KI keinen besseren Satz, fällt eine falsche Behauptung ganz weg.
export function nachUrteil(szenen, d, sprache, werbung, mindestens) {
  const urteil = d?.urteil && typeof d.urteil === 'object' ? d.urteil : {}, wort = i => String(urteil[i + 1] ?? '').toLowerCase().trim(), gueltig = szenen.filter((_, i) => /^(ja|bild|nein|schief)$/.test(wort(i))).length;
  if (gueltig < szenen.length * 0.7) return { szenen, geprueft: false, geaendert: 0 };
  let geaendert = 0; const zuViele = szenen.filter((_, i) => wort(i) === 'nein').length > szenen.length / 2; // dann hat die KI die Aufgabe nicht verstanden
  const maengel = s => textMaengel([{ text: 'x' }, { text: 'y' }, s], sprache, werbung).length;
  let neu = szenen.map((s, i) => {
    if (zuViele || !/^(nein|schief)$/.test(wort(i))) return s;
    const text = kurz(d.neu?.[i + 1], 140).replace(/^[„“"]|[“”"]$/g, ''), spricht = ['frage', 'jammern'].includes(s.stimme), n = text.split(/\s+/).filter(Boolean).length;
    if (n < 2 || n > 14 || redetUeberText(text) || ohneStern(text) === ohneStern(s.text) || spricht && !/\?/.test(text) && /\?/.test(s.text)) return wort(i) === 'nein' && !spricht && (werbung || !VERGLEICH.test(ohneStern(s.text))) && i > 0 && i < szenen.length - 2 ? null : s;
    const x = saubererBeat({ text: spricht ? (sprache === 'en' ? `“${text}”` : `„${text}“`) : betoneLaengstes(text), stimme: s.stimme, bild: spricht ? s.bild : null }); if (!x || maengel(x) > maengel(s)) return s;
    geaendert++; return { ...x, frisch: !spricht };
  });
  if (neu.filter(Boolean).length >= mindestens) neu = neu.filter(Boolean); else neu = neu.map((s, i) => s || szenen[i]);
  if (neu.some(s => s.frisch)) { const mitBild = schlauereBilder(neu, sprache); neu = neu.map((s, i) => { const { frisch, ...rest } = s; return frisch ? { ...rest, bild: mitBild[i].bild } : s; }); }
  return { szenen: neu, geprueft: !zuViele, geaendert };
}
const betoneLaengstes = text => { if (/\*/.test(text)) return text; const w = suchworte(text).split(' ').sort((a, b) => b.length - a.length)[0]; return w ? text.replace(w, `*${w}*`) : text; };

// Übernommen wird nur eine echte Korrektur: gleich viele Zeilen und in jeder höchstens zwei neue Wörter.
export function korrigiert(szenen, zeilen) {
  if (!Array.isArray(zeilen) || zeilen.length !== szenen.length) return null;
  const wort = /[\p{L}\p{N}'’]+/gu, woerter = t => ohneStern(t).match(wort) || [], klein = w => w.map(x => x.toLowerCase().replace(/’/g, "'"));
  return szenen.map((s, i) => {
    const neu = kurz(zeilen[i], 260)?.replace(/^\d+\.\s*/, ''); if (!neu) return s;
    const alt = woerter(s.text), jetzt = woerter(neu), altKlein = klein(alt), fremd = klein(jetzt).filter(w => !altKlein.includes(w)).length;
    if (klein(jetzt).join(' ') === altKlein.join(' ') || fremd > 2 || Math.abs(jetzt.length - alt.length) > 1 || jetzt.some(w => /\d/.test(w) && !alt.includes(w))) return s;
    // Bei gleich vielen Wörtern wird nur das falsche Wort getauscht, damit Betonung und Satzzeichen bleiben.
    let nr = 0; const text = alt.length === jetzt.length && (s.text.match(wort) || []).length === alt.length ? s.text.replace(wort, () => jetzt[nr++]) : neu;
    return saubererBeat({ ...s, text }) || s;
  });
}

function pruefPrompt(szenen, quellen, zeichen, offen, sprache, maengel = null, werbung = false) {
  return `Prüfe dieses Drehbuch streng gegen die Quellen. Gib für jede Szene an, ob alles stimmt, was gesagt und gezeigt wird.
Wenn etwas falsch ist, übertrieben ist oder nicht in den Quellen steht: ok = false und schreib in "neu" einen richtigen Satz mit ähnlicher Länge. Sonst neu = null.
Lies jedes Wort Buchstabe für Buchstabe. Fehlt einer oder ist ein Wort abgeschnitten ("du friest" statt "du frierst", "zusamm" statt "zusammen"), klingt ein Satz falsch oder hat er keinen Sinn: ok = false und der richtige Satz in "neu". Fragen, Aufforderungen an die Zuschauer, Motivation und erfundene Gedanken in Anführungszeichen sind in Ordnung. Sternchen (*Wort*) markieren die Betonung, behalte sie.
grafik_ok = false, wenn Zahlen, Namen oder Reihenfolge in der Grafik falsch sind.
${maengel ? `Prüfe außerdem streng, ob ein gelangweilter Zuschauer dranbleibt. ok = false und einen besseren, genauso kurzen Satz in "neu" (nur mit Fakten aus den Quellen) gibt es auch, wenn ein Satz nichts Genaues sagt, etwas wiederholt oder ein Fachwort enthält.
"icon": Zeigt das Symbol nicht das Ding, von dem der Satz spricht, dann ein passenderes Emoji, sonst null.
${maengel.length ? `Diese Fehler habe ich schon gefunden, sie MÜSSEN in "neu" behoben sein:\n${maengel.map(m => `- Szene ${m.nr}: ${m.was}`).join('\n')}` : ''}` : ''}
${werbung ? `Es ist Werbung: Jede Eigenschaft des Produkts muss in den Quellen stehen, sonst ok = false.\n${WERBE_REGELN}\n` : ''}${offen.length ? `Diese Zahlen habe ich in den Quellen nicht gefunden, prüfe sie besonders: ${offen.join(', ')}.` : ''}
Antworte exakt so: {"pruefung":[{"nr":0,"ok":true,"neu":null,"grafik_ok":true${maengel ? ',"icon":null' : ''}}]}
"pruefung" hat genau ${szenen.length} Einträge, einen für jede Szene von 0 bis ${szenen.length - 1}, auch für die richtigen. Eine leere Liste ist falsch.

DREHBUCH:
${JSON.stringify(szenen.map((s, nr) => ({ nr, ...s })))}

QUELLEN:
${besteStellen(quellen, szenen.map(s => s.text).join(' '), zeichen, sprache, werbung ? ['handgriff', 'haken'] : ['grund', 'versuch'])}`; // genau die Stellen, um die es im Text geht
}

// ---------- Aufräumen: Die KI hält sich nicht immer an das Format. Hier entsteht immer eine Szene, die sich zeichnen lässt.
const kurz = (x, max) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const teile = s => (globalThis.Intl?.Segmenter ? [...new Intl.Segmenter('de', { granularity: 'grapheme' }).segment(s)].map(x => x.segment) : [...s]);
export const istEmoji = s => /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(s);
const emoji = (x, ersatz = '💡') => teile(String(x ?? '')).find(istEmoji) || ersatz;
const zahl = x => { const n = typeof x === 'string' ? parseFloat(x.replace(/(\d)[.,](?=\d{3}(\D|$))/g, '$1').replace(',', '.')) : x; return Number.isFinite(n) ? n : null; };
const ding = d => (d && kurz(d.name, 28) ? { icon: emoji(d.icon), name: kurz(d.name, 28) } : null);

export function saubereSzene(s) {
  const text = kurz(s?.text, 260);
  if (!text) return null;
  const basis = { text, titel: kurz(s.titel, 42), icon: emoji(s.icon) };
  const alsBild = { typ: 'bild', ...basis, klein: (Array.isArray(s.klein) ? s.klein : []).filter(istEmoji).slice(0, 3).map(x => emoji(x)) };
  switch (s.typ) {
    case 'hook': case 'schluss': return { typ: s.typ, ...basis };
    case 'vergleich': {
      const links = ding(s.links), rechts = ding(s.rechts);
      return links && rechts ? { typ: 'vergleich', ...basis, links, rechts, zeichen: ['<', '>', '=', '≠', 'vs'].includes(s.zeichen) ? s.zeichen : 'vs' } : alsBild;
    }
    case 'ablauf': {
      const schritte = (Array.isArray(s.schritte) ? s.schritte : []).map(ding).filter(Boolean).slice(0, 4);
      return schritte.length >= 2 ? { typ: 'ablauf', ...basis, schritte } : alsBild;
    }
    case 'zahl': { const wert = zahl(s.wert); return wert == null ? alsBild : { typ: 'zahl', ...basis, wert, einheit: kurz(s.einheit, 14) }; }
    case 'balken': {
      const werte = (Array.isArray(s.werte) ? s.werte : []).map(w => ({ name: kurz(w?.name, 22), wert: zahl(w?.wert) })).filter(w => w.name && w.wert != null && w.wert >= 0).slice(0, 4);
      return werte.length >= 2 && werte.some(w => w.wert > 0) ? { typ: 'balken', ...basis, werte, einheit: kurz(s.einheit, 10) } : alsBild;
    }
    case 'menge': { const davon = zahl(s.davon); return davon == null || davon < 0 || davon > 10 ? alsBild : { typ: 'menge', ...basis, davon: Math.round(davon), name: kurz(s.name, 28) }; }
    case 'kurve': return ['abflachend', 'steigend', 'fallend'].includes(s.form) ? { typ: 'kurve', ...basis, form: s.form, von: kurz(s.von, 14), bis: kurz(s.bis, 14) } : alsBild;
    case 'figur': { const st = zahl(s.staerke); return { typ: 'figur', ...basis, staerke: Math.max(0, Math.min(10, st ?? 3)), marke: kurz(s.marke, 18) }; }
    default: return alsBild;
  }
}

export function saubererBeat(s) {
  let text = kurz(s?.text, 170).replace(/\*{2,}/g, '*').replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').trim();
  if ((text.match(/\*/g) || []).length % 2) text = text.replace(/\*/g, '');
  if (!/[\p{L}\p{N}]/u.test(text)) return null;
  const b = s.bild || {}, icons = (Array.isArray(b.icons) ? b.icons : []).filter(x => istEmoji(String(x))).slice(0, 2).map(x => emoji(x));
  const symbol = { art: 'icon', icon: emoji(b.icon), icons, effekt: EFFEKTE.includes(b.effekt) ? b.effekt : 'puls', ...(b.nein === true ? { nein: true } : {}) }; let bild = symbol;
  if (b.art === 'figur') {
    const haelt = istEmoji(String(b.haelt ?? '')) ? emoji(b.haelt) : null, pose = POSEN.includes(b.pose) ? b.pose : 'steht';
    bild = { art: 'figur', pose: haelt && pose === 'steht' ? 'haelt' : pose === 'haelt' && !haelt ? 'zeigt' : pose, staerke: Math.max(0, Math.min(10, zahl(b.staerke) ?? 2)) };
    if (ORT_NAMEN.includes(b.ort)) bild.ort = b.ort; if (haelt && ['haelt', 'isst', 'trinkt', 'gibt', 'schneidet'].includes(bild.pose)) bild.haelt = haelt; if (ROLLEN_NAMEN.includes(b.rolle)) bild.rolle = b.rolle;
  }
  else if (b.art === 'tier' && istEmoji(String(b.icon ?? ''))) bild = { art: 'tier', icon: emoji(b.icon), tut: TIER_TUN.includes(b.tut) ? b.tut : 'steht', ...(ORT_NAMEN.includes(b.ort) ? { ort: b.ort } : {}) };
  else if (b.art === 'gruppe') bild = { art: 'gruppe', rolle: ROLLEN_NAMEN.includes(b.rolle) ? b.rolle : 'freund', pose: POSEN.includes(b.pose) ? b.pose : 'steht', ...(ORT_NAMEN.includes(b.ort) ? { ort: b.ort } : {}) };
  else if (b.art === 'gedanke' && istEmoji(String(b.icon ?? ''))) bild = { art: 'gedanke', icon: emoji(b.icon), icons };
  else if (b.art === 'uhr') bild = { art: 'uhr', tempo: 3 };
  else if (b.art === 'zahl') bild = !zahlGesagt(zahl(b.wert), text) ? null : { art: 'zahl', wert: zahl(b.wert), einheit: kurz(b.einheit, 10) };
  else if (b.art === 'kalender') bild = { art: 'kalender', tage: Math.max(1, Math.min(9999, Math.round(zahl(b.tage) ?? 30))) };
  else if (b.art === 'kurve' && ['abflachend', 'steigend', 'fallend'].includes(b.form)) bild = { art: 'kurve', form: b.form, icon: b.icon ? emoji(b.icon) : '' };
  else if (b.art === 'kette') { const kette = (Array.isArray(b.icons) ? b.icons : []).map(String).filter(istEmoji).map(x => emoji(x)).filter((x, i, a) => x !== a[i - 1]).slice(0, 3); if (kette.length > 1) bild = { art: 'kette', icons: kette }; else if (kette.length) bild = { ...symbol, icon: kette[0], icons: [] }; }
  else if (b.art === 'gegen' && istEmoji(String(b.icon ?? '')) && istEmoji(String(b.icon2 ?? '')) && emoji(b.icon) !== emoji(b.icon2)) bild = { art: 'gegen', icon: emoji(b.icon), icon2: emoji(b.icon2), zeichen: ['<', '>', '=', '≠'].includes(b.zeichen) ? b.zeichen : 'vs' };
  else if (['tafeln', 'liste'].includes(b.art)) { const n = saetzeVon(text).length; bild = n > 1 && n < 5 ? { art: b.art } : null; } // sonst füllt der Text das ganze Bild
  return { text, stimme: STIMMEN.includes(s.stimme) ? s.stimme : 'laut', bild };
}
// Eine große Zahl im Bild ergibt nur Sinn, wenn der Satz sie auch nennt („Level up!“ mit einer 1 daneben verwirrt nur).
const ZAHLWORT = /zig|ßig|hundert|tausend|million|milliard|hälfte|viertel|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|billion|half|quarter/i;
const jahr = wert => Number.isInteger(wert) && wert > 1000 && wert < 2100; // eine groß hochzählende Jahreszahl sagt nichts
const zahlGesagt = (wert, text) => wert != null && !jahr(wert) && (wert > 3 || !Number.isInteger(wert)) && (['de', 'en'].some(l => zahlenIn(text, l).includes(String(wert)) || new RegExp(`(^|[^a-zäöüß])${WORTE[l][wert] || '#'}`, 'i').test(text)) || (wert > 10 && ZAHLWORT.test(text)));
// Was die KI bei den Bildern falsch macht, lässt sich oft am Satz selbst erkennen: falsches Ding, falsche Haltung, vergessenes „nicht“.
const NICHTSSAGEND = new Set(['💡', '❓', '❗', '✨', '⭐', '🤔', '😮', '😲', '🤯', '👉', '👇', '👆', '✅', '❌', '🎯', '📌', '📈', '🔍', '🧐', '😱', '🙌', '👍']);
const VERGLEICHT = /\b(than|versus|vs|not|but|instead|like|same|or|beats?|als|statt|wie|gleich|aber|oder|gegen)\b/i;
export function schlauereBilder(szenen, sprache) {
  const warum = szenen.findLastIndex(s => s.stimme === 'frage' && /why|how come|warum|wieso|weshalb/i.test(s.text));
  let kette = szenen.some(s => s.bild?.art === 'kette'), vorher = null, einer = null, sache = null, mal = 0; const erklaert = [];
  return szenen.map((s, nr) => {
    if (s.stimme === 'frage') return s;
    const v = verstehe(s.text, sprache, /^(and |but |so |then |und |aber |dann )?(he|she|er)(?!\p{L})/iu.test(ohneStern(s.text)) && vorher?.art === 'gruppe' ? einer : vorher); // Wer kam zuletzt vor? Darauf beziehen sich „it“ und „er“.
    const lebt = [v.subjekt, v.zweite].find(x => x && x.art !== 'du'); if (lebt) { vorher = lebt; if (lebt.art !== 'gruppe') einer = lebt; } else if (!v.subjekt && v.dinge.length && !/\b(its|their|seine?|ihre?)\b/i.test(s.text)) vorher = null;
    const da = dinge(s.text, sprache); let b = s.bild;
    // „It just cannot get out.“ meint das Ding aus dem Satz davor. Nach drei Sätzen ist es vergessen.
    if (da.length) { sache = da[0].icon; mal = 0; } else if (lebt || v.du || ++mal > 3) sache = null;
    const gemeint = !da.length && !lebt && sache && !v.tut && !v.dauer && MEINT[sprache].test(ohneStern(s.text)) ? sache : null;
// In der Erklärung sammelt der Bot die Dinge der letzten Zeilen und zeigt sie einmal als Ablauf mit Pfeilen.
    if (warum >= 0 && nr > warum && nr <= warum + 4 && nr < szenen.length - 2 && !da.some(d => verneint(s.text, d.wort, sprache))) {
      erklaert.push(...[...da].sort((x, y) => s.text.toLowerCase().indexOf(x.wort) - s.text.toLowerCase().indexOf(y.wort)).map(d => d.icon).filter(e => !erklaert.includes(e)));
      if (!kette && da.length && erklaert.length > 1 && !bildAusSatz(v, b, nr) && !['zahl', 'gegen', 'liste', 'tafeln'].includes(b?.art)) { kette = true; return { ...s, bild: { art: 'kette', icons: erklaert.slice(-3) } }; }
    }
    if (!b && da.length) b = { art: 'icon', icon: da[0].icon, icons: [], effekt: 'puls' };
    if (b?.art !== 'icon' && /\b(driving|you drive|fährst|autofahren)\b/i.test(s.text)) b = { art: 'icon', icon: '🚗', icons: [], effekt: 'puls' };
    if (b?.art === 'gegen' && !VERGLEICHT.test(s.text)) b = { art: 'icon', icon: da[0]?.icon || b.icon, icons: [], effekt: 'puls' };
    if (b?.art === 'icon' && !da.length && nr < szenen.length - 2 && NICHTSSAGEND.has(b.icon)) b = { art: 'figur', pose: /!$/.test(ohneStern(s.text)) ? 'jubelt' : 'zeigt', staerke: 2 };
    if (b?.art === 'icon') {
      if (da.length && !da.some(d => d.icon === b.icon) && (da[0].betont || NICHTSSAGEND.has(b.icon))) b = { ...b, icon: da[0].icon, icons: b.icons.filter(x => x !== da[0].icon) };
      const ding = da.find(d => d.icon === b.icon); if (ding) { const { nein, ...rest } = b; b = verneint(s.text, ding.wort, sprache) ? { ...rest, nein: true } : rest; }
    }
    if (b?.art === 'figur' && ['steht', 'zeigt', 'denkt', 'sitzt', 'erklaert', 'muede', 'jubelt'].includes(b.pose)) { const p = haltung(s.text, sprache); if (p && s.stimme !== 'jammern' && (b.pose !== 'jubelt' || ZEIGT_TAT.has(p))) b = { ...b, pose: p }; }
    // Zuletzt entscheidet der Satz: Handelt ein Tier, ein Beruf oder eine Gruppe, dann sieht man genau die.
    if (b?.art === 'icon' && !b.nein && /\b(gone|disappears?|disappeared|vanish\w*|weg|verschwunden|verschwindet)\W*$/i.test(s.text)) { const tl = ohneStern(s.text).toLowerCase(), fort = [...da].sort((x, y) => tl.lastIndexOf(y.wort) - tl.lastIndexOf(x.wort))[0]; b = { ...b, ...(fort ? { icon: fort.icon, icons: [] } : {}), nein: true }; } // Die Krone ist weg
    if (s.stimme !== 'jammern' && !b?.nein) {
      const klar = bildAusSatz(v, b, nr), leer = !b || b.art === 'icon' && NICHTSSAGEND.has(b.icon) || b.art === 'figur' && ALLGEMEIN.has(b.pose);
      if (klar) b = klar; else if (gemeint && leer) b = { art: 'icon', icon: gemeint, icons: [], effekt: ['waechst', 'stampft', 'klingelt'][nr % 3], ...(v.nein ? { nein: true } : {}), ...(b?.ort ? { ort: b.ort } : {}) }; else if (leer && !v.dinge.length && (!b || v.stimmung || v.nein)) b = { art: 'figur', pose: poseZu(v, nr, /\?/.test(s.text)), staerke: 2, ...(b?.ort ? { ort: b.ort } : {}) };
    }
    return b === s.bild ? s : { ...s, bild: b };
  });
}
// Der Star des Videos ist das Ding aus dem Thema. Geht es um Popcorn, isst die Person am Ende Popcorn und keinen Keks,
// und bei „Your snack just exploded“ sieht man Popcorn. Höchstens dreimal zusätzlich, nie zweimal hintereinander.
const STAR_WORT = { en: /\b(snacks?|food|treats?|seeds?|meal|dish|the (thing|little one|whole thing))\b/i, de: /(snack|essen\b|leckerbissen|mahlzeit|\b(das|dieses) ding\b)/i };
const STAR_ES = { en: /^(and |but |so |then |now )?(it|they|this|that)('s|'re)?\b/i, de: /^(und |aber |dann |jetzt )?(es|sie|das)(?!\p{L})/iu };
export function mitStar(szenen, thema, sprache) {
  const star = dinge(thema, sprache)[0]?.icon; if (!star || NICHTSSAGEND.has(star) || KEIN_DING.test(star)) return szenen;
  let mal = 0; const neu = [...szenen];
  for (let i = 0; i < neu.length; i++) {
    const s = neu[i], b = s.bild, text = ohneStern(s.text); if (s.stimme === 'frage' || s.stimme === 'jammern') continue;
    if (ESSEN.test(star) && (b?.pose === 'isst' || haltung(text, sprache) === 'isst') && !b?.haelt && !dinge(text, sprache).some(d => ESSEN.test(d.icon))) { neu[i] = { ...s, bild: { art: 'figur', staerke: 2, ...(b?.ort ? { ort: b.ort } : {}), pose: 'isst', haelt: star } }; continue; }
    if (mal > 2 || i >= neu.length - 2 || [neu[i - 1], neu[i + 1]].some(x => x?.bild?.icon === star || x?.bild?.haelt === star)) continue;
    const wort = STAR_WORT[sprache].test(text) && b?.art !== 'figur', es = STAR_ES[sprache].test(text) && (!b || b.art === 'figur' && ALLGEMEIN.has(b.pose) && !b.haelt && !b.rolle);
    if (wort && b?.art === 'icon' || es && !dinge(text, sprache).length && !haltung(text, sprache)) { mal++; neu[i] = { ...s, bild: { art: 'icon', icon: star, icons: [], effekt: ['stampft', 'waechst', 'puls'][mal % 3], ...(b?.ort ? { ort: b.ort } : {}), ...(b?.nein ? { nein: true } : {}) } }; }
  }
  return neu;
}
// Sagt der Satz selbst nichts Sichtbares („Only the females bite.“), hilft das Ding, das die KI dazu genannt hat. Steht daneben schon ein Symbol, hält die Person es in der Hand.
const KEIN_DING = /[\u{1F600}-\u{1F64F}\u{1F910}-\u{1F92F}\u{1F970}-\u{1F97A}\u{1F440}-\u{1F450}❤💡❓❗✅❌⭐✨]/u;
export function mitDingen(szenen, dingZu) {
  let letztes = '';
  return szenen.map((s, nr) => {
    const b = s.bild, e = istEmoji(String(dingZu.get(nr) ?? '')) ? emoji(dingZu.get(nr)) : null; if (!e || s.stimme === 'frage' || s.stimme === 'jammern' || KEIN_DING.test(e) || e === letztes) return s;
    if (b && !(b.art === 'figur' && ALLGEMEIN.has(b.pose) && !b.haelt && !b.rolle) && !(b.art === 'icon' && NICHTSSAGEND.has(b.icon))) return s;
    letztes = e; return { ...s, bild: szenen[nr - 1]?.bild?.art === 'icon' ? { art: 'figur', pose: 'haelt', haelt: e, staerke: 2, ...(b?.ort ? { ort: b.ort } : {}) } : { art: 'icon', icon: e, icons: [], effekt: 'puls', ...(b?.ort ? { ort: b.ort } : {}) } };
  });
}
// Was man auf dem Bild sieht, in Worten. Damit kann eine KI prüfen, ob es zum Satz passt.
const siehtMan = b => (!b ? 'nur Text' : b.art === 'icon' || b.art === 'gedanke' ? `${b.nein ? 'durchgestrichen: ' : ''}${b.icon}` : b.art === 'figur' ? `${b.rolle || 'Person'} ${b.pose}${b.haelt ? ` ${b.haelt}` : ''}` : b.art === 'tier' ? `${b.icon} ${b.tut || ''}${b.rolle ? ` mit ${b.rolle}` : ''}${b.dazu ? ` und ${b.dazu}` : ''}` : b.art === 'gruppe' ? `mehrere ${b.rolle} ${b.pose} ${b.dazu || ''}` : b.icons?.length ? b.icons.join(' → ') : b.art);
const bildFrage = szenen => `Du siehst ein TikTok-Video ohne Ton. Zu jeder Zeile steht, welches Bild gerade gezeigt wird.
${szenen.map((s, i) => (s.stimme === 'frage' || s.stimme === 'jammern' ? '' : `${i + 1}. "${ohneStern(s.text)}" BILD: ${siehtMan(s.bild)}`)).filter(Boolean).join('\n')}

falsch: Zeilen, bei denen das Bild etwas anderes zeigt als der Satz meint, oder bei denen die Person nur herumsteht, obwohl der Satz von einem Ding spricht. Höchstens 5, die schlimmsten zuerst.
ding: genau 1 Emoji für das Ding, Tier oder Essen, von dem dieser Satz wirklich handelt. Kein Gesicht, keine Person, kein Pfeil, kein Zeichen.
Passt alles, ist die Liste leer. Antworte exakt so: {"falsch":[{"nr":3,"ding":"🥁"}]}`;
// Handelt ein Tier oder ein Beruf, hat der Bot das aus dem Satz gelesen. Das ändert die KI nicht.
export function bildUrteil(szenen, d) {
  const je = new Map((Array.isArray(d?.falsch) ? d.falsch : []).slice(0, 5).map(x => [+x?.nr - 1, x?.ding]));
  return szenen.map((s, i) => {
    const e = istEmoji(String(je.get(i) ?? '')) ? emoji(je.get(i)) : null, b = s.bild;
    if (!e || KEIN_DING.test(e) || KEIN_BILD.test(e) || ['frage', 'jammern'].includes(s.stimme) || i >= szenen.length - 2) return s;
    if (b && !['icon', 'gedanke'].includes(b.art) && !(b.art === 'figur' && !b.rolle && ALLGEMEIN.has(b.pose) && !b.haelt)) return s;
    if ([szenen[i - 1], szenen[i + 1]].some(x => x?.bild?.icon === e)) return s;
    return { ...s, bild: b?.art === 'icon' || b?.art === 'gedanke' ? { ...b, icon: e, icons: [] } : { art: 'icon', icon: e, icons: [], effekt: 'puls', ...(b?.ort ? { ort: b.ort } : {}) } };
  });
}
const KEIN_BILD = /[\u{2190}-\u{21FF}\u{27A1}\u{2B05}-\u{2B07}\u{1F51A}-\u{1F51F}\u{1F520}-\u{1F524}\u{1F6AB}\u{2753}-\u{2757}\u{1F464}-\u{1F47F}\u{1F9D1}\u{1F9CD}\u{1F937}]/u;
const MEINT = { en: /^(and |but |so |then |now )?(it|they|this|that|these|its)\b(?!('s| is| was) (about|why|how|because|not just|true|fine|okay|normal|like (when|if)))/i, de: /^(und |aber |also |dann |jetzt )?(er|sie|es|das|die|der|davon|damit|daraus)(?!\p{L})(?! (geht|liegt|gibt|heißt|ist (normal|wahr|okay|warum|weil)))/iu };
const ALLGEMEIN = new Set(['steht', 'zeigt', 'denkt', 'erklaert', 'zuckt']); // sagt noch nichts über den Satz
// Szenen ganz ohne Bild wirken leer. Ab 4 Wörtern spricht dort eine Figur, nie zweimal hintereinander in derselben Haltung.
function ohneLeere(szenen) {
  szenen.forEach((s, i) => {
    if (s.bild || s.text.split(/\s+/).length < 4) return;
    const daneben = [szenen[i - 1], szenen[i + 1]].map(x => x?.bild?.pose);
    s.bild = { art: 'figur', pose: (s.stimme === 'staunt' ? ['zuckt', 'denkt', 'erschrickt'] : ['erklaert', 'zeigt', 'steht']).find(p => !daneben.includes(p)), staerke: 2 };
  });
  return szenen;
}
// Ohne Zwischenruf klingt das Video wie eine Durchsage. Fehlt er, fragt der Zuschauer nach dem ersten Drittel nach.
const ZWISCHENRUF = { de: '„Warte mal … *was?*“', en: '“Wait … *what?*”' };
function mitZwischenruf(szenen, sprache) {
  if (szenen.some(s => s.stimme === 'frage')) return szenen;
  const ab = Math.floor(szenen.length / 3), nr = szenen.findIndex((s, i) => i >= ab && i < szenen.length - 4 && s.stimme === 'laut' && /[.!]$/.test(ohneStern(s.text)));
  if (nr >= 0) szenen.splice(nr + 1, 0, saubererBeat({ text: ZWISCHENRUF[sprache], stimme: 'frage', bild: { art: 'figur', pose: 'wundert' } }));
  return szenen;
}
// ---------- Textkontrolle: Diese Fehler lassen Zuschauer weiterwischen. Die prüfende KI bekommt die Liste und muss sie beheben.
const LEERE_SAETZE = {
  de: /timing ist alles|einfacher,? als du denkst|das ist erst der anfang|du wirst (es )?nicht glauben|es kommt darauf an|bleib dran|schau bis zum ende|heb dein .* auf|das ändert alles|das ist der schlüssel|willst du wissen/i,
  en: /timing is everything|this (video )?will change your life|(easier|simpler) than you think|just the beginning|you won.t believe|it (all )?depends|stay tuned|watch (un)?till the end|level up|game.?changer|changes everything|that.s the key|take it to the next level|want to know (why|how|what)/i,
};
const FLAUER_ANFANG = { de: /^(hallo|hey|hi|willst du|möchtest du|wusstest du|heute|versuch|stell dir vor)(?![a-zäöüß])/i, en: /^(hello|hey|hi|want|do you want|did you know|today|try|imagine|introducing|in this video|welcome)\b/i };
const NUR_ORT = { en: /^you('re| are)? ?(stand(ing)?|sit(ting)?|sleeping)? (in|at|on) (the|your|a) [\w ]{3,14}[.!]$/i, de: /^du (stehst|sitzt|bist) (gerade )?(in|im|am|an|auf|vor) [\p{L} ]{3,20}[.!]$/iu };
const BEKANNT = /^(USA?|USB|LED|UK|EU|TV|DNA|OK|AM|PM|UV|3D|KI|AI|NASA|NOT|NO|YES|ALL|YOU|NOW|STOP|NIE|JA|NEIN|DU|WOW|DJ|VIP|OMG|FBI|GPS|PC|ID|CEO|KFC|BFF|HA|OH|NAH|HEY|BOOM)$/, ohneStern = t => t.replace(/\*/g, ''), woerterIn = t => ohneStern(t).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w));
// Wörter aus Schulbuch und Aufsatz. Am Küchentisch würde sie keiner sagen.
const SCHULBUCH = {
  de: /\b(phänomen\w*|kognitiv\w*|signifikant\w*|mechanism\w*|prozess\w*|optimier\w*|faktor\w*|regulier\w*|empathie|neuronal\w*|komplex\w*|effizien\w*|stimul\w*|soziale[nrs]? bindung\w*|fördert|ermöglicht|innovativ\w*|hochwertig\w*)/i,
  en: /\b(phenomen\w*|cognitive\w*|significant\w*|mechanisms?|process(es)?|optimi[sz]\w*|factors?|regulat\w*|empath\w*|neur\w*|complex\w*|efficien\w*|stimul\w*|contagious|alertness|social (links?|bonds?|cues?)|facial expressions?|strengthens?|enhanc\w*|facilitat\w*|innovative|premium|high.quality|wired (for|to))\b/i,
};
// Sagt nichts, was man sehen oder nachprüfen kann.
const VAGE = {
  de: /^(es|das) (ist|hat|sind) (ein(e[nr]?)? )?(sehr |ganz |echt |wirklich )?(cool\w*|toll\w*|spannend\w*|interessant\w*|besonder\w*|anders|wichtig\w*|faszinierend\w*|erstaunlich\w*|einfach\w*)( \w+){0,2}[.!]$/i,
  en: /^(it|this|that)( i|')s (a |an |so |very |really |all |more )*(cool|great|amazing|interesting|special|different|important|fascinating|incredible|powerful|simple|awesome)( \w+){0,2}[.!]$/i,
};
const NICHTS_GENAUES = {
  de: /\b(studien?|forscher|wissenschaftler|untersuchungen)\b.{0,20}\b(zeig\w*|sag\w*|untersuch\w*|fand\w*|hab\w*).{0,12}\b(das|es|dies)\b( oft| so| ist| passiert)?[^,]{0,14}[.!]$/i,
  en: /\b(studies|study|research|researchers|scientists)\b.{0,8}\b(show\w*|found|say|studied|looked at|tracked|measured)( that)? (this|it)\b.{0,20}[.!]$/i,
};
// Was in Werbung verboten ist oder Ärger macht: Preise (ändern sich), Druck, erfundene Erfahrungen, Heilversprechen, Superlative.
const WERBE_VERBOTEN = {
  de: [[/[€$£]|\b(euro|dollar)\b/i, 'Kein Preis im Text, er ändert sich.'], [/nur (noch )?heute|letzte chance|fast ausverkauft|bevor es weg ist|solange der vorrat|beeil dich|schnell sein/i, 'Kein erfundener Zeitdruck.'], [/\bich (habe?|hab|nutze|benutze|liebe|teste|verwende)\b|\bmein (neuer|neues|neue)\b/i, 'Keine erfundene eigene Erfahrung, der Bot hat das Produkt nie benutzt.'], [/heilt|schmerz|gesünder|abnehm|entgift|medizin|arzt/i, 'Kein Gesundheitsversprechen.'], [/\b(das )?beste\w* (der welt|überhaupt|aller zeiten)|perfekt|garantiert|revolution|nie wieder|jeder braucht/i, 'Übertreibung, die niemand beweisen kann.']],
  en: [[/[€$£]|\b(dollars?|euros?|bucks)\b/i, 'Kein Preis im Text, er ändert sich.'], [/only today|today only|last chance|almost sold out|before it.s gone|while supplies|hurry|limited time/i, 'Kein erfundener Zeitdruck.'], [/\bI( have|.ve)? (bought|tested|tried|used?|love|own|got)\b|\bmy (new|own)\b/i, 'Keine erfundene eigene Erfahrung, der Bot hat das Produkt nie benutzt.'], [/\b(heals?|cures?|pain|healthier|weight loss|detox|medical|doctors?)\b/i, 'Kein Gesundheitsversprechen.'], [/\bbest \w+ (ever|in the world)|\bperfect|guarantee|revolution|never again|everyone needs|must.have/i, 'Übertreibung, die niemand beweisen kann.']],
};
const verboten = (text, sprache) => WERBE_VERBOTEN[sprache].filter(([muster]) => muster.test(text)).map(([, was]) => was);
// „The kernel is fast.“ füllt nur die Zeit. „The table is too low“ und „Your brain is lazy“ sagen etwas.
const NUR_EIGENSCHAFT = { en: /^(the \w+|it|this|that) (is|was|looks|feels|sounds) (very |really |so |super )?(?!on\b|in\b|it\b|you\b|why\b|gone\b|you\w*|full\b|empty\b|dead\b)\w+[.!]$/i, de: /^((der|die|das) \p{L}+|es|das) (ist|war|sieht|wirkt|klingt) (sehr |richtig |so |echt )?(?!weg\b|leer\b|voll\b|tot\b|es\b|du\b|dein\p{L}*)\p{Ll}+( aus)?[.!]$/iu };
export function textMaengel(szenen, sprache, werbung = false) {
  const liste = [], gesehen = new Map();
  szenen.forEach((s, nr) => {
    const text = ohneStern(s.text), n = woerterIn(text).length, sag = was => liste.push({ nr, was });
    if (nr === 0 && n > 8) sag(`Der erste Satz hat ${n} Wörter, erlaubt sind 7.`);
    if (nr === 0 && FLAUER_ANFANG[sprache].test(text.replace(/^[^\p{L}]+/u, ''))) sag('Der Anfang ist langweilig. Fang mit einer überraschenden Behauptung an.');
    if (nr === 0 && NUR_ORT[sprache].test(text)) sag('Der erste Satz sagt nur, wo man ist. Fang mitten in der Handlung an: Was geht gerade schief, was tut weh, was ist komisch?');
    if (LEERE_SAETZE[sprache].test(text) || VAGE[sprache].test(text)) sag('Leerer Satz. Sag stattdessen etwas Genaues, das man sehen kann.');
    const schule = text.match(SCHULBUCH[sprache]); if (schule) sag(`"${schule[0]}" klingt nach Schulbuch. Sag es so, wie man es einem Freund am Küchentisch erzählt.`);
    const lang = !schule && woerterIn(text).map(w => w.replace(/[^\p{L}-]/gu, '')).find(w => !w.includes('-') && w.length > (sprache === 'en' ? 10 : 15)); if (lang) sag(`"${lang}" ist ein schweres Wort. Nimm ein kurzes, einfaches.`);
    if (nr > 1 && NUR_EIGENSCHAFT[sprache].test(text)) sag('Sagt fast nichts. Zeig, was passiert, oder lass die Zeile weg.');
    if (NICHTS_GENAUES[sprache].test(text)) sag('Sagt nicht, was herauskam. Nenn das genaue Ergebnis aus dem Stoff, am besten mit Zahl.');
    if (werbung) verboten(text, sprache).forEach(sag);
    if (abgeschrieben(text, sprache)) sag('Aus dem Beispiel abgeschrieben. Schreib einen eigenen Satz zum Thema.');
    const abk = (text.match(/(?<![\p{L}\p{N}])\p{Lu}{2,4}s?(?![\p{L}\p{N}])/gu) || []).filter(w => !BEKANNT.test(w));
    if (abk.length && /\p{Ll}{2}/u.test(text)) sag(`"${abk[0]}" versteht nicht jeder. Sag es mit einfachen Wörtern.`);
    if (n > 14 && !['tafeln', 'liste'].includes(s.bild?.art)) sag(`${n} Wörter sind zu viel, höchstens 12.`);
    const gleich = woerterIn(text.toLowerCase()).map(w => w.replace(/[^\p{L}\p{N}]/gu, '')).join(' ');
    if (gesehen.has(gleich)) sag(`Wiederholt Szene ${gesehen.get(gleich)}. Sag etwas Neues.`); else gesehen.set(gleich, nr);
  });
  return liste;
}
// Fehler, die man nur am ganzen Text sieht. Dafür reicht es nicht, einzelne Sätze zu tauschen, die KI schreibt ihn neu.
export function gesamtMaengel(szenen, sprache, werbung = false) {
  const liste = [], alles = szenen.map(s => ohneStern(s.text)), zahlWoerter = alles.reduce((n, t) => n + woerterIn(t).length, 0);
  const [min, max] = werbung ? [55, 115] : [75, 130];
  if (zahlWoerter < min || zahlWoerter > max) liste.push(`Der Text hat ${zahlWoerter} Wörter, er soll ${min} bis ${max} haben.`);
  const anfang = alles.slice(0, 3).join(' ');
  if (!{ de: /(^|[^\p{L}])(du|dir|dich|dein\p{L}*)(?!\p{L})/iu, en: /\byou(r|'re)?\b/i }[sprache].test(anfang)) liste.push('Die ersten 3 Szenen sind kein Moment aus dem Alltag des Zuschauers. Erzähl genau, was er gerade tut.');
  if (szenen.length < (werbung ? 12 : 16)) liste.push(`Der Text hat nur ${szenen.length} Zeilen. Halte dich an jeden Punkt vom Bauplan.`);
  if (szenen.filter(s => s.stimme === 'frage').length < 2) liste.push('Der Zuschauer ruft zu selten dazwischen. Es müssen 2 bis 3 Zwischenrufe mit "stimme":"frage" sein, und die nächste Szene antwortet ihm direkt.');
  // Lauter Sätze mit 4 Wörtern klingen wie ein Roboter. Gute Texte wechseln: kurz, kurz, lang.
  const laengen = szenen.map((s, i) => (s.stimme === 'frage' || s.stimme === 'jammern' ? 0 : woerterIn(alles[i]).length)).filter(Boolean);
  if (laengen.length > 9 && (laengen.reduce((a, b) => a + b, 0) / laengen.length < 5 || laengen.filter(n => n >= 7).length < 3)) liste.push('Fast alle Zeilen sind gleich kurz, das klingt abgehackt wie eine Liste. Verbinde Zeilen, die zusammengehören, zu ganzen Sätzen mit 7 bis 10 Wörtern.');
  const erstes = alles.map(t => woerterIn(t.toLowerCase())[0]); if (erstes.some((w, i) => i > 2 && [1, 2, 3].every(k => w === erstes[i - k]))) liste.push('4 Sätze hintereinander fangen gleich an.');
  return liste;
}

// Was die KI trotzdem stehen lässt: leere und doppelte Sätze fallen weg, gleiche Bilder hintereinander werden getauscht.
// Vier Symbole hintereinander sehen aus wie eine Diashow. Dann übernimmt die Person die Zeile, zu der es kein eindeutiges Ding gibt.
function mitMenschen(szenen, sprache) {
  for (let i = 3; i < szenen.length - 2; i++) {
    const vier = [i, i - 1, i - 2, i - 3]; if (!vier.every(k => szenen[k].bild?.art === 'icon')) continue;
    const k = vier.slice(0, 3).find(k => !szenen[k].bild.nein && !dinge(szenen[k].text, sprache).length); if (k === undefined) continue; // jede Zeile hat ihr eigenes Ding: Die Regie stellt ohnehin eine Person daneben
    szenen[k] = { ...szenen[k], bild: { art: 'figur', pose: haltung(szenen[k].text, sprache) || (/!$/.test(szenen[k].text) ? 'jubelt' : 'zeigt'), staerke: 2 } };
  }
  return szenen;
}
export function strenger(szenen, sprache) {
  const doppelt = new Set(textMaengel(szenen, sprache).filter(m => m.was.startsWith('Wiederholt')).map(m => m.nr)); let uebrig = szenen.length;
  const gut = szenen.filter((s, i) => !(i > 0 && uebrig > MIN_POWER && ((doppelt.has(i) && s.stimme !== 'frage') || ((LEERE_SAETZE[sprache].test(ohneStern(s.text)) || VAGE[sprache].test(ohneStern(s.text)) || NICHTS_GENAUES[sprache].test(ohneStern(s.text))) && saetzeVon(s.text).length === 1)) && uebrig--));
  mitMenschen(gut, sprache);
  // Dasselbe Symbol zum dritten Mal: Dort steht lieber eine Person, sonst sieht jede Szene gleich aus.
  const mal = {};
  gut.forEach((s, i) => {
    if (s.bild?.art !== 'icon' || (mal[s.bild.icon] = (mal[s.bild.icon] || 0) + 1) <= 2) return;
    const anderes = dinge(s.text, sprache).find(d => (mal[d.icon] || 0) < 2); if (anderes) { mal[anderes.icon] = (mal[anderes.icon] || 0) + 1; s.bild = { ...s.bild, icon: anderes.icon, icons: [] }; return; }
    const daneben = [gut[i - 1], gut[i + 1]].map(x => x?.bild?.pose), ort = [gut[i - 1], gut[i + 1]].map(x => x?.bild?.ort).find(Boolean);
    s.bild = { art: 'figur', pose: (/[!]$/.test(s.text) ? ['jubelt', 'zeigt', 'erschrickt'] : ['zeigt', 'denkt', 'steht']).find(p => !daneben.includes(p)), staerke: 2, ...(ort ? { ort } : {}) };
  });
  // Auch bei Personen: Nach dem dritten Mal in derselben Haltung wirkt es wie ein Standbild.
  const posen = {};
  gut.forEach((s, i) => {
    if (s.bild?.art !== 'figur' || s.stimme === 'frage' || (posen[s.bild.pose] = (posen[s.bild.pose] || 0) + 1) <= 2) return;
    const daneben = [gut[i - 1], gut[i + 1]].map(x => x?.bild?.pose), neu = ['erklaert', 'steht', 'jubelt', 'zuckt', 'denkt', 'daumen', 'zeigt'].filter(p => p !== s.bild.pose && !daneben.includes(p) && (!['jubelt', 'daumen'].includes(p) || /!/.test(s.text)) && (p !== 'zuckt' || !/!/.test(s.text))).sort((a, b) => (posen[a] || 0) - (posen[b] || 0))[0];
    if (['zeigt', 'steht', 'denkt'].includes(s.bild.pose) && neu) { posen[neu] = (posen[neu] || 0) + 1; s.bild = { ...s.bild, pose: neu }; }
  });
  const bildName = s => s?.bild && (s.bild.art === 'icon' ? s.bild.icon : s.bild.art === 'figur' ? s.bild.pose + (s.bild.rolle || '') : s.bild.art === 'tier' ? s.bild.icon + s.bild.tut + (s.bild.dazu || '') : s.bild.art === 'gruppe' ? s.bild.rolle + s.bild.pose + (s.bild.dazu || '') : s.bild.art);
  gut.forEach((s, i) => {
    if (i === 0 || !s.bild || bildName(s) !== bildName(gut[i - 1])) return;
    if (s.bild.art === 'tier') { s.bild = { ...s.bild, tut: ['steht', 'springt', 'laeuft'].find(x => x !== s.bild.tut) }; return; } // dasselbe Tier darf bleiben, es bewegt sich nur anders
    const ding = s.bild.art === 'figur' && dinge(s.text, sprache)[0]; if (ding) { s.bild = { art: 'icon', icon: ding.icon, icons: [], effekt: 'stampft' }; return; }
    const pose = ['erklaert', 'zeigt', 'steht', 'denkt'].find(p => p !== s.bild.pose && p !== bildName(gut[i + 1]));
    s.bild = { art: 'figur', pose, staerke: s.bild.staerke ?? 2, ...(s.bild.ort ? { ort: s.bild.ort } : {}) };
  });
  return gut;
}

// Ohne Aufruf am Ende fehlt das Wichtigste für Kommentare und geteilte Videos.
const AUFRUF = {
  de: { kommentar: /kommentar|schreib (es|das)? ?mir|schreib(s| es| mal)\b|sag (es )?mir|verrat/, teilen: /teil|schick|markier/, dazu: 'Schreib es in die *Kommentare!*', frage: 'Was denkst *du?* Schreib es in die *Kommentare!*', bitte: 'Und *teile* das mit jemandem, der das hören *muss!*' },
  en: { kommentar: /comment|tell me|write it|type it|let me know/, teilen: /share|send|\btag\b/, dazu: 'Write it in the *comments!*', frage: 'What do *you* think? Write it in the *comments!*', bitte: 'And *share* this with someone who *needs* to hear it!' },
};
const LINK = { de: { da: /link|korb|unten/, bitte: 'Den *Link* findest du hier im Video.' }, en: { da: /link|cart|basket/, bitte: 'The *link* is right here in the video.' } };
function mitAufruf(szenen, sprache, werbung) {
  if (werbung) { if (!LINK[sprache].da.test(szenen.slice(-3).map(s => s.text.toLowerCase()).join(' '))) szenen.push(saubererBeat({ text: LINK[sprache].bitte, bild: { art: 'icon', icon: '👇', icons: [], effekt: 'zeigt' } })); return szenen; }
  const ende = szenen.slice(-3).map(s => s.text.toLowerCase()).join(' '), a = AUFRUF[sprache];
  // Steht am Ende schon eine Frage, bekommt sie nur den Hinweis auf die Kommentare. Zwei Fragen hintereinander wirken wie ein Formular.
  const frage = szenen.slice(-3).findLast(s => s.stimme !== 'frage' && /\?$/.test(ohneStern(s.text)));
  if (!a.kommentar.test(ende) && frage) frage.text += ` ${a.dazu}`;
  else if (!a.kommentar.test(ende)) szenen.splice(szenen.length - (a.teilen.test(szenen.at(-1).text.toLowerCase()) ? 1 : 0), 0, saubererBeat({ text: a.frage, bild: { art: 'icon', icon: '💬', icons: ['👇'], effekt: 'puls' } })); // die Bitte zum Teilen bleibt ganz am Ende
  if (!a.teilen.test(ende)) szenen.push(saubererBeat({ text: a.bitte, bild: { art: 'icon', icon: '📲', icons: ['❤️'], effekt: 'zeigt' } }));
  return szenen;
}

// Deutsch schreibt 18.000 und 2,5, Englisch 18,000 und 2.5
const zahlenIn = (t, sprache = 'de') => (String(t).match(/\d+(?:[.,]\d+)*/g) || []).map(z => (sprache === 'en' ? z.replace(/,(?=\d{3}(\D|$))/g, '') : z.replace(/\.(?=\d{3}(\D|$))/g, '')).replace(',', '.').replace(/\.0+$/, ''));
const WORTE = {
  de: { 1: 'ein', 2: 'zwei', 3: 'drei', 4: 'vier', 5: 'fünf', 6: 'sechs', 7: 'sieben', 8: 'acht', 9: 'neun', 10: 'zehn' },
  en: { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten' },
};
// Zahlen, die in keiner Quelle stehen (weder als Ziffer noch als Wort).
export function unbelegteZahlen(szene, quelltext, sprache = 'de') {
  const da = new Set(zahlenIn(quelltext, sprache)), klein = quelltext.toLowerCase();
  const gezeigt = szene.typ === 'zahl' ? [szene.wert] : szene.typ === 'balken' ? szene.werte.map(w => w.wert) : szene.bild?.art === 'zahl' ? [szene.bild.wert] : [];
  return [...new Set([...[szene.text, szene.titel, szene.marke].flatMap(x => zahlenIn(x || '', sprache)), ...gezeigt.map(String)])]
    .filter(z => !da.has(z) && !(WORTE[sprache][z] && new RegExp(`(^|[^a-zäöüß])${WORTE[sprache][z]}${sprache === 'en' ? '(?![a-z])' : ''}`).test(klein)));
}

const alsEinfachesBild = s => saubereSzene({ typ: 'bild', text: s.text, titel: /\d/.test(s.titel) ? '' : s.titel, icon: s.icon });

const ohneZahl = s => (['zahl', 'kurve', 'kalender'].includes(s.bild?.art) ? { ...s, bild: null } : s);

// Bringt ein Thema in die Sprache des Videos, zum Beispiel ein deutsch eingetipptes Thema für ein englisches Video.
async function uebersetzeThema(einstellungen, thema, sprache, melde) {
  if ((thema.sprache || (thema.suchbegriff ? 'de' : null)) === sprache || (sprache === 'de' && !thema.sprache)) return thema;
  melde('Übersetze das Thema …');
  const ziel = sprache === 'en' ? 'natural American English' : 'natürliches Deutsch';
  const r = await frageKI(einstellungen, [{ role: 'system', content: 'You translate video topics. You answer only with JSON.' }, { role: 'user', content: `Translate into ${ziel}. Keep the meaning exactly. If it already is in that language, only fix mistakes.
"suchbegriff" is the 2 to 4 word search term (Wikipedia article name if possible) for this topic, in the same target language.
Answer exactly like this: {"thema":"...","suchbegriff":"...","hook":"...","idee":"..."}   (hook and idee: "" if they are empty)
TOPIC: ${JSON.stringify({ thema: thema.thema, hook: thema.hook || '', idee: thema.idee || '' })}` }], { temperatur: 0 });
  const d = r.daten || {}; if (!kurz(d.thema, 160)) throw new Error('Das Thema ließ sich nicht übersetzen. Bitte noch einmal versuchen.');
  return { ...thema, sprache, thema: kurz(d.thema, 160), suchbegriff: kurz(d.suchbegriff, 60), hook: kurz(d.hook, 200), idee: kurz(d.idee, 300) };
}

// Kleine KIs liefern oft alle Hashtags in einem einzigen Text, zum Beispiel "#yawn #facts".
const sauberHashtags = h => [...new Set([h].flat().flatMap(x => String(x ?? '').split(/[#,;\s]+/)).map(x => x.replace(/[^\p{L}\p{N}_]/gu, '')).filter(Boolean))].slice(0, 5).map(x => `#${x}`);

// Schreiben, Fakten prüfen, aufräumen. Der Power-Stil entsteht in schreiber.js, der ruhige Stil mit einem einzigen Auftrag.
async function schreibeUndPruefe(einstellungen, { auftrag, thema, idee, hook, suchbegriff, quellen, zeichen, sprache, power, werbung = false, mehrQuellen, art, nurMitGrund = false }, melde) {
  const unbelegt = (s, text) => unbelegteZahlen(s, text, sprache), system = { role: 'system', content: SYSTEM[sprache] };
  const saeubern = power ? saubererBeat : saubereSzene, mindestens = power ? MIN_POWER : MIN_SZENEN;
  let szenen = [], r = null;
  if (power) ({ szenen, ...r } = await schreibePower(einstellungen, { thema, idee, hook, quellen, suchbegriff, zeichen, sprache, werbung, mindestens, mehrQuellen, art, nurMitGrund }, melde));
  else {
    melde('KI schreibt das Drehbuch …');
    for (let versuch = 0; versuch < 2 && szenen.length < mindestens; versuch++) {
      const a = await frageKI(einstellungen, [system, { role: 'user', content: auftrag }], { temperatur: 0.6, start: versuch });
      szenen = (Array.isArray(a.daten?.szenen) ? a.daten.szenen : []).map(saeubern).filter(Boolean).slice(0, MAX_SZENEN);
      r = { anbieter: a.anbieter, modell: a.modell, beschreibung: a.daten?.beschreibung, hashtags: a.daten?.hashtags };
    }
    if (szenen.length < mindestens) throw new Error('Die KI hat kein brauchbares Drehbuch geliefert. Bitte noch einmal versuchen.');
  }

  melde(power ? 'Zweite KI prüft jede Zeile gegen die Quellen …' : 'Zweite KI prüft die Fakten …');
  const quelltext = `${thema} ${quellen.map(q => `${q.titel} ${q.inhalt}`).join(' ')}`; // Zahlen aus dem Thema selbst sind gewollt
  const offen = [...new Set(szenen.flatMap(s => unbelegt(s, quelltext)))];
  let geprueft = false;
  try {
    if (power) {
      // Kleine KIs geben auf „Prüfe alles“ gern eine leere Liste zurück. Ein Urteil je Nummer füllen sie aus.
      const d = (await frageKI(einstellungen, [system, { role: 'user', content: zeilenPrompt(szenen, quellen, zeichen, offen, sprache, werbung) }], { temperatur: 0, lieberNicht: r.anbieter, nichtModell: r.modell })).daten;
      const u = nachUrteil(szenen, d, sprache, werbung, mindestens); geprueft = u.geprueft; szenen = u.szenen; if (u.geaendert) melde(`${u.geaendert === 1 ? 'Eine Zeile' : `${u.geaendert} Zeilen`} verbessert …`);
    } else {
    const p = await frageKI(einstellungen, [system, { role: 'user', content: pruefPrompt(szenen, quellen, zeichen, offen, sprache, null, werbung) }], { temperatur: 0, lieberNicht: r.anbieter, nichtModell: r.modell });
    const urteile = Array.isArray(p.daten?.pruefung) ? p.daten.pruefung : [];
    geprueft = urteile.length > 0;
    szenen = szenen.map((s, nr) => {
      const u = urteile.find(x => x?.nr != null && +x.nr === nr);
      if (!u) return s;
      const neu = kurz(u.neu, 260), besser = power && s.bild?.art === 'icon' && istEmoji(String(u.icon ?? '')) ? { ...s, bild: { ...s.bild, icon: emoji(u.icon) } } : s, mit = neu && neu.length > 8 && !redetUeberText(neu) ? saeubern({ ...besser, text: neu }) || besser : besser;
      return u.grafik_ok !== false ? mit : power ? ohneZahl(mit) : alsEinfachesBild(mit);
    });
    }
    if (power && !geprueft) {
      melde('Die Prüfung kam leer zurück, die KI sucht nur noch Schreibfehler …');
      const k = await frageKI(einstellungen, [system, { role: 'user', content: korrekturPrompt(szenen, sprache) }], { temperatur: 0, lieberNicht: r.anbieter, nichtModell: r.modell });
      szenen = korrigiert(szenen, k.daten?.zeilen) || szenen;
    }
  } catch (e) { melde(`Faktenprüfung übersprungen: ${e.message}`); }

  // Zum Schluss liest der Chef den ganzen Text und tauscht, was keinen Sinn ergibt.
  let chef = null;
  if (power && !werbung) ({ szenen, chef } = await chefPruefung({ szenen, thema, sprache, art, quelltext, mindestens, frage: text => frageKI(einstellungen, [system, { role: 'user', content: text }], { temperatur: 0.2, nichtModell: r.modell, start: 1 }), neueBilder: s => schlauereBilder(s, sprache) }, melde));

  // Ein zweites Paar Augen für die Bilder. Mit nur 50 Anfragen am Tag (OpenRouter) lässt der Bot das weg, außer der Nutzer hat sich über Bilder beschwert.
  if (power && (vielFrei(einstellungen) || bilderGestoert())) try {
    melde('Zweite KI schaut, ob die Bilder zum Text passen …');
    szenen = bildUrteil(szenen, (await frageKI(einstellungen, [system, { role: 'user', content: bildFrage(szenen) }], { temperatur: 0, nichtModell: r.modell, start: 1 })).daten);
  } catch (e) { melde(`Bildprüfung übersprungen: ${e.message}`); }

  if (power && !werbung) szenen = mitStar(szenen, thema, sprache);
  // Verbotene Werbesätze und erfundene Zahlen fliegen raus, auch wenn beide KIs sie stehen lassen.
  if (werbung) szenen = szenen.filter(s => !verboten(ohneStern(s.text), sprache).length && !unbelegt(s, quelltext).length);
  // Grafiken mit Zahlen, die nirgends belegt sind, werden zu einem einfachen Bild. Im Text bleiben sie als Warnung sichtbar.
  if (power) szenen = ohneLeere(mitAufruf(szenen.map(s => (s.bild?.art === 'zahl' && unbelegt({ ...s, text: '' }, quelltext).length ? ohneZahl(s) : s)), sprache, werbung));
  if (power) szenen = mitZwischenruf(strenger(szenen, sprache), sprache);
  else szenen = szenen.map(s => (['zahl', 'balken'].includes(s.typ) && unbelegt({ ...s, text: '', titel: '' }, quelltext).length ? alsEinfachesBild(s) : s));
  szenen = szenen.map((s, i) => ({ ...s, warnung: unbelegt(s, quelltext), ...(power ? {} : { typ: i === 0 && s.typ === 'bild' ? 'hook' : s.typ }) }));
  return {
    thema, sprache, szenen, geprueft, ...(chef ? { chef } : {}), ...(power ? { stil: 'power' } : {}), ...(r.ohneGrund ? { ohneGrund: true } : {}),
    ...(r.stimmung ? { stimmung: r.stimmung } : {}), beschreibung: kurz(r.beschreibung, 300) || thema,
    hashtags: sauberHashtags([r.hashtags].flat().some(Boolean) ? r.hashtags : suchworte(suchbegriff || thema).toLowerCase().split(' ').slice(0, 3).concat(sprache === 'en' ? 'facts' : 'wissen')), // manchmal vergisst die KI sie
    quellen: quellen.map(q => ({ titel: q.titel, url: q.url })),
    woerter: szenen.reduce((n, s) => n + s.text.split(/\s+/).length, 0), ziel: WOERTER_ZIEL,
  };
}

const sauberePost = (r, sprache, art) => ({ ...r, beschreibung: `${kurz(r.beschreibung, 300) || r.thema}${r.erfunden ? (sprache === 'en' ? ' (Fictional story)' : ' (Erfundene Geschichte)') : ''}`, hashtags: sauberHashtags([r.hashtags].flat().some(Boolean) ? r.hashtags : art === 'wahr' ? ['truestory', 'history'] : art === 'film' ? ['story', 'animation', sprache === 'en' ? 'storytime' : 'geschichte'] : art === 'geschichte' ? ['story', sprache === 'en' ? 'whatwouldyoudo' : 'waswürdestdutun'] : ['motivation', sprache === 'en' ? 'discipline' : 'disziplin']), woerter: r.szenen.reduce((n, s) => n + s.text.split(/\s+/).length, 0), ziel: WOERTER_ZIEL });
// vorgabe.art: erklaerung (Standard), wahr, geschichte oder motivation. Die letzten beiden sind erfunden und brauchen keine Quellen, siehe arten.js.
export async function schreibeSkript(einstellungen, vorgabe, melde = () => {}) {
  if (vorgabe.spec) { const r = await (await import('./film/nachplan.js')).filmNachBeschreibung(einstellungen, vorgabe.spec, !!vorgabe.mitKI, videoSprache(einstellungen), melde); return sauberePost(r, r.sprache, 'film'); } // Der Nutzer hat genau beschrieben, was er will
  if (vorgabe.art === 'wahr' || vorgabe.art === 'film' && vorgabe.thema) { // Über echte Kriege erfindet der Bot nichts, auch nicht im Zeichentrick
    const W = await import('./film/wahre.js'); if (!vorgabe.thema || (vorgabe.art === 'film' ? W.istWeltkrieg : W.istKriegsthema)(vorgabe.thema)) { const sprache = videoSprache(einstellungen); return sauberePost(await (await import('./film/kriegstext.js')).schreibeKrieg(einstellungen, vorgabe, sprache, melde, { sammleQuellen, uebersetze: uebersetzeThema }), sprache, 'wahr'); }
  }
  if (vorgabe.art === 'film') { const sprache = videoSprache(einstellungen); return sauberePost(await (await import('./film/geschichten.js')).schreibeFilm(einstellungen, vorgabe.thema || '', sprache, melde), sprache, 'film'); }
  if (['geschichte', 'motivation'].includes(vorgabe.art)) { const sprache = videoSprache(einstellungen); return sauberePost(await (await import('./arten.js')).schreibeArt(einstellungen, vorgabe.art, vorgabe.thema, sprache, melde), sprache, vorgabe.art); }
  const sprache = videoSprache(einstellungen), thema = await uebersetzeThema(einstellungen, vorgabe, sprache, melde), power = einstellungen.videoStil !== 'ruhig', art = vorgabe.art;
  const quellen = await sammleQuellen(einstellungen, thema, sprache, melde), zeichen = einstellungen.schluessel.groq ? 4500 : 9000; // Groq erlaubt nur 8.000 Token pro Minute
  const mehrQuellen = () => sucheText(einstellungen, sprache === 'en' ? `${thema.thema} the real reason why, researchers explain` : `${thema.thema} der wahre Grund, Forscher erklären`, 3);
  return schreibeUndPruefe(einstellungen, { auftrag: power ? '' : skriptPrompt(thema, quellen, zeichen, sprache), thema: thema.thema, idee: thema.idee, hook: thema.hook, suchbegriff: thema.suchbegriff, quellen, zeichen, sprache, power, mehrQuellen, art, nurMitGrund: !!vorgabe.nurMitGrund }, melde).then(r => (art ? { ...r, art } : r));
}

// Werbetext für ein Produkt aus der Produktsuche. Die Kennzeichnung kommt von der App, nicht von der KI, damit sie nie fehlt.
const KENNZEICHEN = land => (['DE', 'AT', 'CH'].includes(land) ? 'Werbung' : '#ad');
export async function schreibeWerbetext(einstellungen, p, melde = () => {}) {
  const sprache = videoSprache(einstellungen), land = p.land || landVon(einstellungen), zeichen = einstellungen.schluessel.groq ? 4500 : 7000;
  melde('Lese nach, was das Produkt wirklich kann …');
  const quellen = p.us ? [{ titel: `TikTok Shop USA: ${p.us.titel}`, url: p.us.url, inhalt: p.us.titel }] : [];
  let gefunden = [], problem = null;
  try { gefunden = (await suche(einstellungen, `${p.shopbegriff || p.name} ${sprache === 'en' ? 'review features how it works' : 'Test Funktionen Erfahrungen'}`, { max: 4, land: sprache === 'en' ? 'US' : land })).filter(q => (q.inhalt || '').length > 300 && kommtVor(p.name, `${q.titel} ${q.inhalt}`)); } catch (e) { problem = e; }
  if (!gefunden.length) throw problem || new Error('Zu diesem Produkt habe ich keine genaue Beschreibung gefunden. Ohne Quelle würde die KI Eigenschaften erfinden, darum schreibe ich nichts.');
  quellen.push(...gefunden);
  const text = await schreibeUndPruefe(einstellungen, { thema: p.name, hook: p.hook, quellen, zeichen, sprache, power: true, werbung: true }, melde);
  const sauber = verboten(text.beschreibung, sprache).length ? p.name : text.beschreibung;
  return { ...text, werbung: true, beschreibung: `${KENNZEICHEN(land)} | ${sauber}` };
}

// Für die Stimme: Abkürzungen und Zeichen so schreiben, wie man sie spricht. Die Untertitel behalten den Originaltext.
export function sprechbar(text, sprache = 'de') {
  const t = sprache === 'en'
    ? text.replace(/\be\.\s?g\./gi, 'for example').replace(/\bi\.\s?e\./gi, 'that is').replace(/\betc\./gi, 'and so on').replace(/\bvs\.?(?=\s)/gi, 'versus').replace(/\s&\s/g, ' and ')
      .replace(/(\d)\s?°\s?C/g, '$1 degrees Celsius').replace(/(\d)\s?°\s?F/g, '$1 degrees Fahrenheit').replace(/(\d)\s?°/g, '$1 degrees').replace(/(\d)\s?%/g, '$1 percent').replace(/(\d)\s?km\/h/g, '$1 kilometers per hour').replace(/(\d)\s?mph\b/g, '$1 miles per hour')
      .replace(/(\d),(?=\d{3}(\D|$))/g, '$1')
    : text.replace(/z\.\s?B\./g, 'zum Beispiel').replace(/d\.\s?h\./g, 'das heißt').replace(/\bca\./g, 'circa').replace(/\busw\./g, 'und so weiter')
      .replace(/(\d)\s?°\s?C/g, '$1 Grad').replace(/(\d)\s?°/g, '$1 Grad').replace(/(\d)\s?%/g, '$1 Prozent').replace(/(\d)\s?km\/h/g, '$1 Kilometer pro Stunde')
      .replace(/(\d)\.(?=\d{3}(\D|$))/g, '$1');
  return t.replace(/[„“”"»«()]/g, '').replace(/\s[–—-]\s/g, ', ').replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').replace(/\s+/g, ' ').trim();
}
