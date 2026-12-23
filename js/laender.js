// Wo wohnt der Nutzer? Davon hängen Produktsuche, Preise und Google Trends ab.
// kurs: grobe Umrechnung von Dollar, nur für die Schätzung. shop: Gibt es TikTok Shop dort nicht, steht hier der Grund (Stand 23.12.2026, Kurse vom 18.12.2026).
export const LAENDER = {
  DE: { name: 'Deutschland', wo: 'in Deutschland', sprache: 'de', suchort: 'Germany', waehrung: 'EUR', kurs: 0.93 },
  AT: { name: 'Österreich', wo: 'in Österreich', sprache: 'de', suchort: 'Austria', waehrung: 'EUR', kurs: 0.93 },
  CH: { name: 'Schweiz', wo: 'in der Schweiz', sprache: 'de', suchort: 'Switzerland', waehrung: 'CHF', kurs: 0.87, shop: 'gibt es in der Schweiz noch nicht' },
  GB: { name: 'Großbritannien', wo: 'in Großbritannien', sprache: 'en', suchort: 'United Kingdom', waehrung: 'GBP', kurs: 0.78 },
  IE: { name: 'Irland', wo: 'in Irland', sprache: 'en', suchort: 'Ireland', waehrung: 'EUR', kurs: 0.93 },
  US: { name: 'USA', wo: 'in den USA', sprache: 'en', suchort: 'United States', waehrung: 'USD', kurs: 1 },
  CA: { name: 'Kanada', wo: 'in Kanada', sprache: 'en', suchort: 'Canada', waehrung: 'CAD', kurs: 1.44, shop: 'gibt es in Kanada noch nicht' },
  AU: { name: 'Australien', wo: 'in Australien', sprache: 'en', suchort: 'Australia', waehrung: 'AUD', kurs: 1.55, shop: 'gibt es in Australien noch nicht' },
  SG: { name: 'Singapur', wo: 'in Singapur', sprache: 'en', suchort: 'Singapore', waehrung: 'SGD', kurs: 1.3 },
};
export const shopHinweis = land => (LAENDER[land].shop ? `TikTok Shop ${LAENDER[land].shop}. Produktvideos bringen dort noch keine TikTok-Shop-Provision, normale Videos gehen trotzdem.` : '');
export const landVon = einstellungen => (LAENDER[einstellungen?.land] ? einstellungen.land : 'DE');
export const videoSprache = einstellungen => (einstellungen?.videoSprache === 'de' ? 'de' : 'en');

// Land für Themen und Trends: das eigene, wenn dort die Sprache der Videos gesprochen wird, sonst das größte Land dieser Sprache.
export function themenLand(einstellungen) {
  const land = landVon(einstellungen), sprache = videoSprache(einstellungen);
  return LAENDER[land].sprache === sprache ? land : { de: 'DE', en: 'US' }[sprache];
}

export const geld = (betrag, land) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: LAENDER[land]?.waehrung || 'EUR' }).format(betrag);

// Vorschlag beim ersten Start: das Land aus den Spracheinstellungen des Geräts, zum Beispiel "de-AT".
export const vermutetesLand = (sprachen = navigator.languages || []) => sprachen.map(s => s.split('-')[1]?.toUpperCase()).find(l => LAENDER[l]) || 'DE';
