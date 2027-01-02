// Bilder und Ton aus einer Videodatei holen, Bild für Bild und mit genauen Zeiten.
const lade = () => import('../lib/mediabunny.min.mjs');
const flaeche = (b, h) => { if (globalThis.OffscreenCanvas) return new OffscreenCanvas(b, h); const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
export async function oeffne(datei) { const mb = await lade(), ein = new mb.Input({ formats: mb.ALL_FORMATS, source: new mb.BlobSource(datei) }); return { mb, ein }; }
export async function spur(ein, mb) {
  let v; try { v = await ein.getPrimaryVideoTrack(); } catch { throw new Error('kann-nicht: Diese Datei ist kein Video, das ich öffnen kann.'); } if (!v) throw new Error('In dieser Datei ist kein Bild. Nimm eine Videodatei, zum Beispiel MP4.');
  const [b, h, codec] = await Promise.all([v.getDisplayWidth?.() ?? v.displayWidth, v.getDisplayHeight?.() ?? v.displayHeight, v.getCodec?.() ?? v.codec]); void mb; if (!await v.canDecode()) throw new Error(`kann-nicht: ${codec}`); const dauer = await v.computeDuration(), st = await v.computePacketStats(120).catch(() => null);
  return { v, info: { breit: b, hoch: h, dauer, bps: Math.max(5, Math.min(120, st?.averagePacketRate || 30)), codec } };
}
// aus = { x, y, b, h, bis }: nur der Bildschirm in einem abgefilmten Video, in Anteilen des Bildes
export async function bilderAus(datei, aus = null) {
  const { mb, ein } = await oeffne(datei), { v, info } = await spur(ein, mb), R = aus && [aus.x * info.breit, aus.y * info.hoch, aus.b * info.breit, aus.h * info.hoch], mal = (s, g, b, h) => (R ? s.draw(g, ...R, 0, 0, b, h) : s.draw(g, 0, 0, b, h)); if (R) { info.breit = Math.round(R[2]); info.hoch = Math.round(R[3]); info.dauer = Math.min(info.dauer, aus.bis); } const senke = new mb.VideoSampleSink(v), k = flaeche(36, 64), kg = k.getContext('2d', { willReadFrequently: true }), mBreit = info.breit > info.hoch ? 960 : 540, mHoch = Math.round(mBreit * info.hoch / info.breit), m = flaeche(mBreit, mHoch), mg = m.getContext('2d', { willReadFrequently: true });
  kg.imageSmoothingQuality = 'medium'; mg.imageSmoothingQuality = 'high'; const lies = (g, b, h) => ({ d: g.getImageData(0, 0, b, h).data, b, h });
  return { info, async *zu(zeiten) { const erst = await v.getFirstTimestamp(); let i = 0; for await (const s of senke.samplesAtTimestamps(zeiten.map(t => t + erst))) { const t = zeiten[i++]; if (!s) continue; try { yield { t, mittel: () => (mal(s, mg, mBreit, mHoch), lies(mg, mBreit, mHoch)) }; } finally { s.close(); } } ein.dispose?.(); }, async *bilder() { let erst = null; for await (const s of senke.samples()) { try { erst ??= s.timestamp; if (s.timestamp - erst > info.dauer) return; mal(s, kg, 36, 64); let da = null; yield { t: Math.max(0, s.timestamp - erst), klein: lies(kg, 36, 64), mittel: () => (da ||= (mal(s, mg, mBreit, mHoch), lies(mg, mBreit, mHoch))) }; } finally { s.close(); } } ein.dispose?.(); } };
}
// Ton als eine Spur mit 16.000 Werten pro Sekunde. null = das Video hat keinen Ton.
export async function tonAus(datei, rate = 16000) {
  const { mb, ein } = await oeffne(datei), a = await ein.getPrimaryAudioTrack().catch(() => null); if (!a) return null; if (!await a.canDecode()) return { unlesbar: true }; const senke = new mb.AudioSampleSink(a), dauer = await a.computeDuration(), d = new Float32Array(Math.ceil((dauer + 0.2) * rate)); // Werte vor der Zeit 0 sind nur Vorlauf des Formats, Abspieler lassen sie auch weg
  for await (const s of senke.samples()) {
    const n = s.numberOfFrames, k = s.numberOfChannels, r = s.sampleRate, mono = new Float32Array(n); for (let c = 0; c < k; c++) { const x = new Float32Array(n); s.copyTo(x, { planeIndex: c, format: 'f32-planar' }); for (let i = 0; i < n; i++) mono[i] += x[i] / k; } 
    const ab = Math.round(s.timestamp * rate), m = Math.round(n * rate / r), f = r / rate; for (let i = 0; i < m; i++) { const p0 = Math.floor(i * f), p1 = Math.max(p0 + 1, Math.min(n, Math.floor((i + 1) * f))); let w = 0; for (let j = p0; j < p1; j++) w += mono[j] || 0; if (ab + i >= 0 && ab + i < d.length) d[ab + i] = w / (p1 - p0); } s.close();
  }
  ein.dispose?.(); return { d, rate, dauer };
}
