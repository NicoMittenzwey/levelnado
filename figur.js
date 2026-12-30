// Spielfigur und Laden: alles, was man anziehen, tanzen und gegen Punkte tauschen kann.
// Neues Ding: unten in LADEN eintragen (id, Name, Preis; 0 = gehoert allen) und in FIGUR unter derselben id bauen.
window.LADEN = (() => {
  const d = (id, de, en, preis) => ({ id, name: { de, en }, preis });
  return {
    start: { figur: 'mensch', haut: 1, haar: 'kurz', haarfarbe: 1, hut: 'helm', kleid: 'jacke', ruecken: 'rucksack', tanz: 'winken' },
    haut: ['#ffdcc2', '#f2b98d', '#d3915f', '#a3653c', '#6d412a'], haarfarbe: ['#1f1a1c', '#5a3521', '#a5602c', '#f0c14e', '#d9482b', '#7a5cff'], haar: ['kurz', 'lang', 'locken', 'zopf'],
    regale: [
      { id: 'figur', name: { de: 'Figuren', en: 'Characters' }, dinge: [d('mensch', 'Entdecker', 'Explorer', 0), d('fuchs', 'Fuchs', 'Fox', 0), d('roboter', 'Roboter', 'Robot', 0), d('katze', 'Katze', 'Cat', 200), d('panda', 'Panda', 'Panda', 300), d('alien', 'Alien', 'Alien', 400), d('dino', 'Dino', 'Dino', 500)] },
      { id: 'hut', name: { de: 'Hüte', en: 'Hats' }, dinge: [d('ohne', 'Ohne', 'None', 0), d('helm', 'Grubenhelm', 'Miner helmet', 0), d('kappe', 'Kappe', 'Cap', 40), d('kopfhoerer', 'Kopfhörer', 'Headphones', 120), d('propeller', 'Propellermütze', 'Propeller cap', 160), d('pirat', 'Piratenhut', 'Pirate hat', 200), d('zauberer', 'Zauberhut', 'Wizard hat', 250), d('krone', 'Krone', 'Crown', 600)] },
      { id: 'kleid', name: { de: 'Kleidung', en: 'Outfits' }, dinge: [d('jacke', 'Abenteuerjacke', 'Adventure jacket', 0), d('kapuze', 'Kapuzenpulli', 'Hoodie', 50), d('trikot', 'Trikot', 'Football kit', 100), d('raumanzug', 'Raumanzug', 'Space suit', 300), d('held', 'Heldenanzug', 'Hero suit', 350), d('ritter', 'Ritterrüstung', 'Knight armour', 400)] },
      { id: 'ruecken', name: { de: 'Rücken', en: 'Back' }, dinge: [d('ohne', 'Ohne', 'None', 0), d('rucksack', 'Rucksack', 'Backpack', 0), d('umhang', 'Umhang', 'Cape', 150), d('fluegel', 'Flügel', 'Wings', 400), d('jetpack', 'Jetpack', 'Jetpack', 500)] },
      { id: 'tanz', name: { de: 'Tänze', en: 'Dances' }, dinge: [d('winken', 'Winken', 'Wave', 0), d('flummi', 'Flummi', 'Bouncy ball', 60), d('kreisel', 'Kreisel', 'Spinning top', 120), d('welle', 'Welle', 'The wave', 200), d('automat', 'Roboter-Tanz', 'Robot dance', 250), d('kopfstand', 'Kopfstand', 'Headspin', 400)] },
    ],
  };
})();

// h: Bau und Grundformen aus welt.js
window.FIGUR = ({ FE, THREE, Bau, box, zyl, keg, ico, kug, TAU }) => {
  const PI = Math.PI, halb = (r, s = 14) => new THREE.SphereGeometry(r, s, 6, 0, TAU, 0, PI / 2), ring = (r, d, l = TAU) => new THREE.TorusGeometry(r, d, 6, 16, l), INK = '#1d1a26';
  const stern = (r, dick = .14) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const w = PI / 2 + i / 10 * TAU, q = i % 2 ? r * .48 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(w) * q, Math.sin(w) * q); } return new THREE.ExtrudeGeometry(s, { depth: dick, bevelEnabled: false }); };
  const halbrund = (r, dick) => { const s = new THREE.Shape(); s.moveTo(-r, 0); for (let i = 1; i <= 12; i++) { const w = PI - i / 12 * PI; s.lineTo(Math.cos(w) * r, Math.sin(w) * r * .85); } return new THREE.ExtrudeGeometry(s, { depth: dick, bevelEnabled: false }); };
  let iris = '#7a4a1e'; const augen = (b, x = .17, y = 0, z = .43, r = .075) => { if (FE.stufe) { for (const s of [-1, 1]) GE.auge(b, s, x, y, z + .012, r * 1.28, iris, INK, FE.stufe > 1); return; } for (const s of [-1, 1]) b.add(kug(r, 8, 6), INK, s * x, y, z).add(kug(r * .38, 6, 5), '#fff', s * x + .025, y + .03, z + r * .8); };
  const mund = (b, y = -.13, z = .43, r = .1) => b.add(new THREE.TorusGeometry(r, .022, 5, 10, PI), INK, 0, y, z, .15, 0, PI);
  const ohr = (b, f, innen, x, y, r, h) => { for (const s of [-1, 1]) b.add(keg(r, h, 4), f, s * x, y, 0, 0, PI / 4, -s * .28).add(keg(r * .55, h * .65, 4), innen, s * x, y - .01, .09, 0, PI / 4, -s * .28); };

  // Fell: viele kleine Haarbueschel auf einer Kugel, erst ab Stufe 2. wo(x, y, z) sagt die Farbe oder null
  const fell = (b, r, wo) => { if (FE.stufe < 2) return; const N = FE.stufe > 2 ? 620 : 300; for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 2, q = Math.sqrt(1 - y * y), w = i * 2.39996, x = Math.cos(w) * q, z = Math.sin(w) * q, f = wo(x, y, z); if (!f) continue; const d = new THREE.Vector3(x * .5, -.8, z > .3 ? -.1 : -.5), n = new THREE.Vector3(x, y, z); d.addScaledVector(n, -d.dot(n) + .16).normalize(); const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)); b.add(keg(.03, .13, 4), GE.ton(f, .88 + (i % 5) * .06), x * r, y * r, z * r, e.x, e.y, e.z, 1, 1, .5); } };
  const GE = GESTALT({ FE, THREE, Bau, box, zyl, keg, kug, TAU, stern });

  // Koepfe, Nullpunkt in der Kopfmitte. hand: Farbe der Haende, schwanz: haengt hinten am Koerper
  const KOEPFE = {
    mensch: a => { const haut = LADEN.haut[a.haut], h = LADEN.haarfarbe[a.haarfarbe]; return { hand: haut, kopf(b) {
      b.add(kug(.47, 14, 10), haut).add(kug(.07, 6, 5), haut, 0, -.03, .48); for (const s of [-1, 1]) b.add(kug(.09, 7, 6), haut, s * .46, -.02, 0); augen(b, .17, .05); mund(b);
      b.add(halb(.51), h, 0, .1, -.04, -.42); 
      if (a.haar === 'lang') b.add(kug(.44, 12, 8), h, 0, -.24, -.2, 0, 0, 0, 1.12, 1.25, .62); if (a.haar === 'zopf') for (const s of [-1, 1]) b.add(kug(.12, 7, 6), '#ff4d5e', s * .5, -.02, -.12).add(kug(.17, 8, 6), h, s * .6, -.24, -.12, 0, 0, s * .25, .9, 1.7, .9);
      if (a.haar === 'locken') for (let i = 0; i < 16; i++) { const w = i / 16 * TAU, o = i % 2; b.add(ico(.19), h, Math.cos(w) * (o ? .3 : .45), o ? .42 : .18, Math.sin(w) * (o ? .3 : .43) - .08, i, i); if (Math.sin(w) < -.2) b.add(ico(.19), h, Math.cos(w) * .45, -.12, Math.sin(w) * .43, i, i); }
    } }; },
    fuchs: () => ({ tier: true, hand: '#3a2430', kopf(b) { b.add(kug(.48, 14, 10), '#f07a2a').add(kug(.3, 10, 8), '#fff3e2', 0, -.16, .24, 0, 0, 0, 1.25, .8, .8).add(keg(.17, .4, 8), '#fff3e2', 0, -.1, .56, PI / 2).add(kug(.075, 7, 6), INK, 0, -.09, .77); augen(b, .19, .08, .42); ohr(b, '#f07a2a', '#3a2430', .3, .5, .2, .5); fell(b, .475, (x, y, z) => z > .55 && Math.abs(x) < .62 && y > -.1 ? null : y < -.2 && z > .1 ? '#fff3e2' : '#f07a2a'); },
      schwanz(b) { b.add(kug(.24, 9, 7), '#f07a2a', 0, .85, -.7, .9, 0, 0, 1, 1.9, 1).add(kug(.17, 8, 6), '#fff3e2', 0, 1.13, -1.02, .9, 0, 0, 1, 1.4, 1); } }),
    roboter: () => ({ tier: true, hand: '#5f6f85', kopf(b, l) { b.add(box(.92, .78, .8), '#aebccd').add(box(.76, .5, .06), '#1c2a40', 0, .02, .41).add(zyl(.03, .03, .3, 6), '#5f6f85', 0, .53, 0).add(kug(.09, 8, 6), '#ff4d5e', 0, .72, 0); for (const s of [-1, 1]) { b.add(zyl(.15, .15, .12, 8), '#5f6f85', s * .5, 0, 0, 0, 0, PI / 2); l.add(kug(.09, 8, 6), '#6ff3ff', s * .19, .08, .43); } if (FE.stufe > 1) { for (let i = 0; i < 9; i++) l.add(box(.022, .03 + .07 * Math.abs(Math.sin(i * 1.9)), .02), '#6ff3ff', (i - 4) * .04, -.12, .45); for (const s of [-1, 1]) { b.add(ring(.15, .02), '#dfe7f0', s * .565, 0, 0, 0, PI / 2); for (const y of [-.3, .3]) b.add(zyl(.028, .028, .02, 10), '#5f6f85', s * .38, y, .405, PI / 2); for (let i = 0; i < 4; i++) b.add(box(.02, .03, .3), '#5f6f85', s * .462, .28 - i * .06 - (i > 1 ? .28 : 0), -.05); } b.add(box(.94, .012, .82), '#6d7c91', 0, .24, 0).add(box(.5, .06, .3), '#8b9bb0', 0, .41, -.05).add(box(.4, .3, .04), '#8b9bb0', 0, -.02, -.41); } else l.add(box(.3, .05, .03), '#6ff3ff', 0, -.12, .44); } }),
    katze: () => ({ tier: true, hand: '#fff', kopf(b) { b.add(kug(.48, 14, 10), '#8d93a8').add(kug(.22, 9, 7), '#fff', 0, -.15, .33, 0, 0, 0, 1.2, .75, .8).add(kug(.055, 6, 5), '#ff8fb8', 0, -.06, .5); augen(b, .19, .07, .42); ohr(b, '#8d93a8', '#ff8fb8', .29, .47, .2, .4); for (const s of [-1, 1]) for (const y of [0, 1]) b.add(box(.32, .018, .018), '#fff', s * .4, -.12 - y * .08, .42, 0, s * .4, s * (.12 - y * .2)); for (const x of [-.13, 0, .13]) b.add(box(.06, .2, .03), '#666c82', x, .4, .28, -.9); fell(b, .475, (x, y, z) => z > .55 && Math.abs(x) < .62 ? null : Math.abs(Math.sin(y * 9)) > .85 ? '#666c82' : '#8d93a8'); },
      schwanz(b) { b.add(new THREE.TorusGeometry(.36, .08, 6, 12, PI * 1.2), '#8d93a8', 0, 1.05, -.75, 0, PI / 2, 0); } }),
    panda: () => ({ tier: true, hand: '#26242c', kopf(b) { b.add(kug(.5, 14, 10), '#fbfaf5'); for (const s of [-1, 1]) b.add(kug(.17, 8, 7), '#26242c', s * .37, .4, 0).add(kug(.14, 8, 7), '#26242c', s * .19, .03, .37, 0, 0, s * -.5, .85, 1.2, .6).add(kug(.05, 6, 5), '#fff', s * .17, .06, .47); b.add(kug(.16, 8, 6), '#fff', 0, -.15, .4).add(kug(.06, 6, 5), '#26242c', 0, -.1, .55); mund(b, -.18, .51, .06); fell(b, .495, (x, y, z) => z > .5 && Math.abs(x) < .7 ? null : '#f3f1ea'); } }),
    alien: () => ({ tier: true, hand: '#7ddc4e', kopf(b) { b.add(kug(.47, 14, 10), '#7ddc4e', 0, .05, 0, 0, 0, 0, 1.12, 1.12, 1); for (const s of [-1, 1]) b.add(kug(.16, 9, 7), INK, s * .22, .08, .38, 0, 0, s * -.45, .85, 1.35, .6).add(kug(.05, 6, 5), '#fff', s * .2, .17, .49).add(zyl(.025, .03, .36, 5), '#5bb332', s * .27, .66, 0, 0, 0, -s * .35).add(kug(.09, 8, 6), '#ffd02e', s * .34, .84, 0); mund(b, -.2, .41, .08); } }),
    dino: () => ({ tier: true, hand: '#2f9e5a', kopf(b) { b.add(kug(.46, 12, 9), '#43b868').add(box(.56, .34, .48), '#43b868', 0, -.12, .42).add(box(.5, .08, .46), '#fff3d6', 0, -.27, .42); for (const s of [-1, 1]) b.add(kug(.13, 8, 7), '#fff', s * .22, .22, .32).add(kug(.075, 7, 6), INK, s * .22, .23, .42).add(kug(.03, 5, 4), INK, s * .13, .02, .66); if (FE.stufe > 1) for (let i = 0; i < 150; i++) { const y = 1 - (i + .5) / 150 * 2, q = Math.sqrt(1 - y * y), w = i * 2.39996, x = Math.cos(w) * q, z = Math.sin(w) * q; if (z < .25) b.add(kug(.045, 8, 6), i % 3 ? '#37a35b' : '#58c878', x * .45, y * .45, z * .45, 0, Math.atan2(x, z), 0, 1, 1, .5); } if (FE.stufe > 1) for (let i = -4; i < 5; i++) b.add(keg(.018, .05, 6), '#fffdf4', i * .055, -.25, .665 - Math.abs(i) * .004, PI); for (let i = 0; i < 3; i++) b.add(keg(.13, .28, 4), '#ff8a2a', 0, .44 - i * .28, -.24 - i * .13, -.7 - i * .4); },
      schwanz(b) { b.add(keg(.3, 1.1, 8), '#43b868', 0, .72, -.75, -2.0).add(keg(.12, .26, 4), '#ff8a2a', 0, 1.05, -.62, -.6).add(keg(.1, .2, 4), '#ff8a2a', 0, .82, -.95, -.6); } }),
  };
  // Huete, Nullpunkt in der Kopfmitte
  const HUETE = {
    ohne() {},
    helm(b) { b.add(halb(.56), '#ffd02e', 0, .19, -.03, -.14).add(zyl(.68, .68, .08, 16), '#ffd02e', 0, .22, .02, -.14).add(zyl(.15, .15, .14, 10), '#fffbe0', 0, .52, .47, PI / 2 - .2); },
    kappe(b) { b.add(halb(.55), '#e8304f', 0, .14, -.03, -.14).add(zyl(.34, .38, .07, 12), '#b71c3a', 0, .24, .5, -.1).add(kug(.06, 6, 5), '#fff', 0, .62, 0).add(stern(.15, .05), '#fff', 0, .46, .42, -.7); },
    kopfhoerer(b) { b.add(new THREE.TorusGeometry(.57, .06, 6, 16, PI), '#26324f', 0, .02, 0); for (const s of [-1, 1]) b.add(zyl(.21, .21, .16, 12), '#ff4d5e', s * .55, -.02, 0, 0, 0, PI / 2).add(zyl(.13, .13, .19, 10), '#26324f', s * .57, -.02, 0, 0, 0, PI / 2); },
    propeller(b, l, dreh) { const F = ['#ff4d5e', '#ffd02e', '#27b5d9', '#3ecf6a']; for (let i = 0; i < 8; i++) b.add(new THREE.SphereGeometry(.55, 3, 6, i / 8 * TAU, TAU / 8, 0, PI / 2), F[i % 4], 0, .14, 0); b.add(zyl(.34, .38, .06, 12), '#ff4d5e', 0, .22, .46, -.1).add(zyl(.03, .03, .2, 6), '#26324f', 0, .76, 0); const p = Bau(); for (const s of [-1, 1]) p.add(box(.42, .03, .14), s > 0 ? '#ffd02e' : '#ff4d5e', s * .23, 0, 0, s * .35); const n = p.netz(); n.position.y = .87; dreh.push([n, 9]); },
    pirat(b0) { const b = { add: (g, c, x, y, z, ...q) => (b0.add(g, c, x, y + .1, z - .05, ...q), b) }; b.add(halb(.53), '#26242c', 0, .06, 0).add(halbrund(.82, .12), '#26242c', 0, .16, .2).add(box(1.64, .1, .5), '#26242c', 0, .16, .08).add(new THREE.TorusGeometry(.8, .035, 5, 18, PI), '#ffc21f', 0, .18, .3, 0, 0, 0, 1, .85, 1).add(kug(.15, 9, 7), '#fff', 0, .5, .32, 0, 0, 0, 1, 1, .4).add(box(.14, .1, .08), '#fff', 0, .35, .34); for (const s of [-1, 1]) b.add(kug(.04, 6, 5), '#26242c', s * .06, .51, .38); },
    zauberer(b) { b.add(zyl(.82, .86, .08, 16), '#5b35c9', 0, .16, 0).add(keg(.52, .7, 12), '#6b42e0', 0, .54, 0).add(keg(.3, .7, 10), '#6b42e0', .08, .98, -.06, -.15, 0, -.3).add(zyl(.51, .53, .13, 14), '#ffc21f', 0, .25, 0); for (const [x, y, z] of [[.1, .52, .3], [-.24, .4, .36], [.14, .95, .13]]) b.add(stern(.09, .04), '#ffe27a', x, y, z, -.4); },
    krone(b) { b.add(zyl(.5, .47, .28, 18, false), '#ffc21f', 0, .36, 0); for (let i = 0; i < 6; i++) { const w = i / 6 * TAU + .52; b.add(keg(.16, .38, 4), '#ffc21f', Math.cos(w) * .42, .66, Math.sin(w) * .42).add(kug(.07, 7, 6), i % 2 ? '#e8304f' : '#27b5d9', Math.cos(w) * .42, .88, Math.sin(w) * .42).add(kug(.06, 6, 5), '#e8304f', Math.cos(w) * .5, .37, Math.sin(w) * .5); } },
  };
  const KLEIDER = {
    jacke: { oben: '#17b3a6', bein: '#26324f', schuh: INK, akzent: '#ff4d5e', extra(b) { b.add(ring(.42, .13), '#ff4d5e', 0, 1.62, 0, PI / 2).add(box(.09, .75, .04), '#0d8379', 0, 1.15, .46, .08).add(zyl(.505, .515, .1, 9), '#0d8379', 0, .74, 0); } },
    kapuze: { oben: '#ff5a4a', bein: '#3a4a78', schuh: '#fff', akzent: '#fff', extra(b) { b.add(ring(.4, .16), '#d93a30', 0, 1.6, -.06, PI / 2 - .25).add(box(.5, .26, .1), '#d93a30', 0, .92, .44, .08); for (const s of [-1, 1]) b.add(box(.035, .3, .03), '#fff', s * .11, 1.42, .45); } },
    trikot: { oben: '#fff', bein: '#1f6fd0', schuh: '#ffb91f', akzent: '#1f6fd0', extra(b) { for (let i = 0; i < 3; i++) { const y = .85 + i * .27; b.add(zyl(.485 - i * .023, .495 - i * .023, .13, 12), '#1f6fd0', 0, y, 0); } b.add(ring(.33, .06), '#ffb91f', 0, 1.62, 0, PI / 2).add(box(.09, .34, .04), '#ffb91f', 0, 1.14, .47); } },
    raumanzug: { oben: '#f3f6fb', bein: '#dfe6f0', schuh: '#ff7a2e', akzent: '#ff7a2e', extra(b) { b.add(ring(.44, .12), '#c3cedd', 0, 1.62, 0, PI / 2).add(box(.46, .32, .12), '#5b6b84', 0, 1.16, .43).add(kug(.05, 6, 5), '#ff4d5e', -.13, 1.2, .5).add(kug(.05, 6, 5), '#5dff9a', 0, 1.2, .5).add(kug(.05, 6, 5), '#ffd02e', .13, 1.2, .5).add(zyl(.51, .52, .1, 12), '#ff7a2e', 0, .76, 0); } },
    held: { oben: '#2b57e0', bein: '#2b57e0', schuh: '#e8304f', akzent: '#ffd02e', extra(b) { b.add(zyl(.505, .515, .13, 12), '#ffd02e', 0, .76, 0).add(stern(.25, .06), '#ffd02e', 0, 1.24, .42, -.08).add(ring(.36, .07), '#e8304f', 0, 1.62, 0, PI / 2); } },
    ritter: { oben: '#aab6c4', bein: '#8996a6', schuh: '#5d6a7a', akzent: '#ffc21f', extra(b) { b.add(zyl(.51, .52, .12, 10), '#7a4a2b', 0, .77, 0).add(box(.17, .15, .08), '#ffc21f', 0, .77, .5).add(box(.1, .6, .06), '#d92f45', 0, 1.22, .45, .08).add(box(.4, .1, .06), '#d92f45', 0, 1.3, .45, .08).add(ring(.38, .1), '#8996a6', 0, 1.62, 0, PI / 2); for (const s of [-1, 1]) b.add(kug(.24, 8, 6), '#cdd6e0', s * .5, 1.52, 0, 0, 0, 0, 1, .75, 1); } },
  };
  // bew: bewegte Teile, bekommen (Zeit, laeuft gerade)
  const RUECKEN = {
    ohne() {},
    rucksack(b) { b.add(box(.62, .75, .36), '#7a4a2b', 0, 1.2, -.54).add(box(.44, .3, .14), '#9a6238', 0, 1.05, -.76).add(zyl(.13, .13, .72, 8), '#ffb347', 0, 1.66, -.52, 0, 0, PI / 2); },
    umhang(b, l, bew, leib) { const g = new THREE.PlaneGeometry(1, 1.25, [4, 8, 16, 20][FE.stufe], [5, 10, 18, 24][FE.stufe]).toNonIndexed(); g.translate(0, -.62, 0); const n = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#e8304f', flatShading: !FE.stufe, side: THREE.DoubleSide, roughness: .8 })), o = g.attributes.position.array.slice(); n.castShadow = true; n.position.set(0, 1.62, -.42); leib.add(n); bew.push((t, lauf) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = -o[i * 3 + 1]; p.setX(i, o[i * 3] * (.75 + y * .45)); p.setZ(i, -y * (lauf ? .75 : .22) - Math.sin(t * (lauf ? 11 : 3) - y * 3 + o[i * 3]) * .1 * y); } p.needsUpdate = true; g.computeVertexNormals(); if (FE.stufe) g.attributes.normal.array.set(FE.normalen(p.array, -1)); }); },
    fluegel(b, l, bew, leib) { const F = [-1, 1].map(s => { const k = Bau(); if (FE.stufe > 1) for (let e = 0; e < 3; e++) for (let i = 0; i < 11 - e * 2; i++) { const u = i / 10, L = (.95 - e * .24) * (.55 + u * .5); k.add(kug(.09, 12, 8), ['#fff', '#eaf4ff', '#d5e8fb'][e], s * (.12 + u * .85 + Math.sin(u) * L * .28), .42 + Math.sin(u * 2.4) * .25 - L * .5 + e * .05, e * .03, 0, 0, s * (.15 + u * .75), .8, L / .16, .22); } else for (let i = 0; i < 4; i++) k.add(kug(.3, 8, 6), i % 2 ? '#dff1ff' : '#fff', s * (.3 + i * .24), .28 - i * .17 + (i ? 0 : -.05), 0, 0, 0, s * (.5 - i * .32), 1.15 - i * .1, .5, .22); const n = k.netz(); n.position.set(s * .1, 1.4, -.48); leib.add(n); return n; }); bew.push((t, lauf) => F.forEach((n, i) => n.rotation.y = (i ? 1 : -1) * (.35 + Math.sin(t * (lauf ? 13 : 3.2)) * .35))); },
    jetpack(b, l, bew, leib) { for (const s of [-1, 1]) b.add(zyl(.19, .19, .75, 10), '#c3cedd', s * .22, 1.2, -.58).add(halb(.19, 10), '#e8304f', s * .22, 1.57, -.58).add(zyl(.1, .17, .16, 10), '#5b6b84', s * .22, .77, -.58); b.add(box(.3, .3, .14), '#5b6b84', 0, 1.25, -.5); const k = Bau(); for (const s of [-1, 1]) k.add(keg(.14, .5, 8), '#ff7a1a', s * .22, -.25, 0, PI).add(keg(.08, .32, 8), '#ffe27a', s * .22, -.18, .02, PI); const n = k.netz(true); n.position.set(0, .7, -.58); leib.add(n); bew.push((t, lauf) => n.scale.y = (lauf ? 1.5 : .55) + Math.sin(t * 40) * .15); },
  };
  // Taenze, eigene Bewegungen. k: { leib, kopf, arme: [links, rechts], beine }, t in Sekunden
  const TAENZE = {
    winken(k, t) { k.arme[1].rotation.z = 2.5 + Math.sin(t * 9) * .4; k.leib.rotation.z = Math.sin(t * 4.5) * .06; k.kopf.rotation.z = -.12; },
    flummi(k, t) { const h = Math.abs(Math.sin(t * 5)); k.leib.position.y += h * 1.05; k.leib.scale.set(1.08 - h * .12, .88 + h * .18, 1.08 - h * .12); k.arme.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (.6 + h * 2)); k.beine.forEach((b, i) => b.rotation.x = (i ? 1 : -1) * h * .5); },
    kreisel(k, t) { k.leib.rotation.y = t * 9; k.leib.rotation.z = Math.sin(t * 2.2) * .16; k.arme.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * 1.5); k.beine[1].rotation.x = -.7; },
    welle(k, t) { const s = Math.sin(t * 5); k.arme[0].rotation.z = -1.5 - s * .75; k.arme[1].rotation.z = 1.5 - s * .75; k.leib.rotation.z = s * .16; k.leib.position.x = s * .22; k.kopf.rotation.z = -s * .22; k.leib.position.y += Math.abs(Math.cos(t * 5)) * .08; k.beine.forEach((b, i) => b.rotation.z = s * .15); },
    automat(k, t) { const n = Math.floor(t * 3.2), u = Math.min(1, (t * 3.2 % 1) * 5), P = [[0, 1.5, .4], [1.5, 0, -.4], [1.5, 1.5, 0], [-.3, 2.8, .5], [2.8, -.3, -.5], [0, 0, 0]], a = P[n % 6], b = P[(n + 1) % 6], m = i => a[i] + (b[i] - a[i]) * u; k.arme[0].rotation.x = -m(0); k.arme[1].rotation.x = -m(1); k.leib.rotation.y = m(2); k.kopf.rotation.y = -m(2) * 1.4; k.leib.position.y -= (n % 2 ? u : 1 - u) * .06; },
    kopfstand(k, t) { k.leib.rotation.x = PI; k.leib.rotation.y = t * 6; k.leib.position.y += .02; k.beine.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * (.7 + Math.sin(t * 6) * .35); b.rotation.x = Math.sin(t * 6 + i * 3) * .4; }); k.arme.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * 2.3); },
  };

  // Haltungen fuer die Bilder, die Spiele bekommen (bilder.js)
  Object.assign(TAENZE, {
    jubeln(k) { k.arme.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * 2.55); k.kopf.rotation.x = -.16; k.beine.forEach((b, i) => b.rotation.z = (i ? 1 : -1) * .16); },
    sprung(k) { k.leib.rotation.x = .1; k.arme.forEach((a, i) => a.rotation.set(i ? -2.5 : .7, 0, (i ? 1 : -1) * .3)); k.beine.forEach((b, i) => b.rotation.x = i ? -.9 : .75); },
    aua(k) { k.leib.rotation.x = -.2; k.kopf.rotation.set(.34, 0, .2); k.arme.forEach((a, i) => a.rotation.set(-.9, 0, (i ? 1 : -1) * .5)); k.beine.forEach((b, i) => b.rotation.x = i ? .15 : -.3); },
    zeigen(k) { k.arme[1].rotation.set(-1.55, 0, .1); k.arme[0].rotation.z = -.5; k.leib.rotation.x = .06; k.beine.forEach((b, i) => b.rotation.x = i ? .25 : -.3); },
  });

  function baue(a) {
    a = { ...LADEN.start, ...a }; const g = new THREE.Group(), leib = new THREE.Group(), innen = new THREE.Group(), K = KLEIDER[a.kleid] || KLEIDER.jacke, F = (KOEPFE[a.figur] || KOEPFE.mensch)(a), bew = [], dreh = [];
    if (FE.stufe > 1) return GE.baue(a, K, F, HUETE, RUECKEN, TAENZE);
    const M = 1.25; innen.position.y = -M; leib.add(innen); g.add(leib); // dreht sich um die Koerpermitte
    const b = Bau(), l = Bau(); b.add(zyl(.4, .5, .95, 12), K.oben, 0, 1.15, 0); K.extra(b); F.schwanz?.(b); (RUECKEN[a.ruecken] || RUECKEN.ohne)(b, l, bew, innen); innen.add(b.netz());
    const kopf = new THREE.Group(), kb = Bau(), kl = Bau(); kopf.position.y = 2.02; F.kopf(kb, kl); (HUETE[a.hut] || HUETE.ohne)(kb, kl, dreh); kopf.add(kb.netz(), kl.netz(true)); dreh.forEach(([n]) => kopf.add(n)); kopf.traverse(o => o.receiveShadow = false); innen.add(kopf); // sonst verschwindet das Gesicht im Schatten der Hutkrempe
    const beine = [-1, 1].map(s => { const n = Bau().add(zyl(.17, .18, .65, 8), K.bein, 0, -.32, 0).add(box(.3, .18, .46), K.schuh, 0, -.62, .07).netz(); n.position.set(s * .21, .72, 0); innen.add(n); return n; });
    const arme = [-1, 1].map(s => { const n = Bau().add(zyl(.13, .13, .66, 8), K.oben, 0, -.28, 0).add(zyl(.145, .145, .1, 8), K.akzent, 0, -.56, 0).add(kug(.15, 8, 6), F.hand, 0, -.68, 0).add(kug(FE.stufe ? .06 : .001, 8, 6), F.hand, -s * .03, -.65, .13, 0, 0, 0, 1, 1.4, 1).netz(); n.position.set(s * .52, 1.52, 0); innen.add(n); return n; });
    const teile = { leib, kopf, arme, beine };
    return { g, kopf, farben: { skin: F.hand, top: K.oben, legs: K.bein, accent: K.akzent }, tick(t, lauf, tanz) {
      const s = lauf ? Math.sin(t * 15) : 0; leib.position.set(0, M + Math.abs(s) * .12 + (lauf || tanz ? 0 : Math.sin(t * 2.4) * .03), 0); leib.rotation.set(0, 0, 0); leib.scale.setScalar(1); kopf.rotation.set(0, 0, 0);
      beine.forEach((b, i) => b.rotation.set((i ? 1 : -1) * s * .9, 0, 0)); arme.forEach((b, i) => b.rotation.set((i ? -1 : 1) * s * .9, 0, (i ? 1 : -1) * .2));
      if (tanz && !lauf) TAENZE[tanz]?.(teile, t); bew.forEach(f => f(t, lauf)); dreh.forEach(([n, v]) => n.rotation.y = t * v);
    } };
  }
  return { baue, stern };
};
