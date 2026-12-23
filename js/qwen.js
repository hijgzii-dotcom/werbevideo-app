// Stimmen von Qwen auf zwei Wegen:
// 1. „qwen“: Qwen-Audio 3.1 TTS Flash über OpenRouter, mit dem Schlüssel für die KI. Braucht dort Guthaben.
// 2. „qwengratis“: das offene Modell Qwen3-TTS auf der öffentlichen Testseite von Qwen bei Hugging Face. Kostenlos, aber mit kleinem Tageslimit.
import { tonAusDatei } from './eigenerton.js';
import { gemerkt } from './googlestimme.js';

const URL_TON = 'https://openrouter.ai/api/v1/audio/speech', MODELL = 'qwen/qwen-audio-3.1-tts-flash';
const TESTSEITE = 'https://qwen-qwen3-tts.hf.space', FUNKTION = 'generate_custom_voice';
// Die Anweisung soll kurz sein und in der Sprache des Textes stehen.
const STIL = {
  en: { power: 'Shout like a furious motivational coach: very loud, fast, hard emphasis on key words.', ruhig: 'Tell it like a lively, curious storyteller with natural, clear emphasis.' },
  de: { power: 'Schrei wie ein wütender Motivationstrainer: sehr laut, schnell, harte Betonung.', ruhig: 'Erzähle lebendig und neugierig, mit natürlicher, klarer Betonung.' },
};
const HOERPROBE = 'https://g-adoc.alcasset.com/media/maas_docs/sfm-cn/common/audios/6a4b3c2d1e0f9c';
const us = (id, art, probe) => ({ id: `${id}_v3.1`, name: `${id} (${art}, USA)`, sprache: 'en', vorschau: `${HOERPROBE}${probe}.wav` });
const gb = (id, art, probe) => ({ ...us(id, art, probe), name: `${id} (${art}, britisch)` });
export const STIMMEN_QWEN = [
  us('Andy', 'männlich', '15'), us('Brian', 'männlich', '14'), us('David', 'männlich', '2b'), gb('Eric', 'männlich', '1f'), gb('Luca', 'männlich', '1e'),
  us('Abby', 'weiblich', '1d'), us('Annie', 'weiblich', '1c'), us('Ava', 'weiblich', '13'), us('Beth', 'weiblich', '12'), us('Betty', 'weiblich', '11'), us('Cally', 'weiblich', '10'), us('Cindy', 'weiblich', '17'), us('Donna', 'weiblich', '16'),
  gb('Emily', 'weiblich', '19'), gb('Luna', 'weiblich', '18'),
  { id: 'qwen-audio-3.1-tts-flash-lerche_de', name: 'Lerche (Deutsch)', sprache: 'de' },
];
export const STIMMEN_QWENGRATIS = [
  { id: 'Ryan', name: 'Ryan (männlich, kraftvoll)' }, { id: 'Aiden', name: 'Aiden (männlich, freundlich, USA)' },
  { id: 'Eric', name: 'Eric (männlich, leicht rau)' }, { id: 'Dylan', name: 'Dylan (männlich, jung)' }, { id: 'Uncle_fu', name: 'Uncle Fu (männlich, tief)' },
  { id: 'Serena', name: 'Serena (weiblich, warm)' }, { id: 'Vivian', name: 'Vivian (weiblich, hell)' },
];

const mach = (text, art) => Object.assign(new Error(text), { art });
const mitUhr = (geduld, abbruch) => AbortSignal.any([AbortSignal.timeout(geduld), ...(abbruch ? [abbruch] : [])]);
const netz = (e, wer, abbruch) => (abbruch?.aborted || e.art ? e : mach(e.name === 'TimeoutError' ? `${wer} hat zu lange nicht geantwortet.` : `${wer} war nicht erreichbar.`, 'netz'));
const lies = (saetze, wer) => bytes => tonAusDatei(new Blob([bytes]), saetze).catch(() => { throw mach(`Die Aufnahme von ${wer} passt nicht zum Text.`, 'ton'); });

// Ein Gefühl in eckigen Klammern gilt bei Qwen, bis das nächste kommt. Darum steht es nur da, wo es wechselt.
export function mitGefuehl(saetze, stimmen) {
  let schrei = -9, zuletzt = '';
  return saetze.map((s, i) => {
    let g = { leise: 'whispers', jammern: 'sad', laut: 'excited' }[stimmen[i]] || '';
    if (g === 'excited' && /!$/.test(s) && i - schrei > 2) { g = 'shouting'; schrei = i; }
    const text = g && g !== zuletzt ? `[${g}] ${s}` : s; zuletzt = g; return text;
  }).join('\n');
}

function fehlerOpenRouter(status, roh) {
  let text = ''; try { text = String(JSON.parse(roh).error?.message || ''); } catch { /* kein JSON */ }
  if (status === 402 || /insufficient credit/i.test(text)) return mach('Für die Qwen-Stimmen fehlt Guthaben bei OpenRouter.', 'limit');
  if (status === 401) return mach('Der OpenRouter-Schlüssel stimmt nicht.', 'schluessel');
  if (status === 403 && /limit/i.test(text)) return mach('Das Limit deines OpenRouter-Schlüssels ist erreicht.', 'limit');
  if (status === 429) return mach('Qwen ist gerade ausgelastet.', 'limit');
  if (status === 404) return mach('OpenRouter findet die Qwen-Stimme nicht. Erlaube bei OpenRouter unter „Privacy“ alle Anbieter.', 'server');
  return mach(`Qwen meldet einen Fehler (${status}${text ? `: ${text.slice(0, 120)}` : ''}).`, status === 400 ? 'stimme' : 'server');
}

export async function sprichQwen(saetze, { key, stimme, stimmen = [], art = 'power', sprache = 'en', melde = () => {}, abbruch, geduld = 120000 } = {}) {
  const input = mitGefuehl(saetze, stimmen), instructions = STIL[sprache][art];
  return gemerkt({ dienst: 'qwen', stimme, input, instructions }, async () => {
    melde('Qwen spricht den Text ein …');
    try {
      const r = await fetch(URL_TON, {
        method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, signal: mitUhr(geduld, abbruch),
        body: JSON.stringify({ model: MODELL, input, voice: stimme, instructions, response_format: 'mp3' }),
      });
      if (!r.ok) throw fehlerOpenRouter(r.status, await r.text());
      return new Uint8Array(await r.arrayBuffer());
    } catch (e) { throw netz(e, 'Qwen', abbruch); }
  }, lies(saetze, 'Qwen'));
}

// Die Testseite arbeitet mit einer Warteschlange: anmelden, warten, Tondatei abholen.
let nummer = null;
async function frageTestseite(daten, key, signal) {
  const kopf = key ? { Authorization: `Bearer ${key}` } : {}, server = mach('Die Gratis-Seite von Qwen ist gerade nicht bereit.', 'server');
  const hole = async (pfad, optionen = {}) => { const r = await fetch(TESTSEITE + pfad, { ...optionen, headers: { ...kopf, ...(optionen.headers || {}) }, signal }); if (r.status === 401) throw mach('Der Hugging-Face-Schlüssel stimmt nicht.', 'schluessel'); if (!r.ok) throw server; return r; };
  nummer ??= (await (await hole('/config')).json()).dependencies?.find(d => d.api_name === FUNKTION)?.id ?? null;
  if (nummer == null) throw server;
  const session_hash = Math.random().toString(36).slice(2, 13);
  await hole('/gradio_api/queue/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: daten, fn_index: nummer, session_hash }) });
  const zeilen = (await (await hole(`/gradio_api/queue/data?session_hash=${session_hash}`)).text()).split('\n').filter(z => z.startsWith('data:'));
  const ende = zeilen.map(z => { try { return JSON.parse(z.slice(5)); } catch { return {}; } }).find(m => m.msg === 'process_completed');
  if (/quota/i.test(ende?.output?.error || '')) throw mach(`Die Gratis-Menge von Qwen ist für heute aufgebraucht.${key ? '' : ' Mit einem kostenlosen Hugging-Face-Schlüssel bekommst du mehr.'}`, 'limit');
  const adresse = ende?.success && ende.output.data?.[0]?.url;
  if (!adresse || new URL(adresse).origin !== TESTSEITE) throw server;
  return new Uint8Array(await (await hole(adresse.slice(TESTSEITE.length))).arrayBuffer());
}

export async function sprichQwenGratis(saetze, { key, stimme, art = 'power', sprache = 'en', melde = () => {}, abbruch, geduld = 180000 } = {}) {
  const daten = [saetze.join('\n'), sprache === 'de' ? 'German' : 'English', stimme, STIL[sprache][art], '1.7B'];
  return gemerkt({ dienst: 'qwengratis', daten }, async () => {
    melde('Qwen (gratis) spricht den Text ein …');
    try { return await frageTestseite(daten, key, mitUhr(geduld, abbruch)); } catch (e) { throw netz(e, 'Die Gratis-Seite von Qwen', abbruch); }
  }, lies(saetze, 'Qwen'));
}
