// fetch, das nicht ewig hängt: Zeitgrenze und neue Versuche, wenn das Handynetz kurz weg ist (z. B. beim Wechsel vom WLAN ins Mobilnetz).
export const warte = ms => new Promise(r => setTimeout(r, ms));
const PAUSEN_MS = [3000, 8000, 20000];

export async function hole(url, optionen = {}, geduldMs = 120000) {
  for (let versuch = 0; ; versuch++) {
    try { return await fetch(url, { ...optionen, signal: AbortSignal.timeout(geduldMs) }); }
    catch (e) {
      if (e.name === 'TimeoutError') throw new Error('hat zu lange nicht geantwortet'); // nicht wiederholen: die Anfrage kann trotzdem gezählt haben
      if (versuch >= PAUSEN_MS.length) throw new Error('keine Verbindung');
      await warte(PAUSEN_MS[versuch]);
    }
  }
}
