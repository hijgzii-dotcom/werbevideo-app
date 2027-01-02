// Mit dem Bot sprechen: zuhören, mitschreiben und die Antwort vorlesen.
// Zuhören kann zuerst der Browser selbst (Chrome, Edge, Safari: schnell, der Ton geht dafür an deren Dienst). Geht das nicht oder will der Nutzer es nicht, hört das Modell auf dem Gerät zu.
const H = globalThis.Handy, Erkenner = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition, NURHIER = 'wva.ohrHier';
export const nurHier = () => localStorage.getItem(NURHIER) === '1', setzeNurHier = ja => localStorage.setItem(NURHIER, ja ? '1' : '0');
export const kannHoeren = () => !!Erkenner || !!navigator.mediaDevices?.getUserMedia, browserHoert = () => !!Erkenner;
const PAUSE = 1500; // so lange Stille heißt: fertig gesprochen
const mikroFehler = e => new Error(/NotAllowed|not-allowed|Permission/i.test(`${e?.name} ${e?.message} ${e}`) ? 'Ich darf das Mikrofon nicht benutzen. Erlaube es im Browser (Schloss neben der Adresse) und tippe noch einmal.' : /NotFound|audio-capture/i.test(`${e?.name} ${e}`) ? 'Ich finde kein Mikrofon an diesem Gerät.' : `Das Mikrofon geht gerade nicht: ${e?.message || e}`);

// Hört zu, bis Stille kommt oder fertig() gerufen wird. beiText(text) kommt laufend, beiPegel(0..1) für die Anzeige, beiStand(satz) für Hinweise.
// Gibt { fertig(), weg(), text } zurück: text ist ein Versprechen mit dem ganzen Satz, '' wenn nichts kam.
export function hoerZu({ beiText = () => {}, beiPegel = () => {}, beiStand = () => {}, vonAllein = true } = {}) {
  let innen = null, weg = false, zu = false; const text = (async () => {
    if (Erkenner && !nurHier()) try { return await mitBrowser(x => { innen = x; if (weg) x.weg(); else if (zu) x.fertig(); }, { beiText, beiStand, vonAllein }); } catch (e) { if (weg) return ''; if (/not-allowed|NotAllowed|audio-capture/.test(`${e.message}`)) throw mikroFehler(e.message); if (!navigator.mediaDevices?.getUserMedia) throw mikroFehler(e); console.warn('Browser hört nicht', e); }
    if (weg) return ''; return mitGeraet(x => { innen = x; if (weg) x.weg(); else if (zu) x.fertig(); }, { beiText, beiPegel, beiStand, vonAllein });
  })();
  return { text, fertig: () => { zu = true; innen?.fertig(); }, weg: () => { weg = true; innen?.weg(); } };
}
function mitBrowser(gib, { beiText, beiStand, vonAllein }) {
  return new Promise((ja, nein) => {
    const r = new Erkenner(); let da = '', fehler = '', uhr = 0, aus = false; r.lang = 'de-DE'; r.continuous = true; r.interimResults = true;
    const still = () => { clearTimeout(uhr); if (vonAllein) uhr = setTimeout(() => r.stop(), PAUSE); };
    r.onresult = e => { da = [...e.results].map(x => x[0].transcript.trim()).join(' ').replace(/\s+/g, ' ').trim(); beiText(da); still(); };
    r.onerror = e => { fehler = e.error; }; r.onstart = () => beiStand('Ich höre zu …');
    r.onend = () => { clearTimeout(uhr); if (aus) ja(''); else if (da) ja(da); else if (fehler && fehler !== 'no-speech' && fehler !== 'aborted') nein(new Error(fehler)); else ja(''); };
    gib({ fertig: () => r.stop(), weg: () => { aus = true; r.abort(); } }); try { r.start(); } catch (e) { nein(e); }
  });
}
let arbeiter = null, nr = 0; const wartet = new Map();
function ohr() { if (arbeiter) return arbeiter; arbeiter = new Worker(new URL('./ohrarbeiter.js', import.meta.url), { type: 'module' }); arbeiter.onmessage = ({ data }) => { const w = wartet.get(data.nr); if (!w) return; wartet.delete(data.nr); data.art === 'text' ? w[0](data.text) : w[1](new Error(data.text)); }; arbeiter.onerror = e => { for (const w of wartet.values()) w[1](new Error(e.message || 'Das Hörmodell ist abgestürzt.')); wartet.clear(); arbeiter = null; }; return arbeiter; }
export const schreibMit = ton => new Promise((ja, nein) => { const n = ++nr; wartet.set(n, [ja, nein]); ohr().postMessage({ art: 'hoere', nr: n, ton }); });
const SATZ = t => t.replace(/^\p{Ll}/u, x => x.toUpperCase());
async function mitGeraet(gib, { beiText, beiPegel, beiStand, vonAllein }) {
  let strom; try { strom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } }); } catch (e) { throw mikroFehler(e); }
  const k = new AudioContext({ sampleRate: 16000 }); ohr().postMessage({ art: 'lade' }); let knoten;
  try {
    await k.audioWorklet.addModule(URL.createObjectURL(new Blob(['registerProcessor("m",class extends AudioWorkletProcessor{process(e){const c=e[0][0];if(c)this.port.postMessage(c.slice());return true}})'], { type: 'text/javascript' })));
    knoten = new AudioWorkletNode(k, 'm'); k.createMediaStreamSource(strom).connect(knoten); await k.resume(); beiStand('Ich höre zu …');
    return await new Promise((ja, nein) => {
      const stuecke = []; let laenge = 0, grund = 0.004, gesprochen = 0, still = 0, aus = false, rechnet = false, zuletzt = 0, letzter = '';
      const alles = () => { const d = new Float32Array(laenge); let i = 0; for (const s of stuecke) { d.set(s, i); i += s.length; } return d; };
      const ende = async () => { if (aus) return; aus = true; beiStand('Ich schreibe mit …'); if (gesprochen < 0.15) return ja(''); try { const t = SATZ((await schreibMit(alles())).trim()); beiText(t); ja(t); } catch (e) { nein(e); } };
      gib({ fertig: ende, weg: () => { aus = true; ja(''); } });
      knoten.port.onmessage = ({ data }) => {
        if (aus) return; stuecke.push(data); laenge += data.length; let q = 0; for (const x of data) q += x * x; const p = Math.sqrt(q / data.length), s = data.length / 16000; beiPegel(Math.min(1, p * 9));
        if (p < grund * 2.5) grund += (Math.max(0.0015, p) - grund) * 0.02; if (p > Math.max(0.008, grund * 3)) { gesprochen += s; still = 0; } else still += s;
        if (vonAllein && gesprochen > 0.25 && still > PAUSE / 1000) return void ende(); if (!gesprochen && laenge > 16000 * 12 && vonAllein || laenge > 16000 * 120) return void ende();
        if (gesprochen > 0.4 && !rechnet && laenge - zuletzt > 16000) { rechnet = true; zuletzt = laenge; schreibMit(alles()).then(t => { if (!aus && t && t !== letzter) beiText(letzter = SATZ(t)); }).catch(() => {}).finally(() => { rechnet = false; }); } // jede Sekunde ein Zwischenstand
      };
    });
  } finally { strom.getTracks().forEach(t => t.stop()); knoten?.disconnect(); k.close().catch(() => {}); beiPegel(0); }
}

// ---------- Vorlesen
export const kannVorlesen = () => !!H?.sprich || 'speechSynthesis' in globalThis;
let spricht = null; export const amVorlesen = () => !!spricht; export function schweig() { const s = spricht; spricht = null; H?.schweig?.(); globalThis.speechSynthesis?.cancel(); s?.(); }
const zumSprechen = t => String(t).replace(/https?:\/\/\S+/g, 'Link').replace(/[•*_#`„“"]/g, '').replace(/(\d)\.(\d{3})(?!\d)/g, '$1$2').replace(/\p{Extended_Pictographic}/gu, '').replace(/\n+/g, '. ').replace(/([.!?:])\s*\./g, '$1').replace(/\s+/g, ' ').trim();
const stimme = () => { const l = speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang)), wert = v => (/natural|online|neural/i.test(v.name) ? 4 : 0) + (/google|siri|premium|enhanced/i.test(v.name) ? 3 : 0) + (/de[-_]DE/i.test(v.lang) ? 1 : 0); return l.sort((a, b) => wert(b) - wert(a))[0] || null; };
// Satz für Satz, denn manche Browser brechen lange Texte nach 15 Sekunden ab. Endet, wenn alles gesagt ist oder schweig() kam.
export async function liesVor(text) {
  schweig(); const t = zumSprechen(text); if (!t) return; let halt = false, ruf; const aus = new Promise(r => { ruf = () => { halt = true; r(); }; }); spricht = ruf;
  const saetze = (t.match(/[^.!?:]+(?:[.!?:]+(?=\s|$)|$|[.!?:]+)/g) || [t]).reduce((l, s) => { if (l.length && l.at(-1).length + s.length < 180) l[l.length - 1] += s; else l.push(s); return l; }, []);
  if (H?.sprich) { const fertig = new Promise(r => { globalThis.wvaGesprochen = r; }); H.sprich(t); await Promise.race([fertig, aus]); }
  else { if (!speechSynthesis.getVoices().length) await Promise.race([new Promise(r => speechSynthesis.addEventListener('voiceschanged', r, { once: true })), new Promise(r => setTimeout(r, 800))]); const v = stimme(); for (const s of saetze) { if (halt) break; await Promise.race([aus, new Promise(r => { const u = new SpeechSynthesisUtterance(s.trim()); u.lang = 'de-DE'; if (v) u.voice = v; u.rate = 1.05; u.onend = u.onerror = r; speechSynthesis.speak(u); })]); } }
  if (spricht === ruf) spricht = null;
}
