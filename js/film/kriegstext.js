// Schreibt wahre Kriegsgeschichten: ein Mensch, ein Augenblick, der Reihe nach erzählt. Eigener Weg neben schreiber.js, denn hier gibt es kein „aber warum?“, keine Witze und keine Zwischenrufe.
// Reihenfolge: nachlesen, belegte Fakten sammeln, schreiben, selbst nachmessen, zweite KI prüft jede Zeile gegen die Quellen.
import { frageKI } from '../ki.js';
import { besteStellen, belegt } from '../stellen.js';
import { betone } from '../schreiber.js';
import { saubererBeat, unbelegteZahlen } from '../skript.js';
import { WAHRE, bekannterFall, fertigeWahre, merkeKriegsfall, naechsterKriegsfall, nurAllgemein } from './wahre.js';

const kurz = (x, max) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, max), rein = s => s.replace(/\*/g, '');
const SYSTEM = sprache => ({ role: 'system', content: `Du erzählst wahre Einzelfälle aus Kriegen für kurze TikTok-Videos, ernst und mit Respekt vor allen Menschen. Du antwortest nur mit JSON. Jede Aussage muss in den Quellen stehen. Erfinde keine Fakten, keine Zahlen, keine Gefühle und keine Zitate. Lass weg, was unsicher ist. Du verherrlichst nie Krieg, Waffen, eine Armee oder eine Ideologie.${sprache === 'en' ? ' The instructions are in German, but every text the viewer reads must be simple, natural, spoken American English.' : ' Du schreibst einfaches, fehlerfreies Deutsch.'}` });
const GRAUSAM = /\b(blood\w*|bleed\w*|gore|corpses?|behead\w*|tortur\w*|rap(e|ed|ing)|mutilat\w*|suicide|skulls?|blut\w*|leichen?|enthaupt\w*|folter\w*|gefoltert|vergewalt\w*|verstümmel\w*|selbstmord)\b/i;
// Kleine KIs schreiben Zahlen als Wort, dann findet sie die Ziffernprüfung nicht
const ZEHNER = [['twelve', 'zwölf', 12], ['fifteen', 'fünfzehn', 15], ['eighteen', 'achtzehn', 18], ['twenty', 'zwanzig', 20], ['thirty', 'dreißig', 30], ['forty', 'vierzig', 40], ['fifty', 'fünfzig', 50], ['sixty', 'sechzig', 60], ['seventy', 'siebzig', 70], ['eighty', 'achtzig', 80], ['ninety', 'neunzig', 90]];
const EINER = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ein: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9 };
export function falscheZahlwoerter(text, quelltext) {
  const t = rein(text).toLowerCase(), q = quelltext.toLowerCase(), weg = [];
  for (const [en, de, n] of ZEHNER) for (const m of [...t.matchAll(new RegExp(`(?<!\\p{L})${en}(?:[- ](one|two|three|four|five|six|seven|eight|nine))?(?!\\p{L})`, 'gu')), ...t.matchAll(new RegExp(`(?<!\\p{L})(?:(ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun)und)?${de}(?!\\p{L})`, 'gu'))]) { const z = n + (EINER[m[1]] || 0); if (!q.includes(m[0]) && !new RegExp(`(?<!\\d)${z}(?!\\d)`).test(q)) weg.push(m[0]); }
  return weg;
}
const zitate = t => [...rein(t).matchAll(/[“„"]([^“”„"]{6,})[”“"]/g)].map(m => m[1]);

const faktenPrompt = (thema, stellen) => `Such aus den QUELLEN die wahre Geschichte zu: ${thema}
Im Mittelpunkt steht genau ein Mensch (oder ein Tier). Nicht die Schlacht, nicht die Politik.
fakten: 9 bis 16 Fakten in der Reihenfolge, wie es passiert ist. Wer, wo, wann, was tat er oder sie, was ging schief, was war das Unglaublichste, was wurde später daraus. "beleg" ist der Satz aus den Quellen, Wort für Wort kopiert.
wende: Nummer des Fakts, den niemand erwartet.
land: Auf welcher Seite steht der Mensch? de, us, jp, uk (auch Kanada, Australien), su, pl (auch Frankreich, Italien) oder "" bei allen anderen.
Unsichere Legenden lässt du weg. Findest du keine Geschichte zu einem einzelnen Menschen, gib "fakten":[] zurück.
Antworte exakt so: {"held":"Name","land":"us","fakten":[{"nr":1,"text":"...","beleg":"..."}],"wende":7}

QUELLEN:
${stellen}`;
const REGELN = (sprache, w = sprache === 'en') => `BAUPLAN:
1. Eine Zeile: der seltsamste Augenblick in einem Satz, höchstens 12 Wörter. Er macht neugierig und verrät das Ende nicht.
2. Name, Alter oder Beruf, Ort und Jahr, auf zwei bis drei Zeilen verteilt.
3. Der Reihe nach: Was passiert? Es wird immer enger.
4. Die Wende, in zwei kurzen Zeilen.
5. Was danach geschah, bis ins Alter oder zum Tod.
6. Letzte Zeile: eine Frage, was der Zuschauer selbst getan hätte.
So wird geschrieben:
- 16 bis 24 Zeilen, zusammen 100 bis 160 Wörter. Jede Zeile hat 2 bis 13 Wörter.
- Nur ein Erzähler, dritte Person, Gegenwart. Keine Zwischenrufe, kein „du bist dabei“, keine Witze, keine Bitte um Kommentare.
- In jeder Zeile sieht man etwas: Jemand tut etwas, oder man sieht ein Flugzeug, ein Schiff, einen Brief, eine Landkarte. Schlecht: „${w ? 'He showed great courage.' : 'Er zeigte großen Mut.'}“ Gut: „${w ? 'He runs *back* for the next one.' : 'Er rennt *zurück* und holt den Nächsten.'}“
- Nenn das Land dazu (${w ? '„a German pilot“, „an American bomber“' : '„ein deutscher Pilot“, „ein amerikanischer Bomber“'}), damit man weiß, wer wer ist.
- Zitate nur, wenn sie Wort für Wort in den Quellen stehen. Nichts Blutiges. Keine Seite ist „das Böse“, erzählt wird, was Menschen tun.
- Ein Wort pro Zeile steht zwischen Sternchen, das wichtigste.`;
const schreibPrompt = (thema, stoff, sprache) => `Erzähl diese wahre Geschichte für ein TikTok-Video: ${thema}

STOFF (nur diese Fakten, nichts dazuerfinden):
${JSON.stringify(stoff)}

${REGELN(sprache)}

VORBILD, ein anderer Fall. So soll es klingen, übernimm keinen Satz:
${WAHRE.find(g => g.id === 'doss')[sprache === 'de' ? 'de' : 'en']}

Antworte exakt so${sprache === 'en' ? ', alle Texte auf Englisch' : ''}: {"titel":"höchstens 8 Wörter","zeilen":["...","..."],"beschreibung":"1 bis 2 Sätze für den Beitrag, verrät das Ende nicht","hashtags":["#...","#..."]}`;
const besserPrompt = (zeilen, maengel, stoff, sprache) => `Dieser Text für ein TikTok-Video hat Fehler. Schreib ihn neu und behebe jeden. Gute Zeilen behältst du.
FEHLER:
${maengel.map(m => `- ${m}`).join('\n')}

STOFF (nur diese Fakten):
${JSON.stringify(stoff)}

${REGELN(sprache)}

TEXT:
${zeilen.map((z, i) => `${i + 1}. ${z}`).join('\n')}

Antworte exakt so: {"zeilen":["...","..."]}`;
const pruefPrompt = (zeilen, stellen, sprache) => `Du bist ein strenger Historiker. Vergleiche jede Zeile mit den QUELLEN. "ok" ist nur true, wenn die Quellen genau das sagen: richtige Person, richtiges Land, richtige Zahl, richtige Reihenfolge, nichts dazuerfunden, auch kein Gefühl. Fragen an den Zuschauer sind immer ok.
Bei false schreibst du in "neu" die berichtigte Zeile${sprache === 'en' ? ' auf Englisch' : ''} (2 bis 13 Wörter, ein Wort zwischen Sternchen) oder "" wenn die Zeile weg muss.
ZEILEN:
${zeilen.map((z, i) => `${i + 1}. ${rein(z)}`).join('\n')}

Antworte exakt so, ein Eintrag je Zeile: {"pruefung":[{"nr":1,"ok":true,"neu":""}]}

QUELLEN:
${stellen}`;

export function maengelKrieg(zeilen, quelltext, sprache, quellen) {
  const l = [], w = zeilen.reduce((n, z) => n + z.split(/\s+/).length, 0), alles = rein(zeilen.join(' '));
  if (zeilen.length < 14 || zeilen.length > 26) l.push(`Der Text hat ${zeilen.length} Zeilen, es sollen 16 bis 24 sein.`); if (w < 85 || w > 180) l.push(`Der Text hat ${w} Wörter, es sollen 100 bis 160 sein.`);
  if ((zeilen[0] || '').split(/\s+/).length > 14) l.push('Die erste Zeile ist zu lang.'); if (!/(?<!\d)(1[89]\d\d)(?!\d)/.test(alles)) l.push('Das Jahr fehlt.'); if (!/\?["”“]?$/.test(rein(zeilen.at(-1) || ''))) l.push('Die letzte Zeile ist keine Frage an den Zuschauer.');
  zeilen.forEach((z, i) => { for (const m of zeilenMaengel(z, quelltext, sprache, quellen)) l.push(`Zeile ${i + 1}: ${m}`); if (z.split(/\s+/).length > 17) l.push(`Zeile ${i + 1} ist zu lang.`); }); return l;
}
// Fehler, mit denen eine Zeile auf keinen Fall ins Video darf
function zeilenMaengel(z, quelltext, sprache, quellen) {
  const l = []; if (GRAUSAM.test(z)) l.push('zu grausam'); const zahl = [...unbelegteZahlen({ text: rein(z) }, quelltext, sprache), ...falscheZahlwoerter(z, quelltext)]; if (zahl.length) l.push(`die Zahl ${zahl.join(', ')} steht in keiner Quelle`);
  if (quellen.some(q => q.sprache !== 'de') && sprache === 'en' && zitate(z).some(q => !belegt(q, quellen))) l.push('das Zitat steht so in keiner Quelle'); return l;
}
const zeilenAus = d => (Array.isArray(d?.zeilen) ? d.zeilen : []).map(z => kurz(typeof z === 'string' ? z : z?.text, 170).replace(/^(\d+[.)]|S:)\s*/, '')).filter(z => /\p{L}{2}/u.test(z)).slice(0, 28);

// helfer kommt aus skript.js: { sammleQuellen, uebersetze }
export async function schreibeKrieg(einstellungen, vorgabe, sprache, melde, helfer) {
  const s = einstellungen.schluessel || {}, kannSchreiben = ['groq', 'openrouter', 'mistral', 'google'].some(k => s[k]), wunsch = nurAllgemein(vorgabe.thema) ? '' : kurz(vorgabe.thema, 160), bekannt = wunsch && bekannterFall(wunsch);
  if (bekannt) { melde('Diesen Fall kennt der Bot schon genau, jede Angabe ist mit Quellen geprüft …'); return fertigeWahre(sprache, bekannt); }
  const fall = wunsch ? { thema: wunsch } : naechsterKriegsfall(kannSchreiben);
  if (fall.id) { melde('Der Bot nimmt einen wahren Einzelfall, den er mit Quellen geprüft hat …'); return fertigeWahre(sprache, fall.id); }
  try { const r = await schreibeSelbst(einstellungen, { ...vorgabe, ...fall, ...(wunsch ? {} : { sprache: 'en', suchbegriff: fall.wiki }) }, sprache, melde, helfer); if (!wunsch) merkeKriegsfall(fall.thema); return r; } catch (e) {
    if (wunsch) throw e; merkeKriegsfall(fall.thema); melde(`${e.message} Der Bot nimmt einen fertigen, geprüften Fall …`); return fertigeWahre(sprache, naechsterKriegsfall(false).id);
  }
}
async function schreibeSelbst(einstellungen, vorgabe, sprache, melde, { sammleQuellen, uebersetze }) {
  const thema = await uebersetze(einstellungen, vorgabe, sprache, melde), quellen = await sammleQuellen(einstellungen, thema, sprache, melde), zeichen = einstellungen.schluessel.groq ? 4500 : 9000;
  const frage = (text, mehr) => frageKI(einstellungen, [SYSTEM(sprache), { role: 'user', content: text }], mehr), stellen = besteStellen(quellen, thema.thema, zeichen, sprache, ['krass', 'versuch']), quelltext = `${thema.thema} ${quellen.map(q => `${q.titel} ${q.inhalt}`).join(' ')}`;
  melde('KI sucht den Ablauf der Geschichte in den Quellen …'); let stoff = null, heldLand = null;
  for (let v = 0; v < 2 && !stoff; v++) { const d = (await frage(faktenPrompt(thema.thema, stellen), { temperatur: 0.2, start: v })).daten || {}, fakten = (Array.isArray(d.fakten) ? d.fakten : []).filter(f => kurz(f?.text, 300) && belegt(f.beleg, quellen)); if (fakten.length >= 6) { heldLand = ['de', 'us', 'jp', 'uk', 'su', 'pl'].includes(d.land) ? d.land : null; stoff = { held: kurz(d.held, 60), ablauf: fakten.map(f => kurz(f.text, 300)), wende: kurz(fakten.find(f => +f.nr === +d.wende)?.text, 300) }; } }
  if (!stoff) throw new Error('Zu diesem Fall steht zu wenig Sicheres in den Quellen. Nimm bitte einen anderen Fall oder nenn einen Namen.');
  let e = null;
  for (let v = 0; v < 2 && (!e || e.n > 3); v++) { melde(v ? 'KI schreibt einen zweiten Entwurf …' : 'KI schreibt die Geschichte …'); const a = await frage(schreibPrompt(thema.thema, stoff, sprache), { temperatur: 0.7, start: v }), zeilen = zeilenAus(a.daten), n = maengelKrieg(zeilen, quelltext, sprache, quellen).length; if (zeilen.length >= 10 && (!e || n < e.n)) e = { zeilen, n, a }; }
  if (!e) throw new Error('Die KI hat keine brauchbare Geschichte geliefert. Bitte noch einmal versuchen.');
  let { zeilen } = e; const { a } = e, maengel = maengelKrieg(zeilen, quelltext, sprache, quellen);
  if (maengel.length) try { melde(`Der Entwurf hat ${maengel.length} Schwächen, die KI schreibt ihn neu …`); const neu = zeilenAus((await frage(besserPrompt(zeilen, maengel, stoff, sprache), { temperatur: 0.5, nichtModell: a.modell, start: 1 })).daten); if (neu.length >= 10 && maengelKrieg(neu, quelltext, sprache, quellen).length < maengel.length) zeilen = neu; } catch (f) { melde(`Überarbeitung übersprungen: ${f.message}`); }
  let geprueft = false;
  try {
    melde('Zweite KI prüft jede Zeile gegen die Quellen …'); const d = (await frage(pruefPrompt(zeilen, stellen, sprache), { temperatur: 0, lieberNicht: a.anbieter, nichtModell: a.modell })).daten, je = new Map((Array.isArray(d?.pruefung) ? d.pruefung : []).map(p => [+p?.nr, p]));
    geprueft = je.size >= zeilen.length * 0.7; zeilen = zeilen.flatMap((z, i) => { const p = je.get(i + 1); if (!p || p.ok !== false) return [z]; const neu = kurz(p.neu, 170); return /\p{L}{2}/u.test(neu) && neu.split(/\s+/).length < 18 ? [neu] : []; });
  } catch (f) { melde(`Faktenprüfung übersprungen: ${f.message}`); }
  zeilen = zeilen.filter((z, i, l) => !zeilenMaengel(z, quelltext, sprache, quellen).length && l.findIndex(x => rein(x).toLowerCase() === rein(z).toLowerCase()) === i); if (!/\?["”“]?$/.test(rein(zeilen.at(-1) || ''))) zeilen.push(sprache === 'de' ? 'Was hättest *du* getan?' : 'What would *you* have done?');
  if (zeilen.length < 10) throw new Error('Nach der Prüfung blieb von der Geschichte zu wenig übrig.');
  const beschreibung = kurz(a.daten?.beschreibung, 300), titel = rein(kurz(a.daten?.titel, 70));
  return { thema: titel || thema.thema, art: 'wahr', krieg: true, heldLand, sprache, stil: 'film-flach', stimmung: 'gross', szenen: zeilen.map(t => saubererBeat({ text: betone(t), stimme: 'laut', bild: null })).filter(Boolean).map(x => ({ ...x, stimme: 'laut', warnung: [] })), geprueft, beschreibung: beschreibung && !zeilenMaengel(beschreibung, quelltext, sprache, quellen).length ? beschreibung : titel, hashtags: a.daten?.hashtags || [], quellen: quellen.map(q => ({ titel: q.titel, url: q.url })), anbieter: a.anbieter, modell: a.modell };
}
