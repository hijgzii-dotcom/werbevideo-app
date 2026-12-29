// Der Eingang für die App: Datei hinein, Bericht heraus.
let arbeiter = null;
const neu = () => { arbeiter?.terminate(); return (arbeiter = new Worker(new URL('./arbeiter.js', import.meta.url), { type: 'module' })); };
export function schliesseAugen() { arbeiter?.terminate(); arbeiter = null; } // gibt den Arbeitsspeicher frei, den gleich der Videobau braucht
export async function siehAn(datei, melde = () => {}, abbruch) {
  if (datei.size > 700e6) throw new Error('Das Video ist zu groß (über 700 MB). Kürze es oder nimm eine kleinere Fassung.');
  try { return await lauf(datei, melde, abbruch, false); } catch (e) { if (!/kann-nicht/.test(e.message)) throw e; melde({ text: 'Dieses Format lese ich über den Videoplayer, das dauert etwas länger …' }); try { return await lauf(datei, melde, abbruch, true); } catch (f) { throw /kann-nicht|nicht abspielbar/.test(f.message) ? new Error('Dieses Video kann dein Gerät nicht öffnen. Speichere es als MP4 (H.264) und versuch es noch einmal.') : f; } }
}
function lauf(datei, melde, abbruch, ersatz) {
  return new Promise((ja, nein) => {
    const a = arbeiter || neu(); let warten = null; const ende = f => x => { abbruch?.removeEventListener('abort', stopp); a.onmessage = a.onerror = null; f(x); }, gut = ende(ja), schlecht = ende(nein), stopp = () => { neu().terminate(); arbeiter = null; schlecht(new Error('Abgebrochen.')); }; if (abbruch?.aborted) return stopp(); abbruch?.addEventListener('abort', stopp, { once: true });
    a.onerror = e => schlecht(new Error(e.message || 'Die Bilderkennung ist abgestürzt. Schließe andere Apps und versuch es noch einmal.'));
    a.onmessage = ({ data }) => { if (data.art === 'fertig') { data.bericht.roh = data.roh; gut(data.bericht); } else if (data.art === 'fehler') { if (data.kannNicht) schlecht(new Error('kann-nicht')); else schlecht(new Error(data.text)); } else if (data.art === 'weiter' || data.art === 'bereit') warten?.(); else melde(data.art === 'laden' ? { text: `Ich lade meine Augen (einmalig 140 MB): ${Math.round(data.teil * 100)} %`, teil: 0 } : data.art === 'stand' ? { text: data.text, teil: 0.99 } : data.art === 'fortschritt' ? { text: `Ich schaue das Video an: ${Math.round(data.teil * 100)} %${data.text ? ` · gelesen: „${data.text}“` : ''}`, teil: data.teil, rest: data.teil > 0.04 ? data.seit / data.teil * (1 - data.teil) / 1000 : null } : {}); };
    if (!ersatz) { a.postMessage({ art: 'lies', datei }); return; }
    // Über den Videoplayer der Seite: springt zehnmal pro Sekunde durchs Video
    (async () => { const v = document.createElement('video'), url = URL.createObjectURL(datei), auf = n => new Promise((j, x) => { const u = setTimeout(() => x(new Error('nicht abspielbar')), 15000); v.addEventListener(n, () => { clearTimeout(u); j(); }, { once: true }); v.addEventListener('error', () => { clearTimeout(u); x(new Error('nicht abspielbar')); }, { once: true }); }), geh = (x, mit) => new Promise(j => { warten = j; a.postMessage(x, mit || []); });
      try { v.muted = true; v.playsInline = true; v.preload = 'auto'; const da = auf('loadeddata'); v.src = url; await da; const b = v.videoWidth, h = v.videoHeight, dauer = v.duration; if (!b) throw new Error('nicht abspielbar'); const mb = b > h ? 960 : 540, mh = Math.round(mb * h / b), c = document.createElement('canvas'), k = document.createElement('canvas'), cg = c.getContext('2d', { willReadFrequently: true }), kg = k.getContext('2d', { willReadFrequently: true }); c.width = mb; c.height = mh; k.width = 36; k.height = 64;
        await geh({ art: 'beginne', info: { breit: b, hoch: h, dauer, bps: 30, codec: 'player' } }); for (let t = 0; t < dauer - 0.03 && !abbruch?.aborted; t += 0.1) { const s = auf('seeked'); v.currentTime = t + 0.01; await s; cg.drawImage(v, 0, 0, mb, mh); kg.drawImage(v, 0, 0, 36, 64); const m = { d: cg.getImageData(0, 0, mb, mh).data, b: mb, h: mh }, q = { d: kg.getImageData(0, 0, 36, 64).data, b: 36, h: 64 }; await geh({ art: 'bild', t, klein: q, mittel: m }, [m.d.buffer, q.d.buffer]); } a.postMessage({ art: 'ende', datei }); } catch (e) { schlecht(e); } finally { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); } })();
  });
}

// Liest den Text auf einzelnen Bildern { d, b, h }
export const liesTexte = bilder => new Promise((ja, nein) => { const a = arbeiter || neu(); a.onerror = e => nein(new Error(e.message || 'Bilderkennung abgestürzt')); a.onmessage = ({ data }) => { if (data.art === 'geprueft') ja(data.texte); else if (data.art === 'fehler') nein(new Error(data.text)); }; a.postMessage({ art: 'pruefe', bilder }); });
// Bilder ansehen und als Bedeutungsvektoren zurückgeben
export const schauAn = bilder => new Promise((ja, nein) => { const a = arbeiter || neu(); a.onerror = e => nein(new Error(e.message || 'Bilderkennung abgestürzt')); a.onmessage = ({ data }) => { if (data.art === 'gesehen') ja(data.vektoren); else if (data.art === 'fehler') nein(new Error(data.text)); }; a.postMessage({ art: 'schau', bilder }); });
