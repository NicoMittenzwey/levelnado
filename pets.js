// Pets: species, rules and shop (PETS) and how they are built in 3D (PET_BUILD). New pet: add it to the list of species in PETS below, build it here and append it to the end of ANIMALS in transfer.js.
window.PETS = (() => {
  const d = (id, de, en, price, more) => ({ id, name: { de, en }, price, ...more });
  const P = {
    ACTIVE: 3, // at most this many come along
    MAX: 10, STAGES: [1, 3, 7], // from these levels on: evolution stages 1, 2, 3
    // element is passed to the games: fire, water, leaf, wind, spark, star. One name per evolution stage
    kinds: [
      { ...d('glimmi', 'Glimmi', 'Glimmi', 400), element: 'fire', names: ['Glimmi', 'Glutto', 'Vulkaro'], colors: ['#c9492f', '#ff8a1f', '#ffdca6', '#ffc21f'], kind: { de: 'Lavatier', en: 'Lava critter' } },
      { ...d('blubbo', 'Blubbo', 'Blubbo', 400), element: 'water', names: ['Blubbo', 'Kiemo', 'Tidalux'], colors: ['#3fc4e8', '#ff7fb0', '#d9f8ff', '#1c7fc4'], kind: { de: 'Wassermolch', en: 'Water newt' } },
      { ...d('moosel', 'Moosel', 'Moosel', 400), element: 'leaf', names: ['Moosel', 'Blattix', 'Waldiro'], colors: ['#b98a5c', '#4fae3c', '#f6e3c4', '#ff6f8f'], kind: { de: 'Blätterigel', en: 'Leaf hedgehog' } },
      { ...d('wolli', 'Wolli', 'Wolli', 400), element: 'wind', names: ['Wolli', 'Bauschus', 'Sturmaro'], colors: ['#fbfdff', '#5f6fa8', '#cfe0f6', '#ffc94d'], kind: { de: 'Wolkenschaf', en: 'Cloud lamb' } },
      { ...d('brumsel', 'Brumsel', 'Brumsel', 400), element: 'spark', names: ['Brumsel', 'Zappix', 'Donnerix'], colors: ['#ffc71f', '#33304a', '#fff0b8', '#5ff0ff'], kind: { de: 'Blitzkäfer', en: 'Lightning beetle' } },
      { ...d('luno', 'Luno', 'Luno', 400), element: 'star', names: ['Luno', 'Eulux', 'Astralo'], colors: ['#4a4fb8', '#8f7bf0', '#e9e4ff', '#ffe27a'], kind: { de: 'Sterneneule', en: 'Star owl' } },
    ],
    // Items help in some games (every game decides for itself). The value is passed to the games as item
    shelves: [
      { id: 'pitem', field: 'd', name: { de: 'Gegenstände', en: 'Items' }, items: [d('without', 'Ohne', 'None', 0), d('cookie', 'Herzkeks', 'Heart cookie', 150, { value: 'heart', text: { de: 'Ein Herz mehr', en: 'One extra heart' } }), d('shield', 'Schutzschild', 'Shield', 250, { value: 'shield', text: { de: 'Fängt den ersten Fehler ab', en: 'Blocks the first mistake' } }), d('hourglass', 'Sanduhr', 'Hourglass', 200, { value: 'time', text: { de: 'Mehr Zeit auf der Uhr', en: 'More time on the clock' } }), d('powerStone', 'Kraftstein', 'Power stone', 300, { value: 'power', text: { de: 'Stärkere Angriffe im Kampf', en: 'Stronger attacks in fights' } })] },
      { id: 'pjewelry', field: 's', name: { de: 'Schmuck', en: 'Accessories' }, items: [d('without', 'Ohne', 'None', 0), d('ribbon', 'Schleife', 'Bow', 60), d('partyhat', 'Partyhut', 'Party hat', 80), d('glasses', 'Sonnenbrille', 'Sunglasses', 120), d('flowers', 'Blumenkranz', 'Flower crown', 150), d('topHat', 'Zylinder', 'Top hat', 200), d('crown', 'Krönchen', 'Little crown', 500)] },
      { id: 'pcolor', field: 'f', name: { de: 'Farben', en: 'Colours' }, items: [d('without', 'Original', 'Original', 0), d('candy', 'Bonbon', 'Candy', 100, { colors: ['#ff9ccb', '#8fd8ff', '#fff3fa', '#ffe066'] }), d('ice', 'Eis', 'Ice', 150, { colors: ['#bfeaff', '#5fb4f0', '#f7fdff', '#e6faff'] }), d('night', 'Mitternacht', 'Midnight', 200, { colors: ['#2b2745', '#7a3ff0', '#c9bdf5', '#4dffd2'] }), d('gold', 'Gold', 'Gold', 450, { colors: ['#ffcf3d', '#e0901a', '#fff4c9', '#fff9e0'] })] },
    ],
    start: () => ({ l: 1, d: 'without', s: 'without', f: 'without' }),
    stage: l => P.STAGES.filter(x => l >= x).length,
    // Stars are never spent: every star gives power once. From level n to n + 1 a pet needs n star power.
    price: l => l, used: l => l * (l - 1) / 2,
    find: id => P.kinds.find(a => a.id === id), item: (r, id) => P.shelves.find(x => x.id === r).items.find(x => x.id === id) || P.shelves.find(x => x.id === r).items[0],
    name: (id, l) => P.find(id).names[P.stage(l) - 1],
  };
  return P;
})();

// Pets are built from the same basic shapes as the characters (character.js). Ground at y = 0, facing +z.
window.PET_BUILD = ({ FE, THREE, Builder, box, cyl, cone, ico, ballAt, TAU }) => {
  const { sin, cos, PI, abs, max, min } = Math, INK = '#1d1a26', ring = (r, d, l = TAU) => new THREE.TorusGeometry(r, d, 7, 20, l), sound = (f, k) => '#' + new THREE.Color(f).multiplyScalar(k).getHexString();
  const half = (r, s = 14) => new THREE.SphereGeometry(r, s, 7, 0, TAU, 0, PI / 2);
  // Big, friendly eyes with two highlights. They sit on a sphere with radius R
  const eyes = (b, R, x = .4, y = .08, r = .15, iris = '#5a3b22') => { for (const s of [-1, 1]) { const px = s * x * R, py = y * R, pz = Math.sqrt(max(.01, R * R - px * px - py * py)) * .95, q = r * R / .5; b.add(ballAt(q * 1.12, 16, 12), '#fff', px, py, pz - q * .28, 0, s * .42, 0, .92, 1.1, .6).add(ballAt(q * .92, 16, 12), iris, px + s * q * .02, py - q * .02, pz - q * .06, 0, s * .4, 0, .88, 1.05, .56).add(ballAt(q * .74, 14, 10), INK, px + s * q * .03, py, pz + q * .15, 0, s * .4, 0, .88, 1.05, .55).add(ballAt(q * .26, 8, 6), '#fff', px + q * .26, py + q * .36, pz + q * .5).add(ballAt(q * .13, 6, 5), '#fff', px - q * .18, py - q * .32, pz + q * .52); } };
  const mouth = (b, R, y = -.24, r = .1) => b.add(new THREE.TorusGeometry(r * R / .5, .02 * R / .5, 6, 12, PI), INK, 0, y * R, Math.sqrt(R * R - y * y * R * R) * .985, .22, 0, PI);
  const cheeks = (b, R, f = '#ff8f9c', x = .66, y = -.16) => { for (const s of [-1, 1]) b.add(ballAt(.1 * R / .5, 9, 7), f, s * x * R, y * R, R * .7, 0, s * .75, 0, 1.1, .7, .35); };
  const leaf = (b, f, x, y, z, rx, ry, rz, l, br = .5) => b.add(ballAt(.5, 8, 6), f, x, y, z, rx, ry, rz, l * br, l, l * .16);
  const star = (r, thick = .08) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const w = PI / 2 + i / 10 * TAU, q = i % 2 ? r * .48 : r; s[i ? 'lineTo' : 'moveTo'](cos(w) * q, sin(w) * q); } return new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }); };
  const flash = (r, thick = .06) => { const s = new THREE.Shape([[.1, 1], [-.5, -.1], [-.06, -.1], [-.2, -1], [.5, .22], [.06, .22]].map(([x, y]) => new THREE.Vector2(x * r, y * r))); return new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }); };
  const heart = r => { const s = new THREE.Shape(); for (let i = 0; i <= 28; i++) { const w = i / 28 * TAU, x = 16 * sin(w) ** 3 / 17 * r, y = (13 * cos(w) - 5 * cos(2 * w) - 2 * cos(3 * w) - cos(4 * w)) / 17 * r; s[i ? 'lineTo' : 'moveTo'](x, y); } return new THREE.ExtrudeGeometry(s, { depth: r * .4, bevelEnabled: false }); };

  // Every species fills o: torso, head, a light part, a light on the head, legs [[x, z, builder, y]], wings, moving parts. R = head radius, ky/kz = centre of the head, neck = [y, z, radius]
  const KIND = {
    glimmi(o, s, [a, b2, c, d]) {
      const { torso: b, head: k, light: l, headLight: kl } = o; Object.assign(o, { R: .43, ky: .98, kz: .14, neck: [.68, .12, .29] }); const H = sound(a, .36), M = sound(a, .55);
      b.add(ballAt(.42, 18, 14), a, 0, .5, -.04, 0, 0, 0, 1, 1, 1.04).add(ballAt(.33, 16, 12), c, 0, .45, .16, 0, 0, 0, 1, 1.05, .86); for (let i = 0; i < 3; i++) b.add(box(.36 - i * .05, .022, .05), sound(c, .84), 0, .32 + i * .12, .43 - abs(i - 1) * .02);
      // Armour plates with glowing gaps
      for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const w = PI * (1.12 + i / 4 * .76), h = .28 + r * .22, q = .44 - r * r * .035; b.add(ico(.145), i % 2 ? M : H, cos(w) * q, h, sin(w) * q - .04, i, r + i, 0, 1.05, .9, .7); } l.add(ballAt(.43, 16, 12), b2, 0, .5, -.075, 0, 0, 0, 1, 1, 1);
      k.add(ballAt(.43, 20, 16), a, 0, 0, 0, 0, 0, 0, 1.06, .96, 1).add(ballAt(.24, 14, 10), c, 0, -.14, .27, 0, 0, 0, 1.25, .78, .75).add(ballAt(.022, 6, 5), INK, -.05, -.06, .46).add(ballAt(.022, 6, 5), INK, .05, -.06, .46); eyes(k, .43, .5, .16, .145, '#ff7a1f'); mouth(k, .43, -.42, .09); cheeks(k, .43, b2, .82, -.12);
      const H2 = s > 1 ? '#f5e2c0' : H; for (const q of [-1, 1]) { k.add(cone(.1, .16 + s * .1, 8), H2, q * .29, .36 + s * .04, -.02, -.2, 0, -q * .5); if (s > 2) k.add(cone(.07, .24, 8), H2, q * .43, .16, -.08, -.2, 0, -q * 1.2); } for (let i = 0; i < 1 + s; i++) k.add(ico(.09), H, (i - s / 2) * .16, .41 - abs(i - s / 2) * .04, .02, i, i, 0);
      for (const q of [-1, 1]) { const B = Builder().add(cyl(.12, .14, .22, 10), a, 0, -.1, 0).add(ballAt(.145, 10, 8), a, 0, -.19, .04, 0, 0, 0, 1, .62, 1.25); for (const x of [-.07, 0, .07]) B.add(cone(.03, .07, 6), '#f5e2c0', x, -.2, .21, PI / 2); o.legs.push([q * .2, 0, B, .27]); o.arms.push([q * .38, .62, .14, Builder().add(ballAt(.1, 10, 8), a, q * .06, -.12, .05, .4, 0, q * .5, 1, 1.7, 1).add(ballAt(.09, 9, 7), H, q * .1, -.25, .1)]); }
      b.add(cone(.16, .55, 10), a, 0, .3, -.52, -1.9); flame(o, 0, .42, -.8, .75 + s * .2, b2, d); if (s > 1) for (const q of [-1, 1]) b.add(ico(.17), H, q * .4, .74, -.02, 1, q, 0); if (s > 2) { b.add(cyl(.13, .27, .3, 10), H, 0, .84, -.3, -.5); flame(o, 0, .98, -.4, 1.5, b2, d); for (const q of [-1, 1]) b.add(cone(.09, .32, 7), '#f5e2c0', q * .46, .88, -.04, 0, 0, -q * .7); }
    },
    blubbo(o, s, [a, b2, c, d]) {
      const { torso: b, head: k, light: l, headLight: kl } = o; Object.assign(o, { R: .46, ky: .72, kz: .26, neck: [.52, .1, .27] });
      b.add(ballAt(.33, 18, 14), a, 0, .4, -.16, 0, 0, 0, .98, .94, 1.35).add(ballAt(.27, 16, 12), c, 0, .33, -.08, 0, 0, 0, 1, .9, 1.35);
      k.add(ballAt(.46, 22, 16), a, 0, 0, 0, 0, 0, 0, 1.18, .86, .95).add(ballAt(.36, 18, 12), c, 0, -.12, .12, 0, 0, 0, 1.22, .7, .92); eyes(k, .46, .66, .16, .125, d); mouth(k, .46, -.2, .14); cheeks(k, .46, b2, .86, -.1);
      // Gill tufts
      for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const n = Builder(), L = .3 + s * .07 - abs(i - 1) * .04; n.add(ballAt(.5, 8, 6), b2, 0, L * .5, 0, 0, 0, 0, .11, L, .09); for (let j = 0; j < 4 + s; j++) for (const e of [-1, 1]) n.add(ballAt(.05, 6, 5), j % 2 ? b2 : sound(b2, 1.15), e * .06, L * (.3 + j * .14), 0, 0, 0, -e * .8, .55, 1.3, .5); o.alive.push([n, 'head', [q * .44, .1 - i * .13 + .12, -.1], [-.35, 0, -q * (.7 + i * .42)], (m, t) => { m.rotation.z = -q * (.7 + i * .42 + sin(t * 2.2 + i) * .1); }]); }
      // Tail with fin
      const S = Builder().add(ballAt(.2, 12, 9), a, 0, 0, -.22, 0, 0, 0, .75, .85, 1.9); for (let i = 0; i < 5; i++) leaf(S, i % 2 ? b2 : sound(a, .86), 0, .06, -.2 - i * .11, -1 - i * .16, PI / 2, 0, .34 + s * .07 - abs(i - 2) * .04, .55); o.alive.push([S, 'torso', [0, .4, -.5], [.15, 0, 0], (m, t, run) => m.rotation.y = sin(t * (run ? 11 : 2.6)) * .4]);
      for (const q of [-1, 1]) for (const z of [.12, -.4]) { const B = Builder().add(ballAt(.1, 9, 7), a, 0, -.07, 0, 0, 0, 0, 1, 1.4, 1); for (const x of [-.05, 0, .05]) B.add(ballAt(.04, 6, 5), b2, x, -.17, .07, 0, 0, 0, .9, .6, 1.5); o.legs.push([q * .27, z, B, .2]); }
      if (s > 1) { for (let i = 0; i < 4; i++) leaf(b, b2, 0, .7 - i * .03, -.02 - i * .16, -.5 - i * .15, PI / 2, 0, .3 - i * .03, .6); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) l.add(ballAt(.045, 8, 6), '#c9fbff', q * .3, .46 - i * .02, .02 - i * .2, 0, 0, 0, .5, 1, 1); } if (s > 2) { for (let i = 0; i < 5; i++) kl.add(cone(.055, .26 - abs(i - 2) * .05, 6), '#a8f4ff', (i - 2) * .13, .46 - abs(i - 2) * .035, 0, 0, 0, -(i - 2) * .22); o.alive.push([Builder().add(ring(.62, .035), '#9fefff', 0, 0, 0, PI / 2 + .2), 'torso', [0, .45, -.1], [0, 0, 0], (m, t) => { m.rotation.y = t; m.position.y = .45 + sin(t * 1.6) * .1; }, true]); for (const q of [-1, 1]) leaf(b, b2, q * .4, .44, -.1, .2, q * .6, -q * 1.2, .55, .5); }
    },
    moosel(o, s, [a, b2, c, d]) {
      const { torso: b, head: k } = o; Object.assign(o, { R: .38, ky: .62, kz: .32, neck: [.46, .2, .27] });
      b.add(ballAt(.42, 18, 14), a, 0, .46, -.1, 0, 0, 0, 1, .92, 1.12).add(ballAt(.32, 14, 10), c, 0, .36, .04, 0, 0, 0, 1, .85, 1.05); const N = 40 + s * 22, G = [b2, sound(b2, .8), sound(b2, 1.18)];
      for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 1.25, w = i * 2.39996, r = Math.sqrt(1 - y * y), x = cos(w) * r, z = sin(w) * r; if (z > .52 + y * .2) continue; leaf(b, G[i % 3], x * .43, .46 + y * .42, -.1 + z * .47, z * .9 - .75, 0, -x * 1.05, .27 + s * .035, .52); }
      k.add(ballAt(.38, 20, 14), c, 0, 0, 0, 0, 0, 0, 1.05, .95, 1).add(cone(.2, .3, 14), c, 0, -.09, .4, PI / 2).add(ballAt(.075, 10, 8), INK, 0, -.07, .55).add(ballAt(.02, 6, 5), '#fff', .02, -.04, .61); eyes(k, .38, .5, .14, .145, '#4a7a2a'); cheeks(k, .38, d, .74, -.2); k.add(new THREE.TorusGeometry(.06, .015, 6, 10, PI), INK, 0, -.2, .4, .3, 0, PI);
      for (const q of [-1, 1]) k.add(ballAt(.12, 10, 8), a, q * .3, .26, -.03, 0, 0, 0, 1, 1.1, .6).add(ballAt(.075, 8, 6), d, q * .3, .26, .035, 0, 0, 0, 1, 1.1, .5); for (let i = 0; i < 13; i++) { const u = (i % 7 - 3) / 3, r = i > 6 ? 1 : 0; leaf(k, G[i % 3], u * .27, .32 - u * u * .08 + r * .02, .08 - r * .16, -.5 - r * .3, 0, -u * .9, .26 + s * .03, .5); }
      for (const q of [-1, 1]) for (const z of [.12, -.32]) o.legs.push([q * .23, z, Builder().add(cyl(.09, .1, .18, 9), a, 0, -.08, 0).add(ballAt(.11, 9, 7), sound(a, .75), 0, -.15, .03, 0, 0, 0, 1, .6, 1.2), .2]);
      const blossom = (z, x, y, rnd, f, r = .07) => { for (let i = 0; i < 5; i++) { const w = i / 5 * TAU; z.add(ballAt(r, 7, 6), f, x + cos(w) * r * 1.1, y, rnd + sin(w) * r * 1.1, 0, 0, 0, 1, .5, 1); } z.add(ballAt(r * .7, 7, 6), '#ffd02e', x, y + r * .4, rnd); }; if (s < 2) blossom(k, .16, .47, .02, d, .06);
      if (s > 1) { for (const [x, y, z, h] of [[-.2, .9, -.2, 1], [.16, .93, -.32, .8], [.02, .86, -.5, .65]]) b.add(cyl(.045 * h, .06 * h, .2 * h, 8), '#fff4e0', x, y, z).add(half(.14 * h), '#e8453c', x, y + .08 * h, z).add(ballAt(.03 * h, 6, 5), '#fff', x + .05 * h, y + .19 * h, z + .06 * h).add(ballAt(.024 * h, 6, 5), '#fff', x - .07 * h, y + .16 * h, z + .03 * h); }
      if (s > 2) { for (const q of [-1, 1]) { k.add(cyl(.03, .05, .4, 8), '#7a5230', q * .22, .5, -.06, 0, 0, -q * .4).add(cyl(.02, .035, .28, 7), '#7a5230', q * .38, .72, -.06, 0, 0, -q * .95).add(cyl(.02, .03, .26, 7), '#7a5230', q * .28, .78, -.06, 0, 0, q * .1); for (const [x, y] of [[.5, .8], [.44, .68], [.25, .94], [.33, .84], [.3, .6]]) leaf(k, G[1], q * x, y, -.05, .3, 0, -q * x * 2, .2, .6); blossom(k, q * .28, .92, -.02, d, .05); } }
    },
    wolli(o, s, [a, b2, c, d]) {
      const { torso: b, head: k, light: l } = o; Object.assign(o, { R: .33, ky: .84, kz: .42, neck: [.66, .3, .25] }); const N = 20 + s * 7;
      b.add(ballAt(.42, 16, 12), a, 0, .6, -.08, 0, 0, 0, 1, .92, 1.15); for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 1.75, w = i * 2.39996, r = Math.sqrt(1 - y * y); b.add(ballAt(.17 + (i % 3) * .025, 12, 9), i % 4 ? a : c, cos(w) * r * .39, .6 + y * .34, -.08 + sin(w) * r * .46); }
      k.add(ballAt(.33, 18, 14), b2, 0, 0, 0, 0, 0, 0, 1, 1.05, 1).add(ballAt(.2, 14, 10), sound(b2, 1.35), 0, -.13, .18, 0, 0, 0, 1.15, .8, .8).add(ballAt(.035, 7, 6), '#ff9fb8', 0, -.07, .345, 0, 0, 0, 1.4, .8, .7); eyes(k, .33, .5, .16, .155, '#ffb01f'); k.add(new THREE.TorusGeometry(.055, .013, 6, 10, PI), INK, 0, -.16, .34, .25, 0, PI);
      for (let i = 0; i < 9; i++) { const w = i / 8 * PI, r = i % 2 ? .13 : .16; k.add(ballAt(r, 11, 8), i % 3 ? a : c, cos(w) * .27, .2 + sin(w) * .13, -.04 + (i % 2) * .07); } k.add(ballAt(.17, 11, 8), a, 0, .34, .08); for (const q of [-1, 1]) k.add(ballAt(.12, 10, 8), b2, q * .39, .03, -.04, 0, 0, q * -.35 - q * .3, 1.35, .6, .5).add(ballAt(.075, 8, 6), '#ff9fb8', q * .4, .025, .0, 0, 0, q * -.65, 1.3, .5, .45);
      // Horns: they curl further with every stage
      for (const q of [-1, 1]) { const n = 5 + s * 5; for (let i = 0; i < n; i++) { const u = i / (n - 1), w = u * (1.6 + s * 1.3), r = .19 * (1 - u * .45) * (.8 + s * .16); k.add(ballAt(.075 * (1 - u * .62) * (.85 + s * .13), 9, 7), i % 2 ? d : sound(d, .82), q * (.3 + u * .11), .13 + sin(w + .6) * r, -.12 - cos(w + .6) * r); } }
      for (const q of [-1, 1]) for (const z of [.17, -.33]) o.legs.push([q * .2, z, Builder().add(cyl(.075, .065, .3, 9), b2, 0, -.13, 0).add(cyl(.085, .095, .09, 9), INK, 0, -.27, .01), .32]);
      const S = Builder(); for (let i = 0; i < 3; i++) S.add(ballAt(.12 - i * .02, 9, 7), a, 0, i * .07, -i * .07); o.alive.push([S, 'torso', [0, .72, -.62], [0, 0, 0], (m, t) => m.rotation.z = sin(t * 7) * .22]);
      if (s > 1) for (const q of [-1, 1]) { const F = Builder(); for (let i = 0; i < 4; i++) F.add(ballAt(.15, 10, 8), i % 2 ? c : a, q * (.1 + i * .13), .05 + i * .06 - (i > 2 ? .04 : 0), -.02 * i, 0, 0, q * .4, 1.4 - i * .12, .62, .4); o.wing.push([q, [q * .36, .82, -.12], F]); } if (s > 2) { for (const [x, y, z, r] of [[-.46, .62, .06, .3], [.46, .62, .06, -.3], [0, .5, -.66, 0]]) l.add(flash(.17), '#ffe14d', x, y, z, 0, x ? x * 3 : PI, r); for (let i = 0; i < 9; i++) { const w = PI * (.06 + i / 8 * .88); k.add(ballAt(.15, 11, 8), i % 2 ? c : '#9fb4dc', cos(w) * .38, .02 + sin(w) * .42, -.22); } }
    },
    brumsel(o, s, [a, b2, c, d]) {
      const { torso: b, head: k, light: l, headLight: kl } = o; Object.assign(o, { R: .38, ky: .84, kz: .3, neck: [.66, .16, .27], floats: .14 });
      b.add(ballAt(.4, 18, 14), a, 0, .6, -.16, .25, 0, 0, 1, .95, 1.2); for (let i = 0; i < 2 + (s > 1); i++) b.add(ring(.385 - i * i * .035, .055), b2, 0, .56 - i * .035, -.14 - i * .17, .25); b.add(ballAt(.29, 14, 10), c, 0, .5, .02, 0, 0, 0, 1, .9, .9); l.add(ballAt(.2, 14, 10), d, 0, .47, -.58, 0, 0, 0, 1, .95, 1);
      k.add(ballAt(.38, 20, 14), b2, 0, 0, 0, 0, 0, 0, 1.06, .95, 1).add(ballAt(.31, 18, 12), c, 0, -.05, .13, 0, 0, 0, 1.08, .9, .88); eyes(k, .4, .52, .1, .155, '#1aa7c4'); mouth(k, .405, -.32, .08); cheeks(k, .4, '#ffa53d', .78, -.18);
      for (const q of [-1, 1]) { const n = Builder(), m = Builder(); n.add(cyl(.02, .028, .3, 6), b2, 0, .14, 0, .12, 0, -q * .12); m.add(ballAt(.075, 10, 8), d, q * .02, .31, .03); if (s > 1) m.add(flash(.13, .04), '#fff27a', q * .02, .42, .02); const alive = (z, t) => z.rotation.z = -q * (.45 + sin(t * 3 + q) * .1); o.alive.push([n, 'head', [q * .16, .31, 0], [.1, 0, -q * .45], alive], [m, 'head', [q * .16, .31, 0], [.1, 0, -q * .45], alive, true]); }
      // the horn grows too
      if (s > 1) for (let i = 0; i < 6 + s * 2; i++) { const u = i / (5 + s * 2); k.add(ballAt(.09 * (1 - u * .55), 9, 7), i % 2 ? b2 : sound(b2, 1.5), 0, .3 + sin(u * 1.7) * .2 * s, .2 + u * .2 * s); } if (s > 2) { for (const q of [-1, 1]) k.add(cone(.055, .3, 8), sound(b2, 1.5), q * .09, .74, .72, .9, 0, -q * .7); for (const q of [-1, 1]) { b.add(ballAt(.4, 16, 12), b2, q * .13, .76, -.24, .35, q * .2, q * .5, .72, .45, 1.15); l.add(flash(.2, .05), d, q * .24, .95, -.12, -1.1, q * .3, 0); } }
      for (const q of [-1, 1]) { const F = Builder(); F.add(ballAt(.5, 12, 9), '#dff8ff', q * .34, .12, -.06, 0, 0, q * .35, .75, .36 + s * .03, .05).add(ballAt(.5, 12, 9), '#c4efff', q * .25, -.08, -.1, 0, 0, -q * .15, .52, .26, .05); o.wing.push([q, [q * .14, .94, -.2], F, 26]); for (const z of [.16, -.08, -.3]) o.legs.push([q * .24, z, Builder().add(cyl(.035, .03, .16, 7), b2, 0, -.06, 0).add(ballAt(.05, 7, 6), b2, 0, -.15, .02), .32]); }
    },
    luno(o, s, [a, b2, c, d]) {
      const { torso: b, head: k, light: l, headLight: kl } = o; Object.assign(o, { R: .45, ky: .95, kz: .05, neck: [.68, .06, .32] });
      b.add(ballAt(.39, 18, 14), a, 0, .47, 0, 0, 0, 0, 1, 1.12, .95).add(ballAt(.31, 16, 12), c, 0, .43, .13, 0, 0, 0, 1, 1.12, .85); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r % 2; i++) b.add(ballAt(.06, 7, 6), b2, (i - (3 - r % 2) / 2) * .14, .29 + r * .13, .385 - abs(r - 1) * .015 - abs(i - (3 - r % 2) / 2) * .035, .3, 0, 0, .75, 1, .35);
      k.add(ballAt(.45, 22, 16), a, 0, 0, 0, 0, 0, 0, 1.08, .93, .95); for (const q of [-1, 1]) { k.add(ballAt(.25, 16, 12), c, q * .18, .01, .26, 0, q * .3, 0, 1, 1.05, .65); for (let i = 0; i < 10; i++) { const w = i / 10 * TAU; k.add(ballAt(.045, 6, 5), b2, q * .19 + cos(w) * .24, .01 + sin(w) * .25, .345 - cos(w) * q * .07, 0, 0, w, 1.2, .7, .5); } for (let i = 0; i < 1 + s; i++) leaf(k, i % 2 ? b2 : a, q * (.3 + i * .05), .42 + i * .035, -.02 - i * .05, -.15, 0, -q * (.45 + i * .16), .3 + s * .06, .42); } eyes(k, .47, .42, .02, .2, '#ffb01f'); k.add(cone(.07, .16, 8), '#ff9d2e', 0, -.1, .5, PI - .45);
      kl.add(ring(.09, .028, PI * 1.25), d, 0, .27, .37, -.45, 0, .55); for (const q of [-1, 1]) { const F = Builder(); for (let i = 0; i < 4 + s; i++) leaf(F, i % 2 ? b2 : a, q * (.05 + i * .035), -.16 - i * .035, -.02 - i * .035, .1 + i * .08, q * .3, q * (.25 + i * .05), .5 + s * .05 - i * .035, .42); F.add(ballAt(.13, 10, 8), a, q * .03, 0, 0, 0, 0, 0, .8, 1, 1); o.wing.push([q, [q * .36, .7, 0], F, 0]); o.legs.push([q * .15, .06, [-1, 0, 1].reduce((B, x) => B.add(ballAt(.05, 7, 6), '#ff9d2e', x * .055, -.07, .07 + (x ? 0 : .03), 0, 0, 0, .8, .7, 1.6), Builder().add(cyl(.04, .04, .1, 7), '#ff9d2e', 0, -.02, 0)), .1]); }
      for (let i = 0; i < 3; i++) leaf(b, i % 2 ? b2 : a, (i - 1) * .12, .22, -.38, 1.15, 0, (i - 1) * .4, .36, .5); for (let i = 0; i < 6 + s * 4; i++) { const w = PI * (1.1 + (i * .618 % 1) * .8), y = .25 + (i * .37 % 1) * .5; l.add(ballAt(.018 + (i % 3) * .007, 6, 5), '#fff6c9', cos(w) * .4, y, sin(w) * .385); }
      if (s > 1) { for (let i = 0; i < 9; i++) { const w = PI * (1 + i / 8); leaf(b, i % 2 ? b2 : sound(a, .8), cos(w) * .34, .7, sin(w) * .3, -.5 * abs(sin(w)) - .2, 0, cos(w) * -.6, .32, .55); } kl.add(star(.1), d, 0, .3, .37, -.4); } if (s > 2) { const n = Builder(); for (let i = 0; i < 6; i++) { const w = i / 6 * TAU; n.add(star(i % 2 ? .07 : .11, .05), i % 2 ? '#fff6c9' : d, cos(w) * .68, 0, sin(w) * .68, 0, -w + PI / 2, 0); } n.add(ring(.68, .012), d, 0, 0, 0, PI / 2); o.alive.push([n, 'head', [0, .42, -.05], [.22, 0, -.12], (m, t) => m.rotation.y = t * .8, true]); }
    },
  };
  // Flame with three tongues, flickers
  const flame = (o, x, y, z, g, outside, inner) => { const n = Builder(); n.add(ballAt(.13, 10, 8), outside, 0, .1, 0).add(cone(.125, .34, 9), outside, 0, .28, 0).add(cone(.07, .22, 8), outside, -.09, .2, 0, 0, 0, .35).add(cone(.07, .2, 8), outside, .09, .19, .02, 0, 0, -.35).add(ballAt(.08, 9, 7), inner, 0, .08, .075).add(cone(.075, .2, 8), inner, 0, .19, .07); o.alive.push([n, 'torso', [x, y, z], [0, 0, 0], (m, t) => { m.scale.set(g * (1 + sin(t * 13 + x) * .06), g * (1 + sin(t * 17 + y) * .13), g); m.rotation.z = sin(t * 7) * .1; }, true]); };

  // Jewelry on the head, built for radius .5
  const JEWELRY = {
    ribbon(b) { for (const s of [-1, 1]) b.add(ballAt(.19, 10, 8), '#ff4d8f', .26 + s * .17, .47, .1, 0, 0, s * .35 - .4, 1.15, .8, .45).add(ballAt(.1, 8, 6), '#d92f6e', .26 + s * .17, .47, .17, 0, 0, s * .35 - .4, 1.1, .6, .4); b.add(ballAt(.085, 9, 7), '#d92f6e', .26, .47, .17); },
    partyhat(b) { b.add(cone(.27, .62, 16), '#27b5d9', 0, .73, 0, -.06).add(ballAt(.1, 10, 8), '#ffd02e', 0, 1.06, -.02); for (let i = 0; i < 9; i++) { const w = i * 2.4, u = i / 9; b.add(ballAt(.036, 7, 6), ['#ff4d5e', '#ffd02e', '#fff'][i % 3], cos(w) * .24 * (1 - u * .8), .5 + u * .46, sin(w) * .24 * (1 - u * .8)); } b.add(ring(.27, .04), '#ff4d5e', 0, .45, 0, PI / 2); },
    glasses(b) { for (const s of [-1, 1]) b.add(ballAt(.18, 14, 10), '#15131c', s * .2, .09, .47, 0, s * .32, 0, 1.12, .86, .3).add(box(.09, .025, .01), '#8fd8ff', s * .2 - .04, .16, .53, 0, s * .3, .5).add(box(.03, .04, .5), '#15131c', s * .44, .12, .22, 0, -s * .22); b.add(box(.12, .045, .05), '#15131c', 0, .13, .52); },
    flowers(b) { for (let i = 0; i < 9; i++) { const w = i / 9 * TAU, x = cos(w) * .41, z = sin(w) * .4, f = ['#ff6f8f', '#fff', '#ffb31f'][i % 3]; for (let k = 0; k < 5; k++) b.add(ballAt(.055, 7, 6), f, x + cos(k / 5 * TAU) * .065, .37 + sin(k / 5 * TAU) * .065, z + (z > 0 ? .03 : -.03)); b.add(ballAt(.045, 7, 6), '#ffd02e', x * 1.1, .37, z * 1.12); } b.add(ring(.4, .045), '#4fae3c', 0, .35, 0, PI / 2); },
    topHat(b) { b.add(cyl(.43, .43, .05, 22), '#26242c', 0, .44, 0, -.08, 0, -.1).add(cyl(.31, .27, .44, 20), '#26242c', .02, .66, -.02, -.08, 0, -.1).add(cyl(.283, .283, .09, 20), '#e8304f', .01, .52, -.01, -.08, 0, -.1); },
    crown(b) { b.add(cyl(.29, .26, .14, 18), '#ffc21f', 0, .5, 0); for (let i = 0; i < 6; i++) { const w = i / 6 * TAU + .52; b.add(cone(.09, .2, 6), '#ffc21f', cos(w) * .25, .64, sin(w) * .25).add(ballAt(.045, 8, 6), i % 2 ? '#e8304f' : '#27b5d9', cos(w) * .25, .76, sin(w) * .25); } },
  };
  // Items hang from the collar as pendants
  const ITEM = {
    cookie(b) { b.add(heart(.13), '#d9964a', 0, 0, 0).add(ballAt(.018, 6, 5), '#5a3018', -.04, .03, .055).add(ballAt(.018, 6, 5), '#5a3018', .045, .02, .055).add(ballAt(.018, 6, 5), '#5a3018', 0, -.05, .055); },
    shield(b) { b.add(cyl(.135, .135, .04, 20), '#c9d6e6', 0, 0, 0, PI / 2).add(cyl(.105, .105, .055, 20), '#2b6fe0', 0, 0, 0, PI / 2).add(star(.07, .03), '#ffd02e', 0, 0, .025); },
    hourglass(b) { b.add(cyl(.09, .09, .03, 12), '#a8682e', 0, .12, 0).add(cyl(.09, .09, .03, 12), '#a8682e', 0, -.12, 0).add(cone(.075, .12, 12), '#ffe9b0', 0, .055, 0, PI).add(cone(.075, .12, 12), '#ffd27a', 0, -.055, 0); },
    powerStone(b, l) { l.add(new THREE.OctahedronGeometry(.13), '#ff3d6b', 0, 0, 0, 0, .4, 0, .85, 1.15, .7); b.add(ring(.09, .02), '#ffc21f', 0, .1, 0, PI / 2); },
  };
  const BAND = { cookie: '#ff6f8f', shield: '#2b6fe0', hourglass: '#a8682e', powerStone: '#7a1f4a' }, GR = [0, .82, 1, 1.2];

  // p: { id, l level, d item, s jewelry, f colour }
  function construct(p) {
    const kind = PETS.find(p.id) || PETS.kinds[0], s = PETS.stage(p.l || 1), colors = PETS.item('pcolor', p.f).colors || kind.colors, o = { torso: Builder(), head: Builder(), light: Builder(), headLight: Builder(), legs: [], arms: [], wing: [], alive: [], floats: 0 };
    KIND[kind.id](o, s, colors); const g = new THREE.Group(), everything = new THREE.Group(), torso = new THREE.Group(), head = new THREE.Group(); everything.scale.setScalar(GR[s]); g.add(everything); everything.add(torso);
    const kh = Builder(), khl = Builder(), sch = Builder(); JEWELRY[p.s]?.(sch); head.position.set(0, o.ky, o.kz); torso.add(head);
    if (ITEM[p.d]) { const [y, z, r] = o.neck; kh.add(ring(r, .035), BAND[p.d], 0, y, z, PI / 2 + .2); const a = Builder(), al = Builder(); ITEM[p.d](a, al); const n = new THREE.Group(); n.add(a.net(), al.net(true)); n.position.set(0, y - .14, z + r + .1); torso.add(n); }
    torso.add(o.torso.net(), o.light.net(true), kh.net()); head.add(o.head.net(), o.headLight.net(true)); if (JEWELRY[p.s]) { const n = sch.net(); n.scale.setScalar(o.R / .46); head.add(n); } head.traverse(n => n.receiveShadow = false);
    const legs = o.legs.map(([x, z, B, y]) => { const n = B.net(); n.position.set(x, y, z); torso.add(n); return n; }), arms = o.arms.map(([x, y, z, B]) => { const n = B.net(); n.position.set(x, y, z); torso.add(n); return n; });
    const fl = o.wing.map(([q, w, B, tempo]) => { const n = B.net(); n.position.set(...w); torso.add(n); return [n, q, tempo ?? 6]; }), alive = o.alive.map(([B, where, w, r, f, light]) => { const n = B.net(light); n.position.set(...w); n.rotation.set(...r); (where === 'head' ? head : torso).add(n); return [n, f]; });
    return { g, stage: s, up: (o.ky + o.R) * GR[s], colors,
      // pose: '', walk, jump, cheer, hurt, attack
      tick(t, run, pose) {
        const w = run ? t * 13 : 0, flies = o.floats || 0; torso.position.set(0, flies + (flies ? sin(t * 3) * .05 : 0) + (run ? abs(sin(w)) * .1 : 0), 0); torso.rotation.set(0, 0, 0); torso.scale.set(1, 1 + sin(t * 2.6) * .012, 1); head.rotation.set(0, run ? 0 : sin(t * .8) * .16, run ? 0 : sin(t * 1.1) * .05);
        legs.forEach((n, i) => { const v = (legs.length > 2 ? [0, 1, 1, 0, 0, 1][i] : i) ? 1 : -1; n.rotation.x = run ? sin(w) * v * .75 : 0; }); arms.forEach((n, i) => n.rotation.set(run ? sin(w) * (i ? -1 : 1) * .6 : 0, 0, 0));
        fl.forEach(([n, q, v]) => n.rotation.set(0, v ? -q * (.25 + sin(t * (run ? v * 1.5 : v)) * .35) : 0, 0));
        if (pose === 'cheer') { const h = abs(sin(t * 6)); torso.position.y += h * .5; torso.scale.set(1.06 - h * .1, .92 + h * .14, 1.06 - h * .1); arms.forEach((n, i) => n.rotation.z = (i ? 1 : -1) * 2.1); fl.forEach(([n, q]) => n.rotation.z = q * (.5 + h * .7)); head.rotation.x = -.18; legs.forEach((n, i) => n.rotation.x = (i % 2 ? .5 : -.5) * h); }
        if (pose === 'jump') { torso.position.y += .45; torso.rotation.x = -.22; legs.forEach((n, i) => n.rotation.x = legs.length > 2 && i % 2 || legs.length === 2 && i ? .8 : -.7); arms.forEach((n, i) => n.rotation.z = (i ? 1 : -1) * 1.7); fl.forEach(([n, q]) => n.rotation.z = q * .9); }
        if (pose === 'attack') { torso.position.z += .22; torso.position.y += .1; torso.rotation.x = .26; head.rotation.x = -.3; legs.forEach((n, i) => n.rotation.x = i < legs.length / 2 ? -.6 : .6); arms.forEach(n => n.rotation.x = -1.5); fl.forEach(([n, q]) => n.rotation.z = q * 1.05); }
        if (pose === 'hurt') { torso.rotation.x = -.26; torso.position.z -= .16; torso.scale.set(1.08, .88, 1.04); head.rotation.set(.32, .22, .2); arms.forEach(n => n.rotation.x = -.8); }
        alive.forEach(([n, f]) => f(n, t, run));
      } };
  }
  return { construct, parts: { THREE, Builder, box, cyl, cone, ico, ballAt, ring, eyes, mouth, star, flash, leaf } }; // Parts: also used for the monsters of the arena
};
