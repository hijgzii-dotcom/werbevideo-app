// Das Feld, in dem man die Musik selbst aussucht. Es steht unter dem fertigen Video und in den Einstellungen.
import { MUSIK, STIMMUNGEN, hauptStimmung } from './musikliste.js';
import { stueckAdresse, songInfo, merkeSong, songDatei } from './musik.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const knopf = (cls, text, tun) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', tun); return b; };
let probe = null, probeKnopf = null;
export function stoppeProbe() { probe?.pause(); probe = null; if (probeKnopf) { probeKnopf.textContent = '▶'; probeKnopf.setAttribute('aria-label', probeKnopf.dataset.an); } probeKnopf = null; }
function hoeren(id, b) {
  const lief = probeKnopf === b; stoppeProbe(); if (lief) return;
  probe = new Audio(stueckAdresse(id)); probe.volume = 0.8; probeKnopf = b; b.textContent = '■'; b.setAttribute('aria-label', `${MUSIK[id].titel} anhalten`); probe.addEventListener('ended', stoppeProbe); probe.play().catch(() => stoppeProbe());
}

// wert = 'auto', 'aus', 'art:hart', ein Stück oder 'song'. Gibt { feld, wert(), sichere() } zurück; sichere() prüft und merkt sich den eigenen Song.
export function musikFeld(wert = 'auto', beiWahl = () => {}) {
  const feld = el('div'), wahl = el('select'), l = el('label', null, 'Musik'), unten = el('div'); let jetzt = wert, stueck = MUSIK[wert] ? wert : '';
  wahl.append(new Option('Der Bot wählt passend zum Video (empfohlen)', 'auto'), new Option('Ein Stück selbst aussuchen', 'stueck'), new Option('Song aus TikTok, z. B. ein aktueller Hit', 'song'), new Option('Keine Musik', 'aus'));
  const gruppe = el('optgroup'); gruppe.label = 'Der Bot wählt, aber nur aus:'; for (const [s, name] of Object.entries(STIMMUNGEN)) if (s !== 'fest') gruppe.append(new Option(name, `art:${s}`)); wahl.append(gruppe);
  l.append(wahl); feld.append(l, unten);

  // Song des Nutzers: Name reicht. Mit der Datei passen auch die Schnitte genau zum Takt.
  const info = songInfo(), name = el('input'), ln = el('label', null, 'Name des Songs'), datei = el('input'), ld = el('label', 'datei', 'Datei des Songs (freiwillig, MP3)'), art = el('select'), la = el('label', null, 'Was soll der Bot mit der Datei machen?'), erkl = el('p', 'klein-text abstand');
  name.type = 'text'; name.maxLength = 80; name.placeholder = 'z. B. SON6FORMYD34TH'; name.value = info?.name || ''; ln.append(name); datei.type = 'file'; datei.accept = 'audio/*,.mp3,.wav,.m4a,.ogg'; ld.append(datei);
  art.append(new Option('Nur den Takt nehmen, Song kommt in TikTok dazu (sicher)', 'takt'), new Option('Song fest ins Video einbauen (nur mit Erlaubnis)', 'song')); art.value = info?.einbauen ? 'song' : 'takt'; la.append(art);
  const hatDatei = () => !!datei.files[0] || (info?.datei !== false && !!info && name.value.trim() === info.name);
  const erklaere = () => { la.classList.toggle('versteckt', !hatDatei()); erkl.textContent = hatDatei() && art.value === 'song' ? 'Nur für Songs, die du benutzen darfst. Erkennt TikTok einen geschützten Song in der Datei, kann es das Video stummschalten.' : `Der Bot darf bekannte Songs nicht selbst ins Video einbauen. Er baut das Video ohne Musik, und du fügst den Song beim Posten in TikTok hinzu.${hatDatei() ? '' : ' Lädst du die Datei hoch, passen die Schnitte genau zum Takt.'} In Videos, die für ein Produkt werben, sind solche Songs verboten.`; };
  datei.addEventListener('change', () => { if (datei.files[0] && !name.value.trim()) name.value = datei.files[0].name.replace(/\.[^.]+$/, '').slice(0, 80); erklaere(); }); art.addEventListener('change', erklaere); name.addEventListener('input', erklaere);

  function liste() {
    const filter = el('select'), lf = el('label', null, 'Stimmung'), ul = el('div', 'musikliste'); for (const [s, n] of Object.entries(STIMMUNGEN)) filter.append(new Option(n, s)); filter.value = stueck ? hauptStimmung(stueck) : 'witzig'; lf.append(filter); ul.setAttribute('role', 'radiogroup'); ul.setAttribute('aria-label', 'Musikstücke');
    const male = () => {
      stoppeProbe(); ul.replaceChildren(...Object.entries(MUSIK).filter(([, m]) => m.s[filter.value] >= 0.5).sort((a, b) => b[1].s[filter.value] + b[1].ruhm * 0.2 - a[1].s[filter.value] - a[1].ruhm * 0.2).map(([id, m]) => {
        const z = el('div', 'stueck'), hoer = knopf('klein', '▶', () => hoeren(id, hoer)), text = knopf('stueckname', '', () => { stueck = jetzt = id; for (const x of ul.querySelectorAll('.stueckname')) x.setAttribute('aria-checked', String(x === text)); beiWahl(id); });
        hoer.dataset.an = `${m.titel} anhören`; hoer.setAttribute('aria-label', hoer.dataset.an); text.setAttribute('role', 'radio'); text.setAttribute('aria-checked', String(stueck === id));
        text.append(el('b', null, m.titel), el('span', null, `${m.komponist || m.von || 'eigener Beat vom Bot'}${m.ruhm === 3 ? ' · sehr bekannt' : ''}`)); z.append(hoer, text); return z;
      }));
    };
    filter.addEventListener('change', male); male(); unten.replaceChildren(lf, ul);
  }
  const zeige = () => { stoppeProbe(); if (wahl.value === 'stueck') { jetzt = stueck; liste(); } else { jetzt = wahl.value; unten.replaceChildren(...(jetzt === 'song' ? [ln, ld, la, erkl] : [])); erklaere(); } };
  wahl.value = MUSIK[wert] ? 'stueck' : wert; if (!wahl.value) wahl.value = jetzt = 'auto'; zeige(); wahl.addEventListener('change', () => { zeige(); beiWahl(jetzt); });
  return { feld, wert: () => jetzt, async sichere() {
    stoppeProbe(); if (wahl.value === 'stueck' && !stueck) throw new Error('Tippe zuerst ein Stück an.'); if (jetzt !== 'song') return jetzt;
    const f = datei.files[0]; if (!name.value.trim()) throw new Error('Schreib zuerst den Namen des Songs hinein.'); if (f?.size > 3e7) throw new Error('Die Datei ist zu groß (höchstens 30 MB).');
    const alt = !f && hatDatei() ? await songDatei() : null;
    try { await merkeSong(name.value, f || alt, art.value === 'song'); } catch { throw new Error('Auf dem Gerät ist nicht genug Platz für den Song.'); } return jetzt;
  } };
}
