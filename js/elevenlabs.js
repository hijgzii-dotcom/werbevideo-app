// Stimme von ElevenLabs mit dem eigenen Schlüssel. Jedes Zeichen kostet Guthaben, darum gibt es eine Aufnahme pro Video,
// und dieselbe Aufnahme wird gemerkt. Mit dem Gratis-Plan darf man mit den Videos kein Geld verdienen.
import { tonAusDatei } from './eigenerton.js';
import { gemerkt, betont } from './googlestimme.js';

const API = 'https://api.elevenlabs.io/v1';
const MODELLE = ['eleven_v4', 'eleven_multilingual_v2']; // das zweite nur, wenn das Konto das erste nicht nutzen darf
const AUSWEICH = { eGSd0uV8dNQnZuEEX9lu: 'pNInz6obpgDQGcFmaJgB' }; // Adam: die alte Kennung geht noch bis 31.12.2026
const BEFEHLE = { laut: '[shouting] ', leise: '[whispers] ', jammern: '[sighs] ' };

function fehler(status, roh) {
  let d = null; try { d = JSON.parse(roh).detail; } catch { /* kein JSON */ }
  const code = `${d?.status || ''} ${d?.code || ''} ${d?.type || ''}`, text = String(d?.message || (typeof d === 'string' ? d : ''));
  const mach = (t, art) => Object.assign(new Error(t), { art });
  if (/missing_permission/i.test(code)) return mach('Dem ElevenLabs-Schlüssel fehlt eine Erlaubnis. Erstelle einen neuen mit Zugriff auf „Text to Speech“ und „Voices“.', 'schluessel');
  if (/quota|credit/i.test(code + text)) return mach('Das Guthaben bei ElevenLabs ist aufgebraucht.', 'limit');
  if (status === 402 || /paid_plan|upgrade/i.test(code + text)) return mach('Diese ElevenLabs-Stimme kann der Bot nur mit einem bezahlten Plan nutzen.', 'plan');
  if (status === 401) return mach('Der ElevenLabs-Schlüssel stimmt nicht.', 'schluessel');
  if (status === 429) return mach('ElevenLabs ist gerade ausgelastet.', 'limit');
  if (status === 404 || /voice_not_found/i.test(code)) return mach('Diese ElevenLabs-Stimme gibt es in deinem Konto nicht.', 'stimme');
  return mach(`ElevenLabs meldet einen Fehler (${status}${text ? `: ${text.slice(0, 120)}` : ''}).`, status === 400 || status === 403 || status === 422 ? 'modell' : 'server');
}

async function frage(pfad, key, { abbruch, geduld = 120000, ...optionen } = {}) {
  let r;
  try { r = await fetch(API + pfad, { ...optionen, headers: { 'xi-api-key': key, ...(optionen.body ? { 'Content-Type': 'application/json' } : {}) }, signal: AbortSignal.any([AbortSignal.timeout(geduld), ...(abbruch ? [abbruch] : [])]) }); }
  catch (e) { if (abbruch?.aborted) throw e; throw Object.assign(new Error(e.name === 'TimeoutError' ? 'ElevenLabs hat zu lange nicht geantwortet.' : 'ElevenLabs war nicht erreichbar.'), { art: 'netz' }); }
  if (!r.ok) throw fehler(r.status, await r.text());
  return r;
}

// Alle Stimmen im Konto: [{ id, name }]. Dazu gehören auch die, die man aus der Bibliothek hinzugefügt hat.
export async function holeStimmen(key) {
  const { voices = [] } = await (await frage('/voices', key, { geduld: 20000 })).json();
  return voices.map(v => ({ id: v.voice_id, name: v.name, eigene: v.category !== 'premade', vorschau: v.preview_url || '' })).sort((a, b) => b.eigene - a.eigene || a.name.localeCompare(b.name));
}

// Restliches Guthaben in Zeichen
export async function holeGuthaben(key) {
  const d = await (await frage('/user/subscription', key, { geduld: 20000 })).json();
  return { rest: Math.max(0, d.character_limit - d.character_count), gratis: d.tier === 'free' };
}

export async function sprichElevenLabs(saetze, optionen = {}) {
  try { return await sprichMit(saetze, optionen); }
  catch (e) { const alt = AUSWEICH[optionen.stimme]; if (!alt || !['stimme', 'plan'].includes(e.art)) throw e; return sprichMit(saetze, { ...optionen, stimme: alt }); }
}

async function sprichMit(saetze, { key, stimme, stimmen = [], melde = () => {}, abbruch, geduld }) {
  const text = betont(saetze, stimmen, BEFEHLE).join('\n\n');
  return gemerkt({ dienst: 'elevenlabs', stimme, text }, async () => {
    melde('ElevenLabs spricht den Text ein …');
    for (const [i, model_id] of MODELLE.entries()) {
      try {
        const r = await frage(`/text-to-speech/${encodeURIComponent(stimme)}?output_format=mp3_44100_128`, key, {
          method: 'POST', abbruch, geduld, // das ältere Modell versteht die Befehle in Klammern nicht
          body: JSON.stringify({ text: i ? saetze.join('\n\n') : text, model_id, voice_settings: { stability: 0.5, similarity_boost: 0.8 } }),
        });
        return new Uint8Array(await r.arrayBuffer());
      } catch (e) { if (e.art !== 'modell' || i === MODELLE.length - 1) throw e; }
    }
  }, bytes => tonAusDatei(new Blob([bytes]), saetze).catch(() => { throw Object.assign(new Error('Die Aufnahme von ElevenLabs passt nicht zum Text.'), { art: 'ton' }); }));
}
