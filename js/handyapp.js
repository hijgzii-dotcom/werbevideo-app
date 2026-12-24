// Verbindung zur Android-App (Ordner android/). Im normalen Browser gibt es window.Handy nicht, dann bleibt alles wie bisher.
const H = window.Handy;
export const inApp = !!H;
export const APK = './Werbevideo.apk';
let tiefe = 0, titelJetzt = '', texte = new Set(), reihe = Promise.resolve();

// Führt eine lange Arbeit so aus, dass das Handy sie nicht abbricht. tun bekommt sag(text) für den Fortschritt.
// In der Android-App läuft sie auch im Hintergrund, im Browser bleibt nur der Bildschirm an.
// Gibt tun einen Text zurück, steht er am Ende in der Benachrichtigung.
export async function langeArbeit(titel, tun) {
  let wach = null, ende = ''; if (!H) try { wach = await navigator.wakeLock?.request('screen'); } catch { /* geht auch ohne */ }
  if (H && !tiefe++) { texte = new Set(); H.start(titelJetzt = titel); }
  const sag = text => { if (H) { const p = /(\d+) ?%/.exec(text), s = /(\d+) von (\d+)/.exec(text); H.fortschritt(text, p ? +p[1] : s ? Math.round(100 * s[1] / s[2]) : -1); } };
  try { const r = await tun(sag); if (typeof r === 'string') ende = r; return r; }
  catch (e) { ende = `${titel} hat nicht geklappt: ${e.message}`; throw e; }
  finally { if (ende) texte.add(ende); if (H && !--tiefe) H.ende([...texte].join('\n') || 'Fertig'); try { await wach?.release(); } catch { /* egal */ } }
}

// Suchen laufen nacheinander, weil sie sich die Gratis-Limits teilen. So kann man beide antippen und das Handy weglegen.
// tun gibt das Ergebnis zurück, meldung macht daraus den Text für die Benachrichtigung.
export async function nacheinander(titel, tun, meldung) {
  const vorher = reihe; let frei; reihe = new Promise(ok => { frei = ok; });
  if (H && tiefe) H.start(titelJetzt += ` + ${titel}`); // geht nur direkt nach dem Antippen, im Hintergrund darf kein Dienst starten
  try { let erg; await langeArbeit(titel, async sag => { await vorher; erg = await tun(sag); return meldung(erg); }); return erg; }
  finally { frei(); }
}

export const akkuEinstellung = () => H.akku();

// ---------- Video in die Galerie und an andere Apps
const gespeichert = new WeakMap(); // damit Speichern und Teilen dasselbe Video nicht zweimal ablegen
const alsB64 = blob => new Promise((ok, nein) => { const l = new FileReader(); l.onload = () => ok(l.result.slice(l.result.indexOf(',') + 1)); l.onerror = () => nein(l.error); l.readAsDataURL(blob); });
export async function inGalerie(datei) {
  const alt = gespeichert.get(datei); if (alt && H.gibtEs(alt)) return alt;
  const n = 3 * 2 ** 18; let gut = H.videoAnfang(datei.name);
  for (let i = 0; gut && i < datei.size; i += n) gut = H.videoStueck(await alsB64(datei.slice(i, i + n)));
  const uri = gut && H.videoEnde(); if (!uri) throw new Error('Das Video ließ sich nicht speichern. Ist noch Platz auf dem Handy?');
  gespeichert.set(datei, uri); return uri;
}
export const teile = async datei => H.teile(await inGalerie(datei));
export const leseZwischenablage = async () => (H ? H.zwischenablage() : navigator.clipboard.readText());
