// Prüft in den Einstellungen, ob jeder eingetragene Schlüssel wirklich funktioniert.
import { holeGuthaben } from './elevenlabs.js';
const frag = (url, key, optionen = {}) => fetch(url, { ...optionen, headers: { Authorization: `Bearer ${key}`, ...(optionen.headers || {}) }, signal: AbortSignal.timeout(20000) });
const TESTS = {
  firecrawl: { name: 'Firecrawl', url: 'https://api.firecrawl.dev/v2/team/credit-usage', gut: d => (Number.isFinite(d.data?.remainingCredits) ? `noch ${d.data.remainingCredits} Punkte` : '') },
  apify: { name: 'Apify', url: 'https://api.apify.com/v2/users/me' },
  groq: { name: 'Groq', url: 'https://api.groq.com/openai/v1/models' },
  openrouter: { name: 'OpenRouter', url: 'https://openrouter.ai/api/v1/key' },
  google: { name: 'Google-Stimme', url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts', kopf: key => ({ 'x-goog-api-key': key }) },
  elevenlabs: { name: 'ElevenLabs', frage: async key => { const g = await holeGuthaben(key); return `funktioniert (noch ${g.rest} Zeichen${g.gratis ? ', Gratis-Plan: nicht zum Geldverdienen' : ''})`; } },
  // Bei Mistral klappt die Modell-Liste auch ohne bezahlten Zugang, darum hier eine winzige echte Frage.
  mistral: { name: 'Mistral', url: 'https://api.mistral.ai/v1/chat/completions', optionen: { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'mistral-small-latest', max_tokens: 1, messages: [{ role: 'user', content: 'Hi' }] }) } },
};

// Liefert [{ name, ok, text }]. Jina fehlt, weil jeder Test dort Guthaben kostet.
export const pruefeAlle = schluessel => Promise.all(Object.entries(TESTS).filter(([id]) => schluessel[id]).map(async ([id, t]) => {
  if (t.frage) try { return { name: t.name, ok: true, text: await t.frage(schluessel[id]) }; } catch (e) { return { name: t.name, ok: false, text: e.message }; }
  try {
    const r = t.kopf ? await fetch(t.url, { headers: t.kopf(schluessel[id]), signal: AbortSignal.timeout(20000) }) : await frag(t.url, schluessel[id], t.optionen);
    if (r.ok) { const mehr = t.gut?.(await r.json()); return { name: t.name, ok: true, text: `funktioniert${mehr ? ` (${mehr})` : ''}` }; }
    if (r.status === 401 || r.status === 403 || (id === 'google' && r.status === 400)) return { name: t.name, ok: false, text: 'Schlüssel stimmt nicht, bitte neu kopieren' };
    if (r.status === 402) return { name: t.name, ok: false, text: id === 'mistral' ? 'nicht mehr kostenlos, Feld einfach leeren' : 'Guthaben aufgebraucht' };
    if (r.status === 429) return { name: t.name, ok: true, text: 'funktioniert, ist aber gerade ausgelastet' };
    return { name: t.name, ok: false, text: `Fehler ${r.status}` };
  } catch { return { name: t.name, ok: false, text: 'nicht erreichbar, prüfe dein Internet' }; }
}));
