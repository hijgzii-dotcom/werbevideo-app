// Findet in langen Quellen die Stellen, die ein Erklärvideo braucht: zum Thema, mit Grund, mit Versuch.
// Literaturlisten und Fußnoten fliegen raus. Ohne das bekam die KI bei Wikipedia fast nur Buchtitel zu lesen.

const ENDE = /^[#=]{0,6}\s*\**(references|notes|footnotes|see also|further reading|external links|bibliography|sources|works cited|related (articles|posts)|comments|einzelnachweise|literatur|weblinks|siehe auch|anmerkungen|quellen|fußnoten|kommentare|ähnliche (artikel|beiträge))\**:?\s*=*(\[.*)?$/i;
const MUELL = /↑|\bdoi\b|\bISBN\b|\bPMID\b|\bS2CID\b|Retrieved \w+ \d|Archived from|abgerufen am|\bet al\.,? \(|^\[edit\]$|\[Bearbeiten|^\d+\.\s?["“„A-Z][^.]{0,60}\(\d{4}|all rights reserved|alle rechte vorbehalten|add to cart|in den warenkorb/i;
const STOPP = new Set('warum wieso weshalb wie was wer wann wo kann können haben hat hast sind ist wird werden man einem einen einer eine ein der die das den dem des und oder nicht auch beim beim vom zum zur für mit von aus auf ihre ihr sein seine sich uns wir ich du dir dich dein deine immer mehr sehr noch schon why how what when where who which does do did are is was were the a an of to in on at for from with your you our we it its they them their that this these those and or not get gets got have has had can could will would when things thing make makes really always never like just then also here there now into about than too very use some any still even'.split(' '));
export const suchworte = text => String(text || '').split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 2 && !STOPP.has(w.toLowerCase())).slice(0, 5).join(' ');
export const stamm = w => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '').replace(/(ing|ed|es|s|en|er|e|n)$/, '').slice(0, 7);
export const stichworte = text => [...new Set(String(text || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 2 && !STOPP.has(w)).map(stamm).filter(w => w.length > 2))];

const SIGNAL = {
  grund: { en: /\b(because|caus(e|es|ed|ing)|due to|reason|explain(s|ed)?|leads? to|results? in|so that|therefore|happens when|theory|thought to|believed to)\b/gi, de: /\b(weil|denn|deshalb|dadurch|grund|ursache|führt zu|liegt (daran|an)|sorgt dafür|erklär\w*|damit|entsteht|vermut\w*)/gi },
  versuch: { en: /\b(study|studies|researchers?|scientists?|experiment\w*|participants|found that|asked|tested|survey|percent)\b|\d ?%/gi, de: /\b(studie\w*|forsch\w*|wissenschaftler\w*|experiment\w*|versuch\w*|teilnehmer\w*|befragt\w*|prozent)|\d ?%/gi },
  haken: { en: /\b(however|but|downside|cons?|drawback|only|not|doesn.t|can.t|won.t|needs?|must|small|weak|noisy|loud|careful|avoid)\b/gi, de: /\b(aber|jedoch|nachteil\w*|leider|nur|nicht|kein\w*|muss|braucht|klein|schwach|laut|achten|vorsicht)/gi },
  handgriff: { en: /\b(press|push|pull|slide|charge\w*|battery|usb|cable|attach\w*|clean\w*|wash\w*|hold|fits?|works?|inch\w*|easy|material)\b/gi, de: /\b(drück\w*|schieb\w*|zieh\w*|lad\w*|akku|usb|kabel|befestig\w*|reinig\w*|wasch\w*|halt\w*|passt|funktion\w*|cm|einfach|material)/gi },
};

const ENDET = /(?<=[.!?]["”“)]?)\s+(?=["“„(]?[\p{Lu}\d])/u;
// Zerlegt eine Quelle in Stücke aus ganzen Sätzen.
export function stuecke(text, laenge = 380) {
  const zeilen = String(text || '').split('\n'), ab = zeilen.findIndex((z, i) => i > zeilen.length * 0.25 && ENDE.test(z.trim())), liste = [];
  for (const roh of ab > 0 ? zeilen.slice(0, ab) : zeilen) {
    if (MUELL.test(roh)) continue;
    const z = roh.replace(/\[+[\w\s]{1,14}\]+\(?/g, '').replace(/^[#>*\s\-–•|]+/, '').replace(/[*_]{1,3}/g, '').replace(/\s+/g, ' ').trim();
    if (z.length < 40) continue;
    let lauf = '';
    for (const satz of z.split(ENDET)) { if (lauf && lauf.length + satz.length > laenge) { liste.push(lauf); lauf = ''; } lauf += `${lauf ? ' ' : ''}${satz.slice(0, 600)}`; }
    if (lauf.length >= 40) liste.push(lauf);
  }
  return liste;
}

const zaehl = (muster, t) => Math.min(3, (t.match(muster) || []).length);
// quellen: [{ titel, inhalt }], gibt höchstens „max" Zeichen zurück: die besten Stücke aus allen Quellen, je Quelle in der richtigen Reihenfolge.
export function besteStellen(quellen, frage, max, sprache = 'en', arten = ['grund', 'versuch']) {
  const worte = stichworte(frage), alle = quellen.flatMap((q, qi) => stuecke(q.inhalt).map((t, i) => ({ qi, i, t, stamm: new Set(stichworte(t)) })));
  const wert = Object.fromEntries(worte.map(w => [w, Math.log(1 + alle.length / (1 + alle.filter(s => s.stamm.has(w)).length))])); // seltene Wörter zählen mehr
  for (const s of alle) {
    const passt = worte.reduce((n, w) => n + (s.stamm.has(w) ? wert[w] : 0), 0);
    s.punkte = passt * 1.5 + arten.reduce((n, a) => n + zaehl(SIGNAL[a][sprache], s.t) * 0.7, 0) + (s.i === 0 ? 1.5 : 0) - (s.t.length < 80 ? 1 : 0);
  }
  const nehmen = new Set(); let laenge = 0; const dazu = s => { if (nehmen.has(s) || laenge + s.t.length > max) return; nehmen.add(s); laenge += s.t.length + 1; };
  quellen.forEach((_, qi) => { const erstes = alle.filter(s => s.qi === qi).sort((a, b) => b.punkte - a.punkte)[0]; if (erstes) dazu(erstes); }); // jede Quelle kommt zu Wort
  for (const s of [...alle].sort((a, b) => b.punkte - a.punkte)) dazu(s);
  return quellen.map((q, qi) => { const s = [...nehmen].filter(x => x.qi === qi).sort((a, b) => a.i - b.i); return s.length ? `[${qi}] ${q.titel}\n${s.map(x => x.t).join('\n')}` : ''; }).filter(Boolean).join('\n\n');
}

// Steht dieser Beleg wirklich in den Quellen? Verglichen werden die Wörter mit jeweils zwei benachbarten Stücken, kleine Abweichungen sind erlaubt.
export function belegt(beleg, quellen) {
  const w = stichworte(beleg); if (w.length < 3) return false;
  return quellen.some(q => { const s = stuecke(q.inhalt).map(t => new Set(stichworte(t))); return s.some((x, i) => w.filter(k => x.has(k) || s[i + 1]?.has(k)).length >= Math.ceil(w.length * 0.75)); });
}
