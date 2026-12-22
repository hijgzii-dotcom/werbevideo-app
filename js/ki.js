// KI-Anbieter: Schlüssel bringt der Nutzer selbst mit.
// Groq und OpenRouter erlauben Aufrufe direkt aus dem Browser (geprüft 2026-12-22).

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
    // Gratis: 50 Anfragen am Tag. Die App nimmt die besten Gratis-Modelle, am Ende sucht OpenRouter selbst eins aus.
    nurGratis: true,
    bevorzugt: ['z-ai/glm-5', 'gemma-4-31b', 'nemotron-3-ultra', 'intellect-4'],
    zuletzt: 'openrouter/free',
  },
  // Seit Ende November 2026 nicht mehr gratis (Fehler 402). Bleibt für Leute mit bezahltem Zugang.
  mistral: {
    name: 'Mistral',
    url: 'https://api.mistral.ai/v1',
    schluesselSeite: 'https://console.mistral.ai/api-keys',
    festesModell: 'mistral-small-latest',
  },
};

const modellCache = {};

async function modelle(id, key, bilder) {
  const a = ANBIETER[id];
  if (a.festesModell) return [a.festesModell];
  const merker = id + (bilder ? '+bilder' : '');
  if (modellCache[merker]) return modellCache[merker];
  const r = await hole(`${a.url}/models`, { headers: { Authorization: `Bearer ${key}` } });
  if (r.status === 401) throw new Error(`Der ${a.name}-Schlüssel stimmt nicht. Bitte in den Einstellungen neu einfügen.`);
  if (!r.ok) throw new Error(`${a.name}: Modell-Liste nicht lesbar (${r.status})`);
  let alle = (await r.json()).data;
  if (a.nurGratis) alle = alle.filter(m => m.id.endsWith(':free') && (!bilder || (m.architecture?.input_modalities || []).includes('image')));
  const ids = alle.map(m => m.id).filter(m => !/whisper|guard|tts|orpheus|vision-only|embed|rerank|compound/i.test(m));
  const liste = a.bevorzugt.map(p => ids.find(m => m.toLowerCase().includes(p))).filter(Boolean);
  if (a.zuletzt) liste.push(a.zuletzt);
  if (!liste.length && ids.length) liste.push(ids[0]);
  if (!liste.length) throw new Error(`${a.name}: kein Modell verfügbar`);
  return (modellCache[merker] = liste);
}

const warte = ms => new Promise(r => setTimeout(r, ms));
const GEDULD_MS = 120000;

// fetch mit Zeitgrenze. Bricht das Handynetz kurz ab, wird es noch einmal versucht.
async function hole(url, optionen = {}) {
  for (let versuch = 0; ; versuch++) {
    try { return await fetch(url, { ...optionen, signal: AbortSignal.timeout(GEDULD_MS) }); }
    catch (e) {
      if (e.name === 'TimeoutError') throw new Error('hat zu lange nicht geantwortet');
      if (versuch >= 2) throw new Error('keine Verbindung');
      await warte(3000 * (versuch + 1));
    }
  }
}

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

const fehlerText = t => { try { const d = JSON.parse(t); return String(d.error?.message || d.message || t); } catch { return t; } };

// Ein Chat-Aufruf. Probiert Anbieter und Modelle der Reihe nach, bis eines antwortet.
// start: mit welchem Modell begonnen wird (verteilt mehrere Anfragen auf mehrere Modelle).
// ausschliessen: diese Anbieter nie fragen. lieberNicht: diesen Anbieter erst fragen, wenn kein anderer antwortet.
// nichtModell: dieses Modell auslassen, solange es ein anderes gibt (für die zweite Meinung).
export async function frageKI(einstellungen, nachrichten, { json = true, temperatur = 0.4, ausschliessen = [], lieberNicht = null, start = 0, nichtModell = null, bilder = false } = {}) {
  const reihenfolge = ['groq', 'openrouter', 'mistral'].filter(id => einstellungen.schluessel[id] && !ausschliessen.includes(id))
    .sort((a, b) => (a === lieberNicht) - (b === lieberNicht));
  if (!reihenfolge.length) throw new Error('Kein KI-Schlüssel eingetragen (OpenRouter oder Groq).');
  const fehler = [];
  for (const id of reihenfolge) {
    const key = einstellungen.schluessel[id], { name, url } = ANBIETER[id];
    try {
      let liste = await modelle(id, key, bilder);
      if (liste.length > 1) liste = liste.filter(m => m !== nichtModell);
      liste = liste.map((_, i) => liste[(i + start) % liste.length]);
      for (let runde = 0; runde < 3 && liste.length; runde++) {
        const gebremst = [];
        let pause = 60;
        for (const model of liste) {
          const kurzname = model.split('/').pop().replace(/:free$/, '');
          let r, roh;
          try {
            r = await hole(`${url}/chat/completions`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
              body: anfrageText(id, model, nachrichten, json, temperatur),
            });
            roh = await r.text();
          } catch (e) { fehler.push(`${name} (${kurzname}): ${/fetch|network|timed? ?out|abort/i.test(e.message) ? 'Verbindung abgebrochen' : e.message}`); continue; }
          if (r.status === 401) throw new Error(`Der ${name}-Schlüssel stimmt nicht. Bitte in den Einstellungen neu einfügen.`);
          if (r.status === 402) throw new Error(id === 'mistral' ? 'Mistral ist über den Schlüssel nicht mehr kostenlos. Du kannst ihn in den Einstellungen löschen.' : `${name} verlangt Guthaben.`);
          if (r.status === 429) {
            if (/per[- ]day/i.test(roh)) throw new Error(`${name}: Das Gratis-Limit für heute ist erreicht. Morgen geht es weiter.`);
            gebremst.push(model);
            pause = Math.min(pause, parseFloat(r.headers.get('retry-after')) || 20);
            continue;
          }
          if (r.status === 404 && /data policy|privacy/i.test(roh)) { fehler.push(`${name}: Erlaube die Gratis-Modelle auf openrouter.ai unter Settings > Privacy`); continue; }
          let antwort = null; try { antwort = JSON.parse(roh); } catch { /* unten als Fehler gemeldet */ }
          const text = antwort?.choices?.[0]?.message?.content;
          if (!r.ok || !text) { fehler.push(`${name} (${kurzname}) ${r.status}: ${fehlerText(roh).trim().slice(0, 120) || 'leere Antwort'}`); continue; }
          try { return { anbieter: id, modell: model, text, daten: json ? leseJSON(text) : null }; }
          catch (e) { fehler.push(`${name} (${kurzname}): ${e.message}`); }
        }
        liste = gebremst;
        if (!liste.length) break;
        if (runde === 2) fehler.push(`${name}: Gratis-Limit erreicht`);
        else await warte(pause * 1000 + 500);
      }
    } catch (e) { fehler.push(e.message); }
  }
  if (fehler.length && fehler.every(f => /keine Verbindung|Verbindung abgebrochen/.test(f))) throw new Error('Dein Handy hatte keine Verbindung zur KI. Prüfe dein Internet, lass die App offen und versuch es noch einmal.');
  throw new Error('Keine KI hat geantwortet. ' + [...new Set(fehler)].join(' | '));
}

// Liest Screenshots (data:-URLs) mit einer KI, die Bilder versteht. Groq hat dafür kein passendes Gratis-Modell.
export async function liesBilder(einstellungen, text, bilder) {
  if (!einstellungen.schluessel.mistral && !einstellungen.schluessel.openrouter) throw new Error('Zum Lesen von Screenshots brauchst du einen OpenRouter-Schlüssel.');
  const content = [{ type: 'text', text }, ...bilder.map(url => ({ type: 'image_url', image_url: { url } }))];
  return frageKI(einstellungen, [{ role: 'user', content }], { ausschliessen: ['groq'], temperatur: 0, bilder: true });
}

export function leseJSON(text) {
  const t = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(t); } catch {}
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch {} }
  throw new Error('KI-Antwort war kein gültiges JSON');
}
