// Internetsuche über Jina (kostenloser Schlüssel, geht direkt aus dem Browser).
// s.jina.ai = Suche, r.jina.ai = Webseite als Text lesen.

export const SUCHE_SCHLUESSEL_SEITE = 'https://jina.ai/?sui=apikey';

export async function suche(einstellungen, anfrage, { mitInhalt = true, max = 5 } = {}) {
  const key = einstellungen.schluessel.jina;
  if (!key) throw new Error('Kein Such-Schlüssel (Jina) eingetragen.');
  const headers = { Accept: 'application/json', Authorization: `Bearer ${key}`, 'X-Retain-Images': 'none' };
  if (!mitInhalt) headers['X-Respond-With'] = 'no-content';
  const url = `https://s.jina.ai/?q=${encodeURIComponent(anfrage)}&gl=DE&hl=de`;
  const r = await fetch(url, { headers });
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
