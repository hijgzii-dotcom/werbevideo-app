// Prüft auf dem Emulator, ob der Videobau weiterläuft, wenn die App im Hintergrund ist und der Bildschirm aus ist.
// Bedient die echte Oberfläche über die Entwickler-Schnittstelle der WebView (nur im Test-Bau offen).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const AUS = process.env.AUS || 'ergebnis', SEITE = 'http://localhost:8000/index.html', PAKET = 'app.werbevideo.bot';
fs.mkdirSync(AUS, { recursive: true });
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1e8 }), warte = ms => new Promise(r => setTimeout(r, ms));
const sag = t => { console.log(t); fs.appendFileSync(`${AUS}/bericht.txt`, t + '\n'); };
const bild = n => fs.writeFileSync(`${AUS}/${n}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8 }));
let ws, nr = 0; const offen = new Map();
async function verbinde() {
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
const js = async (ausdruck, frist = 60000) => {
  const id = ++nr, d = await new Promise((ok, nein) => { offen.set(id, ok); setTimeout(() => nein(new Error('Keine Antwort: ' + ausdruck.slice(0, 60))), frist); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: ausdruck, awaitPromise: true, returnByValue: true, userGesture: true } })); });
  if (d.result?.exceptionDetails) throw new Error(JSON.stringify(d.result.exceptionDetails).slice(0, 500)); return d.result.result.value;
};
let gut = true; const pruefe = (name, ok) => { sag(`${ok ? 'OK    ' : 'FEHLER'} ${name}`); gut &&= !!ok; };
try {
  adb('shell', 'pm', 'grant', PAKET, 'android.permission.POST_NOTIFICATIONS'); adb('shell', 'am', 'start', '-W', '-n', `${PAKET}/.Hauptseite`, '--es', 'adresse', SEITE);
  await verbinde(); await warte(4000); bild('1-start'); sag(await js('navigator.userAgent'));
  pruefe('Brücke ist da', await js('typeof Handy.start === "function"'));
  const kurz = JSON.parse(fs.readFileSync(new URL('skript.json', import.meta.url))); kurz.szenen = [...kurz.szenen, ...kurz.szenen]; // langes Video, damit der Bau weit über die 60 Sekunden von Chrome hinausgeht
  Object.assign(kurz, { geprueft: true, beschreibung: 'Test', hashtags: ['#test'], quellen: [] });
  await js(`(async()=>{const S=await import('./js/speicher.js');S.speichereEntwurf({thema:{thema:'Testvideo'},skript:${JSON.stringify(kurz)}});location.reload();return 1})()`); await warte(5000); await verbinde();
  await js(`document.querySelector('nav button[data-tab="themen"]').click()`); await js(`document.querySelector('#letztesVideoAuf').click()`); await warte(3000); bild('2-laeuft');
  const stand = () => js(`JSON.stringify({sicht:document.visibilityState,text:document.querySelector('#videoInhalt .schritte')?.lastElementChild?.textContent||'',fertig:!!document.querySelector('#videoInhalt video')})`).then(JSON.parse);
  adb('shell', 'input', 'keyevent', 'KEYCODE_HOME'); const los = Date.now(); await warte(4000);
  adb('shell', 'cmd', 'statusbar', 'expand-notifications'); await warte(3000); bild('3-meldung-laeuft'); adb('shell', 'cmd', 'statusbar', 'collapse'); await warte(1000);
  pruefe('Dienst läuft im Hintergrund', /isForeground=true/.test(adb('shell', 'dumpsys', 'activity', 'services', PAKET)));
  adb('shell', 'input', 'keyevent', 'KEYCODE_SLEEP'); adb('shell', 'dumpsys', 'battery', 'unplug'); await warte(3000); sag('App im Hintergrund, Bildschirm aus, Tiefschlaf: ' + adb('shell', 'dumpsys', 'deviceidle', 'force-idle').trim());
  let s, zeile = '', wechsel = 0;
  for (let i = 0; i < 30; i++) { await warte(40000); // selten nachsehen, damit das Nachsehen die App nicht wach hält
    s = await stand(); if (s.text !== zeile) { wechsel++; zeile = s.text; } sag(`${Math.round((Date.now() - los) / 1000)} s · ${s.sicht} · ${s.text}`); if (s.fertig || /^Fehler/.test(s.text)) break; }
  const dauer = Math.round((Date.now() - los) / 1000); pruefe(`Video im Hintergrund fertig nach ${dauer} s (Chrome friert nach 60 s ein)`, s.fertig);
  await warte(2000); pruefe('Dienst ist wieder aus', !/isForeground=true/.test(adb('shell', 'dumpsys', 'activity', 'services', PAKET)));
  pruefe('Benachrichtigung „fertig" ist da', /Dein Video ist fertig/.test(adb('shell', 'dumpsys', 'notification', '--noredact')));
  adb('shell', 'dumpsys', 'deviceidle', 'unforce'); adb('shell', 'dumpsys', 'battery', 'reset'); adb('shell', 'input', 'keyevent', 'KEYCODE_WAKEUP'); adb('shell', 'wm', 'dismiss-keyguard'); await warte(2000); adb('shell', 'cmd', 'statusbar', 'expand-notifications'); await warte(3000); bild('4-meldung-fertig'); adb('shell', 'cmd', 'statusbar', 'collapse');
  adb('shell', 'am', 'start', '-W', '-n', `${PAKET}/.Hauptseite`); await warte(4000); bild('5-fertig');
  if (s.fertig) await js(`[...document.querySelectorAll('#videoInhalt a')].find(a=>a.textContent==='Auf dem Handy speichern').click()`); await warte(8000); sag('Status: ' + await js(`document.querySelector('#videoInhalt .hinweis').textContent`));
  const datei = adb('shell', 'ls', '/sdcard/Movies/Werbevideo/').trim().split('\n')[0]; pruefe(`Video liegt in der Galerie (${datei})`, /\.mp4$/.test(datei)); adb('pull', `/sdcard/Movies/Werbevideo/${datei}`, `${AUS}/video.mp4`);
  await js(`[...document.querySelectorAll('#videoInhalt button')].find(a=>/^Teilen/.test(a.textContent)).click()`); await warte(5000); bild('6-teilen'); pruefe('Teilen öffnet die Auswahl', /Chooser|ResolverActivity/i.test(adb('shell', 'dumpsys', 'activity', 'activities')));
  pruefe('Kein zweites Video durch Teilen', adb('shell', 'ls', '/sdcard/Movies/Werbevideo/').trim().split('\n').length === 1);
  adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); await warte(1500);
  adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', '"werbevideo://zurueck?code=abc123"'); await warte(4000); pruefe('Rückkehr von OpenRouter landet in der App', /Hauptseite/.test(adb('shell', 'dumpsys', 'activity', 'activities').match(/ResumedActivity.*/g)?.join(' ') || ''));
  await js(`document.querySelector('nav button[data-tab="einstellungen"]').click()`); await warte(1500); bild('7-einstellungen');
  await js(`document.querySelector('#akkuAuf').click()`); await warte(3000); bild('8-akku'); pruefe('Akku-Einstellung öffnet sich', /ResumedActivity.*settings/i.test(adb('shell', 'dumpsys', 'activity', 'activities')));
} catch (e) { sag('FEHLER ' + e.stack); gut = false; try { bild('fehler'); } catch { /* egal */ } }
fs.writeFileSync(`${AUS}/log.txt`, adb('logcat', '-d', '-t', '3000'));
sag(gut ? 'ALLES OK' : 'NICHT BESTANDEN'); process.exit(gut ? 0 : 1);
