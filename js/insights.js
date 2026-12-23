// Holt die Themen mit Inhaltslücke aus TikToks Creator Search Insights, ganz ohne Screenshots.
// TikTok bietet dafür keine offizielle Schnittstelle an. Zwei Programme auf Apify lesen die Liste aus.
// Apify schenkt jeden Monat 5 $ Guthaben. Die App fragt höchstens einmal am Tag und setzt für jeden Lauf eine Kostengrenze.
import { videoSprache } from './laender.js';
import { ladeAutoInsights, speichereAutoInsights } from './speicher.js';

const wege = sprache => [
  // ca. 0,01 $ pro Seite mit 20 Themen. Themen-Details bleiben aus, sie würden mehrere Anfragen pro Thema kosten.
  { id: 'cunning_soil~tiktok-creator-search-insights', grenze: 0.1,
    eingabe: { feedChannel: 'suggested_content_gap', language: sprache, maxItems: 60, maxPages: 3, resultsPerPage: 20, includeTopicDetail: false, includeAiOutline: false } },
  // Ersatz, wenn der erste Weg ausfällt: 0,004 $ pro Thema.
  { id: 'memo23~tiktok-search-insights-scraper', grenze: 0.2,
    eingabe: { languages: [sprache], contentGapOnly: true, maxTopicsPerFilter: 25, maxItems: 25 } },
];

const ersteZahl = (...werte) => werte.find(w => Number.isFinite(w)) ?? null;

export function leseZeilen(zeilen) {
  const gesehen = new Set();
  return (Array.isArray(zeilen) ? zeilen : []).flatMap(z => {
    const thema = String(z?.queryText ?? z?.topic ?? '').replace(/[\n*]/g, ' ').trim().slice(0, 80);
    if (!thema || z.type === 'video' || gesehen.has(thema.toLowerCase())) return [];
    gesehen.add(thema.toLowerCase());
    return [{ thema, luecke: z.isContentGap === true, volumen: z.searchVolumeLabel || ersteZahl(z.searchPopularity), videos: ersteZahl(z.videoCount) }];
  });
}

async function frageApify(key, { id, grenze, eingabe }) {
  const r = await fetch(`https://api.apify.com/v2/acts/${id}/run-sync-get-dataset-items?maxTotalChargeUsd=${grenze}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify(eingabe), signal: AbortSignal.timeout(150000),
  });
  if (r.status === 401) throw Object.assign(new Error('Der Apify-Schlüssel stimmt nicht. Bitte in den Einstellungen neu einfügen.'), { endgueltig: true });
  if (r.status === 402) throw Object.assign(new Error('Das Gratis-Guthaben von Apify ist für diesen Monat aufgebraucht.'), { endgueltig: true });
  if (!r.ok) throw new Error(`Apify ${r.status}`);
  return leseZeilen(await r.json());
}

export async function holeInsights(einstellungen, melde = () => {}, jetzt = new Date()) {
  const key = einstellungen.schluessel.apify;
  if (!key) return [];
  const sprache = videoSprache(einstellungen), heute = jetzt.toISOString().slice(0, 10), alt = ladeAutoInsights();
  if (alt.tag === heute && (alt.sprache || 'de') === sprache && alt.themen.length) { melde(`Creator Search Insights: ${alt.themen.length} Themen von heute schon da.`); return alt.themen; }
  melde('Hole Creator Search Insights von TikTok (kann 1 bis 2 Minuten dauern) …');
  for (const [i, weg] of wege(sprache).entries()) {
    try {
      const themen = await frageApify(key, weg);
      if (!themen.length) throw new Error('keine Themen geliefert');
      speichereAutoInsights({ tag: heute, sprache, themen });
      melde(`Creator Search Insights: ${themen.length} Themen, davon ${themen.filter(t => t.luecke).length} mit Inhaltslücke.`);
      return themen;
    } catch (e) {
      const text = e.name === 'TimeoutError' ? 'hat zu lange gedauert' : e.message;
      melde(`Creator Search Insights${i ? ' (Ersatzweg)' : ''}: ${text}`);
      if (e.endgueltig) break;
    }
  }
  return [];
}
