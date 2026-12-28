// Der Bot schaut sich das fertige Video selbst an: Lässt es sich abspielen, ist es lang genug, ist irgendwo das Bild leer oder bleibt es stehen?
const warte = (ziel, name, ms) => new Promise((ja, nein) => { const uhr = setTimeout(() => nein(new Error('dauert zu lange')), ms), ok = () => { clearTimeout(uhr); ja(); }; ziel.addEventListener(name, ok, { once: true }); ziel.addEventListener('error', () => { clearTimeout(uhr); nein(new Error('nicht abspielbar')); }, { once: true }); });

// hell = Helligkeiten eines kleinen Bildes. Leer heißt: fast überall dieselbe Farbe.
export const istLeer = hell => { const m = hell.reduce((a, b) => a + b, 0) / hell.length; return hell.reduce((n, x) => n + (Math.abs(x - m) > 12), 0) < hell.length * 0.004; };
const unterschied = (a, b) => a.reduce((n, x, i) => n + (Math.abs(x - b[i]) > 10), 0) / a.length;

// Gibt { geprueft, sekunden, fehler: [...] } zurück. Kann das Gerät nicht nachsehen (App im Hintergrund), ist geprueft false, das ist kein Fehler.
export async function pruefeVideo(blob, sekunden = 0, mindestens = 12) {
  const fehler = [], v = document.createElement('video'), url = URL.createObjectURL(blob); v.muted = true; v.playsInline = true; v.preload = 'auto';
  try {
    const da = warte(v, 'loadeddata', 15000); v.src = url; await da; const dauer = v.duration;
    if (sekunden && Math.abs(dauer - sekunden) > 1.5) fehler.push(`Das Video ist ${Math.round(dauer)} statt ${Math.round(sekunden)} Sekunden lang`);
    if (dauer < mindestens) fehler.push(`Das Video ist mit ${Math.round(dauer)} Sekunden zu kurz`); if (dauer > 90) fehler.push(`Das Video ist mit ${Math.round(dauer)} Sekunden zu lang`);
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), bilder = []; c.width = 90; c.height = 160;
    for (let i = 0; i < 9; i++) { // neun Stichproben, auch ganz am Ende
      const da = warte(v, 'seeked', 8000); v.currentTime = Math.min(dauer - 0.15, dauer * (i + 0.5) / 9 + (i === 8 ? dauer / 20 : 0)); await da;
      g.drawImage(v, 0, 0, 90, 160); const d = g.getImageData(0, 0, 90, 160).data, hell = []; for (let k = 0; k < d.length; k += 4) hell.push(d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11); bilder.push({ t: v.currentTime, hell });
    }
    const leer = bilder.filter(b => istLeer(b.hell)); if (leer.length > 1) fehler.push(`Das Bild ist an ${leer.length} Stellen leer (zum Beispiel bei Sekunde ${Math.round(leer[0].t)})`);
    if (bilder.filter((b, i) => i && unterschied(b.hell, bilder[i - 1].hell) < 0.003).length > 2) fehler.push('Das Bild bleibt lange stehen');
    return { geprueft: true, sekunden: dauer, fehler };
  } catch (e) { return e.message === 'nicht abspielbar' ? { geprueft: true, sekunden: 0, fehler: ['Das Video lässt sich nicht abspielen'] } : { geprueft: false, sekunden: 0, fehler: [] }; } finally { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); }
}
