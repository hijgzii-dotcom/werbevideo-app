// Themen-Scout für normale Videos (ohne Produktlink):
// sucht virale Themen, misst die Inhaltslücke auf TikTok und macht daraus fertige Video-Ideen.
import { LAENDER, themenLand, videoSprache } from './laender.js';
import { frageKI, liesBilder } from './ki.js';
import { suche, leseSeite, wichtigsteStellen } from './suche.js';
import { holeInsights } from './insights.js';
import { normName, kommtVor } from './scout.js';
import { holeFragen, messeNachfrage, punkteAusNachfrage } from './fragen.js';
import { ladeThemenTag, speichereThemenTag } from './speicher.js';
import { holeTagesthemen } from './tagesthemen.js';

export const MONATE_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export const THEMEN_GEWICHTE = { viral: 30, luecke: 30, haken: 25, passend: 15 };
const ZEIGEN = 8; // so viele Themen werden genau geprüft und angezeigt
export const STILE = {
  erklaer: 'Erklär- und Fakten-Video (Grafik + Stimme)',
  grafik: 'Grafik-Showreel und Typo-Animation',
  kibild: 'KI-Bilder animiert (z. B. Glas-Früchte)',
  kiclip: 'Echte KI-Videoclips',
};
// Nur diese Stile kann „Video machen“ schon bauen. Themen für andere Stile würden als Erklärvideo nicht funktionieren.
export const FERTIGE_STILE = ['erklaer'];
const trendsUrl = land => `https://trends.google.com/trending?geo=${land}&hours=168&sort=search-volume`;
// Tipps für Creator und Bildbearbeitung sind für normale Zuschauer langweilig. Die KI schlägt sie trotz Verbot manchmal vor.
const NUR_CREATOR = /you ?tube|tik ?tok|instagram|cap ?cut|canva|photoshop|premiere pro|after effects|\bcreators?\b|\bcontent (creat|idea|plan)|subscribe|abonn|follower|hashtag|thumbnail|overlay|motion graphics?|showreel|\bintro\b|template|vorlage|green ?screen|video ?(edit|schnitt|bearbeit)|\b(photo|reel|clip)s? edit|\bediting (app|tip|trick|soft)|untertitel|subtitles?/i;
export const fuerAlle = i => !NUR_CREATOR.test(`${i.thema} ${i.suchbegriff || ''}`);
const klemm = x => Math.max(0, Math.min(10, Number.isFinite(+x) ? +x : 0));

// ---------- Inhaltslücke
// Die Zahl in einem TikTok-Videolink enthält den Zeitpunkt des Hochladens. So sieht man das Alter ohne TikTok-Zugang.
export function videoAlterTage(url, jetzt = Date.now()) {
  const m = /tiktok\.com\/@[^/]+\/(?:video|photo)\/(\d{15,20})/.exec(url || '');
  if (!m) return null;
  const tage = (jetzt - Number(BigInt(m[1]) >> 32n) * 1000) / 86400000;
  return tage >= -1 && tage < 4000 ? Math.max(0, tage) : null;
}

// Liefert { passend, frisch, punkte 0..10 } oder null, wenn die Suche nichts Brauchbares geliefert hat.
export function rechneLuecke(begriff, treffer, jetzt = Date.now()) {
  const videos = treffer.map(t => ({ ...t, alter: videoAlterTage(t.url, jetzt) })).filter(t => t.alter != null);
  if (!videos.length) return null; // nichts gefunden heißt nicht automatisch Lücke
  const passend = videos.filter(v => kommtVor(begriff, `${v.titel} ${v.beschreibung}`));
  const frisch = passend.filter(v => v.alter <= 60).length;
  // Gar kein Treffer ist ein schwaches Zeichen: Die Websuche kennt nur einen kleinen Teil der TikToks.
  const punkte = !passend.length ? 6 : Math.max(0, 8 - passend.length * 0.4 - frisch * 1); // geschätzt: höchstens 8, 10 gibt es nur mit Bestätigung von TikTok
  return { passend: passend.length, frisch, punkte: Math.round(punkte * 10) / 10 };
}

export async function messeLuecke(einstellungen, begriff, land = 'DE') {
  try { return rechneLuecke(begriff, await suche(einstellungen, `site:tiktok.com ${begriff}`, { mitInhalt: false, max: 10, land })); }
  catch { return null; }
}

// ---------- Creator Search Insights (eigene Themenliste des Nutzers)
// Eine Zeile = ein Thema. Ein * am Ende heißt: TikTok zeigt dafür selbst eine Inhaltslücke an.
export function leseInsights(text) {
  return (text || '').split('\n').map(z => z.trim()).filter(Boolean).slice(0, 40)
    .map(z => ({ thema: z.replace(/\s*\*+\s*$/, '').trim(), luecke: /\*\s*$/.test(z) })).filter(z => z.thema);
}

export const inInsights = (name, insights) => insights.find(t => normName(t.thema) === normName(name) || kommtVor(t.thema, name)) || null;

export async function insightsAusBildern(einstellungen, bilder) {
  const r = await liesBilder(einstellungen, `Das sind Screenshots aus "Creator Search Insights" in der TikTok-App.
Lies alle Suchthemen ab, genau so geschrieben wie im Bild. Erfinde nichts. Buttons, Menüs, Uhrzeit und Namen von Konten sind keine Themen.
luecke = true, wenn beim Thema oder als gewählter Filter "Inhaltslücke", "Content Gap" oder "Search Gap" steht, sonst false.
Antworte exakt so: {"themen":[{"thema":"...","luecke":true}]}`, bilder);
  return (Array.isArray(r.daten?.themen) ? r.daten.themen : []).filter(t => t && typeof t.thema === 'string' && t.thema.trim())
    .map(t => ({ thema: t.thema.replace(/[\n*]/g, ' ').trim().slice(0, 80), luecke: t.luecke === true }));
}

// ---------- Trends
export function leseGoogleTrends(text) {
  return [...text.matchAll(/^[|\s]*([^|\n]+?)\s+(\d+(?:[.,]\d+)?[KM]?\+)\s+searches/gm)].map(m => ({ thema: m[1].trim(), volumen: m[2] })).slice(0, 30);
}

const system = (en, wo) => `Du planst kurze TikTok-Videos für Zuschauer ${wo}${en ? '. Die Videos sind auf Englisch. Du antwortest nur mit JSON. "thema", "suchbegriff" und "hook" schreibst du in natürlichem amerikanischem Englisch, nur "idee" auf Deutsch' : '. Du antwortest nur mit JSON und schreibst fehlerfreies, einfaches Deutsch'}.
Die Videos sind Erklärvideos und entstehen komplett am Computer: einfache Grafiken, Schrift und eine Sprecherstimme. Es gibt keine Kamera, keine gefilmten Szenen und keine echten Personen.
Verboten: Unglücke, Verbrechen, Todesfälle, Krankheiten und Gesundheitstipps, Krieg, Parteipolitik, Finanztipps, Gerüchte, echte Personen, Vereine, geschützte Figuren und Logos.
Erfinde keine Fakten und keine Zahlen.`;

const HOOK = 'erster Satz im Video, wie zu einem Freund: eine Alltagsszene in Du-Form, höchstens 12 Wörter, keine Werbung';
function ideenPrompt(insights, trends, quellen, fragen, stile, schonGemacht, en, landName) {
  return `Wähle bis zu 12 Themen, die gerade viele Leute interessieren, und mach aus jedem eine Video-Idee mit etwa 30 Sekunden.
Erlaubte Stile (nur diese Kürzel verwenden): ${stile.map(s => `${s} = ${STILE[s]}`).join('; ')}.
Bevorzuge zuerst Liste A, vor allem Themen mit Inhaltslücke, dann E, dann C, dann B. In B stehen viele Nachrichten und Namen: nimm daraus nur, was als neutrales Erklärvideo taugt. In E stecken auch Liedzeilen, Spiele und Witze: die ignorierst du.
Jedes Thema muss eine genaue Wissensfrage sein, die man in 30 Sekunden mit nachprüfbaren Fakten beantworten kann (Natur, Tiere, Weltall, Körper ohne Gesundheitstipps, Technik, Geschichte, Sprache, Essen, Alltag).
Gut: ${en ? '"Why does ice float", "How did salt get into the sea"' : '"Warum schwimmt Eis oben", "Wie kommt das Salz ins Meer"'}. Schlecht: "Wissenschaft", "Ruhige Backvideos", "DIY lohnt sich", "Grafiken für YouTube".
Nicht geeignet: Videos zum Anschauen oder Entspannen, Bastel- und Kochanleitungen, Anleitungen für Apps und Bildbearbeitung, Tipps für Creator, Vorlagen, Musik, Tänze, Meinungen und Listen mit Empfehlungen.
Aus einem Suchthema darfst du eine Wissensfrage machen, wenn sie zu dem passt, was die Leute dort suchen. Die wichtigen Wörter des Suchthemas müssen im Thema oder im Suchbegriff vorkommen. Lass alles andere weg.
Das Video muss jeden betreffen, nicht nur Fans von Wissenschaft. Am besten hat es der Zuschauer heute schon selbst erlebt ("Du gehst in die Küche und weißt nicht mehr, warum") und die Antwort ist anders, als er denkt.
Nimm bei gleicher Eignung das Thema mit den meisten Suchen und der überraschendsten Antwort. Höchstens 2 Themen aus demselben Gebiet (zum Beispiel Tiere).
Findest du so weniger als 8 Themen, ergänze eigene überraschende Alltagsfragen mit herkunft "D".
${schonGemacht.length ? `Schon gemacht, nicht noch einmal: ${schonGemacht.slice(0, 40).join('; ')}.` : ''}
viral 0 bis 10: wie stark das Thema laut den Listen gerade gefragt ist. Bei D höchstens 5.
alltag 0 bis 10: 10 = fast jeder kennt das aus dem eigenen Leben, 0 = betrifft kaum jemanden.
staunen 0 bis 10: 10 = die Antwort ist das Gegenteil von dem, was alle denken, 0 = weiß jeder schon.
teilen 0 bis 10: 10 = man schickt es sofort einem Freund ("das bist du!"), 0 = kein Grund zum Teilen.
passend 0 bis 10: wie gut sich die Antwort mit einfachen Grafiken zeigen lässt.
wissen 0 bis 10: 10 = klare Wissensfrage mit eindeutiger Antwort, 0 = Unterhaltung, Anleitung oder Meinung.
suchbegriff: 2 bis 4 Wörter, so wie jemand auf TikTok danach sucht.
wiki: Titel des Wikipedia-Artikels, in dem die Antwort steht (zum Beispiel ${en ? '"Earworm" für "Why songs get stuck in your head"' : '"Ohrwurm" für "Warum bleiben Lieder im Kopf"'}).
herkunft: "A", "B", "C", "D" oder "E".
nr_a: die Nummer aus Liste A, wenn die Idee genau dieses Thema behandelt, sonst null.
Antworte exakt so: {"ideen":[{"thema":"...","suchbegriff":"...","wiki":"...","stil":"${stile[0]}","herkunft":"A","nr_a":3,"viral":7,"alltag":8,"staunen":7,"teilen":6,"passend":8,"wissen":9,"heikel":false,"idee":"was man im Video sieht, 1 bis 2 Sätze","hook":"${HOOK}"}]}
heikel = true, wenn das Thema unter die Verbote fällt.

LISTE A, Creator Search Insights von TikTok:
${insights.length ? insights.map((t, nr) => `${nr}: ${t.thema}${t.luecke ? ' (Inhaltslücke)' : ''}${t.volumen != null ? ` | Suchen: ${t.volumen}` : ''}${t.videos != null ? ` | Videos: ${t.videos}` : ''}`).join('\n') : '(leer)'}

LISTE B, Google Trends ${landName}, letzte 7 Tage:
${trends.length ? trends.map(t => `- ${t.thema} (${t.volumen} Suchen)`).join('\n') : '(leer)'}

LISTE C, Webseiten über TikTok-Trends:
${quellen.length ? quellen.map(q => `${q.titel}\n${wichtigsteStellen(q.inhalt || q.beschreibung, 1800)}`).join('\n---\n') : '(leer)'}

LISTE E, Fragen, die Leute bei YouTube wirklich eintippen:
${fragen.length ? fragen.map(f => `- ${f}`).join('\n') : '(leer)'}`;
}

// Zweite Meinung: Die KI, die eine Idee erfindet, findet sie immer gut. Hier urteilt ein ungeduldiger Zuschauer.
const juryPrompt = (ideen, en) => `Du bist ein ungeduldiger TikTok-Zuschauer und wischst nach 1 Sekunde weiter, wenn dich etwas nicht betrifft. Bewerte diese Video-Ideen streng. Die meisten Ideen verdienen 3 bis 6, nur die besten 1 oder 2 bekommen 9 oder 10.
alltag: 10 = fast jeder kennt das aus dem eigenen Leben. staunen: 10 = die Antwort ist das Gegenteil von dem, was alle denken. teilen: 10 = ich schicke es sofort einem Freund.
hook: ein besserer erster Satz ${en ? 'auf Englisch' : 'auf Deutsch'}: ${HOOK}. Er verrät die Antwort nicht. Gut: ${en ? '"You walk into the kitchen. And then ... nothing."' : '"Du gehst in die Küche. Und dann ... nichts."'} Schlecht: ${en ? '"Did you know that doors erase your memory?"' : '"Wusstest du, dass Türen dein Gedächtnis löschen?"'}
Antworte exakt so, für jede Nummer: {"urteile":[{"nr":0,"alltag":5,"staunen":4,"teilen":3,"hook":"..."}]}

${ideen.map((i, nr) => `${nr}: ${i.thema}${i.idee ? ` (${i.idee})` : ''}`).join('\n')}`;

export function mitUrteil(ideen, urteile) {
  const je = new Map((Array.isArray(urteile) ? urteile : []).map(u => [+u?.nr, u]));
  return ideen.map((i, nr) => {
    const u = je.get(nr); if (!u) return i; const neu = { ...i };
    for (const k of ['alltag', 'staunen', 'teilen']) if (u[k] != null && Number.isFinite(+u[k])) neu[k] = i[k] == null ? klemm(u[k]) : (klemm(i[k]) + 2 * klemm(u[k])) / 3; // das strenge Urteil zählt doppelt
    if (typeof u.hook === 'string' && u.hook.trim().length > 5 && u.hook.trim().split(/\s+/).length <= 18) neu.hook = u.hook.trim();
    return neu;
  });
}

// Welches TikTok-Thema steckt hinter der Idee? Die Nummer der KI zählt nur, wenn die Wörter dazu passen.
export function tiktokThema(idee, insights) {
  const text = `${idee.thema} ${idee.suchbegriff || ''}`;
  const genau = insights.find(t => [idee.thema, idee.suchbegriff].some(x => x && normName(x) === normName(t.thema)));
  const genannt = idee.nr_a == null ? null : insights[+idee.nr_a];
  return genau || (genannt && kommtVor(genannt.thema, text) ? genannt : null);
}

// "258K" -> Punkte 0..10. Echte Suchzahlen von TikTok zählen mehr als die Schätzung der KI. 10K = 5, 100K = 7, 1M = 9.
export function punkteAusSuchen(volumen) {
  const m = /^\s*(\d+(?:[.,]\d+)?)\s*([KM])\b/i.exec(typeof volumen === 'string' ? volumen : '');
  if (!m) return null;
  const n = parseFloat(m[1].replace(',', '.')) * (m[2].toUpperCase() === 'M' ? 1e6 : 1e3);
  return n > 0 ? klemm(Math.round((3 + 2 * Math.log10(n / 1000)) * 10) / 10) : null;
}

// Bringt das Thema Leute zum Bleiben und Teilen? Die schwächste der drei Noten zählt extra, sonst gewinnt eine Idee, die nur in einem Punkt gut ist.
export function punkteHaken({ alltag, staunen, teilen }) {
  const n = [alltag, staunen, teilen].filter(x => x != null).map(klemm); if (!n.length) return 5; // alte Listen ohne Noten
  return 0.65 * n.reduce((p, q) => p + q, 0) / n.length + 0.35 * Math.min(...n);
}
// Woher kommt die Zahl für „Gefragt"? Echte Suchzahl vor Suchvorschlägen vor Schätzung. Eine Schätzung bekommt höchstens 5 Punkte.
export function nachfrage(i) {
  const zahl = punkteAusSuchen(i.tiktok?.volumen), vorschlag = punkteAusNachfrage(i.nachfrage);
  return zahl != null ? { punkte: zahl, art: 'zahl' } : vorschlag != null ? { punkte: vorschlag, art: 'vorschlag' } : { punkte: Math.min(5, klemm(i.viral)), art: 'geschaetzt' };
}

export function bewerteThema(i) {
  const l = i.insightLuecke ? 10 : i.luecke ? i.luecke.punkte : 4; // 4 = unbekannt, vorsichtig geschätzt
  const noten = { viral: nachfrage(i).punkte, luecke: l, haken: punkteHaken(i), passend: klemm(i.passend) };
  const teile = Object.fromEntries(Object.entries(THEMEN_GEWICHTE).map(([k, g]) => [k, g * noten[k] / 10]));
  return { ...i, teile, punkte: Math.round(Object.values(teile).reduce((p, q) => p + q, 0)) };
}

// Eine Websuche kostet 5 Punkte. Darum gibt es pro Tag nur zwei, eine davon jeden Tag anders.
export function websuchen(en, landName, wann, tag = new Date()) {
  const mal = en ? ['everyday things that have a surprising explanation', 'weird things your brain does explained', 'common myths everyone believes that are wrong', 'questions people ask about their body everyday curious', 'surprising facts about food in your kitchen', 'strange animal behavior explained simple', 'things you use every day hidden purpose']
    : ['Alltagsdinge mit überraschender Erklärung', 'seltsame Dinge die unser Gehirn macht einfach erklärt', 'verbreitete Irrtümer die fast jeder glaubt', 'kuriose Fragen über den eigenen Körper Alltag', 'überraschende Fakten über Lebensmittel in der Küche', 'seltsames Verhalten von Tieren einfach erklärt', 'Alltagsgegenstände mit versteckter Funktion'];
  return [en ? `TikTok trends this week ${wann}` : `TikTok Trends ${landName} diese Woche ${wann}`, mal[Math.floor(tag.getTime() / 86400000) % mal.length]];
}

// Ganz ohne Schlüssel: Jahrestage aus Wikipedia, gemessen an echten Suchanfragen. Ohne KI gibt es keine Bewertung von Haken und Lücke, darum steht dort nichts Erfundenes
async function ohneSchluessel(sprache, logbuch, melde) {
  melde('Ohne KI-Schlüssel suche ich Themen bei Wikipedia: Was geschah an diesem Tag?'); const alt = new Set(logbuch.map(l => normName(l.name))), l = (await holeTagesthemen(sprache)).filter(i => !alt.has(normName(i.thema))); if (!l.length) throw new Error('Ich konnte gerade nichts finden. Prüfe dein Internet.');
  return { zeit: new Date().toISOString(), ki: 'ohne KI, Wikipedia', quellen: [{ titel: 'Wikipedia, an diesem Tag', url: `https://${sprache}.wikipedia.org/` }], ideen: l.slice(0, 12).map(i => ({ thema: i.thema, stil: FERTIGE_STILE[0], herkunft: 'W', idee: `Passt zum ${i.tag.split('-').reverse().slice(0, 2).join('.')}. Poste es an diesem Tag.`, viral: 5, alltag: 4, staunen: Math.min(8, 3 + i.wert / 2), teilen: 5, passend: 7, wissen: 8 })) };
}
export async function starteThemenScout(einstellungen, insightsText, logbuch, melde = () => {}) {
  { const k = einstellungen.schluessel || {}; if (!(k.groq || k.openrouter || k.mistral || k.google)) return ohneSchluessel(videoSprache(einstellungen), logbuch, melde); }
  const stile = FERTIGE_STILE, sprache = videoSprache(einstellungen), en = sprache === 'en', land = themenLand(einstellungen), { name: landName, wo } = LAENDER[land];
  // Erst die selbst eingetragenen Themen, dann die automatisch geholten ohne Doppelte.
  const eigene = leseInsights(insightsText);
  const auto = await holeInsights(einstellungen, melde);
  const insights = [...eigene, ...auto.filter(t => !eigene.some(e => normName(e.thema) === normName(t.thema)))].slice(0, einstellungen.schluessel.groq ? 40 : 100);
  const datum = new Date(), wann = `${(en ? MONATE_EN : MONATE)[datum.getMonth()]} ${datum.getFullYear()}`;

  melde(`Lese Google Trends (${landName}) …`);
  let trends = [];
  try { trends = leseGoogleTrends(await leseSeite(trendsUrl(land), 60000)); } catch (e) { melde(`Google Trends übersprungen: ${e.message}`); }

  // Was heute schon gesucht wurde, wird nicht noch einmal bezahlt.
  const heute = `${datum.toISOString().slice(0, 10)} ${land} ${sprache}`, tag = ladeThemenTag(heute);
  if (!tag.fragen.length) { tag.fragen = await holeFragen(sprache, land, melde); speichereThemenTag(tag); }
  for (const a of websuchen(en, landName, wann, datum)) {
    if (tag.gesucht.includes(a)) continue;
    melde(`Suche: ${a}`);
    try {
      for (const q of (await suche(einstellungen, a, { max: 3, land })).filter(q => (q.inhalt || '').length >= 400).slice(0, 2)) if (!tag.quellen.some(x => x.url === q.url)) tag.quellen.push({ titel: q.titel, url: q.url, inhalt: wichtigsteStellen(q.inhalt, 1800) });
      tag.gesucht.push(a); speichereThemenTag(tag);
    } catch (e) { melde(`Suche übersprungen: ${e.message}`); }
  }
  const { quellen, fragen } = tag;
  if (!insights.length && !trends.length && !quellen.length && !fragen.length) throw new Error('Keine Trends gefunden. Prüfe den Firecrawl-Schlüssel und die Internetverbindung.');

  melde(`KI wählt aus ${insights.length} TikTok-Themen, ${fragen.length} Suchfragen, ${trends.length} Google-Trends und ${quellen.length} Webseiten …`);
  const schonGemacht = [...logbuch.map(l => l.name), ...tag.ideen.map(i => i.thema)]; // bei der nächsten Suche am selben Tag kommen neue Ideen dazu
  const zuKurz = einstellungen.schluessel.groq ? 3 : 6; // Groq erlaubt nur kleine Anfragen
  const r = await frageKI(einstellungen, [{ role: 'system', content: system(en, wo) }, { role: 'user', content: ideenPrompt(insights, trends, quellen.slice(0, zuKurz), fragen.slice(0, einstellungen.schluessel.groq ? 20 : 45), stile, schonGemacht, en, landName) }], { temperatur: 0.6 });
  const gesehen = new Set();
  let ideen = (Array.isArray(r.daten?.ideen) ? r.daten.ideen : []).filter(i => {
    if (!i || !i.thema || i.heikel === true || (i.wissen != null && klemm(i.wissen) < 6) || !fuerAlle(i)) return false;
    const n = normName(i.thema);
    if (gesehen.has(n) || schonGemacht.some(s => normName(s) === n)) return false;
    gesehen.add(n); return true;
  }).map(i => ({ ...i, stil: stile.includes(i.stil) ? i.stil : stile[0], suchbegriff: i.suchbegriff || i.thema, viral: i.herkunft === 'D' ? Math.min(5, klemm(i.viral)) : i.viral }))
    .map(i => { const t = tiktokThema(i, insights); return { ...i, herkunft: i.herkunft === 'E' && !fragen.length ? 'D' : i.herkunft, sprache, tiktok: t, insightLuecke: !!t?.luecke }; });
  if (!ideen.length && !tag.ideen.length) throw new Error('Die KI hat keine passenden Themen gefunden. Versuch es noch einmal.');

  if (ideen.length) {
    melde('Eine zweite KI prüft streng: Würde man weiterwischen?');
    try { ideen = mitUrteil(ideen, (await frageKI(einstellungen, [{ role: 'system', content: system(en, wo) }, { role: 'user', content: juryPrompt(ideen, en) }], { nichtModell: r.modell, temperatur: 0.3 })).daten?.urteile); }
    catch (e) { melde(`Zweite Meinung übersprungen: ${e.message}`); }
  }
  const sortiert = l => l.map(bewerteThema).sort((a, b) => b.punkte - a.punkte);
  // Suchvorschläge kosten nichts, darum werden alle Ideen ohne echte Suchzahl geprüft.
  melde('Prüfe, ob die Themen wirklich gesucht werden …');
  await Promise.all(ideen.filter(i => punkteAusSuchen(i.tiktok?.volumen) == null).map(async i => { i.nachfrage = await messeNachfrage(i.suchbegriff, sprache, land); }));
  // Von TikTok bestätigte Lücken müssen nicht noch einmal geschätzt werden.
  const offen = sortiert(ideen).slice(0, ZEIGEN).filter(i => !i.insightLuecke);
  for (const [n, i] of offen.entries()) {
    const key = normName(i.suchbegriff);
    if (!(key in tag.luecken)) { melde(`Inhaltslücke ${n + 1}/${offen.length}: ${i.suchbegriff}`); const l = await messeLuecke(einstellungen, i.suchbegriff, land); if (l) tag.luecken[key] = l; }
  }
  // Frühere Ideen von heute bleiben im Rennen, außer sie sind schon im Logbuch.
  const fertig = new Set(logbuch.map(l => normName(l.name)));
  ideen = sortiert([...ideen, ...tag.ideen.filter(i => !fertig.has(normName(i.thema)))].map(i => ({ ...i, luecke: tag.luecken[normName(i.suchbegriff)] ?? i.luecke })));
  tag.ideen = ideen.slice(0, 24); speichereThemenTag(tag);
  return { zeit: new Date().toISOString(), ki: `${r.anbieter} (${r.modell})`, ideen, quellen: quellen.map(q => ({ titel: q.titel, url: q.url })) };
}
