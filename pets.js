// Pets: Arten, Regeln und Laden (PETS) und ihr Bau in 3D (PETBAU). Neues Pet: unten in PETS.arten eintragen, in ART bauen und in umzug.js hinten an TIERE anhaengen.
window.PETS = (() => {
  const d = (id, de, en, preis, mehr) => ({ id, name: { de, en }, preis, ...mehr });
  const P = {
    AKTIV: 3, // so viele kommen hoechstens mit
    MAX: 10, STUFEN: [1, 3, 7], // ab diesen Leveln: Entwicklungsstufe 1, 2, 3
    // element geht an die Spiele: fire, water, leaf, wind, spark, star. namen: je Entwicklungsstufe
    arten: [
      { ...d('glimmi', 'Glimmi', 'Glimmi', 400), element: 'fire', namen: ['Glimmi', 'Glutto', 'Vulkaro'], farben: ['#c9492f', '#ff8a1f', '#ffdca6', '#ffc21f'], art: { de: 'Lavatier', en: 'Lava critter' } },
      { ...d('blubbo', 'Blubbo', 'Blubbo', 400), element: 'water', namen: ['Blubbo', 'Kiemo', 'Tidalux'], farben: ['#3fc4e8', '#ff7fb0', '#d9f8ff', '#1c7fc4'], art: { de: 'Wassermolch', en: 'Water newt' } },
      { ...d('moosel', 'Moosel', 'Moosel', 400), element: 'leaf', namen: ['Moosel', 'Blattix', 'Waldiro'], farben: ['#b98a5c', '#4fae3c', '#f6e3c4', '#ff6f8f'], art: { de: 'Blätterigel', en: 'Leaf hedgehog' } },
      { ...d('wolli', 'Wolli', 'Wolli', 400), element: 'wind', namen: ['Wolli', 'Bauschus', 'Sturmaro'], farben: ['#fbfdff', '#5f6fa8', '#cfe0f6', '#ffc94d'], art: { de: 'Wolkenschaf', en: 'Cloud lamb' } },
      { ...d('brumsel', 'Brumsel', 'Brumsel', 400), element: 'spark', namen: ['Brumsel', 'Zappix', 'Donnerix'], farben: ['#ffc71f', '#33304a', '#fff0b8', '#5ff0ff'], art: { de: 'Blitzkäfer', en: 'Lightning beetle' } },
      { ...d('luno', 'Luno', 'Luno', 400), element: 'star', namen: ['Luno', 'Eulux', 'Astralo'], farben: ['#4a4fb8', '#8f7bf0', '#e9e4ff', '#ffe27a'], art: { de: 'Sterneneule', en: 'Star owl' } },
    ],
    // ding: hilft in manchen Spielen (jedes Spiel entscheidet selbst). wert geht als item an die Spiele
    regale: [
      { id: 'pding', feld: 'd', name: { de: 'Gegenstände', en: 'Items' }, dinge: [d('ohne', 'Ohne', 'None', 0), d('keks', 'Herzkeks', 'Heart cookie', 150, { wert: 'heart', text: { de: 'Ein Herz mehr', en: 'One extra heart' } }), d('schild', 'Schutzschild', 'Shield', 250, { wert: 'shield', text: { de: 'Fängt den ersten Fehler ab', en: 'Blocks the first mistake' } }), d('sanduhr', 'Sanduhr', 'Hourglass', 200, { wert: 'time', text: { de: 'Mehr Zeit auf der Uhr', en: 'More time on the clock' } }), d('kraftstein', 'Kraftstein', 'Power stone', 300, { wert: 'power', text: { de: 'Stärkere Angriffe im Kampf', en: 'Stronger attacks in fights' } })] },
      { id: 'pschmuck', feld: 's', name: { de: 'Schmuck', en: 'Accessories' }, dinge: [d('ohne', 'Ohne', 'None', 0), d('schleife', 'Schleife', 'Bow', 60), d('partyhut', 'Partyhut', 'Party hat', 80), d('brille', 'Sonnenbrille', 'Sunglasses', 120), d('blumen', 'Blumenkranz', 'Flower crown', 150), d('zylinder', 'Zylinder', 'Top hat', 200), d('krone', 'Krönchen', 'Little crown', 500)] },
      { id: 'pfarbe', feld: 'f', name: { de: 'Farben', en: 'Colours' }, dinge: [d('ohne', 'Original', 'Original', 0), d('bonbon', 'Bonbon', 'Candy', 100, { farben: ['#ff9ccb', '#8fd8ff', '#fff3fa', '#ffe066'] }), d('eis', 'Eis', 'Ice', 150, { farben: ['#bfeaff', '#5fb4f0', '#f7fdff', '#e6faff'] }), d('nacht', 'Mitternacht', 'Midnight', 200, { farben: ['#2b2745', '#7a3ff0', '#c9bdf5', '#4dffd2'] }), d('gold', 'Gold', 'Gold', 450, { farben: ['#ffcf3d', '#e0901a', '#fff4c9', '#fff9e0'] })] },
    ],
    start: () => ({ l: 1, d: 'ohne', s: 'ohne', f: 'ohne' }),
    stufe: l => P.STUFEN.filter(x => l >= x).length,
    // Sterne werden nie ausgegeben: Jeder Stern gibt einmal Kraft. Von Level n auf n + 1 braucht ein Pet n Sternkraft.
    preis: l => l, gebraucht: l => l * (l - 1) / 2,
    finde: id => P.arten.find(a => a.id === id), ding: (r, id) => P.regale.find(x => x.id === r).dinge.find(x => x.id === id) || P.regale.find(x => x.id === r).dinge[0],
    name: (id, l) => P.finde(id).namen[P.stufe(l) - 1],
  };
  return P;
})();

// Bau der Pets aus denselben Grundformen wie die Figuren (figur.js). Boden bei y = 0, Blick nach +z.
window.PETBAU = ({ FE, THREE, Bau, box, zyl, keg, ico, kug, TAU }) => {
  const { sin, cos, PI, abs, max, min } = Math, INK = '#1d1a26', ring = (r, d, l = TAU) => new THREE.TorusGeometry(r, d, 7, 20, l), ton = (f, k) => '#' + new THREE.Color(f).multiplyScalar(k).getHexString();
  const halb = (r, s = 14) => new THREE.SphereGeometry(r, s, 7, 0, TAU, 0, PI / 2);
  // Grosse, freundliche Augen mit zwei Glanzpunkten. Sitzen auf einer Kugel mit Radius R
  const augen = (b, R, x = .4, y = .08, r = .15, iris = '#5a3b22') => { for (const s of [-1, 1]) { const px = s * x * R, py = y * R, pz = Math.sqrt(max(.01, R * R - px * px - py * py)) * .95, q = r * R / .5; b.add(kug(q * 1.12, 16, 12), '#fff', px, py, pz - q * .28, 0, s * .42, 0, .92, 1.1, .6).add(kug(q * .92, 16, 12), iris, px + s * q * .02, py - q * .02, pz - q * .06, 0, s * .4, 0, .88, 1.05, .56).add(kug(q * .74, 14, 10), INK, px + s * q * .03, py, pz + q * .15, 0, s * .4, 0, .88, 1.05, .55).add(kug(q * .26, 8, 6), '#fff', px + q * .26, py + q * .36, pz + q * .5).add(kug(q * .13, 6, 5), '#fff', px - q * .18, py - q * .32, pz + q * .52); } };
  const mund = (b, R, y = -.24, r = .1) => b.add(new THREE.TorusGeometry(r * R / .5, .02 * R / .5, 6, 12, PI), INK, 0, y * R, Math.sqrt(R * R - y * y * R * R) * .985, .22, 0, PI);
  const backen = (b, R, f = '#ff8f9c', x = .66, y = -.16) => { for (const s of [-1, 1]) b.add(kug(.1 * R / .5, 9, 7), f, s * x * R, y * R, R * .7, 0, s * .75, 0, 1.1, .7, .35); };
  const blatt = (b, f, x, y, z, rx, ry, rz, l, br = .5) => b.add(kug(.5, 8, 6), f, x, y, z, rx, ry, rz, l * br, l, l * .16);
  const stern = (r, dick = .08) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const w = PI / 2 + i / 10 * TAU, q = i % 2 ? r * .48 : r; s[i ? 'lineTo' : 'moveTo'](cos(w) * q, sin(w) * q); } return new THREE.ExtrudeGeometry(s, { depth: dick, bevelEnabled: false }); };
  const blitz = (r, dick = .06) => { const s = new THREE.Shape([[.1, 1], [-.5, -.1], [-.06, -.1], [-.2, -1], [.5, .22], [.06, .22]].map(([x, y]) => new THREE.Vector2(x * r, y * r))); return new THREE.ExtrudeGeometry(s, { depth: dick, bevelEnabled: false }); };
  const herz = r => { const s = new THREE.Shape(); for (let i = 0; i <= 28; i++) { const w = i / 28 * TAU, x = 16 * sin(w) ** 3 / 17 * r, y = (13 * cos(w) - 5 * cos(2 * w) - 2 * cos(3 * w) - cos(4 * w)) / 17 * r; s[i ? 'lineTo' : 'moveTo'](x, y); } return new THREE.ExtrudeGeometry(s, { depth: r * .4, bevelEnabled: false }); };

  // Jede Art fuellt o: leib, kopf, licht (leuchtet), klicht (Licht am Kopf), beine [[x, z, Bau, y]], fluegel, lebt (bewegte Teile). R = Kopfradius, ky/kz = Kopfmitte, hals = [y, z, Radius]
  const ART = {
    glimmi(o, s, [a, b2, c, d]) {
      const { leib: b, kopf: k, licht: l, klicht: kl } = o; Object.assign(o, { R: .43, ky: .98, kz: .14, hals: [.68, .12, .29] }); const H = ton(a, .36), M = ton(a, .55);
      b.add(kug(.42, 18, 14), a, 0, .5, -.04, 0, 0, 0, 1, 1, 1.04).add(kug(.33, 16, 12), c, 0, .45, .16, 0, 0, 0, 1, 1.05, .86); for (let i = 0; i < 3; i++) b.add(box(.36 - i * .05, .022, .05), ton(c, .84), 0, .32 + i * .12, .43 - abs(i - 1) * .02);
      // Panzerplatten mit gluehenden Fugen
      for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const w = PI * (1.12 + i / 4 * .76), h = .28 + r * .22, q = .44 - r * r * .035; b.add(ico(.145), i % 2 ? M : H, cos(w) * q, h, sin(w) * q - .04, i, r + i, 0, 1.05, .9, .7); } l.add(kug(.43, 16, 12), b2, 0, .5, -.075, 0, 0, 0, 1, 1, 1);
      k.add(kug(.43, 20, 16), a, 0, 0, 0, 0, 0, 0, 1.06, .96, 1).add(kug(.24, 14, 10), c, 0, -.14, .27, 0, 0, 0, 1.25, .78, .75).add(kug(.022, 6, 5), INK, -.05, -.06, .46).add(kug(.022, 6, 5), INK, .05, -.06, .46); augen(k, .43, .5, .16, .145, '#ff7a1f'); mund(k, .43, -.42, .09); backen(k, .43, b2, .82, -.12);
      const H2 = s > 1 ? '#f5e2c0' : H; for (const q of [-1, 1]) { k.add(keg(.1, .16 + s * .1, 8), H2, q * .29, .36 + s * .04, -.02, -.2, 0, -q * .5); if (s > 2) k.add(keg(.07, .24, 8), H2, q * .43, .16, -.08, -.2, 0, -q * 1.2); } for (let i = 0; i < 1 + s; i++) k.add(ico(.09), H, (i - s / 2) * .16, .41 - abs(i - s / 2) * .04, .02, i, i, 0);
      for (const q of [-1, 1]) { const B = Bau().add(zyl(.12, .14, .22, 10), a, 0, -.1, 0).add(kug(.145, 10, 8), a, 0, -.19, .04, 0, 0, 0, 1, .62, 1.25); for (const x of [-.07, 0, .07]) B.add(keg(.03, .07, 6), '#f5e2c0', x, -.2, .21, PI / 2); o.beine.push([q * .2, 0, B, .27]); o.arme.push([q * .38, .62, .14, Bau().add(kug(.1, 10, 8), a, q * .06, -.12, .05, .4, 0, q * .5, 1, 1.7, 1).add(kug(.09, 9, 7), H, q * .1, -.25, .1)]); }
      b.add(keg(.16, .55, 10), a, 0, .3, -.52, -1.9); flamme(o, 0, .42, -.8, .75 + s * .2, b2, d); if (s > 1) for (const q of [-1, 1]) b.add(ico(.17), H, q * .4, .74, -.02, 1, q, 0); if (s > 2) { b.add(zyl(.13, .27, .3, 10), H, 0, .84, -.3, -.5); flamme(o, 0, .98, -.4, 1.5, b2, d); for (const q of [-1, 1]) b.add(keg(.09, .32, 7), '#f5e2c0', q * .46, .88, -.04, 0, 0, -q * .7); }
    },
    blubbo(o, s, [a, b2, c, d]) {
      const { leib: b, kopf: k, licht: l, klicht: kl } = o; Object.assign(o, { R: .46, ky: .72, kz: .26, hals: [.52, .1, .27] });
      b.add(kug(.33, 18, 14), a, 0, .4, -.16, 0, 0, 0, .98, .94, 1.35).add(kug(.27, 16, 12), c, 0, .33, -.08, 0, 0, 0, 1, .9, 1.35);
      k.add(kug(.46, 22, 16), a, 0, 0, 0, 0, 0, 0, 1.18, .86, .95).add(kug(.36, 18, 12), c, 0, -.12, .12, 0, 0, 0, 1.22, .7, .92); augen(k, .46, .66, .16, .125, d); mund(k, .46, -.2, .14); backen(k, .46, b2, .86, -.1);
      // Kiemenbueschel
      for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const n = Bau(), L = .3 + s * .07 - abs(i - 1) * .04; n.add(kug(.5, 8, 6), b2, 0, L * .5, 0, 0, 0, 0, .11, L, .09); for (let j = 0; j < 4 + s; j++) for (const e of [-1, 1]) n.add(kug(.05, 6, 5), j % 2 ? b2 : ton(b2, 1.15), e * .06, L * (.3 + j * .14), 0, 0, 0, -e * .8, .55, 1.3, .5); o.lebt.push([n, 'kopf', [q * .44, .1 - i * .13 + .12, -.1], [-.35, 0, -q * (.7 + i * .42)], (m, t) => { m.rotation.z = -q * (.7 + i * .42 + sin(t * 2.2 + i) * .1); }]); }
      // Schwanz mit Flosse
      const S = Bau().add(kug(.2, 12, 9), a, 0, 0, -.22, 0, 0, 0, .75, .85, 1.9); for (let i = 0; i < 5; i++) blatt(S, i % 2 ? b2 : ton(a, .86), 0, .06, -.2 - i * .11, -1 - i * .16, PI / 2, 0, .34 + s * .07 - abs(i - 2) * .04, .55); o.lebt.push([S, 'leib', [0, .4, -.5], [.15, 0, 0], (m, t, lauf) => m.rotation.y = sin(t * (lauf ? 11 : 2.6)) * .4]);
      for (const q of [-1, 1]) for (const z of [.12, -.4]) { const B = Bau().add(kug(.1, 9, 7), a, 0, -.07, 0, 0, 0, 0, 1, 1.4, 1); for (const x of [-.05, 0, .05]) B.add(kug(.04, 6, 5), b2, x, -.17, .07, 0, 0, 0, .9, .6, 1.5); o.beine.push([q * .27, z, B, .2]); }
      if (s > 1) { for (let i = 0; i < 4; i++) blatt(b, b2, 0, .7 - i * .03, -.02 - i * .16, -.5 - i * .15, PI / 2, 0, .3 - i * .03, .6); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) l.add(kug(.045, 8, 6), '#c9fbff', q * .3, .46 - i * .02, .02 - i * .2, 0, 0, 0, .5, 1, 1); } if (s > 2) { for (let i = 0; i < 5; i++) kl.add(keg(.055, .26 - abs(i - 2) * .05, 6), '#a8f4ff', (i - 2) * .13, .46 - abs(i - 2) * .035, 0, 0, 0, -(i - 2) * .22); o.lebt.push([Bau().add(ring(.62, .035), '#9fefff', 0, 0, 0, PI / 2 + .2), 'leib', [0, .45, -.1], [0, 0, 0], (m, t) => { m.rotation.y = t; m.position.y = .45 + sin(t * 1.6) * .1; }, true]); for (const q of [-1, 1]) blatt(b, b2, q * .4, .44, -.1, .2, q * .6, -q * 1.2, .55, .5); }
    },
    moosel(o, s, [a, b2, c, d]) {
      const { leib: b, kopf: k } = o; Object.assign(o, { R: .38, ky: .62, kz: .32, hals: [.46, .2, .27] });
      b.add(kug(.42, 18, 14), a, 0, .46, -.1, 0, 0, 0, 1, .92, 1.12).add(kug(.32, 14, 10), c, 0, .36, .04, 0, 0, 0, 1, .85, 1.05); const N = 40 + s * 22, G = [b2, ton(b2, .8), ton(b2, 1.18)];
      for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 1.25, w = i * 2.39996, r = Math.sqrt(1 - y * y), x = cos(w) * r, z = sin(w) * r; if (z > .52 + y * .2) continue; blatt(b, G[i % 3], x * .43, .46 + y * .42, -.1 + z * .47, z * .9 - .75, 0, -x * 1.05, .27 + s * .035, .52); }
      k.add(kug(.38, 20, 14), c, 0, 0, 0, 0, 0, 0, 1.05, .95, 1).add(keg(.2, .3, 14), c, 0, -.09, .4, PI / 2).add(kug(.075, 10, 8), INK, 0, -.07, .55).add(kug(.02, 6, 5), '#fff', .02, -.04, .61); augen(k, .38, .5, .14, .145, '#4a7a2a'); backen(k, .38, d, .74, -.2); k.add(new THREE.TorusGeometry(.06, .015, 6, 10, PI), INK, 0, -.2, .4, .3, 0, PI);
      for (const q of [-1, 1]) k.add(kug(.12, 10, 8), a, q * .3, .26, -.03, 0, 0, 0, 1, 1.1, .6).add(kug(.075, 8, 6), d, q * .3, .26, .035, 0, 0, 0, 1, 1.1, .5); for (let i = 0; i < 13; i++) { const u = (i % 7 - 3) / 3, r = i > 6 ? 1 : 0; blatt(k, G[i % 3], u * .27, .32 - u * u * .08 + r * .02, .08 - r * .16, -.5 - r * .3, 0, -u * .9, .26 + s * .03, .5); }
      for (const q of [-1, 1]) for (const z of [.12, -.32]) o.beine.push([q * .23, z, Bau().add(zyl(.09, .1, .18, 9), a, 0, -.08, 0).add(kug(.11, 9, 7), ton(a, .75), 0, -.15, .03, 0, 0, 0, 1, .6, 1.2), .2]);
      const bluete = (z, x, y, zz, f, r = .07) => { for (let i = 0; i < 5; i++) { const w = i / 5 * TAU; z.add(kug(r, 7, 6), f, x + cos(w) * r * 1.1, y, zz + sin(w) * r * 1.1, 0, 0, 0, 1, .5, 1); } z.add(kug(r * .7, 7, 6), '#ffd02e', x, y + r * .4, zz); }; if (s < 2) bluete(k, .16, .47, .02, d, .06);
      if (s > 1) { for (const [x, y, z, h] of [[-.2, .9, -.2, 1], [.16, .93, -.32, .8], [.02, .86, -.5, .65]]) b.add(zyl(.045 * h, .06 * h, .2 * h, 8), '#fff4e0', x, y, z).add(halb(.14 * h), '#e8453c', x, y + .08 * h, z).add(kug(.03 * h, 6, 5), '#fff', x + .05 * h, y + .19 * h, z + .06 * h).add(kug(.024 * h, 6, 5), '#fff', x - .07 * h, y + .16 * h, z + .03 * h); }
      if (s > 2) { for (const q of [-1, 1]) { k.add(zyl(.03, .05, .4, 8), '#7a5230', q * .22, .5, -.06, 0, 0, -q * .4).add(zyl(.02, .035, .28, 7), '#7a5230', q * .38, .72, -.06, 0, 0, -q * .95).add(zyl(.02, .03, .26, 7), '#7a5230', q * .28, .78, -.06, 0, 0, q * .1); for (const [x, y] of [[.5, .8], [.44, .68], [.25, .94], [.33, .84], [.3, .6]]) blatt(k, G[1], q * x, y, -.05, .3, 0, -q * x * 2, .2, .6); bluete(k, q * .28, .92, -.02, d, .05); } }
    },
    wolli(o, s, [a, b2, c, d]) {
      const { leib: b, kopf: k, licht: l } = o; Object.assign(o, { R: .33, ky: .84, kz: .42, hals: [.66, .3, .25] }); const N = 20 + s * 7;
      b.add(kug(.42, 16, 12), a, 0, .6, -.08, 0, 0, 0, 1, .92, 1.15); for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 1.75, w = i * 2.39996, r = Math.sqrt(1 - y * y); b.add(kug(.17 + (i % 3) * .025, 12, 9), i % 4 ? a : c, cos(w) * r * .39, .6 + y * .34, -.08 + sin(w) * r * .46); }
      k.add(kug(.33, 18, 14), b2, 0, 0, 0, 0, 0, 0, 1, 1.05, 1).add(kug(.2, 14, 10), ton(b2, 1.35), 0, -.13, .18, 0, 0, 0, 1.15, .8, .8).add(kug(.035, 7, 6), '#ff9fb8', 0, -.07, .345, 0, 0, 0, 1.4, .8, .7); augen(k, .33, .5, .16, .155, '#ffb01f'); k.add(new THREE.TorusGeometry(.055, .013, 6, 10, PI), INK, 0, -.16, .34, .25, 0, PI);
      for (let i = 0; i < 9; i++) { const w = i / 8 * PI, r = i % 2 ? .13 : .16; k.add(kug(r, 11, 8), i % 3 ? a : c, cos(w) * .27, .2 + sin(w) * .13, -.04 + (i % 2) * .07); } k.add(kug(.17, 11, 8), a, 0, .34, .08); for (const q of [-1, 1]) k.add(kug(.12, 10, 8), b2, q * .39, .03, -.04, 0, 0, q * -.35 - q * .3, 1.35, .6, .5).add(kug(.075, 8, 6), '#ff9fb8', q * .4, .025, .0, 0, 0, q * -.65, 1.3, .5, .45);
      // Hoerner: schnecken sich mit jeder Stufe weiter ein
      for (const q of [-1, 1]) { const n = 5 + s * 5; for (let i = 0; i < n; i++) { const u = i / (n - 1), w = u * (1.6 + s * 1.3), r = .19 * (1 - u * .45) * (.8 + s * .16); k.add(kug(.075 * (1 - u * .62) * (.85 + s * .13), 9, 7), i % 2 ? d : ton(d, .82), q * (.3 + u * .11), .13 + sin(w + .6) * r, -.12 - cos(w + .6) * r); } }
      for (const q of [-1, 1]) for (const z of [.17, -.33]) o.beine.push([q * .2, z, Bau().add(zyl(.075, .065, .3, 9), b2, 0, -.13, 0).add(zyl(.085, .095, .09, 9), INK, 0, -.27, .01), .32]);
      const S = Bau(); for (let i = 0; i < 3; i++) S.add(kug(.12 - i * .02, 9, 7), a, 0, i * .07, -i * .07); o.lebt.push([S, 'leib', [0, .72, -.62], [0, 0, 0], (m, t) => m.rotation.z = sin(t * 7) * .22]);
      if (s > 1) for (const q of [-1, 1]) { const F = Bau(); for (let i = 0; i < 4; i++) F.add(kug(.15, 10, 8), i % 2 ? c : a, q * (.1 + i * .13), .05 + i * .06 - (i > 2 ? .04 : 0), -.02 * i, 0, 0, q * .4, 1.4 - i * .12, .62, .4); o.fluegel.push([q, [q * .36, .82, -.12], F]); } if (s > 2) { for (const [x, y, z, r] of [[-.46, .62, .06, .3], [.46, .62, .06, -.3], [0, .5, -.66, 0]]) l.add(blitz(.17), '#ffe14d', x, y, z, 0, x ? x * 3 : PI, r); for (let i = 0; i < 9; i++) { const w = PI * (.06 + i / 8 * .88); k.add(kug(.15, 11, 8), i % 2 ? c : '#9fb4dc', cos(w) * .38, .02 + sin(w) * .42, -.22); } }
    },
    brumsel(o, s, [a, b2, c, d]) {
      const { leib: b, kopf: k, licht: l, klicht: kl } = o; Object.assign(o, { R: .38, ky: .84, kz: .3, hals: [.66, .16, .27], schwebt: .14 });
      b.add(kug(.4, 18, 14), a, 0, .6, -.16, .25, 0, 0, 1, .95, 1.2); for (let i = 0; i < 2 + (s > 1); i++) b.add(ring(.385 - i * i * .035, .055), b2, 0, .56 - i * .035, -.14 - i * .17, .25); b.add(kug(.29, 14, 10), c, 0, .5, .02, 0, 0, 0, 1, .9, .9); l.add(kug(.2, 14, 10), d, 0, .47, -.58, 0, 0, 0, 1, .95, 1);
      k.add(kug(.38, 20, 14), b2, 0, 0, 0, 0, 0, 0, 1.06, .95, 1).add(kug(.31, 18, 12), c, 0, -.05, .13, 0, 0, 0, 1.08, .9, .88); augen(k, .4, .52, .1, .155, '#1aa7c4'); mund(k, .405, -.32, .08); backen(k, .4, '#ffa53d', .78, -.18);
      for (const q of [-1, 1]) { const n = Bau(), m = Bau(); n.add(zyl(.02, .028, .3, 6), b2, 0, .14, 0, .12, 0, -q * .12); m.add(kug(.075, 10, 8), d, q * .02, .31, .03); if (s > 1) m.add(blitz(.13, .04), '#fff27a', q * .02, .42, .02); const lebt = (z, t) => z.rotation.z = -q * (.45 + sin(t * 3 + q) * .1); o.lebt.push([n, 'kopf', [q * .16, .31, 0], [.1, 0, -q * .45], lebt], [m, 'kopf', [q * .16, .31, 0], [.1, 0, -q * .45], lebt, true]); }
      // Horn waechst mit
      if (s > 1) for (let i = 0; i < 6 + s * 2; i++) { const u = i / (5 + s * 2); k.add(kug(.09 * (1 - u * .55), 9, 7), i % 2 ? b2 : ton(b2, 1.5), 0, .3 + sin(u * 1.7) * .2 * s, .2 + u * .2 * s); } if (s > 2) { for (const q of [-1, 1]) k.add(keg(.055, .3, 8), ton(b2, 1.5), q * .09, .74, .72, .9, 0, -q * .7); for (const q of [-1, 1]) { b.add(kug(.4, 16, 12), b2, q * .13, .76, -.24, .35, q * .2, q * .5, .72, .45, 1.15); l.add(blitz(.2, .05), d, q * .24, .95, -.12, -1.1, q * .3, 0); } }
      for (const q of [-1, 1]) { const F = Bau(); F.add(kug(.5, 12, 9), '#dff8ff', q * .34, .12, -.06, 0, 0, q * .35, .75, .36 + s * .03, .05).add(kug(.5, 12, 9), '#c4efff', q * .25, -.08, -.1, 0, 0, -q * .15, .52, .26, .05); o.fluegel.push([q, [q * .14, .94, -.2], F, 26]); for (const z of [.16, -.08, -.3]) o.beine.push([q * .24, z, Bau().add(zyl(.035, .03, .16, 7), b2, 0, -.06, 0).add(kug(.05, 7, 6), b2, 0, -.15, .02), .32]); }
    },
    luno(o, s, [a, b2, c, d]) {
      const { leib: b, kopf: k, licht: l, klicht: kl } = o; Object.assign(o, { R: .45, ky: .95, kz: .05, hals: [.68, .06, .32] });
      b.add(kug(.39, 18, 14), a, 0, .47, 0, 0, 0, 0, 1, 1.12, .95).add(kug(.31, 16, 12), c, 0, .43, .13, 0, 0, 0, 1, 1.12, .85); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r % 2; i++) b.add(kug(.06, 7, 6), b2, (i - (3 - r % 2) / 2) * .14, .29 + r * .13, .385 - abs(r - 1) * .015 - abs(i - (3 - r % 2) / 2) * .035, .3, 0, 0, .75, 1, .35);
      k.add(kug(.45, 22, 16), a, 0, 0, 0, 0, 0, 0, 1.08, .93, .95); for (const q of [-1, 1]) { k.add(kug(.25, 16, 12), c, q * .18, .01, .26, 0, q * .3, 0, 1, 1.05, .65); for (let i = 0; i < 10; i++) { const w = i / 10 * TAU; k.add(kug(.045, 6, 5), b2, q * .19 + cos(w) * .24, .01 + sin(w) * .25, .345 - cos(w) * q * .07, 0, 0, w, 1.2, .7, .5); } for (let i = 0; i < 1 + s; i++) blatt(k, i % 2 ? b2 : a, q * (.3 + i * .05), .42 + i * .035, -.02 - i * .05, -.15, 0, -q * (.45 + i * .16), .3 + s * .06, .42); } augen(k, .47, .42, .02, .2, '#ffb01f'); k.add(keg(.07, .16, 8), '#ff9d2e', 0, -.1, .5, PI - .45);
      kl.add(ring(.09, .028, PI * 1.25), d, 0, .27, .37, -.45, 0, .55); for (const q of [-1, 1]) { const F = Bau(); for (let i = 0; i < 4 + s; i++) blatt(F, i % 2 ? b2 : a, q * (.05 + i * .035), -.16 - i * .035, -.02 - i * .035, .1 + i * .08, q * .3, q * (.25 + i * .05), .5 + s * .05 - i * .035, .42); F.add(kug(.13, 10, 8), a, q * .03, 0, 0, 0, 0, 0, .8, 1, 1); o.fluegel.push([q, [q * .36, .7, 0], F, 0]); o.beine.push([q * .15, .06, [-1, 0, 1].reduce((B, x) => B.add(kug(.05, 7, 6), '#ff9d2e', x * .055, -.07, .07 + (x ? 0 : .03), 0, 0, 0, .8, .7, 1.6), Bau().add(zyl(.04, .04, .1, 7), '#ff9d2e', 0, -.02, 0)), .1]); }
      for (let i = 0; i < 3; i++) blatt(b, i % 2 ? b2 : a, (i - 1) * .12, .22, -.38, 1.15, 0, (i - 1) * .4, .36, .5); for (let i = 0; i < 6 + s * 4; i++) { const w = PI * (1.1 + (i * .618 % 1) * .8), y = .25 + (i * .37 % 1) * .5; l.add(kug(.018 + (i % 3) * .007, 6, 5), '#fff6c9', cos(w) * .4, y, sin(w) * .385); }
      if (s > 1) { for (let i = 0; i < 9; i++) { const w = PI * (1 + i / 8); blatt(b, i % 2 ? b2 : ton(a, .8), cos(w) * .34, .7, sin(w) * .3, -.5 * abs(sin(w)) - .2, 0, cos(w) * -.6, .32, .55); } kl.add(stern(.1), d, 0, .3, .37, -.4); } if (s > 2) { const n = Bau(); for (let i = 0; i < 6; i++) { const w = i / 6 * TAU; n.add(stern(i % 2 ? .07 : .11, .05), i % 2 ? '#fff6c9' : d, cos(w) * .68, 0, sin(w) * .68, 0, -w + PI / 2, 0); } n.add(ring(.68, .012), d, 0, 0, 0, PI / 2); o.lebt.push([n, 'kopf', [0, .42, -.05], [.22, 0, -.12], (m, t) => m.rotation.y = t * .8, true]); }
    },
  };
  // Flamme aus drei Zungen, flackert
  const flamme = (o, x, y, z, g, aussen, innen) => { const n = Bau(); n.add(kug(.13, 10, 8), aussen, 0, .1, 0).add(keg(.125, .34, 9), aussen, 0, .28, 0).add(keg(.07, .22, 8), aussen, -.09, .2, 0, 0, 0, .35).add(keg(.07, .2, 8), aussen, .09, .19, .02, 0, 0, -.35).add(kug(.08, 9, 7), innen, 0, .08, .075).add(keg(.075, .2, 8), innen, 0, .19, .07); o.lebt.push([n, 'leib', [x, y, z], [0, 0, 0], (m, t) => { m.scale.set(g * (1 + sin(t * 13 + x) * .06), g * (1 + sin(t * 17 + y) * .13), g); m.rotation.z = sin(t * 7) * .1; }, true]); };

  // Schmuck am Kopf, fuer Radius .5 gebaut
  const SCHMUCK = {
    schleife(b) { for (const s of [-1, 1]) b.add(kug(.19, 10, 8), '#ff4d8f', .26 + s * .17, .47, .1, 0, 0, s * .35 - .4, 1.15, .8, .45).add(kug(.1, 8, 6), '#d92f6e', .26 + s * .17, .47, .17, 0, 0, s * .35 - .4, 1.1, .6, .4); b.add(kug(.085, 9, 7), '#d92f6e', .26, .47, .17); },
    partyhut(b) { b.add(keg(.27, .62, 16), '#27b5d9', 0, .73, 0, -.06).add(kug(.1, 10, 8), '#ffd02e', 0, 1.06, -.02); for (let i = 0; i < 9; i++) { const w = i * 2.4, u = i / 9; b.add(kug(.036, 7, 6), ['#ff4d5e', '#ffd02e', '#fff'][i % 3], cos(w) * .24 * (1 - u * .8), .5 + u * .46, sin(w) * .24 * (1 - u * .8)); } b.add(ring(.27, .04), '#ff4d5e', 0, .45, 0, PI / 2); },
    brille(b) { for (const s of [-1, 1]) b.add(kug(.18, 14, 10), '#15131c', s * .2, .09, .47, 0, s * .32, 0, 1.12, .86, .3).add(box(.09, .025, .01), '#8fd8ff', s * .2 - .04, .16, .53, 0, s * .3, .5).add(box(.03, .04, .5), '#15131c', s * .44, .12, .22, 0, -s * .22); b.add(box(.12, .045, .05), '#15131c', 0, .13, .52); },
    blumen(b) { for (let i = 0; i < 9; i++) { const w = i / 9 * TAU, x = cos(w) * .41, z = sin(w) * .4, f = ['#ff6f8f', '#fff', '#ffb31f'][i % 3]; for (let k = 0; k < 5; k++) b.add(kug(.055, 7, 6), f, x + cos(k / 5 * TAU) * .065, .37 + sin(k / 5 * TAU) * .065, z + (z > 0 ? .03 : -.03)); b.add(kug(.045, 7, 6), '#ffd02e', x * 1.1, .37, z * 1.12); } b.add(ring(.4, .045), '#4fae3c', 0, .35, 0, PI / 2); },
    zylinder(b) { b.add(zyl(.43, .43, .05, 22), '#26242c', 0, .44, 0, -.08, 0, -.1).add(zyl(.31, .27, .44, 20), '#26242c', .02, .66, -.02, -.08, 0, -.1).add(zyl(.283, .283, .09, 20), '#e8304f', .01, .52, -.01, -.08, 0, -.1); },
    krone(b) { b.add(zyl(.29, .26, .14, 18), '#ffc21f', 0, .5, 0); for (let i = 0; i < 6; i++) { const w = i / 6 * TAU + .52; b.add(keg(.09, .2, 6), '#ffc21f', cos(w) * .25, .64, sin(w) * .25).add(kug(.045, 8, 6), i % 2 ? '#e8304f' : '#27b5d9', cos(w) * .25, .76, sin(w) * .25); } },
  };
  // Gegenstaende haengen als Anhaenger am Halsband
  const DING = {
    keks(b) { b.add(herz(.13), '#d9964a', 0, 0, 0).add(kug(.018, 6, 5), '#5a3018', -.04, .03, .055).add(kug(.018, 6, 5), '#5a3018', .045, .02, .055).add(kug(.018, 6, 5), '#5a3018', 0, -.05, .055); },
    schild(b) { b.add(zyl(.135, .135, .04, 20), '#c9d6e6', 0, 0, 0, PI / 2).add(zyl(.105, .105, .055, 20), '#2b6fe0', 0, 0, 0, PI / 2).add(stern(.07, .03), '#ffd02e', 0, 0, .025); },
    sanduhr(b) { b.add(zyl(.09, .09, .03, 12), '#a8682e', 0, .12, 0).add(zyl(.09, .09, .03, 12), '#a8682e', 0, -.12, 0).add(keg(.075, .12, 12), '#ffe9b0', 0, .055, 0, PI).add(keg(.075, .12, 12), '#ffd27a', 0, -.055, 0); },
    kraftstein(b, l) { l.add(new THREE.OctahedronGeometry(.13), '#ff3d6b', 0, 0, 0, 0, .4, 0, .85, 1.15, .7); b.add(ring(.09, .02), '#ffc21f', 0, .1, 0, PI / 2); },
  };
  const BAND = { keks: '#ff6f8f', schild: '#2b6fe0', sanduhr: '#a8682e', kraftstein: '#7a1f4a' }, GR = [0, .82, 1, 1.2];

  // p: { id, l Level, d Gegenstand, s Schmuck, f Farbe }
  function baue(p) {
    const art = PETS.finde(p.id) || PETS.arten[0], s = PETS.stufe(p.l || 1), farben = PETS.ding('pfarbe', p.f).farben || art.farben, o = { leib: Bau(), kopf: Bau(), licht: Bau(), klicht: Bau(), beine: [], arme: [], fluegel: [], lebt: [], schwebt: 0 };
    ART[art.id](o, s, farben); const g = new THREE.Group(), alles = new THREE.Group(), leib = new THREE.Group(), kopf = new THREE.Group(); alles.scale.setScalar(GR[s]); g.add(alles); alles.add(leib);
    const kh = Bau(), khl = Bau(), sch = Bau(); SCHMUCK[p.s]?.(sch); kopf.position.set(0, o.ky, o.kz); leib.add(kopf);
    if (DING[p.d]) { const [y, z, r] = o.hals; kh.add(ring(r, .035), BAND[p.d], 0, y, z, PI / 2 + .2); const a = Bau(), al = Bau(); DING[p.d](a, al); const n = new THREE.Group(); n.add(a.netz(), al.netz(true)); n.position.set(0, y - .14, z + r + .1); leib.add(n); }
    leib.add(o.leib.netz(), o.licht.netz(true), kh.netz()); kopf.add(o.kopf.netz(), o.klicht.netz(true)); if (SCHMUCK[p.s]) { const n = sch.netz(); n.scale.setScalar(o.R / .46); kopf.add(n); } kopf.traverse(n => n.receiveShadow = false);
    const beine = o.beine.map(([x, z, B, y]) => { const n = B.netz(); n.position.set(x, y, z); leib.add(n); return n; }), arme = o.arme.map(([x, y, z, B]) => { const n = B.netz(); n.position.set(x, y, z); leib.add(n); return n; });
    const fl = o.fluegel.map(([q, w, B, tempo]) => { const n = B.netz(); n.position.set(...w); leib.add(n); return [n, q, tempo ?? 6]; }), lebt = o.lebt.map(([B, wo, w, r, f, licht]) => { const n = B.netz(licht); n.position.set(...w); n.rotation.set(...r); (wo === 'kopf' ? kopf : leib).add(n); return [n, f]; });
    return { g, stufe: s, hoch: (o.ky + o.R) * GR[s], farben,
      // pose: '', walk, jump, cheer, hurt, attack
      tick(t, lauf, pose) {
        const w = lauf ? t * 13 : 0, fliegt = o.schwebt || 0; leib.position.set(0, fliegt + (fliegt ? sin(t * 3) * .05 : 0) + (lauf ? abs(sin(w)) * .1 : 0), 0); leib.rotation.set(0, 0, 0); leib.scale.set(1, 1 + sin(t * 2.6) * .012, 1); kopf.rotation.set(0, lauf ? 0 : sin(t * .8) * .16, lauf ? 0 : sin(t * 1.1) * .05);
        beine.forEach((n, i) => { const v = (beine.length > 2 ? [0, 1, 1, 0, 0, 1][i] : i) ? 1 : -1; n.rotation.x = lauf ? sin(w) * v * .75 : 0; }); arme.forEach((n, i) => n.rotation.set(lauf ? sin(w) * (i ? -1 : 1) * .6 : 0, 0, 0));
        fl.forEach(([n, q, v]) => n.rotation.set(0, v ? -q * (.25 + sin(t * (lauf ? v * 1.5 : v)) * .35) : 0, 0));
        if (pose === 'cheer') { const h = abs(sin(t * 6)); leib.position.y += h * .5; leib.scale.set(1.06 - h * .1, .92 + h * .14, 1.06 - h * .1); arme.forEach((n, i) => n.rotation.z = (i ? 1 : -1) * 2.1); fl.forEach(([n, q]) => n.rotation.z = q * (.5 + h * .7)); kopf.rotation.x = -.18; beine.forEach((n, i) => n.rotation.x = (i % 2 ? .5 : -.5) * h); }
        if (pose === 'jump') { leib.position.y += .45; leib.rotation.x = -.22; beine.forEach((n, i) => n.rotation.x = beine.length > 2 && i % 2 || beine.length === 2 && i ? .8 : -.7); arme.forEach((n, i) => n.rotation.z = (i ? 1 : -1) * 1.7); fl.forEach(([n, q]) => n.rotation.z = q * .9); }
        if (pose === 'attack') { leib.position.z += .22; leib.position.y += .1; leib.rotation.x = .26; kopf.rotation.x = -.3; beine.forEach((n, i) => n.rotation.x = i < beine.length / 2 ? -.6 : .6); arme.forEach(n => n.rotation.x = -1.5); fl.forEach(([n, q]) => n.rotation.z = q * 1.05); }
        if (pose === 'hurt') { leib.rotation.x = -.26; leib.position.z -= .16; leib.scale.set(1.08, .88, 1.04); kopf.rotation.set(.32, .22, .2); arme.forEach(n => n.rotation.x = -.8); }
        lebt.forEach(([n, f]) => f(n, t, lauf));
      } };
  }
  return { baue, teile: { THREE, Bau, box, zyl, keg, ico, kug, ring, augen, mund, stern, blitz, blatt } }; // teile: auch fuer die Monster der Arena (spiele-quellen/monster-malen.js)
};
