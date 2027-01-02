// Die lokale KI: ein offenes Modell, das liest, Bilder ansieht und ganz auf dem Gerät rechnet. Einmal laden, danach ohne Internet und ohne Limit.
// Sie ist die Reserve für das Gespräch, wenn kein Schlüssel da oder das Tageslimit leer ist. Videotexte schreibt sie nicht, dafür ist sie zu schwach.
const TEST = new URLSearchParams(globalThis.location?.search || '').get('lokal'); // nur für Tests: ein Modell vom eigenen Rechner
const hier = TEST && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? new URL(TEST, location.href).href : '', hf = (wer, datei) => (hier ? hier + datei : `https://huggingface.co/LiquidAI/${wer}/resolve/main/${datei}`);
// Zwei Größen: das genaue Modell für Rechner, das kleine für Handys mit wenig Arbeitsspeicher
const GENAU = { name: 'LFM2.5 VL 3B', mb: 2180, url: hf('LFM2.5-VL-3B-GGUF', 'LFM2.5-VL-3B-Q4_0.gguf'), auge: hf('LFM2.5-VL-3B-GGUF', 'mmproj-LFM2.5-VL-3B-Q8_0.gguf') }, KLEIN = { name: 'LFM3 Omni 2B', mb: 1320, url: hf('LFM3-Omni-2B-GGUF', 'LFM3-Omni-2B-Q4_0.gguf'), auge: hf('LFM3-Omni-2B-GGUF', 'mmproj-LFM3-Omni-2B-Q4_0.gguf') };
const handy = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '') || (navigator.deviceMemory || 8) < 8; export const MODELL = handy ? KLEIN : GENAU;
const augeVon = url => [GENAU, KLEIN].find(m => m.url === url)?.auge;
const DA = 'wva.lokaleKI', RUHE = 4 * 60e3; // nach vier Minuten ohne Frage gibt sie den Arbeitsspeicher wieder frei
let w = null, start = null, uhr = 0, beschaeftigt = false, laeuft = '';

export const lokalDa = () => !!localStorage.getItem(DA);
export const lokalSieht = () => !!augeVon(localStorage.getItem(DA)), lokalNeuer = () => lokalDa() && localStorage.getItem(DA) !== MODELL.url && !handy; // lokalNeuer: ein genaueres Modell ist zu haben
// Die alte Fassung (bis v98) konnte nur lesen, sie bleibt nutzbar, bis die neue geladen ist
const neu = async () => { const { Wllama } = await import('./lib/wllama-4.1.0/index.min.js'); return new Wllama({ default: new URL('./lib/wllama-4.1.0/wllama.wasm', import.meta.url).href }, { suppressNativeLog: true, allowOffline: true, parallelDownloads: 3 }); };
const ruhe = () => { clearTimeout(uhr); uhr = setTimeout(() => (beschaeftigt ? ruhe() : lokalSchliessen()), RUHE); };

// Passt sie auf dieses Gerät? Gibt einen Grund zurück, wenn nicht, sonst ''.
export async function lokalHindernis() {
  if (typeof WebAssembly !== 'object' || !navigator.storage?.getDirectory) return 'Dein Browser kann die lokale KI nicht starten. Nimm ein aktuelles Chrome oder Edge.';
  if (navigator.deviceMemory && navigator.deviceMemory < 4) return `Dein Gerät hat zu wenig Arbeitsspeicher (${navigator.deviceMemory} GB, nötig sind 4 GB).`;
  if (localStorage.getItem(DA) === MODELL.url) return '';
  try { const { quota = 0, usage = 0 } = await navigator.storage.estimate(); if (quota - usage < MODELL.mb * 1.15e6) return `Zu wenig freier Speicher: Nötig sind etwa ${(MODELL.mb * 1.15 / 1000).toFixed(1).replace('.', ',')} GB.`; } catch { /* unbekannt: dann versuchen */ }
  return '';
}
// Ein Grafikchip kann abstürzen, Unsinn rechnen oder langsamer sein als der Prozessor. Darum löst er beim ersten Mal eine kleine Aufgabe auf Zeit, das Ergebnis wird gemerkt.
const PROBE = 'wva.lokalProbe', leseProbe = url => { try { const p = JSON.parse(localStorage.getItem(PROBE)); return p?.url === url && p.browser === navigator.userAgent ? p : null; } catch { return null; } }, schreibeProbe = (url, p) => localStorage.setItem(PROBE, JSON.stringify({ url, browser: navigator.userAgent, ...p }));
async function pruefeKarte(x, url, sieht) {
  schreibeProbe(url, { schlecht: true }); // stürzt der Browser hier ab, rechnet beim nächsten Mal gleich der Prozessor
  const frag = async (content, n = 12) => { const halt = new AbortController(), uhr = setTimeout(() => halt.abort(), 60000); try { let t = ''; for await (const c of await x.createChatCompletion({ messages: [{ role: 'user', content }], max_tokens: n, temperature: 0, stream: true, abortSignal: halt.signal })) t += c.choices?.[0]?.delta?.content || ''; return halt.signal.aborted ? '' : t; } finally { clearTimeout(uhr); } };
  if (!/7|sieben/i.test(await frag('Wie viel ist 3 plus 4? Antworte nur mit der Zahl.'))) return false; if (!sieht) { schreibeProbe(url, { ms: 1000 }); return true; }
  const bild = async farbe => { const c = document.createElement('canvas'); c.width = c.height = 384; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 384, 384); g.fillStyle = farbe; g.beginPath(); g.arc(192, 192, 130, 0, 7); g.fill(); return (await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9))).arrayBuffer(); }, farbe = async f => frag([{ type: 'image', data: await bild(f) }, { type: 'text', text: 'Welche Farbe hat der Kreis? Antworte mit einem Wort.' }], 6);
  if (!/rot|red/i.test(await farbe('#e01010'))) return false; const t = performance.now(), ok = /bl(?:au|ue)/i.test(await farbe('#1030e0')), ms = Math.round(performance.now() - t); if (!ok || ms > 15000) return false; schreibeProbe(url, { ms }); return true; // die zweite Runde zählt, in der ersten baut der Chip noch seine Programme
}
// Nach dem Laden wird das Auge einmal für den Prozessor umgebaut (siehe augebau.js). Geht dabei etwas schief, läuft die Datei, wie sie ist.
async function bauUm(x, quelle, wie) {
  await x.modelManager.getModelOrDownload(quelle, wie); const lager = x.cacheManager;
  try {
    const name = await lager.getNameFromURL(quelle.mmprojUrl), wissen = await lager.readMetadata(name); if (!wissen || wissen.umgebaut) return;
    const { baueAuge } = await import('./augebau.js'), teile = await baueAuge(await lager.open(name)); if (!teile) return;
    const fertig = new Blob([await teile.arrayBuffer()]); await lager.write(name, fertig.stream(), { ...wissen, originalSize: fertig.size, umgebaut: 1 }); // erst ganz in den Speicher: Die neue Datei ersetzt die, aus der sie entsteht
  } catch (e) { console.warn('Auge umbauen', e); }
}
// Holt das Modell aufs Gerät (nur beim ersten Mal) und startet es. beiFortschritt(0..1). neueste: die alte Fassung ersetzen
export function lokalStarten(beiFortschritt = () => {}, signal, neueste = false) {
  const alt = localStorage.getItem(DA), url = neueste || !alt ? MODELL.url : alt; if (start && laeuft !== url) lokalSchliessen(); laeuft = url;
  return start ||= (async () => {
    const kerne = navigator.hardwareConcurrency || 2, sieht = !!augeVon(url), probe = leseProbe(url), lade = async gpu => {
      const x = w = await neu(), auge = augeVon(url) ? { mmprojUrl: augeVon(url) } : {};
      const wie = { signal, progressCallback: ({ loaded, total }) => beiFortschritt(total ? loaded / total : 0) }; if (url === GENAU.url) await bauUm(x, { url, ...auge }, wie);
      await x.loadModelFromUrl({ url, ...auge }, { n_ctx: 6144, n_threads: Math.min(8, Math.max(Math.floor(kerne / 2), Math.min(4, kerne))), ...(gpu ? {} : { n_gpu_layers: 0 }), ...wie });
    };
    try {
      navigator.storage.persist?.().catch(() => {}); // sonst löscht der Browser die Datei bei wenig Platz
      const karte = !probe?.schlecht && !!await navigator.gpu?.requestAdapter().catch(() => null); let heil = false;
      if (karte) try { await lade(true); heil = !!probe || await pruefeKarte(w, url, sieht); } catch (e) { if (signal?.aborted) throw e; console.warn('Grafikchip', e); }
      if (!heil) { if (karte) { schreibeProbe(url, { schlecht: true }); await w?.exit().catch(() => {}); } await lade(false); } // manche Grafikchips können es nicht, dann rechnet der Prozessor
      if (alt && alt !== url) { await w.cacheManager.delete(alt).catch(() => {}); if (augeVon(alt)) await w.cacheManager.delete(augeVon(alt)).catch(() => {}); } // die alte Fassung braucht niemand mehr, das gibt 1 GB frei
      localStorage.setItem(DA, url); ruhe();
    } catch (e) { await w?.exit().catch(() => {}); w = start = null; throw signal?.aborted ? new Error('Abgebrochen.') : e; }
  })();
}
export function lokalSchliessen() { clearTimeout(uhr); const alt = w; w = start = null; return alt?.exit().catch(() => {}); }
export async function lokalLoeschen() { await lokalSchliessen(); localStorage.removeItem(DA); const x = await neu(); await x.cacheManager.delete(MODELL.url).catch(() => {}); await x.cacheManager.delete(MODELL.auge).catch(() => {}); await x.cacheManager.deleteMany(e => /\.gguf/i.test(e.name) || /\.gguf/i.test(e.metadata?.originalURL || '')).catch(() => {}); await x.exit().catch(() => {}); }

// Wie groß darf ein Bild sein, damit die Antwort schnell kommt? Gemessen an 40 Fotos: 384 trifft fast so gut wie 768 und ist auf dem Prozessor dreimal so schnell.
export async function lokalKante() { await lokalStarten(); const ms = leseProbe(laeuft)?.ms; return !ms || ms > 4000 ? 384 : ms > 1500 ? 512 : 768; }
// Das Modell wird schon geweckt, während der Nutzer noch sein Bild aussucht. Das spart beim ersten Mal einige Sekunden.
export const lokalVorwaermen = () => { if (lokalSieht()) lokalStarten().catch(e => console.warn('Vorwärmen', e)); };

export const lokal = {
  bereit: lokalDa,
  // inhalt einer Nachricht: Text oder Teile { type: 'text' | 'image' | 'audio', ... }
  async frage(nachrichten, beiText = () => {}, signal, { laenge = 320, genau = false, roh } = {}) {
    while (beschaeftigt) await new Promise(r => setTimeout(r, 60)); beschaeftigt = true; let text = ''; // es rechnet immer nur eine Frage
    try { await lokalStarten(); } catch (e) { beschaeftigt = false; throw e; } if (signal?.aborted) { beschaeftigt = false; throw new Error('Abgebrochen.'); }
    try {
      const messages = nachrichten.map(n => (n.role === 'system' && laeuft === KLEIN.url ? { ...n, content: `${n.content} Respond in text.` } : n)); // ohne diesen Satz will das Modell manchmal sprechen statt schreiben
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
