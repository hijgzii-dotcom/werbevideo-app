// Der schnelle Weg zu den großen Modellen: eigener Schlüssel, Bild, Ton oder Video dazu, und die Antwort erscheint Wort für Wort.
// verlauf = [{ rolle: 'ich' | 'bot', teile: [{ art: 'text', text } | { art: 'bild' | 'ton' | 'video', typ: 'image/jpeg', daten: Base64 }] }]
import { ANBIETER } from './ki.js';

// Google zählt jedes Modell für sich. Ist das beste für heute leer, kommt das nächste. Gemma 4 hat das größte Gratis-Limit, hört aber keinen Ton und sieht keine Videos.
const GOOGLE = [['gemini-3.8-flash', 'low'], ['gemini-3.5-flash-lite', 'minimal'], ['gemini-3.1-flash-lite', 'minimal'], ['gemma-4-31b-it', 'minimal'], ['gemma-4-26b-a4b-it', 'minimal']];
// OpenRouter nimmt von dreien das erste freie. Nur Nemotron Omni hört auch Ton.
const ROUTER = ['google/gemma-4-31b-it:free', 'google/gemma-4-26b-a4b-it:free', 'nvidia/nemotron-3.5-super-vl:free'], ROUTER_TON = ['nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free'];
const leer = new Map(), heute = () => new Date(Date.now() - 8 * 36e5).toISOString().slice(0, 10); // Googles Tag endet um Mitternacht an der US-Westküste
const istLeer = m => leer.get(m) === heute();

// Liest „data: {…}“ Zeile für Zeile. stueck(objekt) gibt neuen Text zurück. Kommt zu lange nichts, bricht es ab und das nächste Modell ist dran.
async function liesStrom(url, optionen, stueck, beiText, signal, geduld = 20000) {
  const halt = new AbortController(), weg = () => halt.abort(); signal?.addEventListener('abort', weg, { once: true }); let uhr = setTimeout(weg, geduld), text = '';
  const weiter = ms => { clearTimeout(uhr); uhr = setTimeout(weg, ms); };
  try {
    const r = await fetch(url, { ...optionen, signal: halt.signal }); if (!r.ok) { const roh = await r.text(), f = new Error(roh.slice(0, 600)); f.status = r.status; throw f; }
    weiter(geduld); const leser = r.body.pipeThrough(new TextDecoderStream()).getReader(); let rest = '';
    const zeile = z => { if (!z.startsWith('data:')) return; const d = z.slice(5).trim(); if (!d || d === '[DONE]') return; let j; try { j = JSON.parse(d); } catch { return; } if (j.error) { const f = new Error(j.error.message || 'Fehler'); f.status = Number(j.error.code) || 500; throw f; } weiter(15000); const n = stueck(j); if (n) { text += n; beiText(schoen(text)); } };
    for (;;) { const { done, value } = await leser.read(); if (done) break; rest += value; const l = rest.split(/\r?\n/); rest = l.pop(); l.forEach(zeile); } if (rest) zeile(rest);
    return text.trim();
  } catch (e) { if (signal?.aborted) throw new Error('Abgebrochen.'); if (halt.signal.aborted) { const f = new Error('hat zu lange nicht geantwortet'); f.langsam = true; f.teil = text; throw f; } throw e; } finally { clearTimeout(uhr); signal?.removeEventListener('abort', weg); }
}
// Sternchen und Rauten aus Markdown stören in der Sprechblase
export const schoen = t => t.replace(/\*\*(.+?)\*\*/gs, '$1').replace(/\*\*/g, '').replace(/^\s*[*-]\s+/gm, '• ').replace(/^#+\s*/gm, '').replace(/`([^`\n]+)`/g, '$1').trimStart();
const grund = e => { const t = e.message || ''; let m = t; try { const j = JSON.parse(t), d = Array.isArray(j) ? j[0] : j; m = d.error?.message || t; } catch { m = /"message":\s*"([^"]{1,160})/.exec(t)?.[1] || t; } return /failed to fetch|network|load failed/i.test(m) ? 'keine Verbindung' : m.slice(0, 140); };

function fuerGoogle(system, verlauf, stufe) {
  return { systemInstruction: { parts: [{ text: system }] }, contents: verlauf.map(n => ({ role: n.rolle === 'bot' ? 'model' : 'user', parts: n.teile.map(t => (t.art === 'text' ? { text: t.text } : { inline_data: { mime_type: t.typ, data: t.daten } })) })), generationConfig: { maxOutputTokens: 4096, ...(stufe ? { thinkingConfig: { thinkingLevel: stufe } } : {}) } };
}
function fuerRouter(system, verlauf, modelle, denken) {
  const teil = t => (t.art === 'text' ? { type: 'text', text: t.text } : t.art === 'ton' ? { type: 'input_audio', input_audio: { data: t.daten, format: 'wav' } } : { type: 'image_url', image_url: { url: `data:${t.typ};base64,${t.daten}` } });
  return { ...(modelle.length > 1 ? { models: modelle } : { model: modelle[0] }), stream: true, temperature: 0.2, max_tokens: denken ? 6000 : 1500, reasoning: denken ? { effort: 'high', exclude: true } : { enabled: false }, messages: [{ role: 'system', content: system }, ...verlauf.map(n => (n.rolle === 'bot' ? { role: 'assistant', content: n.teile.map(t => t.text).join('\n') } : { role: 'user', content: n.teile.map(teil) }))] };
}
const hat = (verlauf, art) => verlauf.some(n => n.teile.some(t => t.art === art));
const ohne = (verlauf, art) => verlauf.map(n => ({ ...n, teile: n.teile.filter(t => t.art !== art) }));

// Fragt der Reihe nach, bis eines antwortet. denken = gründlich nachdenken, dauert länger. Gibt { text, von, modell } zurück.
export async function fragStrom(einstellungen, system, verlauf, beiText = () => {}, { signal, denken = false } = {}) {
  const s = einstellungen.schluessel, fehler = [], ton = hat(verlauf, 'ton'), film = hat(verlauf, 'video'); let netzweg = 0;
  const google = async () => {
    for (const [modell, stufe] of GOOGLE) {
      if (istLeer(modell) || (ton || film) && modell.startsWith('gemma')) continue; const url = `https://generativelanguage.googleapis.com/v1beta/models/${modell}:streamGenerateContent?alt=sse`;
      for (const st of [denken ? 'high' : stufe, null]) { try { // kennt ein Modell die Denkstufe nicht, geht es ohne sie
        const text = await liesStrom(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': s.google }, body: JSON.stringify(fuerGoogle(system, verlauf, st)) }, j => (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''), beiText, signal, film ? 60000 : denken ? 60000 : 20000);
        if (text) return { text: schoen(text), von: 'google', modell }; fehler.push('Google: leere Antwort'); break;
      } catch (e) {
        if (e.message === 'Abgebrochen.') throw e; if (/API key not valid|API_KEY_INVALID/i.test(e.message) || e.status === 401 || e.status === 403) throw new Error('Google: Der Schlüssel stimmt nicht. Bitte in den Einstellungen neu einfügen.');
        if (e.status === 400 && st && /thinking/i.test(e.message)) continue; if (e.status === 429 && /per[- ]?day/i.test(e.message)) leer.set(modell, heute());
        const g = grund(e); fehler.push(`Google: ${e.status === 429 ? 'Limit erreicht' : g}`); if (g === 'keine Verbindung' && ++netzweg > 1) throw e; break; } }
    }
  };
  const router = async () => {
    const wege = [...(ton ? [[ROUTER_TON, verlauf]] : []), [ROUTER, ohne(verlauf, 'ton')], [['openrouter/free'], ohne(verlauf, 'ton')]];
    for (const [modelle, v] of wege) { let echt = ''; try {
      const text = await liesStrom(`${ANBIETER.openrouter.url}/chat/completions`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.openrouter}` }, body: JSON.stringify(fuerRouter(system, v, modelle, denken)) }, j => { echt ||= j.model || ''; return j.choices?.[0]?.delta?.content || ''; }, beiText, signal, denken ? 60000 : 25000);
      if (text) return { text: schoen(text), von: 'openrouter', modell: echt || modelle[0], ohneTon: ton && !hat(v, 'ton') }; fehler.push('OpenRouter: leere Antwort');
    } catch (e) {
      if (e.message === 'Abgebrochen.') throw e; if (e.status === 401) throw new Error('OpenRouter: Der Schlüssel stimmt nicht. Bitte in den Einstellungen neu einfügen.');
      if (e.status === 429 && /per[- ]day/i.test(e.message)) throw new Error('OpenRouter: Das Gratis-Limit für heute ist erreicht. Ab 1 Uhr nachts geht es weiter.');
      fehler.push(`OpenRouter: ${/data policy|privacy/i.test(e.message) ? 'Erlaube die Gratis-Modelle auf openrouter.ai unter Settings > Privacy' : e.status === 429 ? 'gerade überlastet' : grund(e)}`); if (grund(e) === 'keine Verbindung') break; } }
  };
  for (const [da, tu] of [[s.google && einstellungen.googleStimme?.frei, google], [s.openrouter && !film, router]]) { if (!da) continue; try { const r = await tu(); if (r) return r; } catch (e) { if (e.message === 'Abgebrochen.') throw e; fehler.push(grund(e)); } }
  throw new Error([...new Set(fehler)].join(' | ') || 'Kein passender KI-Schlüssel eingetragen.');
}
