// Macht das Auge der lokalen KI auf dem Prozessor um gut ein Drittel schneller. 27 große Tabellen liegen in halber Genauigkeit (F16) in der Datei, weil ihre Breite 4304 nicht durch 32 teilbar ist.
// Genau das rechnet WebAssembly sehr langsam. Mit 16 Nullen aufgefüllt auf 4320 passen sie in das schnelle 8-Bit-Format (Q8_0). Die Nullen ändern am Ergebnis nichts.
const ALT = 4304, NEU = 4320, LAENGE = { 0: 1, 1: 1, 2: 2, 3: 2, 4: 4, 5: 4, 6: 4, 7: 1, 10: 8, 11: 8, 12: 8 };
const groesse = (dim, t) => { const n = dim.reduce((a, b) => a * b, 1); return { 0: n * 4, 1: n * 2, 2: n / 32 * 18, 8: n / 32 * 34 }[t]; };
let tafel = null; const halb = () => { if (tafel) return tafel; tafel = new Float32Array(65536); for (let h = 0; h < 65536; h++) { const e = h >> 10 & 31, m = h & 1023; tafel[h] = (h >> 15 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24); } return tafel; };
// positive Zahl in halbe Genauigkeit
const zuHalb = x => { if (!(x > 0)) return 0; let e = Math.floor(Math.log2(x)); if (x < 2 ** -14) return Math.round(x * 2 ** 24); let m = Math.round((x / 2 ** e - 1) * 1024); if (m === 1024) { m = 0; e++; } if (m < 0) { e--; m = Math.round((x / 2 ** e - 1) * 1024); } return e > 15 ? 0x7bff : (e + 15) << 10 | m; };
function zuAcht(f16, reihen) {
  const T = halb(), bloecke = NEU / 32, aus = new Uint8Array(reihen * bloecke * 34), x = new Float32Array(32); let o = 0;
  for (let r = 0; r < reihen; r++) for (let b = 0; b < bloecke; b++) {
    let max = 0; for (let i = 0; i < 32; i++) { const s = b * 32 + i, v = s < ALT ? T[f16[r * ALT + s]] : 0; x[i] = v; const a = v < 0 ? -v : v; if (a > max) max = a; }
    const d = max / 127, k = d ? 1 / d : 0, h = zuHalb(d); aus[o] = h & 255; aus[o + 1] = h >> 8; for (let i = 0; i < 32; i++) aus[o + 2 + i] = Math.round(x[i] * k); o += 34;
  }
  return aus;
}
// Nimmt die geladene Datei, gibt die umgebaute zurück. null: Es gibt nichts umzubauen.
export async function baueAuge(datei) {
  const kopf = new Uint8Array(await datei.slice(0, 8e6).arrayBuffer()), v = new DataView(kopf.buffer); let p = 4, al = 32;
  const u32 = () => { p += 4; return v.getUint32(p - 4, true); }, u64 = () => { p += 8; return Number(v.getBigUint64(p - 8, true)); }, wort = () => { const n = u64(); p += n; return new TextDecoder().decode(kopf.subarray(p - n, p)); };
  const ueber = t => { if (t === 8) wort(); else if (t === 9) { const a = u32(), n = u64(); if (LAENGE[a]) p += LAENGE[a] * n; else for (let i = 0; i < n; i++) ueber(a); } else p += LAENGE[t]; };
  if (v.getUint32(0, true) !== 0x46554747) throw new Error('Das ist keine Modelldatei.'); u32(); const nt = u64(), nk = u64();
  for (let i = 0; i < nk; i++) { const k = wort(), t = u32(), a = p; ueber(t); if (k === 'general.alignment') al = v.getUint32(a, true); if (k === 'clip.vision.feed_forward_length' && v.getUint32(a, true) === ALT) v.setUint32(a, NEU, true); }
  const kvEnde = p, L = []; for (let i = 0; i < nt; i++) { const name = wort(), d = u32(), dim = Array.from({ length: d }, u64), t = u32(), o = u64(); L.push({ name, dim, t, o }); }
  const anfang = Math.ceil(p / al) * al, stuecke = [], liste = [], voll = n => new Uint8Array((al - n % al) % al); let off = 0, getan = 0;
  for (const e of L) {
    let { dim, t } = e; const n = groesse(dim, t), roh = datei.slice(anfang + e.o, anfang + e.o + n), teile = [roh]; let lang = n;
    if (/^v\.blk/.test(e.name) && dim.includes(ALT)) {
      if (/ffn_down\.weight/.test(e.name) && t === 1) { const q = zuAcht(new Uint16Array(await roh.arrayBuffer()), dim[1]); teile[0] = q; lang = q.length; dim = [NEU, dim[1]]; t = 8; getan++; await new Promise(r => setTimeout(r)); }
      else if (/ffn_up\.weight/.test(e.name)) { const z = groesse([dim[0], NEU - ALT], t); teile.push(new Uint8Array(z)); lang += z; dim = [dim[0], NEU]; }
      else if (/ffn_up\.bias/.test(e.name)) { const z = groesse([NEU - ALT], t); teile.push(new Uint8Array(z)); lang += z; dim = [NEU]; }
      else throw new Error(`Unerwartete Tabelle ${e.name}`);
    }
    liste.push({ name: e.name, dim, t, o: off }); const f = voll(lang); if (f.length) teile.push(f); off += lang + f.length; stuecke.push(...teile);
  }
  if (!getan) return null;
  const neu = new Uint8Array(p - kvEnde), w = new DataView(neu.buffer); let z = 0; const s64 = n => { w.setBigUint64(z, BigInt(n), true); z += 8; }, s32 = n => { w.setUint32(z, n, true); z += 4; };
  for (const e of liste) { const b = new TextEncoder().encode(e.name); s64(b.length); neu.set(b, z); z += b.length; s32(e.dim.length); e.dim.forEach(s64); s32(e.t); s64(e.o); }
  return new Blob([kopf.slice(0, kvEnde), neu, voll(kvEnde + z), ...stuecke]);
}
