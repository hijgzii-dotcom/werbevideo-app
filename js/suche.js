// Internetsuche über Jina (kostenloser Schlüssel, geht direkt aus dem Browser).
// s.jina.ai = Suche, r.jina.ai = Webseite als Text lesen.

export const SUCHE_SCHLUESSEL_SEITE = 'https://jina.ai/api-dashboard/key-manager';

// Gratis-Schlüssel: 100.000 Token pro Minute, eine Suche kostet mindestens 10.000.
// Darum starten Suchen mit Abstand, und bei "zu schnell" (429) wird gewartet und wiederholt.
const ABSTAND_MS = 6500;
const WARTEN_429_MS = [20000, 40000];
let naechsterStart = 0;
const warte = ms => new Promise(r => setTimeout(r, ms));

async function holeMitTempo(url, headers) {
  for (let versuch = 0; ; versuch++) {
    const jetzt = Date.now(), start = Math.max(jetzt, naechsterStart);
    naechsterStart = start + ABSTAND_MS;
    if (start > jetzt) await warte(start - jetzt);
    const r = await fetch(url, { headers });
    if (r.status !== 429 || versuch >= WARTEN_429_MS.length) return r;
    await warte(WARTEN_429_MS[versuch]);
  }
}

export async function suche(einstellungen, anfrage, { mitInhalt = true, max = 5 } = {}) {
  const key = einstellungen.schluessel.jina;
  if (!key) throw new Error('Kein Such-Schlüssel (Jina) eingetragen.');
  const headers = { Accept: 'application/json', Authorization: `Bearer ${key}`, 'X-Retain-Images': 'none' };
  if (!mitInhalt) headers['X-Respond-With'] = 'no-content';
  const url = `https://s.jina.ai/?q=${encodeURIComponent(anfrage)}&gl=DE&hl=de`;
  const r = await holeMitTempo(url, headers);
  if (r.status === 401) throw new Error('Der Jina-Schlüssel stimmt nicht. Bitte in den Einstellungen neu einfügen.');
  if (r.status === 402) throw new Error('Das Gratis-Guthaben von Jina ist aufgebraucht.');
  if (!r.ok) throw new Error(`Suche ${r.status}: ${(await r.text()).slice(0, 160)}`);
  const j = await r.json();
  return (j.data || []).slice(0, max).map(d => ({
    titel: d.title || '',
    url: d.url || '',
    beschreibung: d.description || '',
    inhalt: (d.content || '').slice(0, 5000),
  }));
}

export async function leseSeite(einstellungen, url) {
  const headers = { Accept: 'text/plain', 'X-Retain-Images': 'none' };
  if (einstellungen.schluessel.jina) headers.Authorization = `Bearer ${einstellungen.schluessel.jina}`;
  const r = await fetch(`https://r.jina.ai/${url}`, { headers });
  if (!r.ok) throw new Error(`Seite nicht lesbar (${r.status})`);
  return (await r.text()).slice(0, 8000);
}
