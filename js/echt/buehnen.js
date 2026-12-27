// Wo die echten Dinge stehen: ein Fotostudio mit Hocker und Kachelboden oder ein Schauplatz aus dem 3D-Film (Hof, Küche, Weltall …).
import { flaeche, mische } from '../film/stift.js';
import { bau } from '../film3d/bau.js';

const PI = Math.PI;
// oben, Mitte, Boden, Linien, Hocker
export const STUDIOS = [
  ['#f9cdd3', '#5a8fd8', '#3f72c2', '#c4d9f7', 'holz'], ['#ffeab8', '#ee9c6a', '#d67648', '#ffe2cb', 'rund'], ['#ffd6e6', '#8d85da', '#6b61c2', '#d9d3fa', 'holz'], ['#fff0c4', '#74b88a', '#4f966a', '#d9f2de', 'kiste'], ['#ffe6cf', '#dc8199', '#bb5c7b', '#fbdae4', 'rund'], ['#ffe9cf', '#58b1bf', '#36879a', '#cdeef2', 'holz'],
];
export const NACHT = ['#4a3a8a', '#1c1a4a', '#12102e', '#5a52b8', 'rund'];
// Welcher Schauplatz gehört zu welchem Ding? [Ort, Tageszeit, Höhe der Mitte, x, z]
const ORTE = {
  bauernhof: '🐄 🐮 🐖 🐷 🐑 🐐 🐓 🐔 🐤 🐎 🐴 🦆 🚜 🌾 🥚 🐂 🐃 🦙 🌽 🥕 🥔 🍎', park: '🐕 🐶 🐈 🐱 🐿️ 🐦 🕊️ 🌳 🌱 🌹 🌸 🌼 🌻 🌷 🐝 🦋 🐜 🐛 🐞 🐌 🍃 🍂 ⚽ 🏀 🛹 🚲 🎈 🐇 🐰', wald: '🐻 🐺 🦉 🍄 🪵 🦊 🌲 🦌 🐗 🦡 🦔 🕷️ 🕸️ 🐍 🏕️ 🔥 🐸 🦇', strand: '🦀 🐢 🐚 🏝️ 🏖️ 🌴 🌊 🐟 🐠 🐡 🦈 🐙 🐋 🐬 🦐 🦑 🐧 🐳 ⛵ 🛟 🦭', weltall: '🌑 🌕 🪐 🚀 ☄️ 🌍 🌎 🌏 🛰️ 👽 🛸 🔭 🧑‍🚀 👨‍🚀',
  kueche: '🍳 🍲 🍕 🍔 🍟 🍞 🧀 🍫 🍪 🎂 🍰 ☕ 🍵 🥛 🥤 🧃 🍋 🍓 🍌 🧅 🧄 🍅 🥩 🍗 🌶️ 🧂 🥄 🍴 🔪 🍽️ 🥫 🍿 🍩 🍦 🍇 🍒 🍯 🥜 🍚 🍝 🫖 🍺 🍷 🧽', buero: '💻 ⌨️ 📧 📄 💼 📅 📎 ✏️ 📝 🖊️ 📚 📖 🖥️ 📞 ☎️ 🗂️', schlafzimmer: '🛏️ ⏰ 💤 😴 🧸 🛌', strasse: '🚗 🚕 🚌 🚦 🏍️ 🛵 🚓 🚑 🚒 🏎️ 🛑', labor: '🧪 🔬 🧬 💊 🦠 🧫 💉 🩺 ⚗️ 🧲', werkstatt: '🔧 🔨 🪛 🪚 🔩 ⚙️ 🧰 🪓', bad: '🚽 🚿 🛁 🧼 🪥 🧻 🧴 🪞',
};
const KARTE = new Map(Object.entries(ORTE).flatMap(([o, l]) => l.split(' ').map(e => [e.replace(/\uFE0F/g, ''), o])));
const LEUTE_ORT = [[/pajamas/, 'schlafzimmer'], [/police|pedestrian|firefighter|construction/, 'strasse'], [/jogging|thumbs|selfie/, 'park'], [/farmer/, 'bauernhof']];
export const ortFuer = e => (String(e)[0] === '#' ? LEUTE_ORT.find(([r]) => r.test(e))?.[1] : null) || KARTE.get(String(e || '').replace(/\uFE0F/g, ''));
export const STANDPLATZ = { kueche: [0, 0.87, 0.2, 0.52], labor: null, bauernhof: [0, 0, 1.2, 1.15], park: [0, 0, 1.2, 1.1], wald: [0, 0, 0.8, 1.1], strand: [0, 0, 1.0, 1.1], weltall: [0, 1.0, 0.6, 1.3], strasse: [0, 0, 1.0, 1.25], schlafzimmer: [0.35, 0, 1.0, 0.95], bad: [0, 0, 0.8, 0.95] };

function verlauf(farben, T) { // Himmel des Studios: weicher Verlauf, der ohne Kante in den Boden übergeht
  const c = flaeche(16, 512), g = c.getContext('2d'), v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0.0, farben[0]); v.addColorStop(0.43, farben[0]); v.addColorStop(0.488, farben[1]); v.addColorStop(0.52, farben[1]); /* knapp über dem Horizont, dort schaut die Kamera hin */ v.addColorStop(1, farben[2]); g.fillStyle = v; g.fillRect(0, 0, 16, 512); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.SphereGeometry(60, 32, 24), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false })); m.renderOrder = -5; return m;
}
function kachelboden(f, T) { const c = flaeche(256, 256), g = c.getContext('2d'); g.fillStyle = f[2]; g.fillRect(0, 0, 256, 256); g.strokeStyle = f[3]; g.lineWidth = 7; g.globalAlpha = 0.75; g.strokeRect(0, 0, 256, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(110, 110); t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(80, 80), new T.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0 })); m.rotation.x = -PI / 2; m.receiveShadow = true; return m; }
const ringe = T => { const c = flaeche(512, 512), g = c.getContext('2d'); g.fillStyle = '#c98a4e'; g.fillRect(0, 0, 512, 512); for (let i = 34; i > 0; i--) { g.beginPath(); for (let a = 0; a <= 90; a++) { const w = a / 90 * 2 * PI, r = i * 7.8 + 4 * Math.sin(w * 3 + i * 0.4) + 3 * Math.sin(w * 5 + i); g.lineTo(256 + 14 + Math.cos(w) * r, 256 - 10 + Math.sin(w) * r * 0.94); } g.closePath(); g.strokeStyle = i % 3 ? 'rgba(120,66,26,.28)' : 'rgba(96,48,16,.5)'; g.lineWidth = i % 3 ? 2.2 : 4; g.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
// Podeste: h = Höhe der Fläche, auf der das Ding steht
export function podest(T, art, farben) {
  const g = new T.Group(), S = (o, G, x, y, z, r) => { const m = new T.Mesh(G, o); m.position.set(x, y, z); if (r) m.rotation.set(...r); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  if (art === 'holz') { const holz = new T.MeshStandardMaterial({ color: '#c08048', roughness: 0.42 }), oben = new T.MeshStandardMaterial({ map: ringe(T), roughness: 0.36 }); S(holz, new T.CylinderGeometry(0.6, 0.57, 0.11, 48), 0, 0.695, 0); S(oben, new T.CylinderGeometry(0.585, 0.6, 0.012, 48), 0, 0.752, 0); for (let i = 0; i < 4; i++) { const w = PI / 4 + i * PI / 2; S(holz, new T.CylinderGeometry(0.052, 0.04, 0.72, 16), Math.cos(w) * 0.43, 0.33, Math.sin(w) * 0.43, [Math.sin(w) * -0.16, 0, Math.cos(w) * 0.16]); } for (let i = 0; i < 4; i++) { const w = i * PI / 2; S(holz, new T.CylinderGeometry(0.024, 0.024, 0.66, 10), Math.cos(w) * 0.34, 0.26 + (i % 2) * 0.07, Math.sin(w) * 0.34, i % 2 ? [0, 0, PI / 2] : [PI / 2, 0, 0]); } g.userData = { h: 0.758 }; }
  else if (art === 'kiste') { const b = bau(T, 'echt'); for (let i = 0; i < 4; i++) b.kiste(0, 0.02 + i * 0.165, 0, 0.98, 0.15, 0.98, '#c99a5e', { art: 'bretter', rund: 0.015 }); for (const x of [-1, 1]) for (const z of [-1, 1]) b.kiste(x * 0.45, 0, z * 0.45, 0.12, 0.7, 0.12, '#a8763c', { art: 'bretter', rund: 0.02 }); b.kiste(0, 0.67, 0, 1.08, 0.05, 1.08, '#d8ab6e', { art: 'bretter', rund: 0.02 }); g.userData = { h: 0.72, bau: b }; }
  else { const weiss = new T.MeshStandardMaterial({ color: '#fbf6ee', roughness: 0.38 }), band = new T.MeshStandardMaterial({ color: farben[1], roughness: 0.35 }); S(weiss, new T.CylinderGeometry(0.74, 0.76, 0.26, 64), 0, 0.13, 0); S(band, new T.CylinderGeometry(0.63, 0.63, 0.06, 64), 0, 0.29, 0); S(weiss, new T.CylinderGeometry(0.58, 0.6, 0.24, 64), 0, 0.44, 0); g.userData = { h: 0.56 }; }
  return g;
}
export function studio(T, stoffe, nr, dunkel) {
  const f = dunkel ? NACHT : STUDIOS[nr % STUDIOS.length], sz = new T.Scene(), s = new T.DirectionalLight('#fff3e0', dunkel ? 1.9 : 2.7), hl = new T.HemisphereLight('#ffffff', f[1], dunkel ? 0.8 : 1.25), fuell = new T.DirectionalLight('#ffffff', 0.35), kante = new T.DirectionalLight(f[0], 1.1); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); const c = s.shadow.camera; c.left = c.bottom = -3.4; c.right = c.top = 3.4; c.near = 1; c.far = 40; s.shadow.bias = -0.0005; s.shadow.normalBias = 0.02; s.shadow.radius = 5; s.userData.weg = [-4, 7, 5]; kante.position.set(4, 5, -6); sz.add(s, s.target, hl, fuell, fuell.target, kante, verlauf(f, T), kachelboden(f, T)); sz.fog = new T.Fog(f[1], 9, 26);
  const leute = new T.Group(), podeste = new T.Group(); sz.add(leute, podeste); return { szene: sz, sonne: s, fuell, lichter: [], leute, podeste, O: {}, st: stoffe, farben: f, studio: true };
}
// Spiegelbild der Umgebung für glänzende Dinge: heller Raum mit zwei großen Fenstern
export function umgebung(T, r) { const p = new T.PMREMGenerator(r), sz = new T.Scene(), M = (f, k) => { const m = new T.MeshBasicMaterial({ side: T.DoubleSide }); m.color.set(f).multiplyScalar(k); return m; }; sz.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), M('#8d94a6', 0.75))); for (const [x, y, z, b, h, k] of [[-9, 7, 6, 7, 8, 9], [9, 5, 5, 4, 9, 4], [0, 12, 0, 9, 9, 5], [3, 4, -12, 12, 4, 2]]) { const m = new T.Mesh(new T.PlaneGeometry(b, h), M('#ffffff', k)); m.position.set(x, y, z); m.lookAt(0, 0, 0); sz.add(m); } const u = new T.Mesh(new T.PlaneGeometry(40, 40), M('#5c5148', 0.6)); u.rotation.x = -PI / 2; u.position.y = -6; sz.add(u); const t = p.fromScene(sz, 0.03).texture; p.dispose(); return t; }
export { mische };
