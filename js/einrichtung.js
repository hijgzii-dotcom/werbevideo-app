// Einrichtung für neue Nutzer: Land und Sprache wählen, dann die Dienste Schritt für Schritt verbinden.
// OpenRouter geht mit einem Tipp (Anmeldung mit PKCE, ohne Kopieren), bei den anderen führt der Knopf direkt zur Schlüssel-Seite.
import { LAENDER, shopHinweis, landVon, vermutetesLand, videoSprache } from './laender.js';
import { pruefeAlle } from './pruefung.js';
import * as S from './speicher.js';
import { inApp, leseZwischenablage } from './handyapp.js';

const $ = s => document.querySelector(s);
const MERKER = 'wva.openrouterAnmeldung', GUELTIG_MS = 10 * 60000; // so lange gilt der Code von OpenRouter
export const DIENSTE = {
  openrouter: { name: 'OpenRouter', muster: /sk-or-[\w-]{20,}/ },
  firecrawl: { name: 'Firecrawl', muster: /fc-[\w-]{16,}/ },
  apify: { name: 'Apify', muster: /apify_api_[\w-]{20,}/ },
};
const b64url = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const status = (id, text) => { $(`#s-${id}-status`).textContent = text; };
let nachAenderung = () => {};

function merkeSchluessel(id, key) {
  const e = S.ladeEinstellungen(); e.schluessel[id] = key; S.speichereEinstellungen(e); nachAenderung(); zeigeStand();
}

// In der Android-App öffnet sich die Anmeldung im Browser (Google sperrt sie in Apps), zurueck.html springt danach in die App.
// ---------- OpenRouter mit einem Tipp. Der Merker liegt in localStorage, weil die Rückkehr auf dem Handy in einem anderen Tab landen kann.
export async function verbindeOpenRouter(vonBot = false) { // vonBot: danach geht es im Chat weiter, nicht in der Einrichtung
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  localStorage.setItem(MERKER, JSON.stringify({ verifier, zeit: Date.now(), vonBot }));
  location.href = `https://openrouter.ai/auth?${new URLSearchParams({ callback_url: inApp ? new URL('zurueck.html', location.href).href : location.origin + location.pathname, code_challenge: challenge, code_challenge_method: 'S256' })}`;
}

// Kommt der Nutzer von OpenRouter zurück, steht ein Code in der Adresse. Er wird einmal gegen den Schlüssel getauscht.
async function rueckkehr() {
  const code = new URLSearchParams(location.search).get('code'); if (!code) return false;
  let merker = null; try { merker = JSON.parse(localStorage.getItem(MERKER)); } catch { /* kaputt: wie keiner */ }
  localStorage.removeItem(MERKER); history.replaceState(null, '', location.pathname);
  if (!merker?.verifier) return false; // nicht von uns gestartet
  zeigeEinrichtung(); $('#s-openrouter').scrollIntoView();
  if (Date.now() - merker.zeit > GUELTIG_MS) { status('openrouter', 'Das hat zu lange gedauert. Tippe noch einmal auf „Mit OpenRouter verbinden“.'); return true; }
  status('openrouter', 'Wird verbunden …');
  try {
    const r = await fetch('https://openrouter.ai/api/v1/auth/keys', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, code_verifier: merker.verifier, code_challenge_method: 'S256' }), signal: AbortSignal.timeout(20000) });
    const key = r.ok ? (await r.json()).key : null; if (!key) throw new Error(`Fehler ${r.status}`);
    merkeSchluessel('openrouter', key); if (merker.vonBot) { $('nav button[data-tab="bot"]').click(); document.dispatchEvent(new Event('wva-verbunden')); }
  } catch { status('openrouter', 'Das Verbinden hat nicht geklappt. Versuche es noch einmal, oder füge den Schlüssel darunter selbst ein.'); }
  return true;
}

// ---------- Schlüssel einfügen: sofort prüfen und speichern
async function nimmSchluessel(id, text) {
  const { name, muster } = DIENSTE[id], key = muster.exec(text)?.[0];
  if (!key) { status(id, `Das ist kein Schlüssel von ${name}. Kopiere ihn dort noch einmal.`); return; }
  status(id, 'Wird geprüft …');
  const [erg] = await pruefeAlle({ [id]: key });
  if (/stimmt nicht/.test(erg.text)) { status(id, `❌ ${name}: ${erg.text}`); return; }
  $(`#s-${id}-feld`).value = ''; merkeSchluessel(id, key); status(id, `${erg.ok ? '✅' : 'Gespeichert, aber:'} ${erg.text}`);
}

function zeigeStand() {
  const { schluessel } = S.ladeEinstellungen();
  for (const id of Object.keys(DIENSTE)) {
    $(`#s-${id}`).classList.toggle('fertig', !!schluessel[id]); if (schluessel[id]) status(id, '✅ Verbunden');
  }
  const fehlt = ['openrouter', 'firecrawl'].filter(id => !schluessel[id] && !(id === 'openrouter' && (schluessel.groq || S.googleZugang())) && !(id === 'firecrawl' && schluessel.jina)).map(id => DIENSTE[id].name);
  $('#s-fertig').disabled = fehlt.length > 0; $('#s-hinweis').textContent = fehlt.length ? `Es fehlt noch: ${fehlt.join(' und ')}.` : 'Alles bereit.';
}

export function fuelleLaender(feld) { feld.replaceChildren(...Object.entries(LAENDER).map(([code, l]) => new Option(l.name, code))); }

export function zeigeEinrichtung() {
  const e = S.ladeEinstellungen(); $('#s-land').value = landVon(e); $('#s-sprache').value = videoSprache(e); $('#s-landHinweis').textContent = shopHinweis(landVon(e)); zeigeStand();
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('aktiv'));
  document.querySelectorAll('main > section').forEach(s => s.classList.toggle('versteckt', s.id !== 'tab-einrichtung')); scrollTo(0, 0);
}

// geaendert: wird nach jeder gespeicherten Änderung aufgerufen, damit der Rest der App mitzieht.
export async function starteEinrichtung(geaendert) {
  nachAenderung = geaendert; fuelleLaender($('#s-land'));
  const neu = !S.schonBenutzt();
  if (neu) S.speichereEinstellungen({ ...S.ladeEinstellungen(), land: vermutetesLand() });
  for (const [feld, name] of [['#s-land', 'land'], ['#s-sprache', 'videoSprache']]) $(feld).addEventListener('change', ev => { S.speichereEinstellungen({ ...S.ladeEinstellungen(), [name]: ev.target.value }); $('#s-landHinweis').textContent = shopHinweis($('#s-land').value); nachAenderung(); });
  $('#s-openrouter-los').addEventListener('click', () => verbindeOpenRouter().catch(() => status('openrouter', 'Das geht in diesem Browser nicht. Füge den Schlüssel darunter selbst ein.')));
  for (const id of Object.keys(DIENSTE)) {
    $(`#s-${id}-feld`).addEventListener('input', ev => { if (DIENSTE[id].muster.test(ev.target.value)) nimmSchluessel(id, ev.target.value); });
    $(`#s-${id}-einfuegen`).addEventListener('click', async () => {
      try { await nimmSchluessel(id, await leseZwischenablage()); }
      catch { status(id, 'Dein Browser erlaubt das nicht. Halte den Finger auf das Feld und tippe auf „Einfügen“.'); $(`#s-${id}-feld`).focus(); }
    });
  }
  $('#s-fertig').addEventListener('click', () => $('nav button[data-tab="themen"]').click());
  $('#einrichtungAuf').addEventListener('click', zeigeEinrichtung);
  const start = () => { if (location.hash === '#start') { history.replaceState(null, '', location.pathname); zeigeEinrichtung(); } };
  addEventListener('hashchange', start);
  if (!(await rueckkehr())) { if (neu) zeigeEinrichtung(); start(); }
}
