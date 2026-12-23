// Ausdrucksstarke Stimme von Google (Gemini 3.8 TTS) mit dem eigenen Gratis-Schlüssel.
// Gratis sind ca. 10 Aufnahmen am Tag je Modell. Darum spricht Google das ganze Drehbuch in einer einzigen Aufnahme,
// und die App schneidet sie danach selbst in Sätze.
import { gewicht } from './sprechtext.js';

const URL_TON = 'https://generativelanguage.googleapis.com/v1beta/interactions', SPEICHER = 'wva-ton-1', MERKEN = 4;
const MODELLE = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts']; // jedes hat sein eigenes Tageslimit
const ART = { power: 'shouting like a furious motivational coach, very loud, fast, hard emphasis, intense energy', ruhig: 'lively and curious, natural storytelling, clear emphasis' };
// Name bei Google und was Google selbst dazu schreibt
export const STIMMEN_GOOGLE = {
  'Männlich': { Fenrir: 'aufgeregt', Puck: 'munter', Algenib: 'rau', Orus: 'fest', Alnilam: 'bestimmt', Charon: 'sachlich', Iapetus: 'klar', Sadachbia: 'lebhaft', Enceladus: 'hauchig', Zubenelgenubi: 'locker', Achird: 'freundlich', Sadaltager: 'klug' },
  'Weiblich': { Kore: 'fest', Leda: 'jugendlich', Zephyr: 'hell', Laomedeia: 'munter', Pulcherrima: 'direkt', Gacrux: 'reif', Sulafat: 'warm', Aoede: 'leicht' },
};

const aus64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

// WAV (16 Bit) in Zahlen zwischen -1 und 1
export function leseWav(bytes) {
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), name = p => String.fromCharCode(...bytes.subarray(p, p + 4));
  let rate = 24000, kanaele = 1, a = 0, ende = bytes.length;
  if (name(0) === 'RIFF') {
    for (let p = 12; p + 8 <= bytes.length;) {
      const n = d.getUint32(p + 4, true);
      if (name(p) === 'fmt ') { kanaele = d.getUint16(p + 10, true); rate = d.getUint32(p + 12, true); if (d.getUint16(p + 22, true) !== 16) throw new Error('Unbekanntes Tonformat.'); }
      if (name(p) === 'data') { a = p + 8; ende = Math.min(ende, a + n); break; }
      p += 8 + n + (n & 1);
    }
  }
  const ton = new Float32Array(Math.floor((ende - a) / 2 / kanaele));
  for (let i = 0; i < ton.length; i++) ton[i] = d.getInt16(a + i * 2 * kanaele, true) / 32768;
  return { ton, rate };
}

// Teile wieder als WAV, zum Anhören in den Einstellungen
export function alsWav(teile, rate) {
  const n = teile.reduce((s, t) => s + t.length, 0), d = new DataView(new ArrayBuffer(44 + n * 2)), wort = (p, s) => [...s].forEach((c, i) => d.setUint8(p + i, c.charCodeAt(0)));
  wort(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); wort(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
  d.setUint32(24, rate, true); d.setUint32(28, rate * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); wort(36, 'data'); d.setUint32(40, n * 2, true);
  let p = 44; for (const t of teile) for (const v of t) { d.setInt16(p, Math.max(-1, Math.min(1, v)) * 32767, true); p += 2; }
  return new Blob([d.buffer], { type: 'audio/wav' });
}

// Schneidet die Aufnahme an den Sprechpausen in Sätze: Die Pausen sollen lang sein und die Teile zur Textlänge passen.
export function schneide(ton, rate, saetze) {
  const f = Math.round(rate / 100), n = Math.floor(ton.length / f), roh = new Float32Array(n), laut = new Float32Array(n);
  for (let i = 0; i < n; i++) { let q = 0; for (let j = i * f; j < (i + 1) * f; j++) q += ton[j] ** 2; roh[i] = Math.sqrt(q / f); }
  for (let i = 0; i < n; i++) laut[i] = ((roh[i - 1] ?? roh[i]) + roh[i] + (roh[i + 1] ?? roh[i])) / 3;
  const grenze = Math.max(0.003, [...laut].sort((x, y) => x - y)[Math.floor(n * 0.9)] * 0.07), bis = new Float32Array(n + 1);
  for (let i = 0; i < n; i++) bis[i + 1] = bis[i] + (laut[i] > grenze ? 1 : 0); // gesprochene Zeit bis hier
  const stellen = [];
  for (let i = 0; i < n; i++) {
    if (laut[i] <= grenze) { const a = i; while (i < n && laut[i] <= grenze) i++; if (a > 0 && i < n) stellen.push({ bei: (a + i) >> 1, pause: (i - a) / 100 }); }
    else if (i > 5 && i < n - 6 && laut[i] < 0.5 * Math.max(...laut.subarray(i - 6, i + 7)) && laut[i] === Math.min(...laut.subarray(i - 5, i + 6))) stellen.push({ bei: i, pause: 0 }); // Notlösung ohne echte Pause
  }
  const teile = saetze.length; if (teile < 2) return [ton];
  if (stellen.length < teile - 1) return null;
  const g = saetze.map(s => s.split(' ').reduce((x, w) => x + gewicht(w), 0)), summe = g.reduce((x, y) => x + y, 0), soll = g.map(x => x / summe * bis[n]);
  const kosten = (k, von, zu) => { const e = soll[k], r = Math.log((bis[zu] - bis[von] + 8) / (e + 8)); return 5 * r * r * Math.min(1.6, 0.5 + e / 150); };
  let bisher = stellen.map(s => kosten(0, 0, s.bei) - 3.2 * Math.min(s.pause, 0.6)); const woher = [];
  for (let k = 1; k < teile - 1; k++) {
    const neu = stellen.map(() => Infinity), w = stellen.map(() => -1);
    for (let j = k; j < stellen.length; j++) for (let i = k - 1; i < j; i++) {
      const c = bisher[i] + kosten(k, stellen[i].bei, stellen[j].bei) - 3.2 * Math.min(stellen[j].pause, 0.6);
      if (c < neu[j]) { neu[j] = c; w[j] = i; }
    }
    bisher = neu; woher.push(w);
  }
  let bestes = -1, min = Infinity;
  stellen.forEach((s, i) => { const c = bisher[i] + kosten(teile - 1, s.bei, n); if (c < min) { min = c; bestes = i; } });
  if (bestes < 0) return null;
  const schnitte = [ton.length]; for (let k = teile - 2, i = bestes; k >= 0; i = woher[--k]?.[i]) schnitte.unshift(stellen[i].bei * f);
  return [0, ...schnitte.slice(0, -1)].map((a, i) => ton.slice(a, schnitte[i]));
}

// Baut den Text mit Regieanweisungen. Befehle in <...> spricht Google nicht aus, GROSSE Wörter werden betont.
export const regie = (saetze, stimmen) => betont(saetze, stimmen, { laut: '<shout> ', leise: '<whispers> ', jammern: '<sigh> ' }).join(' <short pause> ');
// Setzt die Befehle vor die passenden Sätze. Geschrien wird höchstens jeder dritte, sonst wirkt es nicht mehr.
export function betont(saetze, stimmen, befehle) {
  let schrei = -9;
  return saetze.map((s, i) => {
    if (stimmen[i] === 'laut' && /!$/.test(s) && i - schrei > 2) { schrei = i; return befehle.laut + s; }
    return stimmen[i] !== 'laut' && stimmen[i] !== stimmen[i - 1] ? (befehle[stimmen[i]] || '') + s : s;
  });
}

class GoogleFehler extends Error { constructor(text, art) { super(text); this.art = art; } }

async function frage(modell, { key, stimme, text, stil, abbruch, geduld }) {
  const r = await fetch(URL_TON, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, signal: AbortSignal.any([AbortSignal.timeout(geduld), ...(abbruch ? [abbruch] : [])]),
    body: JSON.stringify({
      model: modell, response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice: stimme }] },
      input: [{ type: 'user_input', content: [{ type: 'text', text, annotations: [{ type: 'speech_metadata', style: stil }] }] }],
    }),
  });
  const roh = await r.text(); let d = null; try { d = JSON.parse(roh); } catch { /* unten gemeldet */ }
  if (!r.ok) {
    const meldung = String((Array.isArray(d) ? d[0] : d)?.error?.message || '');
    if (r.status === 401 || r.status === 403 || /api key/i.test(meldung)) throw new GoogleFehler('Der Google-Schlüssel stimmt nicht.', 'schluessel');
    if (r.status === 429) throw new GoogleFehler('Das Gratis-Limit bei Google ist gerade erreicht.', 'limit');
    throw new GoogleFehler(`Google meldet einen Fehler (${r.status}${meldung ? `: ${meldung.slice(0, 120)}` : ''}).`, r.status >= 500 ? 'kurz' : 'anfrage');
  }
  const teil = (d?.steps || []).filter(s => s.type === 'model_output').flatMap(s => s.content || []).find(c => c.type === 'audio' && c.data);
  if (!teil) throw new GoogleFehler('Google hat keinen Ton geliefert.', 'kurz');
  return aus64(teil.data);
}

const schluesselFuer = async x => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(x))))].slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');

// Dieselbe Aufnahme wird gemerkt, damit „Neu bauen" kein Limit und kein Guthaben kostet.
// hole: neue Aufnahme als Bytes. lies: macht daraus { ton, rate, laute } oder wirft einen Fehler.
export async function gemerkt(auftrag, hole, lies) {
  const adresse = `./ton-${await schluesselFuer(auftrag)}.wav`; let speicher = null; try { speicher = await caches.open(SPEICHER); } catch { /* geht auch ohne */ }
  const da = await speicher?.match(adresse).catch(() => null);
  if (da) try { return await lies(new Uint8Array(await da.arrayBuffer())); } catch { await speicher.delete(adresse); }
  const bytes = await hole(), fertig = await lies(bytes);
  try { await speicher?.put(adresse, new Response(bytes)); const alle = await speicher.keys(); for (const x of alle.slice(0, -MERKEN)) await speicher.delete(x); } catch { /* kein Platz */ }
  return fertig;
}

// Liefert { ton, rate, laute } wie die Stimme auf dem Gerät.
export async function sprichGoogle(saetze, { key, stimme = 'Fenrir', stimmen = [], art = 'power', melde = () => {}, abbruch, geduld = 120000 } = {}) {
  const auftrag = { text: regie(saetze, stimmen), stil: ART[art], stimme };
  let letzter = null;
  const pruefe = bytes => {
    const { ton, rate } = leseWav(bytes), sek = ton.length / rate, zeichen = saetze.join(' ').length;
    if (sek < zeichen / 40 || sek > zeichen / 4 + 5) throw new GoogleFehler('Die Aufnahme von Google war unvollständig.', 'kurz');
    const teile = schneide(ton, rate, saetze); if (!teile) throw new GoogleFehler('Die Aufnahme von Google ließ sich nicht schneiden.', 'kurz');
    return { ton: teile, rate, laute: [] };
  };
  return gemerkt(auftrag, async () => {
    for (const modell of MODELLE) for (let versuch = 0; versuch < 2; versuch++) {
      try {
        melde('Google spricht den Text ein …');
        const bytes = await frage(modell, { key, abbruch, geduld, ...auftrag });
        pruefe(bytes); return bytes; // unvollständig: gleich noch einmal versuchen
      } catch (e) {
        if (abbruch?.aborted) throw e;
        letzter = e instanceof GoogleFehler ? e : new GoogleFehler(e.name === 'TimeoutError' ? 'Google hat zu lange nicht geantwortet.' : 'Google war nicht erreichbar.', 'netz');
        if (letzter.art === 'schluessel') throw letzter;
        if (letzter.art !== 'kurz') break; // Limit oder falsche Anfrage: gleich das andere Modell
        if (!versuch) await new Promise(ok => setTimeout(ok, 3000));
      }
    }
    throw letzter;
  }, pruefe);
}
