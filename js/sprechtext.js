// Zerlegt den gesprochenen Text in Sätze und Wörter mit Betonung.
// *Wort* = betont: wird im Bild groß und farbig, dazu gibt es einen Einschlag.
export function zerlege(text) {
  let betont = false, satz = 0; const woerter = [];
  for (let roh of String(text).split(/\s+/).filter(Boolean)) {
    if (/^[„"“(]*\*/.test(roh)) { betont = true; roh = roh.replace('*', ''); }
    const zu = /\*(?=[.!?…,:;"“”]*$)/.test(roh), wort = roh.replace(/\*/g, '');
    if (wort && !/[\p{L}\p{N}]/u.test(wort) && woerter.length) woerter.at(-1).wort += ` ${wort}`; // einzelnes „…" gehört zum Wort davor
    else if (wort) woerter.push({ wort, betont, satz });
    if (zu) betont = false;
    if (/[.!?…]["“”]?$/.test(wort) && !/^(\d+|\p{L}|ca|usw|bzw|Nr|Dr|Mr|Mrs|vs|e\.g|i\.e)\.$/iu.test(wort)) satz++;
  }
  return woerter;
}
// Wie lange dauert ein Wort ungefähr? Zahlen spricht man länger, als sie aussehen.
export const gewicht = w => { const z = (w.match(/\d/g) || []).length; return w.length - z + z * 3 + 1.5 + (/[,;:]$/.test(w) ? 2 : 0); };
export const saetzeVon = text => { const s = []; for (const w of zerlege(text)) (s[w.satz] ||= []).push(w.wort); return s.filter(Boolean).map(x => x.join(' ')); };
