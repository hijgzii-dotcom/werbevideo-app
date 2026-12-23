// Internetsuche direkt aus dem Browser, mit dem eigenen Gratis-Schlüssel des Nutzers.
// 1. Firecrawl: 1.000 Punkte, jeden Monat neu. Suche = 2 Punkte, gelesene Seite = 1 Punkt.
// 2. Jina als Reserve: einmaliges Startguthaben. r.jina.ai liest einzelne Seiten auch ohne Schlüssel.

// Beide Dienste erlauben im Gratis-Tarif etwa 10 Suchen pro Minute.
// Darum starten Suchen mit Abstand, und bei "zu schnell" (429) wird gewartet und wiederholt.
const ABSTAND_MS = 6500;
const WARTEN_429_MS = [20000, 40000];
let naechsterStart = 0;
const warte = ms => new Promise(r => setTimeout(r, ms));

async function holeMitTempo(url, optionen) {
  for (let versuch = 0; ; versuch++) {
    const jetzt = Date.now(), start = Math.max(jetzt, naechsterStart);
    naechsterStart = start + ABSTAND_MS;
    if (start > jetzt) await warte(start - jetzt);
    let r;
    try { r = await fetch(url, optionen); }
    catch { if (versuch >= 2) throw new Error('keine Verbindung'); await warte(3000 * (versuch + 1)); continue; } // Handynetz kurz weg
    if (r.status !== 429 || versuch >= WARTEN_429_MS.length) return r;
    await warte(WARTEN_429_MS[versuch]);
  }
}

// Macht aus dem Markdown einer Webseite lesbaren Text: ohne Bilder, Link-Adressen, Menüs und Cookie-Hinweise.
export function saeubere(roh) {
  const zeilen = roh.slice(0, 120000)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .split('\n')
    .map(z => {
      const ohneLinks = z.replace(/\[[^\]]*\]\([^)]*\)/g, '').replace(/[\s*•|#>\-–·,:0-9.]/g, '');
      const text = z.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
      const ueberschrift = /^(#{1,6} |\*\*|\d{1,2}[.)] )/.test(text);
      return !ohneLinks && !ueberschrift && !PREIS.test(text) ? '' : text; // Zeile nur aus Links = Menü
    })
    .filter(z => z.length > 2 && !/cookie|datenschutz|newsletter|impressum|anmelden|registrieren|privacy policy|sign in|subscribe/i.test(z));
  return [...new Set(zeilen)].join('\n').slice(0, 30000);
}

const PREIS = /(\d+[.,]?\d*\s?(€|euro\b|eur\b))|([€$£]\s?\d)/i;

// Kürzt einen Text auf max Zeichen und behält zuerst die Stellen, an denen Produkte stehen
// (Überschriften, nummerierte Listen, Preise und die Zeile danach).
export function wichtigsteStellen(text, max) {
  if (text.length <= max) return text;
  const zeilen = text.split('\n'), nehmen = new Set();
  let laenge = 0;
  const dazu = (i, grenze) => {
    if (i >= zeilen.length || nehmen.has(i) || laenge >= max) return;
    nehmen.add(i); laenge += Math.min(zeilen[i].length, grenze) + 1;
  };
  const signal = z => /^(#{2,6} |\*\*|\d{1,2}[.)] )/.test(z) || PREIS.test(z);
  zeilen.forEach((z, i) => { if (signal(z)) { dazu(i, 220); dazu(i + 1, 220); } });
  zeilen.forEach((z, i) => { if (z.length > 60) dazu(i, 220); });
  return [...nehmen].sort((a, b) => a - b).map(i => zeilen[i].slice(0, 220)).join('\n').slice(0, max);
}

const klartext = async r => { const t = await r.text(); try { return JSON.parse(t).error || t; } catch { return t; } };

async function sucheFirecrawl(key, anfrage, { mitInhalt, max, sprache }) {
  const body = { query: anfrage, limit: max, ...(sprache === 'en' ? { country: 'US', location: 'United States' } : { country: 'DE', location: 'Germany' }) };
  if (mitInhalt) body.scrapeOptions = { formats: [{ type: 'markdown' }], onlyMainContent: true };
  const r = await holeMitTempo('https://api.firecrawl.dev/v2/search', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify(body),
  });
  if (r.status === 401) throw new Error('Der Firecrawl-Schlüssel stimmt nicht. Bitte in den Einstellungen neu einfügen.');
  if (r.status === 402) throw new Error('Die Gratis-Punkte von Firecrawl sind für diesen Monat aufgebraucht.');
  if (!r.ok) throw new Error(`Firecrawl ${r.status}: ${String(await klartext(r)).slice(0, 160)}`);
  const d = (await r.json()).data;
  return (Array.isArray(d) ? d : d?.web || []).map(t => ({ titel: t.title || t.metadata?.title || '', url: t.url || t.metadata?.sourceURL || '', beschreibung: t.description || '', inhalt: saeubere(t.markdown || '') }));
}

async function sucheJina(key, anfrage, { mitInhalt, max, sprache }) {
  const headers = { Accept: 'application/json', Authorization: `Bearer ${key}`, 'X-Retain-Images': 'none' };
  if (!mitInhalt) headers['X-Respond-With'] = 'no-content';
  const r = await holeMitTempo(`https://s.jina.ai/?q=${encodeURIComponent(anfrage)}${sprache === 'en' ? '&gl=US&hl=en' : '&gl=DE&hl=de'}`, { headers });
  if (r.status === 401) throw new Error('Der Jina-Schlüssel stimmt nicht. Bitte in den Einstellungen neu einfügen.');
  if (r.status === 402) throw new Error('Das Gratis-Guthaben von Jina ist aufgebraucht.');
  if (!r.ok) throw new Error(`Jina ${r.status}: ${String(await klartext(r)).slice(0, 160)}`);
  return ((await r.json()).data || []).slice(0, max).map(d => ({ titel: d.title || '', url: d.url || '', beschreibung: d.description || '', inhalt: saeubere(d.content || '') }));
}

// Sucht mit Firecrawl und springt bei Problemen auf Jina um (wenn ein Schlüssel da ist).
export async function suche(einstellungen, anfrage, { mitInhalt = true, max = 5, sprache = 'de' } = {}) {
  const { firecrawl, jina } = einstellungen.schluessel;
  const wege = [firecrawl && (() => sucheFirecrawl(firecrawl, anfrage, { mitInhalt, max, sprache })), jina && (() => sucheJina(jina, anfrage, { mitInhalt, max, sprache }))].filter(Boolean);
  if (!wege.length) throw new Error('Kein Such-Schlüssel eingetragen (Firecrawl).');
  const fehler = [];
  for (const weg of wege) { try { return await weg(); } catch (e) { fehler.push(e.message); } }
  throw new Error(fehler.join(' | '));
}

// Wie viele Firecrawl-Punkte sind diesen Monat noch da? null, wenn unbekannt.
export async function restPunkte(einstellungen) {
  const key = einstellungen.schluessel.firecrawl;
  if (!key) return null;
  try {
    const r = await fetch('https://api.firecrawl.dev/v2/team/credit-usage', { headers: { Authorization: `Bearer ${key}` } });
    const n = r.ok ? (await r.json()).data?.remainingCredits : null;
    return Number.isFinite(n) ? n : null;
  } catch { return null; }
}

// Liest eine einzelne Seite ohne Schlüssel (kostet kein Guthaben).
export async function leseSeite(url, max = 8000) {
  const r = await fetch(`https://r.jina.ai/${url}`, { headers: { Accept: 'text/plain', 'X-Retain-Images': 'none' } });
  if (!r.ok) throw new Error(`Seite nicht lesbar (${r.status})`);
  return (await r.text()).slice(0, max);
}
