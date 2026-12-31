// Ready-made pictures of the character and pets for the games: each pose is a transparent image, so the games need no 3D.
// All pictures of a character are the same size, with the feet at the bottom centre. side, walk, jump, attack and hurt face right.
window.Images = (() => {
  let V = null; const memo = new Map();
  function open() {
    if (V) return V; const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.NoToneMapping; r.setPixelRatio(1);
    const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 60), light = new THREE.DirectionalLight('#fff4e0', 2.7), rim = new THREE.DirectionalLight('#cfe6ff', 1.1); light.position.set(-3, 7, 8); rim.position.set(5, 4, -6); scene.add(light, rim, new THREE.HemisphereLight('#e4f2ff', '#8a7a8a', 1.8));
    return V = { c, r, scene, camera };
  }
  // [name, rotation, time, running, pose]. Walk pictures: four moments of one step
  const run = (tempo, d) => [0, 1, 2, 3].map(i => ['walk', d, (i + .5) / 4 * Math.PI * 2 / tempo, true, '']);
  const POSES = { character: t => [['idle', .25, .4, false, ''], ['side', 1.2, .4, false, ''], ...run(t, 1.3), ['jump', 1.2, 0, false, 'jump'], ['cheer', .15, 0, false, 'cheer'], ['attack', 1.2, 0, false, 'shown'], ['hurt', 1.05, 0, false, 'aua']], pet: () => [['idle', .4, .4, false, ''], ['side', 1.12, .4, false, ''], ...run(13, 1.25), ['jump', 1.1, .3, false, 'jump'], ['cheer', .25, .26, false, 'cheer'], ['attack', 1.12, .2, false, 'attack'], ['hurt', .95, .2, false, 'hurt']] };
  function make(f, poses, wide, up, world, torso) {
    const { c, r, scene, camera } = open(), off = { walk: [] }, b = world * wide / up; r.setSize(wide, up, false); Object.assign(camera, { left: -b / 2, right: b / 2, top: world * .955, bottom: -world * .045 }); camera.updateProjectionMatrix(); camera.position.set(0, 3.2, 20); camera.lookAt(0, 0, 0); camera.position.y = 3.2;
    scene.add(f.g); f.tick(0, false, 'cheer'); const y = torso.position.y;
    for (const [n, d, t, l, p] of poses) { f.g.rotation.y = d; f.tick(t, l, p); if (p) torso.position.y = y; r.render(scene, camera); let u = c.toDataURL('image/webp', .86); if (n === 'walk') off.walk.push(u); else off[n] = u; }
    scene.remove(f.g); f.g.traverse(o => { o.geometry?.dispose(); }); return off;
  }
  // Drawn once, kept in memory until something changes
  const getData = (k, f) => { let b = memo.get(k); if (!b) { if (memo.size > 12) memo.clear(); memo.set(k, b = f()); } return b; };
  return {
    character: (a, mass = 1) => getData(JSON.stringify([World.kind(), a, mass]), () => { const f = World.build.construct(a), big = f.up > 2.8; return make(f, POSES.character(!f.up ? 15 : big ? 12 : 14), Math.round(224 * mass), Math.round(288 * mass), big ? 4.1 : f.up ? 3.75 : 3.9, f.g.children[0]); }),
    pet: (p, mass = 1) => { const { n, ...q } = p; return getData(JSON.stringify([World.kind(), q, mass]), () => { const f = World.petBuild.construct(q); return make(f, POSES.pet(), Math.round(224 * mass), Math.round(224 * mass), 2.5, f.g.children[0].children[0]); }); },
  };
})();
