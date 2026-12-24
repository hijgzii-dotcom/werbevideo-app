// Produkt-Scout: sucht im Internet, fragt zwei KIs, bewertet, liefert die Top 3.
import { frageKI } from './ki.js';
import { suche, wichtigsteStellen } from './suche.js';
import { holeUsVerkaeufe, beliebtheitAusVerkauf } from './usshop.js';
import { ladeProduktTag, speichereProduktTag } from './speicher.js';
import { messeLuecke, inInsights, MONATE_EN } from './themen.js';
import { LAENDER, landVon, themenLand, videoSprache, geld } from './laender.js';

const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export const GEWICHTE = { beliebtheit: 35, provision: 25, ungewoehnlich: 20, anlockend: 20, lueckeMax: 10 };
export const FILTER = { preisMin: 8, preisMax: 50, provisionMinProzent: 10, provisionMinEuro: 1, konkretMin: 7 };

// Eine Suche pro Kategorie (höchstens 4) und zwei allgemeine. Gesucht werden Listen und Tests mit echten Produkten.
const KATEGORIE_EN = [[/küche|kochen/i, 'kitchen'], [/haushalt|putz|wohn|ordnung/i, 'home'], [/kosmetik|pflege|schönheit/i, 'beauty'], [/haustier|hund|katze|tier/i, 'pet'], [/spiel|hobby/i, 'toy'], [/garten|werkzeug|heimwerk/i, 'garden and tool'], [/deko|licht|lampe/i, 'home decor']];
export function suchanfragen(kategorien, datum = new Date(), land = 'DE') {
  if (LAENDER[land].sprache === 'en') {
    const jahr = datum.getFullYear(), k = (kategorien.length ? kategorien : ['Küche', 'Haushalt', 'Gadgets']).slice(0, 4);
    return [
      `${LAENDER[land].shop ? 'TikTok viral' : 'TikTok Shop'} ${LAENDER[land].suchort} best selling products list ${MONATE_EN[datum.getMonth()]} ${jahr}`,
      ...k.map(x => /essen|trinken|food|snack/i.test(x) ? `viral TikTok snacks candy drinks to buy ${jahr}`
        : /gadget/i.test(x) ? `viral TikTok gadgets tested ${jahr}` : `viral TikTok ${KATEGORIE_EN.find(([muster]) => muster.test(x))?.[1] || x} gadgets tested ${jahr}`),
      `weird genius gadgets to buy under 30 ${LAENDER[land].waehrung} ${jahr}`,
    ];
  }
  const monat = MONATE[datum.getMonth()], jahr = datum.getFullYear();
  const k = (kategorien.length ? kategorien : ['Küche', 'Haushalt', 'Gadgets']).slice(0, 4);
  return [
    `${LAENDER[land].shop ? 'TikTok virale' : 'TikTok Shop'} ${LAENDER[land].name} Bestseller Produkte Liste ${monat} ${jahr}`,
    ...k.map(x => /essen|trinken|food|snack/i.test(x)
      ? `virale TikTok Snacks Süßigkeiten Getränke kaufen ${jahr}`
      : /gadget/i.test(x) ? `virale TikTok Gadgets getestet ${jahr}` : `virale TikTok ${x} Gadgets getestet ${jahr}`),
    `kuriose geniale Gadgets kaufen unter 30 ${LAENDER[land].waehrung === 'EUR' ? 'Euro' : 'Franken'} ${jahr}`,
  ];
}

export const normName = s => (s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9äöüß ]+/g, ' ').replace(/\s+/g, ' ').trim();

export function kommtVor(name, text) {
  const t = normName(text);
  const woerter = normName(name).split(' ').filter(w => w.length >= 4);
  if (!woerter.length) return t.includes(normName(name));
  const treffer = woerter.filter(w => t.includes(w)).length;
  return treffer >= Math.min(2, woerter.length);
}

const system = z => `Du bist ein erfahrener TikTok-Shop-Produktscout für Käufer ${z.wo}. Du antwortest nur mit JSON und schreibst fehlerfreies Deutsch.${z.en ? ' Nur "hook" schreibst du auf Englisch.' : ''}
Ein gutes Produkt ist ein einzelner, kaufbarer Gegenstand (oder ein abgepackter Snack), bei dem jeder sofort weiß, was im Paket ankommt.
Gut: "Elektrischer Mini-Gemüsehacker", "Wiederverwendbarer Fusselentferner mit Akku", "Dubai-Schokolade mit Pistaziencreme".
Schlecht: Gerichte und Rezepte ("Käsefondue"), Oberbegriffe ("Küchengadgets", "Foodbox"), reine Markennamen oder unklare Sets ("Zwilling Set"), Apps, Dienstleistungen, Abos, Gutscheine.
Nimm nur Produkte, die in den Quellen wirklich vorkommen. Erfinde nichts. Lieber wenige gute Produkte als viele schlechte.
Keine Produkte mit Gesundheits- oder Heilversprechen, keine Medikamente, Nahrungsergänzung, Waffen, Erwachsenenartikel.`;

// Kleine Päckchen, damit jede Anfrage ins Gratis-Limit von Groq (8.000 Token pro Minute) passt.
// Ohne Groq-Schlüssel darf jede Quelle länger sein.
const PAKET = 4, ZEICHEN_GROQ = 2200, ZEICHEN_SONST = 6000, MAX_QUELLEN = 12;

// Womit der Bot sucht: "suchbegriff" auf TikTok (Sprache der Videos), "shopbegriff" in Läden des Landes.
const begriffe = z => `suchbegriff = 2 bis 4 Wörter, so wie jemand auf TikTok nach dem Produkt sucht, auf ${z.en ? 'Englisch' : 'Deutsch'}.
shopbegriff = 2 bis 5 Wörter, mit denen man es ${z.wo} in einem Onlineshop findet, auf ${z.shopEn ? 'Englisch' : 'Deutsch'}.`;

function extraktionsPrompt(quellen, kategorien, ab, zeichen, z) {
  const text = quellen.map((q, i) => `[Q${i + ab}] ${q.titel}\n${q.url}\n${wichtigsteStellen(q.inhalt || q.beschreibung, zeichen)}`).join('\n\n---\n\n');
  return `Lies die Quellen und finde bis zu 8 konkrete Produkte, die sich für ein 30-Sekunden-TikTok-Werbevideo eignen.
Bevorzugte Kategorien: ${kategorien.join(', ') || 'egal'}.
Bewerte jedes Produkt von 0 bis 10:
- beliebtheit: wie stark es gerade gekauft oder gehypt wird (laut Quellen)
- ungewoehnlich: "Was ist das denn?"-Effekt
- anlockend: Wow-Effekt in der ersten Sekunde, gut im Video zu zeigen
- konkret: 10 = ein ganz bestimmter Gegenstand, 0 = Oberbegriff, Gericht, Marke oder unklar
name = klarer deutscher Produktname (was es ist und was es besonders macht).
name_quelle = die Bezeichnung genau so, wie sie in der Quelle steht (auch auf Englisch).
hook = ein kurzer, natürlicher ${z.en ? 'englischer' : 'deutscher'} Satz. Keine Zahlen und keine Versprechen, die nicht in der Quelle stehen.
${begriffe(z)}
Schätze provision_prozent (typische TikTok-Shop-Affiliate-Provision für so ein Produkt ${z.wo}, meist 5 bis 25).
Antworte exakt in diesem JSON-Format:
{"produkte":[{"name":"...","name_quelle":"...","kategorie":"...","preis_eur":19.99,"quellen":[0,2],"beliebtheit":7,"ungewoehnlich":6,"anlockend":8,"konkret":9,"provision_prozent":12,"gesundheitsversprechen":false,"warum":"ein Satz","hook":"erster Satz fürs Video","suchbegriff":"...","shopbegriff":"..."}]}
preis_eur = typischer Preis in ${z.waehrung} oder null, wenn unbekannt.

QUELLEN:
${text}`;
}

const MAX_US_GROQ = 45, MAX_US_SONST = 90;

function usPrompt(liste, z) {
  return `Das sind echte Verkaufszahlen aus TikTok Shop USA. Wähle bis zu 10 Produkte, die sich für ein 30-Sekunden-TikTok-Werbevideo ${z.wo} eignen.
Nimm Produkte mit "Was ist das denn?"- oder Wow-Effekt. Keine Alltagsware wie Müllbeutel, Papier oder Reinigungsmittel${z.land === 'US' ? '' : ', nichts, was nur in den USA Sinn ergibt'}.
Bewerte von 0 bis 10: ungewoehnlich, anlockend (gut im Video zu zeigen), konkret (10 = ein ganz bestimmter Gegenstand).
name = kurzer, klarer deutscher Produktname (was es ist und was es besonders macht), ohne Marke.
hook = ein kurzer, natürlicher ${z.en ? 'englischer' : 'deutscher'} Satz fürs Video. Keine Zahlen und keine Versprechen.
${begriffe(z)}
Schätze provision_prozent (typische TikTok-Shop-Affiliate-Provision ${z.wo}, meist 5 bis 25).
Antworte exakt so: {"produkte":[{"nr":0,"name":"...","kategorie":"...","ungewoehnlich":6,"anlockend":8,"konkret":9,"provision_prozent":12,"gesundheitsversprechen":false,"warum":"ein Satz","hook":"...","suchbegriff":"...","shopbegriff":"..."}]}

LISTE:
${liste.map((p, nr) => `${nr}: ${p.titel.slice(0, 130)} | ${p.verkauft} verkauft | $${p.preisUsd ?? '?'}`).join('\n')}`;
}

// Produkte aus TikTok Shop USA: Die KI wählt nur aus, die Verkaufszahl kommt immer von der Seite.
async function usProdukte(einstellungen, kategorien, melde, z) {
  const liste = (await holeUsVerkaeufe(kategorien, melde)).slice(0, einstellungen.schluessel.groq ? MAX_US_GROQ : MAX_US_SONST);
  if (!liste.length) return [];
  melde(`KI wählt aus ${liste.length} US-Produkten mit echten Verkaufszahlen …`);
  const r = await frageKI(einstellungen, [{ role: 'system', content: system(z) }, { role: 'user', content: usPrompt(liste, z) }]);
  const nrGesehen = new Set();
  return (Array.isArray(r.daten.produkte) ? r.daten.produkte : []).flatMap(p => {
    const nr = p?.nr == null ? -1 : +p.nr, us = liste[nr];
    if (!us || !p.name || nrGesehen.has(nr)) return [];
    nrGesehen.add(nr);
    return [{ ...p, name_quelle: us.titel, us, ki: { anbieter: r.anbieter, modell: r.modell }, beliebtheit: beliebtheitAusVerkauf(us), preis_eur: us.preisUsd == null ? null : Math.round(us.preisUsd * z.kurs * 100) / 100, quellenUrls: [us.url] }];
  });
}

function pruefPrompt(produkte, z) {
  return `Hier ist eine Produktliste eines anderen Scouts für TikTok-Shop-Werbevideos ${z.wo}.
Prüfe jedes Produkt kritisch und gib für JEDES Produkt deine eigene Bewertung (0 bis 10) mit derselben nr zurück.
konkret: 10 = ein ganz bestimmter, kaufbarer Gegenstand, 0 = Oberbegriff, Gericht, reine Marke oder unklar.
Setze "echt": false, wenn es kein konkretes, kaufbares Produkt ist oder nach Erfindung klingt.
Setze "gesundheitsversprechen": true, wenn ein Video dafür wahrscheinlich Heil- oder Gesundheitsversprechen bräuchte.
Antworte exakt so: {"pruefung":[{"nr":0,"echt":true,"konkret":9,"beliebtheit":6,"ungewoehnlich":5,"anlockend":7,"provision_prozent":10,"gesundheitsversprechen":false}]}

LISTE:
${JSON.stringify(produkte.map((p, nr) => ({ nr, name: p.name, kategorie: p.kategorie, original: p.us?.titel.slice(0, 100), preis_eur: p.preis_eur, warum: p.warum })))}`;
}

// Offene Frage bei US-Produkten: Gibt es das auch im Land des Nutzers, und was kostet es dort?
// Die KI darf nur anhand der Suchtreffer antworten. Ihre Antwort zählt nur mit gültigem Treffer als Beleg.
const MAX_LAND_PRUEFUNG = 6;

function landPrompt(liste, z) {
  return `Prüfe für jedes Produkt anhand der Suchtreffer, ob man es (oder ein praktisch gleiches Produkt) ${z.wo} kaufen kann.
Nutze nur die Treffer, nicht dein Vorwissen. Ein Artikel oder Video ohne Kaufmöglichkeit ist kein Beleg.
status: "ja" = mindestens ein Treffer ist ein Angebot für so ein Produkt ${z.wo}, "nein" = die Treffer zeigen nur andere Produkte, "unklar" = nicht zu erkennen.
treffer = Nummer des besten Treffers oder null. preis_eur = Preis in ${z.waehrung} genau so, wie er in diesem Treffer steht, sonst null.
Antworte exakt so: {"antworten":[{"nr":0,"status":"ja","treffer":2,"preis_eur":19.99}]}

${liste.map(({ p, treffer }, nr) => `PRODUKT ${nr}: ${p.name} (US-Titel: ${p.us.titel.slice(0, 100)})\n${treffer.map((t, i) => `  [${i}] ${t.titel} | ${t.url} | ${(t.beschreibung || '').slice(0, 220)}`).join('\n')}`).join('\n\n')}`;
}

export function preisImText(preis, text) {
  const [ganz, cent] = Number(preis).toFixed(2).split('.');
  return new RegExp(`(^|[^\\d.,])${ganz}(${cent === '00' ? '([.,]00)?' : `[.,]${cent}`})(?![\\d]|[.,]\\d)`).test(text);
}

async function pruefeLand(einstellungen, produkte, melde, z) {
  if (z.land === 'US') { for (const p of produkte) p.imLand = { status: 'ja', url: p.us.url, preis: p.preis_eur }; return; } // die Zahlen kommen schon von dort
  const liste = [];
  for (const [i, p] of produkte.entries()) {
    melde(`Gibt es das ${z.wo}? ${i + 1}/${produkte.length}: ${p.name}`);
    try {
      const treffer = await suche(einstellungen, z.shopEn ? `buy ${p.shopbegriff || p.name} price` : `${p.shopbegriff || p.name} kaufen Preis ${z.waehrung === 'EUR' ? '€' : z.waehrung}`, { mitInhalt: false, max: 8, land: z.land });
      if (treffer.length) liste.push({ p, treffer });
    } catch (e) { melde(`Prüfung übersprungen: ${e.message}`); }
  }
  if (!liste.length) return;
  try {
    const r = await frageKI(einstellungen, [{ role: 'system', content: 'Du prüfst Fakten streng anhand von Suchtreffern und antwortest nur mit JSON.' }, { role: 'user', content: landPrompt(liste, z) }], { temperatur: 0 });
    for (const a of Array.isArray(r.daten.antworten) ? r.daten.antworten : []) {
      const eintrag = a?.nr == null ? null : liste[+a.nr];
      if (!eintrag) continue;
      const beleg = a.treffer == null ? null : eintrag.treffer[+a.treffer];
      const status = a.status === 'ja' && beleg ? 'ja' : a.status === 'nein' ? 'nein' : 'unklar';
      const preis = zahl(a.preis_eur, null);
      const echterPreis = status === 'ja' && preis > 0 && preisImText(preis, `${beleg.titel} ${beleg.beschreibung}`);
      eintrag.p.imLand = { status, url: status === 'ja' ? beleg.url : null, preis: echterPreis ? preis : null };
      if (echterPreis) eintrag.p.preis_eur = preis;
    }
  } catch (e) { melde(`Prüfung ${z.wo} übersprungen: ${e.message}`); }
}

const zahl = (x, d = 0) => (x != null && Number.isFinite(+x) ? +x : d);
const klemm = x => Math.max(0, Math.min(10, zahl(x)));

// Inhaltslücke: von TikTok bestätigt (Creator Search Insights) = volle Punkte, sonst aus der TikTok-Suche geschätzt.
export function luecke(p) {
  if (p.insightLuecke) return GEWICHTE.lueckeMax;
  return p.lueckeInfo ? GEWICHTE.lueckeMax * p.lueckeInfo.punkte / 10 : 0;
}

export function bewerte(p) {
  const pct = p.provisionBestaetigt ?? p.provision_prozent;
  const euro = p.preis_eur != null && pct != null ? p.preis_eur * pct / 100 : null;
  const teile = {
    beliebtheit: GEWICHTE.beliebtheit * klemm(p.beliebtheit) / 10,
    provision: euro == null ? GEWICHTE.provision * 0.4 : GEWICHTE.provision * Math.min(1, euro / 3),
    ungewoehnlich: GEWICHTE.ungewoehnlich * klemm(p.ungewoehnlich) / 10,
    anlockend: GEWICHTE.anlockend * klemm(p.anlockend) / 10,
    luecke: luecke(p),
  };
  const gruende = [];
  if (p.preis_eur != null && (p.preis_eur < FILTER.preisMin || p.preis_eur > FILTER.preisMax)) gruende.push(`Preis ${geld(p.preis_eur, p.land)} außerhalb ${FILTER.preisMin}–${FILTER.preisMax} ${LAENDER[p.land || 'DE'].waehrung}`);
  if (p.gesundheitsversprechen) gruende.push('braucht Gesundheitsversprechen');
  if (p.provisionBestaetigt != null && p.provisionBestaetigt < FILTER.provisionMinProzent) gruende.push(`Provision unter ${FILTER.provisionMinProzent} %`);
  if (p.provisionBestaetigt != null && euro != null && euro < FILTER.provisionMinEuro) gruende.push(`unter ${geld(FILTER.provisionMinEuro, p.land)} pro Verkauf`);
  if ((p.imLand || p.deutschland)?.status === 'nein') gruende.push(`${LAENDER[p.land || 'DE'].wo} nicht gefunden`);
  if (p.echt === false) gruende.push('von der Prüf-KI als unecht markiert');
  if (p.konkret != null && klemm(p.konkret) < FILTER.konkretMin) gruende.push('zu ungenau, kein bestimmtes Produkt');
  if (p.imLogbuch) gruende.push('schon im Logbuch');
  const punkte = Object.values(teile).reduce((a, b) => a + b, 0);
  return { ...p, teile, punkte: Math.round(punkte), provisionEuro: euro, ausgeschlossen: gruende };
}

// Hauptablauf. melde(text) zeigt den Fortschritt an.
export async function starteScout(einstellungen, logbuch, melde = () => {}, insights = []) {
  const kategorien = einstellungen.kategorien;
  const land = landVon(einstellungen), z = { ...LAENDER[land], land, en: videoSprache(einstellungen) === 'en', shopEn: LAENDER[land].sprache === 'en' };
  const anfragen = suchanfragen(kategorien, new Date(), land);
  // Läuft neben der Internetsuche her, weil das Lesen der Shop-Seiten gut eine Minute dauert.
  const usaLaeuft = usProdukte(einstellungen, kategorien, melde, z).catch(e => { melde(`US-Verkaufszahlen übersprungen: ${e.message}`); return []; });
  const quellen = [], tag = ladeProduktTag(`${new Date().toISOString().slice(0, 10)} ${land}`);
  for (const [i, a] of anfragen.entries()) {
    melde(`Suche ${i + 1}/${anfragen.length}: ${a}`);
    try {
      if (!tag.seiten[a]) {
        const treffer = (await suche(einstellungen, a, { max: 3, land })).map(q => ({ ...q, inhalt: wichtigsteStellen(q.inhalt || '', 2 * ZEICHEN_SONST) }));
        if (treffer.length) { tag.seiten[a] = treffer; speichereProduktTag(tag); }
      }
      for (const [rang, q] of (tag.seiten[a] || []).entries()) if (!quellen.some(x => x.url === q.url)) quellen.push({ ...q, rang });
    } catch (e) { melde(`Suche übersprungen: ${e.message}`); }
  }
  const ausUsa = await usaLaeuft;
  if (!quellen.length && !ausUsa.length) throw new Error('Die Suche hat keine Quellen geliefert. Ist der Firecrawl-Schlüssel richtig?');
  // Erst die besten Treffer jeder Suche, damit alle Suchen etwas beitragen.
  quellen.sort((a, b) => a.rang - b.rang);
  // Gesperrte oder leere Seiten nach hinten, damit sie keinen Platz wegnehmen.
  const leer = q => (q.inhalt || '').length < 400;
  quellen.sort((a, b) => leer(a) - leer(b));
  const genutzt = quellen.slice(0, MAX_QUELLEN);

  melde(`KI 1 liest ${genutzt.length} Quellen und sucht Produkte …`);
  const zeichen = einstellungen.schluessel.groq ? ZEICHEN_GROQ : ZEICHEN_SONST;
  let produkte = [], r1 = null, letzterFehler = null;
  for (let ab = 0; ab < genutzt.length; ab += PAKET) {
    try {
      const r = await frageKI(einstellungen, [{ role: 'system', content: system(z) }, { role: 'user', content: extraktionsPrompt(genutzt.slice(ab, ab + PAKET), kategorien, ab, zeichen, z) }], { start: ab / PAKET });
      r1 = r1 || r;
      produkte.push(...(Array.isArray(r.daten.produkte) ? r.daten.produkte : []).filter(p => p && p.name));
    } catch (e) { letzterFehler = e; melde(`Quellen ${ab + 1} bis ${Math.min(ab + PAKET, genutzt.length)} übersprungen: ${e.message}`); }
  }
  if (!r1 && !ausUsa.length) throw letzterFehler || new Error('Keine KI hat geantwortet.');
  r1 = r1 || ausUsa[0].ki;

  // Programmatische Gegenprobe: kommt das Produkt wirklich in einer genannten Quelle vor?
  const quelltext = i => { const q = genutzt[i]; return q ? `${q.titel} ${q.beschreibung} ${q.inhalt}` : ''; };
  produkte = produkte.filter(p => {
    const idx = Array.isArray(p.quellen) ? p.quellen : [];
    const belegt = [p.name_quelle, p.name].filter(Boolean).some(n => idx.some(i => kommtVor(n, quelltext(i))) || genutzt.some((_, i) => kommtVor(n, quelltext(i))));
    return belegt;
  }).map(p => ({ ...p, quellenUrls: (p.quellen || []).map(i => genutzt[i]?.url).filter(Boolean) }));

  // Doppelte zusammenlegen, dabei gewinnen die Produkte mit echten Verkaufszahlen.
  produkte = [...ausUsa, ...produkte];
  const gesehen = new Set();
  produkte = produkte.filter(p => { const n = normName(p.name); if (gesehen.has(n)) return false; gesehen.add(n); return true; });
  melde(`${produkte.length} belegte Produkte gefunden. KI 2 prüft gegen …`);

  // Zweite Meinung: anderer Anbieter, wenn ein Schlüssel da ist, sonst ein anderes Modell.
  const andererPruefer = { nichtModell: r1.modell, ...(einstellungen.zweiteKIandererAnbieter ? { lieberNicht: r1.anbieter } : {}) };
  if (produkte.length) {
    try {
      const r2 = await frageKI(einstellungen, [{ role: 'system', content: system(z) }, { role: 'user', content: pruefPrompt(produkte, z) }], andererPruefer);
      const pr = r2.daten.pruefung || [];
      produkte = produkte.map((p, nr) => {
        const q = pr.find(x => x && x.nr != null && +x.nr === nr);
        if (!q) return p;
        const mittel = k => (klemm(p[k]) + klemm(q[k])) / 2;
        return { ...p, echt: q.echt !== false, konkret: Math.min(klemm(p.konkret ?? 10), klemm(q.konkret ?? 10)), beliebtheit: p.us ? p.beliebtheit : mittel('beliebtheit'), ungewoehnlich: mittel('ungewoehnlich'), anlockend: mittel('anlockend'),
          provision_prozent: (zahl(p.provision_prozent, 10) + zahl(q.provision_prozent, 10)) / 2,
          gesundheitsversprechen: !!(p.gesundheitsversprechen || q.gesundheitsversprechen), pruefKI: `${r2.anbieter} (${r2.modell})` };
      });
    } catch (e) { melde(`Gegenprüfung übersprungen: ${e.message}`); }
  }

  const imLog = p => logbuch.some(l => normName(l.name) === normName(p.name) || kommtVor(l.name, p.name));
  let bewertet = produkte.map(p => bewerte({ ...p, land, imLogbuch: imLog(p) })).sort((a, b) => b.punkte - a.punkte);

  const offen = bewertet.filter(p => !p.ausgeschlossen.length).slice(0, 8).filter(p => p.us).slice(0, MAX_LAND_PRUEFUNG);
  if (offen.length) {
    await pruefeLand(einstellungen, offen, melde, z);
    bewertet = bewertet.map(p => bewerte(p)).sort((a, b) => b.punkte - a.punkte);
  }

  // Inhaltslücke für die besten 5 schätzen
  const kandidaten = bewertet.filter(p => !p.ausgeschlossen.length).slice(0, 5);
  for (const [i, p] of kandidaten.entries()) {
    melde(`Inhaltslücke ${i + 1}/${kandidaten.length}: ${p.name}`);
    p.lueckeInfo = await messeLuecke(einstellungen, p.suchbegriff || p.name, themenLand(einstellungen));
    p.insightLuecke = [p.name, p.suchbegriff].some(n => n && inInsights(n, insights.filter(t => t.luecke)));
  }
  bewertet = bewertet.map(p => bewerte(p)).sort((a, b) => b.punkte - a.punkte);
  return {
    zeit: new Date().toISOString(), land,
    ki: `${r1.anbieter} (${r1.modell})`,
    quellen: genutzt.map(q => ({ titel: q.titel, url: q.url })),
    alle: bewertet,
    top: bewertet.filter(p => !p.ausgeschlossen.length).slice(0, 3),
  };
}
