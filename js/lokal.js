// Die lokale KI: ein offenes Sprachmodell (LFM3 Omni mit 2 Milliarden Werten), das liest, Bilder ansieht und Ton hört und ganz auf dem Gerät rechnet. Einmal laden, danach ohne Internet und ohne Limit.
// Sie ist die Reserve für das Gespräch, wenn kein Schlüssel da oder das Tageslimit leer ist. Videotexte schreibt sie nicht, dafür ist sie zu schwach.
const TEST = new URLSearchParams(globalThis.location?.search || '').get('lokal'); // nur für Tests: ein Modell vom eigenen Rechner
const HF = 'https://huggingface.co/LiquidAI/LFM3-Omni-2B-GGUF/resolve/main/', hier = TEST && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? new URL(TEST, location.href).href : HF;
export const MODELL = { name: 'LFM3 Omni 2B', mb: 1320, url: `${hier}LFM3-Omni-2B-Q4_0.gguf`, auge: `${hier}mmproj-LFM3-Omni-2B-Q4_0.gguf` };
const DA = 'wva.lokaleKI', RUHE = 4 * 60e3; // nach vier Minuten ohne Frage gibt sie den Arbeitsspeicher wieder frei
let w = null, start = null, gpuDa = null, uhr = 0, beschaeftigt = false, laeuft = '';

export const lokalDa = () => !!localStorage.getItem(DA);
export const lokalSieht = () => localStorage.getItem(DA) === MODELL.url; // die alte Fassung (bis v98) konnte nur lesen, sie bleibt nutzbar, bis die neue geladen ist
const neu = async () => { const { Wllama } = await import('./lib/wllama-4.1.0/index.min.js'); return new Wllama({ default: new URL('./lib/wllama-4.1.0/wllama.wasm', import.meta.url).href }, { suppressNativeLog: true, allowOffline: true, parallelDownloads: 3 }); };
const ruhe = () => { clearTimeout(uhr); uhr = setTimeout(() => (beschaeftigt ? ruhe() : lokalSchliessen()), RUHE); };

// Passt sie auf dieses Gerät? Gibt einen Grund zurück, wenn nicht, sonst ''.
export async function lokalHindernis() {
  if (typeof WebAssembly !== 'object' || !navigator.storage?.getDirectory) return 'Dein Browser kann die lokale KI nicht starten. Nimm ein aktuelles Chrome oder Edge.';
  if (navigator.deviceMemory && navigator.deviceMemory < 4) return `Dein Gerät hat zu wenig Arbeitsspeicher (${navigator.deviceMemory} GB, nötig sind 4 GB).`;
  if (lokalSieht()) return '';
  try { const { quota = 0, usage = 0 } = await navigator.storage.estimate(); if (quota - usage < MODELL.mb * 1.15e6) return `Zu wenig freier Speicher: Nötig sind etwa ${(MODELL.mb * 1.15 / 1000).toFixed(1).replace('.', ',')} GB.`; } catch { /* unbekannt: dann versuchen */ }
  return '';
}
// Holt das Modell aufs Gerät (nur beim ersten Mal) und startet es. beiFortschritt(0..1). neueste: die alte Fassung ersetzen
export function lokalStarten(beiFortschritt = () => {}, signal, neueste = false) {
  const alt = localStorage.getItem(DA), url = neueste || !alt ? MODELL.url : alt; if (start && laeuft !== url) lokalSchliessen(); laeuft = url;
  return start ||= (async () => {
    const kerne = navigator.hardwareConcurrency || 2, lade = async gpu => {
      const x = w = await neu(), auge = url === MODELL.url ? { mmprojUrl: MODELL.auge } : {};
      await x.loadModelFromUrl({ url, ...auge }, { n_ctx: 6144, n_threads: Math.max(Math.floor(kerne / 2), Math.min(4, kerne)), ...(gpu ? {} : { n_gpu_layers: 0 }), signal, progressCallback: ({ loaded, total }) => beiFortschritt(total ? loaded / total : 0) });
    };
    try {
      navigator.storage.persist?.().catch(() => {}); // sonst löscht der Browser die Datei bei wenig Platz
      try { await lade(true); } catch (e) { if (signal?.aborted || !navigator.gpu) throw e; await w?.exit().catch(() => {}); await lade(false); } // manche Grafikchips können es nicht, dann rechnet der Prozessor
      if (alt && alt !== url) await w.cacheManager.delete(alt).catch(() => {}); // die alte Fassung braucht niemand mehr, das gibt 1 GB frei
      localStorage.setItem(DA, url); ruhe();
    } catch (e) { await w?.exit().catch(() => {}); w = start = null; throw signal?.aborted ? new Error('Abgebrochen.') : e; }
  })();
}
export function lokalSchliessen() { clearTimeout(uhr); const alt = w; w = start = null; return alt?.exit().catch(() => {}); }
export async function lokalLoeschen() { await lokalSchliessen(); localStorage.removeItem(DA); const x = await neu(); await x.cacheManager.delete(MODELL.url).catch(() => {}); await x.cacheManager.delete(MODELL.auge).catch(() => {}); await x.cacheManager.deleteMany(e => /\.gguf/i.test(e.name) || /\.gguf/i.test(e.metadata?.originalURL || '')).catch(() => {}); await x.exit().catch(() => {}); }

// Mit Grafikchip darf ein Bild groß sein, ohne rechnet der Prozessor daran zu lange
export async function lokalKante() { gpuDa ??= !!await navigator.gpu?.requestAdapter().catch(() => null); return gpuDa ? 1024 : 512; }
export const lokal = {
  bereit: lokalDa,
  // inhalt einer Nachricht: Text oder Teile { type: 'text' | 'image' | 'audio', ... }
  async frage(nachrichten, beiText = () => {}, signal, { laenge = 320, genau = false, roh } = {}) {
    await lokalStarten(); beschaeftigt = true; let text = '';
    try {
      const messages = nachrichten.map(n => (n.role === 'system' ? { ...n, content: `${n.content} Respond in text.` } : n)); // ohne diesen Satz will das Modell manchmal sprechen statt schreiben
      const strom = await w.createChatCompletion({ messages, max_tokens: laenge, temperature: genau ? 0 : 0.4, top_p: 0.9, stream: true, chat_template_kwargs: { enable_thinking: false }, abortSignal: signal });
      for await (const x of strom) { if (signal?.aborted) break; const n = x.choices?.[0]?.delta?.content; if (n) { text += n; beiText(sauber(text)); if (imKreis(text)) break; } }
    } catch (e) { if (!text) throw e; } finally { beschaeftigt = false; ruhe(); }
    roh?.(text); return ohneKreis(sauber(text));
  },
};
// Kleine Modelle bleiben manchmal hängen: „la, la, la, la“. Dann hört sie auf und der Rest wird gekürzt.
const KREIS = /([^\s].{0,40}?)(?:\1){5,}$/su, imKreis = t => t.length > 24 && KREIS.test(t.slice(-260));
export const ohneKreis = t => { const m = KREIS.exec(t.slice(-260)); if (!m) return t; const k = t.slice(0, t.length - m[0].length) + m[1], s = k.replace(/[\s,„“"–-]+$/, ''); return /[.!?]$/.test(s) ? s : `${s} …`; };
// Selten rutschen chinesische Zeichen in die Antwort
const sauber = t => t.replace(/\p{Script=Han}+/gu, '').replace(/^[\s\S]*<\/think>/, '').replace(/<think>[\s\S]*$/, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/^\s*[*-]\s+/gm, '• ').replace(/^#+\s*/gm, '').trimStart();
