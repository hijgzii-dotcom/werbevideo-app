// Zerlegt den gesprochenen Text in Sätze und Wörter mit Betonung.
// *Wort* = betont: wird im Bild groß und farbig, dazu gibt es einen Einschlag.
export function zerlege(text) {
  let betont = false, satz = 0; const woerter = [];
  for (let roh of String(text).split(/\s+/).filter(Boolean)) {
    if (/^[„"“(]*\*/.test(roh)) { betont = true; roh = roh.replace('*', ''); }
    const zu = /\*(?=[.!?…,:;"“]*$)/.test(roh), wort = roh.replace(/\*/g, '');
    if (wort && !/[\p{L}\p{N}]/u.test(wort) && woerter.length) woerter.at(-1).wort += ` ${wort}`; // einzelnes „…" gehört zum Wort davor
    else if (wort) woerter.push({ wort, betont, satz });
    if (zu) betont = false;
    if (/[.!?…]["“]?$/.test(wort) && !/^(\d+|\p{L}|ca|usw|bzw|Nr)\.$/iu.test(wort)) satz++;
  }
  return woerter;
}
export const saetzeVon = text => { const s = []; for (const w of zerlege(text)) (s[w.satz] ||= []).push(w.wort); return s.filter(Boolean).map(x => x.join(' ')); };
