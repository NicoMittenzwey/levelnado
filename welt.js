// 3D-Inselwelt. Kennt nur Szenennamen und Farben, alle Texte stehen in themen.js.
window.Welt = (() => {
  let art = 'himmel'; // Umgebung: tiefsee, meer, himmel oder weltall, siehe umwelt.js
  const TAU = Math.PI * 2;
  let liste = [], N = 1, R = 18; // aktuelle Inselwelt
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('welt');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); }
  catch (e) { return { ok: false, ring() {}, karte() {}, stand() {}, richtung: () => -1, zeige() {}, pause() {}, avatar() {}, pets() {}, tanze() {}, zoome() {}, umgebung() {}, fliege(neu) { neu(); }, figur: null }; }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;

  const szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(36, 1, 1, 220);
  szene.fog = new THREE.Fog('#ffffff', 34, 105);
  const sonne = new THREE.DirectionalLight('#fff', 2.7);
  sonne.position.set(-13, 24, R + 17); sonne.target.position.set(0, 0, R);
  sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .04;
  Object.assign(sonne.shadow.camera, { left: -11, right: 11, top: 13, bottom: -11, near: 5, far: 65 });
  const himmel = new THREE.HemisphereLight('#cfe9ff', '#8a5a4a', 1.5);
  szene.add(sonne, sonne.target, himmel);

  let saat = 7; const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
  const zw = (a, b) => a + zufall() * (b - a);

  const FE = FEIN({ THREE }); // fein.js: Detailstufe je Welt
  FE.setze(art);
  // Sammelt viele einfache Formen zu einem einzigen Netz mit Eckenfarben (schnell auch auf Handys)
  function Bau() {
    const p = [], c = [], N = [], stufe = FE.stufe, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), f = new THREE.Color();
    const bau = {
      add(g, farbe, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
        const eigen = stufe && !g.parameters && !g.attributes.normal; if (stufe) g = FE.form(g, Math.max(Math.abs(sx), Math.abs(sy), Math.abs(sz)), farbe);
        g = g.index ? g.toNonIndexed() : g.clone();
        m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
        g.applyMatrix4(m);
        let a = g.attributes.position.array;
        if (eigen && stufe) { // Gelaende: Farben je Flaeche holen, dann glaetten und verfeinern
          const cc = []; for (let i = 0; i < a.length; i += 9) { FE.daempfe(f.set(typeof farbe === 'function' ? farbe((a[i + 1] + a[i + 4] + a[i + 7]) / 3, i / 9) : farbe)); for (let k = 0; k < 3; k++) cc.push(f.r, f.g, f.b); }
          const [P, Q, C] = FE.gelaende(a, cc, stufe > 1 ? 2 : 1); bau.fertig(P, Q, C); return bau;
        }
        if (stufe) { if (!g.attributes.normal) g.computeVertexNormals(); const n = g.attributes.normal.array; for (let i = 0; i < n.length; i++) N.push(n[i]); }
        for (let i = 0; i < a.length; i += 9) {
          const my = (a[i + 1] + a[i + 4] + a[i + 7]) / 3;
          f.set(typeof farbe === 'function' ? farbe(my, i / 9) : farbe); if (stufe) FE.daempfe(f);
          for (let k = 0; k < 9; k++) p.push(a[i + k]);
          for (let k = 0; k < 3; k++) c.push(f.r, f.g, f.b);
        }
        return bau;
      },
      // fuegt einen anderen Bau gedreht ein: erst um x kippen, dann um y drehen
      dazu(k, x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0) { const d = k.daten(), mm = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')), new THREE.Vector3(s, s, s)), v = new THREE.Vector3(); for (let i = 0; i < d.p.length; i += 3) { v.set(d.p[i], d.p[i + 1], d.p[i + 2]).applyMatrix4(mm); p.push(v.x, v.y, v.z); c.push(d.c[i], d.c[i + 1], d.c[i + 2]); v.set(d.N[i], d.N[i + 1], d.N[i + 2]).transformDirection(mm); N.push(v.x, v.y, v.z); } return bau; },
      daten: () => ({ p, N, c }),
      fertig(P, Q, C) { for (let i = 0; i < P.length; i++) { p.push(P[i]); N.push(Q[i]); c.push(C[i]); } return bau; },
      get metall() { return bau.zwei ||= Bau(); }, // zweites Netz aus Metall, nur im Weltall
      netz(leuchtet, art) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
        if (stufe) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals();
        const n = new THREE.Mesh(g, leuchtet ? new THREE.MeshBasicMaterial({ vertexColors: true }) : stufe ? FE.stoff(art)
          : new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .82 }));
        if (!leuchtet) n.castShadow = n.receiveShadow = true;
        if (bau.zwei) n.add(bau.zwei.netz(false, { metall: .45, platten: 1 }));
        return n;
      },
    };
    return bau;
  }
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  const zyl = (o, u, h, s = 12, offen = false, a = 0, l = TAU) => new THREE.CylinderGeometry(o, u, h, s, 1, offen, a, l);
  const keg = (r, h, s = 8) => new THREE.ConeGeometry(r, h, s);
  const ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
  const kug = (r, a = 16, b = 10) => new THREE.SphereGeometry(r, a, b);

  let UM = null; // umwelt.js
  let alsOrt = false; // Orte auf einer Karte bekommen nur eine flache Bodenplatte statt eines Felsens
  function fels(bau, oben, rand, stein) {
    if (!alsOrt && UM.insel[art]) return UM.insel[art](bau, oben, rand);
    if (alsOrt && art === 'weltall') return; // steht auf der Plattform aus umwelt.js
    const S = 30, P = alsOrt ? [[0, .02], [2.6, .05], [4.8, .02], [6.1, -.05], [6.5, -.6]] : [[0, .02], [2.6, .05], [4.8, .02], [6.1, -.05], [6.5, -.55], [5.9, -1.3], [4.9, -2.7], [3.5, -4.4], [2, -6.2], [.7, -8], [0, -8.8]];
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
      bau.add(g, () => i < 3 ? oben[Math.floor(zufall() * oben.length)] : i < 4 ? rand : stein[Math.min(stein.length - 1, Math.floor((i - 4) / 2 + zufall() * .9))]);
    });
  }
  const baum = (b, x, z, s = 1, f = ['#2f9e5a', '#43b868', '#6ccf73']) => {
    if (FE.stufe) { // Tanne aus Zweigen
      const E = FE.stufe > 1 ? 7 : 5, Z = FE.stufe > 1 ? 11 : 8; b.add(zyl(.05, .16, 2.3, 8), '#6b4329', x, 1.1 * s, z, 0, 0, 0, s);
      for (let e = 0; e < E; e++) { const u = e / (E - 1), r = .82 * (1 - u * .78), y = .62 + u * 1.55; for (let i = 0; i < Z - (e > E - 3 ? 3 : 0); i++) { const w = i / Z * TAU * (e > E - 3 ? Z / (Z - 3) : 1) + e * .55, k = r * (.85 + ((i * 7 + e * 3) % 5) * .07); b.add(keg(.13, 1, 4), f[(i + e) % f.length], x + Math.sin(w) * k * .5 * s, (y - .06) * s, z + Math.cos(w) * k * .5 * s, Math.PI / 2 + .42, w, 0, s * (1.5 - u * .5), k * s, s * .55); } }
      b.add(keg(.13, .5, 6), f[f.length - 1], x, 2.4 * s, z, 0, 0, 0, s); return;
    }
    b.add(zyl(.09, .14, .8, 6), '#7a4a2b', x, .4 * s, z, 0, 0, 0, s);
    f.forEach((k, i) => b.add(keg(.72 - i * .17, .85, 7), k, x, (.95 + i * .48) * s, z, 0, i, 0, s));
  };
  const palme = (b, x, z, s = 1) => {
    if (FE.stufe) { // gebogener Stamm mit Ringen, Wedel aus Fiedern, Kokosnuesse
      for (let i = 0; i < 9; i++) b.add(zyl(.1, .135, .28, 8), i % 2 ? '#a8703c' : '#8f5c30', x + i * i * .0085 * s, (.12 + i * .25) * s, z, 0, 0, -.028 * i, s);
      const X = x + .72 * s, Y = 2.32 * s; for (let i = 0; i < 9; i++) { const w = i / 9 * TAU; for (let k = 1; k < 8; k++) { const u = k / 8, r = u * 1.45, y = .22 * Math.sin(u * 2.2) * 1.4 - u * u * .85; for (const q of [-1, 1]) b.add(keg(.075, .62 * (1.15 - u * .7), 3), (i + k) % 2 ? '#2fa35c' : '#54bf62', X + (Math.cos(w) * r - Math.sin(w) * q * .2) * s, Y + y * s, z + (Math.sin(w) * r + Math.cos(w) * q * .2) * s, 0, -w + q * -.95, -Math.PI / 2 - .35, s, s, s * .5); } }
      for (let i = 0; i < 3; i++) b.add(kug(.12, 8, 6), '#6b4329', X + Math.cos(i * 2.1) * .16 * s, Y - .12 * s, z + Math.sin(i * 2.1) * .16 * s, 0, 0, 0, s); return;
    }
    for (let i = 0; i < 5; i++) b.add(zyl(.11, .15, .5, 6), i % 2 ? '#a8703c' : '#8f5c30', x + i * i * .025 * s, (.22 + i * .44) * s, z, 0, 0, -.05 * i, s);
    for (let i = 0; i < 7; i++) { const w = i / 7 * TAU; b.add(keg(.22, 1.5, 4), i % 2 ? '#2fa35c' : '#54bf62', x + (.5 + Math.cos(w) * .6) * s, 2.2 * s, z + Math.sin(w) * .6 * s, Math.sin(w) * 1.9, 0, -Math.cos(w) * 1.9, s, s, s * .5); }
  };
  const brocken = (b, n, f) => { for (let i = 0; i < n; i++) { const w = zw(0, TAU), r = zw(4.6, 5.7); if (Math.sin(w) > .55) continue; b.add(ico(zw(.16, .42)), f, Math.cos(w) * r, .12, Math.sin(w) * r, zw(0, 3), zw(0, 3)); } };

  const FIG = FIGUR({ FE, THREE, Bau, box, zyl, keg, ico, kug, TAU }); // figur.js
  const PET = PETBAU({ FE, THREE, Bau, box, zyl, keg, ico, kug, TAU }); // pets.js
  UM = UMWELT({ FE, renderer, THREE, szene, Bau, box, zyl, keg, ico, kug, zw, zufall, TAU });
  const figur = a => { const f = FIG.baue(a); if (art === 'tiefsee' || art === 'weltall') UM.helm(f.kopf); return f; };
  // Ort mit Spiel: Spielautomat, darueber die drei Sterne
  function automat(b, l, x, z) {
    b.add(zyl(1.65, 1.8, .28, 10), '#f4ead8', x, .16, z).add(box(1.5, 1.5, 1.2), '#e8304f', x, 1.05, z).add(box(1.5, 1.5, .8), '#e8304f', x, 2.5, z - .2).add(box(1.66, .5, 1.1), '#ffc21f', x, 3.4, z - .05).add(box(1.5, .16, .7), '#26324f', x, 1.85, z + .42, .25);
    for (const s of [-1, 1]) b.add(box(.12, 3.1, 1.3), '#ffc21f', x + s * .8, 1.75, z);
    b.add(zyl(.04, .04, .3, 6), '#cfd6dd', x - .4, 2.05, z + .45).add(kug(.12, 8, 6), '#ffd02e', x - .4, 2.25, z + .45); for (const i of [0, 1]) b.add(zyl(.09, .09, .1, 8), i ? '#5dff9a' : '#6ff3ff', x + .15 + i * .28, 1.98, z + .45);
    l.add(box(1.2, .9, .05), '#12305e', x, 2.6, z + .22).add(zyl(.27, .27, .04, 3), '#ffe27a', x, 2.6, z + .27, Math.PI / 2, 0, -Math.PI / 2);
  }
  const GOLD = new THREE.MeshStandardMaterial({ color: '#ffc21f', emissive: '#ff9d00', emissiveIntensity: .35, flatShading: true, roughness: .4 }), GRAU = new THREE.MeshStandardMaterial({ color: '#eef3f8', flatShading: true });
  function dreiSterne() { const g = new THREE.Group(), f = FIG.stern(.62, .24); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(f, GRAU); m.position.set((i - 1) * 1.3, i === 1 ? .3 : 0, 0); m.rotation.z = (1 - i) * .16; g.add(m); } return g; }
  // Ort ohne Spiel: Baustelle, gibt den drehenden Kranarm zurueck
  function baustelle(b, x, z) {
    if (FE.stufe > 2) return UM.baustelle(b, x, z);
    b.add(zyl(1.7, 1.85, .22, 9), '#c9a26b', x, .14, z).add(keg(.75, .6, 8), '#a97c48', x + .8, .5, z - .3).add(box(.34, 3.6, .34), '#ffb91f', x - .35, 1.95, z - .5).add(box(.9, .3, .9), '#8a93a3', x - .35, .35, z - .5);
    for (let i = 0; i < 4; i++) b.add(box(.36, .06, .36), '#e08a00', x - .35, 1 + i * .75, z - .5, 0, i % 2 ? .5 : -.5);
    for (const y of [.62, 1]) for (let i = 0; i < 6; i++) b.add(box(.4, .24, .1), i % 2 ? '#fff' : '#ff5a2e', x - 1 + i * .4, y, z + .95); for (const s of [-1, 1]) b.add(box(.12, 1.2, .16), '#5d6a7a', x + s * 1.05, .7, z + .9);
    b.add(keg(.2, .55, 8), '#ff5a2e', x + 1.5, .5, z + .75).add(zyl(.15, .16, .1, 8), '#fff', x + 1.5, .5, z + .75);
    const k = Bau().add(box(3, .26, .3), '#ffb91f', .85, 0, 0).add(box(.6, .5, .5), '#5d6a7a', -.75, -.05, 0).add(box(.5, .5, .5), '#6ff3ff', 0, .1, 0).add(zyl(.025, .025, 1.3, 5), '#26324f', 2.1, -.7, 0).add(box(.55, .4, .45), '#e8304f', 2.1, -1.5, 0), g = new THREE.Group(); g.add(k.netz()); g.position.set(x - .35, 3.9, z - .5); return g;
  }

  // Jede Funktion baut eine Insel und gibt eine Bewegung pro Bild zurueck
  const bauen = {
    brueche(b, l, gr) {
      fels(b, ['#6fcf5b', '#7ddb66', '#62c257'], '#4a9e44', ['#c98a5a', '#a9694a', '#84503f', '#643c38']);
      // Riesentorte in Achteln, ein Stueck schwebt heraus
      const st = i => { const k = Bau(), a = i * TAU / 8 + .025, L = TAU / 8 - .05;
        const seg = (r, h, y, f) => { k.add(zyl(r, r, h, 5, false, a, L), f, 0, y, 0);
          for (const w of [a, a + L]) { const g = new THREE.PlaneGeometry(r, h); k.add(g, f, Math.sin(w) * r / 2, y, Math.cos(w) * r / 2, 0, w - Math.PI / 2, 0); } };
        seg(2.7, .6, .4, '#f3b562'); seg(2.72, .22, .8, '#fff6e6'); seg(2.7, .6, 1.2, '#f3b562'); seg(2.78, .34, 1.66, ['#ff5d73', '#ff8597'][i % 2]);
        const w = a + L / 2; k.add(kug(.27, 10, 8), '#fff', Math.sin(w) * 2.1, 1.95, Math.cos(w) * 2.1).add(kug(.2, 8, 6), '#d31f3c', Math.sin(w) * 2.1, 2.25, Math.cos(w) * 2.1);
        const n = k.netz(); n.material.side = THREE.DoubleSide; return n; };
      const torte = new THREE.Group(); torte.position.set(0, .05, -1.7);
      const stk = Array.from({ length: 8 }, (_, i) => st(i)); torte.add(...stk); gr.add(torte);
      b.add(zyl(3.1, 3.25, .16, 28), '#fff', 0, .1, -1.7);
      // Treppe aus Bruchstaeben: 1, 1/2, 1/4, 1/8
      [4, 2, 1, .5].forEach((h, i) => b.add(box(.72, h * .85, .72), ['#1f8fd6', '#22b8a6', '#ffb91f', '#ff6a3d'][i], -4.55 + i * .16, h * .425, -1.6 + i * .98));
      baum(b, 4.6, -1.8, 1.25); baum(b, 5, .3, .9); baum(b, 3.3, -4.4, 1.1); brocken(b, 9, '#b9b2a6');
      return t => { const h = (Math.sin(t * .9) + 1) / 2; stk[0].position.set(Math.sin(.39) * h * 1.1, .15 + h * 1.5, Math.cos(.39) * h * 1.1); };
    },
    vulkane(b, l, gr) {
      fels(b, ['#54404a', '#614a50', '#4a3843'], '#3b2b38', ['#6e3b3f', '#532b38', '#3e2131', '#2c1828']);
      const S = 18, pr = [[4.1, 0], [3.2, 1.5], [2.3, 3.2], [1.55, 5], [1.15, 5.9], [.8, 5.2]];
      const v = pr.map(([r, y], i) => Array.from({ length: S }, (_, s) => { const w = s / S * TAU, j = 1 + zw(-.09, .09); return [Math.cos(w) * r * j, y + (i ? zw(-.15, .15) : 0), Math.sin(w) * r * j]; }));
      pr.slice(1).forEach((_, i) => { const a = []; for (let s = 0; s < S; s++) { const t = (s + 1) % S; a.push(...v[i][s], ...v[i + 1][s], ...v[i][t], ...v[i][t], ...v[i + 1][s], ...v[i + 1][t]); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); b.add(g, () => ['#7a4348', '#8c4d4b', '#a35a4c', '#5b3440', '#ff7a1a'][i > 3 ? 3 : Math.min(2, i) - (zufall() > .6 && i ? 1 : 0)], 0, 0, -1.6); });
      l.add(zyl(.98, .98, .1, 16), '#ffcf3a', 0, 5.4, -1.6);
      // Lavastroeme folgen dem Hang
      for (const [w0, len] of [[1.25, 5], [2.3, 3], [.2, 4]]) for (let i = 0; i < len * 4; i++) { const u = i / 20, y = 5.85 - u * 5.9, r = y > 5 ? 1.6 - (y - 5) * .45 : y > 3.2 ? 2.38 - (y - 3.2) * .42 : y > 1.5 ? 3.3 - (y - 1.5) * .53 : 4.2 - y * .6, w = w0 + Math.sin(i * .7) * .07;
        l.add(ico(.36 + u * .12, 1), i % 3 ? '#ff6a12' : '#ffb627', Math.cos(w) * (r + .02), y, -1.6 + Math.sin(w) * (r + .02), 0, i, 0, 1, .85, 1); }
      for (let i = 0; i < 7; i++) { const w = zw(2.2, 7.2); l.add(zyl(.3, .4, .08, 7), '#ff8a1c', Math.cos(w) * 5.1, .06, Math.sin(w) * 5.1, 0, 0, 0, 1, 1, .7); }
      brocken(b, 16, '#3a2733');
      const rauch = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(ico(.75, 1), new THREE.MeshStandardMaterial({ color: i % 3 ? '#8b6a72' : '#ffb27a', flatShading: true, transparent: true })); gr.add(m); return m; });
      const funken = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(ico(.11), new THREE.MeshBasicMaterial({ color: '#ffd23a' })); gr.add(m); return [m, zw(0, TAU), zw(.7, 2.3), zw(0, 1)]; });
      return t => {
        rauch.forEach((m, i) => { const u = (t * .11 + i / 9) % 1; m.position.set(Math.sin(i * 2.1) * .3 + u * 1.9, 6 + u * 5, -1.6 - u); m.scale.setScalar(.45 + u * 1.9); m.material.opacity = (1 - u) * .92; });
        funken.forEach(([m, w, s, o]) => { const u = (t * .45 + o) % 1; m.position.set(Math.cos(w) * s * u * 1.7, 5.6 + u * 6 - u * u * 8, -1.6 + Math.sin(w) * s * u * 1.7); });
      };
    },
    sonnensystem(b, l, gr) {
      fels(b, ['#7d86c9', '#8a93d6', '#6f78bb'], '#5b63a6', ['#4a4f93', '#3a3d7c', '#2b2c63', '#1f1e4c']);
      for (const [x, z, r] of [[-4, 1.6, .7], [4.3, -.6, .9], [3, 3, .45], [-3.5, -3.4, .6]]) b.add(new THREE.TorusGeometry(r, .16, 5, 14), '#a9b1ec', x, .06, z, Math.PI / 2).add(zyl(r, r, .05, 14), '#5a62a8', x, .05, z);
      b.add(zyl(2.3, 2.5, 2, 20), '#f3f1ff', 0, 1, -2).add(zyl(2.55, 2.55, .24, 20), '#ff7a4a', 0, 2.05, -2);
      b.add(new THREE.SphereGeometry(2.3, 20, 9, 0, TAU, 0, Math.PI / 2), '#c4cbf5', 0, 2.1, -2).add(box(.95, 1.9, .2), '#1c2059', 0, 3.4, -.17, -.62);
      b.add(zyl(.5, .42, 3.2, 14), '#fff', .1, 4.1, .1, .75).add(zyl(.62, .62, .5, 14), '#ff7a4a', .1, 5.2, 1.13, .75).add(box(.7, 1.1, .1), '#1c2059', -1.35, .6, .02, 0, -.6);
      l.add(zyl(.5, .5, .03, 14), '#8ff0ff', .1, 5.39, 1.31, .75).add(box(.4, .34, .06), '#ffe27a', 1.45, 1.15, .02, 0, .62);
      brocken(b, 9, '#6a71b8');
      const pl = [['#ffd23a', .95, 0, 0], ['#ff8a5c', .34, 1.9, 1.1], ['#4fc3ff', .46, 2.9, .75], ['#e8543f', .36, 3.8, .55], ['#f2c48a', .78, 5.3, .36]].map(([f, r, d, s], i) => {
        const g = new THREE.Group(), m = new THREE.Mesh(ico(r, 2), i ? new THREE.MeshStandardMaterial({ color: f, flatShading: true }) : new THREE.MeshBasicMaterial({ color: f })); g.add(m);
        if (i === 4) { const k = new THREE.Mesh(new THREE.RingGeometry(1, 1.55, 28), new THREE.MeshBasicMaterial({ color: '#ffe3b0', side: THREE.DoubleSide })); k.rotation.x = 1.3; g.add(k); }
        return [g, d, s]; });
      const sys = new THREE.Group(); sys.position.set(0, 7.7, -2.2); sys.rotation.x = .3; gr.add(sys);
      pl.forEach(([g, d]) => { sys.add(g); if (d) { const o = new THREE.Mesh(new THREE.TorusGeometry(d, .022, 4, 72), new THREE.MeshBasicMaterial({ color: '#c9d6ff', transparent: true, opacity: .7 })); o.rotation.x = Math.PI / 2; sys.add(o); } });
      return t => pl.forEach(([g, d, s], i) => { g.position.set(Math.cos(t * s + i * 2) * d, 0, Math.sin(t * s + i * 2) * d); });
    },
    englisch(b, l, gr) {
      fels(b, ['#5fbf6c', '#6ccb77', '#56b264'], '#3f8f55', ['#a77a78', '#875c68', '#674659', '#4c344a']);
      b.add(zyl(4.6, 4.6, .08, 32), '#59627a', 0, .06, 0).add(zyl(3.15, 3.15, .12, 28), '#6ccb77', 0, .07, 0);
      for (let i = 0; i < 18; i++) { const w = i / 18 * TAU; b.add(box(.55, .03, .1), '#fff', Math.cos(w) * 3.88, .115, Math.sin(w) * 3.88, 0, -w + Math.PI / 2); }
      // Uhrturm
      b.add(box(1.9, .5, 1.9), '#c98f4f', 0, .3, -1.9).add(box(1.5, 5.2, 1.5), '#e5b670', 0, 3, -1.9);
      for (const x of [-.5, 0, .5]) b.add(box(.16, 4.4, 1.6), '#c4883f', x, 2.9, -1.9);
      b.add(box(2, 1.9, 2), '#f0c886', 0, 6.3, -1.9).add(box(2.2, .2, 2.2), '#a56b30', 0, 5.35, -1.9).add(box(2.2, .2, 2.2), '#a56b30', 0, 7.3, -1.9).add(keg(1.45, 1.7, 4), '#2d5a7c', 0, 8.2, -1.9, 0, Math.PI / 4).add(keg(.13, 1, 6), '#ffc21f', 0, 9.4, -1.9);
      for (const w of [0, 1, 3]) { const r = w * Math.PI / 2; l.add(zyl(.76, .76, .06, 24), '#fffbe6', Math.sin(r) * 1.02, 6.3, -1.9 + Math.cos(r) * 1.02, Math.PI / 2, 0, -r); }
      const zg = [[.09, .62], [.07, .42]].map(([w, h]) => { const g = new THREE.Group(), m = new THREE.Mesh(box(w, h, .05), new THREE.MeshBasicMaterial({ color: '#1b2f52' })); m.position.y = h / 2; g.add(m); g.position.set(0, 6.3, -.8); gr.add(g); return g; });
      // Telefonzelle
      b.add(box(.95, 2.1, .95), '#d8232f', -2.35, 1.15, .3).add(box(1.08, .2, 1.08), '#a81622', -2.35, 2.25, .3).add(zyl(.3, .55, .2, 4), '#d8232f', -2.35, 2.42, .3, 0, Math.PI / 4);
      for (let i = 0; i < 4; i++) for (const s of [-1, 0, 1]) b.add(box(.2, .32, .04), '#bfe9f5', -2.35 + s * .26, .62 + i * .4, .79);
      // Doppeldeckerbus faehrt im Kreis
      const k = Bau(); k.add(box(2.3, 1.55, 1), '#e02436', 0, 1.02, 0).add(box(2.32, .1, 1.04), '#fff3e0', 0, 1.03, 0).add(box(2.2, .1, .9), '#fff', 0, 1.83, 0);
      for (const y of [.72, 1.42]) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.add(box(.34, .34, .04), '#c9f1ff', -.88 + i * .44, y, s * .51);
      for (const x of [-.7, .7]) for (const s of [-1, 1]) k.add(zyl(.25, .25, .14, 12), '#20242e', x, .26, s * .48, Math.PI / 2);
      const bus = k.netz(); gr.add(bus);
      baum(b, 2, .3, .95); baum(b, 1.95, -1.55, .8); baum(b, -1.9, -1.45, .85);
      return t => { const w = -t * .28 - 1.1; bus.position.set(Math.cos(w) * 3.88, .06, Math.sin(w) * 3.88); bus.rotation.y = -w + Math.PI / 2; zg[0].rotation.z = -t * .6; zg[1].rotation.z = -t * .05 - 1; };
    },
    strom(b, l, gr) {
      fels(b, ['#3fbf8c', '#4bcc97', '#37b080'], '#26906d', ['#5c8086', '#456670', '#324d5a', '#233846']);
      // Riesige Gluehbirne
      b.add(zyl(.95, .75, 1.3, 16), '#c7d0d6', 0, 1, -1.8).add(zyl(1.5, 1.7, .4, 16), '#33505c', 0, .25, -1.8);
      for (let i = 0; i < 4; i++) b.add(new THREE.TorusGeometry(.93 - i * .04, .08, 6, 18), '#8b9aa3', 0, 1.5 - i * .3, -1.8, Math.PI / 2);
      const glas = new THREE.Mesh(kug(1.9, 24, 18), new THREE.MeshStandardMaterial({ color: '#fff6b8', transparent: true, opacity: .42, roughness: .1 })); glas.position.set(0, 3.35, -1.8); gr.add(glas);
      const draht = new THREE.Mesh(new THREE.TorusKnotGeometry(.55, .1, 60, 6, 1, 4), new THREE.MeshBasicMaterial({ color: '#ffdf2e' })); draht.position.set(0, 3.3, -1.8); gr.add(draht);
      const rot = [[-3.9, -1.4, 5.2], [4, -1.9, 6], [-2.6, -4.2, 4.6]].map(([x, z, h]) => { b.add(zyl(.09, .2, h, 8), '#fff', x, h / 2, z).add(box(.36, .32, .7), '#eef4f5', x, h, z);
        const k = Bau(); for (let i = 0; i < 3; i++) { const w = i * TAU / 3; k.add(box(.24, 2, .06), i ? '#fff' : '#ff6a3d', -Math.sin(w) * 1.05, Math.cos(w) * 1.05, 0, 0, 0, w); } k.add(kug(.18, 8, 6), '#ff6a3d');
        const n = k.netz(); n.position.set(x, h, z + .42); gr.add(n); return n; });
      // Leitung mit laufenden Funken
      const kurve = new THREE.CatmullRomCurve3([[1.6, .15, -1.6], [3.6, .15, .4], [3.4, .15, 2.6], [0, .15, 4.9], [-3.4, .15, 2.6], [-3.6, .15, .4], [-1.6, .15, -1.6]].map(a => new THREE.Vector3(...a)));
      b.add(new THREE.TubeGeometry(kurve, 60, .13, 6), '#123b45');
      for (const [x, z] of [[4.1, 1.5], [-4.1, 1.5]]) b.add(box(.9, 1.4, .8), '#ffb91f', x, .75, z).add(box(.92, .35, .82), '#33505c', x, 1.2, z);
      const fu = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(ico(.24, 0), new THREE.MeshBasicMaterial({ color: '#fff23a' })); gr.add(m); return m; });
      return t => { rot.forEach((n, i) => n.rotation.z = -t * (1.3 + i * .3)); fu.forEach((m, i) => { m.position.copy(kurve.getPointAt((t * .12 + i / 9) % 1)); m.rotation.y = t * 5; });
        const h = .75 + Math.sin(t * 2.2) * .25; glas.material.opacity = .3 + h * .3; draht.scale.setScalar(.92 + h * .12); };
    },
    aegypten(b, l, gr) {
      fels(b, ['#f0c56a', '#f7d180', '#e8b95c'], '#d49b42', ['#c57f45', '#a5633b', '#824a36', '#613532']);
      const pyr = (x, z, s) => { const n = 9; for (let i = 0; i < n; i++) b.add(box(s * (1 - i / n), s * .62 / n + .01, s * (1 - i / n)), i % 2 ? '#e9a94a' : '#f6c566', x, (i + .5) * s * .62 / n, z, 0, .2); b.add(keg(s * .11, s * .11, 4), '#fff1a0', x, s * .66, z, 0, .2 + Math.PI / 4); };
      pyr(-1.1, -2.1, 5.4); pyr(2.9, -2.6, 3.4); pyr(-4.2, .3, 1.9);
      // Fluss und Boot
      b.add(new THREE.TorusGeometry(5.05, .5, 4, 40, 2.5), '#1fa7c9', 0, -.38, 0, Math.PI / 2, 0, -.6);
      // Katzenstatue
      const kx = 3.6, kz = .9; b.add(box(1, .5, 1.2), '#c98b3c', kx, .27, kz).add(keg(.48, 1.4, 8), '#1f2a44', kx, 1.2, kz).add(kug(.34, 10, 8), '#1f2a44', kx, 2, kz + .06).add(keg(.12, .3, 4), '#1f2a44', kx - .18, 2.36, kz).add(keg(.12, .3, 4), '#1f2a44', kx + .18, 2.36, kz).add(new THREE.TorusGeometry(.26, .07, 6, 14), '#ffc21f', kx, 1.68, kz, Math.PI / 2);
      for (const s of [-1, 1]) l.add(kug(.05, 6, 4), '#7dffb0', kx + s * .12, 2.05, kz + .37);
      b.add(zyl(.2, .38, 4, 4), '#e8794a', -3.3, 2, 2.1, 0, .5).add(keg(.29, .45, 4), '#ffc21f', -3.3, 4.2, 2.1, 0, .5);
      palme(b, 4.9, -.7, 1.15); palme(b, 4.5, 2.5, .8); palme(b, -5, -1.6, 1); brocken(b, 8, '#d49b42');
      const k = Bau(); k.add(ico(.5, 1), '#8f5c30', 0, 0, 0, 0, 0, 0, 1.7, .4, .55).add(zyl(.04, .04, 1.4, 5), '#6b3f20', 0, .75, 0).add(keg(.7, 1.2, 3), '#fff', 0, .95, 0, 0, 0, 0, 1, 1, .12); const boot = k.netz(); gr.add(boot);
      return t => { const w = 1.05 + Math.sin(t * .22) * .7 + .15; boot.position.set(Math.cos(w) * 5.15, .2 + Math.sin(t * 2) * .03, Math.sin(w) * 5.15); boot.rotation.y = -w + Math.PI / 2; };
    },
  };

  // ---- Mathe: Fachinsel und die zehn Themen ----
  const gras = ['#6fcf5b', '#7ddb66', '#62c257'], erde = ['#c98a5a', '#a9694a', '#84503f', '#643c38'];
  const netz = (gr, k, x = 0, y = 0, z = 0) => { const n = k.netz(); n.position.set(x, y, z); gr.add(n); return n; };
  const flaeche = (pts, d) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); if (!FE.stufe || d < .12) return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); const g = new THREE.ExtrudeGeometry(s, { depth: d - .08, bevelEnabled: true, bevelSize: .04, bevelOffset: -.04, bevelThickness: .04, bevelSegments: FE.stufe }); return g.translate(0, 0, .04); };
  function schild(gr, b, h, malen) { // Tafel mit gemalter Schrift
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / b); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), new THREE.MeshBasicMaterial({ map: t })); gr.add(m);
    let alt; const neu = (...a) => { const k = JSON.stringify(a); if (k === alt) return; alt = k; malen(c.getContext('2d'), c.width, c.height, ...a); t.needsUpdate = true; };
    document.fonts?.load('40px Dela').then(() => alt = null); return [m, neu];
  }
  Object.assign(bauen, {
    mathe(b, l, gr) {
      fels(b, gras, '#4a9e44', erde);
      // Geodreieck
      const g = flaeche([[-4.3, 0], [4.3, 0], [0, 4.3]], .24); b.add(g, '#ffd02e', -.4, .1, -3.6);
      b.add(flaeche([[-1.7, 0], [1.7, 0], [0, 1.7]], .28), '#ff8a1c', -.4, 1.1, -3.6);
      for (let i = -13; i < 14; i++) b.add(box(.06, i % 5 ? .28 : .55, .05), '#7a4a00', -.4 + i * .28, .36, -3.34);
      // Wuerfelturm
      [['#1f8fd6', 1.5, 0], ['#ff5d73', 1.15, .4], ['#22b8a6', .8, .9]].reduce((y, [f, s, w]) => { b.add(box(s, s, s), f, -4, y + s / 2, .5, 0, w); return y + s; }, .05);
      b.add(ico(.55, 2), '#ffb91f', -4, 4.05, .5);
      // Zahlen als Bauten: Prisma und Pyramide
      b.add(zyl(.75, .75, 2.6, 6), '#a06be8', -4.6, 1.3, -1.7).add(keg(.75, 1, 6), '#c39af5', -4.6, 3.1, -1.7);
      baum(b, 5.2, -1.9, .9); baum(b, -3.4, -4.2, 1); baum(b, 4, -4, 1.05); brocken(b, 6, '#b9b2a6');
      // Zirkel zeichnet einen Kreis
      b.add(new THREE.TorusGeometry(1.75, .07, 5, 48), '#fff', 3.1, .1, -.2, Math.PI / 2);
      const k = Bau(); k.add(zyl(.09, .13, 4.6, 8), '#dfe6ec', -.43, 2.3, 0, 0, 0, -.19).add(zyl(.09, .13, 4.7, 8), '#ff4d5e', .87, 2.3, 0, 0, 0, .39).add(kug(.32, 12, 8), '#26324f', 0, 4.5, 0).add(zyl(.1, .1, .7, 8), '#26324f', 0, 5, 0).add(keg(.13, .4, 8), '#26324f', 1.75, .2, 0, Math.PI);
      const z = netz(gr, k, 3.1, .05, -.2);
      return t => z.rotation.y = -t * .7;
    },
    zahlen(b, l, gr) { // Abakus
      fels(b, ['#f0c56a', '#f7d180', '#e8b95c'], '#d49b42', ['#c57f45', '#a5633b', '#824a36', '#613532']);
      for (const x of [-3.1, 3.1]) b.add(box(.45, 6.2, .7), '#8c4a24', x, 3.1, -1.7);
      b.add(box(6.9, .5, .9), '#a85a2c', 0, .4, -1.7).add(box(6.9, .5, .9), '#a85a2c', 0, 6.3, -1.7);
      const F = ['#ff4d5e', '#ffb91f', '#22b8a6', '#1f8fd6', '#a06be8'], per = [];
      F.forEach((f, r) => { const y = 1.35 + r * 1.02; b.add(zyl(.06, .06, 6, 6), '#e8d6b8', 0, y, -1.7, 0, 0, Math.PI / 2); for (let i = 0; i < 9; i++) per.push([netz(gr, Bau().add(new THREE.SphereGeometry(.42, 10, 8), f, 0, 0, 0, 0, 0, 0, .58, 1, 1), 0, y, -1.7), r, i]); });
      palme(b, 4.9, .4, .9); palme(b, -4.9, 0, 1); brocken(b, 8, '#d49b42');
      return t => per.forEach(([m, r, i]) => { const n = Math.floor(t * .35 + r * 2.3) , a = (n * 3 + r * 2) % 10, v = ((n - 1) * 3 + r * 2 + 30) % 10, u = Math.min(1, ((t * .35 + r * 2.3) % 1) * 4), p = q => i < q ? -2.6 + i * .5 : 2.6 - (8 - i) * .5; m.position.x = mix(p(v), p(a), glatt(u)); });
    },
    dezimal(b, l, gr) { // Anzeigetafel: Bruch = Dezimalzahl = Prozent
      fels(b, ['#c77fd8', '#d48fe3', '#b96fcc'], '#8f4aa6', ['#8a5a9c', '#6b437f', '#4e3063', '#38224a']);
      b.add(box(7, 3.5, .6), '#2a1238', 0, 3.7, -2).add(box(7.4, .35, .8), '#ffb91f', 0, 5.6, -2).add(box(7.4, .35, .8), '#ffb91f', 0, 1.8, -2);
      for (const x of [-2.6, 2.6]) b.add(zyl(.22, .3, 1.8, 8), '#ffb91f', x, .9, -2);
      const lampen = Bau(); for (let i = 0; i < 13; i++) for (const y of [5.6, 1.8]) lampen.add(kug(.12, 6, 5), '#fff6c0', -3.4 + i * .567, y, -1.55); const la = lampen.netz(true); gr.add(la);
      const [m, neu] = schild(gr, 6.7, 3.2, (x, W, H, i) => { const [z, n, d, p] = [[1, 2, '0,5', 50], [1, 4, '0,25', 25], [3, 4, '0,75', 75], [1, 5, '0,2', 20], [1, 10, '0,1', 10]][i]; x.fillStyle = '#170a22'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd02e'; x.font = '150px Dela,Arial Black,sans-serif'; x.fillText(d, W * .64, H * .33); x.fillStyle = '#ff8fb8'; x.font = '76px Dela,Arial Black,sans-serif'; x.fillText(p + ' %', W * .64, H * .79); x.fillStyle = '#5fe3d2'; x.font = '84px Dela,Arial Black,sans-serif'; x.fillText(z, W * .17, H * .29); x.fillText(n, W * .17, H * .73); x.fillRect(W * .06, H * .48, W * .22, 10); });
      m.position.set(0, 3.7, -1.68); brocken(b, 9, '#7a4f90');
      for (const [x, z, f] of [[-4.6, .6, '#ffb91f'], [4.6, .4, '#5fe3d2'], [4, 2, '#ffb91f']]) for (let i = 0; i < 4; i++) b.add(zyl(.55, .55, .22, 16), f, x + (i % 2) * .08, .14 + i * .24, z);
      return t => { neu(Math.floor(t / 2.6) % 5); la.material.color.setScalar(Math.sin(t * 6) > 0 ? 1 : .72); };
    },
    groessen(b, l, gr) { // Waage und Lineal
      fels(b, ['#3fbf8c', '#4bcc97', '#37b080'], '#26906d', ['#5c8086', '#456670', '#324d5a', '#233846']);
      b.add(zyl(1.3, 1.6, .5, 12), '#c97a00', 0, .3, -1.9).add(zyl(.2, .32, 5.2, 10), '#ffb91f', 0, 3, -1.9).add(kug(.4, 12, 8), '#ffe27a', 0, 5.8, -1.9);
      const arm = netz(gr, Bau().add(box(6.4, .28, .34), '#ffb91f').add(kug(.24, 10, 8), '#c97a00', -3.1).add(kug(.24, 10, 8), '#c97a00', 3.1), 0, 5.4, -1.9);
      const schale = g => { const k = Bau(); for (const s of [-1, 1]) k.add(zyl(.035, .035, 2.4, 4), '#fff2c4', s * .5, -1.2, 0, 0, 0, s * .4); k.add(zyl(1.25, .8, .4, 16), '#ffd860', 0, -2.4, 0); g(k); return netz(gr, k, 0, 0, -1.9); };
      const sl = schale(k => k.add(zyl(.36, .48, .85, 12), '#33505c', 0, -1.8, 0).add(zyl(.14, .14, .2, 8), '#33505c', 0, -1.3, 0)), sr = schale(k => { for (const [x, z] of [[-.4, .2], [.4, .15], [0, -.35], [.02, .1]]) k.add(ico(.36, 1), '#ff4d5e', x, x === .02 ? -1.5 : -1.95, z); });
      b.add(box(.7, 5, .16), '#ff8a5c', -4.6, 2.55, -.6, 0, .5); for (let i = 0; i < 11; i++) b.add(box(i % 5 ? .22 : .42, .05, .05), '#4a1c0c', -4.6 + .1 * Math.sin(.5) + (i % 5 ? .2 : .1) * Math.cos(.5), .4 + i * .43, -.6 + .1 * Math.cos(.5) - (i % 5 ? .2 : .1) * Math.sin(.5), 0, .5);
      baum(b, 4.8, -.2, 1); baum(b, 2.6, -4.5, 1.1); brocken(b, 7, '#7fa3a6');
      return t => { const a = Math.sin(t * .8) * .16; arm.rotation.z = a; sl.position.set(-3.1 * Math.cos(a), 5.4 - 3.1 * Math.sin(a), -1.9); sr.position.set(3.1 * Math.cos(a), 5.4 + 3.1 * Math.sin(a), -1.9); };
    },
    winkel(b, l, gr) { // Schmetterling an der Spiegelachse
      fels(b, ['#6ccb77', '#7ad685', '#56b264'], '#3f8f55', ['#a77a78', '#875c68', '#674659', '#4c344a']);
      b.add(zyl(.06, .06, 6.6, 6), '#fff', 0, 3.3, -2.4);
      const fl = [-1, 1].map(s => { const g = new THREE.Group(), k = Bau(); const O = [[0, 0], [1.1, 1.9], [2.7, 2.3], [3.1, 1.2], [2, -.1]], U = [[0, 0], [2, -.1], [2.3, -1.3], [1.3, -2.1], [.4, -1.3]], m = p => p.map(([x, y]) => [x * s, y]);
        const setz = (p, f, z, q = 1, dx = 0, dy = 0) => { let v = m(p.map(([x, y]) => [x * q + dx, y * q + dy])); if (s < 0) v = v.reverse(); k.add(flaeche(v, .1), f, 0, 0, z); };
        setz(O, '#ff5d73', 0); setz(U, '#a06be8', 0); setz(O, '#ffd02e', .06, .55, .75, .55); setz(U, '#5fe3d2', .06, .5, .65, -.45); g.add(k.netz()); g.position.set(0, 3.7, -1.7); gr.add(g); return g; });
      netz(gr, Bau().add(ico(.3, 1), '#2a1c4a', 0, 0, 0, 0, 0, 0, .8, 4.2, .8).add(kug(.34, 10, 8), '#2a1c4a', 0, 1.4, 0).add(zyl(.03, .03, 1.1, 4), '#2a1c4a', -.3, 2, 0, 0, 0, .45).add(zyl(.03, .03, 1.1, 4), '#2a1c4a', .3, 2, 0, 0, 0, -.45), 0, 3.6, -1.6);
      // Winkelmesser
      const wm = flaeche([...Array.from({ length: 19 }, (_, i) => [Math.cos(i / 18 * Math.PI) * 1.7, Math.sin(i / 18 * Math.PI) * 1.7]), ...Array.from({ length: 19 }, (_, i) => [Math.cos((18 - i) / 18 * Math.PI) * .95, Math.sin((18 - i) / 18 * Math.PI) * .95])], .16);
      b.add(wm, '#ffb91f', 4.1, .1, -.4, 0, -.35); const ze = netz(gr, Bau().add(box(.09, 1.9, .09), '#d8232f', 0, .95, 0), 4.1 - .1, .12, -.15);
      for (const s of [-1, 1]) { baum(b, s * 2.6, -4.1, 1); for (let i = 0; i < 4; i++) { const x = s * (2 + i * .55), z = 1.2 + (i % 2) * .8; b.add(zyl(.03, .03, .5, 4), '#2f9e5a', x, .25, z).add(ico(.17), ['#fff', '#ff8fb8'][i % 2], x, .55, z); } } baum(b, -4.4, -.6, 1.1);
      return t => { const a = .28 + Math.sin(t * 2.4) * .42; fl[0].rotation.y = a; fl[1].rotation.y = -a; ze.rotation.z = Math.sin(t * .6) * 1.2; };
    },
    quader(b, l, gr) { // Wuerfelnetz faltet sich
      fels(b, ['#d9f1fb', '#eaf9ff', '#c5e6f5'], '#8fc3e0', ['#7f9fc4', '#6482ad', '#4b6591', '#384c74']);
      const A = 1.9, blatt = f => { const g = new THREE.Group(), k = Bau(); k.add(box(A * .97, .09, A * .97), f).add(box(A * .6, .1, A * .6), '#fff', 0, .012, 0); const m = k.netz(); m.position.z = -A / 2; g.add(m); return g; };
      const netzG = new THREE.Group(); netzG.position.set(.3, 1.5, -1.9); gr.add(netzG);
      const bo = Bau().add(box(A * .97, .09, A * .97), '#1f8fd6').add(box(A * .6, .1, A * .6), '#fff', 0, .012, 0).netz(); netzG.add(bo);
      const kl = [0, 1, 2, 3].map(i => { const d = new THREE.Group(); d.rotation.y = i * Math.PI / 2; const s = blatt(['#ff5d73', '#ffb91f', '#22b8a6', '#a06be8'][i]); s.position.z = -A / 2; d.add(s); netzG.add(d); return s; }); const de = blatt('#ff8a1c'); de.position.z = -A; kl[0].add(de); kl.push(de);
      b.add(zyl(.5, .8, 1.1, 8), '#6482ad', .3, .6, -1.9);
      for (const [x, z, w, h, d, f] of [[-4.3, -1.2, 1.3, 3.8, 1.3, '#1f8fd6'], [-3.5, -3.3, 1.5, 2.6, 1.2, '#ff5d73'], [-4.5, .9, 1, 1.5, 1, '#ffb91f'], [4.4, -1.5, 1.4, 3.1, 1.2, '#22b8a6'], [3.6, -3.6, 1.3, 4.4, 1.3, '#a06be8'], [4.6, .5, 1.1, 1.2, 1.1, '#ff8a1c']]) { b.add(box(w, h, d), f, x, h / 2, z); for (let y = .5; y < h - .3; y += .6) for (const s of [-.25, .25]) l.add(box(.22, .26, .03), '#fffbe0', x + s * w, y, z + d / 2 + .01); }
      return t => { const u = glatt(klemm(Math.sin(t * .7) * .9 + .5)); kl.forEach(k => k.rotation.x = u * Math.PI / 2); netzG.rotation.y = t * .35; netzG.position.y = 1.5 + u * .9; };
    },
    dreiecke(b, l, gr) { // Zelte und Drachen
      fels(b, gras, '#4a9e44', erde);
      const zelt = (x, z, s, f, h) => { b.add(flaeche([[-1.5 * s, 0], [1.5 * s, 0], [0, 2.2 * s]], 2.4 * s), f, x, .02, z - 1.2 * s, 0, h).add(flaeche([[-.55 * s, 0], [.55 * s, 0], [0, 1.45 * s]], .05), '#3a1a2a', x + Math.sin(h) * 1.21 * s, .03, z + 1.21 * s * Math.cos(h) - (1.2 * s - 1.2 * s), 0, h); };
      zelt(-3.2, -1.4, 1.05, '#ff5d73', 0); zelt(3.5, -1.8, .95, '#1f8fd6', 0); zelt(.2, -3.6, 1.25, '#ffb91f', 0);
      const dr = [['#ff4d5e', '#ffd02e', 1.25], ['#22b8a6', '#fff', .85], ['#a06be8', '#ffb3d0', .7]].map(([f, g, s], i) => { const k = Bau(); k.add(flaeche([[-1, 0], [0, -1.7], [0, 1]], .08), f, 0, 0, 0, 0, 0, 0, s).add(flaeche([[1, 0], [0, 1], [0, -1.7]], .08), g, 0, 0, 0, 0, 0, 0, s); for (let j = 1; j < 5; j++) k.add(ico(.13), j % 2 ? f : g, Math.sin(j) * .2, (-1.7 - j * .42) * s, 0); return [netz(gr, k), i]; });
      baum(b, -5, .5, .9); baum(b, 5, .4, 1); baum(b, -2.6, -4.4, 1.1); baum(b, 3.4, -4.3, 1); brocken(b, 5, '#b9b2a6');
      return t => dr.forEach(([m, i]) => { m.position.set([-.4, -3.6, 3.5][i] + Math.sin(t * .8 + i * 2) * .5, [6.6, 5.6, 5.9][i] + Math.sin(t * 1.1 + i) * .35, -2.4); m.rotation.z = Math.sin(t * 1.2 + i) * .22; });
    },
    prismen(b, l, gr) { // Kristalle
      fels(b, ['#3f4f9c', '#4a5cae', '#37458a'], '#2c3873', ['#3d4688', '#303770', '#242a58', '#1a1e44']);
      [[0, -2.2, 1.15, 5, 0, '#5fd8ff', 6], [-1.9, -2.5, .8, 3.5, .16, '#a78bff', 6], [1.9, -2.6, .85, 3.9, -.14, '#ff8fd0', 6], [-3.4, -1, .7, 2.3, .2, '#5fe3b2', 5], [3.6, -.9, .75, 2.6, -.18, '#ffd46a', 3], [-4.5, .8, .5, 1.3, .1, '#5fd8ff', 3], [4.7, .9, .45, 1.2, -.1, '#a78bff', 5], [-1, -4.4, .7, 2.9, .05, '#ff8fd0', 3]].forEach(([x, z, r, h, k, f, n]) => { b.add(zyl(r, r, h, n), f, x, h / 2 - .1, z, 0, .4, k); l.add(zyl(r * .72, r * .72, .04, n), '#ffffff', x - Math.sin(k) * h / 2, h / 2 - .08 + Math.cos(k) * h / 2, z, 0, .4, k); });
      brocken(b, 12, '#5a68bb'); const st = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.12), new THREE.MeshBasicMaterial({ color: ['#bff2ff', '#ffd0ec', '#fff0b8'][i % 3] })); gr.add(m); return [m, zw(0, TAU), zw(1.5, 4.6), zw(0, 1)]; });
      return t => st.forEach(([m, w, r, o]) => { const u = (t * .09 + o) % 1; m.position.set(Math.cos(w + t * .1) * r, .4 + u * 6.5, -1.8 + Math.sin(w + t * .1) * r * .6); m.scale.setScalar(Math.sin(u * Math.PI)); m.rotation.y = t * 2; });
    },
    zuordnungen(b, l, gr) { // Achterbahn als Graph im Koordinatensystem
      fels(b, ['#d9764a', '#e58857', '#c9683f'], '#a34a30', ['#8f4238', '#6f3033', '#50222c', '#381825']);
      b.add(box(.2, 6.2, .2), '#fff', -4.1, 3.1, -2).add(box(8.6, .2, .2), '#fff', 0, .3, -2).add(keg(.3, .65, 6), '#fff', -4.1, 6.4, -2).add(keg(.3, .65, 6), '#fff', 4.5, .3, -2, 0, 0, -Math.PI / 2);
      for (let i = 1; i < 8; i++) b.add(box(.1, .5, .1), '#fff', -4.1 + i, .3, -2); for (let i = 1; i < 6; i++) b.add(box(.5, .1, .1), '#fff', -4.1, .3 + i, -2);
      const ku = new THREE.CatmullRomCurve3([[-4.1, .3], [-2.6, 1.6], [-1.1, 2.9], [.4, 4.2], [1.6, 5.2], [2.4, 4.2], [3.1, 2.2], [3.9, 1]].map(([x, y]) => new THREE.Vector3(x, y, -2)));
      for (const z of [-.24, .24]) b.add(new THREE.TubeGeometry(ku, 70, .07, 5), '#ffd02e', 0, 0, z); for (let i = 0; i <= 26; i++) { const p = ku.getPointAt(i / 26); b.add(box(.1, .08, .62), '#5a2030', p.x, p.y - .05, p.z); if (i % 4 === 2) b.add(zyl(.06, .08, p.y, 5), '#7a3038', p.x, p.y / 2, p.z); }
      const wg = netz(gr, Bau().add(box(.95, .42, .62), '#1f8fd6', 0, .34, 0).add(box(.12, .5, .62), '#5fd8ff', -.42, .5, 0).add(kug(.2, 8, 6), '#f2b98d', .1, .72, 0).add(kug(.21, 8, 5), '#ff4d5e', .1, .8, 0, 0, 0, 0, 1, .7, 1)); brocken(b, 10, '#7a3a38');
      return t => { const u = (t * .11) % 1, v = u < .82 ? u / .82 * .66 : .66 + (u - .82) / .18 * .34, p = ku.getPointAt(Math.min(1, v)), q = ku.getTangentAt(Math.min(1, v)); wg.position.copy(p); wg.rotation.z = Math.atan2(q.y, q.x); };
    },
    zufall(b, l, gr) { // Wuerfel und Saeulen
      fels(b, ['#c77fd8', '#d48fe3', '#b96fcc'], '#8f4aa6', ['#8a5a9c', '#6b437f', '#4e3063', '#38224a']);
      const auge = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
      const wuerfel = (s, f, p) => { const k = Bau().add(box(s, s, s), f), h = s / 2 + .01, a = s * .27; [[1, (u, v) => [u, v, h], [Math.PI / 2, 0, 0]], [6, (u, v) => [u, v, -h], [Math.PI / 2, 0, 0]], [2, (u, v) => [h, u, v], [0, 0, Math.PI / 2]], [5, (u, v) => [-h, u, v], [0, 0, Math.PI / 2]], [3, (u, v) => [u, h, v], [0, 0, 0]], [4, (u, v) => [u, -h, v], [0, 0, 0]]].forEach(([n, o, r]) => auge[n].forEach(([u, v]) => k.add(zyl(s * .095, s * .095, .05, 10), p, ...o(u * a, v * a), ...r))); return netz(gr, k); };
      const w1 = wuerfel(2.3, '#fff', '#d8232f'), w2 = wuerfel(1.5, '#ff4d5e', '#fff'), sa = [2, 3.4, 4.6, 3, 1.8].map((h, i) => { const m = netz(gr, Bau().add(box(.85, 1, .85), ['#1f8fd6', '#22b8a6', '#ffb91f', '#ff8a1c', '#ff5d73'][i], 0, .5, 0), -2.1 + i * 1.05, .05, -3.6); return [m, h, i]; });
      b.add(box(6, .16, 1.4), '#2a1238', 0, .1, -3.6); brocken(b, 8, '#7a4f90');
      return t => { const hop = (m, x, z, s, o, y0) => { const u = ((t * .45 + o) % 1), n = Math.floor(t * .45 + o), y = Math.abs(Math.sin(u * Math.PI)) * (u < .75 ? 1 : 1); m.position.set(x, y0 + y * s, z); m.rotation.set((n + glatt(u)) * Math.PI / 2, .35, 0); }; hop(w1, -3, -.5, 2.2, 0, 1.25); hop(w2, .1, .6, 1.8, .5, .85); sa.forEach(([m, h, i]) => m.scale.y = h + Math.sin(t * 1.3 + i * 1.7) * .7); };
    },
  });
  const mix = (a, b, u) => a + (b - a) * u;
  const klemm = v => Math.max(0, Math.min(1, v));
  Object.assign(bauen, SZENEN({ FE, THREE, Bau, box, zyl, keg, ico, kug, fels, baum, brocken, netz, flaeche, zw, TAU })); // szenen.js
  Object.assign(bauen, Object.fromEntries(Object.entries(MOTIVE({ THREE, Bau, box, zyl, keg, ico, kug, fels, netz, flaeche, zw, TAU })).filter(([k]) => !bauen[k]))); // motive.js, neue Motive
  const mittig = ['vulkane', 'sonnensystem', 'englisch', 'strom', 'aegypten']; // hier steht der Automat oder die Baustelle vorn in der Mitte, sonst seitlich

  const ECKIG = ['prismen'], TIERE = ['lurche', 'dna', 'formen', 'molekuel', 'atom', 'virus', 'perlen', 'noten', 'baelle', 'netzwerk', 'sonnensystem', 'globus', 'zellen', 'kristall', 'gesichter'];
  const motiv = (name, b, l, g) => { FE.rund = !ECKIG.includes(name); FE.laub = !TIERE.includes(name); const t = bauen[name] ? bauen[name](b, l, g) : (fels(b, gras, '#4a9e44', erde), () => {}); FE.rund = FE.laub = true; return t; };
  const ringe = {}; let ring, inseln = [];
  // Baut eine Inselwelt beim ersten Betreten. e: { bau, farben }
  const RADIUS = { himmel: 23, meer: 25, tiefsee: 21, weltall: 31 };
  function baueRing(eintraege, r) {
    const gruppe = new THREE.Group(), n = eintraege.length, mass = 1;
    const teile = eintraege.map((e, i) => {
      const g = new THREE.Group(), w = i / n * TAU, b = Bau(), l = Bau();
      g.position.set(Math.sin(w) * r, 0, Math.cos(w) * r); g.rotation.y = w; g.scale.setScalar(mass); g.userData.i = i;
      const mt = motiv(e.bau, b, l, g), sch = art === 'himmel' && UM.luft.schiff(l, g, i), tick = sch ? t => { mt(t); sch.tick(t); } : mt; if (sch) g.add(sch.b.netz());
      UM.licht[art]?.(l); g.add(b.netz(), l.netz(true)); FE.verfeinere(g); gruppe.add(g);
      return { g, tick };
    });
    const kr = Bau(); if (art === 'himmel') for (let i = 0; i < 9; i++) { const w = (Math.floor(i * n / 9) + .5) / n * TAU + zw(-.12, .12), q = zw(r + 6, r + 19); UM.luft.ballon(kr, Math.sin(w) * q, zw(1, 9), Math.cos(w) * q, zw(.6, 1.2), i); }
    const kiesel = kr.netz(); kiesel.castShadow = false; gruppe.add(kiesel);
    return { gruppe, teile, r };
  }
  function wechsleRing(name, eintraege, i, sofort) {
    if (ring) ring.visible = false;
    const neu = ringe[name] ??= baueRing(eintraege, RADIUS[art]);
    if (!neu.gruppe.parent) szene.add(neu.gruppe);
    karte = null; ring = neu.gruppe; ring.visible = true; if (gast?.art !== art) baueGast(); gast.g.visible = true; tanze(5, true); inseln = neu.teile; liste = eintraege; N = liste.length; R = neu.r;
    sonne.position.set(-13, 24, R + 17); sonne.target.position.set(0, 0, R);
    zielW = winkel = -i / N * TAU; fahrt = 0; zeige(i, sofort); if (!ruhig) zoom = sofort ? 0 : .5;
  }

  // ---- Karte: eine grosse Insel pro Fach, Themen als Orte, dazwischen Wege ----
  // e: { bau, farben, spiel, ort: [x, z], nach: [Nummern der Vorgaenger] }
  const MASS = .58, BODEN = { gras: [gras, '#4a9e44', erde], sand: [['#efc873', '#f7d488', '#e6bd63'], '#d49b42', ['#c57f45', '#a5633b', '#824a36', '#613532']], schnee: [['#dff1f7', '#eefaff', '#cfe6ef'], '#a4cfe4', ['#7f9fc4', '#6482ad', '#4b6591', '#384c74']], moos: [['#58b574', '#66c281', '#4da868'], '#3a8a58', ['#6f7f86', '#56666f', '#3f4d58', '#2c3843']] };
  function baueKarte(e, grund) {
    const gruppe = new THREE.Group(), n = e.length, orte = e.map(q => new THREE.Vector2(...q.ort)), knoten = orte.map(o => new THREE.Vector2(o.x, o.y + 4.75)), b = Bau(), [oben, rand, stein] = BODEN[grund] || BODEN.gras;
    // Wege: gerade Linie, dann weich um alle Orte herumgeschoben
    const wege = []; e.forEach((q, i) => q.nach.forEach(v => {
      const A = knoten[v], C = knoten[i], M = 26, p = Array.from({ length: M + 1 }, (_, k) => A.clone().lerp(C, k / M));
      for (let it = 0; it < 90; it++) for (let k = 1; k < M; k++) { p[k].lerp(p[k - 1].clone().add(p[k + 1]).multiplyScalar(.5), .5); for (const o of orte) { const d = p[k].clone().sub(o), l = d.length(); if (l < 4.55) p[k].add(d.multiplyScalar((4.55 - l) / (l || 1) * .7)); } }
      wege.push({ von: v, nach: i, p });
    }));
    // Umriss umschliesst alle Orte und Wege
    const alle = [...orte, ...wege.flatMap(q => q.p)], S = art === 'himmel' ? 120 : 60, um = art === 'himmel' ? UM.luft.umriss([...orte, ...knoten, ...wege.flatMap(q => q.p)], S) : Array.from({ length: S }, (_, i) => { const w = i / S * TAU; return Math.max(...alle.map(o => o.x * Math.cos(w) + o.y * Math.sin(w))) + 6 + (art === 'himmel' ? 0 : 1) + (art === 'weltall' ? 0 * zw(0, 1) : Math.sin(w * 5) * .7 + zw(-.5, .5)); }); if (art === 'weltall') for (let k = 0; k < 5; k++) { const a = um.slice(); um.forEach((_, i) => um[i] = Math.max(a[i], (a[(i + S - 1) % S] + a[i] * 2 + a[(i + 1) % S]) / 4)); }
    const KA = UM.karte[art], KF = KA?.f(oben), P = KA?.p || [[0, 0], [.35, .1], [.7, .05], [1, -.1], [1.02, -1], [.95, -2.6], [.8, -5], [.6, -8], [.36, -11.5], [.12, -15], [0, -16]], v = P.map(([r, y], k) => um.map((u, i) => { const w = i / S * TAU, j = k > 4 && !KA ? 1 + zw(-.05, .05) : 1; return [Math.cos(w) * u * r * j, y + (k > 4 && !KA ? zw(-.7, .7) : k && k < 3 && art !== 'weltall' && art !== 'himmel' ? zw(-.05, .05) : 0), Math.sin(w) * u * r * j]; }));
    FE.glatt = art === 'weltall' || art === 'himmel'; P.slice(1).forEach((_, k) => { const a = []; for (let i = 0; i < S; i++) { const t = (i + 1) % S; a.push(...v[k][i], ...v[k][t], ...v[k + 1][i], ...v[k][t], ...v[k + 1][t], ...v[k + 1][i]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); b.add(g, () => KF ? KF[k][Math.floor(zufall() * KF[k].length)] : k < 3 ? oben[Math.floor(zufall() * oben.length)] : k < 5 ? rand : stein[Math.min(3, Math.floor((k - 5) / 1.4 + zufall() * .8))]); });
    // Wegbelag
    FE.glatt = false;
    wege.forEach(({ p }) => { const a = []; for (let k = 0; k < p.length - 1; k++) { const q = [p[Math.max(0, k - 1)], p[k], p[k + 1], p[Math.min(p.length - 1, k + 2)]], s = (x, y, z) => { const d = z.clone().sub(x).normalize().multiplyScalar(.85); return [[y.x - d.y, .15, y.y + d.x], [y.x + d.y, .15, y.y - d.x]]; }, [l, m] = s(q[0], q[1], q[2]), [o, r] = s(q[1], q[2], q[3]); a.push(...l, ...o, ...m, ...o, ...r, ...m); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); b.add(g, () => (KA?.weg || ['#f3ddb0', '#ecd3a2'])[zufall() > .5 ? 1 : 0]); });
    // Punkte auf den Wegen und Platten vor den Orten, faerben sich je nach Stand
    const punktG = art === 'weltall' ? zyl(.2, .22, .06, 24) : zyl(.3, .34, .12, FE.stufe ? 20 : 8), punkte = wege.map(q => { const m = new THREE.MeshBasicMaterial({ color: '#fff' }), l = [4, 7, 10, 13, 16, 19, 22].map(k => { const t = new THREE.Mesh(punktG, m); t.position.set(q.p[k].x, .24, q.p[k].y); gruppe.add(t); return t; }); return { ...q, m, l }; });
    knoten.forEach(k => b.add(zyl(1.5, 1.65, .26, 16), '#fffaf0', k.x, .14, k.y));
    const platten = knoten.map((k, i) => { const m = new THREE.Mesh(zyl(1.15, 1.2, .2, FE.stufe ? 48 : 16), new THREE.MeshStandardMaterial({ flatShading: !FE.stufe, roughness: .5 })); m.position.set(k.x, .32, k.y); m.receiveShadow = true; m.userData.i = i; gruppe.add(m); return m; });
    const riegel = knoten.map(k => { const q = Bau().add(box(1.5, 1.2, .55), '#ffb91f', 0, .6, 0).add(new THREE.TorusGeometry(.48, .13, 6, 14, Math.PI), '#c9d0d8', 0, 1.2, 0).add(zyl(.17, .17, .08, 10), '#5a3a00', 0, .7, .28, Math.PI / 2).add(box(.12, .35, .08), '#5a3a00', 0, .48, .28).netz(); q.position.set(k.x, .45, k.y); gruppe.add(q); return q; });
    // Baeume und Steine, wo Platz ist
    const frei = (x, z, r) => orte.every(o => Math.hypot(o.x - x, o.y - z) > 4 + r) && knoten.every(o => Math.hypot(o.x - x, o.y - z) > 2.3 + r) && wege.every(q => q.p.every(o => Math.hypot(o.x - x, o.y - z) > 1.2 + r));
    const innen = (x, z) => { const w = (Math.atan2(z, x) + TAU) % TAU; return Math.hypot(x, z) < um[Math.floor(w / TAU * S) % S] - 1.6; }; const max = Math.max(...um), da = [];
    for (let i = 0, k = 0; i < 1600 && k < 85; i++) { const x = zw(-max, max), z = zw(-max, max); if (!innen(x, z) || !frei(x, z, FE.stufe > 2 ? .75 : .5)) continue; if (FE.stufe > 2) { if (da.some(o => Math.hypot(o[0] - x, o[1] - z) < 2.5)) continue; da.push([x, z]); } k++; const u = zufall(); if (UM.deko[art]) UM.deko[art](b, x, z, u); else if (art === 'meer' && u < .3) palme(b, x, z, zw(.8, 1.15)); else if (u < .55) grund === 'sand' ? palme(b, x, z, zw(.55, .95)) : baum(b, x, z, zw(.7, 1.35), grund === 'schnee' ? ['#2a6f5a', '#3a8a70', '#e8f6fb'] : undefined); else if (u < .8) b.add(ico(zw(.25, .7)), stein[0], x, .15, z, i, i); else for (let j = 0; j < 4; j++) b.add(ico(.17), ['#fff', '#ffd02e', '#ff8fb8'][j % 3], x + zw(-.5, .5), .22, z + zw(-.5, .5)); }
    alsOrt = true;
    const teile = e.map((q, i) => { const g = new THREE.Group(), o = orte[i], bb = Bau(), l = Bau(); g.position.set(o.x, .38, o.y); g.scale.setScalar(MASS); g.userData.i = i; const tick = motiv(q.bau, bb, l, g), tx = mittig.includes(q.bau) ? 0 : 2.5; UM.basis[art]?.(bb, l, g); let k; if (q.spiel) { automat(bb, l, tx, 3.1); k = dreiSterne(); k.scale.setScalar(1.35); k.position.set(tx, 4.9, 2.85); } else k = baustelle(bb, tx, 3.1); g.add(bb.netz(), l.netz(true), k); FE.verfeinere(g); gruppe.add(g); return { g, tick, k, kopf: scheitel(g, k) }; });
    alsOrt = false; if (art === 'himmel') UM.luft.karte(b, gruppe, um, e.length + e[0].bau.length); if (FE.stufe && art === 'meer' && FE.gruen(oben[0])) FE.gras(b, (FE.stufe > 1 ? 4200 : 1300) * (FE.klein ? .5 : 1), () => { const x = zw(-max, max), z = zw(-max, max); return innen(x, z) && frei(x, z, -.25) ? [x, .06, z] : null; }, oben); if (art === 'weltall') UM.randlicht(gruppe, wege); const boden = b.netz(false, art === 'weltall' ? { platten: 1, metall: .45 } : art === 'himmel' ? { planken: 2 } : undefined); gruppe.add(boden); const fig = gefolge(figur(avatar)); fig.g.scale.setScalar(.95); gruppe.add(fig.g);
    return { gruppe, teile, orte, knoten, punkte, platten, riegel, fig, art, helm: art === 'tiefsee' || art === 'weltall', max, bei: -1, weg: [], stand: e.map(() => 'offen') };
  }
  let karte = null; const blick = new THREE.Vector2(), blickZiel = new THREE.Vector2();
  let avatar = {}, tanzBis = 0, tanzVon = 0;
  // In der Inseluebersicht steht die Figur vorn auf der gewaehlten Insel und huepft beim Drehen mit
  let gast = null; const GAST = () => H < 480 && B > H ? [5.2, 1.4] : [2.9, 4.5]; // x, z; im Querformat neben den Knoepfen
  // Pets laufen neben der Figur her: im Stehen links und rechts, beim Laufen hinterher. Sie haengen an der Figur, damit sie jede Bewegung mitmachen.
  let team = []; const STEHT = [[1.35, -.1], [-1.35, -.1], [1.9, -1.15]], LAEUFT = [[.5, -1.5], [-.6, -2.2], [.4, -3]];
  function gefolge(f) { f.pets?.forEach(p => { f.g.remove(p.g); p.g.traverse(o => o.geometry?.dispose()); }); const g = f.hoch ? f.hoch / 2.75 : 1; f.pets = team.map((p, i) => { const n = PET.baue(p); n.masse = .86 * g; n.g.scale.setScalar(n.masse); n.weite = g; n.lauf = 0; n.g.position.set(STEHT[i][0] * g, 0, STEHT[i][1] * g); f.g.add(n.g); return n; }); return f; }
  function folge(f, dt, lauf, freude, weg = 0) { f.pets?.forEach((p, i) => { p.lauf += ((lauf ? 1 : 0) - p.lauf) * Math.min(1, dt * 6); const a = STEHT[i], b = LAEUFT[i], u = p.lauf, unterwegs = lauf || u > .12 && u < .88; p.g.position.set((a[0] + (b[0] - a[0]) * u) * p.weite, 0, (a[1] + (b[1] - a[1]) * u) * p.weite); p.g.rotation.y = lauf ? 0 : (i % 2 ? .3 : -.3) * (1 - u); p.g.scale.setScalar(Math.max(.001, p.masse * (1 - weg))); p.tick(zeit + i * 1.3, unterwegs && !ruhig, freude && !ruhig ? 'cheer' : ''); }); }
  function setzePets(l) { team = l; if (gast) gefolge(gast); for (const k of Object.values(ringe)) if (k.fig) { FE.setze(k.art); gefolge(k.fig); } FE.setze(art); }
  function baueGast() { if (gast) { szene.remove(gast.g); gast.g.traverse(o => o.geometry?.dispose()); } gast = gefolge(figur(avatar)); gast.art = art; gast.g.visible = !karte && !!ring; szene.add(gast.g); }
  let fahrt = 0, kurs = 1; // fahrt: 0 = Figur steht auf der Insel, 1 = sitzt im Fahrzeug
  const PARK = () => B / H < .95 ? [-4.6, 5.2] : H < 480 ? [-7.5, 3] : [-8.2, 4.2];
  function bildGast(dt) {
    const wg = UM.wagen(art), d = zielW - winkel, fern = Math.abs(d) / TAU * N, los = fern > .03 && !ruhig; if (los) kurs = d < 0 ? 1 : -1; fahrt = Math.max(0, Math.min(1, fahrt + (los ? dt / .38 : -dt / .5))); if (los && zeit < tanzBis) tanzBis = 0;
    const e = glatt(fahrt), hoch = B / H < .95, s = hoch ? 1.45 : 1.2, y = inseln[akt].g.position.y * (1 - e), [px, pz] = PARK(), hy = UM.fahrtHoehe[art], schwebt = Math.sin(zeit * 1.7) * (art === 'meer' ? .1 : .22), p = art === 'himmel' ? (hoch ? { x: -5.2, y: -7.6, z: 9.5 } : H < 480 ? { x: -13, y: -1, z: 5 } : { x: -12.4, y: -1.6, z: 7.5 }) : { x: px, y: hy, z: pz };
    const vx = p.x * (1 - e), vy = p.y + (hy - p.y) * e + schwebt + (art === 'meer' ? 0 : Math.sin(e * Math.PI) * .5), vz = R + p.z + (8.4 - p.z) * e, vs = s * (hoch ? .72 : .62 + .2 * e);
    wg.g.position.set(vx, vy, vz); wg.g.scale.setScalar(vs); const ziel = kurs > 0 ? 0 : Math.PI, ruhe = -.45; wg.g.rotation.set(Math.sin(zeit * 1.3) * .05, ruhe + (ziel - ruhe) * e, (art === 'meer' ? Math.sin(zeit * 2) * .04 : .05 * e)); wg.tick(zeit, e);
    const [gx, gz] = GAST(), [sx, sy, sz] = wg.sitz, c = Math.cos(wg.g.rotation.y), q = Math.sin(wg.g.rotation.y), zx = vx + (sx * c + sz * q) * vs, zy = vy + sy * vs, zz = vz + (-sx * q + sz * c) * vs;
    gast.g.position.set(gx + (zx - gx) * e, y + .05 + (zy - y - .05) * e + Math.sin(e * Math.PI) * 2.2, R + gz + (zz - R - gz) * e); gast.g.scale.setScalar(s + (vs * .86 - s) * e); gast.g.rotation.y = -.25 + (kurs * .95 + .25) * e; const t = zeit < tanzBis; gast.tick(t ? zeit - tanzVon : zeit, e > .02 && e < .98 && !ruhig, t && (gruss ? 'winken' : avatar.tanz)); folge(gast, dt, false, t, Math.min(1, e * 2.5));
  }
  let gruss = false; // beim Ankommen winkt sie, beim Antippen kommt der gewaehlte Tanz
  function setzeAvatar(a) { avatar = a; baueGast(); for (const k of Object.values(ringe)) if (k.fig) { FE.setze(k.art); const n = gefolge(FIG.baue(a)); if (k.helm) UM.helm(n.kopf); const v = k.fig.g; n.g.scale.setScalar(.95); n.g.position.copy(v.position); n.g.rotation.copy(v.rotation); k.gruppe.remove(v); v.traverse(o => o.geometry?.dispose()); k.gruppe.add(n.g); k.fig = n; } FE.setze(art); }
  const tanze = (s = 4, g = false) => { gruss = g; tanzVon = zeit; tanzBis = zeit + s; };
  function wechsleKarte(name, eintraege, grund, stand, sterne, i, sofort) {
    if (ring) ring.visible = false; if (gast) gast.g.visible = false; UM.wagen(null);
    karte = ringe[name] ??= baueKarte(eintraege, grund); if (!karte.gruppe.parent) szene.add(karte.gruppe);
    ring = karte.gruppe; ring.visible = true; ring.rotation.y = 0; inseln = karte.teile; liste = eintraege; N = liste.length; karte.bei = -1; setzeStand(stand, sterne);
    zeige(i, true); blick.copy(blickZiel); if (!ruhig) zoom = sofort ? 0 : .25;
  }
  // stand je Ort: 'offen', 'zu' (gesperrt) oder 'fertig'
  function setzeStand(st, sterne) {
    if (!karte) return; karte.stand = st;
    karte.platten.forEach((p, i) => { p.material.color.set(st[i] === 'fertig' ? '#3ecf6a' : st[i] === 'zu' ? '#8a93a3' : liste[i].spiel ? '#ffc21f' : art === 'weltall' ? '#4d6296' : '#d9b27a'); karte.riegel[i].visible = st[i] === 'zu'; if (liste[i].spiel) karte.teile[i].k.children.forEach((s, j) => s.material = j < sterne[i] ? GOLD : GRAU); });
    karte.punkte.forEach(q => q.m.color.set(st[q.nach] === 'zu' ? '#8d8574' : art === 'weltall' ? '#6fe6ff' : '#ff7a2e'));
  }
  // kuerzeste Route ueber offene Wege, fuer die Spielfigur
  function route(a, z) {
    const vor = { [a]: null }, q = [a]; while (q.length) { const x = q.shift(); if (x === z) break; for (const k of karte.punkte) for (const [f, t, r] of [[k.von, k.nach, 0], [k.nach, k.von, 1]]) if (f === x && !(t in vor) && karte.stand[t] !== 'zu') { vor[t] = [x, r ? [...k.p].reverse() : k.p]; q.push(t); } }
    if (!(z in vor)) return null; const w = []; for (let x = z; vor[x]; x = vor[x][0]) w.unshift(...vor[x][1]); return w;
  }
  // Nachbar in Pfeilrichtung, sonst -1
  function richtung(dx, dz) { let best = -1, wert = 1e9; karte?.knoten.forEach((k, i) => { if (i === akt) return; const x = k.x - karte.knoten[akt].x, z = k.y - karte.knoten[akt].y, l = Math.hypot(x, z), c = (x * dx + z * dz) / l; if (c > .5 && l / c < wert) { wert = l / c; best = i; } }); return best; }

  // Wolkenmeer
  const wolkeMat = new THREE.MeshStandardMaterial({ color: '#fff', flatShading: true, roughness: 1, emissive: '#ffffff', emissiveIntensity: .28 });
  const WN = 520, wolken = new THREE.InstancedMesh(ico(1, 1), wolkeMat, WN), M = new THREE.Matrix4(), dreh = new THREE.Quaternion();
  for (let i = 0; i < WN; i++) {
    const r = 4 + Math.sqrt(zufall()) * 92, w = zw(0, TAU), s = zw(1.8, 4.6) * (1 + r / 85);
    M.compose(new THREE.Vector3(Math.cos(w) * r, -11.5 + zw(-1.2, .8) - s * .12, Math.sin(w) * r), dreh.setFromEuler(new THREE.Euler(0, zw(0, 6), 0)), new THREE.Vector3(s * 1.35, s * .62, s)); wolken.setMatrixAt(i, M);
  }
  szene.add(wolken); const feineWolken = () => { if (wolken.userData.fein) return; wolken.userData.fein = 1; wolken.geometry = FE.beule(1, FE.klein ? 2 : 3, .2, 1.9); wolkeMat.flatShading = false; wolkeMat.needsUpdate = true; };
  // Sterne
  const sp = []; for (let i = 0; i < 700; i++) { const w = zw(0, TAU), y = zw(.02, 1), r = 160, q = Math.sqrt(1 - y * y); sp.push(Math.cos(w) * q * r, y * r, Math.sin(w) * q * r); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const sterne = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#fff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false })); szene.add(sterne);

  const farbe = { nebel: new THREE.Color(), wolke: new THREE.Color(), licht: new THREE.Color() }, ziel = { nebel: new THREE.Color(), wolke: new THREE.Color(), licht: new THREE.Color(), stern: 0 };
  let akt = 0, winkel = 0, zielW = 0, zoom = ruhig ? 1 : 0, weite = 1.2, zielWeite = 1.2, schatten = 0, pausiert = false, B = 1, H = 1, zug = null, auf = {}, letzte = 0, zeit = ruhig ? 1.7 : 0;

  function zeige(i, sofort) {
    akt = i;
    if (karte) {
      const K = karte; blickZiel.copy(K.orte[i]);
      if (K.stand[i] !== 'zu') { const w = K.bei >= 0 && !ruhig ? route(K.bei, i) : null; if (w) K.weg = [new THREE.Vector2(K.fig.g.position.x, K.fig.g.position.z), ...w]; else { K.weg = []; K.fig.g.position.set(K.knoten[i].x, .16, K.knoten[i].y); K.fig.g.rotation.y = 0; } K.bei = i; }
      else if (K.bei < 0) { const s = K.stand.findIndex(x => x !== 'zu'); K.bei = s; K.fig.g.position.set(K.knoten[s].x, .16, K.knoten[s].y); }
    } else { const ziel0 = -i / N * TAU; let d = (ziel0 - zielW) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; zielW += d; }
    const t = liste[i].farben, s = document.documentElement.style;
    ['--h1', '--h2', '--h3'].forEach((k, j) => s.setProperty(k, t.himmel[j])); s.setProperty('--tief', t.tief);
    ziel.nebel.set(t.nebel); ziel.wolke.set(t.wolke); ziel.licht.set(t.licht); ziel.stern = t.sterne ? 1 : 0;
    if (sofort || ruhig) { if (!karte) winkel = zielW; for (const k in farbe) farbe[k].copy(ziel[k]); sterne.material.opacity = ziel.stern; }
  }
  // Andere Umgebung: Licht, Nebel und alles rundherum. Danach ring() oder karte() aufrufen
  function umgebung(neu) {
    art = neu; FE.setze(art); const [s, o, u, h] = UM.LICHT[art]; sonne.intensity = s; himmel.color.set(o); himmel.groundColor.set(u); himmel.intensity = h; wolken.visible = art === 'himmel'; if (wolken.visible) feineWolken(); szene.environment = art === 'weltall' ? UM.spiegelung() : null; UM.zeige(art); UM.wagen(null);
  }
  /* ---------- Flug mit dem Tornado in eine andere Welt: aufsaugen, durch den Trichter, absetzen ---------- */
  let flug = null; const T1 = 1.9, T2 = 1.7, T3 = 2, vk = new THREE.Vector3(), vz = new THREE.Vector3(), vt = new THREE.Vector3();
  const STURM = { tiefsee: '#a8f4f0', meer: '#ffffff', himmel: '#ffffff', weltall: '#b9a4ff' };
  function fliege(neu, hoch, fertig) {
    if (flug) return; const g = karte ? karte.fig.g : gast.g; if (karte) karte.weg = []; flug = { t: 0, neu, fertig, d: hoch ? 1 : -1, g, p: g.position.clone(), da: false, von: new THREE.Color(STURM[art]) }; UM.sturmfarbe.color.copy(flug.von); tanzBis = 0; canvas.style.pointerEvents = 'none';
  }
  function bildFlug(dt) {
    const F = flug; F.t += dt; const t = F.t; kamera.getWorldDirection(vz).multiplyScalar(30).add(vk.copy(kamera.position)); // vk, vz: normale Kamera und ihr Blickpunkt
    const mische = (pos, blickt, u) => { kamera.position.lerpVectors(vk, pos, u); kamera.lookAt(vt.lerpVectors(vz, blickt, u)); };
    if (t < T1) {
      const u = t / T1, k = glatt(Math.min(1, u * 2)), a = Math.max(0, (u - .3) / .7), P = F.p; UM.wirbel(zeit, P.x, P.y - .5, P.z, k, 0);
      F.g.position.set(P.x + Math.cos(t * 11) * a * 1.5, P.y + a * a * 13, P.z + Math.sin(t * 11) * a * 1.5); F.g.rotation.y = t * 13 * a; const e = glatt(Math.max(0, (u - .2) / .8)); mische(new THREE.Vector3(P.x + .01, P.y + 4 + e * 1.5, P.z + 22 * (1 - e)), new THREE.Vector3(P.x, P.y + 5 + e * 40, P.z), e);
    } else if (t < T1 + T2) {
      if (!F.da) { F.da = true; F.neu(); F.nach = new THREE.Color(STURM[art]); F.g = gast.g; zoom = 1; fahrt = 0; F.t = T1; return bildFlug(0); }
      const u = (t - T1) / T2; ring.visible = false; UM.zeige(null); UM.wagen(null); wolken.visible = false; himmel.color.set('#ffffff'); himmel.groundColor.set('#cfdcf5'); himmel.intensity = 2; UM.sturmfarbe.color.lerpColors(F.von, F.nach, u); UM.wirbel(t, 0, 0, 0, 1, 1);
      kamera.up.set(Math.sin(t * 1.3), 0, Math.cos(t * 1.3)); kamera.position.set(0, 4, 0); kamera.lookAt(0, 60, 0); szene.fog.near = 22; szene.fog.far = 78; F.g.position.set(Math.cos(t * 2.4) * 1.6, 19 + Math.sin(t * 3) * 1.5, Math.sin(t * 2.4) * 1.6); F.g.rotation.set(-1.2 + Math.sin(t * 4) * .5, t * 5, t * 3); sturmblick(F.d, u);
    } else if (t < T1 + T2 + T3) {
      if (!F.unten) { F.unten = true; kamera.up.set(0, 1, 0); F.g.rotation.set(0, 0, 0); umgebung(art); ring.visible = true; F.t = T1 + T2; bildGast(0); F.p = F.g.position.clone(); sturmblick(0, 0); return bildFlug(0); }
      const u = (t - T1 - T2) / T3, a = 1 - glatt(Math.min(1, u / .62)), P = F.p, e = 1 - glatt(u); UM.wirbel(zeit, P.x, P.y - .5 + (1 - glatt(Math.min(1, (1 - u) * 2.2))) * 18, P.z, glatt(Math.min(1, (1 - u) * 2.2)), 0);
      F.g.position.set(P.x + Math.cos(t * 11) * a * 1.5, P.y + a * 15, P.z + Math.sin(t * 11) * a * 1.5); F.g.rotation.y = a * 26 - .25; mische(new THREE.Vector3(P.x + 3, P.y + 13, P.z + 15), new THREE.Vector3(P.x, P.y + 7, P.z), e);
    } else { flug = null; UM.wirbel(0, 0, 0, 0, 0, 0); canvas.style.pointerEvents = ''; tanze(4, true); F.fertig?.(); }
  }
  // Nach oben: Blick in den hellen Trichter. Nach unten: die Kugeln ziehen andersherum vorbei
  function sturmblick(d, u) { if (d < 0) { kamera.position.y = 88; kamera.lookAt(0, 20, 0); flug.g.position.y = 73 + Math.sin(u * 5) * 1.5; } }
  let schaerfe = 1, traege = 0; // ruckelt es laenger, wird das Bild stufenweise groeber statt langsam
  function groesse() { B = innerWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * schaerfe); renderer.setSize(B, H, false); kamera.aspect = B / H; kamera.updateProjectionMatrix(); }
  addEventListener('resize', groesse); groesse();

  function bildKarte(dt, f) {
    const K = karte; if (!zug) blick.lerp(blickZiel, f * .7);
    inseln.forEach(({ tick, k }, i) => { if (K.orte[i].distanceTo(blick) < 30 || zoom < 1) tick(zeit + i * 3); if (liste[i].spiel) { k.position.y = 5.6 + Math.sin(zeit * 1.8 + i) * .14; k.rotation.y = Math.sin(zeit * .9) * .35; } else k.rotation.y = .5 + Math.sin(zeit * .35 + i * 2) * 1.1; });
    K.riegel.forEach(r => r.rotation.y = Math.sin(zeit * 1.5) * .35); K.punkte.forEach(q => q.l.forEach((p, j) => p.position.y = .24 + (K.stand[q.nach] === 'zu' ? 0 : Math.max(0, Math.sin(zeit * 3 - j * .8)) * .12)));
    const g = K.fig.g, lauf = K.weg.length > 1; let s = dt * Math.max(11, K.weg.length * .28);
    while (s > 0 && K.weg.length > 1) { const p = K.weg[0], q = K.weg[1], l = p.distanceTo(q); if (l > .001) { const z = Math.atan2(q.x - p.x, q.y - p.y); let d = (z - g.rotation.y) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; g.rotation.y += d * Math.min(1, dt * 14); } if (l <= s) { K.weg.shift(); s -= l; } else { K.weg[0] = p.clone().lerp(q, s / l); s = 0; } }
    if (K.weg.length) { g.position.x = K.weg[0].x; g.position.z = K.weg[0].y; } if (!lauf) { let d = g.rotation.y % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; g.rotation.y = d * (1 - Math.min(1, dt * 6)); }
    if (lauf) tanzBis = 0; K.fig.tick(zeit < tanzBis ? zeit - tanzVon : zeit, lauf, zeit < tanzBis && avatar.tanz); folge(K.fig, dt, lauf, zeit < tanzBis);
  }
  // Hoechster Punkt eines Levels aus Sicht der Kamera (schraeg von oben): dort sitzt das Namensschild
  function scheitel(g, sterne) {
    g.updateMatrixWorld(true); const v = new THREE.Vector3(), m = g.position, top = () => ({ h: -1e9, x: 0, y: 0, z: 0 }), mitte = top(), motiv = top(), alles = top(), merke = (t, h) => { if (h > t.h) { t.h = h; t.x = v.x; t.y = v.y; t.z = v.z; } };
    g.traverseVisible(o => { const a = o.geometry?.attributes.position; if (!a || !o.isMesh || o.isInstancedMesh || o.material.transparent && o.material.opacity < .7) return; const st = o.parent === sterne || o === sterne; for (let i = 0; i < a.count; i += 3) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); const h = v.y * .81 - v.z * .58; merke(alles, h); if (st) continue; merke(motiv, h); if (Math.abs(v.x - m.x) < 1.5) merke(mitte, h); } });
    return new THREE.Vector3(motiv.h - mitte.h > 1.2 ? motiv.x : m.x, alles.y, alles.z); // steht etwas Hohes am Rand, z.B. ein Turm, dann darueber
  }
  // Namensschilder (HTML) ueber die Level heften
  const sv = new THREE.Vector3();
  function beschrifte() {
    const l = auf.schilder; if (!l || l.length !== N) return; const belegt = [], oben = B <= 760 ? 164 : 116, aufs = y => (1 - y) / 2 * H, a = karte.orte[akt];
    const P = karte.orte.map((o, i) => { const u = aufs(sv.set(o.x, 0, o.y).project(kamera).y); sv.copy(karte.teile[i].kopf).project(kamera); return { i, u, z: sv.z, x: (sv.x + 1) / 2 * B, y: aufs(sv.y) - 9, r: Math.hypot(o.x - a.x, o.y - a.y) }; }).sort((p, q) => p.r - q.r);
    for (let { i, x, y, z, u } of P) { const b = (l[i].breit ||= l[i].offsetWidth) / 2 + 5; if (y < oben && u > oben + 60) y = oben; let da = zoom > .9 && !flug && i !== akt && z < 1 && x > b && x < B - b && y >= oben && y < H - 250; if (da && belegt.some(o => Math.abs(o.x - x) < o.b + b && Math.abs(o.y - y) < 42)) da = false; if (da) { belegt.push({ x, y, b }); l[i].style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; } l[i].style.visibility = da ? 'visible' : 'hidden'; }
  }

  const bl = new THREE.Vector3(), glatt = x => x * x * (3 - 2 * x), GRENZE = () => karte ? [.7, 3] : [.75, 1.8];
  function bild(jetzt) {
    requestAnimationFrame(bild);
    if (pausiert || !ring) { letzte = jetzt; return; }
    const dt = Math.min(.05, (jetzt - letzte) / 1000 || 0); const roh = jetzt - letzte; letzte = jetzt; if (!ruhig) zeit += dt; if (roh < 400) { traege = Math.max(0, traege + (roh > 30 ? 1 : -1.5)); if (traege > 70 && schaerfe > .5) { traege = 0; schaerfe -= .17; groesse(); } }
    const f = ruhig ? 1 : 1 - Math.exp(-dt * 5.5);
    if (!zug && !karte) { const d = zielW - winkel, m = TAU / N * Math.max(1.05, Math.abs(d) / TAU * N * .9) * dt; winkel = ruhig ? zielW : winkel + THREE.MathUtils.clamp(d * (1 - Math.exp(-dt * 4.5)), -m, m) * glatt(fahrt); if (Math.abs(zielW - winkel) < .004) winkel = zielW; }
    weite += (zielWeite - weite) * (ruhig ? 1 : 1 - Math.exp(-dt * 7)); zoom = Math.min(1, zoom + dt / 1.7);
    if (!karte) ring.rotation.y = winkel;
    for (const k in farbe) farbe[k].lerp(ziel[k], f * .6);
    szene.fog.color.copy(farbe.nebel); wolkeMat.color.copy(farbe.wolke); wolkeMat.emissive.copy(farbe.wolke); sonne.color.copy(farbe.licht);
    sterne.material.opacity += (ziel.stern - sterne.material.opacity) * f * .6;
    if (karte) bildKarte(dt, f); else { inseln.forEach(({ g, tick }, i) => { g.position.y = art === 'meer' || art === 'tiefsee' ? 0 : Math.sin(zeit * .7 + i * 1.9) * .22 + (i === akt ? 0 : (i % 2 ? 1.6 : -.6)) * Math.min(1, Math.abs(Math.sin((winkel + i / N * TAU) / 2)) * 2); tick(zeit + i * 3); }); bildGast(dt); }
    wolken.rotation.y = zeit * .006; UM.tick(art, zeit, { r: karte ? karte.max : R, karte: !!karte, x: karte ? blick.x : 0, z: karte ? blick.y : 0 });
    const a = B / H, hoch = a < .95, tn = 2 * Math.tan(kamera.fov * Math.PI / 360), e = glatt(zoom);
    if (karte) { // schraeg von oben, beim Betreten Flug ueber die ganze Insel
      const weit = Math.max(1, .62 / a), d = 27 * weit * weite + (1 - e) * (karte.max * 1.6 + 14), h = .62 + (1 - e) * .25 + (weite - 1) * .06, m = e * (1 - glatt(Math.max(0, Math.min(1, (weite - 1.7) / 1.3)))), x = blick.x * m, z = blick.y * m + (hoch ? 2.6 : 3.4) * Math.max(1, weite);
      kamera.position.set(x, Math.sin(h) * d + 1.5, z + Math.cos(h) * d); kamera.lookAt(bl.set(x, hoch ? 0 : 1.6, z));
      sonne.position.set(x - 26, 48, z + 30); sonne.target.position.set(x, 0, z); szene.fog.near = 34 + d * .7; szene.fog.far = 105 + d;
    } else {
      const d = Math.max(26.5, 15.5 / (tn * a)) * weite + (1 - e) * 42;
      kamera.position.set(0, 8.5 + (1 - e) * 26 + (d - 30) * .24, R + d); kamera.lookAt(bl.set(0, hoch ? 2 : 3.5, R)); szene.fog.near = 3 + d; szene.fog.far = 74 + d;
    }
    const sc = karte ? 14 * Math.max(1, weite) * Math.max(1, .7 / a) : 12; if (Math.abs(sc - schatten) > 1) { schatten = sc; Object.assign(sonne.shadow.camera, { left: -sc, right: sc, top: sc * 1.15, bottom: -sc, near: 2, far: 150 }); sonne.shadow.camera.updateProjectionMatrix(); }
    const [, , , , na, fe] = UM.LICHT[art]; szene.fog.near += na - 34; szene.fog.far += fe - 105;
    if (flug) bildFlug(dt);
    if (karte) beschrifte();
    renderer.render(szene, kamera);
  }
  requestAnimationFrame(bild);

  const zoome = f => { const [a, b] = GRENZE(); zielWeite = Math.max(a, Math.min(b, zielWeite * f)); }, finger = new Map(); let spanne = 0;
  const abstand = () => { const [a, b] = [...finger.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoome(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .003)); }, { passive: false });
  canvas.addEventListener('pointerdown', e => { finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture(e.pointerId); if (finger.size === 2) { spanne = abstand(); zug = null; if (karte) blickZiel.copy(blick); return; } if (finger.size > 2) return; zug = { x: e.clientX, y: e.clientY, w: winkel, b: blick.clone(), weg: 0 }; });
  canvas.addEventListener('pointermove', e => { if (finger.has(e.pointerId)) finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (finger.size === 2) { const n = abstand(); zoome(spanne / n); spanne = n; return; } if (!zug) return; const dx = e.clientX - zug.x, dy = e.clientY - zug.y; zug.weg = Math.max(zug.weg, Math.abs(dx), karte ? Math.abs(dy) : 0); if (karte) { const m = 19 * weite / H * Math.max(1, .62 * H / B), g = karte.max; blick.set(THREE.MathUtils.clamp(zug.b.x - dx * m, -g, g), THREE.MathUtils.clamp(zug.b.y - dy * m * 1.6, -g, g)); return; } winkel = zug.w + dx / Math.max(420, B * .55); });
  const ende = e => {
    finger.delete(e.pointerId);
    if (!zug) return; const z = zug; zug = null;
    if (e.type === 'pointercancel') return;
    if (z.weg < 8) {
      const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(e.clientX / B * 2 - 1, 1 - e.clientY / H * 2), kamera);
      const t = r.intersectObjects(karte ? [...inseln.map(i => i.g), ...karte.platten, karte.fig.g] : [...inseln.map(i => i.g), gast.g], true)[0]; if (!t) return; const figur = karte ? karte.fig.g : gast.g;
      let o = t.object; while (o.userData.i === undefined && o !== figur) o = o.parent; if (o === figur) return tanze(); auf.klick?.(o.userData.i); return;
    }
    if (karte) { blickZiel.copy(blick); return; }
    const dx = e.clientX - z.x; let i = Math.round(-winkel / TAU * N); i = ((i % N) + N) % N;
    if (i === akt && Math.abs(dx) > 40) i = (akt + (dx < 0 ? 1 : N - 1)) % N;
    zielW = zielW + Math.round((winkel - zielW) / TAU) * TAU; auf.wechsel?.(i);
  };
  canvas.addEventListener('pointerup', ende); canvas.addEventListener('pointercancel', ende);
  return { ok: true, umgebung, fliege, unterwegs: () => !!flug, art: () => art, ring: wechsleRing, karte: wechsleKarte, stand: setzeStand, richtung, zeige, avatar: setzeAvatar, pets: setzePets, tanze, zoome, figur: () => FIG.baue(avatar).farben, bau: FIG, petbau: PET, pause: v => pausiert = v, auf };
})();
