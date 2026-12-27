// Die lokale KI: ein offenes Sprachmodell (LFM3 mit 1,7 Milliarden Werten), das ganz auf dem Gerät rechnet. Einmal laden, danach ohne Internet und ohne Limit.
// Sie ist die Reserve für das Gespräch, wenn kein Schlüssel da oder das Tageslimit leer ist. Videotexte schreibt sie nicht, dafür ist sie zu schwach.
const TEST = new URLSearchParams(globalThis.location?.search || '').get('lokal'); // nur für Tests: ein Modell vom eigenen Rechner
export const MODELL = { name: 'LFM3 1.7B', mb: 1050, url: TEST && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? new URL(TEST, location.href).href : 'https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF/resolve/main/LFM3-1.7B-QAD-Q4_0.gguf' };
const DA = 'wva.lokaleKI', RUHE = 4 * 60e3; // nach vier Minuten ohne Frage gibt sie den Arbeitsspeicher wieder frei
let w = null, start = null, uhr = 0, beschaeftigt = false;

export const lokalDa = () => localStorage.getItem(DA) === MODELL.url;
const neu = async () => { const { Wllama } = await import('./lib/wllama-4.1.0/index.min.js'); return new Wllama({ default: new URL('./lib/wllama-4.1.0/wllama.wasm', import.meta.url).href }, { suppressNativeLog: true, allowOffline: true, parallelDownloads: 3 }); };
const ruhe = () => { clearTimeout(uhr); uhr = setTimeout(() => (beschaeftigt ? ruhe() : lokalSchliessen()), RUHE); };

// Passt sie auf dieses Gerät? Gibt einen Grund zurück, wenn nicht, sonst ''.
export async function lokalHindernis() {
  if (typeof WebAssembly !== 'object' || !navigator.storage?.getDirectory) return 'Dein Browser kann die lokale KI nicht starten. Nimm ein aktuelles Chrome oder Edge.';
  if (navigator.deviceMemory && navigator.deviceMemory < 4) return `Dein Gerät hat zu wenig Arbeitsspeicher (${navigator.deviceMemory} GB, nötig sind 4 GB).`;
  if (lokalDa()) return '';
  try { const { quota = 0, usage = 0 } = await navigator.storage.estimate(); if (quota - usage < MODELL.mb * 1.15e6) return `Zu wenig freier Speicher: Nötig sind etwa ${(MODELL.mb * 1.15 / 1000).toFixed(1).replace('.', ',')} GB.`; } catch { /* unbekannt: dann versuchen */ }
  return '';
}
// Holt das Modell aufs Gerät (nur beim ersten Mal) und startet es. beiFortschritt(0..1)
export function lokalStarten(beiFortschritt = () => {}, signal) {
  return start ||= (async () => {
    const lade = async gpu => {
      w = await neu();
      await w.loadModelFromUrl(MODELL.url, { n_ctx: 4096, ...(gpu ? {} : { n_gpu_layers: 0 }), signal, progressCallback: ({ loaded, total }) => beiFortschritt(total ? loaded / total : 0) });
    };
    try {
      navigator.storage.persist?.().catch(() => {}); // sonst löscht der Browser die Datei bei wenig Platz
      try { await lade(true); } catch (e) { if (signal?.aborted || !navigator.gpu) throw e; await w?.exit().catch(() => {}); await lade(false); } // manche Grafikchips können es nicht, dann rechnet der Prozessor
      localStorage.setItem(DA, MODELL.url); ruhe();
    } catch (e) { await w?.exit().catch(() => {}); w = start = null; throw signal?.aborted ? new Error('Abgebrochen.') : e; }
  })();
}
export function lokalSchliessen() { clearTimeout(uhr); const alt = w; w = start = null; return alt?.exit().catch(() => {}); }
export async function lokalLoeschen() { await lokalSchliessen(); localStorage.removeItem(DA); const x = await neu(); await x.cacheManager.delete(MODELL.url).catch(() => {}); await x.cacheManager.deleteMany(e => /\.gguf/i.test(e.name) || /\.gguf/i.test(e.metadata?.originalURL || '')).catch(() => {}); await x.exit().catch(() => {}); }

export const lokal = {
  bereit: lokalDa,
  async frage(nachrichten, beiText = () => {}, signal) {
    await lokalStarten(); beschaeftigt = true; let text = '';
    try {
      const strom = await w.createChatCompletion({ messages: nachrichten, max_tokens: 320, temperature: 0.4, top_p: 0.9, stream: true, chat_template_kwargs: { enable_thinking: false }, abortSignal: signal });
      for await (const x of strom) { if (signal?.aborted) break; const n = x.choices?.[0]?.delta?.content; if (n) { text += n; beiText(sauber(text)); } }
    } catch (e) { if (!text) throw e; } finally { beschaeftigt = false; ruhe(); }
    return sauber(text);
  },
};
const sauber = t => t.replace(/^[\s\S]*<\/think>/, '').replace(/<think>[\s\S]*$/, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/^\s*[*-]\s+/gm, '• ').replace(/^#+\s*/gm, '').trimStart();
