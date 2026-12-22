// KI-Anbieter: alle kostenlos, Schlüssel bringt der Nutzer selbst mit.
// Getestet am 2026-12-21: Groq, OpenRouter, Mistral und Jina erlauben Aufrufe direkt aus dem Browser.

export const ANBIETER = {
  groq: {
    name: 'Groq',
    url: 'https://api.groq.com/openai/v1',
    schluesselSeite: 'https://console.groq.com/keys',
    bevorzugt: ['llama-3.3-70b', 'llama-4', 'qwen', 'gpt-oss', 'llama'],
  },
  openrouter: {
    name: 'OpenRouter',
    url: 'https://openrouter.ai/api/v1',
    schluesselSeite: 'https://openrouter.ai/keys',
    festesModell: 'openrouter/free',
  },
  mistral: {
    name: 'Mistral',
    url: 'https://api.mistral.ai/v1',
    schluesselSeite: 'https://console.mistral.ai/api-keys',
    festesModell: 'mistral-small-latest',
  },
};

const modellCache = {};

async function waehleModell(id, key) {
  const a = ANBIETER[id];
  if (a.festesModell) return a.festesModell;
  if (modellCache[id]) return modellCache[id];
  const r = await fetch(`${a.url}/models`, { headers: { Authorization: `Bearer ${key}` } });
  if (!r.ok) throw new Error(`${a.name}: Modell-Liste nicht lesbar (${r.status})`);
  const ids = (await r.json()).data.map(m => m.id).filter(m => !/whisper|guard|tts|vision-only|embed/i.test(m));
  for (const p of a.bevorzugt) { const hit = ids.find(m => m.toLowerCase().includes(p)); if (hit) return (modellCache[id] = hit); }
  if (!ids.length) throw new Error(`${a.name}: kein Modell verfügbar`);
  return (modellCache[id] = ids[0]);
}

const warte = ms => new Promise(r => setTimeout(r, ms));

// Ein Chat-Aufruf. Probiert die Anbieter der Reihe nach, bis einer antwortet.
export async function frageKI(einstellungen, nachrichten, { json = true, temperatur = 0.4, ausschliessen = [] } = {}) {
  const reihenfolge = ['groq', 'openrouter', 'mistral'].filter(id => einstellungen.schluessel[id] && !ausschliessen.includes(id));
  if (!reihenfolge.length) throw new Error('Kein KI-Schlüssel eingetragen (Groq, OpenRouter oder Mistral).');
  const fehler = [];
  for (const id of reihenfolge) {
    const key = einstellungen.schluessel[id];
    for (let versuch = 0; versuch < 3; versuch++) {
      try {
        const model = await waehleModell(id, key);
        const body = { model, messages: nachrichten, temperature: temperatur };
        if (json) body.response_format = { type: 'json_object' };
        const r = await fetch(`${ANBIETER[id].url}/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
          body: JSON.stringify(body),
        });
        if (r.status === 429) { await warte(2000 * (versuch + 1)); continue; }
        if (!r.ok) throw new Error(`${ANBIETER[id].name} ${r.status}: ${(await r.text()).slice(0, 200)}`);
        const text = (await r.json()).choices?.[0]?.message?.content ?? '';
        return { anbieter: id, modell: model, text, daten: json ? leseJSON(text) : null };
      } catch (e) { fehler.push(e.message); break; }
    }
  }
  throw new Error('Alle KI-Anbieter fehlgeschlagen: ' + fehler.join(' | '));
}

export function leseJSON(text) {
  const t = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(t); } catch {}
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch {} }
  throw new Error('KI-Antwort war kein gültiges JSON');
}
