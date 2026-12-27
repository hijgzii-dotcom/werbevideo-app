// Die Looks der gezeichneten Figurenfilme: Linie, Haut, Augen, Licht und Untertitel. Vorbild war jeweils nur die Machart, Figuren und Geschichten sind eigene.
export const LOOKS = {
  // Flache weiße Rundköpfe, dünne Linie, gedeckte Farben, Karten von oben
  flach: { linie: 6.5, linienFarbe: '#17141c', haut: 'weiss', augen: 'kreis', schatten: 0.55, brauen: 1, arm: 28, bein: 33, hand: 16, kopfGr: 1, vignette: 0.42, schrift: 'WvaFilm', dicke: 800, gross: 78, betont: '#ff3b3b', rand: 22 },
  // Dicke Linie, bunte Rundköpfe, große Augen, dünne schwarze Glieder, graue Kulisse mit Strichen
  bunt: { linie: 9, linienFarbe: '#121016', haut: 'bunt', augen: 'gross', schatten: 0.7, brauen: 0.9, arm: 15, bein: 15, hand: 17, handFarbe: '#121016', kopfGr: 1.12, weicheArme: true, vignette: 0.5, schrift: 'WvaKomik', dicke: 400, gross: 104, betont: '#8dff2a', rand: 16, versal: true, kursiv: true },
  // Grusel und Spannung: Hautfarbe, weiche Verläufe, dunkle Räume
  dunkel: { linie: 7, linienFarbe: '#24141a', haut: 'echt', augen: 'kreis', schatten: 1, brauen: 1.5, arm: 36, bein: 40, hand: 17, kopfGr: 0.98, nase: true, vignette: 0.85, schrift: 'WvaOswald', dicke: 700, gross: 92, betont: '#ff2d37', rand: 20, versal: true },
  // 3D-Welten: Klötzchen-Menschen, Würfelwelt, große eckige Köpfe. Die Werte hier gelten für Untertitel und gemalte Zettel
  klotz: { welt: 'klotz', linie: 6, linienFarbe: '#17141c', haut: 'echt', augen: 'kreis', schatten: 0.5, brauen: 1.2, arm: 30, bein: 34, hand: 16, kopfGr: 1, vignette: 0.3, schrift: 'WvaFilm', dicke: 900, gross: 92, betont: '#ffd23f', rand: 22, versal: true, woerter: 1, hoehe: 1330 },
  wuerfel: { welt: 'wuerfel', linie: 6, linienFarbe: '#17141c', haut: 'echt', augen: 'kreis', schatten: 0.5, brauen: 1.2, arm: 30, bein: 34, hand: 16, kopfGr: 1, vignette: 0.22, schrift: 'WvaPixel', dicke: 600, gross: 118, betont: '#ffe14a', klein: true, versatz: 9, woerter: 1, hoehe: 1330 },
  lowpoly: { welt: 'lowpoly', linie: 6, linienFarbe: '#17141c', haut: 'echt', augen: 'kreis', schatten: 0.5, brauen: 1.2, arm: 30, bein: 34, hand: 16, kopfGr: 1, vignette: 0.12, schrift: 'WvaFilm', dicke: 900, gross: 84, betont: '#ffdf2e', rand: 20 },
};
export const HAUT = { weiss: ['#ffffff'], bunt: ['#ffffff', '#ffd92e', '#ffffff', '#ff9f45', '#8ed6ff', '#ff9fc0', '#b6e36a'], echt: ['#f0c49b', '#e0a878', '#c98a5b', '#8d5a3a', '#f6d3b3', '#6b4430'] };
