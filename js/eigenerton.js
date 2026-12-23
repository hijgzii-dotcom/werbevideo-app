// Nimmt eine fertige Aufnahme aus einer anderen App (z. B. LuvVoice, CapCut) und schneidet sie passend zum Drehbuch in Sätze.
import { schneide } from './googlestimme.js';

export async function tonAusDatei(datei, saetze) {
  const RATE = 44100; let puffer;
  try { puffer = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await datei.arrayBuffer()); }
  catch { throw new Error('Diese Datei lässt sich nicht als Ton lesen. Nimm eine MP3-Datei.'); }
  const ton = new Float32Array(puffer.length), n = puffer.numberOfChannels;
  for (let c = 0; c < n; c++) { const x = puffer.getChannelData(c); for (let i = 0; i < x.length; i++) ton[i] += x[i] / n; }
  const sek = ton.length / RATE, zeichen = saetze.join(' ').length;
  const teile = sek < zeichen / 40 || sek > zeichen / 4 + 5 ? null : schneide(ton, RATE, saetze);
  if (!teile) throw new Error('Der Ton passt nicht zum Text. Kopiere den Text noch einmal vollständig und lade die neue Aufnahme.');
  return { ton: teile, rate: RATE, laute: [] };
}
