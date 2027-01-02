// Die KI, die in Chrome und Edge schon drinsteckt (Prompt API, ab Version 148, nur am Rechner): kein Schlüssel, kein Download in dieser App, nichts geht ins Internet.
// Der Browser lädt sein Modell selbst, einmal für alle Seiten. Ob es geht, hängt vom Rechner ab (Grafikchip mit über 4 GB oder 16 GB Arbeitsspeicher, 22 GB frei).
const L = globalThis.LanguageModel, FORMEN = [{ expectedInputs: [{ type: 'text', languages: ['de', 'en'] }, { type: 'image' }], expectedOutputs: [{ type: 'text', languages: ['de'] }] }, { expectedInputs: [{ type: 'text' }, { type: 'image' }] }]; let WAHL = FORMEN[0]; // ältere Fassungen kennen Deutsch noch nicht als Angabe
let stand = L ? 'unbekannt' : 'unavailable', frag = null; // 'available' | 'downloadable' | 'downloading' | 'unavailable'
export const chromeStand = () => stand, chromeBereit = () => stand === 'available';
export const pruefeChrome = () => (frag ||= L ? (async () => { stand = 'unavailable'; for (const f of FORMEN) { const s = await L.availability(f).catch(() => 'unavailable'); if (s !== 'unavailable') { WAHL = f; stand = s; break; } } return stand; })().finally(() => { frag = null; }) : Promise.resolve(stand));
// Muss aus einem Tipp heraus gerufen werden, sonst erlaubt der Browser den Download nicht
export async function ladeChrome(beiTeil = () => {}, signal) { const s = await L.create({ ...WAHL, signal, monitor: m => m.addEventListener('downloadprogress', e => beiTeil(e.loaded)) }); s.destroy(); stand = 'available'; }
// nachrichten wie bei der lokalen KI: [{ role, content: Text oder [{ type: 'text', text } | { type: 'image', blob }] }]
export async function frageChrome(nachrichten, beiText = () => {}, signal) {
  const teile = c => (typeof c === 'string' ? c : c.map(t => (t.type === 'text' ? { type: 'text', value: t.text } : { type: 'image', value: t.blob }))), alle = nachrichten.map(n => ({ role: n.role, content: teile(n.content) })), letzte = alle.pop();
  const s = await L.create({ ...WAHL, signal, ...(alle.length && { initialPrompts: alle }) }); let text = ''; try { for await (const x of s.promptStreaming([letzte], { signal })) { text += x; beiText(text); } } finally { s.destroy(); } if (!text.trim()) throw new Error('Die KI im Browser hat nichts geantwortet.'); return text.trim();
}
