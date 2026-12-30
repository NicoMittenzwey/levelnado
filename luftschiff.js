// Himmelswelt: jedes Fach ist ein fliegendes Schiff, die Karte eines Fachs ist das Deck eines grossen Schiffs. umwelt.js haengt die Teile ein.
window.LUFTSCHIFF = ({ FE, THREE, Bau, box, zyl, keg, ico, kug, zw, zufall, TAU }) => {
  [zyl, keg, kug] = [zyl, keg, kug].map(FE.genau);
  const { sin, cos, PI, min, max, abs, floor, round, hypot } = Math, H = FE.klein ? .6 : 1, tor = FE.genau((r, d, a = 7, s = 40, w = TAU) => new THREE.TorusGeometry(r, d, a, round(s * H), w));
  const HOLZ = ['#9a6238', '#a66c40', '#8d5832', '#b0764a'], DUNKEL = '#6b4126', MESSING = '#e0ac3e', TUCH = '#fff4dc', SEIL = '#e6d2a4', BUNT = ['#2f86e0', '#e23c50', '#f0a21c', '#7d52cf', '#1fa68c', '#ee6f2c'];
  const wahl = l => l[floor(zufall() * l.length)], farbe = new THREE.Color();
  const stab = (b, A, B, r, f, n = 7, r2 = r) => { const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), l = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return b.add(zyl(r2, r, l, n), f, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, e.x, e.y, e.z); };
  // Viereck in Dreiecken mit Farbe sammeln, am Ende mit weichen Kanten einbauen
  const flaechen = () => { const p = [], c = []; return { vier(A, B, C, D, f) { p.push(...A, ...B, ...C, ...A, ...C, ...D); farbe.set(f); for (let i = 0; i < 6; i++) c.push(farbe.r, farbe.g, farbe.b); }, ein(b, grenze = .6) { b.fertig(p, FE.normalen(p, grenze), c); } }; };
  // Segel zwischen vier Ecken (unten vorn, unten hinten, oben hinten, oben vorn), vom Wind gewoelbt, von beiden Seiten sichtbar
  function segel(b, A, B, C, D, bauch, f, streifen = 5, dir = [0, 0, 1]) {
    const N = H < 1 ? 7 : 12, P = (u, v) => [0, 1, 2].map(k => (A[k] * (1 - u) + B[k] * u) * (1 - v) + (D[k] * (1 - u) + C[k] * u) * v + dir[k] * sin(u * PI) * sin(min(1, v * .95 + .05) * PI * .92) * bauch), p = [], c = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const q = [P(i / N, j / N), P((i + 1) / N, j / N), P((i + 1) / N, (j + 1) / N), P(i / N, (j + 1) / N)]; farbe.set(floor((j + .5) / N * streifen) % 2 ? f : TUCH); for (const t of [[0, 1, 2], [0, 2, 3], [0, 2, 1], [0, 3, 2]]) { for (const k of t) p.push(...q[k]); for (let k = 0; k < 3; k++) c.push(farbe.r, farbe.g, farbe.b); } }
    b.fertig(p, FE.normalen(p, .2), c);
  }
  const laterne = (b, l, x, y, z) => { b.add(zyl(.05, .19, .16, 10), DUNKEL, x, y + .27, z).add(zyl(.17, .17, .07, 10), DUNKEL, x, y - .2, z); l.add(kug(.16, 10, 8), '#ffdf8a', x, y, z, 0, 0, 0, 1, 1.15, 1); };
  const fass = (b, x, y, z) => { b.add(zyl(.36, .3, .45, 14), '#a66c40', x, y + .22, z).add(zyl(.3, .36, .45, 14), '#9a6238', x, y + .67, z).add(zyl(.25, .25, .04, 14), DUNKEL, x, y + .9, z); for (const h of [.14, .45, .76]) b.add(tor(h === .45 ? .36 : .33, .025, 5, 20), '#59606e', x, y + h, z, PI / 2); };
  const kiste = (b, x, y, z, s, w = 0) => { b.add(box(s, s, s), '#b98550', x, y + s / 2, z, 0, w); for (const h of [.08, .92]) b.add(box(s * 1.06, s * .13, s * 1.06), '#8d5832', x, y + s * h, z, 0, w); };
  const topf = (b, x, y, z, s) => { b.add(box(.95 * s, .5 * s, .95 * s), '#8d5832', x, y + .25 * s, z).add(box(1.05 * s, .1 * s, 1.05 * s), MESSING, x, y + .5 * s, z).add(zyl(.06 * s, .08 * s, .8 * s, 7), DUNKEL, x, y + .85 * s, z).add(ico(.52 * s, 1), wahl(['#3f9b4e', '#4bae56', '#2f8a4c']), x, y + 1.55 * s, z); };

  /* ---------- Schiff in der Fachuebersicht: Bug rechts (+x), Heck links ---------- */
  const L = 9.2, W = 6.7, breit = u => u >= 0 ? W * max(0, 1 - u ** 2.6) ** .75 : W * (1 - .4 * abs(u) ** 2.6), reling = u => .7 + (u > 0 ? 1.7 * u ** 3 : 1.3 * abs(u) ** 3);
  // Punkt auf der Bordwand: u laengs, y Hoehe, s Seite
  const tiefe = u => 5.4 * (1 - .3 * u * u), wand = (u, y, s, aus = 0) => { const t = max(0, -y / tiefe(u)), q = max(0, 1 - t ** 2.1) ** .6; return [u * L * (1 - (u > 0 ? .24 : .13) * t ** 1.4) + (u > 0 ? .5 * max(0, y) * u ** 4 : 0), y, s * (breit(u) * q * (1 + max(0, y) * .035) + aus)]; };
  // Rundes Beet oder Platz, auf dem das Motiv steht. Auf der Karte steht es auf dem Deck
  function garten(b, oben, rand) {
    const F = flaechen(), N = 40, R = [0, 2.2, 4, 5.45]; for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) { const p = (r, j) => [cos(j / N * TAU) * r, .02 + (r > 5 ? 0 : r ? .02 : .03), sin(j / N * TAU) * r]; F.vier(p(R[k], i), p(R[k], i + 1), p(R[k + 1], i + 1), p(R[k + 1], i), wahl(oben)); } F.ein(b);
    b.add(tor(5.55, .17, 8, 60), rand, 0, .0, 0, PI / 2); if (FE.gruen(oben[0])) FE.gras(b, FE.klein ? 130 : 300, () => { const w = zw(0, TAU), q = Math.sqrt(zufall()) * 5.2; return [cos(w) * q, .03, sin(w) * q]; }, oben, .28);
  }
  function schiff(l, g, nr) {
    const b = Bau(), f = BUNT[nr % 6], F = flaechen(), U = H < 1 ? 22 : 34, us = Array.from({ length: U + 1 }, (_, i) => -1 + 2 * i / U), J = 11;
    for (const s of [-1, 1]) for (let i = 0; i < U; i++) {
      const a = us[i], c = us[i + 1], vier = (A, B, C, D, q) => s > 0 ? F.vier(A, B, C, D, q) : F.vier(B, A, D, C, q);
      for (let j = -1; j < J; j++) { // Planken, jede steht unten etwas ueber
        const Y = u => j < 0 ? [reling(u), .05] : [.05 - (tiefe(u) + .05) * (j / J) ** 1.15, .05 - (tiefe(u) + .05) * ((j + 1) / J) ** 1.15], [a0, a1] = Y(a), [c0, c1] = Y(c), q = j < 0 ? f : j === 0 ? TUCH : HOLZ[(j * 5 + floor((i + j * 3) / 6)) % 4];
        vier(wand(a, a1, s, .1), wand(c, c1, s, .1), wand(c, c0, s), wand(a, a0, s), q); if (j < J - 1) vier(wand(a, a1, s), wand(c, c1, s), wand(c, c1, s, .1), wand(a, a1, s, .1), DUNKEL);
      }
      vier(wand(c, 0, s, -.22), wand(a, 0, s, -.22), wand(a, reling(a), s, -.22), wand(c, reling(c), s, -.22), '#8d5832'); // innen
      const h = u => reling(u) + .08; vier([...wand(a, h(a), s, .16)], wand(c, h(c), s, .16), wand(c, h(c), s, -.32), wand(a, h(a), s, -.32), DUNKEL); vier(wand(a, h(a) - .16, s, .16), wand(c, h(c) - .16, s, .16), wand(c, h(c), s, .16), wand(a, h(a), s, .16), DUNKEL);
    }
    for (let j = -1; j < J; j++) { const y0 = j < 0 ? reling(-1) : .05 - (tiefe(-1) + .05) * (j / J) ** 1.15, y1 = j < 0 ? .05 : .05 - (tiefe(-1) + .05) * ((j + 1) / J) ** 1.15; F.vier(wand(-1, y1, -1), wand(-1, y1, 1), wand(-1, y0, 1), wand(-1, y0, -1), j < 0 ? f : HOLZ[(j + 4) % 4]); F.vier(wand(-1, y1, 1), wand(-1, y1, -1), wand(-1, y0, -1), wand(-1, y0, 1), DUNKEL); }
    F.ein(b, .72); for (const s of [-1, 1]) for (let j = 0; j < 12; j++) { const y = i => reling(-1) - (reling(-1) + tiefe(-1)) * i / 12; stab(b, wand(-1, y(j), s, .06), wand(-1, y(j + 1), s, .06), .15, DUNKEL, 8); } // Heckkante
    const D = Bau(), G = flaechen(); for (let i = 0; i < U; i++) { const a = wand(us[i], 0, 1, -.1), c = wand(us[i + 1], 0, 1, -.1); G.vier([a[0], 0, a[2]], [c[0], 0, c[2]], [c[0], 0, -c[2]], [a[0], 0, -a[2]], '#b98452'); } G.ein(D);
    // Bullaugen mit Licht, Messingleiste, Kiel
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const u = -.8 + i * .185, p = wand(u, -1.55, s, .1), q = wand(u + .03, -1.55, s, .1), w = Math.atan2(-(q[2] - p[2]), q[0] - p[0]); l.add(zyl(.25, .25, .06, 16), '#ffe08e', p[0], p[1], p[2], PI / 2 - .12 * s, 0, 0); b.add(tor(.29, .07, 7, 22), MESSING, p[0], p[1], p[2] + s * .02, -.12 * s, w); }
    for (let i = 0; i < 18; i++) { const u = -1 + i / 9, A = [wand(u, -tiefe(u), 1)[0], -tiefe(u) - .08, 0], v = min(1, u + 1 / 9), B = [wand(v, -tiefe(v), 1)[0], -tiefe(v) - .08, 0]; stab(b, A, B, .2, DUNKEL, 8); }
    stab(b, wand(1, -tiefe(1), 1).map((x, k) => k === 2 ? 0 : x), [L + .75, 2.5, 0], .2, DUNKEL, 8); b.add(kug(.36, 16, 12), MESSING, L + .9, 2.75, 0).add(keg(.2, .8, 12), MESSING, L + 1.4, 3, 0, 0, 0, -1.2);
    // Kajuete am Heck
    b.add(box(2.1, 1.55, 5.4), '#a66c40', -7.35, .8, 0).add(box(2.5, .18, 5.9), DUNKEL, -7.35, 1.65, 0).add(box(2.2, .16, 5.6), f, -7.35, 1.8, 0).add(box(.08, 1.15, .8), DUNKEL, -6.27, .62, 0).add(kug(.06, 8, 6), MESSING, -6.2, .62, .27); for (const z of [-1.7, 1.7]) { b.add(box(.08, .66, .82), MESSING, -6.27, .9, z); l.add(box(.04, .5, .66), '#ffe6a0', -6.22, .9, z); } b.add(box(.7, .62, .08), MESSING, -7.35, .95, 2.72); l.add(box(.54, .46, .04), '#ffe6a0', -7.35, .95, 2.77);
    // Masten, Segel, Taue
    const MH = 10.4, MB = 9.2, mb = 6.95, mh = -7.4; stab(b, [mh, 0, 0], [mh, MH, 0], .21, HOLZ[2], 12, .12); stab(b, [mb, 0, 0], [mb, MB, 0], .19, HOLZ[2], 12, .11); stab(b, [L - .6, 1.5, 0], [12.1, 3.9, 0], .15, HOLZ[2], 10, .07); for (const [x, y] of [[mh, MH], [mb, MB]]) b.add(kug(.17, 12, 8), MESSING, x, y, 0);
    stab(b, [mh, 2.5, 0], [-11.5, 2.9, 0], .1, HOLZ[0]); stab(b, [mh, 7.2, 0], [-10.9, 8.7, 0], .09, HOLZ[0]); segel(b, [mh - .2, 2.65, 0], [-11.3, 3.05, 0], [-10.8, 8.5, 0], [mh - .2, 7.1, 0], .85, f, 5);
    segel(b, [mb + .25, 1.9, 0], [11.7, 3.8, 0], [mb + .2, 8.8, 0], [mb + .2, 8.8, 0], .8, f, 5); segel(b, [mb - .15, 4.9, 0], [mb - 2.6, 5.3, 0], [mb - .1, 8.6, 0], [mb - .1, 8.6, 0], .3, f, 1);
    for (const [x, h] of [[mh, MH - .5], [mb, MB - .5]]) for (const s of [-1, 1]) for (const d of [-.9, .9]) { const u = (x + d) / L; stab(b, [x, h, 0], wand(u, reling(u), s, -.05), .028, SEIL, 4); } stab(b, [mb, MB - .3, 0], [12, 3.95, 0], .025, SEIL, 4); stab(b, [mh, MH - .3, 0], [-10.9, 8.7, 0], .025, SEIL, 4); stab(b, [-11.5, 2.9, 0], [-9.1, 1.9, 0], .025, SEIL, 4);
    b.add(zyl(.62, .45, .5, 14, true), HOLZ[1], mh, 8.6, 0).add(zyl(.45, .45, .06, 14), DUNKEL, mh, 8.38, 0).add(tor(.63, .05, 6, 20), DUNKEL, mh, 8.86, 0, PI / 2);
    fass(b, 6.4, 0, 1.6); fass(b, 6.1, 0, -1.7); kiste(b, 7.3, 0, .85, .75, .3); b.add(tor(.36, .1, 7, 22), SEIL, 7.6, .1, -.9, PI / 2).add(tor(.3, .1, 7, 22), SEIL, 7.6, .27, -.9, PI / 2); laterne(b, l, L + .5, 3.5, .35); stab(b, [L + .4, 2.6, .3], [L + .5, 3.3, .35], .04, DUNKEL); for (const z of [-2.6, 2.6]) { stab(b, [-8.4, 1.8, z], [-8.4, 2.5, z], .05, DUNKEL); laterne(b, l, -8.4, 2.75, z); }
    // Ruder und Traeger der Propeller
    b.add(box(1.5, 2.9, .16), f, -9.4, -2.3, 0, 0, 0, .12).add(box(.2, 3.6, .24), DUNKEL, -8.7, -1.9, 0); const pr = []; for (const x of [-5.6, 5.2]) for (const z of [-1, 1]) { const zz = z * 4.9, y = -3.9; stab(b, wand(x / L, -2.1, z), [x, y, zz], .14, DUNKEL, 8); b.add(tor(1.3, .14, 8, 40), MESSING, x, y, zz, PI / 2).add(zyl(.26, .2, .6, 14), DUNKEL, x, y - .05, zz); for (const w of [0, PI / 2]) b.add(box(2.6, .07, .09), '#59606e', x, y - .22, zz, 0, w + .4); const k = Bau(); for (let i = 0; i < 4; i++) { const w = i / 4 * TAU; k.add(box(1.05, .05, .32), TUCH, cos(w) * .62, 0, -sin(w) * .62, .35, w); } const n = k.add(kug(.2, 12, 8), MESSING).netz(); n.position.set(x, y + .16, zz); n.castShadow = false; g.add(n); pr.push(n); }
    // Wimpel flattern
    const fahnen = [[mh, MH - .1], [mb, MB - .1]].map(([x, y]) => { const N = 8, geo = new THREE.BufferGeometry(), p = new Float32Array(N * 18); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: f, side: THREE.DoubleSide, roughness: .8 })); m.position.set(x, y, 0); m.frustumCulled = false; m.userData.fein = 1; g.add(m); return t => { const q = i => { const u = i / N, z = sin(t * 6 - u * 6) * .22 * u, h = .34 * (1 - u); return [[-u * 2, .02 + h - u * .1, z], [-u * 2, -h - u * .1, z]]; }; for (let i = 0; i < N; i++) { const [a, c] = q(i), [d, e] = q(i + 1); p.set([...a, ...c, ...d, ...c, ...e, ...d], i * 18); } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); }; }); fahnen.forEach(x => x(0));
    g.add(D.netz(false, { planken: 1 })); return { b, tick(t) { pr.forEach((n, i) => n.rotation.y = t * (i % 2 ? 9 : -9)); fahnen.forEach((x, i) => x(t + i)); } };
  }

  /* ---------- Karte eines Fachs: grosses Deck, Bug hinten (-z) ---------- */
  function umriss(alle, S) {
    const xm = max(...alle.map(o => abs(o.x))) + 6.4, vorn = max(...alle.map(o => o.y)) + 5.5, hinten = min(...alle.map(o => o.y)) - 1, halb = z => { if (z > vorn || z < hinten - 13) return -1; const s = max(0, (hinten - z) / 13), h = max(0, (z - vorn + 7) / 7); return xm * max(0, 1 - s ** 2) ** .8 * (1 - .22 * h ** 2.4); };
    const um = Array.from({ length: S }, (_, i) => { const w = i / S * TAU; let r = 3; while (abs(cos(w) * r) < halb(sin(w) * r)) r += .1; return r; }); return Object.assign(um, { bug: hinten - 13, xm, vorn });
  }
  const profil = { p: [[0, 0], [.4, 0], [.8, 0], [1, 0], [1.012, -.5], [1.02, -.55], [1.012, -1.4], [1.02, -1.45], [1, -2.4], [1.005, -2.5], [.96, -3.6], [.965, -3.7], [.85, -5.2], [.6, -6.8], [0, -8]], f: () => { const d = ['#b98452'], h = [HOLZ[0], HOLZ[1]], u = [DUNKEL]; return [d, d, d, [TUCH], u, h, u, [HOLZ[2]], u, h, u, [HOLZ[2]], h, u]; }, weg: ['#f3ddb0', '#ecd3a2'] };
  function karte(b, gruppe, um, nr) {
    const S = um.length, f = BUNT[nr % 6], l = Bau(), P = (i, a = 0) => { const w = (i % S) / S * TAU, r = um[i % S] + a; return [cos(w) * r, sin(w) * r]; };
    for (let i = 0; i < S; i++) { const [x, z] = P(i, -.25), [u, v] = P(i + 1, -.25), n = max(1, round(hypot(u - x, v - z) / 1.5)); for (const [y, r] of [[.5, .045], [1, .1]]) stab(b, [x, y, z], [u, y, v], r, y > .9 ? DUNKEL : SEIL, 6); for (let k = 0; k < n; k++) b.add(zyl(.07, .1, 1, 8), TUCH, x + (u - x) * k / n, .5, z + (v - z) * k / n); if (i % 8 === 4) { const [X, Z] = P(i, -.25); b.add(zyl(.09, .12, 1.9, 8), DUNKEL, X, .95, Z); laterne(b, l, X, 2.1, Z); } if (i % 3 === 0) { const [X, Z] = P(i, .28), w = Math.atan2(X, Z); l.add(zyl(.36, .36, .08, 16), '#ffe08e', X, -1.9, Z, PI / 2, 0, -w); b.add(tor(.42, .09, 7, 22), MESSING, X, -1.9, Z, 0, w); } }
    // Bugmast mit Rahsegeln, Bugspriet
    const z = um.bug + 7.5; stab(b, [0, 0, z], [0, 17, z], .42, HOLZ[2], 14, .22); b.add(kug(.34, 14, 10), MESSING, 0, 17.1, z); for (const [y, h, w] of [[3.4, 5.6, 7.4], [9.6, 4.6, 5.6]]) { for (const q of [y, y + h]) stab(b, [-w - .5, q, z + .3], [w + .5, q, z + .3], .16, HOLZ[0], 10); segel(b, [-w, y + .1, z + .3], [w, y + .1, z + .3], [w * .9, y + h - .1, z + .3], [-w * .9, y + h - .1, z + .3], -1.7, f, 5); } for (const s of [-1, 1]) for (const d of [0, 1.6, 3.2]) stab(b, [0, 15.5, z], [s * 6.2, 1, z + 3.4 + d], .045, SEIL, 5); stab(b, [0, .6, um.bug + 1], [0, 4.6, um.bug - 7], .34, HOLZ[2], 12, .14); stab(b, [0, 16, z], [0, 4.6, um.bug - 7], .045, SEIL, 5);
    // Tuchfluegel an beiden Seiten
    for (const s of [-1, 1]) for (const zz of [-3, 6]) { const R = 5, T = Array.from({ length: R }, (_, i) => { const w = -.75 + i * .38, r = 9.5 - abs(i - 1.5) * .9; return [s * (um.xm - .4 + cos(w) * r), -1.2 + cos(w) * 1.6, zz + sin(w) * r]; }), A = [s * (um.xm - .5), -1.5, zz]; T.forEach(t => stab(b, A, t, .15, DUNKEL, 8, .07)); for (let i = 0; i < R - 1; i++) segel(b, A, T[i], T[i + 1], A, .0, f, 3, [0, 1, 0]); }
    const n = l.netz(true); n.raycast = () => {}; gruppe.add(n);
  }
  // Was auf dem Deck herumsteht
  function deko(b, x, z, u) { const y = .02; if (u < .3) topf(b, x, y, z, zw(.95, 1.5)); else if (u < .48) { fass(b, x, y, z); if (u < .4) fass(b, x + .78, y, z + .2); } else if (u < .64) { kiste(b, x, y, z, 1, zw(0, 1)); if (u < .57) kiste(b, x + .1, y + 1, z, .7, zw(0, 1)); } else if (u < .74) for (let i = 0; i < 3; i++) b.add(tor(.5 - i * .06, .11, 7, 24), SEIL, x, .12 + i * .17, z, PI / 2); else if (u < .9) { b.add(box(1.7, .4, .7), '#8d5832', x, .22, z).add(box(1.55, .1, .55), '#4a3020', x, .42, z); for (let i = 0; i < 7; i++) { const X = x - .66 + i * .22, h = .72 + (i * 5 % 3) * .1; b.add(zyl(.02, .02, h - .4, 4), '#3f9b4e', X, h / 2 + .2, z).add(kug(.11, 8, 6), ['#ff6f91', '#ffd02e', '#ffffff', '#b78bff'][i % 4], X, h, z + (i % 2 - .5) * .2).add(kug(.045, 6, 5), '#f0a21c', X, h + .07, z + (i % 2 - .5) * .2 + .08); } } else { for (let i = 0; i < 3; i++) stab(b, [x + cos(i * 2.1) * .5, 0, z + sin(i * 2.1) * .5], [x, 1.25, z], .05, HOLZ[0]); stab(b, [x - .6, 1.05, z - .1], [x + .75, 1.75, z + .15], .13, MESSING, 14, .19); } }
  // kleine Ballons in der Ferne
  const ballon = (b, x, y, z, s, i) => { b.add(kug(s, 16, 12), BUNT[i % 6], x, y, z, 0, 0, 0, 1, 1.12, 1).add(kug(s * 1.01, 16, 12), TUCH, x, y, z, 0, 0, 0, .55, 1.12, 1.005).add(keg(s * .62, s * .8, 14), BUNT[i % 6], x, y - s * 1.12, z, PI).add(box(s * .5, s * .36, s * .5), '#a66c40', x, y - s * 2, z); for (const u of [-1, 1]) for (const v of [-1, 1]) stab(b, [x + u * s * .22, y - s * 1.85, z + v * s * .22], [x + u * s * .3, y - s * 1.2, z + v * s * .3], .02, SEIL, 4); };
  return { garten, schiff, umriss, profil, karte, deko, ballon, rand: b => b.add(tor(6.35, .2, 8, 60), '#8d5832', 0, .02, 0, PI / 2) };
};
