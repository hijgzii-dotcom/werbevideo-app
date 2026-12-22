// Produkt-Scout: sucht im Internet, fragt zwei KIs, bewertet, liefert die Top 3.
import { frageKI } from './ki.js';
import { suche, wichtigsteStellen } from './suche.js';
import { holeUsVerkaeufe, beliebtheitAusVerkauf } from './usshop.js';
import { messeLuecke, inInsights } from './themen.js';

const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export const GEWICHTE = { beliebtheit: 35, provision: 25, ungewoehnlich: 20, anlockend: 20, lueckeMax: 10 };
export const FILTER = { preisMin: 8, preisMax: 50, provisionMinProzent: 10, provisionMinEuro: 1, konkretMin: 7 };

// Eine Suche pro Kategorie (höchstens 4) und zwei allgemeine. Gesucht werden Listen und Tests mit echten Produkten.
export function suchanfragen(kategorien, datum = new Date()) {
  const monat = MONATE[datum.getMonth()], jahr = datum.getFullYear();
  const k = (kategorien.length ? kategorien : ['Küche', 'Haushalt', 'Gadgets']).slice(0, 4);
  return [
    `TikTok Shop Deutschland Bestseller Produkte Liste ${monat} ${jahr}`,
    ...k.map(x => /essen|trinken|food|snack/i.test(x)
      ? `virale TikTok Snacks Süßigkeiten Getränke kaufen ${jahr}`
      : /gadget/i.test(x) ? `virale TikTok Gadgets getestet ${jahr}` : `virale TikTok ${x} Gadgets getestet ${jahr}`),
    `kuriose geniale Gadgets kaufen unter 30 Euro ${jahr}`,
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

const SYSTEM = `Du bist ein erfahrener TikTok-Shop-Produktscout für Deutschland. Du antwortest nur mit JSON und schreibst fehlerfreies Deutsch.
Ein gutes Produkt ist ein einzelner, kaufbarer Gegenstand (oder ein abgepackter Snack), bei dem jeder sofort weiß, was im Paket ankommt.
Gut: "Elektrischer Mini-Gemüsehacker", "Wiederverwendbarer Fusselentferner mit Akku", "Dubai-Schokolade mit Pistaziencreme".
Schlecht: Gerichte und Rezepte ("Käsefondue"), Oberbegriffe ("Küchengadgets", "Foodbox"), reine Markennamen oder unklare Sets ("Zwilling Set"), Apps, Dienstleistungen, Abos, Gutscheine.
Nimm nur Produkte, die in den Quellen wirklich vorkommen. Erfinde nichts. Lieber wenige gute Produkte als viele schlechte.
Keine Produkte mit Gesundheits- oder Heilversprechen, keine Medikamente, Nahrungsergänzung, Waffen, Erwachsenenartikel.`;

// Kleine Päckchen, damit jede Anfrage ins Gratis-Limit von Groq (8.000 Token pro Minute) passt.
// Ohne Groq-Schlüssel darf jede Quelle länger sein.
const PAKET = 4, ZEICHEN_GROQ = 2200, ZEICHEN_SONST = 6000, MAX_QUELLEN = 12;

function extraktionsPrompt(quellen, kategorien, ab, zeichen) {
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
hook = ein kurzer, natürlicher Satz. Keine Zahlen und keine Versprechen, die nicht in der Quelle stehen.
Schätze provision_prozent (typische TikTok-Shop-Affiliate-Provision für so ein Produkt in Deutschland, meist 5 bis 25).
Antworte exakt in diesem JSON-Format:
{"produkte":[{"name":"...","name_quelle":"...","kategorie":"...","preis_eur":19.99,"quellen":[0,2],"beliebtheit":7,"ungewoehnlich":6,"anlockend":8,"konkret":9,"provision_prozent":12,"gesundheitsversprechen":false,"warum":"ein Satz","hook":"erster Satz fürs Video"}]}
preis_eur = typischer Preis in Euro oder null, wenn unbekannt.

QUELLEN:
${text}`;
}

const MAX_US_GROQ = 45, MAX_US_SONST = 90, EURO_PRO_DOLLAR = 0.9; // grobe Umrechnung, nur für die Schätzung

function usPrompt(liste) {
  return `Das sind echte Verkaufszahlen aus TikTok Shop USA. Wähle bis zu 10 Produkte, die sich für ein 30-Sekunden-TikTok-Werbevideo in Deutschland eignen.
Nimm Produkte mit "Was ist das denn?"- oder Wow-Effekt. Keine Alltagsware wie Müllbeutel, Papier oder Reinigungsmittel, nichts, was nur in den USA Sinn ergibt.
Bewerte von 0 bis 10: ungewoehnlich, anlockend (gut im Video zu zeigen), konkret (10 = ein ganz bestimmter Gegenstand).
name = kurzer, klarer deutscher Produktname (was es ist und was es besonders macht), ohne Marke.
hook = ein kurzer, natürlicher deutscher Satz fürs Video. Keine Zahlen und keine Versprechen.
Schätze provision_prozent (typische TikTok-Shop-Affiliate-Provision in Deutschland, meist 5 bis 25).
Antworte exakt so: {"produkte":[{"nr":0,"name":"...","kategorie":"...","ungewoehnlich":6,"anlockend":8,"konkret":9,"provision_prozent":12,"gesundheitsversprechen":false,"warum":"ein Satz","hook":"..."}]}

LISTE:
${liste.map((p, nr) => `${nr}: ${p.titel.slice(0, 130)} | ${p.verkauft} verkauft | $${p.preisUsd ?? '?'}`).join('\n')}`;
}

// Produkte aus TikTok Shop USA: Die KI wählt nur aus, die Verkaufszahl kommt immer von der Seite.
async function usProdukte(einstellungen, kategorien, melde) {
  const liste = (await holeUsVerkaeufe(kategorien, melde)).slice(0, einstellungen.schluessel.groq ? MAX_US_GROQ : MAX_US_SONST);
  if (!liste.length) return [];
  melde(`KI wählt aus ${liste.length} US-Produkten mit echten Verkaufszahlen …`);
  const r = await frageKI(einstellungen, [{ role: 'system', content: SYSTEM }, { role: 'user', content: usPrompt(liste) }]);
  const nrGesehen = new Set();
  return (Array.isArray(r.daten.produkte) ? r.daten.produkte : []).flatMap(p => {
    const nr = p?.nr == null ? -1 : +p.nr, us = liste[nr];
    if (!us || !p.name || nrGesehen.has(nr)) return [];
    nrGesehen.add(nr);
    return [{ ...p, name_quelle: us.titel, us, ki: { anbieter: r.anbieter, modell: r.modell }, beliebtheit: beliebtheitAusVerkauf(us), preis_eur: us.preisUsd == null ? null : Math.round(us.preisUsd * EURO_PRO_DOLLAR * 100) / 100, quellenUrls: [us.url] }];
  });
}

function pruefPrompt(produkte) {
  return `Hier ist eine Produktliste eines anderen Scouts für TikTok-Shop-Werbevideos in Deutschland.
Prüfe jedes Produkt kritisch und gib für JEDES Produkt deine eigene Bewertung (0 bis 10) mit derselben nr zurück.
konkret: 10 = ein ganz bestimmter, kaufbarer Gegenstand, 0 = Oberbegriff, Gericht, reine Marke oder unklar.
Setze "echt": false, wenn es kein konkretes, kaufbares Produkt ist oder nach Erfindung klingt.
Setze "gesundheitsversprechen": true, wenn ein Video dafür wahrscheinlich Heil- oder Gesundheitsversprechen bräuchte.
Antworte exakt so: {"pruefung":[{"nr":0,"echt":true,"konkret":9,"beliebtheit":6,"ungewoehnlich":5,"anlockend":7,"provision_prozent":10,"gesundheitsversprechen":false}]}

LISTE:
${JSON.stringify(produkte.map((p, nr) => ({ nr, name: p.name, kategorie: p.kategorie, original: p.us?.titel.slice(0, 100), preis_eur: p.preis_eur, warum: p.warum })))}`;
}

// Offene Frage bei US-Produkten: Gibt es das auch in Deutschland, und was kostet es hier?
// Die KI darf nur anhand der Suchtreffer antworten. Ihre Antwort zählt nur mit gültigem Treffer als Beleg.
const MAX_DE_PRUEFUNG = 6;

function deutschlandPrompt(liste) {
  return `Prüfe für jedes Produkt anhand der deutschen Suchtreffer, ob man es (oder ein praktisch gleiches Produkt) in Deutschland kaufen kann.
Nutze nur die Treffer, nicht dein Vorwissen. Ein Artikel oder Video ohne Kaufmöglichkeit ist kein Beleg.
status: "ja" = mindestens ein Treffer ist ein Angebot für so ein Produkt in Deutschland, "nein" = die Treffer zeigen nur andere Produkte, "unklar" = nicht zu erkennen.
treffer = Nummer des besten Treffers oder null. preis_eur = Preis genau so, wie er in diesem Treffer steht, sonst null.
Antworte exakt so: {"antworten":[{"nr":0,"status":"ja","treffer":2,"preis_eur":19.99}]}

${liste.map(({ p, treffer }, nr) => `PRODUKT ${nr}: ${p.name} (US-Titel: ${p.us.titel.slice(0, 100)})\n${treffer.map((t, i) => `  [${i}] ${t.titel} | ${t.url} | ${(t.beschreibung || '').slice(0, 220)}`).join('\n')}`).join('\n\n')}`;
}

export function preisImText(preis, text) {
  const [ganz, cent] = Number(preis).toFixed(2).split('.');
  return new RegExp(`(^|[^\\d.,])${ganz}(${cent === '00' ? '([.,]00)?' : `[.,]${cent}`})(?![\\d]|[.,]\\d)`).test(text);
}

async function pruefeDeutschland(einstellungen, produkte, melde) {
  const liste = [];
  for (const [i, p] of produkte.entries()) {
    melde(`Gibt es das in Deutschland? ${i + 1}/${produkte.length}: ${p.name}`);
    try {
      const treffer = await suche(einstellungen, `${p.name} kaufen Preis €`, { mitInhalt: false, max: 8 });
      if (treffer.length) liste.push({ p, treffer });
    } catch (e) { melde(`Prüfung übersprungen: ${e.message}`); }
  }
  if (!liste.length) return;
  try {
    const r = await frageKI(einstellungen, [{ role: 'system', content: 'Du prüfst Fakten streng anhand von Suchtreffern und antwortest nur mit JSON.' }, { role: 'user', content: deutschlandPrompt(liste) }], { temperatur: 0 });
    for (const a of Array.isArray(r.daten.antworten) ? r.daten.antworten : []) {
      const eintrag = a?.nr == null ? null : liste[+a.nr];
      if (!eintrag) continue;
      const beleg = a.treffer == null ? null : eintrag.treffer[+a.treffer];
      const status = a.status === 'ja' && beleg ? 'ja' : a.status === 'nein' ? 'nein' : 'unklar';
      const preis = zahl(a.preis_eur, null);
      const echterPreis = status === 'ja' && preis > 0 && preisImText(preis, `${beleg.titel} ${beleg.beschreibung}`);
      eintrag.p.deutschland = { status, url: status === 'ja' ? beleg.url : null, preis: echterPreis ? preis : null };
      if (echterPreis) eintrag.p.preis_eur = preis;
    }
  } catch (e) { melde(`Deutschland-Prüfung übersprungen: ${e.message}`); }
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
  if (p.preis_eur != null && (p.preis_eur < FILTER.preisMin || p.preis_eur > FILTER.preisMax)) gruende.push(`Preis ${p.preis_eur} € außerhalb ${FILTER.preisMin}–${FILTER.preisMax} €`);
  if (p.gesundheitsversprechen) gruende.push('braucht Gesundheitsversprechen');
  if (p.provisionBestaetigt != null && p.provisionBestaetigt < FILTER.provisionMinProzent) gruende.push(`Provision unter ${FILTER.provisionMinProzent} %`);
  if (p.provisionBestaetigt != null && euro != null && euro < FILTER.provisionMinEuro) gruende.push(`unter ${FILTER.provisionMinEuro} € pro Verkauf`);
  if (p.deutschland?.status === 'nein') gruende.push('in Deutschland nicht gefunden');
  if (p.echt === false) gruende.push('von der Prüf-KI als unecht markiert');
  if (p.konkret != null && klemm(p.konkret) < FILTER.konkretMin) gruende.push('zu ungenau, kein bestimmtes Produkt');
  if (p.imLogbuch) gruende.push('schon im Logbuch');
  const punkte = Object.values(teile).reduce((a, b) => a + b, 0);
  return { ...p, teile, punkte: Math.round(punkte), provisionEuro: euro, ausgeschlossen: gruende };
}

// Hauptablauf. melde(text) zeigt den Fortschritt an.
export async function starteScout(einstellungen, logbuch, melde = () => {}, insights = []) {
  const kategorien = einstellungen.kategorien;
  const anfragen = suchanfragen(kategorien);
  // Läuft neben der Internetsuche her, weil das Lesen der Shop-Seiten gut eine Minute dauert.
  const usaLaeuft = usProdukte(einstellungen, kategorien, melde).catch(e => { melde(`US-Verkaufszahlen übersprungen: ${e.message}`); return []; });
  const quellen = [];
  for (const [i, a] of anfragen.entries()) {
    melde(`Suche ${i + 1}/${anfragen.length}: ${a}`);
    try {
      for (const [rang, q] of (await suche(einstellungen, a, { max: 3 })).entries()) if (!quellen.some(x => x.url === q.url)) quellen.push({ ...q, rang });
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
      const r = await frageKI(einstellungen, [{ role: 'system', content: SYSTEM }, { role: 'user', content: extraktionsPrompt(genutzt.slice(ab, ab + PAKET), kategorien, ab, zeichen) }], { start: ab / PAKET });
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
  const andererAnbieterDa = ['groq', 'openrouter', 'mistral'].some(id => id !== r1.anbieter && einstellungen.schluessel[id]);
  const andererPruefer = einstellungen.zweiteKIandererAnbieter && andererAnbieterDa ? { ausschliessen: [r1.anbieter] } : { nichtModell: r1.modell };
  if (produkte.length) {
    try {
      const r2 = await frageKI(einstellungen, [{ role: 'system', content: SYSTEM }, { role: 'user', content: pruefPrompt(produkte) }], andererPruefer);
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
  let bewertet = produkte.map(p => bewerte({ ...p, imLogbuch: imLog(p) })).sort((a, b) => b.punkte - a.punkte);

  const offen = bewertet.filter(p => !p.ausgeschlossen.length).slice(0, 8).filter(p => p.us).slice(0, MAX_DE_PRUEFUNG);
  if (offen.length) {
    await pruefeDeutschland(einstellungen, offen, melde);
    bewertet = bewertet.map(p => bewerte(p)).sort((a, b) => b.punkte - a.punkte);
  }

  // Inhaltslücke für die besten 5 schätzen
  const kandidaten = bewertet.filter(p => !p.ausgeschlossen.length).slice(0, 5);
  for (const [i, p] of kandidaten.entries()) {
    melde(`Inhaltslücke ${i + 1}/${kandidaten.length}: ${p.name}`);
    p.lueckeInfo = await messeLuecke(einstellungen, p.name);
    p.insightLuecke = !!inInsights(p.name, insights.filter(t => t.luecke));
  }
  bewertet = bewertet.map(p => bewerte(p)).sort((a, b) => b.punkte - a.punkte);
  return {
    zeit: new Date().toISOString(),
    ki: `${r1.anbieter} (${r1.modell})`,
    quellen: genutzt.map(q => ({ titel: q.titel, url: q.url })),
    alle: bewertet,
    top: bewertet.filter(p => !p.ausgeschlossen.length).slice(0, 3),
  };
}
