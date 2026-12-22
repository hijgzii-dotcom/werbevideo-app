// Echte Verkaufszahlen aus TikTok Shop USA. In Deutschland zeigt TikTok solche Zahlen nicht öffentlich.
// Gelesen werden nur öffentliche Kategorieseiten (ohne Anmeldung), höchstens einmal pro Tag und langsam nacheinander.
// Sperrt TikTok eine Seite, wird sie übersprungen.
import { leseSeite } from './suche.js';
import { ladeUsShop, speichereUsShop } from './speicher.js';

const BASIS = 'https://shop.tiktok.com/us/c/';
const SEITEN = [
  [/essen|trinken|food|snack|getränk/i, ['snacks/915336', 'drinks/914824']],
  [/küche|kochen/i, ['kitchen-utensils-gadgets/859528', 'kitchen-appliances/844168']],
  [/haushalt|putz|wohn|ordnung/i, ['home-organizers/851848', 'home-care-supplies/852232']],
  [/gadget|technik|elektronik|handy/i, ['mobile-phone-accessories/909064', 'smart-wearable-devices/909576']],
  [/beauty|kosmetik|pflege|schönheit/i, ['makeup/848648', 'personal-care-appliances/849416']],
  [/haustier|hund|katze|tier/i, ['dog-cat-accessories/818696', 'dog-cat-grooming/816392']],
  [/auto/i, ['car-interior-accessories/930184', 'car-washing-maintenance/940808']],
  [/spiel|hobby/i, ['classic-novelty-toys/860296', 'games-puzzles/860168']],
  [/sport|fitness|outdoor|camping/i, ['fitness/835336', 'camping-hiking/835464']],
  [/garten|werkzeug|heimwerk/i, ['garden-supplies/873352', 'hand-tools/871688']],
  [/deko|licht|lampe/i, ['home-decor/852104', 'lights-lighting/872456']],
];
const MAX_SEITEN = 6, PAUSE_MS = 3500, MERKE_TAGE = 45;

export function seitenFuer(kategorien) {
  const listen = kategorien.map(k => SEITEN.find(([muster]) => muster.test(k))?.[1]).filter(Boolean);
  const gewaehlt = listen.length ? listen : [SEITEN[1][1], SEITEN[3][1]];
  // Erst die wichtigste Seite jeder Kategorie, dann die zweite.
  return [...new Set([0, 1].flatMap(i => gewaehlt.map(l => l[i])))].slice(0, MAX_SEITEN);
}

export function leseZahl(text) {
  const m = /([\d.,]+)\s*([KM]?)/i.exec(text || '');
  if (!m) return null;
  return Math.round(parseFloat(m[1].replace(/,/g, '')) * ({ K: 1e3, M: 1e6 }[m[2].toUpperCase()] || 1));
}

// Jede Kachel: Überschrift mit Link, dann „4.6 6.2K sold“, dann der Preis (reduzierter Preis zuerst).
export function leseKacheln(text) {
  return String(text).split(/^### /m).slice(1).map(teil => {
    const kopf = /^\[([\s\S]*?)\]\((https:\/\/shop\.tiktok\.com\/[^)\s]*\/(\d{15,}))[^)]*\)/.exec(teil);
    const verkauft = /(?:(\d\.\d)\s+)?([\d.,]+[KM]?)\+?\s+sold\b/i.exec(teil);
    if (!kopf || !verkauft) return null;
    const preis = /\$([\d,]+(?:\.\d+)?)/.exec(teil.slice(verkauft.index));
    return { id: kopf[3], titel: kopf[1].replace(/\s+/g, ' ').trim(), url: kopf[2], sterne: verkauft[1] ? +verkauft[1] : null, verkauft: leseZahl(verkauft[2]), preisUsd: preis ? parseFloat(preis[1].replace(/,/g, '')) : null };
  }).filter(p => p && p.verkauft != null);
}

// Verkäufe in Punkte 0–10: 100 = 4, 1.000 = 6, 10.000 = 8, 100.000 = 10. Wer seit der letzten Messung zulegt, bekommt etwas mehr.
export function beliebtheitAusVerkauf({ verkauft, zuwachs }) {
  const basis = 2 * Math.log10(Math.max(1, verkauft));
  const plus = zuwachs?.proTag > 0 ? Math.min(1.5, 100 * zuwachs.proTag / Math.max(1, verkauft) * 0.5) : 0;
  return Math.min(10, basis + plus);
}

// Vergleicht mit der letzten Messung an einem früheren Tag.
export function mitZuwachs(p, messungen = [], heute) {
  const alt = messungen.filter(m => m.tag < heute).at(-1);
  if (!alt) return p;
  const tage = Math.max(1, Math.round((Date.parse(heute) - Date.parse(alt.tag)) / 864e5));
  return { ...p, zuwachs: { seit: alt.tag, plus: p.verkauft - alt.verkauft, proTag: (p.verkauft - alt.verkauft) / tage } };
}

export async function holeUsVerkaeufe(kategorien, melde = () => {}, jetzt = new Date()) {
  const heute = jetzt.toISOString().slice(0, 10);
  const speicher = ladeUsShop();
  const seiten = seitenFuer(kategorien);
  const alle = new Map();
  let geladen = 0;
  for (const [i, seite] of seiten.entries()) {
    let kacheln = speicher.seiten[seite]?.tag === heute ? speicher.seiten[seite].kacheln : null;
    if (!kacheln) {
      melde(`TikTok Shop USA ${i + 1}/${seiten.length}: ${seite.split('/')[0].replace(/-/g, ' ')}`);
      if (geladen++) await new Promise(r => setTimeout(r, PAUSE_MS));
      try {
        kacheln = leseKacheln(await leseSeite(BASIS + seite, 200000));
        if (!kacheln.length) throw new Error('keine Verkaufszahlen auf der Seite');
        speicher.seiten[seite] = { tag: heute, kacheln };
      } catch (e) { melde(`Seite übersprungen: ${e.message}`); continue; }
    }
    for (const p of kacheln) alle.set(p.id, p);
  }
  // Messung merken, damit die App morgen sieht, was steigt.
  const ergebnis = [...alle.values()].map(p => mitZuwachs(p, speicher.verlauf[p.id], heute));
  for (const p of alle.values()) speicher.verlauf[p.id] = [...(speicher.verlauf[p.id] || []).filter(m => m.tag !== heute), { tag: heute, verkauft: p.verkauft }].slice(-5);
  const grenze = new Date(jetzt.getTime() - MERKE_TAGE * 864e5).toISOString().slice(0, 10);
  for (const [id, m] of Object.entries(speicher.verlauf)) if (m.at(-1).tag < grenze) delete speicher.verlauf[id];
  for (const [s, v] of Object.entries(speicher.seiten)) if (v.tag !== heute) delete speicher.seiten[s];
  speichereUsShop(speicher);
  return ergebnis.sort((a, b) => beliebtheitAusVerkauf(b) - beliebtheitAusVerkauf(a));
}
