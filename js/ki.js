// KI-Anbieter: Schlüssel bringt der Nutzer selbst mit.
// Groq und OpenRouter erlauben Aufrufe direkt aus dem Browser (geprüft 2026-12-22).

import { hole, warte } from './netz.js';

export const ANBIETER = {
  // Nur nach dem eigenen Link (…/#google-ki): In Apps für andere Leute in der EU erlaubt Google nur bezahlte Schlüssel.
  // Gratis laut Berichten vom Okt. 2026: Flash ca. 20, Flash-Lite ca. 500 Anfragen am Tag. Jedes Modell hat sein eigenes Limit.
  google: {
    name: 'Google Gemini',
    url: 'https://generativelanguage.googleapis.com/v1beta/openai',
    genau: ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'],
    ersatz: /^gemini-[\d.]+-flash-lite$/,
  },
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
    // Gratis: 50 Anfragen am Tag. Darum schickt die App die besten drei Gratis-Modelle in einer Anfrage mit, und OpenRouter nimmt das erste freie.
    // Klappt keins, sucht OpenRouter mit „zuletzt“ selbst eins aus.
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

const modellCache = {}, tagesleer = new Set(); // tagesleer: Google-Modelle, deren Tageslimit erreicht ist

async function modelle(id, key, bilder) {
  const a = ANBIETER[id];
  if (a.festesModell) return [a.festesModell];
  const merker = id + (bilder ? '+bilder' : '');
  if (modellCache[merker]) return modellCache[merker];
  const r = await hole(`${a.url}/models`, { headers: { Authorization: `Bearer ${key}` } });
  if (r.status === 401 || (id === 'google' && [400, 403].includes(r.status))) throw new Error(`Der ${a.name}-Schlüssel stimmt nicht. Bitte in den Einstellungen neu einfügen.`);
  if (!r.ok) throw new Error(`${a.name}: Modell-Liste nicht lesbar (${r.status})`);
  let alle = (await r.json()).data;
  if (a.genau) {
    const da = alle.map(m => m.id.replace(/^models\//, '')), gut = a.genau.filter(m => da.includes(m)), liste = gut.length ? gut : da.filter(m => a.ersatz.test(m)).slice(-2);
    if (!liste.length) throw new Error(`${a.name}: kein Modell verfügbar`);
    return (modellCache[merker] = liste);
  }
  if (a.nurGratis) alle = alle.filter(m => m.id.endsWith(':free') && (!bilder || (m.architecture?.input_modalities || []).includes('image')));
  const ids = alle.map(m => m.id).filter(m => !/whisper|guard|tts|orpheus|vision-only|embed|rerank|compound/i.test(m));
  const liste = a.bevorzugt.map(p => ids.find(m => m.toLowerCase().includes(p))).filter(Boolean);
  if (a.zuletzt) liste.push(a.zuletzt);
  if (!liste.length && ids.length) liste.push(ids[0]);
  if (!liste.length) throw new Error(`${a.name}: kein Modell verfügbar`);
  return (modellCache[merker] = liste);
}

function anfrageText(id, gruppe, nachrichten, json, temperatur) {
  const model = gruppe[0], body = { model, messages: nachrichten, temperature: temperatur };
  if (gruppe.length > 1) { delete body.model; body.models = gruppe; } // OpenRouter erlaubt höchstens 3
  if (id === 'google') body.reasoning_effort = 'low';
  if (json) body.response_format = { type: 'json_object' };
  if (id === 'groq') {
    body.max_completion_tokens = 3500; // zählt bei Groq zum Minuten-Limit
    if (model.includes('gpt-oss')) body.reasoning_effort = 'low';
    else if (model.includes('qwen')) body.reasoning_format = 'hidden';
  }
  return JSON.stringify(body);
}

const fehlerText = t => { try { const j = JSON.parse(t), d = Array.isArray(j) ? j[0] : j; return String(d.error?.message || d.message || t); } catch { return t; } };

// Ein Chat-Aufruf. Probiert Anbieter und Modelle der Reihe nach, bis eines antwortet.
// Reicht das Tageslimit für einen zweiten Entwurf und die Bildprüfung? Nur mit OpenRouter (50 Anfragen am Tag) nicht.
export const vielFrei = e => !!(e.schluessel.groq || (e.schluessel.google && e.googleStimme?.frei) || e.vieleAnfragen);
// start: mit welchem Modell begonnen wird (verteilt mehrere Anfragen auf mehrere Modelle).
// ausschliessen: diese Anbieter nie fragen. lieberNicht: diesen Anbieter erst fragen, wenn kein anderer antwortet.
// halb: Auch eine abgebrochene Antwort ist brauchbar (Bilder), beim Text nicht, dort fehlte sonst der Schluss.
// nichtModell: dieses Modell auslassen, solange es ein anderes gibt (für die zweite Meinung).
export async function frageKI(einstellungen, nachrichten, { json = true, temperatur = 0.4, ausschliessen = [], lieberNicht = null, start = 0, nichtModell = null, bilder = false, halb = false, eilig = false } = {}) {
  const reihenfolge = ['google', 'groq', 'openrouter', 'mistral'].filter(id => einstellungen.schluessel[id] && (id !== 'google' || einstellungen.googleStimme?.frei) && !ausschliessen.includes(id))
    .sort((a, b) => (a === lieberNicht) - (b === lieberNicht));
  if (!reihenfolge.length) throw new Error('Kein KI-Schlüssel eingetragen (OpenRouter oder Groq).');
  const fehler = [];
  for (const id of reihenfolge) {
    const key = einstellungen.schluessel[id], { name, url } = ANBIETER[id], runden = eilig ? 1 : id === 'openrouter' ? 2 : 3; // eilig: im Gespräch wartet niemand eine Minute auf ein Limit. // auch abgewiesene Anfragen können zählen
    try {
      let liste = await modelle(id, key, bilder);
      if (liste.length > 1) liste = liste.filter(m => m !== nichtModell);
      const { zuletzt } = ANBIETER[id], rest = liste.filter(m => m !== zuletzt && !tagesleer.has(m)), gedreht = rest.map((_, i) => rest[(i + start) % rest.length]);
      if (!rest.length && !zuletzt) throw new Error(`${name}: Das Gratis-Limit für heute ist erreicht. Morgen geht es weiter.`);
      // Eine Gruppe ist eine Anfrage: bei OpenRouter mehrere Modelle auf einmal, sonst immer eins.
      liste = id === 'openrouter' ? [gedreht.slice(0, 3), liste.includes(zuletzt) ? [zuletzt] : []].filter(g => g.length) : gedreht.map(m => [m]);
      for (let runde = 0; runde < runden && liste.length; runde++) {
        const gebremst = [];
        let pause = 60;
        for (const gruppe of liste) {
          let model = gruppe[0];
          const kurzname = model.split('/').pop().replace(/:free$/, '');
          let r, roh;
          try {
            r = await hole(`${url}/chat/completions`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
              body: anfrageText(id, gruppe, nachrichten, json, temperatur),
            });
            roh = await r.text();
          } catch (e) { fehler.push(`${name} (${kurzname}): ${/fetch|network|timed? ?out|abort/i.test(e.message) ? 'Verbindung abgebrochen' : e.message}`); continue; }
          if (r.status === 401) throw new Error(`Der ${name}-Schlüssel stimmt nicht. Bitte in den Einstellungen neu einfügen.`);
          if (r.status === 402) throw new Error(id === 'mistral' ? 'Mistral ist über den Schlüssel nicht mehr kostenlos. Du kannst ihn in den Einstellungen löschen.' : `${name} verlangt Guthaben.`);
          if (r.status === 429) {
            if (id === 'google' && /per[- ]?day/i.test(roh)) { tagesleer.add(model); fehler.push(`${name} (${kurzname}): Tageslimit erreicht`); continue; }
            if (/per[- ]day/i.test(roh)) throw new Error(`${name}: Das Gratis-Limit für heute ist erreicht. Morgen geht es weiter.`);
            gebremst.push(gruppe);
            pause = Math.min(pause, parseFloat(r.headers.get('retry-after')) || 20);
            continue;
          }
          if (r.status === 404 && /data policy|privacy/i.test(roh)) { fehler.push(`${name}: Erlaube die Gratis-Modelle auf openrouter.ai unter Settings > Privacy`); continue; }
          let antwort = null; try { antwort = JSON.parse(roh); } catch { /* unten als Fehler gemeldet */ }
          const text = antwort?.choices?.[0]?.message?.content;
          if (!r.ok || !text) { fehler.push(`${name} (${kurzname}) ${r.status}: ${fehlerText(roh).trim().slice(0, 120) || 'leere Antwort'}`); continue; }
          if (gruppe.length > 1) model = gruppe.find(m => String(antwort.model || '').startsWith(m.replace(/:free$/, ''))) || antwort.model || model;
          try { return { anbieter: id, modell: model, text, daten: json ? leseJSON(text, halb) : null }; }
          catch (e) { fehler.push(`${name} (${kurzname}): ${e.message}`); }
        }
        liste = gebremst;
        if (!liste.length) break;
        if (runde === runden - 1) fehler.push(`${name}: Gratis-Limit erreicht`);
        else await warte(pause * 1000 + 500);
      }
    } catch (e) { fehler.push(e.message); }
  }
  if (fehler.length && fehler.every(f => /keine Verbindung|Verbindung abgebrochen/.test(f))) throw new Error('Dein Handy hatte keine Verbindung zur KI. Prüfe dein Internet und versuch es noch einmal.');
  throw new Error('Keine KI hat geantwortet. ' + [...new Set(fehler)].join(' | '));
}

// Liest Screenshots (data:-URLs) mit einer KI, die Bilder versteht. Groq hat dafür kein passendes Gratis-Modell.
export async function liesBilder(einstellungen, text, bilder) {
  if (!einstellungen.schluessel.mistral && !einstellungen.schluessel.openrouter && !googleDa(einstellungen)) throw new Error('Zum Lesen von Screenshots brauchst du einen OpenRouter-Schlüssel.');
  const content = [{ type: 'text', text }, ...bilder.map(url => ({ type: 'image_url', image_url: { url } }))];
  return frageKI(einstellungen, [{ role: 'user', content }], { ausschliessen: ['groq'], temperatur: 0, bilder: true });
}
const googleDa = e => !!(e.schluessel.google && e.googleStimme?.frei);

// Ein ganzes Video oder eine Tonaufnahme versteht von den Anbietern nur Google. dateien = [{ art: 'video/mp4', daten: Base64 }], zusammen höchstens etwa 14 MB.
export async function liesMedien(einstellungen, text, dateien) {
  if (!googleDa(einstellungen)) throw new Error('Für ganze Videos brauchst du den Google-Schlüssel.');
  const key = einstellungen.schluessel.google, liste = (await modelle('google', key)).filter(m => !tagesleer.has(m)), fehler = []; if (!liste.length) throw new Error('Google Gemini: Das Gratis-Limit für heute ist erreicht. Morgen geht es weiter.');
  for (const model of liste) {
    let r, roh; try { r = await hole(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ role: 'user', parts: [...dateien.map(d => ({ inline_data: { mime_type: d.art, data: d.daten } })), { text }] }], generationConfig: { temperature: 0, responseMimeType: 'application/json' } }) }, 180000); roh = await r.text(); }
    catch (e) { fehler.push(/fetch|network|Verbindung/i.test(e.message) ? 'keine Verbindung' : e.message); continue; }
    if (r.status === 429) { if (/per[- ]?day/i.test(roh)) tagesleer.add(model); fehler.push(`${model}: Limit erreicht`); continue; }
    if (!r.ok) { fehler.push(`${model} ${r.status}: ${fehlerText(roh).slice(0, 120)}`); continue; }
    try { const t = JSON.parse(roh).candidates?.[0]?.content?.parts?.filter(p => !p.thought).map(p => p.text || '').join(''); if (!t) throw new Error('leere Antwort'); return { anbieter: 'google', modell: model, text: t, daten: leseJSON(t, true) }; } catch (e) { fehler.push(`${model}: ${e.message}`); }
  }
  throw new Error(`Google Gemini hat nicht geantwortet. ${[...new Set(fehler)].join(' | ')}`);
}

// Reicht der Platz der Gratis-KI nicht, bricht die Antwort mitten in der Liste ab. Alles bis zum letzten fertigen Eintrag ist trotzdem brauchbar.
function halbesJSON(t) {
  const offen = []; let imText = false, gut = null;
  for (let i = t.indexOf('{'); i >= 0 && i < t.length; i++) {
    const c = t[i]; if (imText) { if (c === '\\') i++; else if (c === '"') imText = false; continue; }
    if (c === '"') imText = true; else if (c === '{' || c === '[') offen.push(c === '{' ? '}' : ']'); else if (c === '}' || c === ']') { offen.pop(); if (!offen.length) return null; gut = [i + 1, [...offen].reverse().join('')]; }
  }
  if (!gut) return null; try { return JSON.parse(t.slice(t.indexOf('{'), gut[0]) + gut[1]); } catch { return null; }
}

// Gratis-KIs vergessen gern eine Klammer, ein Komma oder schreiben Anführungszeichen mitten in den Satz. Früher war damit die ganze Anfrage verloren.
export function flickeJSON(t) {
  let aus = '', i = t.search(/[{[]/), wert = false; const offen = []; if (i < 0) return '';
  const naechstes = k => { while (/\s/.test(t[k] ?? '')) k++; return k; };
  // Endet hier die Zeichenkette? Nur wenn danach etwas kommt, das in JSON auch folgen darf.
  const endet = k => { const n = naechstes(k + 1), c = t[n]; return c === undefined || '}]:'.includes(c) || (c === ',' && /["{[\d}\]tfn-]/.test(t[naechstes(n + 1)] ?? '}')) || c === '"' && t[k + 1] !== '"' && /\n/.test(t.slice(k + 1, n)); };
  for (; i < t.length; i++) {
    const c = t[i]; if (/\s/.test(c)) continue;
    if (c === ',') { const n = t[naechstes(i + 1)]; if (n !== undefined && !'}],'.includes(n) && wert) { aus += ','; wert = false; } continue; }
    if (c === ':') { aus += ':'; wert = false; continue; }
    if (c === '}' || c === ']') { const auf = c === '}' ? '{' : '['; if (!offen.includes(auf)) continue; while (offen.at(-1) !== auf) aus += offen.pop() === '{' ? '}' : ']'; offen.pop(); aus += c; wert = true; if (!offen.length) return aus; continue; }
    if (wert) { aus += ','; wert = false; } // hier fehlt ein Komma
    if (c === '{' || c === '[') { offen.push(c); aus += c; continue; }
    if (c === '"') {
      let s = '', k = i + 1; for (; k < t.length; k++) { if (t[k] === '\\') { s += t[k] + (t[k + 1] ?? '\\'); k++; } else if (t[k] === '"') { if (endet(k)) break; s += '\\"'; } else s += t[k] === '\n' ? ' ' : t[k] < ' ' ? '' : t[k]; }
      if (offen.at(-1) === '[' && t[naechstes(k + 1)] === ':') { offen.push('{'); aus += '{'; } // ein Eintrag ohne öffnende Klammer
      if (k >= t.length) return ''; aus += `"${s}"`; i = k; wert = t[naechstes(k + 1)] !== ':'; continue;
    }
    const w = t.slice(i).match(/^[^\s,:}\]]+/)?.[0]; if (!w) return ''; aus += /^(-?\d+(\.\d+)?|true|false|null)$/.test(w) ? w : JSON.stringify(w); i += w.length - 1; wert = t[naechstes(i + 1)] !== ':';
  }
  return offen.length < 3 && /[}\]]\s*$/.test(t) ? aus + offen.reverse().map(x => (x === '{' ? '}' : ']')).join('') : ''; // mitten im Satz abgebrochen ist etwas anderes als eine vergessene Klammer am Ende
}
export function leseJSON(text, halb = false) {
  const t = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(t); } catch {}
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch {} }
  try { const f = flickeJSON(t), d = JSON.parse(f); if (d && typeof d === 'object' && f.length > t.replace(/\s+/g, ' ').length * 0.6) return d; } catch { /* nicht zu retten */ }
  const rest = halb && halbesJSON(t); if (rest) return rest;
  throw new Error('KI-Antwort war kein gültiges JSON');
}
