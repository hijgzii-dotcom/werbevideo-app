// Der Eingang: Bilddatei hinein, Aufbau und Sinn heraus.
let arbeiter = null, uhr = 0;
export const istBild = d => !!d && (/^image\//.test(d.type) || /\.(?:png|jpe?g|webp|gif|bmp|avif|heic)$/i.test(d.name || ''));
export async function oeffneBild(datei) {
  let bm; try { bm = await createImageBitmap(datei); } catch { throw new Error(/heic|heif/i.test(`${datei.type} ${datei.name}`) ? 'HEIC-Bilder vom iPhone kann dein Browser nicht öffnen. Speichere das Bild als JPG oder mach einen Screenshot davon.' : 'Dieses Bild kann ich nicht öffnen. Nimm PNG oder JPG.'); }
  const kurz = Math.min(bm.width, bm.height), lang = Math.max(bm.width, bm.height); if (kurz < 40) throw new Error('Dieses Bild ist zu klein, darauf kann ich nichts lesen.'); const f = Math.min(1, 1440 / kurz, 12000 / lang), c = document.createElement('canvas'); c.width = Math.round(bm.width * f); c.height = Math.round(bm.height * f); const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bm, 0, 0, c.width, c.height); bm.close(); return c;
}
export const alsAdresse = (c, lang, guete = 0.8) => { const f = Math.min(1, lang / Math.max(c.width, c.height)), k = document.createElement('canvas'); k.width = Math.round(c.width * f); k.height = Math.round(c.height * f); k.getContext('2d').drawImage(c, 0, 0, k.width, k.height); return k.toDataURL('image/jpeg', guete); };
export function liesSchirm(c, melde = () => {}, abbruch) {
  clearTimeout(uhr); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, a = arbeiter ||= new Worker(new URL('./arbeiter.js', import.meta.url), { type: 'module' });
  return new Promise((ja, nein) => { const weg = () => { arbeiter?.terminate(); arbeiter = null; }, aus = () => { a.onmessage = a.onerror = null; abbruch?.removeEventListener('abort', halt); }, halt = () => { aus(); weg(); nein(new Error('Abgebrochen.')); }; if (abbruch?.aborted) return halt(); abbruch?.addEventListener('abort', halt, { once: true });
    a.onerror = e => { aus(); weg(); nein(new Error(e.message || 'Die Erkennung ist abgestürzt. Schließe andere Apps und versuch es noch einmal.')); };
    a.onmessage = ({ data: x }) => { if (x.art === 'fertig') { aus(); uhr = setTimeout(weg, 90e3); ja(x); } else if (x.art === 'fehler') { aus(); weg(); nein(new Error(x.text)); } else melde(x); }; // nach anderthalb Minuten Ruhe wird der Speicher frei
    a.postMessage({ art: 'lies', bild: { d, b: c.width, h: c.height } }, [d.buffer]); });
}
