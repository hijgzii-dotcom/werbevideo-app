// Schauplätze der 3D-Welten, dritte Erweiterung: Dschungel, Tempelruine, Schiffsdeck, hohe See, Klippe, Himmel. Aufbau wie in orte3d.js.
import { streu } from '../film/stift.js';
import * as M from './moebel3d.js';
import { draussen, raum } from './orte3d.js';
const PI = Math.PI, dunkel = o => o.zeit === 'nacht' || o.zeit === 'abend', PLATZ = [[-0.7, 0], [0.7, 0], [0, 0.7], [-1.8, -0.2], [1.8, -0.2]];
const wasser = (h, y, f) => h.vier([-120, y, 60], [120, y, 60], [120, y, -120], [-120, y, -120], h.F(f), h.nummer('wasser'), [[0, 0], [120, 0], [120, 90], [0, 90]]);
const wolken = (h, o, n = 8, y = 13) => { if (o.zeit === 'nacht') return; for (let i = 0; i < n; i++) M.wolke(h, (streu(i) - 0.5) * 72, y + 8 * streu(i + 4), -44, 1.4 + streu(i + 9)); };
// Palmwedel und große Blätter: gebogen aus drei Teilen
const wedel = (b, x, y, z, w, l, f) => b.bei(x, y, z, [0, w, 0], () => { b.kiste(l * 0.25, 0.03, 0, l * 0.5, 0.04, l * 0.24, f, { dreh: [0, 0, 0.25], art: 'laub' }); b.kiste(l * 0.68, 0.03, 0, l * 0.44, 0.04, l * 0.21, f, { dreh: [0, 0, -0.35], art: 'laub' }); b.kiste(l * 0.98, -0.2 * l, 0, l * 0.32, 0.04, l * 0.12, f, { dreh: [0, 0, -0.95], art: 'laub' }); });
const palme = (b, x, z, k, saat) => { const n = streu(saat) - 0.5; for (let i = 0; i < 7; i++) b.zyl(x + n * 0.05 * i * i * k, i * 0.62 * k, z, (0.17 - i * 0.011) * k, 0.68 * k, '#8a6644', { art: 'rinde' }); for (let i = 0; i < 8; i++) wedel(b, x + n * 1.9 * k, 4.3 * k, z, i * PI / 4 + saat, 1.9 * k, i % 2 ? '#3f8a48' : '#4f9a4a'); };
const staude = (b, x, z, k, f) => { for (let i = 0; i < 7; i++) wedel(b, x, 0.08, z, i * 0.9 + x, 1.0 * k, f); };
const saeule = (b, x, z, h, f = '#cfc6b2') => { b.kiste(x, 0, z, 0.86, 0.2, 0.86, f, { art: 'stein' }); b.zyl(x, 0.2, z, 0.32, h, f, { r2: 0.28, seg: 14, art: 'putz' }); if (h > 2.6) b.kiste(x, h + 0.2, z, 0.8, 0.2, 0.8, f, { art: 'stein' }); };
const reling = (b, z, br) => { const n = Math.round(br / 0.9); for (let i = 0; i <= n; i++) b.zyl(-br / 2 + i * br / n, 0, z, 0.06, 0.95, '#7a5236'); b.kiste(0, 0.93, z, br + 0.2, 0.1, 0.2, '#8f6040', { rund: 0.03 }); b.kiste(0, 0.45, z, br, 0.06, 0.08, '#7a5236'); };

export const ORTE_WILD3D = {
  dschungel: { plaetze: PLATZ, bauen(b, h, o) {
    const n = dunkel(o); draussen(b, h, o, { boden: '#4a6a34', ring: '', weg: null, tufts: 170 });
    for (let i = 0; i < 34; i++) h.kugel(-34 + i * 2.1, 3 + 5 * streu(i + 2), -17 - 7 * streu(i * 3), 3.4 + 2.2 * streu(i), ['#2f5f3a', '#3a6f42', '#28523a'][i % 3], { sy: 1.25 }); // geschlossene grüne Wand
    for (let i = 0; i < 9; i++) { const x = -7 + i * 1.75 + streu(i) * 0.8, z = -4.6 - 3.4 * streu(i + 5); b.zyl(x, 0, z, 0.26 + 0.14 * streu(i + 3), 8, ['#5f4a34', '#6d5439'][i % 2], { art: 'rinde' }); for (let j = 0; j < 4; j++) b.kiste(x + 0.4 * Math.cos(j * 1.6), 0.14, z + 0.4 * Math.sin(j * 1.6), 0.7, 0.3, 0.12, '#5f4a34', { dreh: [0, -j * 1.6, -0.45], art: 'rinde' }); }
    for (let i = 0; i < 5; i++) palme(b, [-3.4, 3.2, -5.2, 5.4, 1.9][i], [-1.9, -2.3, -3.4, -3.2, -4.2][i], 0.8 + 0.35 * streu(i + 6), i + 1);
    for (let i = 0; i < 13; i++) { const x = (i % 2 ? 1 : -1) * (1.55 + 3.2 * streu(i + 11)); staude(b, x, -0.7 - 2.3 * streu(i + 4), 0.8 + 0.5 * streu(i), ['#3f8a48', '#5a9a3e', '#2f7a4a'][i % 3]); }
    for (let i = 0; i < 9; i++) { const x = -4 + i * 1.02, l = 1.2 + 1.6 * streu(i + 21); b.zyl(x, 5.2 - l, -2.9 - streu(i), 0.028, l + 2, '#5f8a3a'); b.kugel(x, 5.2 - l, -2.9 - streu(i), 0.08, '#6f9d3a'); } // Lianen
    for (let i = 0; i < 7; i++) b.kugel(-2.8 + i * 0.95, 0.42 + 0.3 * streu(i + 2), -1.4 - streu(i + 7), 0.09, ['#e8433f', '#f2a03e', '#d85ab0'][i % 3]); M.stein(b, -1.7, -1.1, 0.34, '#77806f'); M.stein(b, 2.2, -1.4, 0.42, '#6d7566'); if (n) b.lampe(1.4, 1.9, 1.3, '#9fc0ff', 9, 9); else b.lampe(-1.5, 3.6, 0.8, '#e8ffb8', 5, 9);
  } },
  markt: { plaetze: PLATZ, bauen(b, h, o) {
    const n = dunkel(o); draussen(b, h, o, { boden: '#c4ad86', art: 'erde', ring: 'berge', weg: null, tufts: 0 }); h.kiste(0, 0, 0, 24, 0.04, 14, '#c9b48e', { art: 'pflaster' }); for (let i = 0; i < 6; i++) M.haus(h, -11.5 + i * 4.6, -9.5 - (i % 2), { br: 4, h: 3.2 + 1.5 * streu(i + 2), t: 3, f: ['#d9b48a', '#c98f74', '#e6d2a6', '#b7a08c', '#d7a26a', '#cfc09a'][i], licht: n ? 0.7 : 0, saat: i + 3 });
    [[-3.5, -1.5, '#d8483c', '#e8503c', 0.35], [-1.35, -3.3, '#2f8f7a', '#f0a02a', 0], [1.35, -3.3, '#3a78c0', '#7ab04a', 0], [3.5, -1.5, '#e0a02c', '#c24a78', -0.35]].forEach(([x, z, m, w, dr], i) => b.bei(x, 0, z, [0, dr, 0], () => { b.kiste(0, 0, 0, 1.7, 0.78, 0.8, '#a8733f', { art: 'latten' }); b.kiste(0, 0.78, 0.05, 1.8, 0.06, 0.95, '#8a5a34'); for (const q of [-0.8, 0.8]) for (const r of [-0.4, 0.42]) b.zyl(q, 0, r, 0.035, 2.2, '#7a5236'); for (let k = 0; k < 6; k++) b.kiste(-0.875 + k * 0.35, 2.12, 0.1, 0.35, 0.06, 1.35, k % 2 ? '#fbf4e4' : m, { dreh: [0.28, 0, 0], art: 'stoff' }); for (let k = 0; k < 24; k++) b.kugel(-0.68 + (k % 8) * 0.195, 0.93 + 0.02 * streu(k), -0.2 + Math.floor(k / 8) * 0.24, 0.095, k % 8 < 4 ? w : ['#f2c23a', '#7ab04a', '#d8483c', '#c98f4a'][i], { seg: 8 }); }));
    for (let i = 0; i < 15; i++) b.kiste(-4.6 + i * 0.66, 3.2 - 0.32 * Math.sin((i % 5) / 5 * PI), -2.4, 0.3, 0.3, 0.02, ['#d8483c', '#f0b43a', '#2f8f7a', '#3a78c0'][i % 4], { dreh: [0, 0, PI / 4], art: 'stoff' }); M.fass(b, -2.35, -1.9, 0.8); M.kasten(b, 2.4, -2, 0.55, '#a8743f'); if (n) for (const x of [-2.4, 2.4]) M.laterne(b, x, -2.8, 1);
  } },
  waschsalon: { innen: 1, plaetze: PLATZ, bauen(b, h, o) {
    raum(h, { b: 8, t: 3.2, hoch: 3.9, wand: '#a8d4d0', unterteil: '#e8f0ee', boden: '#e4e0d4', bodenArt: 'karo', leiste: '#2a5f86' }); M.schild(b, 0, 3.0, -3.1, 'LAUNDRY', { br: 3, h: 0.7, f: '#2a5f86', tinte: '#ffffff' });
    for (const z of [0, 1]) for (let i = 0; i < 7; i++) { const x = -3 + i, y = z * 1.08; b.kiste(x, y, -2.72, 0.94, 1.04, 0.74, '#f4f7f8', { rund: 0.04 }); b.kiste(x, y + 0.86, -2.34, 0.86, 0.13, 0.03, '#c9d6dc'); b.kugel(x - 0.32, y + 0.925, -2.32, 0.035, ['#e2574c', '#f0b43a', '#4aa86a'][(i + z) % 3], { seg: 8 }); b.ring(x, y + 0.45, -2.33, 0.33, 0.26, '#9fb0ba', { seg: 22, tief: 0.07 }); b.zyl(x, y + 0.45, -2.37, 0.27, 0.03, '#27424f', { seg: 20, dreh: [PI / 2, 0, 0] }); for (let k = 0; k < 4; k++) b.kugel(x + 0.13 * Math.cos(k * 1.7 + i), y + 0.4 + 0.12 * Math.sin(k * 1.7 + i), -2.33, 0.085, ['#e2574c', '#f4f4ee', '#f0b43a', '#6a5ab0'][(k + i) % 4], { sz: 0.35, seg: 8 }); }
    b.kiste(2.9, 0.42, -0.5, 0.5, 0.07, 1.7, '#d8a03a', { rund: 0.03 }); for (const z of [-1.2, 0.2]) b.kiste(2.9, 0, z, 0.4, 0.42, 0.07, '#8a949c'); b.zyl(-2.9, 0, -0.9, 0.3, 0.5, '#e8b04a', { r2: 0.38, art: 'latten' }); for (let k = 0; k < 6; k++) b.kugel(-2.9 + 0.16 * Math.cos(k), 0.52, -0.9 + 0.16 * Math.sin(k), 0.15, ['#e2574c', '#f4f4ee', '#4a78b0'][k % 3], { art: 'stoff', seg: 8 }); for (const x of [-1.7, 1.7]) b.lampe(x, 3, -0.6, '#f4fbff', 9, 8);
  } },
  zirkus: { innen: 1, plaetze: PLATZ, bauen(b, h, o) {
    h.kiste(0, -0.1, 0, 40, 0.1, 40, '#7a2a34', { art: 'erde' }); b.zyl(0, 0, 0, 3.9, 0.34, '#c8323c', { seg: 40 }); b.zyl(0, 0.0, 0, 3.6, 0.37, '#e2b878', { seg: 40, art: 'erde' });
    for (let i = 0; i < 26; i++) { const w = i / 26 * PI * 2; b.kugel(3.76 * Math.cos(w), 0.36, 3.76 * Math.sin(w), 0.075, '#ffe08a', { art: 'licht', seg: 6 }); }
    for (let i = 0; i < 40; i++) { const w = PI + (i + 0.5) / 40 * PI * 1.0, x = 11 * Math.cos(w), z = 11 * Math.sin(w) * 0.9; h.kiste(x, 0, z, 0.98, 6.4, 0.12, i % 2 ? '#c8323c' : '#f6ead2', { dreh: [0, -w + PI / 2, 0], art: 'stoff' }); h.kiste(x * 0.55, 7.9, z * 0.55, 0.75, 0.1, 9.6, i % 2 ? '#c8323c' : '#f6ead2', { dreh: [0.36, -w + PI / 2, 0], art: 'stoff' }); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 19; i++) { const w = PI + (i + 0.5 + (r % 2) * 0.5) / 19.5 * PI, R = 5.6 + r * 1.1, x = R * Math.cos(w), z = R * Math.sin(w) * 0.9, y = 0.3 + r * 0.62; h.kiste(x, 0, z, 1.05, y, 0.8, ['#3a1626', '#4a1c2e'][r % 2], { dreh: [0, -w + PI / 2, 0] }); h.kiste(x, y, z, 0.42, 0.52, 0.3, ['#4a78b0', '#c85a4a', '#5a9a68', '#d8a03a', '#7a5aa0'][(i * 2 + r) % 5], { dreh: [0, -w + PI / 2, 0], rund: 0.08 }); h.kugel(x, y + 0.7, z, 0.19, ['#f0c8a0', '#c98f64', '#8a5a3c', '#f4d8b8'][(i * 3 + r) % 4]); }
    for (const x of [-4.3, 4.3]) b.zyl(x, 0, -1.6, 0.12, 8, '#e8d8b8'); b.lampe(-1.6, 3.4, 1.6, '#fff0c0', 14, 10); b.lampe(1.6, 3.4, 1.2, '#ffe0c0', 12, 10); b.lampe(0, 3.5, -4.5, '#ffb890', 9, 10);
  } },
  tempel: { plaetze: PLATZ, bauen(b, h, o) {
    draussen(b, h, o, { boden: '#a39a80', art: 'erde', ring: 'berge', weg: null, tufts: 46 }); h.kiste(0, 0, -1.2, 9, 0.05, 7, '#b8ad95', { art: 'stein' });
    for (const [x, z, y] of [[-3.0, -2.2, 3.2], [-1.35, -3.6, 3.2], [1.35, -3.6, 1.6], [3.0, -2.2, 3.2], [4.6, -3.4, 0.9], [-4.6, -3.6, 2.1]]) saeule(b, x, z, y); b.kiste(-2.2, 3.6, -2.9, 2.6, 0.34, 0.7, '#cfc6b2', { dreh: [0, 0.7, 0], art: 'stein' });
    b.bei(1.9, 0.3, -1.5, [0, 0.5, PI / 2], () => b.zyl(0, -0.9, 0, 0.3, 1.7, '#cfc6b2', { seg: 14, art: 'putz' })); for (let i = 0; i < 12; i++) b.kiste(-4 + i * 0.74, 0.02, -4.9 + 0.7 * streu(i), 0.72, 0.5 + 1.5 * streu(i * 2.3), 0.5, ['#a89d86', '#b5aa92', '#998f7a'][i % 3], { art: 'quader' });
    for (let i = 0; i < 9; i++) M.stein(b, (streu(i + 12) - 0.5) * 7, -0.9 - 2 * streu(i), 0.14 + 0.18 * streu(i + 3), '#a89d86'); for (const [x, z] of [[-3.7, -1.5], [3.8, -1.7], [-0.4, -4.3]]) M.busch(b, x, z, 0.55, '#6f8a48'); for (let i = 0; i < 6; i++) b.kugel(-3.1 + 0.16 * i, 1.0 + 0.36 * i, -1.9, 0.13, '#5f8a46', { art: 'laub' }); if (dunkel(o)) M.fackel(b, -1.35, 1.7, -3.2);
  } },
  schiffsdeck: { plaetze: PLATZ, bauen(b, h, o) {
    const n = dunkel(o); wasser(h, -3.2, n ? '#17345a' : '#2f7fa6'); wolken(h, o); h.kiste(0, -0.3, 0.6, 16, 0.3, 9, '#b07f4e', { art: 'dielen' }); h.kiste(0, -3.4, 0.6, 15.6, 3.1, 8.8, '#7a4c2e', { art: 'bretter' }); reling(b, -3.2, 14.4);
    b.zyl(-2.1, 0, -1.9, 0.2, 9.5, '#7a5236', { art: 'rinde' }); b.zyl(-4.9, 4.7, -1.9, 0.1, 5.6, '#7a5236', { dreh: [0, 0, -PI / 2] }); b.platte(-4.7, 1.9, -1.86, [[0, 0], [5.2, 0], [4.9, 2.7], [0.3, 2.7]], 0.05, '#f1e8d2', { art: 'stoff' }); // Mast und Segel
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.zyl(-2.1 + s * (0.3 + i * 0.32), 5.4 - i * 0.92, -2.2 - i * 0.16, 0.022, 1.0, '#d8c49a', { dreh: [0, 0, s * 0.33] });
    M.fass(b, 2.4, -2.2); M.fass(b, 3.1, -1.9, 0.9); M.kasten(b, 1.5, -2.5, 0.7, '#a8743f'); b.bei(3.6, 0.9, -2.9, [PI / 2, 0, 0], () => { b.ring(0, 0, 0, 0.52, 0.42, '#8a5a34', { seg: 18, tief: 0.09 }); }); for (let i = 0; i < 4; i++) b.zyl(3.6, 0.9 - 0.62, -2.82, 0.03, 1.24, '#8a5a34', { dreh: [0, 0, i * PI / 4] }); b.kugel(1.5, 0.1, -1.0, 0.3, '#c9b083', { sy: 0.34 }); if (n) M.laterne(b, 1.2, -2.7, 1);
  } },
  hochsee: { plaetze: [[-0.62, 0.2, 1, 0.8, 0.1], [0.62, 0.2, 1, -0.8, 0.1], [0, 0.35, 1, 0, 0.1]], bauen(b, h, o) {
    const n = dunkel(o); wasser(h, 0, n ? '#16325a' : '#2a769f'); wolken(h, o, 7, 11); for (let i = 0; i < 26; i++) h.kugel((streu(i) - 0.5) * 46, -0.62, -6 - 26 * streu(i + 7), 1.4 + 1.2 * streu(i + 3), n ? '#21456e' : '#3f8fb4', { sy: 0.55, sx: 1.9 }); for (let i = 0; i < 16; i++) h.kiste((streu(i + 31) - 0.5) * 30, 0.02, -4 - 16 * streu(i + 9), 1.1 + streu(i), 0.03, 0.09, '#e4f4f8');
    b.kiste(0, 0.02, 0.1, 3.4, 0.62, 1.35, '#a5623c', { art: 'bretter', oben: [1.16, 1.2] }); b.kiste(0, 0.52, 0.1, 3.3, 0.14, 1.2, '#6b4028', { art: 'bretter' }); b.kiste(0, 0.62, 0.82, 3.95, 0.12, 0.12, '#8a5232'); for (const x of [-0.62, 0.62]) b.kiste(x, 0.5, 0.1, 0.5, 0.12, 1.3, '#c08a52', { art: 'latten' });
  } },
  klippe: { plaetze: PLATZ, bauen(b, h, o) {
    const n = dunkel(o); wasser(h, -9, n ? '#17345a' : '#2f86b0'); wolken(h, o, 8, 9); h.kiste(0, -9, 0.9, 18, 9, 5.6, '#8f8574', { art: 'stein' }); h.kiste(0, -0.02, 0.9, 18.2, 0.06, 5.7, '#6f9a4c', { art: 'gras' });
    for (let i = 0; i < 15; i++) M.stein(b, -7 + i * 1.02, -1.75 - 0.24 * streu(i), 0.26 + 0.3 * streu(i + 4), ['#8f8574', '#a3988a', '#7d7466'][i % 3]); for (const [x, y] of [[-9, 6.5], [9.5, 5]]) { h.kiste(x, -9, -12, 7, y + 4, 9, '#857b6a', { art: 'stein' }); h.kiste(x, y - 5.02, -12, 7.2, 0.1, 9.2, '#6f9a4c', { art: 'gras' }); }
    M.gras(b, 60, 8, '#7fa84e', 2, 1.4); M.baum(b, 3.1, -0.9, 0.95, '#5f8f4a', 'tanne'); for (let i = 0; i < 12; i++) h.kugel(-14 + i * 2.6, -9, -6.4 - streu(i) * 2, 0.7 + 0.5 * streu(i), '#e4f4f8', { sy: 0.4 });
  } },
  himmel: { plaetze: PLATZ, bauen(b, h, o) {
    const f = o.zeit === 'nacht' ? '#8f9cc8' : o.zeit === 'abend' ? '#f6c8b4' : '#ffffff'; for (let i = 0; i < 26; i++) h.kugel(-30 + i * 2.4, -5.2 + 1.2 * streu(i), -9 - 16 * streu(i + 5), 3 + 2.4 * streu(i + 2), f, { sy: 0.62, sx: 1.35 }); for (let i = 0; i < 13; i++) M.wolke(h, (streu(i) - 0.5) * 60, -1 + 15 * streu(i + 4), -26 - 14 * streu(i + 8), 1 + 1.3 * streu(i + 9), f);
    for (let i = 0; i < 16; i++) b.kugel(-3.6 + (i % 8) * 1.02, -0.62 - 0.18 * streu(i), i < 8 ? 0.1 : -0.8, 0.66 + 0.18 * streu(i + 3), f, { sy: 0.78 }); // die Wolke, auf der man steht
  } },
};
// Ein Platz, der einem anderen gleicht, statt einer leeren weißen Bühne
export const WIE = { bahnsteig: 'bahnhof', konsulat: 'buero', flugplatz: 'flughafen', ruinen: 'tempel', schlachtfeld: 'tempel', flakstellung: 'tempel', jagdcockpit: 'himmel', bombercockpit: 'himmel', rumpfloch: 'himmel' };
