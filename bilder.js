// Fertige Bilder von Spielfigur und Pets fuer die Spiele: jede Haltung ein durchsichtiges Bild. Die Spiele brauchen so kein 3D.
// Alle Bilder einer Figur sind gleich gross, die Fuesse stehen unten in der Mitte. side, walk, jump, attack und hurt schauen nach rechts.
window.Bilder = (() => {
  let V = null; const merk = new Map();
  function auf() {
    if (V) return V; const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.NoToneMapping; r.setPixelRatio(1);
    const szene = new THREE.Scene(), kamera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 60), licht = new THREE.DirectionalLight('#fff4e0', 2.7), rand = new THREE.DirectionalLight('#cfe6ff', 1.1); licht.position.set(-3, 7, 8); rand.position.set(5, 4, -6); szene.add(licht, rand, new THREE.HemisphereLight('#e4f2ff', '#8a7a8a', 1.8));
    return V = { c, r, szene, kamera };
  }
  // [Name, Drehung, Zeit, laeuft, Haltung]. Laufbilder: vier Zeitpunkte eines Schritts
  const lauf = (tempo, d) => [0, 1, 2, 3].map(i => ['walk', d, (i + .5) / 4 * Math.PI * 2 / tempo, true, '']);
  const POSEN = { figur: t => [['idle', .25, .4, false, ''], ['side', 1.2, .4, false, ''], ...lauf(t, 1.3), ['jump', 1.2, 0, false, 'sprung'], ['cheer', .15, 0, false, 'jubeln'], ['attack', 1.2, 0, false, 'zeigen'], ['hurt', 1.05, 0, false, 'aua']], pet: () => [['idle', .4, .4, false, ''], ['side', 1.12, .4, false, ''], ...lauf(13, 1.25), ['jump', 1.1, .3, false, 'jump'], ['cheer', .25, .26, false, 'cheer'], ['attack', 1.12, .2, false, 'attack'], ['hurt', .95, .2, false, 'hurt']] };
  function mache(f, posen, breit, hoch, welt, leib) {
    const { c, r, szene, kamera } = auf(), aus = { walk: [] }, b = welt * breit / hoch; r.setSize(breit, hoch, false); Object.assign(kamera, { left: -b / 2, right: b / 2, top: welt * .955, bottom: -welt * .045 }); kamera.updateProjectionMatrix(); kamera.position.set(0, 3.2, 20); kamera.lookAt(0, 0, 0); kamera.position.y = 3.2;
    szene.add(f.g); f.tick(0, false, ''); const y = leib.position.y;
    for (const [n, d, t, l, p] of posen) { f.g.rotation.y = d; f.tick(t, l, p); if (p) leib.position.y = y; r.render(szene, kamera); let u = c.toDataURL('image/webp', .86); if (n === 'walk') aus.walk.push(u); else aus[n] = u; }
    szene.remove(f.g); f.g.traverse(o => { o.geometry?.dispose(); }); return aus;
  }
  // Einmal gemalt, bleibt im Speicher, bis sich etwas aendert
  const hole = (k, f) => { let b = merk.get(k); if (!b) { if (merk.size > 12) merk.clear(); merk.set(k, b = f()); } return b; };
  return {
    figur: (a, mass = 1) => hole(JSON.stringify([Welt.art(), a, mass]), () => { const f = Welt.bau.baue(a), gross = f.hoch > 2.8; return mache(f, POSEN.figur(!f.hoch ? 15 : gross ? 12 : 14), Math.round(224 * mass), Math.round(288 * mass), gross ? 4.1 : f.hoch ? 3.75 : 3.9, f.g.children[0]); }),
    pet: (p, mass = 1) => { const { n, ...q } = p; return hole(JSON.stringify([Welt.art(), q, mass]), () => { const f = Welt.petbau.baue(q); return mache(f, POSEN.pet(), Math.round(224 * mass), Math.round(224 * mass), 2.5, f.g.children[0].children[0]); }); },
  };
})();
