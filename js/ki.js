// KI-Anbieter: alle kostenlos, Schlüssel bringt der Nutzer selbst mit.
// Getestet am 2026-12-21: Groq, OpenRouter, Mistral und Jina erlauben Aufrufe direkt aus dem Browser.

export const ANBIETER = {
  groq: {
    name: 'Groq',
    url: 'https://api.groq.com/openai/v1',
    schluesselSeite: 'https://console.groq.com/keys',
    // Gratis: 8.000 Token pro Minute, und zwar pro Modell (Stand Dez. 2026). Darum wechselt die App die Modelle ab.
    bevorzugt: ['gpt-oss-120b', 'gpt-oss-20b', 'qwen'],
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

async function modelle(id, key) {
  const a = ANBIETER[id];
  if (a.festesModell) return [a.festesModell];
  if (modellCache[id]) return modellCache[id];
  const r = await fetch(`${a.url}/models`, { headers: { Authorization: `Bearer ${key}` } });
  if (r.status === 401) throw new Error(`Der ${a.name}-Schlüssel stimmt nicht. Bitte in den Einstellungen neu einfügen.`);
  if (!r.ok) throw new Error(`${a.name}: Modell-Liste nicht lesbar (${r.status})`);
  const ids = (await r.json()).data.map(m => m.id).filter(m => !/whisper|guard|tts|orpheus|vision-only|embed|compound/i.test(m));
  const liste = a.bevorzugt.map(p => ids.find(m => m.toLowerCase().includes(p))).filter(Boolean);
  if (!liste.length && ids.length) liste.push(ids[0]);
  if (!liste.length) throw new Error(`${a.name}: kein Modell verfügbar`);
  return (modellCache[id] = liste);
}

const warte = ms => new Promise(r => setTimeout(r, ms));

function anfrageText(id, model, nachrichten, json, temperatur) {
  const body = { model, messages: nachrichten, temperature: temperatur };
  if (json) body.response_format = { type: 'json_object' };
  if (id === 'groq') {
    body.max_completion_tokens = 3500; // zählt bei Groq zum Minuten-Limit
    if (model.includes('gpt-oss')) body.reasoning_effort = 'low';
    else if (model.includes('qwen')) body.reasoning_format = 'hidden';
  }
  return JSON.stringify(body);
}

// Ein Chat-Aufruf. Probiert Anbieter und Modelle der Reihe nach, bis eines antwortet.
// start: mit welchem Modell begonnen wird (verteilt mehrere Anfragen auf mehrere Modelle).
// nichtModell: dieses Modell auslassen (für die zweite Meinung).
export async function frageKI(einstellungen, nachrichten, { json = true, temperatur = 0.4, ausschliessen = [], start = 0, nichtModell = null } = {}) {
  const reihenfolge = ['groq', 'mistral', 'openrouter'].filter(id => einstellungen.schluessel[id] && !ausschliessen.includes(id));
  if (!reihenfolge.length) throw new Error('Kein KI-Schlüssel eingetragen (Groq, OpenRouter oder Mistral).');
  const fehler = [];
  for (const id of reihenfolge) {
    const key = einstellungen.schluessel[id];
    try {
      let liste = (await modelle(id, key)).filter(m => m !== nichtModell);
      liste = liste.map((_, i) => liste[(i + start) % liste.length]);
      for (let runde = 0; runde < 3 && liste.length; runde++) {
        const gebremst = [];
        let pause = 60;
        for (const model of liste) {
          const r = await fetch(`${ANBIETER[id].url}/chat/completions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
            body: anfrageText(id, model, nachrichten, json, temperatur),
          });
          if (r.status === 401) throw new Error(`Der ${ANBIETER[id].name}-Schlüssel stimmt nicht. Bitte in den Einstellungen neu einfügen.`);
          if (r.status === 429) {
            gebremst.push(model);
            pause = Math.min(pause, parseFloat(r.headers.get('retry-after')) || 20);
            continue;
          }
          if (!r.ok) { fehler.push(`${model} ${r.status}: ${(await r.text()).slice(0, 200)}`); continue; }
          const text = (await r.json()).choices?.[0]?.message?.content ?? '';
          try { return { anbieter: id, modell: model, text, daten: json ? leseJSON(text) : null }; }
          catch (e) { fehler.push(`${model}: ${e.message}`); }
        }
        liste = gebremst;
        if (!liste.length) break;
        if (runde === 2) fehler.push(`${ANBIETER[id].name}: Gratis-Limit erreicht`);
        else await warte(pause * 1000 + 500);
      }
    } catch (e) { fehler.push(e.message); }
  }
  throw new Error('Alle KI-Anbieter fehlgeschlagen: ' + fehler.join(' | '));
}

// Liest Screenshots (data:-URLs) mit einer KI, die Bilder versteht. Groq hat dafür kein passendes Gratis-Modell.
export async function liesBilder(einstellungen, text, bilder) {
  if (!einstellungen.schluessel.mistral && !einstellungen.schluessel.openrouter) throw new Error('Zum Lesen von Screenshots brauchst du einen Mistral- oder OpenRouter-Schlüssel.');
  const content = [{ type: 'text', text }, ...bilder.map(url => ({ type: 'image_url', image_url: { url } }))];
  return frageKI(einstellungen, [{ role: 'user', content }], { ausschliessen: ['groq'], temperatur: 0 });
}

export function leseJSON(text) {
  const t = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(t); } catch {}
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch {} }
  throw new Error('KI-Antwort war kein gültiges JSON');
}
