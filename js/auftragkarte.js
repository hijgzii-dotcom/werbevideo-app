// Die Karte „So habe ich es verstanden“: Figuren, Orte, Look und jede Zeile zum Ändern, bevor das Video gebaut wird.
import { inWorten, karte as rechne, kannAusschmuecken, merkeGebaut } from './auftrag.js';
import { merkeAuftrag } from './gedaechtnis.js';
import { STIL_NAMEN, merkeLook } from './stilwahl.js';
import { baueSkript } from './beschreibung.js';
import { titelVon } from './beschreibung.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const knopf = (cls, text, tun) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', tun); return b; }, kurz = s => (STIL_NAMEN[s] || s).replace(/ \(.*/, '');
let vorige = null;
// baue(tun) startet das Video. sofort: Der Nutzer hat „ja, mach“ geschrieben
export function auftragKarte(k, box, baue, sofort) {
  vorige?.remove(); const kasten = vorige = el('div', 'auftrag'); box.append(kasten); let lauf = 0, look = k.v.looks[0].stil;
  const starte = mitKI => { const { spec } = k; merkeAuftrag(spec); merkeGebaut(k); merkeLook?.(look); baue({ tun: 'video', thema: spec.titel || titelVon(spec), art: 'film', wunschStil: look, spec, mitKI, ...(spec.song && { song: spec.song }) }); };
  const neu = async () => { k = await rechne(k.spec); merkeAuftrag(k.spec); if (!k.v.looks.slice(0, 3).some(l => l.stil === look)) look = k.v.looks[0].stil; zeige(); };
  function zeige() {
    lauf++; const { spec, v } = k, w = inWorten(k), zeile = (n, t) => { if (!t) return; const p = el('p', 'angabe'); p.append(el('b', null, `${n}: `), t); kasten.append(p); };
    kasten.replaceChildren(el('h3', null, `So habe ich es verstanden: ${spec.titel}`)); zeile('Wer', w.wer.join(', ') || 'niemand erkannt'); zeile('Wo', w.orte.join(', dann ') || 'kein Ort genannt'); zeile('Zeit', w.zeit.join(', ')); zeile('Stimmung', spec.stimmung); zeile('Länge', `etwa ${w.dauer} Sekunden`); zeile('Text am Ende', spec.endText); zeile('Song', spec.song); zeile('Ohne', (spec.ohne || []).join(', ')); for (const h of v.hinweise) kasten.append(el('p', 'hinweis', h));
    const looks = el('div', 'urteil'); for (const l of v.looks.slice(0, 3)) { const b = knopf('neu', kurz(l.stil), () => { look = l.stil; spec.look = l.stil; merkeAuftrag(spec); for (const x of looks.children) x.setAttribute('aria-pressed', x === b); grund.textContent = l.grund; bilder.replaceChildren(); lauf++; }); b.setAttribute('aria-pressed', l.stil === look); looks.append(b); } const grund = el('p', 'klein-text abstand', v.looks.find(l => l.stil === look)?.grund || ''); kasten.append(el('p', 'angabe fett', 'Look'), looks, grund);
    const liste = el('ol', 'bilderliste'); let nr = -1; for (const z of v.laenge.zeilen) { const li = el('li', z.dazu ? 'dazu' : ''), eigen = !z.dazu && !z.ende; if (eigen) nr++; const i = nr, f = el('textarea'); f.rows = 1; const passt = () => { f.style.height = 'auto'; f.style.height = `${f.scrollHeight + 2}px`; }; f.addEventListener('input', passt); requestAnimationFrame(passt); f.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); f.blur(); } }); f.value = z.text.replace(/\*/g, ''); f.maxLength = 140; f.setAttribute('aria-label', z.dazu ? 'Vom Bot dazugedacht' : 'Zeile ändern');
      if (z.ende) f.readOnly = true; else f.addEventListener('change', () => { const t = f.value.trim(); if (z.dazu) { if (t) { const wo = v.laenge.zeilen.slice(0, v.laenge.zeilen.indexOf(z)).filter(x => !x.dazu && !x.ende).length; spec.zeilen.splice(wo, 0, { text: t }); } } else if (t) spec.zeilen[i] = { text: t }; else if (spec.zeilen.length > 1) spec.zeilen.splice(i, 1); neu(); });
      li.append(z.dazu ? el('span', 'plus', '+') : '', f); if (eigen && spec.zeilen.length > 1) li.append(knopf('klein', '×', () => { spec.zeilen.splice(i, 1); neu(); })); if (li.lastChild.tagName === 'BUTTON') li.lastChild.setAttribute('aria-label', 'Zeile löschen'); liste.append(li); }
    kasten.append(el('p', 'angabe fett', 'Bild für Bild'), liste); const dazu = v.laenge.zeilen.some(z => z.dazu); if (dazu) kasten.append(knopf('klein', 'Bilder mit + weglassen', () => { spec.genau = true; neu(); }));
    const bilder = el('div', 'skizzen'), zeig = knopf('gross zweit', 'Skizzen zeigen', async () => { const meins = ++lauf; zeig.disabled = true; zeig.textContent = 'Der Bot zeichnet …'; bilder.replaceChildren(); try { await (await import('./bildvorschau.js')).skizzen({ ...baueSkript(spec, v), stil: look }, (_, c) => { if (meins === lauf) bilder.append(c); }, () => meins !== lauf); } catch (e) { bilder.append(el('p', 'hinweis', `Das hat nicht geklappt: ${e.message}`)); } zeig.disabled = false; zeig.textContent = 'Skizzen zeigen'; });
    const ki = kannAusschmuecken(); kasten.append(zeig, bilder, ...(ki ? [knopf('gross', 'Die KI schreibt es aus und baut', () => starte(true))] : []), knopf(ki ? 'gross zweit' : 'gross', 'Genau so verfilmen', () => starte(false)), el('p', 'klein-text abstand', 'Ändern geht auch mit Worten, zum Beispiel „lieber bei Nacht“, „mach ihn blond“ oder „am Ende …“.'));
  }
  zeige(); if (sofort) starte(kannAusschmuecken());
}
