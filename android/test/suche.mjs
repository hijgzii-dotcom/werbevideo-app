// Prüft auf dem Emulator, ob Themensuche und Produktsuche im Hintergrund zu Ende laufen, und was passiert, wenn das Handy die App beendet.
import fs from 'node:fs';
import { PAKET, adb, warte, sag, bild, verbinde, js, oeffne, pruefe, dienstLaeuft, meldungen, schlafe, wecke, zeigeMeldungen, warteAufRuhe, teste } from './hilfe.mjs';
const klick = q => js(`document.querySelector('${q}').click()`), tab = n => klick(`nav button[data-tab="${n}"]`);
const antworten = () => js(fs.readFileSync(new URL('antworten.js', import.meta.url), 'utf8') + ';1');
teste('suche', async () => {
  await warteAufRuhe();
  adb('shell', 'pm', 'grant', PAKET, 'android.permission.POST_NOTIFICATIONS'); oeffne(); await verbinde(); await warte(4000);
  await js(`(async()=>{const S=await import('./js/speicher.js');const e=S.ladeEinstellungen();e.schluessel.firecrawl='test';e.schluessel.openrouter='test';S.speichereEinstellungen(e);location.reload();return 1})()`); await warte(5000); await verbinde();

  // Das Handy beendet die App mitten in der Suche, während sie im Hintergrund ist.
  await antworten(); await tab('themen'); await klick('#themenStart'); await warte(8000); pruefe('Dienst läuft bei der Suche', dienstLaeuft());
  adb('shell', 'input', 'keyevent', 'KEYCODE_HOME'); await warte(3000);
  adb('shell', 'run-as', PAKET, 'kill', '-9', adb('shell', 'pidof', PAKET).trim()); await warte(15000); await zeigeMeldungen('s0-meldung-unterbrochen');
  pruefe('Benachrichtigung sagt, dass die Arbeit unterbrochen wurde', /Arbeit unterbrochen/.test(meldungen())); pruefe('Nach dem Abbruch läuft kein leerer Dienst weiter', !dienstLaeuft());
  adb('shell', 'am', 'force-stop', PAKET); await warte(2000); oeffne(); await verbinde(); await warte(4000); bild('s1-abgebrochen');
  pruefe('App sagt nach dem Abbruch, was passiert ist', /wurde unterbrochen/.test(await js(`document.querySelector('#themenSchritte').textContent`)));

  // Beide Suchen antippen, App verlassen, Bildschirm aus, Tiefschlaf.
  await antworten(); await klick('#themenStart'); await tab('scout'); await klick('#start'); await warte(1500); bild('s2-beide-laufen');
  adb('shell', 'input', 'keyevent', 'KEYCODE_HOME'); const los = Date.now(); await warte(4000); await zeigeMeldungen('s3-meldung-laeuft'); await schlafe();
  pruefe('Dienst läuft im Hintergrund', dienstLaeuft());
  const stand = () => js(`JSON.stringify({p:document.querySelector('#schritte').lastElementChild.textContent,t:document.querySelector('#themenSchritte').lastElementChild.textContent,netz:test.netz,seiten:test.seiten,sicht:document.visibilityState,laeuft:localStorage['wva.laufend']})`).then(JSON.parse);
  let s;
  for (let i = 0; i < 20; i++) { await warte(40000); s = await stand(); sag(`${Math.round((Date.now() - los) / 1000)} s · ${s.sicht} · Themen: ${s.t} · Produkte: ${s.p}`); if (s.laeuft === '[]') break; } // selten nachsehen, damit das Nachsehen die App nicht wach hält
  sag('Schlafzustand am Ende: ' + adb('shell', 'dumpsys', 'deviceidle', 'get', 'deep').trim());
  pruefe('Themensuche fertig', /^Fertig: \d+ Ideen/.test(s.t)); pruefe('Produktsuche fertig', /^Fertig: \d+ Produkte/.test(s.p));
  const gut = s.netz.filter(x => x === 200).length; pruefe(`Echtes Internet im Tiefschlaf erreichbar: ${gut} von ${s.netz.length} Anfragen, dazu ${s.seiten} echte Webseiten`, s.netz.length > 15 && gut === s.netz.length);
  await warte(2000); pruefe('Dienst ist wieder aus', !dienstLaeuft());
  const m = meldungen(); pruefe('Benachrichtigung nennt beide Ergebnisse', /8 Themen gefunden/.test(m) && /gute Produkte gefunden/.test(m));
  await wecke(); await zeigeMeldungen('s4-meldung-fertig'); adb('shell', 'am', 'start', '-W', '-n', `${PAKET}/.Hauptseite`); await warte(3000); bild('s5-produkte');
  pruefe('Produkte werden angezeigt', await js(`document.querySelectorAll('#ergebnis .produkt').length`) > 0);
  await tab('themen'); await js(`document.querySelector('#themenErgebnis').scrollIntoView()`); await warte(1500); bild('s6-themen'); pruefe('8 Themen werden angezeigt', await js(`document.querySelectorAll('#themenErgebnis .produkt').length`) === 8);
  await js('localStorage.clear()'); await js('location.reload()'); await warte(3000); adb('shell', 'am', 'force-stop', PAKET); // sauberer Anfang für den nächsten Test
});
