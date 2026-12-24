// Gemeinsame Helfer der Emulator-Tests: Handy steuern (adb) und die echte Oberfläche über die Entwickler-Schnittstelle der WebView bedienen (nur im Test-Bau offen).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
export const AUS = process.env.AUS || 'ergebnis', PAKET = 'app.werbevideo.bot';
const SEITE = 'http://localhost:8000/index.html';
fs.mkdirSync(AUS, { recursive: true });
export const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1e8 }), warte = ms => new Promise(r => setTimeout(r, ms));
export const sag = t => { console.log(t); fs.appendFileSync(`${AUS}/bericht.txt`, t + '\n'); };
export const bild = n => fs.writeFileSync(`${AUS}/${n}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8 }));
let ws, nr = 0; const offen = new Map();
export async function verbinde() {
  for (let i = 0; i < 40; i++) {
    try {
      const pid = adb('shell', 'pidof', PAKET).trim(); adb('forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`);
      const s = (await (await fetch('http://localhost:9222/json')).json()).find(x => x.type === 'page' && x.url.startsWith('http'));
      ws = new WebSocket(s.webSocketDebuggerUrl); await new Promise((ok, nein) => { ws.onopen = ok; ws.onerror = nein; });
      ws.onmessage = m => { const d = JSON.parse(m.data); offen.get(d.id)?.(d); offen.delete(d.id); }; return;
    } catch { await warte(3000); }
  }
  throw new Error('Keine Verbindung zur WebView');
}
export const js = async (ausdruck, frist = 60000) => {
  const id = ++nr, d = await new Promise((ok, nein) => { offen.set(id, ok); setTimeout(() => nein(new Error('Keine Antwort: ' + ausdruck.slice(0, 60))), frist); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: ausdruck, awaitPromise: true, returnByValue: true, userGesture: true } })); });
  if (d.result?.exceptionDetails) throw new Error(JSON.stringify(d.result.exceptionDetails).slice(0, 500)); return d.result.result.value;
};
export const oeffne = () => adb('shell', 'am', 'start', '-W', '-n', `${PAKET}/.Hauptseite`, '--es', 'adresse', SEITE);
let gut = true;
export const pruefe = (name, ok) => { sag(`${ok ? 'OK    ' : 'FEHLER'} ${name}`); gut &&= !!ok; };
export const dienstLaeuft = () => /isForeground=true/.test(adb('shell', 'dumpsys', 'activity', 'services', PAKET));
export const meldungen = () => adb('shell', 'dumpsys', 'notification', '--noredact');
export async function schlafe() {
  adb('shell', 'input', 'keyevent', 'KEYCODE_SLEEP'); adb('shell', 'dumpsys', 'battery', 'unplug'); await warte(3000);
  sag('App im Hintergrund, Bildschirm aus, Tiefschlaf: ' + adb('shell', 'dumpsys', 'deviceidle', 'force-idle').trim());
}
export async function wecke() { adb('shell', 'dumpsys', 'deviceidle', 'unforce'); adb('shell', 'dumpsys', 'battery', 'reset'); adb('shell', 'input', 'keyevent', 'KEYCODE_WAKEUP'); adb('shell', 'wm', 'dismiss-keyguard'); await warte(2000); }
export async function zeigeMeldungen(name) { adb('shell', 'cmd', 'statusbar', 'expand-notifications'); await warte(3000); bild(name); adb('shell', 'cmd', 'statusbar', 'collapse'); await warte(1000); }
// Auf einem frischen Emulator erneuern sich die Google-Play-Dienste gleich nach dem Start und reißen dabei andere Apps mit.
export async function warteAufRuhe() {
  const pid = () => { try { return adb('shell', 'pidof', 'com.google.android.gms.persistent').trim(); } catch { return ''; } };
  let alt = '', ruhig = 0; const los = Date.now();
  while (ruhig < 9 && Date.now() - los < 300000) { await warte(10000); const p = pid(); ruhig = p && p === alt ? ruhig + 1 : 0; alt = p; }
  sag(`Emulator zur Ruhe gekommen nach ${Math.round((Date.now() - los) / 1000)} s`);
}
export async function teste(name, tun) {
  sag(`--- ${name}`); adb('logcat', '-G', '16M');
  try { await tun(); } catch (e) { sag('FEHLER ' + e.stack); gut = false; try { bild(`fehler-${name}`); } catch { /* egal */ } }
  const wichtig = /werbevideo|webview|chromium|AndroidRuntime|ActivityManager|deviceidle|\bam_/i;
  fs.writeFileSync(`${AUS}/log-${name}.txt`, adb('shell', 'dumpsys', 'activity', 'exit-info', PAKET) + '\n' + adb('logcat', '-b', 'main,system,crash,events', '-d').split('\n').filter(z => wichtig.test(z)).slice(-6000).join('\n')); sag(gut ? 'ALLES OK' : 'NICHT BESTANDEN'); process.exit(gut ? 0 : 1);
}
