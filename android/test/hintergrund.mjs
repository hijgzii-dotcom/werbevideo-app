// Prüft auf dem Emulator, ob der Videobau weiterläuft, wenn die App im Hintergrund ist und der Bildschirm aus ist.
import fs from 'node:fs';
import { AUS, PAKET, adb, warte, sag, bild, verbinde, js, oeffne, pruefe, dienstLaeuft, meldungen, schlafe, wecke, zeigeMeldungen, teste } from './hilfe.mjs';
teste('video', async () => {
  adb('shell', 'pm', 'grant', PAKET, 'android.permission.POST_NOTIFICATIONS'); oeffne();
  await verbinde(); await warte(4000); bild('1-start'); sag(await js('navigator.userAgent'));
  pruefe('Brücke ist da', await js('typeof Handy.start === "function"'));
  const kurz = JSON.parse(fs.readFileSync(new URL('skript.json', import.meta.url))); kurz.szenen = [...kurz.szenen, ...kurz.szenen]; // langes Video, damit der Bau weit über die 60 Sekunden von Chrome hinausgeht
  Object.assign(kurz, { geprueft: true, beschreibung: 'Test', hashtags: ['#test'], quellen: [] });
  await js(`(async()=>{const S=await import('./js/speicher.js');S.speichereEntwurf({thema:{thema:'Testvideo'},skript:${JSON.stringify(kurz)}});location.reload();return 1})()`); await warte(5000); await verbinde();
  await js(`document.querySelector('nav button[data-tab="themen"]').click()`); await js(`document.querySelector('#letztesVideoAuf').click()`); await warte(3000); bild('2-laeuft');
  const stand = () => js(`JSON.stringify({sicht:document.visibilityState,text:document.querySelector('#videoInhalt .schritte')?.lastElementChild?.textContent||'',fertig:!!document.querySelector('#videoInhalt video')})`).then(JSON.parse);
  adb('shell', 'input', 'keyevent', 'KEYCODE_HOME'); const los = Date.now(); await warte(4000);
  await zeigeMeldungen('3-meldung-laeuft');
  pruefe('Dienst läuft im Hintergrund', dienstLaeuft());
  await schlafe();
  let s, zeile = '', wechsel = 0;
  for (let i = 0; i < 30; i++) { await warte(40000); // selten nachsehen, damit das Nachsehen die App nicht wach hält
    s = await stand(); if (s.text !== zeile) { wechsel++; zeile = s.text; } sag(`${Math.round((Date.now() - los) / 1000)} s · ${s.sicht} · ${s.text}`); if (s.fertig || /^Fehler/.test(s.text)) break; }
  const dauer = Math.round((Date.now() - los) / 1000); pruefe(`Video im Hintergrund fertig nach ${dauer} s (Chrome friert nach 60 s ein)`, s.fertig);
  await warte(2000); pruefe('Dienst ist wieder aus', !dienstLaeuft());
  pruefe('Benachrichtigung „fertig" ist da', /Dein Video ist fertig/.test(meldungen()));
  await wecke(); await zeigeMeldungen('4-meldung-fertig');
  adb('shell', 'am', 'start', '-W', '-n', `${PAKET}/.Hauptseite`); await warte(4000); bild('5-fertig');
  if (s.fertig) await js(`[...document.querySelectorAll('#videoInhalt a')].find(a=>a.textContent==='Auf dem Handy speichern').click()`); await warte(8000); sag('Status: ' + await js(`document.querySelector('#videoInhalt .hinweis').textContent`));
  const datei = adb('shell', 'ls', '/sdcard/Movies/Werbevideo/').trim().split('\n')[0]; pruefe(`Video liegt in der Galerie (${datei})`, /\.mp4$/.test(datei)); adb('pull', `/sdcard/Movies/Werbevideo/${datei}`, `${AUS}/video.mp4`);
  await js(`[...document.querySelectorAll('#videoInhalt button')].find(a=>/^Teilen/.test(a.textContent)).click()`); await warte(5000); bild('6-teilen'); pruefe('Teilen öffnet die Auswahl', /Chooser|ResolverActivity/i.test(adb('shell', 'dumpsys', 'activity', 'activities')));
  pruefe('Kein zweites Video durch Teilen', adb('shell', 'ls', '/sdcard/Movies/Werbevideo/').trim().split('\n').length === 1);
  adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); await warte(1500);
  adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', '"werbevideo://zurueck?code=abc123"'); await warte(4000); pruefe('Rückkehr von OpenRouter landet in der App', /Hauptseite/.test(adb('shell', 'dumpsys', 'activity', 'activities').match(/ResumedActivity.*/g)?.join(' ') || ''));
  await js(`document.querySelector('nav button[data-tab="einstellungen"]').click()`); await warte(1500); bild('7-einstellungen');
  await js(`document.querySelector('#akkuAuf').click()`); await warte(3000); bild('8-akku'); pruefe('Akku-Einstellung öffnet sich', /ResumedActivity.*settings/i.test(adb('shell', 'dumpsys', 'activity', 'activities')));
});
