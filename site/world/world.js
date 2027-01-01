// 3D island world. Only knows scene names and colours, all texts are in topics.js.
window.World = (() => {
  let kind = 'sky'; // environment: deepsea, sea, sky or outerspace, see environment.js
  const TAU = Math.PI * 2;
  let list = [], N = 1, R = 18; // current island world
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('world');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); }
  catch (e) { return { ok: false, ring() {}, map() {}, state() {}, direction: () => -1, showAll() {}, pause() {}, avatar() {}, pets() {}, doDance() {}, zoomTo() {}, surroundings() {}, flyTo(isNew) { isNew(); }, character: null }; }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 1, 220);
  scene.fog = new THREE.Fog('#ffffff', 34, 105);
  const sun = new THREE.DirectionalLight('#fff', 2.7);
  sun.position.set(-13, 24, R + 17); sun.target.position.set(0, 0, R);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 13, bottom: -11, near: 5, far: 65 });
  const sky = new THREE.HemisphereLight('#cfe9ff', '#8a5a4a', 1.5);
  scene.add(sun, sun.target, sky);

  let seed = 7; const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const zw = (a, b) => a + chance() * (b - a);

  const FE = FINE({ THREE }); // detail.js: level of detail per world
  FE.set(kind);
  // Collects many simple shapes into one single mesh with vertex colours (fast on phones too)
  function Builder() {
    const p = [], c = [], N = [], stage = FE.stage, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), f = new THREE.Color();
    const build = {
      add(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
        const own = stage && !g.parameters && !g.attributes.normal; if (stage) g = FE.shape(g, Math.max(Math.abs(sx), Math.abs(sy), Math.abs(sz)), color);
        g = g.index ? g.toNonIndexed() : g.clone();
        m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
        g.applyMatrix4(m);
        let a = g.attributes.position.array;
        if (own && stage) { // Terrain: get colours per face, then smooth and refine
          const cc = []; for (let i = 0; i < a.length; i += 9) { FE.dampen(f.set(typeof color === 'function' ? color((a[i + 1] + a[i + 4] + a[i + 7]) / 3, i / 9) : color)); for (let k = 0; k < 3; k++) cc.push(f.r, f.g, f.b); }
          const [P, Q, C] = FE.terrain(a, cc, stage > 1 ? 2 : 1); build.done(P, Q, C); return build;
        }
        if (stage) { if (!g.attributes.normal) g.computeVertexNormals(); const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) N.push(n[i]); }
        for (let i = 0; i < a.length; i += 9) {
          const my = (a[i + 1] + a[i + 4] + a[i + 7]) / 3;
          f.set(typeof color === 'function' ? color(my, i / 9) : color); if (stage) FE.dampen(f);
          for (let k = 0; k < 9; k++) p.push(a[i + k]);
          for (let k = 0; k < 3; k++) c.push(f.r, f.g, f.b);
        }
        return build;
      },
      // adds another build rotated: first tilt around x, then turn around y
      plus(k, x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0) { const d = k.data(), mm = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')), new THREE.Vector3(s, s, s)), v = new THREE.Vector3(); for (let i = 0; i < d.p.length; i += 3) { v.set(d.p[i], d.p[i + 1], d.p[i + 2]).applyMatrix4(mm); p.push(v.x, v.y, v.z); c.push(d.c[i], d.c[i + 1], d.c[i + 2]); v.set(d.N[i], d.N[i + 1], d.N[i + 2]).transformDirection(mm); N.push(v.x, v.y, v.z); } return build; },
      data: () => ({ p, N, c }),
      done(P, Q, C) { for (let i = 0; i < P.length; i++) { p.push(P[i]); N.push(Q[i]); c.push(C[i]); } return build; },
      get metal() { return build.two ||= Builder(); }, // second mesh of metal, only in outer space
      net(glows, kind) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
        if (stage) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals();
        const n = new THREE.Mesh(g, glows ? new THREE.MeshBasicMaterial({ vertexColors: true }) : stage ? FE.fabric(kind)
          : new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .82 }));
        if (!glows) n.castShadow = n.receiveShadow = true;
        if (build.two) n.add(build.two.net(false, { metal: .45, plates: 1 }));
        return n;
      },
    };
    return build;
  }
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  const cyl = (o, u, h, s = 12, isOpen = false, a = 0, l = TAU) => new THREE.CylinderGeometry(o, u, h, s, 1, isOpen, a, l);
  const cone = (r, h, s = 8) => new THREE.ConeGeometry(r, h, s);
  const ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
  const ballAt = (r, a = 16, b = 10) => new THREE.SphereGeometry(r, a, b);

  let AROUND = null; // environment.js
  let asPlace = false; // Places on a map only get a flat base plate instead of a rock
  function rock(build, top, rim, stone) {
    if (!asPlace && AROUND.island[kind]) return AROUND.island[kind](build, top, rim);
    if (asPlace && kind === 'outerspace') return; // stands on the platform from environment.js
    const S = 30, P = asPlace ? [[0, .02], [2.6, .05], [4.8, .02], [6.1, -.05], [6.5, -.6]] : [[0, .02], [2.6, .05], [4.8, .02], [6.1, -.05], [6.5, -.55], [5.9, -1.3], [4.9, -2.7], [3.5, -4.4], [2, -6.2], [.7, -8], [0, -8.8]];
    const v = P.map(([r, y], i) => Array.from({ length: S }, (_, s) => {
      const w = s / S * TAU, j = i < 3 ? 1 : 1 + Math.sin(w * 3 + 1) * .05 + zw(-.07, .07) * (i > 4 ? 1.9 : .8);
      return [Math.cos(w) * r * j, y + (i > 4 ? zw(-.45, .45) : 0), Math.sin(w) * r * j];
    }));
    P.slice(1).forEach((_, i) => {
      const a = [];
      for (let s = 0; s < S; s++) {
        const t = (s + 1) % S, A = v[i][s], B = v[i][t], C = v[i + 1][s], D = v[i + 1][t];
        a.push(...A, ...B, ...C, ...B, ...D, ...C);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
      build.add(g, () => i < 3 ? top[Math.floor(chance() * top.length)] : i < 4 ? rim : stone[Math.min(stone.length - 1, Math.floor((i - 4) / 2 + chance() * .9))]);
    });
  }
  const tree = (b, x, z, s = 1, f = ['#2f9e5a', '#43b868', '#6ccf73']) => {
    if (FE.stage) { // Fir tree made of branches
      const E = FE.stage > 1 ? 7 : 5, Z = FE.stage > 1 ? 11 : 8; b.add(cyl(.05, .16, 2.3, 8), '#6b4329', x, 1.1 * s, z, 0, 0, 0, s);
      for (let e = 0; e < E; e++) { const u = e / (E - 1), r = .82 * (1 - u * .78), y = .62 + u * 1.55; for (let i = 0; i < Z - (e > E - 3 ? 3 : 0); i++) { const w = i / Z * TAU * (e > E - 3 ? Z / (Z - 3) : 1) + e * .55, k = r * (.85 + ((i * 7 + e * 3) % 5) * .07); b.add(cone(.13, 1, 4), f[(i + e) % f.length], x + Math.sin(w) * k * .5 * s, (y - .06) * s, z + Math.cos(w) * k * .5 * s, Math.PI / 2 + .42, w, 0, s * (1.5 - u * .5), k * s, s * .55); } }
      b.add(cone(.13, .5, 6), f[f.length - 1], x, 2.4 * s, z, 0, 0, 0, s); return;
    }
    b.add(cyl(.09, .14, .8, 6), '#7a4a2b', x, .4 * s, z, 0, 0, 0, s);
    f.forEach((k, i) => b.add(cone(.72 - i * .17, .85, 7), k, x, (.95 + i * .48) * s, z, 0, i, 0, s));
  };
  const palm = (b, x, z, s = 1) => {
    if (FE.stage) { // curved trunk with rings, fronds made of leaflets, coconuts
      for (let i = 0; i < 9; i++) b.add(cyl(.1, .135, .28, 8), i % 2 ? '#a8703c' : '#8f5c30', x + i * i * .0085 * s, (.12 + i * .25) * s, z, 0, 0, -.028 * i, s);
      const X = x + .72 * s, Y = 2.32 * s; for (let i = 0; i < 9; i++) { const w = i / 9 * TAU; for (let k = 1; k < 8; k++) { const u = k / 8, r = u * 1.45, y = .22 * Math.sin(u * 2.2) * 1.4 - u * u * .85; for (const q of [-1, 1]) b.add(cone(.075, .62 * (1.15 - u * .7), 3), (i + k) % 2 ? '#2fa35c' : '#54bf62', X + (Math.cos(w) * r - Math.sin(w) * q * .2) * s, Y + y * s, z + (Math.sin(w) * r + Math.cos(w) * q * .2) * s, 0, -w + q * -.95, -Math.PI / 2 - .35, s, s, s * .5); } }
      for (let i = 0; i < 3; i++) b.add(ballAt(.12, 8, 6), '#6b4329', X + Math.cos(i * 2.1) * .16 * s, Y - .12 * s, z + Math.sin(i * 2.1) * .16 * s, 0, 0, 0, s); return;
    }
    for (let i = 0; i < 5; i++) b.add(cyl(.11, .15, .5, 6), i % 2 ? '#a8703c' : '#8f5c30', x + i * i * .025 * s, (.22 + i * .44) * s, z, 0, 0, -.05 * i, s);
    for (let i = 0; i < 7; i++) { const w = i / 7 * TAU; b.add(cone(.22, 1.5, 4), i % 2 ? '#2fa35c' : '#54bf62', x + (.5 + Math.cos(w) * .6) * s, 2.2 * s, z + Math.sin(w) * .6 * s, Math.sin(w) * 1.9, 0, -Math.cos(w) * 1.9, s, s, s * .5); }
  };
  const chunk = (b, n, f) => { for (let i = 0; i < n; i++) { const w = zw(0, TAU), r = zw(4.6, 5.7); if (Math.sin(w) > .55) continue; b.add(ico(zw(.16, .42)), f, Math.cos(w) * r, .12, Math.sin(w) * r, zw(0, 3), zw(0, 3)); } };

  const FIG = CHARACTER({ FE, THREE, Builder, box, cyl, cone, ico, ballAt, TAU }); // character.js
  const PET = PET_BUILD({ FE, THREE, Builder, box, cyl, cone, ico, ballAt, TAU }); // pets.js
  AROUND = ENVIRONMENT({ FE, renderer, THREE, scene, Builder, box, cyl, cone, ico, ballAt, zw, chance, TAU });
  const character = a => { const f = FIG.construct(a); if (kind === 'deepsea' || kind === 'outerspace') AROUND.helmet(f.head); return f; };
  // Place with a game: arcade machine with the three stars above it
  function arcade(b, l, x, z) {
    b.add(cyl(1.65, 1.8, .28, 10), '#f4ead8', x, .16, z).add(box(1.5, 1.5, 1.2), '#e8304f', x, 1.05, z).add(box(1.5, 1.5, .8), '#e8304f', x, 2.5, z - .2).add(box(1.66, .5, 1.1), '#ffc21f', x, 3.4, z - .05).add(box(1.5, .16, .7), '#26324f', x, 1.85, z + .42, .25);
    for (const s of [-1, 1]) b.add(box(.12, 3.1, 1.3), '#ffc21f', x + s * .8, 1.75, z);
    b.add(cyl(.04, .04, .3, 6), '#cfd6dd', x - .4, 2.05, z + .45).add(ballAt(.12, 8, 6), '#ffd02e', x - .4, 2.25, z + .45); for (const i of [0, 1]) b.add(cyl(.09, .09, .1, 8), i ? '#5dff9a' : '#6ff3ff', x + .15 + i * .28, 1.98, z + .45);
    l.add(box(1.2, .9, .05), '#12305e', x, 2.6, z + .22).add(cyl(.27, .27, .04, 3), '#ffe27a', x, 2.6, z + .27, Math.PI / 2, 0, -Math.PI / 2);
  }
  const GOLD = new THREE.MeshStandardMaterial({ color: '#ffc21f', emissive: '#ff9d00', emissiveIntensity: .35, flatShading: true, roughness: .4 }), GRAY = new THREE.MeshStandardMaterial({ color: '#eef3f8', flatShading: true });
  function threeStars() { const g = new THREE.Group(), f = FIG.star(.62, .24); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(f, GRAY); m.position.set((i - 1) * 1.3, i === 1 ? .3 : 0, 0); m.rotation.z = (1 - i) * .16; g.add(m); } return g; }
  // Place without a game: building site, returns the rotating crane arm
  function site(b, x, z) {
    if (FE.stage > 2) return AROUND.site(b, x, z);
    b.add(cyl(1.7, 1.85, .22, 9), '#c9a26b', x, .14, z).add(cone(.75, .6, 8), '#a97c48', x + .8, .5, z - .3).add(box(.34, 3.6, .34), '#ffb91f', x - .35, 1.95, z - .5).add(box(.9, .3, .9), '#8a93a3', x - .35, .35, z - .5);
    for (let i = 0; i < 4; i++) b.add(box(.36, .06, .36), '#e08a00', x - .35, 1 + i * .75, z - .5, 0, i % 2 ? .5 : -.5);
    for (const y of [.62, 1]) for (let i = 0; i < 6; i++) b.add(box(.4, .24, .1), i % 2 ? '#fff' : '#ff5a2e', x - 1 + i * .4, y, z + .95); for (const s of [-1, 1]) b.add(box(.12, 1.2, .16), '#5d6a7a', x + s * 1.05, .7, z + .9);
    b.add(cone(.2, .55, 8), '#ff5a2e', x + 1.5, .5, z + .75).add(cyl(.15, .16, .1, 8), '#fff', x + 1.5, .5, z + .75);
    const k = Builder().add(box(3, .26, .3), '#ffb91f', .85, 0, 0).add(box(.6, .5, .5), '#5d6a7a', -.75, -.05, 0).add(box(.5, .5, .5), '#6ff3ff', 0, .1, 0).add(cyl(.025, .025, 1.3, 5), '#26324f', 2.1, -.7, 0).add(box(.55, .4, .45), '#e8304f', 2.1, -1.5, 0), g = new THREE.Group(); g.add(k.net()); g.position.set(x - .35, 3.9, z - .5); return g;
  }

  // Every function builds an island and returns the movement per frame
  const building = {
    fractions(b, l, gr) {
      rock(b, ['#6fcf5b', '#7ddb66', '#62c257'], '#4a9e44', ['#c98a5a', '#a9694a', '#84503f', '#643c38']);
      // Giant cake in eighths, one piece floats out
      const st = i => { const k = Builder(), a = i * TAU / 8 + .025, L = TAU / 8 - .05;
        const seg = (r, h, y, f) => { k.add(cyl(r, r, h, 5, false, a, L), f, 0, y, 0);
          for (const w of [a, a + L]) { const g = new THREE.PlaneGeometry(r, h); k.add(g, f, Math.sin(w) * r / 2, y, Math.cos(w) * r / 2, 0, w - Math.PI / 2, 0); } };
        seg(2.7, .6, .4, '#f3b562'); seg(2.72, .22, .8, '#fff6e6'); seg(2.7, .6, 1.2, '#f3b562'); seg(2.78, .34, 1.66, ['#ff5d73', '#ff8597'][i % 2]);
        const w = a + L / 2; k.add(ballAt(.27, 10, 8), '#fff', Math.sin(w) * 2.1, 1.95, Math.cos(w) * 2.1).add(ballAt(.2, 8, 6), '#d31f3c', Math.sin(w) * 2.1, 2.25, Math.cos(w) * 2.1);
        const n = k.net(); n.material.side = THREE.DoubleSide; return n; };
      const cake = new THREE.Group(); cake.position.set(0, .05, -1.7);
      const pcs = Array.from({ length: 8 }, (_, i) => st(i)); cake.add(...pcs); gr.add(cake);
      b.add(cyl(3.1, 3.25, .16, 28), '#fff', 0, .1, -1.7);
      // Stairs made of fraction bars: 1, 1/2, 1/4, 1/8
      [4, 2, 1, .5].forEach((h, i) => b.add(box(.72, h * .85, .72), ['#1f8fd6', '#22b8a6', '#ffb91f', '#ff6a3d'][i], -4.55 + i * .16, h * .425, -1.6 + i * .98));
      tree(b, 4.6, -1.8, 1.25); tree(b, 5, .3, .9); tree(b, 3.3, -4.4, 1.1); chunk(b, 9, '#b9b2a6');
      return t => { const h = (Math.sin(t * .9) + 1) / 2; pcs[0].position.set(Math.sin(.39) * h * 1.1, .15 + h * 1.5, Math.cos(.39) * h * 1.1); };
    },
    volcanoes(b, l, gr) {
      rock(b, ['#54404a', '#614a50', '#4a3843'], '#3b2b38', ['#6e3b3f', '#532b38', '#3e2131', '#2c1828']);
      const S = 18, pr = [[4.1, 0], [3.2, 1.5], [2.3, 3.2], [1.55, 5], [1.15, 5.9], [.8, 5.2]];
      const v = pr.map(([r, y], i) => Array.from({ length: S }, (_, s) => { const w = s / S * TAU, j = 1 + zw(-.09, .09); return [Math.cos(w) * r * j, y + (i ? zw(-.15, .15) : 0), Math.sin(w) * r * j]; }));
      pr.slice(1).forEach((_, i) => { const a = []; for (let s = 0; s < S; s++) { const t = (s + 1) % S; a.push(...v[i][s], ...v[i + 1][s], ...v[i][t], ...v[i][t], ...v[i + 1][s], ...v[i + 1][t]); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); b.add(g, () => ['#7a4348', '#8c4d4b', '#a35a4c', '#5b3440', '#ff7a1a'][i > 3 ? 3 : Math.min(2, i) - (chance() > .6 && i ? 1 : 0)], 0, 0, -1.6); });
      l.add(cyl(.98, .98, .1, 16), '#ffcf3a', 0, 5.4, -1.6);
      // Lava flows follow the slope
      for (const [w0, len] of [[1.25, 5], [2.3, 3], [.2, 4]]) for (let i = 0; i < len * 4; i++) { const u = i / 20, y = 5.85 - u * 5.9, r = y > 5 ? 1.6 - (y - 5) * .45 : y > 3.2 ? 2.38 - (y - 3.2) * .42 : y > 1.5 ? 3.3 - (y - 1.5) * .53 : 4.2 - y * .6, w = w0 + Math.sin(i * .7) * .07;
        l.add(ico(.36 + u * .12, 1), i % 3 ? '#ff6a12' : '#ffb627', Math.cos(w) * (r + .02), y, -1.6 + Math.sin(w) * (r + .02), 0, i, 0, 1, .85, 1); }
      for (let i = 0; i < 7; i++) { const w = zw(2.2, 7.2); l.add(cyl(.3, .4, .08, 7), '#ff8a1c', Math.cos(w) * 5.1, .06, Math.sin(w) * 5.1, 0, 0, 0, 1, 1, .7); }
      chunk(b, 16, '#3a2733');
      const smoke = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(ico(.75, 1), new THREE.MeshStandardMaterial({ color: i % 3 ? '#8b6a72' : '#ffb27a', flatShading: true, transparent: true })); gr.add(m); return m; });
      const sparks = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(ico(.11), new THREE.MeshBasicMaterial({ color: '#ffd23a' })); gr.add(m); return [m, zw(0, TAU), zw(.7, 2.3), zw(0, 1)]; });
      return t => {
        smoke.forEach((m, i) => { const u = (t * .11 + i / 9) % 1; m.position.set(Math.sin(i * 2.1) * .3 + u * 1.9, 6 + u * 5, -1.6 - u); m.scale.setScalar(.45 + u * 1.9); m.material.opacity = (1 - u) * .92; });
        sparks.forEach(([m, w, s, o]) => { const u = (t * .45 + o) % 1; m.position.set(Math.cos(w) * s * u * 1.7, 5.6 + u * 6 - u * u * 8, -1.6 + Math.sin(w) * s * u * 1.7); });
      };
    },
    solarSystem(b, l, gr) {
      rock(b, ['#7d86c9', '#8a93d6', '#6f78bb'], '#5b63a6', ['#4a4f93', '#3a3d7c', '#2b2c63', '#1f1e4c']);
      for (const [x, z, r] of [[-4, 1.6, .7], [4.3, -.6, .9], [3, 3, .45], [-3.5, -3.4, .6]]) b.add(new THREE.TorusGeometry(r, .16, 5, 14), '#a9b1ec', x, .06, z, Math.PI / 2).add(cyl(r, r, .05, 14), '#5a62a8', x, .05, z);
      b.add(cyl(2.3, 2.5, 2, 20), '#f3f1ff', 0, 1, -2).add(cyl(2.55, 2.55, .24, 20), '#ff7a4a', 0, 2.05, -2);
      b.add(new THREE.SphereGeometry(2.3, 20, 9, 0, TAU, 0, Math.PI / 2), '#c4cbf5', 0, 2.1, -2).add(box(.95, 1.9, .2), '#1c2059', 0, 3.4, -.17, -.62);
      b.add(cyl(.5, .42, 3.2, 14), '#fff', .1, 4.1, .1, .75).add(cyl(.62, .62, .5, 14), '#ff7a4a', .1, 5.2, 1.13, .75).add(box(.7, 1.1, .1), '#1c2059', -1.35, .6, .02, 0, -.6);
      l.add(cyl(.5, .5, .03, 14), '#8ff0ff', .1, 5.39, 1.31, .75).add(box(.4, .34, .06), '#ffe27a', 1.45, 1.15, .02, 0, .62);
      chunk(b, 9, '#6a71b8');
      const pl = [['#ffd23a', .95, 0, 0], ['#ff8a5c', .34, 1.9, 1.1], ['#4fc3ff', .46, 2.9, .75], ['#e8543f', .36, 3.8, .55], ['#f2c48a', .78, 5.3, .36]].map(([f, r, d, s], i) => {
        const g = new THREE.Group(), m = new THREE.Mesh(ico(r, 2), i ? new THREE.MeshStandardMaterial({ color: f, flatShading: true }) : new THREE.MeshBasicMaterial({ color: f })); g.add(m);
        if (i === 4) { const k = new THREE.Mesh(new THREE.RingGeometry(1, 1.55, 28), new THREE.MeshBasicMaterial({ color: '#ffe3b0', side: THREE.DoubleSide })); k.rotation.x = 1.3; g.add(k); }
        return [g, d, s]; });
      const sys = new THREE.Group(); sys.position.set(0, 7.7, -2.2); sys.rotation.x = .3; gr.add(sys);
      pl.forEach(([g, d]) => { sys.add(g); if (d) { const o = new THREE.Mesh(new THREE.TorusGeometry(d, .022, 4, 72), new THREE.MeshBasicMaterial({ color: '#c9d6ff', transparent: true, opacity: .7 })); o.rotation.x = Math.PI / 2; sys.add(o); } });
      return t => pl.forEach(([g, d, s], i) => { g.position.set(Math.cos(t * s + i * 2) * d, 0, Math.sin(t * s + i * 2) * d); });
    },
    english(b, l, gr) {
      rock(b, ['#5fbf6c', '#6ccb77', '#56b264'], '#3f8f55', ['#a77a78', '#875c68', '#674659', '#4c344a']);
      b.add(cyl(4.6, 4.6, .08, 32), '#59627a', 0, .06, 0).add(cyl(3.15, 3.15, .12, 28), '#6ccb77', 0, .07, 0);
      for (let i = 0; i < 18; i++) { const w = i / 18 * TAU; b.add(box(.55, .03, .1), '#fff', Math.cos(w) * 3.88, .115, Math.sin(w) * 3.88, 0, -w + Math.PI / 2); }
      // clock tower
      b.add(box(1.9, .5, 1.9), '#c98f4f', 0, .3, -1.9).add(box(1.5, 5.2, 1.5), '#e5b670', 0, 3, -1.9);
      for (const x of [-.5, 0, .5]) b.add(box(.16, 4.4, 1.6), '#c4883f', x, 2.9, -1.9);
      b.add(box(2, 1.9, 2), '#f0c886', 0, 6.3, -1.9).add(box(2.2, .2, 2.2), '#a56b30', 0, 5.35, -1.9).add(box(2.2, .2, 2.2), '#a56b30', 0, 7.3, -1.9).add(cone(1.45, 1.7, 4), '#2d5a7c', 0, 8.2, -1.9, 0, Math.PI / 4).add(cone(.13, 1, 6), '#ffc21f', 0, 9.4, -1.9);
      for (const w of [0, 1, 3]) { const r = w * Math.PI / 2; l.add(cyl(.76, .76, .06, 24), '#fffbe6', Math.sin(r) * 1.02, 6.3, -1.9 + Math.cos(r) * 1.02, Math.PI / 2, 0, -r); }
      const zg = [[.09, .62], [.07, .42]].map(([w, h]) => { const g = new THREE.Group(), m = new THREE.Mesh(box(w, h, .05), new THREE.MeshBasicMaterial({ color: '#1b2f52' })); m.position.y = h / 2; g.add(m); g.position.set(0, 6.3, -.8); gr.add(g); return g; });
      // phone box
      b.add(box(.95, 2.1, .95), '#d8232f', -2.35, 1.15, .3).add(box(1.08, .2, 1.08), '#a81622', -2.35, 2.25, .3).add(cyl(.3, .55, .2, 4), '#d8232f', -2.35, 2.42, .3, 0, Math.PI / 4);
      for (let i = 0; i < 4; i++) for (const s of [-1, 0, 1]) b.add(box(.2, .32, .04), '#bfe9f5', -2.35 + s * .26, .62 + i * .4, .79);
      // double-decker bus drives in circles
      const k = Builder(); k.add(box(2.3, 1.55, 1), '#e02436', 0, 1.02, 0).add(box(2.32, .1, 1.04), '#fff3e0', 0, 1.03, 0).add(box(2.2, .1, .9), '#fff', 0, 1.83, 0);
      for (const y of [.72, 1.42]) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.add(box(.34, .34, .04), '#c9f1ff', -.88 + i * .44, y, s * .51);
      for (const x of [-.7, .7]) for (const s of [-1, 1]) k.add(cyl(.25, .25, .14, 12), '#20242e', x, .26, s * .48, Math.PI / 2);
      const bus = k.net(); gr.add(bus);
      tree(b, 2, .3, .95); tree(b, 1.95, -1.55, .8); tree(b, -1.9, -1.45, .85);
      return t => { const w = -t * .28 - 1.1; bus.position.set(Math.cos(w) * 3.88, .06, Math.sin(w) * 3.88); bus.rotation.y = -w + Math.PI / 2; zg[0].rotation.z = -t * .6; zg[1].rotation.z = -t * .05 - 1; };
    },
    electricity(b, l, gr) {
      rock(b, ['#3fbf8c', '#4bcc97', '#37b080'], '#26906d', ['#5c8086', '#456670', '#324d5a', '#233846']);
      // giant light bulb
      b.add(cyl(.95, .75, 1.3, 16), '#c7d0d6', 0, 1, -1.8).add(cyl(1.5, 1.7, .4, 16), '#33505c', 0, .25, -1.8);
      for (let i = 0; i < 4; i++) b.add(new THREE.TorusGeometry(.93 - i * .04, .08, 6, 18), '#8b9aa3', 0, 1.5 - i * .3, -1.8, Math.PI / 2);
      const glass = new THREE.Mesh(ballAt(1.9, 24, 18), new THREE.MeshStandardMaterial({ color: '#fff6b8', transparent: true, opacity: .42, roughness: .1 })); glass.position.set(0, 3.35, -1.8); gr.add(glass);
      const wire = new THREE.Mesh(new THREE.TorusKnotGeometry(.55, .1, 60, 6, 1, 4), new THREE.MeshBasicMaterial({ color: '#ffdf2e' })); wire.position.set(0, 3.3, -1.8); gr.add(wire);
      const red = [[-3.9, -1.4, 5.2], [4, -1.9, 6], [-2.6, -4.2, 4.6]].map(([x, z, h]) => { b.add(cyl(.09, .2, h, 8), '#fff', x, h / 2, z).add(box(.36, .32, .7), '#eef4f5', x, h, z);
        const k = Builder(); for (let i = 0; i < 3; i++) { const w = i * TAU / 3; k.add(box(.24, 2, .06), i ? '#fff' : '#ff6a3d', -Math.sin(w) * 1.05, Math.cos(w) * 1.05, 0, 0, 0, w); } k.add(ballAt(.18, 8, 6), '#ff6a3d');
        const n = k.net(); n.position.set(x, h, z + .42); gr.add(n); return n; });
      // wire with running sparks
      const bend = new THREE.CatmullRomCurve3([[1.6, .15, -1.6], [3.6, .15, .4], [3.4, .15, 2.6], [0, .15, 4.9], [-3.4, .15, 2.6], [-3.6, .15, .4], [-1.6, .15, -1.6]].map(a => new THREE.Vector3(...a)));
      b.add(new THREE.TubeGeometry(bend, 60, .13, 6), '#123b45');
      for (const [x, z] of [[4.1, 1.5], [-4.1, 1.5]]) b.add(box(.9, 1.4, .8), '#ffb91f', x, .75, z).add(box(.92, .35, .82), '#33505c', x, 1.2, z);
      const fu = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(ico(.24, 0), new THREE.MeshBasicMaterial({ color: '#fff23a' })); gr.add(m); return m; });
      return t => { red.forEach((n, i) => n.rotation.z = -t * (1.3 + i * .3)); fu.forEach((m, i) => { m.position.copy(bend.getPointAt((t * .12 + i / 9) % 1)); m.rotation.y = t * 5; });
        const h = .75 + Math.sin(t * 2.2) * .25; glass.material.opacity = .3 + h * .3; wire.scale.setScalar(.92 + h * .12); };
    },
    egypt(b, l, gr) {
      rock(b, ['#f0c56a', '#f7d180', '#e8b95c'], '#d49b42', ['#c57f45', '#a5633b', '#824a36', '#613532']);
      const pyr = (x, z, s) => { const n = 9; for (let i = 0; i < n; i++) b.add(box(s * (1 - i / n), s * .62 / n + .01, s * (1 - i / n)), i % 2 ? '#e9a94a' : '#f6c566', x, (i + .5) * s * .62 / n, z, 0, .2); b.add(cone(s * .11, s * .11, 4), '#fff1a0', x, s * .66, z, 0, .2 + Math.PI / 4); };
      pyr(-1.1, -2.1, 5.4); pyr(2.9, -2.6, 3.4); pyr(-4.2, .3, 1.9);
      // river and boat
      b.add(new THREE.TorusGeometry(5.05, .5, 4, 40, 2.5), '#1fa7c9', 0, -.38, 0, Math.PI / 2, 0, -.6);
      // cat statue
      const kx = 3.6, kz = .9; b.add(box(1, .5, 1.2), '#c98b3c', kx, .27, kz).add(cone(.48, 1.4, 8), '#1f2a44', kx, 1.2, kz).add(ballAt(.34, 10, 8), '#1f2a44', kx, 2, kz + .06).add(cone(.12, .3, 4), '#1f2a44', kx - .18, 2.36, kz).add(cone(.12, .3, 4), '#1f2a44', kx + .18, 2.36, kz).add(new THREE.TorusGeometry(.26, .07, 6, 14), '#ffc21f', kx, 1.68, kz, Math.PI / 2);
      for (const s of [-1, 1]) l.add(ballAt(.05, 6, 4), '#7dffb0', kx + s * .12, 2.05, kz + .37);
      b.add(cyl(.2, .38, 4, 4), '#e8794a', -3.3, 2, 2.1, 0, .5).add(cone(.29, .45, 4), '#ffc21f', -3.3, 4.2, 2.1, 0, .5);
      palm(b, 4.9, -.7, 1.15); palm(b, 4.5, 2.5, .8); palm(b, -5, -1.6, 1); chunk(b, 8, '#d49b42');
      const k = Builder(); k.add(ico(.5, 1), '#8f5c30', 0, 0, 0, 0, 0, 0, 1.7, .4, .55).add(cyl(.04, .04, 1.4, 5), '#6b3f20', 0, .75, 0).add(cone(.7, 1.2, 3), '#fff', 0, .95, 0, 0, 0, 0, 1, 1, .12); const boat = k.net(); gr.add(boat);
      return t => { const w = 1.05 + Math.sin(t * .22) * .7 + .15; boat.position.set(Math.cos(w) * 5.15, .2 + Math.sin(t * 2) * .03, Math.sin(w) * 5.15); boat.rotation.y = -w + Math.PI / 2; };
    },
  };

  // ---- Maths: subject island and the ten topics ----
  const grass = ['#6fcf5b', '#7ddb66', '#62c257'], earth = ['#c98a5a', '#a9694a', '#84503f', '#643c38'];
  const net = (gr, k, x = 0, y = 0, z = 0) => { const n = k.net(); n.position.set(x, y, z); gr.add(n); return n; };
  const surface = (pts, d) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); if (!FE.stage || d < .12) return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); const g = new THREE.ExtrudeGeometry(s, { depth: d - .08, bevelEnabled: true, bevelSize: .04, bevelOffset: -.04, bevelThickness: .04, bevelSegments: FE.stage }); return g.translate(0, 0, .04); };
  function shield(gr, b, h, painting) { // board with painted writing
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / b); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ map: t })); gr.add(m);
    let old; const isNew = (...a) => { const k = JSON.stringify(a); if (k === old) return; old = k; painting(c.getContext('2d'), c.width, c.height, ...a); t.needsUpdate = true; };
    document.fonts?.load('40px Dela').then(() => old = null); return [m, isNew];
  }
  Object.assign(building, {
    maths(b, l, gr) {
      rock(b, grass, '#4a9e44', earth);
      // set square
      const g = surface([[-4.3, 0], [4.3, 0], [0, 4.3]], .24); b.add(g, '#ffd02e', -.4, .1, -3.6);
      b.add(surface([[-1.7, 0], [1.7, 0], [0, 1.7]], .28), '#ff8a1c', -.4, 1.1, -3.6);
      for (let i = -13; i < 14; i++) b.add(box(.06, i % 5 ? .28 : .55, .05), '#7a4a00', -.4 + i * .28, .36, -3.34);
      // tower of cubes
      [['#1f8fd6', 1.5, 0], ['#ff5d73', 1.15, .4], ['#22b8a6', .8, .9]].reduce((y, [f, s, w]) => { b.add(box(s, s, s), f, -4, y + s / 2, .5, 0, w); return y + s; }, .05);
      b.add(ico(.55, 2), '#ffb91f', -4, 4.05, .5);
      // numbers as buildings: prism and pyramid
      b.add(cyl(.75, .75, 2.6, 6), '#a06be8', -4.6, 1.3, -1.7).add(cone(.75, 1, 6), '#c39af5', -4.6, 3.1, -1.7);
      tree(b, 5.2, -1.9, .9); tree(b, -3.4, -4.2, 1); tree(b, 4, -4, 1.05); chunk(b, 6, '#b9b2a6');
      // compasses draw a circle
      b.add(new THREE.TorusGeometry(1.75, .07, 5, 48), '#fff', 3.1, .1, -.2, Math.PI / 2);
      const k = Builder(); k.add(cyl(.09, .13, 4.6, 8), '#dfe6ec', -.43, 2.3, 0, 0, 0, -.19).add(cyl(.09, .13, 4.7, 8), '#ff4d5e', .87, 2.3, 0, 0, 0, .39).add(ballAt(.32, 12, 8), '#26324f', 0, 4.5, 0).add(cyl(.1, .1, .7, 8), '#26324f', 0, 5, 0).add(cone(.13, .4, 8), '#26324f', 1.75, .2, 0, Math.PI);
      const z = net(gr, k, 3.1, .05, -.2);
      return t => z.rotation.y = -t * .7;
    },
    numbers(b, l, gr) { // abacus
      rock(b, ['#f0c56a', '#f7d180', '#e8b95c'], '#d49b42', ['#c57f45', '#a5633b', '#824a36', '#613532']);
      for (const x of [-3.1, 3.1]) b.add(box(.45, 6.2, .7), '#8c4a24', x, 3.1, -1.7);
      b.add(box(6.9, .5, .9), '#a85a2c', 0, .4, -1.7).add(box(6.9, .5, .9), '#a85a2c', 0, 6.3, -1.7);
      const F = ['#ff4d5e', '#ffb91f', '#22b8a6', '#1f8fd6', '#a06be8'], per = [];
      F.forEach((f, r) => { const y = 1.35 + r * 1.02; b.add(cyl(.06, .06, 6, 6), '#e8d6b8', 0, y, -1.7, 0, 0, Math.PI / 2); for (let i = 0; i < 9; i++) per.push([net(gr, Builder().add(new THREE.SphereGeometry(.42, 10, 8), f, 0, 0, 0, 0, 0, 0, .58, 1, 1), 0, y, -1.7), r, i]); });
      palm(b, 4.9, .4, .9); palm(b, -4.9, 0, 1); chunk(b, 8, '#d49b42');
      return t => per.forEach(([m, r, i]) => { const n = Math.floor(t * .35 + r * 2.3) , a = (n * 3 + r * 2) % 10, v = ((n - 1) * 3 + r * 2 + 30) % 10, u = Math.min(1, ((t * .35 + r * 2.3) % 1) * 4), p = q => i < q ? -2.6 + i * .5 : 2.6 - (8 - i) * .5; m.position.x = mix(p(v), p(a), smooth(u)); });
    },
    decimals(b, l, gr) { // display board: fraction = decimal = per cent
      rock(b, ['#c77fd8', '#d48fe3', '#b96fcc'], '#8f4aa6', ['#8a5a9c', '#6b437f', '#4e3063', '#38224a']);
      b.add(box(7, 3.5, .6), '#2a1238', 0, 3.7, -2).add(box(7.4, .35, .8), '#ffb91f', 0, 5.6, -2).add(box(7.4, .35, .8), '#ffb91f', 0, 1.8, -2);
      for (const x of [-2.6, 2.6]) b.add(cyl(.22, .3, 1.8, 8), '#ffb91f', x, .9, -2);
      const lamps = Builder(); for (let i = 0; i < 13; i++) for (const y of [5.6, 1.8]) lamps.add(ballAt(.12, 6, 5), '#fff6c0', -3.4 + i * .567, y, -1.55); const la = lamps.net(true); gr.add(la);
      const [m, isNew] = shield(gr, 6.7, 3.2, (x, W, H, i) => { const [z, n, d, p] = [[1, 2, '0,5', 50], [1, 4, '0,25', 25], [3, 4, '0,75', 75], [1, 5, '0,2', 20], [1, 10, '0,1', 10]][i]; x.fillStyle = '#170a22'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd02e'; x.font = '150px Dela,Arial Black,sans-serif'; x.fillText(d, W * .64, H * .33); x.fillStyle = '#ff8fb8'; x.font = '76px Dela,Arial Black,sans-serif'; x.fillText(p + ' %', W * .64, H * .79); x.fillStyle = '#5fe3d2'; x.font = '84px Dela,Arial Black,sans-serif'; x.fillText(z, W * .17, H * .29); x.fillText(n, W * .17, H * .73); x.fillRect(W * .06, H * .48, W * .22, 10); });
      m.position.set(0, 3.7, -1.68); chunk(b, 9, '#7a4f90');
      for (const [x, z, f] of [[-4.6, .6, '#ffb91f'], [4.6, .4, '#5fe3d2'], [4, 2, '#ffb91f']]) for (let i = 0; i < 4; i++) b.add(cyl(.55, .55, .22, 16), f, x + (i % 2) * .08, .14 + i * .24, z);
      return t => { isNew(Math.floor(t / 2.6) % 5); la.material.color.setScalar(Math.sin(t * 6) > 0 ? 1 : .72); };
    },
    measures(b, l, gr) { // scales and ruler
      rock(b, ['#3fbf8c', '#4bcc97', '#37b080'], '#26906d', ['#5c8086', '#456670', '#324d5a', '#233846']);
      b.add(cyl(1.3, 1.6, .5, 12), '#c97a00', 0, .3, -1.9).add(cyl(.2, .32, 5.2, 10), '#ffb91f', 0, 3, -1.9).add(ballAt(.4, 12, 8), '#ffe27a', 0, 5.8, -1.9);
      const arm = net(gr, Builder().add(box(6.4, .28, .34), '#ffb91f').add(ballAt(.24, 10, 8), '#c97a00', -3.1).add(ballAt(.24, 10, 8), '#c97a00', 3.1), 0, 5.4, -1.9);
      const bowl = g => { const k = Builder(); for (const s of [-1, 1]) k.add(cyl(.035, .035, 2.4, 4), '#fff2c4', s * .5, -1.2, 0, 0, 0, s * .4); k.add(cyl(1.25, .8, .4, 16), '#ffd860', 0, -2.4, 0); g(k); return net(gr, k, 0, 0, -1.9); };
      const sl = bowl(k => k.add(cyl(.36, .48, .85, 12), '#33505c', 0, -1.8, 0).add(cyl(.14, .14, .2, 8), '#33505c', 0, -1.3, 0)), sr = bowl(k => { for (const [x, z] of [[-.4, .2], [.4, .15], [0, -.35], [.02, .1]]) k.add(ico(.36, 1), '#ff4d5e', x, x === .02 ? -1.5 : -1.95, z); });
      b.add(box(.7, 5, .16), '#ff8a5c', -4.6, 2.55, -.6, 0, .5); for (let i = 0; i < 11; i++) b.add(box(i % 5 ? .22 : .42, .05, .05), '#4a1c0c', -4.6 + .1 * Math.sin(.5) + (i % 5 ? .2 : .1) * Math.cos(.5), .4 + i * .43, -.6 + .1 * Math.cos(.5) - (i % 5 ? .2 : .1) * Math.sin(.5), 0, .5);
      tree(b, 4.8, -.2, 1); tree(b, 2.6, -4.5, 1.1); chunk(b, 7, '#7fa3a6');
      return t => { const a = Math.sin(t * .8) * .16; arm.rotation.z = a; sl.position.set(-3.1 * Math.cos(a), 5.4 - 3.1 * Math.sin(a), -1.9); sr.position.set(3.1 * Math.cos(a), 5.4 + 3.1 * Math.sin(a), -1.9); };
    },
    angle(b, l, gr) { // butterfly on the mirror line
      rock(b, ['#6ccb77', '#7ad685', '#56b264'], '#3f8f55', ['#a77a78', '#875c68', '#674659', '#4c344a']);
      b.add(cyl(.06, .06, 6.6, 6), '#fff', 0, 3.3, -2.4);
      const fl = [-1, 1].map(s => { const g = new THREE.Group(), k = Builder(); const O = [[0, 0], [1.1, 1.9], [2.7, 2.3], [3.1, 1.2], [2, -.1]], U = [[0, 0], [2, -.1], [2.3, -1.3], [1.3, -2.1], [.4, -1.3]], m = p => p.map(([x, y]) => [x * s, y]);
        const put = (p, f, z, q = 1, dx = 0, dy = 0) => { let v = m(p.map(([x, y]) => [x * q + dx, y * q + dy])); if (s < 0) v = v.reverse(); k.add(surface(v, .1), f, 0, 0, z); };
        put(O, '#ff5d73', 0); put(U, '#a06be8', 0); put(O, '#ffd02e', .06, .55, .75, .55); put(U, '#5fe3d2', .06, .5, .65, -.45); g.add(k.net()); g.position.set(0, 3.7, -1.7); gr.add(g); return g; });
      net(gr, Builder().add(ico(.3, 1), '#2a1c4a', 0, 0, 0, 0, 0, 0, .8, 4.2, .8).add(ballAt(.34, 10, 8), '#2a1c4a', 0, 1.4, 0).add(cyl(.03, .03, 1.1, 4), '#2a1c4a', -.3, 2, 0, 0, 0, .45).add(cyl(.03, .03, 1.1, 4), '#2a1c4a', .3, 2, 0, 0, 0, -.45), 0, 3.6, -1.6);
      // protractor
      const wm = surface([...Array.from({ length: 19 }, (_, i) => [Math.cos(i / 18 * Math.PI) * 1.7, Math.sin(i / 18 * Math.PI) * 1.7]), ...Array.from({ length: 19 }, (_, i) => [Math.cos((18 - i) / 18 * Math.PI) * .95, Math.sin((18 - i) / 18 * Math.PI) * .95])], .16);
      b.add(wm, '#ffb91f', 4.1, .1, -.4, 0, -.35); const ze = net(gr, Builder().add(box(.09, 1.9, .09), '#d8232f', 0, .95, 0), 4.1 - .1, .12, -.15);
      for (const s of [-1, 1]) { tree(b, s * 2.6, -4.1, 1); for (let i = 0; i < 4; i++) { const x = s * (2 + i * .55), z = 1.2 + (i % 2) * .8; b.add(cyl(.03, .03, .5, 4), '#2f9e5a', x, .25, z).add(ico(.17), ['#fff', '#ff8fb8'][i % 2], x, .55, z); } } tree(b, -4.4, -.6, 1.1);
      return t => { const a = .28 + Math.sin(t * 2.4) * .42; fl[0].rotation.y = a; fl[1].rotation.y = -a; ze.rotation.z = Math.sin(t * .6) * 1.2; };
    },
    cuboids(b, l, gr) { // cube net folds itself
      rock(b, ['#d9f1fb', '#eaf9ff', '#c5e6f5'], '#8fc3e0', ['#7f9fc4', '#6482ad', '#4b6591', '#384c74']);
      const A = 1.9, leaf = f => { const g = new THREE.Group(), k = Builder(); k.add(box(A * .97, .09, A * .97), f).add(box(A * .6, .1, A * .6), '#fff', 0, .012, 0); const m = k.net(); m.position.z = -A / 2; g.add(m); return g; };
      const netG = new THREE.Group(); netG.position.set(.3, 1.5, -1.9); gr.add(netG);
      const bo = Builder().add(box(A * .97, .09, A * .97), '#1f8fd6').add(box(A * .6, .1, A * .6), '#fff', 0, .012, 0).net(); netG.add(bo);
      const kl = [0, 1, 2, 3].map(i => { const d = new THREE.Group(); d.rotation.y = i * Math.PI / 2; const s = leaf(['#ff5d73', '#ffb91f', '#22b8a6', '#a06be8'][i]); s.position.z = -A / 2; d.add(s); netG.add(d); return s; }); const de = leaf('#ff8a1c'); de.position.z = -A; kl[0].add(de); kl.push(de);
      b.add(cyl(.5, .8, 1.1, 8), '#6482ad', .3, .6, -1.9);
      for (const [x, z, w, h, d, f] of [[-4.3, -1.2, 1.3, 3.8, 1.3, '#1f8fd6'], [-3.5, -3.3, 1.5, 2.6, 1.2, '#ff5d73'], [-4.5, .9, 1, 1.5, 1, '#ffb91f'], [4.4, -1.5, 1.4, 3.1, 1.2, '#22b8a6'], [3.6, -3.6, 1.3, 4.4, 1.3, '#a06be8'], [4.6, .5, 1.1, 1.2, 1.1, '#ff8a1c']]) { b.add(box(w, h, d), f, x, h / 2, z); for (let y = .5; y < h - .3; y += .6) for (const s of [-.25, .25]) l.add(box(.22, .26, .03), '#fffbe0', x + s * w, y, z + d / 2 + .01); }
      return t => { const u = smooth(clamp(Math.sin(t * .7) * .9 + .5)); kl.forEach(k => k.rotation.x = u * Math.PI / 2); netG.rotation.y = t * .35; netG.position.y = 1.5 + u * .9; };
    },
    triangles(b, l, gr) { // tents and kites
      rock(b, grass, '#4a9e44', earth);
      const tent = (x, z, s, f, h) => { b.add(surface([[-1.5 * s, 0], [1.5 * s, 0], [0, 2.2 * s]], 2.4 * s), f, x, .02, z - 1.2 * s, 0, h).add(surface([[-.55 * s, 0], [.55 * s, 0], [0, 1.45 * s]], .05), '#3a1a2a', x + Math.sin(h) * 1.21 * s, .03, z + 1.21 * s * Math.cos(h) - (1.2 * s - 1.2 * s), 0, h); };
      tent(-3.2, -1.4, 1.05, '#ff5d73', 0); tent(3.5, -1.8, .95, '#1f8fd6', 0); tent(.2, -3.6, 1.25, '#ffb91f', 0);
      const dr = [['#ff4d5e', '#ffd02e', 1.25], ['#22b8a6', '#fff', .85], ['#a06be8', '#ffb3d0', .7]].map(([f, g, s], i) => { const k = Builder(); k.add(surface([[-1, 0], [0, -1.7], [0, 1]], .08), f, 0, 0, 0, 0, 0, 0, s).add(surface([[1, 0], [0, 1], [0, -1.7]], .08), g, 0, 0, 0, 0, 0, 0, s); for (let j = 1; j < 5; j++) k.add(ico(.13), j % 2 ? f : g, Math.sin(j) * .2, (-1.7 - j * .42) * s, 0); return [net(gr, k), i]; });
      tree(b, -5, .5, .9); tree(b, 5, .4, 1); tree(b, -2.6, -4.4, 1.1); tree(b, 3.4, -4.3, 1); chunk(b, 5, '#b9b2a6');
      return t => dr.forEach(([m, i]) => { m.position.set([-.4, -3.6, 3.5][i] + Math.sin(t * .8 + i * 2) * .5, [6.6, 5.6, 5.9][i] + Math.sin(t * 1.1 + i) * .35, -2.4); m.rotation.z = Math.sin(t * 1.2 + i) * .22; });
    },
    prisms(b, l, gr) { // crystals
      rock(b, ['#3f4f9c', '#4a5cae', '#37458a'], '#2c3873', ['#3d4688', '#303770', '#242a58', '#1a1e44']);
      [[0, -2.2, 1.15, 5, 0, '#5fd8ff', 6], [-1.9, -2.5, .8, 3.5, .16, '#a78bff', 6], [1.9, -2.6, .85, 3.9, -.14, '#ff8fd0', 6], [-3.4, -1, .7, 2.3, .2, '#5fe3b2', 5], [3.6, -.9, .75, 2.6, -.18, '#ffd46a', 3], [-4.5, .8, .5, 1.3, .1, '#5fd8ff', 3], [4.7, .9, .45, 1.2, -.1, '#a78bff', 5], [-1, -4.4, .7, 2.9, .05, '#ff8fd0', 3]].forEach(([x, z, r, h, k, f, n]) => { b.add(cyl(r, r, h, n), f, x, h / 2 - .1, z, 0, .4, k); l.add(cyl(r * .72, r * .72, .04, n), '#ffffff', x - Math.sin(k) * h / 2, h / 2 - .08 + Math.cos(k) * h / 2, z, 0, .4, k); });
      chunk(b, 12, '#5a68bb'); const st = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.12), new THREE.MeshBasicMaterial({ color: ['#bff2ff', '#ffd0ec', '#fff0b8'][i % 3] })); gr.add(m); return [m, zw(0, TAU), zw(1.5, 4.6), zw(0, 1)]; });
      return t => st.forEach(([m, w, r, o]) => { const u = (t * .09 + o) % 1; m.position.set(Math.cos(w + t * .1) * r, .4 + u * 6.5, -1.8 + Math.sin(w + t * .1) * r * .6); m.scale.setScalar(Math.sin(u * Math.PI)); m.rotation.y = t * 2; });
    },
    proportions(b, l, gr) { // roller coaster as a graph in a coordinate system
      rock(b, ['#d9764a', '#e58857', '#c9683f'], '#a34a30', ['#8f4238', '#6f3033', '#50222c', '#381825']);
      b.add(box(.2, 6.2, .2), '#fff', -4.1, 3.1, -2).add(box(8.6, .2, .2), '#fff', 0, .3, -2).add(cone(.3, .65, 6), '#fff', -4.1, 6.4, -2).add(cone(.3, .65, 6), '#fff', 4.5, .3, -2, 0, 0, -Math.PI / 2);
      for (let i = 1; i < 8; i++) b.add(box(.1, .5, .1), '#fff', -4.1 + i, .3, -2); for (let i = 1; i < 6; i++) b.add(box(.5, .1, .1), '#fff', -4.1, .3 + i, -2);
      const ku = new THREE.CatmullRomCurve3([[-4.1, .3], [-2.6, 1.6], [-1.1, 2.9], [.4, 4.2], [1.6, 5.2], [2.4, 4.2], [3.1, 2.2], [3.9, 1]].map(([x, y]) => new THREE.Vector3(x, y, -2)));
      for (const z of [-.24, .24]) b.add(new THREE.TubeGeometry(ku, 70, .07, 5), '#ffd02e', 0, 0, z); for (let i = 0; i <= 26; i++) { const p = ku.getPointAt(i / 26); b.add(box(.1, .08, .62), '#5a2030', p.x, p.y - .05, p.z); if (i % 4 === 2) b.add(cyl(.06, .08, p.y, 5), '#7a3038', p.x, p.y / 2, p.z); }
      const wg = net(gr, Builder().add(box(.95, .42, .62), '#1f8fd6', 0, .34, 0).add(box(.12, .5, .62), '#5fd8ff', -.42, .5, 0).add(ballAt(.2, 8, 6), '#f2b98d', .1, .72, 0).add(ballAt(.21, 8, 5), '#ff4d5e', .1, .8, 0, 0, 0, 0, 1, .7, 1)); chunk(b, 10, '#7a3a38');
      return t => { const u = (t * .11) % 1, v = u < .82 ? u / .82 * .66 : .66 + (u - .82) / .18 * .34, p = ku.getPointAt(Math.min(1, v)), q = ku.getTangentAt(Math.min(1, v)); wg.position.copy(p); wg.rotation.z = Math.atan2(q.y, q.x); };
    },
    chance(b, l, gr) { // dice and columns
      rock(b, ['#c77fd8', '#d48fe3', '#b96fcc'], '#8f4aa6', ['#8a5a9c', '#6b437f', '#4e3063', '#38224a']);
      const eye = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
      const dice = (s, f, p) => { const k = Builder().add(box(s, s, s), f), h = s / 2 + .01, a = s * .27; [[1, (u, v) => [u, v, h], [Math.PI / 2, 0, 0]], [6, (u, v) => [u, v, -h], [Math.PI / 2, 0, 0]], [2, (u, v) => [h, u, v], [0, 0, Math.PI / 2]], [5, (u, v) => [-h, u, v], [0, 0, Math.PI / 2]], [3, (u, v) => [u, h, v], [0, 0, 0]], [4, (u, v) => [u, -h, v], [0, 0, 0]]].forEach(([n, o, r]) => eye[n].forEach(([u, v]) => k.add(cyl(s * .095, s * .095, .05, 10), p, ...o(u * a, v * a), ...r))); return net(gr, k); };
      const w1 = dice(2.3, '#fff', '#d8232f'), w2 = dice(1.5, '#ff4d5e', '#fff'), sa = [2, 3.4, 4.6, 3, 1.8].map((h, i) => { const m = net(gr, Builder().add(box(.85, 1, .85), ['#1f8fd6', '#22b8a6', '#ffb91f', '#ff8a1c', '#ff5d73'][i], 0, .5, 0), -2.1 + i * 1.05, .05, -3.6); return [m, h, i]; });
      b.add(box(6, .16, 1.4), '#2a1238', 0, .1, -3.6); chunk(b, 8, '#7a4f90');
      return t => { const hop = (m, x, z, s, o, y0) => { const u = ((t * .45 + o) % 1), n = Math.floor(t * .45 + o), y = Math.abs(Math.sin(u * Math.PI)) * (u < .75 ? 1 : 1); m.position.set(x, y0 + y * s, z); m.rotation.set((n + smooth(u)) * Math.PI / 2, .35, 0); }; hop(w1, -3, -.5, 2.2, 0, 1.25); hop(w2, .1, .6, 1.8, .5, .85); sa.forEach(([m, h, i]) => m.scale.y = h + Math.sin(t * 1.3 + i * 1.7) * .7); };
    },
  });
  const mix = (a, b, u) => a + (b - a) * u;
  const clamp = v => Math.max(0, Math.min(1, v));
  Object.assign(building, SCENES({ FE, THREE, Builder, box, cyl, cone, ico, ballAt, rock, tree, chunk, net, surface, zw, TAU })); // scenes.js
  Object.assign(building, Object.fromEntries(Object.entries(MOTIFS({ THREE, Builder, box, cyl, cone, ico, ballAt, rock, net, surface, zw, TAU })).filter(([k]) => !building[k]))); // motifs.js, new motifs
  const centered = ['volcanoes', 'solarSystem', 'english', 'electricity', 'egypt']; // here the arcade machine or building site stands at the front centre, otherwise to the side

  const ANGULAR = ['prisms'], ANIMALS = ['amphibians', 'dna', 'shapes', 'molecule', 'atom', 'virus', 'pearls', 'notes', 'balls', 'network', 'solarSystem', 'globe', 'cells', 'crystal', 'faces'];
  const motif = (name, b, l, g) => { FE.round = !ANGULAR.includes(name); FE.foliage = !ANIMALS.includes(name); const t = building[name] ? building[name](b, l, g) : (rock(b, grass, '#4a9e44', earth), () => {}); FE.round = FE.foliage = true; return t; };
  const rings = {}; let ring, islands = [];
  // Builds an island world when it is entered for the first time. e: { build, colors }
  const RADIUS = { sky: 23, sea: 25, deepsea: 21, outerspace: 31 };
  function constructRing(entries, r) {
    const group = new THREE.Group(), n = entries.length, mass = 1;
    const parts = entries.map((e, i) => {
      const g = new THREE.Group(), w = i / n * TAU, b = Builder(), l = Builder();
      g.position.set(Math.sin(w) * r, 0, Math.cos(w) * r); g.rotation.y = w; g.scale.setScalar(mass); g.userData.i = i;
      const mt = motif(e.build, b, l, g), sch = kind === 'sky' && AROUND.air.ship(l, g, i), tick = sch ? t => { mt(t); sch.tick(t); } : mt; if (sch) g.add(sch.b.net());
      AROUND.light[kind]?.(l); g.add(b.net(), l.net(true)); FE.refine(g); group.add(g);
      return { g, tick };
    });
    const kr = Builder(); if (kind === 'sky') for (let i = 0; i < 9; i++) { const w = (Math.floor(i * n / 9) + .5) / n * TAU + zw(-.12, .12), q = zw(r + 6, r + 19); AROUND.air.balloon(kr, Math.sin(w) * q, zw(1, 9), Math.cos(w) * q, zw(.6, 1.2), i); }
    const pebble = kr.net(); pebble.castShadow = false; group.add(pebble);
    return { group, parts, r };
  }
  function switchToRing(name, entries, i, instantly) { if (targetReach > 1.8) targetReach = 1.2; // a far zoomed-out map would leave tiny islands
    if (ring) ring.visible = false;
    const isNew = rings[name] ??= constructRing(entries, RADIUS[kind]);
    if (!isNew.group.parent) scene.add(isNew.group);
    map = null; ring = isNew.group; ring.visible = true; if (guest?.kind !== kind) constructGuest(); guest.g.visible = true; doDance(5, true); islands = isNew.parts; list = entries; N = list.length; R = isNew.r;
    sun.position.set(-13, 24, R + 17); sun.target.position.set(0, 0, R);
    targetW = angle = -i / N * TAU; ride = 0; showAll(i, instantly); if (!REDUCED) zoom = instantly ? 0 : .5;
  }

  // ---- Map: one big island per subject, topics as places, paths in between ----
  // e: { build, colors, game, place: [x, z], to: [numbers of the predecessors] }
  const MASS = .58, GROUND = { grass: [grass, '#4a9e44', earth], sand: [['#efc873', '#f7d488', '#e6bd63'], '#d49b42', ['#c57f45', '#a5633b', '#824a36', '#613532']], snow: [['#dff1f7', '#eefaff', '#cfe6ef'], '#a4cfe4', ['#7f9fc4', '#6482ad', '#4b6591', '#384c74']], moss: [['#58b574', '#66c281', '#4da868'], '#3a8a58', ['#6f7f86', '#56666f', '#3f4d58', '#2c3843']] };
  function constructMap(e, base) {
    const group = new THREE.Group(), n = e.length, places = e.map(q => new THREE.Vector2(...q.place)), node = places.map(o => new THREE.Vector2(o.x, o.y + 4.75)), b = Builder(), [top, rim, stone] = GROUND[base] || GROUND.grass;
    // Paths: straight line, then gently pushed around all places
    const paths = []; e.forEach((q, i) => q.to.forEach(v => {
      const A = node[v], C = node[i], M = 26, p = Array.from({ length: M + 1 }, (_, k) => A.clone().lerp(C, k / M));
      for (let it = 0; it < 90; it++) for (let k = 1; k < M; k++) { p[k].lerp(p[k - 1].clone().add(p[k + 1]).multiplyScalar(.5), .5); for (const o of places) { const d = p[k].clone().sub(o), l = d.length(); if (l < 4.55) p[k].add(d.multiplyScalar((4.55 - l) / (l || 1) * .7)); } }
      paths.push({ from: v, to: i, p });
    }));
    // The outline encloses all places and paths
    const all = [...places, ...paths.flatMap(q => q.p)], S = kind === 'sky' ? 120 : 60, around = kind === 'sky' ? AROUND.air.outline([...places, ...node, ...paths.flatMap(q => q.p)], S) : Array.from({ length: S }, (_, i) => { const w = i / S * TAU; return Math.max(...all.map(o => o.x * Math.cos(w) + o.y * Math.sin(w))) + 6 + (kind === 'sky' ? 0 : 1) + (kind === 'outerspace' ? 0 * zw(0, 1) : Math.sin(w * 5) * .7 + zw(-.5, .5)); }); if (kind === 'outerspace') for (let k = 0; k < 5; k++) { const a = around.slice(); around.forEach((_, i) => around[i] = Math.max(a[i], (a[(i + S - 1) % S] + a[i] * 2 + a[(i + 1) % S]) / 4)); }
    const KA = AROUND.map[kind], KF = KA?.f(top), P = KA?.p || [[0, 0], [.35, .1], [.7, .05], [1, -.1], [1.02, -1], [.95, -2.6], [.8, -5], [.6, -8], [.36, -11.5], [.12, -15], [0, -16]], v = P.map(([r, y], k) => around.map((u, i) => { const w = i / S * TAU, j = k > 4 && !KA ? 1 + zw(-.05, .05) : 1; return [Math.cos(w) * u * r * j, y + (k > 4 && !KA ? zw(-.7, .7) : k && k < 3 && kind !== 'outerspace' && kind !== 'sky' ? zw(-.05, .05) : 0), Math.sin(w) * u * r * j]; }));
    FE.smooth = kind === 'outerspace' || kind === 'sky'; P.slice(1).forEach((_, k) => { const a = []; for (let i = 0; i < S; i++) { const t = (i + 1) % S; a.push(...v[k][i], ...v[k][t], ...v[k + 1][i], ...v[k][t], ...v[k + 1][t], ...v[k + 1][i]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); b.add(g, () => KF ? KF[k][Math.floor(chance() * KF[k].length)] : k < 3 ? top[Math.floor(chance() * top.length)] : k < 5 ? rim : stone[Math.min(3, Math.floor((k - 5) / 1.4 + chance() * .8))]); });
    // path surface
    FE.smooth = false;
    paths.forEach(({ p }) => { const a = []; for (let k = 0; k < p.length - 1; k++) { const q = [p[Math.max(0, k - 1)], p[k], p[k + 1], p[Math.min(p.length - 1, k + 2)]], s = (x, y, z) => { const d = z.clone().sub(x).normalize().multiplyScalar(.85); return [[y.x - d.y, .15, y.y + d.x], [y.x + d.y, .15, y.y - d.x]]; }, [l, m] = s(q[0], q[1], q[2]), [o, r] = s(q[1], q[2], q[3]); a.push(...l, ...o, ...m, ...o, ...r, ...m); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); b.add(g, () => (KA?.gone || ['#f3ddb0', '#ecd3a2'])[chance() > .5 ? 1 : 0]); });
    // Dots on the paths and plates in front of the places, coloured by state
    const pointG = kind === 'outerspace' ? cyl(.2, .22, .06, 24) : cyl(.3, .34, .12, FE.stage ? 20 : 8), points = paths.map(q => { const m = new THREE.MeshBasicMaterial({ color: '#fff' }), l = [4, 7, 10, 13, 16, 19, 22].map(k => { const t = new THREE.Mesh(pointG, m); t.position.set(q.p[k].x, .24, q.p[k].y); group.add(t); return t; }); return { ...q, m, l }; });
    node.forEach(k => b.add(cyl(1.5, 1.65, .26, 16), '#fffaf0', k.x, .14, k.y));
    const plates = node.map((k, i) => { const m = new THREE.Mesh(cyl(1.15, 1.2, .2, FE.stage ? 48 : 16), new THREE.MeshStandardMaterial({ flatShading: !FE.stage, roughness: .5 })); m.position.set(k.x, .32, k.y); m.receiveShadow = true; m.userData.i = i; group.add(m); return m; });
    const barrier = node.map(k => { const q = Builder().add(box(1.5, 1.2, .55), '#ffb91f', 0, .6, 0).add(new THREE.TorusGeometry(.48, .13, 6, 14, Math.PI), '#c9d0d8', 0, 1.2, 0).add(cyl(.17, .17, .08, 10), '#5a3a00', 0, .7, .28, Math.PI / 2).add(box(.12, .35, .08), '#5a3a00', 0, .48, .28).net(); q.position.set(k.x, .45, k.y); group.add(q); return q; });
    // Trees and stones where there is room
    const free = (x, z, r) => places.every(o => Math.hypot(o.x - x, o.y - z) > 4 + r) && node.every(o => Math.hypot(o.x - x, o.y - z) > 2.3 + r) && paths.every(q => q.p.every(o => Math.hypot(o.x - x, o.y - z) > 1.2 + r));
    const inner = (x, z) => { const w = (Math.atan2(z, x) + TAU) % TAU; return Math.hypot(x, z) < around[Math.floor(w / TAU * S) % S] - 1.6; }; const max = Math.max(...around), there = [];
    for (let i = 0, k = 0; i < 1600 && k < 85; i++) { const x = zw(-max, max), z = zw(-max, max); if (!inner(x, z) || !free(x, z, FE.stage > 2 ? .75 : .5)) continue; if (FE.stage > 2) { if (there.some(o => Math.hypot(o[0] - x, o[1] - z) < 2.5)) continue; there.push([x, z]); } k++; const u = chance(); if (AROUND.decor[kind]) AROUND.decor[kind](b, x, z, u); else if (kind === 'sea' && u < .3) palm(b, x, z, zw(.8, 1.15)); else if (u < .55) base === 'sand' ? palm(b, x, z, zw(.55, .95)) : tree(b, x, z, zw(.7, 1.35), base === 'snow' ? ['#2a6f5a', '#3a8a70', '#e8f6fb'] : undefined); else if (u < .8) b.add(ico(zw(.25, .7)), stone[0], x, .15, z, i, i); else for (let j = 0; j < 4; j++) b.add(ico(.17), ['#fff', '#ffd02e', '#ff8fb8'][j % 3], x + zw(-.5, .5), .22, z + zw(-.5, .5)); }
    asPlace = true;
    const parts = e.map((q, i) => { const g = new THREE.Group(), o = places[i], bb = Builder(), l = Builder(); g.position.set(o.x, .38, o.y); g.scale.setScalar(MASS); g.userData.i = i; const tick = motif(q.build, bb, l, g), tx = centered.includes(q.build) ? 0 : 2.5; AROUND.basis[kind]?.(bb, l, g); let k; if (q.game) { arcade(bb, l, tx, 3.1); k = threeStars(); k.scale.setScalar(1.35); k.position.set(tx, 4.9, 2.85); } else k = site(bb, tx, 3.1); g.add(bb.net(), l.net(true), k); FE.refine(g); group.add(g); return { g, tick, k, head: apex(g, k) }; });
    asPlace = false; if (kind === 'sky') AROUND.air.map(b, group, around, { numbers: 4, fish: 2, solarSystem: 2, light: 3, stoneage: 4, family: 3 }[e[0].build] ?? 0); if (FE.stage && kind === 'sea' && FE.green(top[0])) FE.grass(b, (FE.stage > 1 ? 4200 : 1300) * (FE.small ? .5 : 1), () => { const x = zw(-max, max), z = zw(-max, max); return inner(x, z) && free(x, z, -.25) ? [x, .06, z] : null; }, top); if (kind === 'outerspace') AROUND.rimLight(group, paths); const ground = b.net(false, kind === 'outerspace' ? { plates: 1, metal: .45 } : kind === 'sky' ? { planks: 2 } : undefined); group.add(ground); const fig = followers(character(avatar)); fig.g.scale.setScalar(.95); group.add(fig.g);
    return { group, parts, places, node, points, plates, barrier, fig, kind, helmet: kind === 'deepsea' || kind === 'outerspace', max, at: -1, gone: [], state: e.map(() => 'isOpen') };
  }
  let map = null; const gaze = new THREE.Vector2(), gazeTarget = new THREE.Vector2();
  let avatar = {}, danceUntil = 0, danceFrom = 0;
  // In the island overview the character stands at the front of the chosen island and hops along when it turns
  let guest = null; const GUEST = () => H < 480 && B > H ? [5.2, 1.4] : [2.9, 4.5]; // x, z; in landscape format next to the buttons
  // Pets walk beside the character: left and right when standing, behind when running. They are attached to the character so that they follow every movement.
  let team = []; const STANDS = [[1.35, -.1], [-1.35, -.1], [1.9, -1.15]], RUNNING = [[.5, -1.5], [-.6, -2.2], [.4, -3]];
  function followers(f) { f.pets?.forEach(p => { f.g.remove(p.g); p.g.traverse(o => o.geometry?.dispose()); }); const g = f.up ? f.up / 2.75 : 1; f.pets = team.map((p, i) => { const n = PET.construct(p); n.dims = .86 * g; n.g.scale.setScalar(n.dims); n.reach = g; n.run = 0; n.g.position.set(STANDS[i][0] * g, 0, STANDS[i][1] * g); f.g.add(n.g); return n; }); return f; }
  function sequence(f, dt, run, joy, gone = 0) { f.pets?.forEach((p, i) => { p.run += ((run ? 1 : 0) - p.run) * Math.min(1, dt * 6); const a = STANDS[i], b = RUNNING[i], u = p.run, travel = run || u > .12 && u < .88; p.g.position.set((a[0] + (b[0] - a[0]) * u) * p.reach, 0, (a[1] + (b[1] - a[1]) * u) * p.reach); p.g.rotation.y = run ? 0 : (i % 2 ? .3 : -.3) * (1 - u); p.g.scale.setScalar(Math.max(.001, p.dims * (1 - gone))); p.tick(time + i * 1.3, travel && !REDUCED, joy && !REDUCED ? 'cheer' : ''); }); }
  function setPets(l) { team = l; if (guest) followers(guest); for (const k of Object.values(rings)) if (k.fig) { FE.set(k.kind); followers(k.fig); } FE.set(kind); }
  function constructGuest() { if (guest) { scene.remove(guest.g); guest.g.traverse(o => o.geometry?.dispose()); } guest = followers(character(avatar)); guest.kind = kind; guest.g.visible = !map && !!ring; scene.add(guest.g); }
  let ride = 0, course = 1; // ride: 0 = the character stands on the island, 1 = sits in the vehicle
  const PARK = () => B / H < .95 ? [-4.6, 5.2] : H < 480 ? [-7.5, 3] : [-8.2, 4.2];
  function pictureGuest(dt) {
    const wg = AROUND.carriage(kind), d = targetW - angle, away = Math.abs(d) / TAU * N, go = away > .03 && !REDUCED; if (go) course = d < 0 ? 1 : -1; ride = Math.max(0, Math.min(1, ride + (go ? dt / .38 : -dt / .5))); if (go && time < danceUntil) danceUntil = 0;
    const e = smooth(ride), up = B / H < .95, s = up ? 1.45 : 1.2, y = islands[current].g.position.y * (1 - e), [px, pz] = PARK(), hy = AROUND.rideHeight[kind], floats = Math.sin(time * 1.7) * (kind === 'sea' ? .1 : .22), p = kind === 'sky' ? (up ? { x: -5.2, y: -7.6, z: 9.5 } : H < 480 ? { x: -13, y: -1, z: 5 } : { x: -12.4, y: -1.6, z: 7.5 }) : { x: px, y: hy, z: pz };
    const vx = p.x * (1 - e), vy = p.y + (hy - p.y) * e + floats + (kind === 'sea' ? 0 : Math.sin(e * Math.PI) * .5), vz = R + p.z + (8.4 - p.z) * e, vs = s * (up ? .72 : .62 + .2 * e);
    wg.g.position.set(vx, vy, vz); wg.g.scale.setScalar(vs); const target = course > 0 ? 0 : Math.PI, calm = -.45; wg.g.rotation.set(Math.sin(time * 1.3) * .05, calm + (target - calm) * e, (kind === 'sea' ? Math.sin(time * 2) * .04 : .05 * e)); wg.tick(time, e);
    const [gx, gz] = GUEST(), [sx, sy, sz] = wg.seat, c = Math.cos(wg.g.rotation.y), q = Math.sin(wg.g.rotation.y), zx = vx + (sx * c + sz * q) * vs, zy = vy + sy * vs, rnd = vz + (-sx * q + sz * c) * vs;
    guest.g.position.set(gx + (zx - gx) * e, y + .05 + (zy - y - .05) * e + Math.sin(e * Math.PI) * 2.2, R + gz + (rnd - R - gz) * e); guest.g.scale.setScalar(s + (vs * .86 - s) * e); guest.g.rotation.y = -.25 + (course * .95 + .25) * e; const t = time < danceUntil; guest.tick(t ? time - danceFrom : time, e > .02 && e < .98 && !REDUCED, t && (greeting ? 'wave' : avatar.dance)); sequence(guest, dt, false, t, Math.min(1, e * 2.5));
  }
  let greeting = false; // it waves on arrival, and does the chosen dance when tapped
  function setAvatar(a) { avatar = a; constructGuest(); for (const k of Object.values(rings)) if (k.fig) { FE.set(k.kind); const n = followers(FIG.construct(a)); if (k.helmet) AROUND.helmet(n.head); const v = k.fig.g; n.g.scale.setScalar(.95); n.g.position.copy(v.position); n.g.rotation.copy(v.rotation); k.group.remove(v); v.traverse(o => o.geometry?.dispose()); k.group.add(n.g); k.fig = n; } FE.set(kind); }
  const doDance = (s = 4, g = false) => { greeting = g; danceFrom = time; danceUntil = time + s; };
  function switchToMap(name, entries, base, state, stars, i, instantly) {
    if (ring) ring.visible = false; if (guest) guest.g.visible = false; AROUND.carriage(null);
    map = rings[name] ??= constructMap(entries, base); if (!map.group.parent) scene.add(map.group);
    ring = map.group; ring.visible = true; ring.rotation.y = 0; islands = map.parts; list = entries; N = list.length; map.at = -1; setState(state, stars);
    showAll(i, true); gaze.copy(gazeTarget); if (!REDUCED) zoom = instantly ? 0 : .25;
  }
  // state per place: 'isOpen', 'close' (locked) or 'done'
  function setState(st, stars) {
    if (!map) return; map.state = st;
    map.plates.forEach((p, i) => { p.material.color.set(st[i] === 'done' ? '#3ecf6a' : st[i] === 'locked' ? '#8a93a3' : list[i].game ? '#ffc21f' : kind === 'outerspace' ? '#4d6296' : '#d9b27a'); map.barrier[i].visible = st[i] === 'locked'; if (list[i].game) map.parts[i].k.children.forEach((s, j) => s.material = j < stars[i] ? GOLD : GRAY); });
    map.points.forEach(q => q.m.color.set(st[q.to] === 'locked' ? '#8d8574' : kind === 'outerspace' ? '#6fe6ff' : '#ff7a2e'));
  }
  // shortest route over open paths, for the character
  function route(a, z) {
    const before = { [a]: null }, q = [a]; while (q.length) { const x = q.shift(); if (x === z) break; for (const k of map.points) for (const [f, t, r] of [[k.from, k.to, 0], [k.to, k.from, 1]]) if (f === x && !(t in before) && map.state[t] !== 'locked') { before[t] = [x, r ? [...k.p].reverse() : k.p]; q.push(t); } }
    if (!(z in before)) return null; const w = []; for (let x = z; before[x]; x = before[x][0]) w.unshift(...before[x][1]); return w;
  }
  // Neighbour in the direction of the arrow, otherwise -1
  function direction(dx, dz) { let best = -1, value = 1e9; map?.node.forEach((k, i) => { if (i === current) return; const x = k.x - map.node[current].x, z = k.y - map.node[current].y, l = Math.hypot(x, z), c = (x * dx + z * dz) / l; if (c > .5 && l / c < value) { value = l / c; best = i; } }); return best; }

  // sea of clouds
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#fff', flatShading: true, roughness: 1, emissive: '#ffffff', emissiveIntensity: .28 });
  const WN = 520, clouds = new THREE.InstancedMesh(ico(1, 1), cloudMat, WN), M = new THREE.Matrix4(), turnBy = new THREE.Quaternion();
  for (let i = 0; i < WN; i++) {
    const r = 4 + Math.sqrt(chance()) * 92, w = zw(0, TAU), s = zw(1.8, 4.6) * (1 + r / 85);
    M.compose(new THREE.Vector3(Math.cos(w) * r, -11.5 + zw(-1.2, .8) - s * .12, Math.sin(w) * r), turnBy.setFromEuler(new THREE.Euler(0, zw(0, 6), 0)), new THREE.Vector3(s * 1.35, s * .62, s)); clouds.setMatrixAt(i, M);
  }
  scene.add(clouds); const fineClouds = () => { if (clouds.userData.fine) return; clouds.userData.fine = 1; clouds.geometry = FE.bump(1, FE.small ? 2 : 3, .2, 1.9); cloudMat.flatShading = false; cloudMat.needsUpdate = true; };
  // stars
  const lang = []; for (let i = 0; i < 700; i++) { const w = zw(0, TAU), y = zw(.02, 1), r = 160, q = Math.sqrt(1 - y * y); lang.push(Math.cos(w) * q * r, y * r, Math.sin(w) * q * r); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(lang, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#fff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false })); scene.add(stars);

  const color = { fog: new THREE.Color(), cloud: new THREE.Color(), light: new THREE.Color() }, target = { fog: new THREE.Color(), cloud: new THREE.Color(), light: new THREE.Color(), star: 0 };
  let current = 0, angle = 0, targetW = 0, zoom = REDUCED ? 1 : 0, reach = 1.2, targetReach = 1.2, shadow = 0, paused = false, B = 1, H = 1, train = null, open = {}, last = 0, time = REDUCED ? 1.7 : 0;

  function showAll(i, instantly) {
    current = i;
    if (map) {
      const K = map; gazeTarget.copy(K.places[i]);
      if (K.state[i] !== 'locked') { const w = K.at >= 0 && !REDUCED ? route(K.at, i) : null; if (w) K.gone = [new THREE.Vector2(K.fig.g.position.x, K.fig.g.position.z), ...w]; else { K.gone = []; K.fig.g.position.set(K.node[i].x, .16, K.node[i].y); K.fig.g.rotation.y = 0; } K.at = i; }
      else if (K.at < 0) { const s = K.state.findIndex(x => x !== 'locked'); K.at = s; K.fig.g.position.set(K.node[s].x, .16, K.node[s].y); }
    } else { const target0 = -i / N * TAU; let d = (target0 - targetW) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; targetW += d; }
    const t = list[i].colors, s = document.documentElement.style;
    ['--h1', '--h2', '--h3'].forEach((k, j) => s.setProperty(k, t.sky[j])); s.setProperty('--deep', t.deep);
    target.fog.set(t.fog); target.cloud.set(t.cloud); target.light.set(t.light); target.star = t.stars ? 1 : 0;
    if (instantly || REDUCED) { if (!map) angle = targetW; for (const k in color) color[k].copy(target[k]); stars.material.opacity = target.star; }
  }
  // Different environment: light, fog and everything around. Call ring() or map() afterwards
  function surroundings(isNew) {
    kind = isNew; FE.set(kind); const [s, o, u, h] = AROUND.LIGHT[kind]; sun.intensity = s; sky.color.set(o); sky.groundColor.set(u); sky.intensity = h; clouds.visible = kind === 'sky'; if (clouds.visible) fineClouds(); scene.environment = kind === 'outerspace' ? AROUND.reflection() : null; AROUND.showAll(kind); AROUND.carriage(null);
  }
  /* ---------- Flight with the tornado into another world: suck up, through the funnel, set down ---------- */
  let flight = null; const T1 = 1.9, T2 = 1.7, T3 = 2, vk = new THREE.Vector3(), vz = new THREE.Vector3(), vt = new THREE.Vector3();
  const STORM = { deepsea: '#a8f4f0', sea: '#ffffff', sky: '#ffffff', outerspace: '#b9a4ff' };
  function flyTo(isNew, up, done) {
    if (flight) return; const g = map ? map.fig.g : guest.g; if (map) map.gone = []; flight = { t: 0, isNew, done, d: up ? 1 : -1, g, p: g.position.clone(), there: false, from: new THREE.Color(STORM[kind]) }; AROUND.stormColor.color.copy(flight.from); danceUntil = 0; canvas.style.pointerEvents = 'none';
  }
  function pictureFlight(dt) {
    const F = flight; F.t += dt; const t = F.t; camera.getWorldDirection(vz).multiplyScalar(30).add(vk.copy(camera.position)); // vk, vz: normal camera and the point it looks at
    const mix = (pos, looks, u) => { camera.position.lerpVectors(vk, pos, u); camera.lookAt(vt.lerpVectors(vz, looks, u)); };
    if (t < T1) {
      const u = t / T1, k = smooth(Math.min(1, u * 2)), a = Math.max(0, (u - .3) / .7), P = F.p; AROUND.swirl(time, P.x, P.y - .5, P.z, k, 0);
      F.g.position.set(P.x + Math.cos(t * 11) * a * 1.5, P.y + a * a * 13, P.z + Math.sin(t * 11) * a * 1.5); F.g.rotation.y = t * 13 * a; const e = smooth(Math.max(0, (u - .2) / .8)); mix(new THREE.Vector3(P.x + .01, P.y + 4 + e * 1.5, P.z + 22 * (1 - e)), new THREE.Vector3(P.x, P.y + 5 + e * 40, P.z), e);
    } else if (t < T1 + T2) {
      if (!F.there) { F.there = true; F.isNew(); F.to = new THREE.Color(STORM[kind]); F.g = guest.g; zoom = 1; ride = 0; F.t = T1; return pictureFlight(0); }
      const u = (t - T1) / T2; ring.visible = false; AROUND.showAll(null); AROUND.carriage(null); clouds.visible = false; sky.color.set('#ffffff'); sky.groundColor.set('#cfdcf5'); sky.intensity = 2; AROUND.stormColor.color.lerpColors(F.from, F.to, u); AROUND.swirl(t, 0, 0, 0, 1, 1);
      camera.up.set(Math.sin(t * 1.3), 0, Math.cos(t * 1.3)); camera.position.set(0, 4, 0); camera.lookAt(0, 60, 0); scene.fog.near = 22; scene.fog.far = 78; F.g.position.set(Math.cos(t * 2.4) * 1.6, 19 + Math.sin(t * 3) * 1.5, Math.sin(t * 2.4) * 1.6); F.g.rotation.set(-1.2 + Math.sin(t * 4) * .5, t * 5, t * 3); stormView(F.d, u);
    } else if (t < T1 + T2 + T3) {
      if (!F.bottom) { F.bottom = true; camera.up.set(0, 1, 0); F.g.rotation.set(0, 0, 0); surroundings(kind); ring.visible = true; F.t = T1 + T2; pictureGuest(0); F.p = F.g.position.clone(); stormView(0, 0); return pictureFlight(0); }
      const u = (t - T1 - T2) / T3, a = 1 - smooth(Math.min(1, u / .62)), P = F.p, e = 1 - smooth(u); AROUND.swirl(time, P.x, P.y - .5 + (1 - smooth(Math.min(1, (1 - u) * 2.2))) * 18, P.z, smooth(Math.min(1, (1 - u) * 2.2)), 0);
      F.g.position.set(P.x + Math.cos(t * 11) * a * 1.5, P.y + a * 15, P.z + Math.sin(t * 11) * a * 1.5); F.g.rotation.y = a * 26 - .25; mix(new THREE.Vector3(P.x + 3, P.y + 13, P.z + 15), new THREE.Vector3(P.x, P.y + 7, P.z), e);
    } else { flight = null; AROUND.swirl(0, 0, 0, 0, 0, 0); canvas.style.pointerEvents = ''; doDance(4, true); F.done?.(); }
  }
  // Going up: view into the bright funnel. Going down: the balls pass the other way round
  function stormView(d, u) { if (d < 0) { camera.position.y = 88; camera.lookAt(0, 20, 0); flight.g.position.y = 73 + Math.sin(u * 5) * 1.5; } }
  let sharpness = 1, sluggish = 0; // if it stutters for a while, the picture gets coarser step by step instead of slow
  function size() { B = innerWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * sharpness); renderer.setSize(B, H, false); camera.aspect = B / H; camera.updateProjectionMatrix(); }
  addEventListener('resize', size); size();

  function pictureMap(dt, f) {
    const K = map; if (!train) gaze.lerp(gazeTarget, f * .7);
    islands.forEach(({ tick, k }, i) => { if (K.places[i].distanceTo(gaze) < 30 || zoom < 1) tick(time + i * 3); if (list[i].game) { k.position.y = 5.6 + Math.sin(time * 1.8 + i) * .14; k.rotation.y = Math.sin(time * .9) * .35; } else k.rotation.y = .5 + Math.sin(time * .35 + i * 2) * 1.1; });
    K.barrier.forEach(r => r.rotation.y = Math.sin(time * 1.5) * .35); K.points.forEach(q => q.l.forEach((p, j) => p.position.y = .24 + (K.state[q.to] === 'locked' ? 0 : Math.max(0, Math.sin(time * 3 - j * .8)) * .12)));
    const g = K.fig.g, run = K.gone.length > 1; let s = dt * Math.max(11, K.gone.length * .28);
    while (s > 0 && K.gone.length > 1) { const p = K.gone[0], q = K.gone[1], l = p.distanceTo(q); if (l > .001) { const z = Math.atan2(q.x - p.x, q.y - p.y); let d = (z - g.rotation.y) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; g.rotation.y += d * Math.min(1, dt * 14); } if (l <= s) { K.gone.shift(); s -= l; } else { K.gone[0] = p.clone().lerp(q, s / l); s = 0; } }
    if (K.gone.length) { g.position.x = K.gone[0].x; g.position.z = K.gone[0].y; } if (!run) { let d = g.rotation.y % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; g.rotation.y = d * (1 - Math.min(1, dt * 6)); }
    if (run) danceUntil = 0; K.fig.tick(time < danceUntil ? time - danceFrom : time, run, time < danceUntil && avatar.dance); sequence(K.fig, dt, run, time < danceUntil);
  }
  // Highest point of a level as seen by the camera (diagonally from above): the name sign sits there
  function apex(g, stars) {
    g.updateMatrixWorld(true); const v = new THREE.Vector3(), m = g.position, top = () => ({ h: -1e9, x: 0, y: 0, z: 0 }), center = top(), motif = top(), everything = top(), store = (t, h) => { if (h > t.h) { t.h = h; t.x = v.x; t.y = v.y; t.z = v.z; } };
    g.traverseVisible(o => { const a = o.geometry?.attributes.position; if (!a || !o.isMesh || o.isInstancedMesh || o.material.transparent && o.material.opacity < .7) return; const st = o.parent === stars || o === stars; for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); const h = v.y * .81 - v.z * .58; store(everything, h); if (st) continue; store(motif, h); if (Math.abs(v.x - m.x) < 1.5) store(center, h); } });
    return new THREE.Vector3(motif.h - center.h > 1.2 ? motif.x : m.x, everything.y, everything.z); // if something tall stands at the edge, e.g. a tower, then above it
  }
  // Attach the name signs (HTML) above the levels
  const sv = new THREE.Vector3();
  function label() {
    const l = open.signs; if (!l || l.length !== N) return; const occupied = [], top = B <= 760 ? 164 : 116, onto = y => (1 - y) / 2 * H, a = map.places[current];
    const P = map.places.map((o, i) => { const u = onto(sv.set(o.x, 0, o.y).project(camera).y); sv.copy(map.parts[i].head).project(camera); return { i, u, z: sv.z, x: (sv.x + 1) / 2 * B, y: onto(sv.y) - 9, r: Math.hypot(o.x - a.x, o.y - a.y) }; }).sort((p, q) => p.r - q.r);
    for (let { i, x, y, z, u } of P) { const b = (l[i].wide ||= l[i].offsetWidth) / 2 + 5; if (y < top && u > top + 60) y = top; let there = zoom > .9 && !flight && i !== current && z < 1 && x > b && x < B - b && y >= top && y < H - 250; if (there && occupied.some(o => Math.abs(o.x - x) < o.b + b && Math.abs(o.y - y) < 42)) there = false; if (there) { occupied.push({ x, y, b }); l[i].style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; } l[i].style.visibility = there ? 'visible' : 'hidden'; }
  }

  const bl = new THREE.Vector3(), smooth = x => x * x * (3 - 2 * x), LIMIT = () => map ? [.7, 3] : [.75, 1.8];
  function picture(now) {
    requestAnimationFrame(picture);
    if (paused || !ring) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000 || 0); const raw = now - last; last = now; if (!REDUCED) time += dt; if (raw < 400) { sluggish = Math.max(0, sluggish + (raw > 30 ? 1 : -1.5)); if (sluggish > 70 && sharpness > .5) { sluggish = 0; sharpness -= .17; size(); } }
    const f = REDUCED ? 1 : 1 - Math.exp(-dt * 5.5);
    if (!train && !map) { const d = targetW - angle, m = TAU / N * Math.max(1.05, Math.abs(d) / TAU * N * .9) * dt; angle = REDUCED ? targetW : angle + THREE.MathUtils.clamp(d * (1 - Math.exp(-dt * 4.5)), -m, m) * smooth(ride); if (Math.abs(targetW - angle) < .004) angle = targetW; }
    reach += (targetReach - reach) * (REDUCED ? 1 : 1 - Math.exp(-dt * 7)); zoom = Math.min(1, zoom + dt / 1.7);
    if (!map) ring.rotation.y = angle;
    for (const k in color) color[k].lerp(target[k], f * .6);
    scene.fog.color.copy(color.fog); cloudMat.color.copy(color.cloud); cloudMat.emissive.copy(color.cloud); sun.color.copy(color.light);
    stars.material.opacity += (target.star - stars.material.opacity) * f * .6;
    if (map) pictureMap(dt, f); else { islands.forEach(({ g, tick }, i) => { g.position.y = kind === 'sea' || kind === 'deepsea' ? 0 : Math.sin(time * .7 + i * 1.9) * .22 + (i === current ? 0 : (i % 2 ? 1.6 : -.6)) * Math.min(1, Math.abs(Math.sin((angle + i / N * TAU) / 2)) * 2); tick(time + i * 3); }); pictureGuest(dt); }
    clouds.rotation.y = time * .006; AROUND.tick(kind, time, { r: map ? map.max : R, map: !!map, x: map ? gaze.x : 0, z: map ? gaze.y : 0 });
    const a = B / H, up = a < .95, tn = 2 * Math.tan(camera.fov * Math.PI / 360), e = smooth(zoom);
    if (map) { // diagonally from above, on entering a flight over the whole island
      const far = Math.max(1, .62 / a), d = 27 * far * reach + (1 - e) * (map.max * 1.6 + 14), h = .62 + (1 - e) * .25 + (reach - 1) * .06, m = e * (1 - smooth(Math.max(0, Math.min(1, (reach - 1.7) / 1.3)))), x = gaze.x * m, z = gaze.y * m + (up ? 2.6 : 3.4) * Math.max(1, reach);
      camera.position.set(x, Math.sin(h) * d + 1.5, z + Math.cos(h) * d); camera.lookAt(bl.set(x, up ? 0 : 1.6, z));
      sun.position.set(x - 26, 48, z + 30); sun.target.position.set(x, 0, z); scene.fog.near = 34 + d * .7; scene.fog.far = 105 + d;
    } else {
      const d = Math.max(26.5, 15.5 / (tn * a)) * reach + (1 - e) * 42;
      camera.position.set(0, 8.5 + (1 - e) * 26 + (d - 30) * .24, R + d); camera.lookAt(bl.set(0, up ? 2 : 3.5, R)); scene.fog.near = 3 + d; scene.fog.far = 74 + d;
    }
    const sc = map ? 14 * Math.max(1, reach) * Math.max(1, .7 / a) : 12; if (Math.abs(sc - shadow) > 1) { shadow = sc; Object.assign(sun.shadow.camera, { left: -sc, right: sc, top: sc * 1.15, bottom: -sc, near: 2, far: 150 }); sun.shadow.camera.updateProjectionMatrix(); }
    const [, , , , na, fe] = AROUND.LIGHT[kind]; scene.fog.near += na - 34; scene.fog.far += fe - 105;
    if (flight) pictureFlight(dt);
    if (map) label();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(picture);

  const zoomTo = f => { const [a, b] = LIMIT(); targetReach = Math.max(a, Math.min(b, targetReach * f)); }, finger = new Map(); let span = 0;
  // Zooming out further on a map that is already as small as it gets leads back to the overview. Only a new gesture counts, so that nobody leaves by swinging too far
  const atEnd = () => !!map && targetReach >= LIMIT()[1] - .01, leave = () => { targetReach = 1.2; open.leave?.(); }; let fromEnd = false, farther = 1, lastWheel = -1e9, wheelRests = false;
  const zoomStep = f => { if (f > 1 && atEnd()) leave(); else zoomTo(f); };
  const distance = () => { const [a, b] = [...finger.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.addEventListener('wheel', e => { 
    e.preventDefault(); const f = Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .003); if (e.timeStamp - lastWheel > 350) { fromEnd = atEnd(); farther = 1; wheelRests = false; } lastWheel = e.timeStamp; if (wheelRests) return;
    zoomTo(f); farther *= f; if (fromEnd && atEnd() && farther > 1.25) { wheelRests = true; leave(); }
  }, { passive: false });
  canvas.addEventListener('pointerdown', e => { finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture(e.pointerId); if (finger.size === 2) { span = distance(); fromEnd = atEnd(); farther = 1; train = null; if (map) gazeTarget.copy(gaze); return; } if (finger.size > 2) return; train = { x: e.clientX, y: e.clientY, w: angle, b: gaze.clone(), gone: 0 }; });
  canvas.addEventListener('pointermove', e => { if (finger.has(e.pointerId)) finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (finger.size === 2) { const n = distance(); zoomTo(span / n); farther *= span / n; span = n; return; } if (!train) return; const dx = e.clientX - train.x, dy = e.clientY - train.y; train.gone = Math.max(train.gone, Math.abs(dx), map ? Math.abs(dy) : 0); if (map) { const m = 19 * reach / H * Math.max(1, .62 * H / B), g = map.max; gaze.set(THREE.MathUtils.clamp(train.b.x - dx * m, -g, g), THREE.MathUtils.clamp(train.b.y - dy * m * 1.6, -g, g)); return; } angle = train.w + dx / Math.max(420, B * .55); });
  const end = e => {
    const two = finger.size === 2; finger.delete(e.pointerId); if (two && fromEnd && farther > 1.25 && atEnd() && e.type !== 'pointercancel') { fromEnd = false; return leave(); }
    if (!train) return; const z = train; train = null;
    if (e.type === 'pointercancel') return;
    if (z.gone < 8) {
      const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(e.clientX / B * 2 - 1, 1 - e.clientY / H * 2), camera);
      const t = r.intersectObjects(map ? [...islands.map(i => i.g), ...map.plates, map.fig.g] : [...islands.map(i => i.g), guest.g], true)[0]; if (!t) return; const character = map ? map.fig.g : guest.g;
      let o = t.object; while (o.userData.i === undefined && o !== character) o = o.parent; if (o === character) return doDance(); open.clickSound?.(o.userData.i); return;
    }
    if (map) { gazeTarget.copy(gaze); return; }
    const dx = e.clientX - z.x; let i = Math.round(-angle / TAU * N); i = ((i % N) + N) % N;
    if (i === current && Math.abs(dx) > 40) i = (current + (dx < 0 ? 1 : N - 1)) % N;
    targetW = targetW + Math.round((angle - targetW) / TAU) * TAU; open.change?.(i);
  };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  return { ok: true, surroundings, flyTo, travel: () => !!flight, kind: () => kind, ring: switchToRing, map: switchToMap, state: setState, direction, showAll, avatar: setAvatar, pets: setPets, doDance, zoomTo: zoomStep, character: () => FIG.construct(avatar).colors, build: FIG, petBuild: PET, pause: v => paused = v, open };
})();
