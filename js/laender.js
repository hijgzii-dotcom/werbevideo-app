// Wo wohnt der Nutzer? Davon hängen Produktsuche, Preise und Google Trends ab.
// kurs: grobe Umrechnung von Dollar, nur für die Schätzung.
export const LAENDER = {
  DE: { name: 'Deutschland', wo: 'in Deutschland', sprache: 'de', suchort: 'Germany', waehrung: 'EUR', kurs: 0.9 },
  AT: { name: 'Österreich', wo: 'in Österreich', sprache: 'de', suchort: 'Austria', waehrung: 'EUR', kurs: 0.9 },
  CH: { name: 'Schweiz', wo: 'in der Schweiz', sprache: 'de', suchort: 'Switzerland', waehrung: 'CHF', kurs: 0.85 },
  GB: { name: 'Großbritannien', wo: 'in Großbritannien', sprache: 'en', suchort: 'United Kingdom', waehrung: 'GBP', kurs: 0.78 },
  IE: { name: 'Irland', wo: 'in Irland', sprache: 'en', suchort: 'Ireland', waehrung: 'EUR', kurs: 0.9 },
  US: { name: 'USA', wo: 'in den USA', sprache: 'en', suchort: 'United States', waehrung: 'USD', kurs: 1 },
};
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
