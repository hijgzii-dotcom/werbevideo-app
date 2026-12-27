// Der Chef liest den fertigen Text als Letzter, Zeile für Zeile, und gibt Noten. Danach entscheidet bewerteSkript, ob das Video raus darf.
// Alle anderen Prüfungen schauen auf einzelne Fehler. Nur hier fragt jemand: Ergibt das Ganze Sinn?
import { stichworte } from './stellen.js';
import { dinge } from './bildwoerter.js';
import { merkeNoten } from './geschmack.js';
import { textMaengel, gesamtMaengel, unbelegteZahlen, saubererBeat } from './skript.js';

const SCHLECHT = ['unsinn', 'falsch', 'sprung', 'leer'], NOTEN = ['anfang', 'verstanden', 'spass', 'ende'];
const ohneStern = t => t.replace(/\*/g, ''), kurz = (x, n) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, n), BUCHSTABE = { frage: 'Z', jammern: 'G' };
const KEINE_ERKLAERUNG = { geschichte: 'weiß man, in welcher Lage man steckt und worum es bei der Wahl geht?', motivation: 'weiß man genau, was man jetzt tun soll?' };
export const chefPrompt = (szenen, thema, sprache, art = '') => `Du bist der Chef eines TikTok-Kanals und liest diesen fertigen Text über "${thema}" als Letzter. Was du durchlässt, sehen tausende Leute. S = Sprecher, Z = Zuschauer ruft dazwischen, G = sein Gedanke.
${szenen.map((s, i) => `${i + 1}. ${BUCHSTABE[s.stimme] || 'S'}: ${ohneStern(s.text)}`).join('\n')}

Gib zu JEDER Zeile ein Urteil:
"gut" = ein Zehnjähriger versteht sie, und sie passt zur Zeile davor.
"unsinn" = ergibt keinen Sinn, ist kein richtiger Satz oder widerspricht einer anderen Zeile.
"falsch" = stimmt so nicht. Ein Vergleich muss als Vergleich zu erkennen sein (${sprache === 'en' ? '"like a magnet", nicht "a magnet in your head"' : '„wie ein Magnet“, nicht „ein Magnet in deinem Kopf“'}).
"sprung" = hat nichts mit der Zeile davor oder dem Thema zu tun.
"leer" = sagt nichts, was der Zuschauer nicht schon weiß.
neu: nur wenn das Urteil nicht "gut" ist, eine bessere Zeile für genau diese Stelle${sprache === 'en' ? ', auf Englisch' : ''}, 3 bis 10 Wörter, ohne neue Fakten und Zahlen. Den alten Fehler nicht erwähnen, der Zuschauer sieht ihn nie. Sonst "".
noten, je 1 bis 10. Die meisten Texte bekommen 4 bis 6. 8 gibt es selten, 10 nie.
anfang = bleibt man nach Zeile 1 und 2 dran? (${sprache === 'en' ? '"You like ice cream." = 3, "You take a bite. Something feels wrong." = 5, "Your brain just screamed at you." = 8' : '„Du magst Eis.“ = 3, „Du beißt ab. Etwas stimmt nicht.“ = 5, „Dein Gehirn hat dich gerade angeschrien.“ = 8'})
verstanden = ${KEINE_ERKLAERUNG[art] || 'weiß man am Ende, warum es so ist? (nur ein Name dafür = 3, der Grund in einem klaren Satz = 6, dazu ein Vergleich, den jeder von zu Hause kennt = 8)'}
spass = würde man es weitererzählen? (nur Fakten = 3, eine freche Zeile = 5, man lacht oder staunt laut = 8)
ende = will man antworten? (nur „folge mir“ = 2, eine Frage = 5, eine Frage, über die sich zwei Freunde streiten = 8)
Antworte exakt so: {"zeilen":[{"nr":1,"urteil":"gut","neu":""},{"nr":2,"urteil":"sprung","neu":"..."}, ...],"noten":{"anfang":6,"verstanden":7,"spass":4,"ende":5}}`;

// „Is it the mouth or the brain?“ „Choose: Mouth or Brain?“ Zweimal dieselbe Frage am Schluss: Die erste fliegt raus.
export const ohneDoppelfrage = szenen => szenen.filter((s, i) => {
  const n = szenen[i + 1]; if (i < szenen.length - 4 || !n || [s, n].some(x => x.stimme === 'frage' || !/\?/.test(x.text))) return true;
  const a = stichworte(ohneStern(s.text)), b = stichworte(ohneStern(n.text)); return !(a.length > 1 && a.every(w => b.includes(w)));
});
// Fragen, umsetzen, melden. Fällt die KI aus, bleibt der Text, wie er ist, und chef ist null.
export async function chefPruefung({ szenen, thema, sprache, art, quelltext = '', mindestens, frage, neueBilder }, melde) {
  szenen = ohneDoppelfrage(szenen);
  try {
    melde('Der Chef-Prüfer liest den fertigen Text …');
    const u = chefUrteil(szenen, (await frage(chefPrompt(szenen, thema, sprache, art))).daten, { sprache, quelltext, mindestens, art });
    if (u.geaendert) melde(`Der Chef-Prüfer hat ${u.geaendert === 1 ? 'eine Zeile' : `${u.geaendert} Zeilen`} verbessert …`);
    let text = u.szenen; if (u.getauscht.size) { const p = await gegenprobe({ szenen: text, getauscht: u.getauscht, thema, frage, mindestens }); text = p.szenen; u.offen.push(...p.offen); }
    let neu = u.geaendert ? neueBilder(text) : szenen, { noten } = u; if (u.geprueft) merkeNoten(u.noten); // die Noten vor der Verbesserung zeigen, was er von allein nicht kann
    if (u.geprueft && !u.hoffnungslos) ({ szenen: neu, noten } = await besser({ szenen: neu, noten, thema, sprache, quelltext, frage, neueBilder }, melde));
    return { szenen: neu, chef: u.geprueft ? { noten, offen: u.offen } : null };
  } catch (e) { melde(`Chef-Prüfung übersprungen: ${e.message}`); return { szenen, chef: null }; }
}

const GRUNDSATZ = /\b(because|reason|that's why|weil|grund|darum|deshalb)\b/i; // die Erklärung selbst wird nie einem Witz geopfert
// Eine schlechte Note allein hilft niemandem. Die KI schreibt genau den schwachen Teil neu, und danach wählt ein Zuschauer blind zwischen alt und neu.
const TEIL = {
  anfang: ['Zeile 1 und 2', s => [0, 1], 'Zeile 1 hat höchstens 7 Wörter. Mitten in der Handlung: etwas geht schief, tut weh oder ist unglaublich. Keine Frage, keine Begrüßung.'],
  spass: ['die zwei langweiligsten Zeilen in der Mitte', s => s.map((_, i) => i).slice(2, -2), 'Eine freche, überraschende Zeile, die genau zu diesem Thema passt. Kein Unsinn, nichts Beliebiges.'],
  ende: ['die vorletzte Zeile', s => [s.length - 2], 'Eine Frage mit genau zwei kurzen Antworten, bei der sich Leute streiten. Sie endet mit der Bitte, es in die Kommentare zu schreiben.'],
};
const besserPrompt = (szenen, teile, thema, sprache) => `Dieser TikTok-Text über "${thema}" ist fast fertig, aber ein Teil ist zu schwach:
${szenen.map((s, i) => `${i + 1}. ${BUCHSTABE[s.stimme] || 'S'}: ${ohneStern(s.text)}`).join('\n')}

Schreib nur diese Zeilen neu${sprache === 'en' ? ', auf Englisch' : ''}:
${teile.map(k => `- ${TEIL[k][0]}: ${TEIL[k][2]}`).join('\n')}
Keine neuen Fakten, keine neuen Zahlen. Jede neue Zeile muss zur Zeile davor und danach passen, 3 bis 12 Wörter.
Antworte exakt so: {"zeilen":[{"nr":1,"neu":"..."},{"nr":2,"neu":"..."}]}`;
const wahlPrompt = (a, b, thema) => `Du bist 14, scrollst durch TikTok und hörst zwei Fassungen eines Videos über "${thema}".
FASSUNG A:
${a.map(s => ohneStern(s.text)).join('\n')}

FASSUNG B:
${b.map(s => ohneStern(s.text)).join('\n')}

Bei welcher bleibst du eher dran und verstehst alles? Unsinnige Sätze verlieren.
Antworte exakt so: {"besser":"A","anfang":6,"spass":5,"ende":6}   (die Noten 1 bis 10 gelten für die bessere Fassung, streng: 5 = Durchschnitt)`;
async function besser({ szenen, noten, thema, sprache, quelltext, frage, neueBilder }, melde) {
  const teile = Object.keys(TEIL).filter(k => noten[k] <= (k === 'anfang' ? 5 : 4)); if (!teile.length) return { szenen, noten };
  try {
    melde(`Zu schwach: ${teile.map(k => ({ anfang: 'der Anfang', spass: 'der Spaß', ende: 'das Ende' })[k]).join(', ')}. Die KI schreibt das neu …`);
    const erlaubt = new Set(teile.flatMap(k => TEIL[k][1](szenen))), neu = [...szenen]; let n = 0;
    for (const z of ((await frage(besserPrompt(szenen, teile, thema, sprache))).daten?.zeilen || []).slice(0, 6)) {
      const i = +z?.nr - 1, s = erlaubt.has(i) && szenen[i].stimme !== 'frage' && !GRUNDSATZ.test(szenen[i].text) && ersatz(neu, i, kurz(z.neu, 130), { sprache, quelltext, hoechstens: i === szenen.length - 2 ? 20 : 12 }); if (s) { neu[i] = s; n++; }
    }
    if (!n) return { szenen, noten };
    const mit = neueBilder(neu), dreh = thema.length % 2, d = (await frage(dreh ? wahlPrompt(mit, szenen, thema) : wahlPrompt(szenen, mit, thema))).daten || {}, wahl = String(d.besser ?? '').trim().toUpperCase()[0]; // mal steht die neue Fassung vorn, mal hinten: KIs mögen gern die erste
    if (wahl !== (dreh ? 'A' : 'B')) { melde('Der Zuschauer fand die alte Fassung besser.'); return { szenen, noten }; }
    melde('Die neue Fassung gewinnt.');
    return { szenen: mit, noten: { ...noten, ...Object.fromEntries(teile.filter(k => +d[k] > 0).map(k => [k, Math.min(8, +d[k])])) } }; // der eigene Vorschlag bekommt nie eine Traumnote
  } catch (e) { melde(`Verbesserung übersprungen: ${e.message}`); return { szenen, noten }; }
}
// Eine Ersatzzeile für Stelle i oder null, wenn sie einen messbaren Fehler hat, Zahlen erfindet oder eine Zahl verliert
function ersatz(szenen, i, roh, { sprache, quelltext, hoechstens = 12 }) {
  const alt = szenen[i], text = roh.replace(/^[SZG]:\s*/, ''), woerter = text.split(/\s+/).length; if (!text || text === ohneStern(alt.text) || woerter < 2 || woerter > hoechstens || redetUeberText(text)) return null;
  const s = saubererBeat({ ...alt, text, bild: null }); if (!s) return null;
  if (textMaengel(szenen.map((x, k) => (k === i ? s : x)), sprache).some(m => m.nr === i) || unbelegteZahlen(s, quelltext, sprache).length || unbelegteZahlen(alt, '', sprache).length) return null;
  return { ...s, stimme: alt.stimme };
}

const zahlBelegt = (s, quelltext, sprache) => unbelegteZahlen(s, '', sprache).length > 0 && !unbelegteZahlen(s, quelltext, sprache).length;
// Kleine KIs schreiben statt der neuen Zeile gern einen Rat an den Autor ("Cut the contest, keep it scientific"). Der darf nie im Video landen.
const ANWEISUNG = /^(cut|keep|remove|delete|replace|rewrite|rephrase|shorten|focus on|make (it|this)|add (a|an|more|some)\b|avoid|simplify|clarify|explain|mention|streiche?n?|kürze?n?|entferne?n?|ersetze?n?|formuliere?n?|erkläre?n?|vermeide?n?|bleib(e|en)? (beim|bei))\b|\b(this line|the line|the viewer|the audience|the text|the script|the joke|diese zeile|die zeile|der zuschauer|den zuschauer|der text|engaging|zeile \d)\b/i;
// Genauso oft schreiben sie ihre Kritik an der alten Zeile hin ("Saying that sounds like a childish self-blame")
const KRITIK = /\b(clich[ée]\w*|(un|in)authentic\w*|childish|cheesy|cringe\w*|self-blame|saying (that|this|it) (sounds?|feels?|is|seems?)|(sounds?|feels?|seems?|comes across) (as |too )?(fake|forced|generic|vague|unnatural|unclear|confusing)|klischee\w*|unauthentisch\w*|kindisch\w*|selbstvorwurf\w*|(klingt|wirkt) (zu )?(gestellt|erzwungen|allgemein|unnatürlich|unklar|verwirrend|aufgesetzt))\b/i;
export const redetUeberText = text => ANWEISUNG.test(text) || KRITIK.test(text);
const probePrompt = (szenen, neu, thema) => `Lies diesen TikTok-Text über "${thema}":
${szenen.map((s, i) => `${i + 1}. ${BUCHSTABE[s.stimme] || 'S'}: ${ohneStern(s.text)}`).join('\n')}

Neu sind nur die Zeilen ${neu.map(i => i + 1).join(', ')}. Welche davon passt nicht? Sie passt nicht, wenn sie ein Rat an den Autor ist statt ein gesprochener Satz, keinen Sinn ergibt, etwas Falsches sagt oder nicht zur Zeile davor gehört.
Antworte exakt so: {"schlecht":[3]}   (leere Liste, wenn alle passen)`;
// Die Verbesserung wird selbst noch einmal geprüft. Fällt sie durch, sind alte und neue Zeile schlecht: Dann fliegt die Stelle raus. Geht das nicht, bleibt die alte und zählt als offener Mangel.
async function gegenprobe({ szenen, getauscht, thema, frage, mindestens }) {
  const neu = szenen.map((s, i) => (getauscht.has(s) ? i : -1)).filter(i => i >= 0); if (!neu.length) return { szenen, offen: [] };
  let d; try { d = (await frage(probePrompt(szenen, neu, thema))).daten; } catch { /* unten */ }
  const schlecht = new Set((Array.isArray(d?.schlecht) ? d.schlecht : neu.map(i => i + 1)) // ohne Antwort bleibt alles beim Alten
    .map(x => +(x?.nr ?? x) - 1).filter(i => neu.includes(i)));
  let platz = d ? szenen.length - mindestens : 0; const offen = [], aus = [];
  szenen.forEach((s, i) => { const g = schlecht.has(i) && getauscht.get(s); if (!g) aus.push(s); else if (g.darfWeg && platz > 0) platz--; else { aus.push(g.alt); offen.push(mangel(g.alt, g.was)); } });
  return { szenen: aus, offen };
}
const mangel = (s, was) => `Zeile „${ohneStern(s.text)}“ (${was})`;

// Setzt das Urteil um. Höchstens 4 Zeilen: Kleine KIs nörgeln sonst jeden Satz kaputt. Eine neue Zeile kommt nur hinein, wenn sie keinen messbaren Fehler hat.
export function chefUrteil(szenen, d, { sprache, quelltext, mindestens }) {
  const urteile = (Array.isArray(d?.zeilen) ? d.zeilen : []).filter(x => szenen[+x?.nr - 1]), rang = u => SCHLECHT.indexOf(String(u.urteil).trim().toLowerCase());
  const n = d?.noten || {}, noten = Object.fromEntries(NOTEN.filter(k => Number.isFinite(+n[k]) && +n[k] > 0).map(k => [k, Math.min(10, +n[k])]));
  // Hat er kaum Zeilen angeschaut oder fast alles verworfen, ist das Urteil nichts wert.
  const schlecht = urteile.filter(u => rang(u) >= 0), glaubhaft = urteile.length >= szenen.length * 0.6 && schlecht.length <= szenen.length * 0.5;
  const ergebnis = { szenen, noten, geprueft: urteile.length >= szenen.length * 0.6, geaendert: 0, offen: [], getauscht: new Map() }; if (!glaubhaft) return { ...ergebnis, hoffnungslos: true, offen: ergebnis.geprueft ? [`${schlecht.length} von ${szenen.length} Zeilen taugen nichts`] : [] }; // hier hilft kein Flicken, der Bot nimmt ein anderes Thema
  const neu = [...szenen], weg = new Set();
  // Drei "Sprünge" hintereinander sind kein Fehler, sondern ein eigener kleiner Teil, zum Beispiel ein verrückter Beweis. Von zweien ist nur der erste ein Sprung.
  const sprung = new Set(schlecht.filter(u => rang(u) >= 2).map(u => +u.nr)), block = nr => { let a = nr, b = nr; while (sprung.has(a - 1)) a--; while (sprung.has(b + 1)) b++; return [a, b]; };
  const zaehlt = u => { if (rang(u) < 2) return true; const [a, b] = block(+u.nr); return b - a < 2 && +u.nr === a; };
  for (const u of schlecht.filter(zaehlt).sort((a, b) => rang(a) - rang(b)).slice(0, 4)) {
    const i = +u.nr - 1, alt = szenen[i], text = kurz(u.neu, 120);
    const letzte = i >= szenen.length - 2; // Frage und Bitte am Schluss schreibt der Bot selbst zu Ende
    if (letzte || alt.stimme === 'frage' || alt.stimme === 'jammern') continue;
    // Rede und erfundene Geschichte haben keine Quelle. „falsch“ trifft dort meist ein Sprachbild („Even the strongest bridge …“). Ein blasser Satz ohne Ding darf es nicht verdrängen.
    if (!quelltext && rang(u) === 1 && dinge(ohneStern(alt.text), sprache).length && !dinge(text, sprache).length) continue;
    const darfWeg = i > 1 && !(rang(u) === 1 && (GRUNDSATZ.test(alt.text) || zahlBelegt(alt, quelltext, sprache))) && neu.length - weg.size > mindestens && szenen[i - 1].stimme !== 'frage' && szenen[i + 1]?.stimme !== 'frage';
    // Ist der Text lang genug, fliegt Unsinn ganz raus. Und "nicht der Toaster" als Ersatz für einen Satz über Toaster versteht niemand, der den alten Satz nie gehört hat.
    const lang = szenen.reduce((n, x, k) => n + (weg.has(k) ? 0 : x.text.split(/\s+/).length), 0) > 105, verneint = (text.toLowerCase().match(/\b(?:not|no|never|nicht|kein\w*)\b(.*)/) || [])[1];
    const s = !(darfWeg && lang && rang(u) !== 1) && !(verneint && stichworte(alt.text).some(w => stichworte(verneint).includes(w))) && ersatz(neu, i, text, { sprache, quelltext });
    if (s) { neu[i] = s; ergebnis.getauscht.set(s, { alt, was: SCHLECHT[rang(u)], darfWeg }); ergebnis.geaendert++; }
    else if (darfWeg) { weg.add(i); ergebnis.geaendert++; } // lieber eine Zeile weniger als eine dumme
    else if (rang(u) !== 1 || !zahlBelegt(alt, quelltext, sprache)) ergebnis.offen.push(mangel(alt, SCHLECHT[rang(u)])); // steht die Zahl in der Quelle, glaubt der Bot der Quelle und nicht dem Bauchgefühl der KI
  }
  return { ...ergebnis, szenen: neu.filter((_, i) => !weg.has(i)) };
}

// Themen, bei denen der Bot nie allein entscheidet
export const HEIKEL = /\b(suicid\w*|cancer|vaccin\w*|cure[sd]?|diagnos\w*|medication|dosage|invest(ing|ment)?|crypto|bitcoin|election|terror\w*|nazi\w*|rape|porn\w*|selbstmord|suizid|krebs(?!e\b)\w*|impf\w*|heilt|diagnose\w*|medikament\w*|dosis|aktien|krypto\w*|wahlkampf|vergewaltig\w*)\b/i;
const GENERISCH = new Set(['steht', 'zeigt', 'denkt', 'erklaert', 'zuckt']);
// Gibt { note: 0..100, sperre: [...], gruende: [...] }. sperre = Gründe, warum der Bot dieses Video nicht allein freigibt.
export function bewerteSkript(skript) {
  const { szenen, sprache } = skript, gruende = [], sperre = []; let note = 100; const ab = (n, was) => { note -= n; gruende.push(was); };
  const zahlen = [...new Set(szenen.flatMap(s => s.warnung || []))], text = `${skript.thema} ${szenen.map(s => ohneStern(s.text)).join(' ')}`;
  if (HEIKEL.test(text)) { note -= 40; sperre.push(`heikles Thema („${text.match(HEIKEL)[0]}“)`); }
  if (!skript.geprueft) { note -= 25; sperre.push('die Fakten konnte keine zweite KI prüfen'); }
  if (skript.ohneGrund) { note -= 30; sperre.push('in den Quellen steht kein sicherer Grund'); }
  if (zahlen.length) { note -= 15 * Math.min(3, zahlen.length); sperre.push(`unbelegte Zahlen: ${zahlen.join(', ')}`); }
  const einzel = textMaengel(szenen, sprache), ganz = skript.art ? [] : gesamtMaengel(szenen, sprache); // Geschichten und Reden haben eigene Regeln, siehe arten.js
  if (einzel.length) ab(Math.min(24, einzel.length * 4), `${einzel.length === 1 ? 'ein schwacher Satz' : `${einzel.length} schwache Sätze`}`);
  if (ganz.length) ab(Math.min(20, ganz.length * 6), ganz[0].split('. ')[0].replace(/\.$/, ''));
  const leer = szenen.filter(s => s.stimme !== 'frage' && s.stimme !== 'jammern' && (!s.bild || (s.bild.art === 'figur' && !s.bild.haelt && !s.bild.rolle && GENERISCH.has(s.bild.pose)))).length / szenen.length;
  if (leer > 0.25 && skript.art !== 'film') ab(Math.min(15, Math.round((leer - 0.25) * 50)), `${Math.round(leer * 100)} % der Szenen haben kein eigenes Bild`);
  const w = szenen.map(s => stichworte(s.text)), doppelt = w.filter((x, i) => x.length > 2 && w.slice(0, i).some(y => x.filter(k => y.includes(k)).length >= x.length * 0.8)).length;
  if (doppelt) ab(doppelt * 5, doppelt === 1 ? 'ein Satz sagt fast dasselbe wie ein anderer' : `${doppelt} Sätze sagen fast dasselbe wie andere`);
  const c = skript.chef, werte = Object.values(c?.noten || {});
  if (c?.offen?.length) ab(c.offen.length * 7, `der Chef-Prüfer ist unzufrieden: ${c.offen[0]}`);
  if (c?.offen?.some(o => o.endsWith('(falsch)'))) sperre.push(`der Chef-Prüfer hält etwas für falsch: ${c.offen.find(o => o.endsWith('(falsch)')).replace(/ \(falsch\)$/, '')}`);
  if (c?.offen?.some(o => o.endsWith('taugen nichts'))) sperre.push('mehr als die Hälfte der Zeilen ist schlecht');
  for (const [k, wort] of [['anfang', 'der Anfang'], ['verstanden', 'die Erklärung'], ['spass', 'der Spaß'], ['ende', 'das Ende']]) if (c?.noten?.[k] < 5) ab((5 - c.noten[k]) * 3, `${wort} bekommt nur ${c.noten[k]} von 10`);
  // Messbare Fehler sind nur die halbe Wahrheit: Ein Text kann fehlerfrei und trotzdem langweilig sein. Die andere Hälfte kommt vom Chef-Prüfer.
  if (skript.fertig) return { note: 80, sperre, gruende: ['eine fertige Geschichte aus dem Vorrat des Bots, von keiner KI benotet'] };
  if (werte.length < 3) { note = Math.min(60, note); sperre.push('der Chef-Prüfer hat keine Noten gegeben'); } else note = note * 0.5 + werte.reduce((a, b) => a + b, 0) / werte.length * 5;
  return { note: Math.max(0, Math.round(note)), sperre, gruende };
}
