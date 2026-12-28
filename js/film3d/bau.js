// Baukasten der 3D-Filme: Kisten, Zylinder, Kugeln und Dächer werden zu wenigen großen Netzen verschmolzen.
// Holz, Ziegel, Stein und Gras entstehen im Schattierer aus Formeln, es gibt keine fremden Bilder. Maße in Metern, Boden bei y = 0, Kamera schaut nach -z.
import { streu, flaeche } from '../film/stift.js';
import { HILFE, SONDERSTOFF, bauart } from './welten.js';

export const ART = { glatt: 0, bretter: 1, ziegel: 2, stein: 3, gras: 4, fliesen: 5, streifen: 6, putz: 7, wasser: 8, latten: 9, kacheln: 10, karo: 11, dach: 12, erde: 13, laub: 14, stoff: 15, quader: 16, rinde: 17, ringel: 18, punkte: 19, licht: 20 };
const MUSTER = `
uniform float uPixel, uStark, uZeit, uKnete, uArt; varying vec3 vOrt; varying vec2 vMu; varying float vArt;
float zu(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rau(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(zu(i), zu(i + vec2(1, 0)), f.x), mix(zu(i + vec2(0, 1)), zu(i + vec2(1, 1)), f.x), f.y); }
float fuge(vec2 q, vec2 g, float b){ vec2 a = min(q, g - q); return smoothstep(b * 0.35, b, min(a.x, a.y)); }
vec3 muster(vec3 c, vec2 m, float art, float fern){
  if (uPixel > 0.5) m = (floor(m * 16.0) + 0.5) / 16.0;
  float k = 1.0, f = 1.0, b = uPixel > 0.5 ? 0.05 : 0.022; vec2 id = vec2(0.0);
  if (art < 0.5) { k = 1.0; }
  else if (art < 1.5 || (art > 8.5 && art < 9.5)) { vec2 q = art < 1.5 ? m : m.yx; float h = uPixel > 0.5 ? 0.25 : 0.22, r = floor(q.y / h), l = uPixel > 0.5 ? 1.0 : 1.9; q.x += zu(vec2(r, 3.0)) * l; id = vec2(floor(q.x / l), r); f = fuge(vec2(mod(q.x, l), mod(q.y, h)), vec2(l, h), b * 0.8); k = 0.86 + 0.26 * zu(id + 7.0) - 0.12 * rau(vec2(q.x * 3.0, q.y * 38.0) + id * 5.0); }
  else if (art < 2.5) { float h = uPixel > 0.5 ? 0.25 : 0.17, l = h * 2.0, r = floor(m.y / h); vec2 q = vec2(m.x + mod(r, 2.0) * l * 0.5, m.y); id = vec2(floor(q.x / l), r); f = fuge(vec2(mod(q.x, l), mod(q.y, h)), vec2(l, h), b); k = 0.78 + 0.4 * zu(id); if (f < 0.6) { c = mix(c, vec3(dot(c, vec3(0.33))) * 1.25, 0.5); f = 0.75; } }
  else if (art < 3.5) { vec2 p = m * 1.9, i = floor(p), q = fract(p); float a = 9.0, z = 9.0; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 n = vec2(float(x), float(y)), o = vec2(zu(i + n), zu(i + n + 31.0)) * 0.62 + 0.19; float d = length(n + o - q); if (d < a) { z = a; a = d; id = i + n; } else z = min(z, d); } f = smoothstep(0.02, 0.13, z - a); k = 0.8 + 0.34 * zu(id + 2.0) + 0.1 * rau(m * 14.0) - 0.05; }
  else if (art < 4.5 && uPixel > 0.5) { k = 0.9 + 0.12 * zu(floor(m)) + 0.1 * zu(floor(m * vec2(4.0, 16.0))); if (zu(floor(m * vec2(2.6, 16.0)) + 9.0) > 0.965) k += 0.16; }
  else if (art < 4.5) { k = 0.8 + 0.22 * rau(m * 0.9) + 0.2 * rau(m * 7.0) + 0.12 * zu(floor(m * 40.0)) * fern - 0.12; c = mix(c, c * vec3(1.22, 1.05, 0.6), 0.55 * rau(m * 0.37 + 9.0)); }
  else if (art < 5.5) { float h = 0.6; id = floor(m / h); f = fuge(mod(m, h), vec2(h), b * 0.8); k = 0.93 + 0.12 * zu(id); }
  else if (art < 6.5) { k = step(0.5, fract(m.x / 0.5)) * 0.13 + 0.9; }
  else if (art < 7.5) { k = 0.95 + 0.1 * rau(m * 5.0); }
  else if (art < 8.5) { float w = rau(m * vec2(1.1, 3.2) + vec2(uZeit * 0.35, uZeit * 0.6)) + 0.6 * rau(m * vec2(2.3, 6.0) - vec2(uZeit * 0.4, 0.0)); k = 0.72 + 0.42 * w; c += vec3(0.5, 0.6, 0.6) * smoothstep(1.12, 1.35, w) * 0.5; }
  else if (art < 10.5) { float h = 0.25; id = floor(m / h); f = mix(1.0, 0.82, 1.0 - fuge(mod(m, h), vec2(h), b * 0.6)); k = 0.95 + 0.08 * zu(id); }
  else if (art < 11.5) { id = floor(m / 0.6); k = mod(id.x + id.y, 2.0) < 0.5 ? 1.0 : 0.58; f = fuge(mod(m, 0.6), vec2(0.6), b * 0.5) * 0.3 + 0.7; }
  else if (art < 12.5) { float h = 0.26, r = floor(m.y / h); vec2 q = vec2(m.x + mod(r, 2.0) * 0.17, m.y); id = vec2(floor(q.x / 0.34), r); float s = fract(m.y / h); k = (0.78 + 0.3 * zu(id)) * (0.72 + 0.34 * s); f = smoothstep(0.0, 0.03, abs(fract(q.x / 0.34) - 0.5) * 0.34 + 0.004) * 0.25 + 0.75; }
  else if (art < 13.5) { if (uPixel > 0.5 && zu(floor(m * 8.0) + 3.0) > 0.962) c = mix(c, vec3(0.42), 0.55); k = 0.74 + 0.3 * rau(m * 2.2) + 0.24 * rau(m * 11.0) - 0.02; }
  else if (art < 14.5) { k = 0.62 + 0.5 * rau(m * 6.0) + 0.24 * rau(m * 19.0); }
  else if (art < 15.5) { k = 0.93 + 0.1 * zu(floor(m * 60.0)) * fern; }
  else if (art < 16.5) { float h = uPixel > 0.5 ? 0.5 : 0.46, l = h * 2.0, r = floor(m.y / h); vec2 q = vec2(m.x + mod(r, 2.0) * h * 0.9, m.y); id = vec2(floor(q.x / l), r); f = fuge(vec2(mod(q.x, l), mod(q.y, h)), vec2(l, h), b); k = 0.86 + 0.2 * zu(id) + 0.1 * rau(m * 7.0) - 0.05; }
  else if (art < 17.5) { k = 0.7 + 0.5 * rau(vec2(m.x * 16.0, m.y * 1.6)); }
  if (uPixel > 0.5) k *= 0.9 + 0.2 * zu(floor(m * 16.0) + art * 3.0);
  return c * mix(1.0, k * mix(0.5, 1.0, f), uStark);
}`;

// Knete: Dellen und Fingerrillen, die alle paar Bilder ein wenig springen, dazu ein weicher Fettglanz
const DELLEN = `if (uKnete > 0.5) { float schub = floor(uZeit * 6.0) * 0.013; vec3 q = vOrt; vec2 a = q.xy + q.zx * 0.71 + schub, b = q.zy * 1.13 + q.xz * 0.37 - schub; float hoehe = 0.030 * rau(a * 4.2) + 0.016 * rau(b * 9.0) + 0.0035 * rau(a * 34.0) + 0.0008 * sin((length(fract(b * 1.9) - 0.5) + 0.04 * rau(a * 7.0)) * 210.0) * smoothstep(0.80, 0.92, rau(b * 3.1 + 5.0)) * smoothstep(0.5, 0.25, length(fract(b * 1.9) - 0.5));
  vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition); vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); vec3 zug = sign(det) * (dFdx(hoehe) * r1 + dFdy(hoehe) * r2); float weit = clamp(1.4 - length(vViewPosition) / 26.0, 0.0, 1.0); normal = normalize(abs(det) * normal + zug * 1.25 * weit); }`;
// Sonne durchs Fenster: helle Scheiben-Flecken auf Boden, Wand und Leuten. uFe = Richtung zur Sonne, uFeS = Stärke
const FLECKEN = `if (uFeS > 0.0) { vec3 q = vWelt + uFe * ((-7.0 - vWelt.x) / uFe.x); vec2 z = vec2(q.z + 1.2, q.y - 4.3); float fw = max(0.05, fwidth(z.x) * 1.5), n = floor(z.x / 2.6 + 0.5); z.x -= n * 2.6; vec2 a = vec2(0.82, 1.35) - abs(z); float fleck = smoothstep(0.0, fw + 0.05, a.x) * smoothstep(0.0, fw + 0.05, a.y); vec2 k = abs(vec2(z.x, fract((z.y + 1.35) / 0.9) * 0.9 - 0.45)); fleck *= smoothstep(0.03, 0.07, k.x) * smoothstep(0.03, 0.07, 0.45 - k.y) * step(abs(n), 1.5); reflectedLight.directDiffuse *= mix(1.0 - 0.34 * uFeS, 1.0 + 1.9 * uFeS, fleck) ; reflectedLight.directDiffuse += fleck * uFeS * 0.10 * diffuseColor.rgb * vec3(1.0, 0.78, 0.45); }`;
export function fensterlicht(s, U) { Object.assign(s.uniforms, { uFe: U.uFe, uFeS: U.uFeS }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWelt;').replace('#include <project_vertex>', '#include <project_vertex>\nvWelt = (modelMatrix * vec4(transformed, 1.0)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uFe; uniform float uFeS; varying vec3 vWelt;').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${FLECKEN}`); }
export function stoffe(T, { pixel = 0, stark = 1, knete = 0, art = 0, figur = 0 } = {}) {
  const U = { uArt: { value: art }, uFig: { value: figur },  uFe: { value: new T.Vector3(-0.62, 0.62, 0.36) }, uFeS: { value: 0 },  uKnete: { value: knete }, uPixel: { value: pixel }, uStark: { value: stark }, uZeit: { value: 0 } };
  const um = (m, fell) => { m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); fensterlicht(s, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 mu; attribute float art; attribute vec4 kt; varying vec4 vKt; varying vec3 vNo; varying vec2 vMu; varying float vArt; varying vec3 vOrt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMu = mu; vArt = art; vOrt = position; vKt = kt; vNo = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${DELLEN}`).replace('#include <common>', `#include <common>\n${MUSTER}\n${HILFE}`).replace('#include <color_fragment>', `#include <color_fragment>\nif (uPixel > 0.5 && abs(vArt - 13.45) < 0.03) { float zack = 0.14 + 0.2 * zu(vec2(floor(vMu.x * 8.0), 5.0)) + 0.12 * step(0.72, zu(vec2(floor(vMu.x * 8.0), 9.0))); if (vKt.w - vKt.z < zack) diffuseColor.rgb = vec3(0.17, 0.44, 0.045); }
if (vArt < 19.5) { float fern = clamp(1.0 - fwidth(vMu.x) * 30.0, 0.0, 1.0); if (vArt > 17.5 && vArt < 18.5) { diffuseColor.rgb = fract(vMu.y / 0.2) < 0.5 ? diffuseColor.rgb : vec3(0.05, 0.05, 0.09); } else if (vArt > 18.5) { vec2 z = fract(vMu / 0.16) - 0.5; diffuseColor.rgb = mix(vec3(0.95), diffuseColor.rgb, uPixel > 0.5 ? step(0.2, max(abs(z.x), abs(z.y))) : smoothstep(0.2, 0.25, length(z))); } else diffuseColor.rgb = muster(diffuseColor.rgb, vMu, vArt, fern); }`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${SONDERSTOFF}`).replace('#include <opaque_fragment>', 'if (uKnete > 0.5 && vArt < 19.5) { float hell = dot(outgoingLight, vec3(0.33)); outgoingLight += (0.05 + 0.5 * min(hell, 0.6)) * vec3(1.0, 0.97, 0.92) * (0.55 * pow(max(dot(normal, vec3(-0.33, 0.58, 0.745)), 0.0), 26.0) + 0.16 * pow(1.0 - abs(normal.z), 3.0)); }\nif (uArt > 0.5 && uArt < 1.5 && vArt < 19.5) { float r = pow(1.0 - abs(normal.z), 2.6); outgoingLight += diffuseColor.rgb * r * (0.35 + 0.7 * rau(vOrt.xy * 60.0 + vOrt.z * 40.0)); }\nif (vArt > 19.5) outgoingLight = diffuseColor.rgb * (vArt - 18.6);\n#include <opaque_fragment>');
    if (fell) { Object.assign(s.uniforms, { uFell: { value: fell } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uFell; varying float vSch;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSch = (float(gl_InstanceID) + 1.0) / uFell.y; transformed += normal * uFell.x * vSch; transformed.y -= uFell.x * 0.5 * vSch * vSch;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSch;').replace('#include <color_fragment>', '#include <color_fragment>\n{ vec3 q = vOrt * 150.0; vec2 a = abs(vNo.z) > 0.6 ? q.xy : abs(vNo.y) > 0.6 ? q.xz : q.zy; a += 1.6 * vSch * vec2(rau(a * 0.09) - 0.5, rau(a * 0.09 + 9.0) - 0.5) * 3.0; if (vArt > 19.5 || zu(floor(a)) * (0.4 + 0.6 * rau(a * 0.21)) < 0.16 + 0.62 * vSch || length(fract(a) - 0.5) > 0.62 - 0.3 * vSch) discard; diffuseColor.rgb *= 0.86 + 0.4 * vSch; }'); }
  }; return m; };
  const felle = new Map(); return { U, flaum(laenge, n) { const k = `${laenge}|${n}`; if (!felle.has(k)) felle.set(k, um(new T.MeshLambertMaterial({ vertexColors: true }), new T.Vector2(laenge, n))); return felle.get(k); }, fest: um(new T.MeshLambertMaterial({ vertexColors: true })), durch: um(new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.38, depthWrite: false })) };
}

// Ein Bau sammelt Teile. netz() macht daraus ein Netz. stil: klotz, wuerfel, lowpoly
export function bau(T, stil) {
  const e = { p: [], n: [], c: [], m: [], a: [], k: [] }, falten = bauart.v === 'origami', OHNE = [0, 0, 0, 0], V = new T.Vector3(), N = new T.Vector3(), C = new T.Color(), stapel = [new T.Matrix4()], Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(); let zahl = 0; const farben = new Map();
  const farbe = f => { let c = farben.get(f); if (!c) { C.set(f); c = [C.r, C.g, C.b]; farben.set(f, c); } return c; }, oben = () => stapel.at(-1);
  const ecke = (x, y, z, nx, ny, nz, u, v, c, a, kt = OHNE) => { e.k.push(...kt); V.set(x, y, z).applyMatrix4(oben()); N.set(nx, ny, nz).transformDirection(oben()); e.p.push(V.x, V.y, V.z); e.n.push(N.x, N.y, N.z); e.c.push(...c); e.m.push(u, v); e.a.push(a); };
  const drei = (a, b, d, f, art, uvs, kt) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; [a, b, d].forEach((q, i) => ecke(...q, n[0] / l, n[1] / l, n[2] / l, ...(uvs?.[i] || [q[0] + q[2], q[1]]), f, art, kt?.[i])); };
  const vier = (a, b, c, d, f, art, uvs) => { let kt; if (uvs) { const x = uvs.map(q => q[0]), y = uvs.map(q => q[1]), x0 = Math.min(...x), y0 = Math.min(...y), X = Math.max(...x) - x0, Y = Math.max(...y) - y0; kt = uvs.map(q => [q[0] - x0, X, q[1] - y0, Y]); } drei(a, b, c, f, art, uvs && [uvs[0], uvs[1], uvs[2]], kt && [kt[0], kt[1], kt[2]]); drei(a, c, d, f, art, uvs && [uvs[0], uvs[2], uvs[3]], kt && [kt[0], kt[2], kt[3]]); };
  const F = (f, k = 1) => { const c = farbe(f), j = k * (1 + (streu(++zahl * 1.7) - 0.5) * (stil === 'lowpoly' ? 0.05 : 0.03)); return [c[0] * j, c[1] * j, c[2] * j]; };
  const nummer = a => (typeof a === 'number' ? a : ART[a] ?? 0), dreht = (x, y, z, r, fn) => { if (r) B.bei(x, y, z, r, () => fn(0, 0, 0)); else fn(x, y, z); };
  const B = {
    T, stil, lampen: [], bilder: [], wuerfel: stil === 'wuerfel', eckig: stil === 'lowpoly', knete: stil === 'knete',
    // Alles in fn wird verschoben, gedreht (rx, ry, rz) und vergrößert
    bei(x, y, z, r, fn, k = 1) { const w = Array.isArray(r) ? r : [0, r || 0, 0]; stapel.push(oben().clone().multiply(new T.Matrix4().compose(P.set(x, y, z), Q.setFromEuler(E.set(...w)), S.setScalar(k)))); fn(); stapel.pop(); return B; },
    // Kiste: Mitte x, Unterkante y, Mitte z. rund = gerundete Kanten, oben = [Breite, Tiefe] oben im Verhältnis zu unten
    kiste(x, y, z, b, h, d, f, { art = 0, dreh, rund = 0, oben: o, k = 1 } = {}) {
      const c = F(f, k), a = nummer(art); if (stil === 'wuerfel' || falten) rund = 0; if (stil === 'knete' && Math.max(b, h, d) < 6 && Math.min(b, h, d) > 0.015) rund = Math.max(rund, Math.min(0.16, Math.min(b, h, d) * 0.42));
      dreht(x, y, z, dreh, (X, Y, Z) => {
        const [B2, D2] = [b / 2, d / 2], s = o || [1, 1], ort = (qx, qy, qz) => { const p = qy / h, sx = 1 + (s[0] - 1) * p, sz = 1 + (s[1] - 1) * p; return [X + qx * sx, Y + qy, Z + qz * sz]; };
        if (!rund) { const e8 = (i, j, l) => ort(i * B2, j * h, l * D2), u = (p, q) => [p, q]; const A = [e8(-1, 0, 1), e8(1, 0, 1), e8(1, 1, 1), e8(-1, 1, 1), e8(-1, 0, -1), e8(1, 0, -1), e8(1, 1, -1), e8(-1, 1, -1)];
          vier(A[0], A[1], A[2], A[3], c, a, [u(0, 0), u(b, 0), u(b, h), u(0, h)]); vier(A[5], A[4], A[7], A[6], c, a, [u(0, 0), u(b, 0), u(b, h), u(0, h)]); vier(A[1], A[5], A[6], A[2], c, a, [u(0, 0), u(d, 0), u(d, h), u(0, h)]); vier(A[4], A[0], A[3], A[7], c, a, [u(0, 0), u(d, 0), u(d, h), u(0, h)]); vier(A[3], A[2], A[6], A[7], c, a, [u(0, 0), u(b, 0), u(b, d), u(0, d)]); vier(A[4], A[5], A[1], A[0], c, a, [u(0, 0), u(b, 0), u(b, d), u(0, d)]); return; }
        const r = Math.min(rund, B2, D2, h / 2), stufen = g => [-g, -g + r * 0.1, -g + r * 0.4, -g + r, g - r, g - r * 0.4, g - r * 0.1, g], halb = [B2, h / 2, D2];
        for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) { const [i1, i2] = [[1, 2], [2, 0], [0, 1]][ax], s1 = stufen(halb[i1]), s2 = stufen(halb[i2]);
          const punkt = (i, j) => { const q = [0, 0, 0]; q[ax] = sg * halb[ax]; q[i1] = s1[i]; q[i2] = s2[j]; const n = q.map((v, w) => v - Math.max(-halb[w] + r, Math.min(halb[w] - r, v))), l = Math.hypot(...n) || 1; return [q.map((v, w) => Math.max(-halb[w] + r, Math.min(halb[w] - r, v)) + n[w] / l * r), n.map(v => v / l)]; };
          for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const v = [punkt(i, j), punkt(i + 1, j), punkt(i + 1, j + 1), punkt(i, j + 1)]; for (const w of sg > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const [q, n] = v[w]; ecke(...ort(q[0], q[1] + h / 2, q[2]), ...n, ax === 0 ? q[2] : q[0], ax === 1 ? q[2] : q[1] + h / 2, c, a, [ax === 0 ? q[2] + D2 : q[0] + B2, ax === 0 ? d : b, ax === 1 ? q[2] + D2 : q[1] + h / 2, ax === 1 ? d : h]); } } }
      }); return B;
    },
    // Zylinder oder Kegelstumpf: r unten, r2 oben
    zyl(x, y, z, r, h, f, { r2 = r, art = 0, dreh, seg, k = 1, offen } = {}) {
      if (stil === 'wuerfel') return B.kiste(x, y, z, r * 1.8, h, r * 1.8, f, { art, dreh, k, oben: r2 < r * 0.5 ? [Math.max(0.12, r2 / r), Math.max(0.12, r2 / r)] : null });
      const c = F(f, k), a = nummer(art), n = falten ? Math.min(seg || 6, 6) : stil === 'knete' ? Math.max(18, seg || 0) : seg || (stil === 'lowpoly' ? 8 : 20), glatt = n > 10;
      dreht(x, y, z, dreh, (X, Y, Z) => { const steig = (r - r2) / h; for (let i = 0; i < n; i++) { const w = [i, i + 1].map(j => j / n * Math.PI * 2 + (n < 10 ? Math.PI / n : 0)), [s0, s1] = w.map(Math.sin), [c0, c1] = w.map(Math.cos), A = [X + s0 * r, Y, Z + c0 * r], D = [X + s1 * r, Y, Z + c1 * r], G = [X + s1 * r2, Y + h, Z + c1 * r2], H = [X + s0 * r2, Y + h, Z + c0 * r2], u0 = w[0] * r, u1 = w[1] * r;
        if (glatt) { const l = Math.hypot(1, steig), n0 = [s0 / l, steig / l, c0 / l], n1 = [s1 / l, steig / l, c1 / l]; for (const [q, m, u, v] of [[A, n0, u0, 0], [D, n1, u1, 0], [G, n1, u1, h], [A, n0, u0, 0], [G, n1, u1, h], [H, n0, u0, h]]) ecke(...q, ...m, u, v, c, a); } else vier(A, D, G, H, c, a, [[u0, 0], [u1, 0], [u1, h], [u0, h]]);
        if (!offen) { if (r2 > 0.001) drei([X, Y + h, Z], H, G, c, a, [[0, 0], [s0 * r2, c0 * r2], [s1 * r2, c1 * r2]]); drei([X, Y, Z], D, A, c, a, [[0, 0], [s1 * r, c1 * r], [s0 * r, c0 * r]]); } } }); return B;
    },
    // Kugel oder Ei, Mitte bei x, y, z. von/bis = Winkel von oben (0 bis PI), vorn = Öffnung nach vorn in Bogenmaß
    kugel(x, y, z, r, f, { art = 0, sx = 1, sy = 1, sz = 1, seg, von = 0, bis = Math.PI, dreh, k = 1, vorn = 0, beule = 0 } = {}) {
      if (stil === 'wuerfel') return B.kiste(x, y - r * sy * 0.9, z, r * 1.75 * sx, r * 1.8 * sy, r * 1.75 * sz, f, { art, dreh, k });
      const c = F(f, k), a = nummer(art), nb = falten ? (r * Math.max(sx, sy) > 0.3 ? 8 : 6) : stil === 'knete' ? Math.max(18, seg || 0) : seg || (stil === 'lowpoly' ? 10 : 22), nh = falten && bis - von > 3 ? (nb > 6 ? 5 : 3) : Math.max(3, Math.round(nb * 0.6 * (bis - von) / Math.PI)), glatt = nb > 14;
      dreht(x, y, z, dreh, (X, Y, Z) => { const q = (i, j) => { const w = vorn / 2 + i / nb * (Math.PI * 2 - vorn), h = von + j / nh * (bis - von), kb = 1 + beule * (streu(i % nb * 3.1 + j * 7.7) - 0.5); return [Math.sin(h) * Math.sin(w) * kb, Math.cos(h) * kb, Math.sin(h) * Math.cos(w) * kb]; }, o = v => [X + v[0] * r * sx, Y + v[1] * r * sy, Z + v[2] * r * sz], nn = v => { const m = [v[0] / sx, v[1] / sy, v[2] / sz], l = Math.hypot(...m) || 1; return m.map(w => w / l); };
        for (let j = 0; j < nh; j++) for (let i = 0; i < nb; i++) { const v = [q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i + 1, j)]; if (glatt) for (const w of [0, 1, 2, 0, 2, 3]) ecke(...o(v[w]), ...nn(v[w]), v[w][0] * r * 2, v[w][1] * r, c, a); else { const p = v.map(o); if (j || von > 0) drei(p[0], p[2], p[3], c, a); if (j < nh - 1 || bis < 3.1) drei(p[0], p[1], p[2], c, a); } } }); return B;
    },
    // Drehteil wie auf der Töpferscheibe: Umriss aus [Radius, Höhe] von unten nach oben, wird geglättet. von/bis = Ausschnitt im Bogenmaß (0 = vorn), sz = Tiefe
    dreher(x, y, z, umriss, f, { art = 0, seg = 26, sz = 1, von = -Math.PI, bis = Math.PI, dreh, k = 1, glatt = 3 } = {}) {
      const c = F(f, k), a = nummer(art), pk = []; for (let i = 0; i + 1 < umriss.length; i++) { const [p0, p1, p2, p3] = [umriss[Math.max(0, i - 1)], umriss[i], umriss[i + 1], umriss[Math.min(umriss.length - 1, i + 2)]]; for (let j = 0; j < glatt; j++) { const t = j / glatt, q = w => 0.5 * (2 * p1[w] + (p2[w] - p0[w]) * t + (2 * p0[w] - 5 * p1[w] + 4 * p2[w] - p3[w]) * t * t + (3 * p1[w] - p0[w] - 3 * p2[w] + p3[w]) * t * t * t); pk.push([Math.max(0, q(0)), q(1)]); } } pk.push(umriss.at(-1));
      const nr = pk.map((_, i) => { const p = pk[Math.max(0, i - 1)], q = pk[Math.min(pk.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; }), n = Math.max(3, Math.round(seg * (bis - von) / (2 * Math.PI)));
      dreht(x, y, z, dreh, (X, Y, Z) => { for (let j = 0; j < n; j++) { const w = [j, j + 1].map(i => von + i / n * (bis - von)); for (let i = 0; i + 1 < pk.length; i++) for (const [d, e2] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const [r, h] = pk[i + d], [nx, ny] = nr[i + d], s = Math.sin(w[e2]), o = Math.cos(w[e2]); ecke(X + s * r, Y + h, Z + o * r * sz, ...((v, l) => v.map(q => q / l))([s * nx, ny, o * nx / sz], Math.hypot(nx, ny) || 1), w[e2] * r, h, c, a); } } }); return B;
    },
    // Satteldach: First entlang x (quer = entlang z), b mal d Grundfläche, h hoch. giebel = Farbe der Dreiecke
    dach(x, y, z, b, h, d, f, { art = 'dach', quer, giebel, giebelArt = 0, ueber = 0.25 } = {}) {
      return B.bei(x, y, z, quer ? Math.PI / 2 : 0, () => { const [b2, d2] = quer ? [d / 2, b / 2] : [b / 2, d / 2];
        if (stil === 'wuerfel') { const n = Math.max(2, Math.round(d2 / 0.5)); for (let i = 0; i < n; i++) { const t = d2 + ueber - i * (d2 + ueber) / n; B.kiste(0, i * h / n, 0, 2 * b2 + 2 * ueber, h / n + 0.02, 2 * t, f, { art: art === 'dach' ? 'bretter' : art }); if (giebel) for (const s of [-1, 1]) B.kiste(s * (b2 + 0.01), i * h / n - 0.02, 0, 0.12, h / n, 2 * t - 0.5, giebel, { art: giebelArt }); } return; }
        const dick = 0.14, l = Math.hypot(d2, h), w = Math.atan2(h, d2); for (const s of [-1, 1]) B.bei(0, h, 0, [s * w, 0, 0], () => B.kiste(0, 0, s * (l + ueber) / 2, 2 * b2 + 2 * ueber, dick, l + ueber, f, { art })); const c = F(giebel || f); for (const s of [-1, 1]) drei([s * b2, 0, s * d2], [s * b2, 0, -s * d2], [s * b2, h, 0], c, nummer(giebelArt), [[0, 0], [2 * d2, 0], [d2, h]]); });
    },
    // Fläche aus Punkten (x, y), t dick nach hinten
    platte(x, y, z, pk, t, f, { art = 0, dreh } = {}) { const c = F(f), a = nummer(art); return B.bei(x, y, z, dreh || 0, () => { const m = pk.reduce((q, p) => [q[0] + p[0] / pk.length, q[1] + p[1] / pk.length], [0, 0]); pk.forEach((p, i) => { const q = pk[(i + 1) % pk.length]; drei([...m, 0], [...p, 0], [...q, 0], c, a, [m, p, q]); drei([...m, -t], [...q, -t], [...p, -t], c, a, [m, q, p]); vier([...p, 0], [...p, -t], [...q, -t], [...q, 0], c, a); }); }); },
    ring(x, y, z, r, dick, f, { dreh, seg = 14, von = 0, bis = Math.PI * 2, tief = dick, art = 0 } = {}) { return B.bei(x, y, z, dreh || 0, () => { const l = (bis - von) / seg * r * 1.1; for (let i = 0; i < seg; i++) { const w = von + (i + 0.5) / seg * (bis - von); B.bei(Math.cos(w) * r, Math.sin(w) * r, 0, [0, 0, w], () => B.kiste(0, -l / 2, 0, dick, l, tief, f, { art })); } }); },
    vier, drei, F, nummer,
    lampe(x, y, z, f = '#ffb765', kraft = 9, weite = 9, flackert = 0) { V.set(x, y, z).applyMatrix4(oben()); B.lampen.push({ ort: [V.x, V.y, V.z], f, kraft, weite, flackert }); return B; },
    // Gemaltes Bild auf einer Fläche, zum Beispiel Gemälde, Schilder, Bildschirme. male(g, b, h)
    bild(x, y, z, b, h, male, { dreh, px = 256, leuchtet, durch } = {}) { const c = flaeche(px, Math.max(8, Math.round(px * h / b))), g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; male(g, c.width, c.height); B.bei(x, y, z, dreh || 0, () => B.bilder.push({ c, m: oben().clone(), b, h, leuchtet, durch })); return B; },
    leer: () => !e.p.length,
    geometrie() { const g = new T.BufferGeometry(), s = (n, a, k) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), k)); s('position', e.p, 3); s('normal', e.n, 3); s('color', e.c, 3); s('mu', e.m, 2); s('art', e.a, 1); s('kt', e.k, 4); return g; },
    netz(stoff, { wirft = true, faengt = true } = {}) { const m = new T.Mesh(B.geometrie(), stoff); m.castShadow = wirft; m.receiveShadow = faengt; return m; },
  };
  return B;
}
export function bilderNetz(T, bilder, pixel) { // jedes Bild ein eigenes Blatt
  return bilder.map(q => { const t = new T.CanvasTexture(q.c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (pixel) { t.magFilter = T.NearestFilter; } const M = q.leuchtet ? T.MeshBasicMaterial : T.MeshLambertMaterial, m = new T.Mesh(new T.PlaneGeometry(q.b, q.h), new M({ map: t, transparent: true, alphaTest: q.durch ? 0 : 0.02, depthWrite: !q.durch, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.applyMatrix4(q.m); m.receiveShadow = !q.leuchtet; return m; });
}
