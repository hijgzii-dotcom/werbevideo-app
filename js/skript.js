// Schreibt das Drehbuch für ein Erklärvideo: erst nachlesen, dann schreiben, dann von einer zweiten KI prüfen lassen.
import { themenLand, videoSprache } from './laender.js';
import { frageKI } from './ki.js';
import { suche, wichtigsteStellen } from './suche.js';
import { saetzeVon } from './sprechtext.js';
import { LEUTE_POSEN as POSEN } from './leute.js';
import { ORT_NAMEN } from './orte.js';

export const TYPEN = ['hook', 'bild', 'vergleich', 'ablauf', 'zahl', 'balken', 'menge', 'figur', 'kurve', 'schluss'];
const MIN_SZENEN = 4, MAX_SZENEN = 8, WOERTER_ZIEL = 75;

// Wikipedia ist gratis und ohne Schlüssel lesbar.
async function leseWikipedia(begriff, sprache) {
  const p = new URLSearchParams({ origin: '*', format: 'json', action: 'query', generator: 'search', gsrsearch: begriff, gsrlimit: '4', prop: 'extracts|info', inprop: 'url', explaintext: '1', exlimit: 'max', exintro: '1' });
  const r = await fetch(`https://${sprache}.wikipedia.org/w/api.php?${p}`);
  if (!r.ok) throw new Error(`Wikipedia ${r.status}`);
  return Object.values((await r.json()).query?.pages || {}).sort((a, b) => a.index - b.index)
    .map(s => ({ titel: `Wikipedia: ${s.title}`, url: s.fullurl, inhalt: s.extract || '' })).filter(s => s.inhalt.length > 150);
}

async function sammleQuellen(einstellungen, thema, sprache, melde) {
  const quellen = [];
  melde('Lese nach, was zum Thema stimmt …');
  try { quellen.push(...(await suche(einstellungen, `${thema.thema} ${sprache === 'en' ? 'explained' : 'einfach erklärt'}`, { max: 3, land: themenLand(einstellungen) })).filter(q => (q.inhalt || '').length > 400)); } catch (e) { melde(`Suche übersprungen: ${e.message}`); }
  try { quellen.push(...(await leseWikipedia(thema.suchbegriff || thema.thema, sprache)).slice(0, 3)); } catch (e) { melde(`Wikipedia übersprungen: ${e.message}`); }
  if (!quellen.length) throw new Error('Zu diesem Thema habe ich keine Quellen gefunden. Nimm bitte ein anderes Thema.');
  return quellen;
}

const SYSTEM = {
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

const quellenText = (quellen, zeichen) => quellen.map((q, i) => `[${i}] ${q.titel}\n${wichtigsteStellen(q.inhalt, zeichen)}`).join('\n\n');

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
${quellenText(quellen, zeichen)}`;
}

// ---------- Stil „Power": viele kurze, laute Szenen
const EFFEKTE = ['puls', 'stampft', 'waechst', 'klingelt', 'dreht', 'zeigt'], STIMMEN = ['laut', 'jammern', 'leise', 'staunt', 'frage'];
const MIN_POWER = 9, MAX_POWER = 24;

function powerPrompt(thema, quellen, zeichen, sprache) {
  const en = sprache === 'en';
  return `Schreib ein schnelles, mitreißendes TikTok-Video mit 40 bis 50 Sekunden zum Thema: ${thema.thema}
Idee: ${thema.idee || '-'}
Vorschlag für den Anfang: ${thema.hook || '-'}

Ein Sprecher redet wie ein aufgeregter Freund, der dir etwas Verrücktes erzählt. Es klingt nie nach Werbung und nie nach Schulbuch. Kurze, starke Sätze, direkt an "${en ? 'you' : 'du'}". Jede Szene zeigt groß genau das, was er sagt.
Schreib 16 bis 20 Szenen mit zusammen 85 bis 115 Wörtern. Pro Szene 2 bis 9 Wörter, ganz selten bis 12. Jeder Satz endet mit Punkt, Ausrufezeichen oder Fragezeichen.
Setz in jeder Szene das wichtigste Wort zwischen Sternchen, zum Beispiel: "${en ? 'Your body gets *used* to it.' : 'Dein Körper *gewöhnt* sich daran.'}" Nur 1 Betonung pro Satz, höchstens 2 Wörter.
Schreib für Leute, die noch nie von dem Thema gehört haben: nur einfache Alltagswörter, keine Fachwörter, keine Abkürzungen (nicht "CTA"), keine Klammern, keine Emojis im Text. Fang nicht mit ${en ? '"Hello" oder "Did you know"' : '"Hallo" oder "Wusstest du"'} an.

Aufbau:
1. Die ersten 3 Szenen sind ein Moment aus dem Alltag, den jeder kennt, zum Beispiel: "${en ? 'You know *this?* You walk into the kitchen. And then … *nothing!*' : 'Kennst du *das?* Du gehst in die Küche. Und dann … *nichts!*'}" Szene 1 hat höchstens 7 Wörter. Keine Werbesprüche wie "${en ? 'This door deletes your memory!' : 'Diese Tür löscht dein Gedächtnis!'}", kein "Willst du ...?". Danach kommt die verrückte Erklärung.
   Jede Szene bringt etwas Neues und Genaues. Leere Sätze wie "Timing ist alles" oder "Es ist einfacher, als du denkst" sind verboten.
2. Schritt für Schritt erklären, was passiert und warum. Dazwischen eine überraschende Wendung ("${en ? 'But here is the *catch.*' : 'Aber jetzt kommt der *Haken.*'}").
3. Es ist ein Gespräch: 2 bis 3 Mal ruft der Zuschauer etwas dazwischen, als eigene Szene in Anführungszeichen, 2 bis 6 Wörter, mit "stimme":"frage" und "bild":{"art":"figur","pose":"wundert"}, zum Beispiel "${en ? '“Wait, what? The *door?*”' : '„Hä, was? Die *Tür?*“'}". Die nächste Szene antwortet ihm direkt: "${en ? 'Yes! The *door!* I know, it sounds crazy.' : 'Ja! Die *Tür!* Ich weiß, das klingt verrückt.'}"
   Nach einer trockenen Tatsache kommt sofort eine Reaktion, die sie groß macht ("${en ? 'That is how *much* one door can do!' : 'So viel macht eine einzige *Tür* aus!'}").
   Höchstens einmal ein typischer Gedanke als erfundenes Zitat in ${en ? '“…”' : '„…“'} mit "stimme":"jammern", danach eine laute Antwort. Niemals Zitate von echten Personen.
4. Vorletzter Teil: ein Satz, der motiviert und zum Thema passt.
5. Ganz am Ende: eine Frage, die man in die Kommentare schreibt, und die Bitte, das Video mit jemandem zu teilen, der das hören muss.

"stimme" ist "laut" (normal), "staunt" (Fragen), "leise" (Geheimnis, höchstens einmal), "frage" (nur der Zuschauer) oder "jammern" (nur der Gedanke).
Zu jeder Szene gehört ein "bild". Es zeigt genau das Ding oder die Handlung, von der der Satz spricht (Tippen = ⌨️, nicht 📌). Wechsle ständig ab, nie zweimal hintereinander das gleiche:
- Symbol, 1 Emoji groß, bis zu 2 klein: {"art":"icon","icon":"🧠","icons":["⚡"],"effekt":"puls"}   effekt: ${EFFEKTE.map(e => `"${e}"`).join(', ')}
- Gezeichnete Person an einem Ort, für etwa die Hälfte der Szenen: {"art":"figur","pose":"geht","ort":"kueche"}   Sie tut genau das, was der Satz sagt.
  pose: "steht", "geht", "rennt", "sitzt", "schlaeft", "denkt", "zeigt", "haelt" (dazu "haelt":"🔑", genau 1 Emoji in der Hand), "handy", "erschrickt", "muede", "jubelt", "schreit", "wundert"; nur bei Training auch "liegestuetz", "zittert" (mit "staerke" 0 bis 10 für die Muskeln)
  ort: ${ORT_NAMEN.map(o => `"${o}"`).join(', ')}   ("flur" hat eine Tür, die aufgeht, "kopf" ist das Innere vom Gehirn). Der Ort passt zum Satz und bleibt gleich, solange die Geschichte dort spielt. Passt keiner, lass "ort" weg.
- Zahl aus den Quellen, die im selben Satz gesagt wird, größer als 3: {"art":"zahl","wert":70,"einheit":"%"}
- Kalender, der Tage hochzählt: {"art":"kalender","tage":30}
- Verlauf: {"art":"kurve","form":"abflachend","icon":"💪"}   form: "abflachend", "steigend", "fallend"
- Farbtafeln, wenn die Szene aus genau 3 Sätzen mit je 1 bis 2 Wörtern besteht: {"art":"tafeln"}
- Zettel für 3 kurze Tipps oder Punkte: {"art":"liste"}
Benutze mindestens 3 verschiedene Arten und nimm Emojis, die Gegenstände zeigen.

Antworte exakt so: {"szenen":[{"text":"${en ? 'Your brain *shuts* down!' : 'Dein Gehirn schaltet *ab!*'}","stimme":"laut","bild":{"art":"icon","icon":"🧠","icons":["💤"],"effekt":"klingelt"}}, ...],"beschreibung":"${en ? 'text for the TikTok post, 1 to 2 sentences' : 'Text für den TikTok-Beitrag, 1 bis 2 Sätze'}","hashtags":["${en ? '#facts' : '#wissen'}","#..."]}

QUELLEN:
${quellenText(quellen, zeichen)}`;
}

function pruefPrompt(szenen, quellen, zeichen, offen, maengel = null) {
  return `Prüfe dieses Drehbuch streng gegen die Quellen. Gib für jede Szene an, ob alles stimmt, was gesagt und gezeigt wird.
Wenn etwas falsch ist, übertrieben ist oder nicht in den Quellen steht: ok = false und schreib in "neu" einen richtigen Satz mit ähnlicher Länge. Sonst neu = null.
Verbessere auch Rechtschreibung und Grammatik über "neu". Fragen, Aufforderungen an die Zuschauer, Motivation und erfundene Gedanken in Anführungszeichen sind in Ordnung. Sternchen (*Wort*) markieren die Betonung, behalte sie.
grafik_ok = false, wenn Zahlen, Namen oder Reihenfolge in der Grafik falsch sind.
${maengel ? `Prüfe außerdem streng, ob ein gelangweilter Zuschauer dranbleibt. ok = false und einen besseren, genauso kurzen Satz in "neu" (nur mit Fakten aus den Quellen) gibt es auch, wenn ein Satz nichts Genaues sagt, etwas wiederholt oder ein Fachwort enthält.
"icon": Zeigt das Symbol nicht das Ding, von dem der Satz spricht, dann ein passenderes Emoji, sonst null.
${maengel.length ? `Diese Fehler habe ich schon gefunden, sie MÜSSEN in "neu" behoben sein:\n${maengel.map(m => `- Szene ${m.nr}: ${m.was}`).join('\n')}` : ''}` : ''}
${offen.length ? `Diese Zahlen habe ich in den Quellen nicht gefunden, prüfe sie besonders: ${offen.join(', ')}.` : ''}
Antworte exakt so: {"pruefung":[{"nr":0,"ok":true,"neu":null,"grafik_ok":true${maengel ? ',"icon":null' : ''}}]}

DREHBUCH:
${JSON.stringify(szenen.map((s, nr) => ({ nr, ...s })))}

QUELLEN:
${quellenText(quellen, zeichen)}`;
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
  const symbol = { art: 'icon', icon: emoji(b.icon), icons, effekt: EFFEKTE.includes(b.effekt) ? b.effekt : 'puls' }; let bild = symbol;
  if (b.art === 'figur') {
    const haelt = istEmoji(String(b.haelt ?? '')) ? emoji(b.haelt) : null, pose = POSEN.includes(b.pose) ? b.pose : 'steht';
    bild = { art: 'figur', pose: haelt && pose === 'steht' ? 'haelt' : pose === 'haelt' && !haelt ? 'zeigt' : pose, staerke: Math.max(0, Math.min(10, zahl(b.staerke) ?? 2)) };
    if (ORT_NAMEN.includes(b.ort)) bild.ort = b.ort; if (haelt && bild.pose === 'haelt') bild.haelt = haelt;
  }
  else if (b.art === 'zahl') bild = !zahlGesagt(zahl(b.wert), text) ? null : { art: 'zahl', wert: zahl(b.wert), einheit: kurz(b.einheit, 10) };
  else if (b.art === 'kalender') bild = { art: 'kalender', tage: Math.max(1, Math.min(9999, Math.round(zahl(b.tage) ?? 30))) };
  else if (b.art === 'kurve' && ['abflachend', 'steigend', 'fallend'].includes(b.form)) bild = { art: 'kurve', form: b.form, icon: b.icon ? emoji(b.icon) : '' };
  else if (['tafeln', 'liste'].includes(b.art)) { const n = saetzeVon(text).length; bild = n > 1 && n < 5 ? { art: b.art } : null; } // sonst füllt der Text das ganze Bild
  return { text, stimme: STIMMEN.includes(s.stimme) ? s.stimme : 'laut', bild };
}
// Eine große Zahl im Bild ergibt nur Sinn, wenn der Satz sie auch nennt („Level up!“ mit einer 1 daneben verwirrt nur).
const ZAHLWORT = /zig|ßig|hundert|tausend|million|milliard|hälfte|viertel|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|billion|half|quarter/i;
const zahlGesagt = (wert, text) => wert != null && (wert > 3 || !Number.isInteger(wert)) && (['de', 'en'].some(l => zahlenIn(text, l).includes(String(wert)) || new RegExp(`(^|[^a-zäöüß])${WORTE[l][wert] || '#'}`, 'i').test(text)) || (wert > 10 && ZAHLWORT.test(text)));
// Szenen ganz ohne Bild wirken leer. Ab 4 Wörtern spricht dort eine Figur, nie zweimal hintereinander in derselben Haltung.
function ohneLeere(szenen) {
  szenen.forEach((s, i) => {
    if (s.bild || s.text.split(/\s+/).length < 4) return;
    const daneben = [szenen[i - 1], szenen[i + 1]].map(x => x?.bild?.pose);
    s.bild = { art: 'figur', pose: (s.stimme === 'staunt' ? ['steht', 'zeigt', 'erschrickt'] : ['zeigt', 'steht', 'schreit']).find(p => !daneben.includes(p)), staerke: 2 };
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
  de: /timing ist alles|einfacher,? als du denkst|das ist erst der anfang|du wirst (es )?nicht glauben|es kommt darauf an|bleib dran|schau bis zum ende|heb dein .* auf|das ändert alles|das ist der schlüssel/i,
  en: /timing is everything|this (video )?will change your life|(easier|simpler) than you think|just the beginning|you won.t believe|it (all )?depends|stay tuned|watch (un)?till the end|level up|game.?changer|changes everything|that.s the key|take it to the next level/i,
};
const FLAUER_ANFANG = { de: /^(hallo|hey|hi|willst du|möchtest du|wusstest du|heute)(?![a-zäöüß])/i, en: /^(hello|hey|hi|want|do you want|did you know|today|introducing|in this video|welcome)\b/i };
const BEKANNT = /^(USA?|UK|EU|TV|DNA|OK|AM|PM|UV|3D|KI|AI|NASA|NOT|NO|YES|ALL|YOU|NOW|STOP|NIE|JA|NEIN|DU|WOW)$/, ohneStern = t => t.replace(/\*/g, ''), woerterIn = t => ohneStern(t).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w));
export function textMaengel(szenen, sprache) {
  const liste = [], gesehen = new Map();
  szenen.forEach((s, nr) => {
    const text = ohneStern(s.text), n = woerterIn(text).length, sag = was => liste.push({ nr, was });
    if (nr === 0 && n > 8) sag(`Der erste Satz hat ${n} Wörter, erlaubt sind 7.`);
    if (nr === 0 && FLAUER_ANFANG[sprache].test(text.replace(/^[^\p{L}]+/u, ''))) sag('Der Anfang ist langweilig. Fang mit einer überraschenden Behauptung an.');
    if (LEERE_SAETZE[sprache].test(text)) sag('Leerer Satz. Sag stattdessen etwas Genaues.');
    const abk = (text.match(/(?<![\p{L}\p{N}])\p{Lu}{2,4}s?(?![\p{L}\p{N}])/gu) || []).filter(w => !BEKANNT.test(w));
    if (abk.length && /\p{Ll}{2}/u.test(text)) sag(`"${abk[0]}" versteht nicht jeder. Sag es mit einfachen Wörtern.`);
    if (n > 14 && !['tafeln', 'liste'].includes(s.bild?.art)) sag(`${n} Wörter sind zu viel, höchstens 12.`);
    const gleich = woerterIn(text.toLowerCase()).map(w => w.replace(/[^\p{L}\p{N}]/gu, '')).join(' ');
    if (gesehen.has(gleich)) sag(`Wiederholt Szene ${gesehen.get(gleich)}. Sag etwas Neues.`); else gesehen.set(gleich, nr);
  });
  return liste;
}
// Was die KI trotzdem stehen lässt: leere und doppelte Sätze fallen weg, gleiche Bilder hintereinander werden getauscht.
export function strenger(szenen, sprache) {
  const doppelt = new Set(textMaengel(szenen, sprache).filter(m => m.was.startsWith('Wiederholt')).map(m => m.nr)); let uebrig = szenen.length;
  const gut = szenen.filter((s, i) => !(i > 0 && uebrig > MIN_POWER && ((doppelt.has(i) && s.stimme !== 'frage') || (LEERE_SAETZE[sprache].test(ohneStern(s.text)) && saetzeVon(s.text).length === 1)) && uebrig--));
  const bildName = s => s?.bild && (s.bild.art === 'icon' ? s.bild.icon : s.bild.art === 'figur' ? s.bild.pose : s.bild.art);
  gut.forEach((s, i) => {
    if (i === 0 || !s.bild || bildName(s) !== bildName(gut[i - 1])) return;
    const pose = ['zeigt', 'steht', 'denkt', 'schreit'].find(p => p !== s.bild.pose && p !== bildName(gut[i + 1]));
    s.bild = { art: 'figur', pose, staerke: s.bild.staerke ?? 2, ...(s.bild.ort ? { ort: s.bild.ort } : {}) };
  });
  return gut;
}

// Ohne Aufruf am Ende fehlt das Wichtigste für Kommentare und geteilte Videos.
const AUFRUF = {
  de: { kommentar: /kommentar/, teilen: /teil|schick/, frage: 'Was denkst *du?* Schreib es in die *Kommentare!*', bitte: 'Und *teile* das mit jemandem, der das hören *muss!*' },
  en: { kommentar: /comment/, teilen: /share|send/, frage: 'What do *you* think? Write it in the *comments!*', bitte: 'And *share* this with someone who *needs* to hear it!' },
};
function mitAufruf(szenen, sprache) {
  const ende = szenen.slice(-3).map(s => s.text.toLowerCase()).join(' '), a = AUFRUF[sprache];
  if (!a.kommentar.test(ende)) szenen.push(saubererBeat({ text: a.frage, bild: { art: 'icon', icon: '💬', icons: ['👇'], effekt: 'puls' } }));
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

export async function schreibeSkript(einstellungen, vorgabe, melde = () => {}) {
  const sprache = videoSprache(einstellungen), thema = await uebersetzeThema(einstellungen, vorgabe, sprache, melde), unbelegt = (s, text) => unbelegteZahlen(s, text, sprache);
  const quellen = await sammleQuellen(einstellungen, thema, sprache, melde);
  const zeichen = einstellungen.schluessel.groq ? 1800 : 5000;
  const quelltext = `${thema.thema} ${quellen.map(q => `${q.titel} ${q.inhalt}`).join(' ')}`; // Zahlen aus dem Thema selbst sind gewollt

  melde('KI schreibt das Drehbuch …');
  const power = einstellungen.videoStil !== 'ruhig', saeubern = power ? saubererBeat : saubereSzene, mindestens = power ? MIN_POWER : MIN_SZENEN;
  let szenen = [], r = null;
  for (let versuch = 0; versuch < 2 && szenen.length < mindestens; versuch++) {
    r = await frageKI(einstellungen, [{ role: 'system', content: SYSTEM[sprache] }, { role: 'user', content: (power ? powerPrompt : skriptPrompt)(thema, quellen, zeichen, sprache) }], { temperatur: power ? 0.8 : 0.6, start: versuch });
    szenen = (Array.isArray(r.daten?.szenen) ? r.daten.szenen : []).map(saeubern).filter(Boolean).slice(0, power ? MAX_POWER : MAX_SZENEN);
  }
  if (szenen.length < mindestens) throw new Error('Die KI hat kein brauchbares Drehbuch geliefert. Bitte noch einmal versuchen.');

  melde(power ? 'Zweite KI prüft Fakten und langweilige Sätze …' : 'Zweite KI prüft die Fakten …');
  const offen = [...new Set(szenen.flatMap(s => unbelegt(s, quelltext)))];
  let geprueft = false;
  try {
    const p = await frageKI(einstellungen, [{ role: 'system', content: SYSTEM[sprache] }, { role: 'user', content: pruefPrompt(szenen, quellen, zeichen, offen, power ? textMaengel(szenen, sprache) : null) }], { temperatur: 0, lieberNicht: r.anbieter, nichtModell: r.modell });
    const urteile = Array.isArray(p.daten?.pruefung) ? p.daten.pruefung : [];
    geprueft = urteile.length > 0;
    szenen = szenen.map((s, nr) => {
      const u = urteile.find(x => x?.nr != null && +x.nr === nr);
      if (!u) return s;
      const neu = kurz(u.neu, 260), besser = power && s.bild?.art === 'icon' && istEmoji(String(u.icon ?? '')) ? { ...s, bild: { ...s.bild, icon: emoji(u.icon) } } : s, mit = neu && neu.length > 8 ? saeubern({ ...besser, text: neu }) || besser : besser;
      return u.grafik_ok !== false ? mit : power ? ohneZahl(mit) : alsEinfachesBild(mit);
    });
  } catch (e) { melde(`Faktenprüfung übersprungen: ${e.message}`); }

  // Grafiken mit Zahlen, die nirgends belegt sind, werden zu einem einfachen Bild. Im Text bleiben sie als Warnung sichtbar.
  if (power) szenen = ohneLeere(mitAufruf(szenen.map(s => (s.bild?.art === 'zahl' && unbelegt({ ...s, text: '' }, quelltext).length ? ohneZahl(s) : s)), sprache));
  if (power) szenen = mitZwischenruf(strenger(szenen, sprache), sprache);
  else szenen = szenen.map(s => (['zahl', 'balken'].includes(s.typ) && unbelegt({ ...s, text: '', titel: '' }, quelltext).length ? alsEinfachesBild(s) : s));
  szenen = szenen.map((s, i) => ({ ...s, warnung: unbelegt(s, quelltext), ...(power ? {} : { typ: i === 0 && s.typ === 'bild' ? 'hook' : s.typ }) }));
  return {
    thema: thema.thema, sprache, szenen, geprueft, ...(power ? { stil: 'power' } : {}),
    beschreibung: kurz(r.daten.beschreibung, 300) || thema.thema,
    hashtags: (Array.isArray(r.daten.hashtags) ? r.daten.hashtags : []).map(h => `#${String(h).replace(/[^\p{L}\p{N}_]/gu, '')}`).filter(h => h.length > 1).slice(0, 5),
    quellen: quellen.map(q => ({ titel: q.titel, url: q.url })),
    woerter: szenen.reduce((n, s) => n + s.text.split(/\s+/).length, 0), ziel: WOERTER_ZIEL,
  };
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
