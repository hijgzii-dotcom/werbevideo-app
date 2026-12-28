// Gezeichnete Figuren in gebauten Räumen: die Schauspieler aus dem Zeichentrick stehen als Aufsteller im 3D-Raum, drehen sich immer zur Kamera,
// werfen Schatten und bekommen das Licht vom Fenster ab. Den dicken dunklen Umriss malt der Schattierer.
import { klemm, flaeche, stift } from '../film/stift.js';
import { maleFigur } from '../film/figur.js';
import { fensterlicht } from './bau.js';

const B = 820, H = 1040, FUSS = 70, MASS = 1.88 / 612; // Blatt in Zeichen-Einheiten, Füße FUSS über dem unteren Rand, Meter je Einheit
const RAND = (r, f) => `float dick = 0.0; { vec2 e = vec2(${(r / B).toFixed(5)}, ${(r / H).toFixed(5)}); for (int i = 0; i < 14; i++) { float w = float(i) * 0.4488; dick = max(dick, texture2D(map, vMapUv + vec2(cos(w), sin(w)) * e).a); } } vec4 bild = texture2D(map, vMapUv); diffuseColor.rgb *= mix(vec3(${f}), bild.rgb, smoothstep(0.35, 0.75, bild.a)); diffuseColor.a = max(bild.a, dick);`;

export class FigurPapp {
  constructor(T, stoff, stil, f, nr = 0, look) {
    Object.assign(this, { T, stil, f, nr, look, papp: 1 }); const kind = f.alter === 'kind', k = kind ? 0.64 : f.alter === 'alt' ? 0.95 : f.gross || 1; this.k = k; this.gr = 1; this.breit = 1; this.kg = [0.74, 0.72, 0.7].map(x => x * k * (kind ? 1.3 : 1)); this.M = { bein: 0.6 * k, torso: [0.4, 0.62 * k, 0.3], bt: 0.2, arm: 0.28, hand: 0.1 };
    this.wurzel = new T.Group(); this.wurzel.userData.papp = this; this.mitte = new T.Group(); this.wurzel.add(this.mitte); this.dingHalter = new T.Group(); this.mitte.add(this.dingHalter); this.c = flaeche(8, 8); this.tx = this.neuesBlatt();
    const m = (this.stoff = new T.MeshLambertMaterial({ map: this.tx, transparent: true, alphaTest: 0.3, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: this.tx, emissiveIntensity: 0.1 })); m.onBeforeCompile = s => { fensterlicht(s, stoff.U); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', RAND(...(look?.umriss || [6, '0.012, 0.007, 0.018']))).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb;'); };
    const g = new T.PlaneGeometry(B * MASS, H * MASS); g.translate(0, (H / 2 - FUSS) * MASS, 0); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -0.1, 0.32, 0.94); this.bild = new T.Mesh(g, m); this.bild.castShadow = true; this.bild.renderOrder = 2; this.mitte.add(this.bild); this.kopfHoehe = this.kopfHoch(0); this.hoehe = 612 * MASS * k * (kind ? 1.08 : 1);
  }
  neuesBlatt() { const t = new this.T.CanvasTexture(this.c); t.colorSpace = this.T.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = false; t.minFilter = this.T.LinearFilter; return t; }
  kopfHoch(sitzt, pose) { const kind = this.f.alter === 'kind'; return (500 + (kind ? 34 : 0) - (sitzt ? 74 : pose === 'kniet' ? 110 : 0)) * MASS * this.k + (sitzt ? 0.17 : 0); }
  stelle(st) { this.st = st; this.gemalt = null; this.wurzel.position.set(st.x || 0, (st.y || 0) + (st.sitzt ? 0.17 : 0), st.z || 0); this.wurzel.rotation.set(0, 0, 0); this.mitte.rotation.set(0, 0, 0); if (st.ding?.isObject3D) { this.dingHalter.clear(); this.dingHalter.add(st.ding); this.dingHalter.visible = true; this.zurKamera(null); this.gemalt = null; } else { this.dingHalter.clear(); this.dingHalter.visible = false; } return [[0, 0, 0], [0, 0, 0]]; }
  // Kurz vor dem Rendern: zur Kamera drehen, Blickrichtung ausrechnen, malen. fein = Bildpunkte je Meter an dieser Stelle
  zurKamera(kam, fein = 500, liegt) {
    const st = this.st; if (!st) return; const p = this.wurzel.position; let az = 0; if (kam && !liegt) { az = Math.atan2(kam.x - p.x, kam.z - p.z); this.mitte.rotation.y = az; } const rel = Math.atan2(Math.sin((st.dreh || 0) - az), Math.cos((st.dreh || 0) - az)), dreh = klemm(Math.sin(rel) * 1.1, -0.95, 0.95), hinten = Math.cos(rel) < -0.45; if (this.gemalt === st) return; this.gemalt = st;
    const k = [0.5, 0.8, 1.2, 1.7, 2.3].find(x => x >= fein * MASS * 0.95) || 2.3, b = Math.round(B * k), h = Math.round(H * k); if (this.c.width !== b) { this.c.width = b; this.c.height = h; this.tx.dispose(); } const g = this.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, b, h); g.setTransform(k, 0, 0, k, B / 2 * k, (H - FUSS) * k);
    const s = stift(g, this.look), d3 = st.ding?.isObject3D, ding = d3 ? (q, x, y) => { const m = g.getTransform(), r = m.transformPoint({ x, y }); this.dingHalter.position.set((r.x / k - B / 2) * MASS, (H - FUSS - r.y / k) * MASS, 0.12); } : st.ding ? (q, x, y, gr, w) => st.ding.zwei(q, x, y, gr, w, st.pose) : null;
    maleFigur(s, this.f, { pose: st.ding?.schirm && !st.sitzt ? 'beschirmt' : st.pose, gefuehl: st.gefuehl, dreh, blick: st.blick?.[0] || st.blick?.[1] ? [klemm(st.blick[0] + dreh * 0.5, -1, 1), st.blick[1]] : null, redet: st.redet ? 1 : 0, t: st.t, u: st.u, sitzt: st.sitzt ? 1 : 0, ruecken: hinten, ohneBoden: true, kopf: st.neigt || 0, ding }, 0, 0, 1, this.nr); this.tx.needsUpdate = true;
  }
}
