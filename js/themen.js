// Themen-Scout für normale Videos (ohne Produktlink):
// sucht virale Themen, misst die Inhaltslücke auf TikTok und macht daraus fertige Video-Ideen.
import { LAENDER, themenLand, videoSprache } from './laender.js';
import { frageKI, liesBilder } from './ki.js';
import { suche, leseSeite, wichtigsteStellen } from './suche.js';
import { holeInsights } from './insights.js';
import { normName, kommtVor } from './scout.js';

export const MONATE_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export const THEMEN_GEWICHTE = { luecke: 45, viral: 35, passend: 20 };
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

function ideenPrompt(insights, trends, quellen, stile, schonGemacht, en, landName) {
  return `Wähle bis zu 10 Themen, die gerade viele Leute interessieren, und mach aus jedem eine Video-Idee mit etwa 30 Sekunden.
Erlaubte Stile (nur diese Kürzel verwenden): ${stile.map(s => `${s} = ${STILE[s]}`).join('; ')}.
Bevorzuge zuerst Liste A, vor allem Themen mit Inhaltslücke, dann C, dann B. In B stehen viele Nachrichten und Namen: nimm daraus nur, was als neutrales Erklärvideo taugt.
Jedes Thema muss eine genaue Wissensfrage sein, die man in 30 Sekunden mit nachprüfbaren Fakten beantworten kann (Natur, Tiere, Weltall, Körper ohne Gesundheitstipps, Technik, Geschichte, Sprache, Essen, Alltag).
Gut: ${en ? '"Why does ice float", "How did salt get into the sea"' : '"Warum schwimmt Eis oben", "Wie kommt das Salz ins Meer"'}. Schlecht: "Wissenschaft", "Ruhige Backvideos", "DIY lohnt sich", "Grafiken für YouTube".
Nicht geeignet: Videos zum Anschauen oder Entspannen, Bastel- und Kochanleitungen, Anleitungen für Apps und Bildbearbeitung, Tipps für Creator, Vorlagen, Musik, Tänze, Meinungen und Listen mit Empfehlungen.
Aus einem Suchthema darfst du eine Wissensfrage machen, wenn sie zu dem passt, was die Leute dort suchen. Die wichtigen Wörter des Suchthemas müssen im Thema oder im Suchbegriff vorkommen. Lass alles andere weg.
Nimm bei gleicher Eignung das Thema mit den meisten Suchen und der überraschendsten Antwort.
Findest du so weniger als 8 Themen, ergänze eigene überraschende Alltagsfragen mit herkunft "D".
${schonGemacht.length ? `Schon gemacht, nicht noch einmal: ${schonGemacht.slice(0, 40).join('; ')}.` : ''}
viral 0 bis 10: wie stark das Thema laut den Listen gerade gefragt ist. Bei D höchstens 5.
passend 0 bis 10: wie gut sich die Antwort mit einfachen Grafiken zeigen lässt.
wissen 0 bis 10: 10 = klare Wissensfrage mit eindeutiger Antwort, 0 = Unterhaltung, Anleitung oder Meinung.
suchbegriff: 2 bis 4 Wörter, so wie jemand auf TikTok danach sucht.
herkunft: "A", "B", "C" oder "D".
nr_a: die Nummer aus Liste A, wenn die Idee genau dieses Thema behandelt, sonst null.
Antworte exakt so: {"ideen":[{"thema":"...","suchbegriff":"...","stil":"${stile[0]}","herkunft":"A","nr_a":3,"viral":7,"passend":8,"wissen":9,"heikel":false,"idee":"was man im Video sieht, 1 bis 2 Sätze","hook":"erster Satz im Video"}]}
heikel = true, wenn das Thema unter die Verbote fällt.

LISTE A, Creator Search Insights von TikTok:
${insights.length ? insights.map((t, nr) => `${nr}: ${t.thema}${t.luecke ? ' (Inhaltslücke)' : ''}${t.volumen != null ? ` | Suchen: ${t.volumen}` : ''}${t.videos != null ? ` | Videos: ${t.videos}` : ''}`).join('\n') : '(leer)'}

LISTE B, Google Trends ${landName}, letzte 7 Tage:
${trends.length ? trends.map(t => `- ${t.thema} (${t.volumen} Suchen)`).join('\n') : '(leer)'}

LISTE C, Webseiten über TikTok-Trends:
${quellen.length ? quellen.map(q => `${q.titel}\n${wichtigsteStellen(q.inhalt || q.beschreibung, 1800)}`).join('\n---\n') : '(leer)'}`;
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

export function bewerteThema(i) {
  const l = i.insightLuecke ? 10 : i.luecke ? i.luecke.punkte : 4; // 4 = unbekannt, vorsichtig geschätzt
  const teile = { luecke: THEMEN_GEWICHTE.luecke * l / 10, viral: THEMEN_GEWICHTE.viral * klemm(punkteAusSuchen(i.tiktok?.volumen) ?? i.viral) / 10, passend: THEMEN_GEWICHTE.passend * klemm(i.passend) / 10 };
  return { ...i, teile, punkte: Math.round(teile.luecke + teile.viral + teile.passend) };
}

export async function starteThemenScout(einstellungen, insightsText, logbuch, melde = () => {}) {
  const stile = FERTIGE_STILE, sprache = videoSprache(einstellungen), en = sprache === 'en', land = themenLand(einstellungen), { name: landName, wo } = LAENDER[land];
  // Erst die selbst eingetragenen Themen, dann die automatisch geholten ohne Doppelte.
  const eigene = leseInsights(insightsText);
  const auto = await holeInsights(einstellungen, melde);
  const insights = [...eigene, ...auto.filter(t => !eigene.some(e => normName(e.thema) === normName(t.thema)))].slice(0, einstellungen.schluessel.groq ? 40 : 100);
  const datum = new Date(), wann = `${(en ? MONATE_EN : MONATE)[datum.getMonth()]} ${datum.getFullYear()}`;

  melde(`Lese Google Trends (${landName}) …`);
  let trends = [];
  try { trends = leseGoogleTrends(await leseSeite(trendsUrl(land), 60000)); } catch (e) { melde(`Google Trends übersprungen: ${e.message}`); }

  const quellen = [];
  const anfragen = en ? [`TikTok trends this week ${wann}`, 'curious everyday questions explained why does this happen', `surprising science facts ${wann}`] : [`TikTok Trends ${landName} diese Woche ${wann}`, 'kuriose Alltagsfragen einfach erklärt warum ist das so', `überraschende Fakten Wissen aktuell ${wann}`];
  for (const a of anfragen) {
    melde(`Suche: ${a}`);
    try {
      for (const q of (await suche(einstellungen, a, { max: 3, land })).filter(q => (q.inhalt || '').length >= 400).slice(0, 2)) if (!quellen.some(x => x.url === q.url)) quellen.push(q);
    } catch (e) { melde(`Suche übersprungen: ${e.message}`); }
  }
  if (!insights.length && !trends.length && !quellen.length) throw new Error('Keine Trends gefunden. Prüfe den Firecrawl-Schlüssel und die Internetverbindung.');

  melde(`KI wählt aus ${insights.length} TikTok-Themen, ${trends.length} Google-Trends und ${quellen.length} Webseiten …`);
  const schonGemacht = logbuch.map(l => l.name);
  const zuKurz = einstellungen.schluessel.groq ? 3 : 6; // Groq erlaubt nur kleine Anfragen
  const r = await frageKI(einstellungen, [{ role: 'system', content: system(en, wo) }, { role: 'user', content: ideenPrompt(insights, trends, quellen.slice(0, zuKurz), stile, schonGemacht, en, landName) }], { temperatur: 0.6 });
  const gesehen = new Set();
  let ideen = (Array.isArray(r.daten?.ideen) ? r.daten.ideen : []).filter(i => {
    if (!i || !i.thema || i.heikel === true || (i.wissen != null && klemm(i.wissen) < 6) || !fuerAlle(i)) return false;
    const n = normName(i.thema);
    if (gesehen.has(n) || schonGemacht.some(s => normName(s) === n)) return false;
    gesehen.add(n); return true;
  }).map(i => ({ ...i, stil: stile.includes(i.stil) ? i.stil : stile[0], suchbegriff: i.suchbegriff || i.thema, viral: i.herkunft === 'D' ? Math.min(5, klemm(i.viral)) : i.viral }))
    .map(i => { const t = tiktokThema(i, insights); return { ...i, sprache, tiktok: t, insightLuecke: !!t?.luecke }; });
  if (!ideen.length) throw new Error('Die KI hat keine passenden Themen gefunden. Versuch es noch einmal.');

  ideen = ideen.map(bewerteThema).sort((a, b) => b.punkte - a.punkte);
  // Von TikTok bestätigte Lücken müssen nicht noch einmal geschätzt werden.
  const offen = ideen.slice(0, 5).filter(i => !i.insightLuecke);
  for (const [n, i] of offen.entries()) {
    melde(`Inhaltslücke ${n + 1}/${offen.length}: ${i.suchbegriff}`);
    i.luecke = await messeLuecke(einstellungen, i.suchbegriff, land);
  }
  ideen = ideen.map(bewerteThema).sort((a, b) => b.punkte - a.punkte);
  return { zeit: new Date().toISOString(), ki: `${r.anbieter} (${r.modell})`, ideen, quellen: quellen.map(q => ({ titel: q.titel, url: q.url })) };
}
