// Schreibt das Drehbuch für ein Erklärvideo: erst nachlesen, dann schreiben, dann von einer zweiten KI prüfen lassen.
import { frageKI } from './ki.js';
import { suche, wichtigsteStellen } from './suche.js';
import { saetzeVon } from './sprechtext.js';

export const TYPEN = ['hook', 'bild', 'vergleich', 'ablauf', 'zahl', 'balken', 'menge', 'figur', 'kurve', 'schluss'];
const MIN_SZENEN = 4, MAX_SZENEN = 8, WOERTER_ZIEL = 75;

// Wikipedia ist gratis und ohne Schlüssel lesbar.
async function leseWikipedia(begriff) {
  const p = new URLSearchParams({ origin: '*', format: 'json', action: 'query', generator: 'search', gsrsearch: begriff, gsrlimit: '4', prop: 'extracts|info', inprop: 'url', explaintext: '1', exlimit: 'max', exintro: '1' });
  const r = await fetch(`https://de.wikipedia.org/w/api.php?${p}`);
  if (!r.ok) throw new Error(`Wikipedia ${r.status}`);
  return Object.values((await r.json()).query?.pages || {}).sort((a, b) => a.index - b.index)
    .map(s => ({ titel: `Wikipedia: ${s.title}`, url: s.fullurl, inhalt: s.extract || '' })).filter(s => s.inhalt.length > 150);
}

async function sammleQuellen(einstellungen, thema, melde) {
  const quellen = [];
  melde('Lese nach, was zum Thema stimmt …');
  try { quellen.push(...(await suche(einstellungen, `${thema.thema} einfach erklärt`, { max: 3 })).filter(q => (q.inhalt || '').length > 400)); } catch (e) { melde(`Suche übersprungen: ${e.message}`); }
  try { quellen.push(...(await leseWikipedia(thema.suchbegriff || thema.thema)).slice(0, 3)); } catch (e) { melde(`Wikipedia übersprungen: ${e.message}`); }
  if (!quellen.length) throw new Error('Zu diesem Thema habe ich keine Quellen gefunden. Nimm bitte ein anderes Thema.');
  return quellen;
}

const SYSTEM = `Du schreibst Drehbücher für kurze deutsche TikTok-Erklärvideos. Du antwortest nur mit JSON.
Du schreibst fehlerfreies, einfaches, gesprochenes Deutsch mit kurzen Sätzen. Du duzt die Zuschauer.
Jede Aussage muss in den Quellen stehen. Erfinde keine Fakten, keine Zahlen und keine Zitate. Lass weg, was unsicher ist.
Keine Gesundheits-, Finanz- oder Rechtstipps, keine echten Personen, keine Marken.`;

const quellenText = (quellen, zeichen) => quellen.map((q, i) => `[${i}] ${q.titel}\n${wichtigsteStellen(q.inhalt, zeichen)}`).join('\n\n');

function skriptPrompt(thema, quellen, zeichen) {
  return `Schreib ein Erklärvideo mit ungefähr 30 Sekunden (insgesamt 65 bis 85 gesprochene Wörter) zum Thema: ${thema.thema}
Idee: ${thema.idee || '-'}
Vorschlag für den ersten Satz: ${thema.hook || '-'}

Aufbau: 6 bis 7 Szenen. Szene 1 macht neugierig, die mittleren erklären Schritt für Schritt, warum es so ist, die letzte fasst in einem Satz zusammen und stellt eine Frage an die Zuschauer.
Pro Szene 1 bis 2 kurze Sätze (höchstens 16 Wörter). Schreib Abkürzungen aus und nutze keine Klammern. Fang nicht mit "Hallo" oder "Wusstest du" an.

Zu jeder Szene gehört eine Grafik, die genau das zeigt, was gesagt wird. "titel" steht groß im Bild: höchstens 4 kurze Wörter, nicht der ganze Satz.
Bilder sind Emojis: genau ein Emoji pro Feld, möglichst Gegenstände statt Gesichter.
Diese Grafiken gibt es:
- hook: {"typ":"hook","text":"...","titel":"...","icon":"🧊"}
- bild (ein großes Bild, dazu bis zu 3 kleine): {"typ":"bild","text":"...","titel":"...","icon":"💧","klein":["❄️","🌡️"]}
- vergleich (zwei Dinge nebeneinander): {"typ":"vergleich","text":"...","titel":"...","links":{"icon":"💧","name":"Wasser"},"rechts":{"icon":"🧊","name":"Eis"},"zeichen":"<"}   zeichen: "<", ">", "=", "≠" oder "vs"
- ablauf (2 bis 4 Schritte): {"typ":"ablauf","text":"...","titel":"...","schritte":[{"icon":"❄️","name":"Wasser friert"},{"icon":"📈","name":"Es dehnt sich aus"}]}
- zahl (nur mit einer Zahl aus den Quellen): {"typ":"zahl","text":"...","titel":"...","wert":9,"einheit":"%","icon":"📈"}
- balken (2 bis 4 Werte aus den Quellen): {"typ":"balken","text":"...","titel":"...","werte":[{"name":"Wasser","wert":1000},{"name":"Eis","wert":917}],"einheit":"kg"}
- menge (Anteil als 10 kleine Bilder): {"typ":"menge","text":"...","titel":"...","icon":"🧊","davon":9,"name":"unter Wasser"}
- kurve (Verlauf über die Zeit, ohne Zahlen): {"typ":"kurve","text":"...","titel":"...","icon":"💪","form":"abflachend","von":"Start","bis":"1 Jahr"}   form: "abflachend", "steigend" oder "fallend"
- figur (gezeichnete Person, die Liegestütze macht, nur bei Themen über Liegestütze oder Muskeltraining): {"typ":"figur","text":"...","titel":"...","icon":"💪","staerke":3,"marke":"Woche 1"}   staerke 0 bis 10: wie muskulös sie ist
- schluss: {"typ":"schluss","text":"...","titel":"...","icon":"💬"}
Namen in den Grafiken: höchstens 3 Wörter. Benutze mindestens 3 verschiedene Grafiken zwischen hook und schluss.

Antworte exakt so: {"szenen":[ ... ],"beschreibung":"Text für den TikTok-Beitrag, 1 bis 2 Sätze","hashtags":["#wissen","#..."]}

QUELLEN:
${quellenText(quellen, zeichen)}`;
}

// ---------- Stil „Power": viele kurze, laute Szenen
const POSEN = ['steht', 'muede', 'jubelt', 'rennt', 'schreit', 'sitzt', 'liegestuetz', 'zittert'], EFFEKTE = ['puls', 'stampft', 'waechst', 'klingelt', 'dreht', 'zeigt'], STIMMEN = ['laut', 'jammern', 'leise', 'staunt'];
const MIN_POWER = 9, MAX_POWER = 24;

function powerPrompt(thema, quellen, zeichen) {
  return `Schreib ein schnelles, mitreißendes TikTok-Video mit 40 bis 50 Sekunden zum Thema: ${thema.thema}
Idee: ${thema.idee || '-'}
Vorschlag für den Anfang: ${thema.hook || '-'}

Ein Sprecher ruft kurze, starke Sätze. Jede Szene zeigt groß genau das, was er sagt.
Schreib 16 bis 20 Szenen mit zusammen 75 bis 100 Wörtern. Pro Szene 2 bis 9 Wörter, ganz selten bis 12. Jeder Satz endet mit Punkt, Ausrufezeichen oder Fragezeichen.
Setz in jeder Szene das wichtigste Wort zwischen Sternchen, zum Beispiel: "Dein Körper *gewöhnt* sich daran." Nur 1 Betonung pro Satz, höchstens 2 Wörter.
Schreib Abkürzungen aus, keine Klammern, keine Emojis im Text. Fang nicht mit "Hallo" oder "Wusstest du" an.

Aufbau:
1. Sofort mitten ins Thema, 2 bis 3 Szenen, die neugierig machen.
2. Schritt für Schritt erklären, was passiert und warum. Dazwischen eine überraschende Wendung ("Aber jetzt kommt der *Haken.*").
3. Einmal der innere Schweinehund oder ein typischer Gedanke als erfundenes Zitat in „…“ mit "stimme":"jammern", danach eine laute Antwort. Niemals Zitate von echten Personen.
4. Vorletzter Teil: ein Satz, der motiviert und zum Thema passt.
5. Ganz am Ende: eine Frage, die man in die Kommentare schreibt, und die Bitte, das Video mit jemandem zu teilen, der das hören muss.

"stimme" ist "laut" (normal), "staunt" (Fragen), "leise" (Geheimnis, höchstens einmal) oder "jammern" (nur das Zitat).
Zu jeder Szene gehört ein "bild". Wechsle ständig ab, nie zweimal hintereinander das gleiche:
- Symbol, 1 Emoji groß, bis zu 2 klein: {"art":"icon","icon":"🧠","icons":["⚡"],"effekt":"puls"}   effekt: ${EFFEKTE.map(e => `"${e}"`).join(', ')}
- Strichfigur: {"art":"figur","pose":"jubelt"}   pose: "steht", "muede", "jubelt", "rennt", "schreit", "sitzt"; nur bei Training auch "liegestuetz", "zittert" (mit "staerke" 0 bis 10 für die Muskeln)
- Zahl aus den Quellen, die auch gesagt wird: {"art":"zahl","wert":70,"einheit":"%"}
- Kalender, der Tage hochzählt: {"art":"kalender","tage":30}
- Verlauf: {"art":"kurve","form":"abflachend","icon":"💪"}   form: "abflachend", "steigend", "fallend"
- Farbtafeln, wenn die Szene aus genau 3 sehr kurzen Sätzen besteht: {"art":"tafeln"}
- Zettel für 3 kurze Tipps oder Punkte: {"art":"liste"}
Benutze mindestens 3 verschiedene Arten und nimm Emojis, die Gegenstände zeigen.

Antworte exakt so: {"szenen":[{"text":"Dein Gehirn schaltet *ab!*","stimme":"laut","bild":{"art":"icon","icon":"🧠","icons":["💤"],"effekt":"klingelt"}}, ...],"beschreibung":"Text für den TikTok-Beitrag, 1 bis 2 Sätze","hashtags":["#wissen","#..."]}

QUELLEN:
${quellenText(quellen, zeichen)}`;
}

function pruefPrompt(szenen, quellen, zeichen, offen) {
  return `Prüfe dieses Drehbuch streng gegen die Quellen. Gib für jede Szene an, ob alles stimmt, was gesagt und gezeigt wird.
Wenn etwas falsch ist, übertrieben ist oder nicht in den Quellen steht: ok = false und schreib in "neu" einen richtigen Satz mit ähnlicher Länge. Sonst neu = null.
Verbessere auch Rechtschreibung und Grammatik über "neu". Fragen, Aufforderungen an die Zuschauer, Motivation und erfundene Gedanken in „…“ sind in Ordnung. Sternchen (*Wort*) markieren die Betonung, behalte sie.
grafik_ok = false, wenn Zahlen, Namen oder Reihenfolge in der Grafik falsch sind.
${offen.length ? `Diese Zahlen habe ich in den Quellen nicht gefunden, prüfe sie besonders: ${offen.join(', ')}.` : ''}
Antworte exakt so: {"pruefung":[{"nr":0,"ok":true,"neu":null,"grafik_ok":true}]}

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
const zahl = x => { const n = typeof x === 'string' ? parseFloat(x.replace(/\.(?=\d{3})/g, '').replace(',', '.')) : x; return Number.isFinite(n) ? n : null; };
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
  if (b.art === 'figur') bild = { art: 'figur', pose: POSEN.includes(b.pose) ? b.pose : 'steht', staerke: Math.max(0, Math.min(10, zahl(b.staerke) ?? 2)) };
  else if (b.art === 'zahl' && zahl(b.wert) != null) bild = { art: 'zahl', wert: zahl(b.wert), einheit: kurz(b.einheit, 10) };
  else if (b.art === 'kalender') bild = { art: 'kalender', tage: Math.max(1, Math.min(9999, Math.round(zahl(b.tage) ?? 30))) };
  else if (b.art === 'kurve' && ['abflachend', 'steigend', 'fallend'].includes(b.form)) bild = { art: 'kurve', form: b.form, icon: b.icon ? emoji(b.icon) : '' };
  else if (['tafeln', 'liste'].includes(b.art)) { const n = saetzeVon(text).length; bild = n > 1 && n < 5 ? { art: b.art } : null; } // sonst füllt der Text das ganze Bild
  return { text, stimme: STIMMEN.includes(s.stimme) ? s.stimme : 'laut', bild };
}
// Ohne Aufruf am Ende fehlt das Wichtigste für Kommentare und geteilte Videos.
function mitAufruf(szenen) {
  const ende = szenen.slice(-3).map(s => s.text.toLowerCase()).join(' ');
  if (!/kommentar/.test(ende)) szenen.push(saubererBeat({ text: 'Was denkst *du?* Schreib es in die *Kommentare!*', bild: { art: 'icon', icon: '💬', icons: ['👇'], effekt: 'puls' } }));
  if (!/teil|schick/.test(ende)) szenen.push(saubererBeat({ text: 'Und *teile* das mit jemandem, der das hören *muss!*', bild: { art: 'icon', icon: '📲', icons: ['❤️'], effekt: 'zeigt' } }));
  return szenen;
}

const zahlenIn = t => (String(t).match(/\d+(?:[.,]\d+)*/g) || []).map(z => z.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.').replace(/\.0+$/, ''));
const WORTE = { 1: 'ein', 2: 'zwei', 3: 'drei', 4: 'vier', 5: 'fünf', 6: 'sechs', 7: 'sieben', 8: 'acht', 9: 'neun', 10: 'zehn' };
// Zahlen, die in keiner Quelle stehen (weder als Ziffer noch als Wort).
export function unbelegteZahlen(szene, quelltext) {
  const da = new Set(zahlenIn(quelltext)), klein = quelltext.toLowerCase();
  const gezeigt = szene.typ === 'zahl' ? [szene.wert] : szene.typ === 'balken' ? szene.werte.map(w => w.wert) : szene.bild?.art === 'zahl' ? [szene.bild.wert] : [];
  return [...new Set([...zahlenIn(szene.text), ...zahlenIn(szene.titel || ''), ...zahlenIn(szene.marke || ''), ...gezeigt.map(String)])]
    .filter(z => !da.has(z) && !(WORTE[z] && new RegExp(`(^|[^a-zäöüß])${WORTE[z]}`).test(klein)));
}

const alsEinfachesBild = s => saubereSzene({ typ: 'bild', text: s.text, titel: /\d/.test(s.titel) ? '' : s.titel, icon: s.icon });

const ohneZahl = s => (['zahl', 'kurve', 'kalender'].includes(s.bild?.art) ? { ...s, bild: null } : s);

export async function schreibeSkript(einstellungen, thema, melde = () => {}) {
  const quellen = await sammleQuellen(einstellungen, thema, melde);
  const zeichen = einstellungen.schluessel.groq ? 1800 : 5000;
  const quelltext = `${thema.thema} ${quellen.map(q => `${q.titel} ${q.inhalt}`).join(' ')}`; // Zahlen aus dem Thema selbst sind gewollt

  melde('KI schreibt das Drehbuch …');
  const power = einstellungen.videoStil !== 'ruhig', saeubern = power ? saubererBeat : saubereSzene, mindestens = power ? MIN_POWER : MIN_SZENEN;
  let szenen = [], r = null;
  for (let versuch = 0; versuch < 2 && szenen.length < mindestens; versuch++) {
    r = await frageKI(einstellungen, [{ role: 'system', content: SYSTEM }, { role: 'user', content: (power ? powerPrompt : skriptPrompt)(thema, quellen, zeichen) }], { temperatur: power ? 0.8 : 0.6, start: versuch });
    szenen = (Array.isArray(r.daten?.szenen) ? r.daten.szenen : []).map(saeubern).filter(Boolean).slice(0, power ? MAX_POWER : MAX_SZENEN);
  }
  if (szenen.length < mindestens) throw new Error('Die KI hat kein brauchbares Drehbuch geliefert. Bitte noch einmal versuchen.');

  melde('Zweite KI prüft die Fakten …');
  const offen = [...new Set(szenen.flatMap(s => unbelegteZahlen(s, quelltext)))];
  let geprueft = false;
  try {
    const p = await frageKI(einstellungen, [{ role: 'system', content: SYSTEM }, { role: 'user', content: pruefPrompt(szenen, quellen, zeichen, offen) }], { temperatur: 0, lieberNicht: r.anbieter, nichtModell: r.modell });
    const urteile = Array.isArray(p.daten?.pruefung) ? p.daten.pruefung : [];
    geprueft = urteile.length > 0;
    szenen = szenen.map((s, nr) => {
      const u = urteile.find(x => x?.nr != null && +x.nr === nr);
      if (!u) return s;
      const neu = kurz(u.neu, 260), mit = neu && neu.length > 8 ? saeubern({ ...s, text: neu }) || s : s;
      return u.grafik_ok !== false ? mit : power ? ohneZahl(mit) : alsEinfachesBild(mit);
    });
  } catch (e) { melde(`Faktenprüfung übersprungen: ${e.message}`); }

  // Grafiken mit Zahlen, die nirgends belegt sind, werden zu einem einfachen Bild. Im Text bleiben sie als Warnung sichtbar.
  if (power) szenen = mitAufruf(szenen.map(s => (s.bild?.art === 'zahl' && unbelegteZahlen({ ...s, text: '' }, quelltext).length ? ohneZahl(s) : s)));
  else szenen = szenen.map(s => (['zahl', 'balken'].includes(s.typ) && unbelegteZahlen({ ...s, text: '', titel: '' }, quelltext).length ? alsEinfachesBild(s) : s));
  szenen = szenen.map((s, i) => ({ ...s, warnung: unbelegteZahlen(s, quelltext), ...(power ? {} : { typ: i === 0 && s.typ === 'bild' ? 'hook' : s.typ }) }));
  return {
    thema: thema.thema, szenen, geprueft, ...(power ? { stil: 'power' } : {}),
    beschreibung: kurz(r.daten.beschreibung, 300) || thema.thema,
    hashtags: (Array.isArray(r.daten.hashtags) ? r.daten.hashtags : []).map(h => `#${String(h).replace(/[^\p{L}\p{N}_]/gu, '')}`).filter(h => h.length > 1).slice(0, 5),
    quellen: quellen.map(q => ({ titel: q.titel, url: q.url })),
    woerter: szenen.reduce((n, s) => n + s.text.split(/\s+/).length, 0), ziel: WOERTER_ZIEL,
  };
}

// Für die Stimme: Abkürzungen und Zeichen so schreiben, wie man sie spricht. Die Untertitel behalten den Originaltext.
export function sprechbar(text) {
  return text.replace(/z\.\s?B\./g, 'zum Beispiel').replace(/d\.\s?h\./g, 'das heißt').replace(/\bca\./g, 'circa').replace(/\busw\./g, 'und so weiter')
    .replace(/(\d)\s?°\s?C/g, '$1 Grad').replace(/(\d)\s?°/g, '$1 Grad').replace(/(\d)\s?%/g, '$1 Prozent').replace(/(\d)\s?km\/h/g, '$1 Kilometer pro Stunde')
    .replace(/(\d)\.(?=\d{3}(\D|$))/g, '$1').replace(/[„“”"»«()]/g, '').replace(/\s[–-]\s/g, ', ')
    .replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').replace(/\s+/g, ' ').trim();
}
