// Sky world: every subject is a flying ship, and the map of a subject is the deck of a big ship. environment.js adds the parts.
window.AIRSHIP = ({ FE, THREE, Builder, box, cyl, cone, ico, ballAt, zw, chance, TAU }) => {
  [cyl, cone, ballAt] = [cyl, cone, ballAt].map(FE.exact);
  const { sin, cos, PI, min, max, abs, floor, round, hypot } = Math, H = FE.small ? .6 : 1, gate = FE.exact((r, d, a = 7, s = 40, w = TAU) => new THREE.TorusGeometry(r, d, a, round(s * H), w));
  const WOOD = ['#9a6238', '#a66c40', '#8d5832', '#b0764a'], DARK = '#6b4126', BRASS = '#e0ac3e', CLOTH = '#fff4dc', ROPE = '#e6d2a4', COLORFUL = ['#2f86e0', '#e23c50', '#f0a21c', '#7d52cf', '#1fa68c', '#ee6f2c'];
  const choice = l => l[floor(chance() * l.length)], color = new THREE.Color();
  const stick = (b, A, B, r, f, n = 7, r2 = r) => { const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), l = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return b.add(cyl(r2, r, l, n), f, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2, e.x, e.y, e.z); };
  // Collect a quad as triangles with a colour, add them with soft edges at the end
  const surfaces = () => { const p = [], c = []; return { four(A, B, C, D, f) { p.push(...A, ...B, ...C, ...A, ...C, ...D); color.set(f); for (let i = 0; i < 6; i++) c.push(color.r, color.g, color.b); }, submit(b, limit = .6) { b.done(p, FE.normals(p, limit), c); } }; };
  // Sail between four corners (bottom front, bottom back, top back, top front), curved by the wind, visible from both sides
  function sail(b, A, B, C, D, belly, f, stripe = 5, dir = [0, 0, 1]) {
    const N = H < 1 ? 7 : 12, P = (u, v) => [0, 1, 2].map(k => (A[k] * (1 - u) + B[k] * u) * (1 - v) + (D[k] * (1 - u) + C[k] * u) * v + dir[k] * sin(u * PI) * sin(min(1, v * .95 + .05) * PI * .92) * belly), p = [], c = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const q = [P(i / N, j / N), P((i + 1) / N, j / N), P((i + 1) / N, (j + 1) / N), P(i / N, (j + 1) / N)]; color.set(floor((j + .5) / N * stripe) % 2 ? f : CLOTH); for (const t of [[0, 1, 2], [0, 2, 3], [0, 2, 1], [0, 3, 2]]) { for (const k of t) p.push(...q[k]); for (let k = 0; k < 3; k++) c.push(color.r, color.g, color.b); } }
    b.done(p, FE.normals(p, .2), c);
  }
  const lantern = (b, l, x, y, z) => { b.add(cyl(.05, .19, .16, 10), DARK, x, y + .27, z).add(cyl(.17, .17, .07, 10), DARK, x, y - .2, z); l.add(ballAt(.16, 10, 8), '#ffdf8a', x, y, z, 0, 0, 0, 1, 1.15, 1); };
  const barrel = (b, x, y, z) => { b.add(cyl(.36, .3, .45, 14), '#a66c40', x, y + .22, z).add(cyl(.3, .36, .45, 14), '#9a6238', x, y + .67, z).add(cyl(.25, .25, .04, 14), DARK, x, y + .9, z); for (const h of [.14, .45, .76]) b.add(gate(h === .45 ? .36 : .33, .025, 5, 20), '#59606e', x, y + h, z, PI / 2); };
  const crate = (b, x, y, z, s, w = 0) => { b.add(box(s, s, s), '#b98550', x, y + s / 2, z, 0, w); for (const h of [.08, .92]) b.add(box(s * 1.06, s * .13, s * 1.06), '#8d5832', x, y + s * h, z, 0, w); };
  const pot = (b, x, y, z, s) => { b.add(box(.95 * s, .5 * s, .95 * s), '#8d5832', x, y + .25 * s, z).add(box(1.05 * s, .1 * s, 1.05 * s), BRASS, x, y + .5 * s, z).add(cyl(.06 * s, .08 * s, .8 * s, 7), DARK, x, y + .85 * s, z).add(ico(.52 * s, 1), choice(['#3f9b4e', '#4bae56', '#2f8a4c']), x, y + 1.55 * s, z); };

  /* ---------- Ship in the subject overview: bow right (+x), stern left ---------- */
  const L = 9.2, W = 6.7, wide = u => u >= 0 ? W * max(0, 1 - u ** 2.6) ** .75 : W * (1 - .4 * abs(u) ** 2.6), railing = u => .7 + (u > 0 ? 1.7 * u ** 3 : 1.3 * abs(u) ** 3);
  // Point on the ship's side: u lengthwise, y height, s side
  const depth = u => 5.4 * (1 - .3 * u * u), wall = (u, y, s, off = 0) => { const t = max(0, -y / depth(u)), q = max(0, 1 - t ** 2.1) ** .6; return [u * L * (1 - (u > 0 ? .24 : .13) * t ** 1.4) + (u > 0 ? .5 * max(0, y) * u ** 4 : 0), y, s * (wide(u) * q * (1 + max(0, y) * .035) + off)]; };
  // Round bed or platform that carries the motif. On the map it stands on the deck
  function garden(b, top, rim) {
    const F = surfaces(), N = 40, R = [0, 2.2, 4, 5.45]; for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) { const p = (r, j) => [cos(j / N * TAU) * r, .02 + (r > 5 ? 0 : r ? .02 : .03), sin(j / N * TAU) * r]; F.four(p(R[k], i), p(R[k], i + 1), p(R[k + 1], i + 1), p(R[k + 1], i), choice(top)); } F.submit(b);
    b.add(gate(5.55, .17, 8, 60), rim, 0, .0, 0, PI / 2); if (FE.green(top[0])) FE.grass(b, FE.small ? 130 : 300, () => { const w = zw(0, TAU), q = Math.sqrt(chance()) * 5.2; return [cos(w) * q, .03, sin(w) * q]; }, top, .28);
  }
  function ship(l, g, no) {
    const b = Builder(), f = COLORFUL[no % 6], F = surfaces(), U = H < 1 ? 22 : 34, us = Array.from({ length: U + 1 }, (_, i) => -1 + 2 * i / U), J = 11;
    for (const s of [-1, 1]) for (let i = 0; i < U; i++) {
      const a = us[i], c = us[i + 1], four = (A, B, C, D, q) => s > 0 ? F.four(A, B, C, D, q) : F.four(B, A, D, C, q);
      for (let j = -1; j < J; j++) { // Planks, each one sticks out a little at the bottom
        const Y = u => j < 0 ? [railing(u), .05] : [.05 - (depth(u) + .05) * (j / J) ** 1.15, .05 - (depth(u) + .05) * ((j + 1) / J) ** 1.15], [a0, a1] = Y(a), [c0, c1] = Y(c), q = j < 0 ? f : j === 0 ? CLOTH : WOOD[(j * 5 + floor((i + j * 3) / 6)) % 4];
        four(wall(a, a1, s, .1), wall(c, c1, s, .1), wall(c, c0, s), wall(a, a0, s), q); if (j < J - 1) four(wall(a, a1, s), wall(c, c1, s), wall(c, c1, s, .1), wall(a, a1, s, .1), DARK);
      }
      four(wall(c, 0, s, -.22), wall(a, 0, s, -.22), wall(a, railing(a), s, -.22), wall(c, railing(c), s, -.22), '#8d5832'); // inside
      const h = u => railing(u) + .08; four([...wall(a, h(a), s, .16)], wall(c, h(c), s, .16), wall(c, h(c), s, -.32), wall(a, h(a), s, -.32), DARK); four(wall(a, h(a) - .16, s, .16), wall(c, h(c) - .16, s, .16), wall(c, h(c), s, .16), wall(a, h(a), s, .16), DARK);
    }
    for (let j = -1; j < J; j++) { const y0 = j < 0 ? railing(-1) : .05 - (depth(-1) + .05) * (j / J) ** 1.15, y1 = j < 0 ? .05 : .05 - (depth(-1) + .05) * ((j + 1) / J) ** 1.15; F.four(wall(-1, y1, -1), wall(-1, y1, 1), wall(-1, y0, 1), wall(-1, y0, -1), j < 0 ? f : WOOD[(j + 4) % 4]); F.four(wall(-1, y1, 1), wall(-1, y1, -1), wall(-1, y0, -1), wall(-1, y0, 1), DARK); }
    F.submit(b, .72); for (const s of [-1, 1]) for (let j = 0; j < 12; j++) { const y = i => railing(-1) - (railing(-1) + depth(-1)) * i / 12; stick(b, wall(-1, y(j), s, .06), wall(-1, y(j + 1), s, .06), .15, DARK, 8); } // stern edge
    const D = Builder(), G = surfaces(); for (let i = 0; i < U; i++) { const a = wall(us[i], 0, 1, -.1), c = wall(us[i + 1], 0, 1, -.1); G.four([a[0], 0, a[2]], [c[0], 0, c[2]], [c[0], 0, -c[2]], [a[0], 0, -a[2]], '#b98452'); } G.submit(D);
    // Portholes with light, brass strip, keel
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const u = -.8 + i * .185, p = wall(u, -1.55, s, .1), q = wall(u + .03, -1.55, s, .1), w = Math.atan2(-(q[2] - p[2]), q[0] - p[0]); l.add(cyl(.25, .25, .06, 16), '#ffe08e', p[0], p[1], p[2], PI / 2 - .12 * s, 0, 0); b.add(gate(.29, .07, 7, 22), BRASS, p[0], p[1], p[2] + s * .02, -.12 * s, w); }
    for (let i = 0; i < 18; i++) { const u = -1 + i / 9, A = [wall(u, -depth(u), 1)[0], -depth(u) - .08, 0], v = min(1, u + 1 / 9), B = [wall(v, -depth(v), 1)[0], -depth(v) - .08, 0]; stick(b, A, B, .2, DARK, 8); }
    stick(b, wall(1, -depth(1), 1).map((x, k) => k === 2 ? 0 : x), [L + .75, 2.5, 0], .2, DARK, 8); b.add(ballAt(.36, 16, 12), BRASS, L + .9, 2.75, 0).add(cone(.2, .8, 12), BRASS, L + 1.4, 3, 0, 0, 0, -1.2);
    // Cabin at the stern
    b.add(box(2.1, 1.55, 5.4), '#a66c40', -7.35, .8, 0).add(box(2.5, .18, 5.9), DARK, -7.35, 1.65, 0).add(box(2.2, .16, 5.6), f, -7.35, 1.8, 0).add(box(.08, 1.15, .8), DARK, -6.27, .62, 0).add(ballAt(.06, 8, 6), BRASS, -6.2, .62, .27); for (const z of [-1.7, 1.7]) { b.add(box(.08, .66, .82), BRASS, -6.27, .9, z); l.add(box(.04, .5, .66), '#ffe6a0', -6.22, .9, z); } b.add(box(.7, .62, .08), BRASS, -7.35, .95, 2.72); l.add(box(.54, .46, .04), '#ffe6a0', -7.35, .95, 2.77);
    // Masts, sails, ropes
    const MH = 10.4, MB = 9.2, mb = 6.95, mh = -7.4; stick(b, [mh, 0, 0], [mh, MH, 0], .21, WOOD[2], 12, .12); stick(b, [mb, 0, 0], [mb, MB, 0], .19, WOOD[2], 12, .11); stick(b, [L - .6, 1.5, 0], [12.1, 3.9, 0], .15, WOOD[2], 10, .07); for (const [x, y] of [[mh, MH], [mb, MB]]) b.add(ballAt(.17, 12, 8), BRASS, x, y, 0);
    stick(b, [mh, 2.5, 0], [-11.5, 2.9, 0], .1, WOOD[0]); stick(b, [mh, 7.2, 0], [-10.9, 8.7, 0], .09, WOOD[0]); sail(b, [mh - .2, 2.65, 0], [-11.3, 3.05, 0], [-10.8, 8.5, 0], [mh - .2, 7.1, 0], .85, f, 5);
    sail(b, [mb + .25, 1.9, 0], [11.7, 3.8, 0], [mb + .2, 8.8, 0], [mb + .2, 8.8, 0], .8, f, 5); sail(b, [mb - .15, 4.9, 0], [mb - 2.6, 5.3, 0], [mb - .1, 8.6, 0], [mb - .1, 8.6, 0], .3, f, 1);
    for (const [x, h] of [[mh, MH - .5], [mb, MB - .5]]) for (const s of [-1, 1]) for (const d of [-.9, .9]) { const u = (x + d) / L; stick(b, [x, h, 0], wall(u, railing(u), s, -.05), .028, ROPE, 4); } stick(b, [mb, MB - .3, 0], [12, 3.95, 0], .025, ROPE, 4); stick(b, [mh, MH - .3, 0], [-10.9, 8.7, 0], .025, ROPE, 4); stick(b, [-11.5, 2.9, 0], [-9.1, 1.9, 0], .025, ROPE, 4);
    b.add(cyl(.62, .45, .5, 14, true), WOOD[1], mh, 8.6, 0).add(cyl(.45, .45, .06, 14), DARK, mh, 8.38, 0).add(gate(.63, .05, 6, 20), DARK, mh, 8.86, 0, PI / 2);
    barrel(b, 6.4, 0, 1.6); barrel(b, 6.1, 0, -1.7); crate(b, 7.3, 0, .85, .75, .3); b.add(gate(.36, .1, 7, 22), ROPE, 7.6, .1, -.9, PI / 2).add(gate(.3, .1, 7, 22), ROPE, 7.6, .27, -.9, PI / 2); lantern(b, l, L + .5, 3.5, .35); stick(b, [L + .4, 2.6, .3], [L + .5, 3.3, .35], .04, DARK); for (const z of [-2.6, 2.6]) { stick(b, [-8.4, 1.8, z], [-8.4, 2.5, z], .05, DARK); lantern(b, l, -8.4, 2.75, z); }
    // Rudder and beams for the propellers
    b.add(box(1.5, 2.9, .16), f, -9.4, -2.3, 0, 0, 0, .12).add(box(.2, 3.6, .24), DARK, -8.7, -1.9, 0); const pr = []; for (const x of [-5.6, 5.2]) for (const z of [-1, 1]) { const rnd = z * 4.9, y = -3.9; stick(b, wall(x / L, -2.1, z), [x, y, rnd], .14, DARK, 8); b.add(gate(1.3, .14, 8, 40), BRASS, x, y, rnd, PI / 2).add(cyl(.26, .2, .6, 14), DARK, x, y - .05, rnd); for (const w of [0, PI / 2]) b.add(box(2.6, .07, .09), '#59606e', x, y - .22, rnd, 0, w + .4); const k = Builder(); for (let i = 0; i < 4; i++) { const w = i / 4 * TAU; k.add(box(1.05, .05, .32), CLOTH, cos(w) * .62, 0, -sin(w) * .62, .35, w); } const n = k.add(ballAt(.2, 12, 8), BRASS).net(); n.position.set(x, y + .16, rnd); n.castShadow = false; g.add(n); pr.push(n); }
    // Pennants flutter
    const flags = [[mh, MH - .1], [mb, MB - .1]].map(([x, y]) => { const N = 8, geo = new THREE.BufferGeometry(), p = new Float32Array(N * 18); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: f, side: THREE.DoubleSide, roughness: .8 })); m.position.set(x, y, 0); m.frustumCulled = false; m.userData.fine = 1; g.add(m); return t => { const q = i => { const u = i / N, z = sin(t * 6 - u * 6) * .22 * u, h = .34 * (1 - u); return [[-u * 2, .02 + h - u * .1, z], [-u * 2, -h - u * .1, z]]; }; for (let i = 0; i < N; i++) { const [a, c] = q(i), [d, e] = q(i + 1); p.set([...a, ...c, ...d, ...c, ...e, ...d], i * 18); } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); }; }); flags.forEach(x => x(0));
    g.add(D.net(false, { planks: 1 })); return { b, tick(t) { pr.forEach((n, i) => n.rotation.y = t * (i % 2 ? 9 : -9)); flags.forEach((x, i) => x(t + i)); } };
  }

  /* ---------- Map of a subject: big deck, bow at the back (-z) ---------- */
  function outline(all, S) {
    const xm = max(...all.map(o => abs(o.x))) + 6.4, front = max(...all.map(o => o.y)) + 5.5, back = min(...all.map(o => o.y)) - 1, half = z => { if (z > front || z < back - 13) return -1; const s = max(0, (back - z) / 13), h = max(0, (z - front + 7) / 7); return xm * max(0, 1 - s ** 2) ** .8 * (1 - .22 * h ** 2.4); };
    const around = Array.from({ length: S }, (_, i) => { const w = i / S * TAU; let r = 3; while (abs(cos(w) * r) < half(sin(w) * r)) r += .1; return r; }); return Object.assign(around, { bug: back - 13, xm, front });
  }
  const profile = { p: [[0, 0], [.4, 0], [.8, 0], [1, 0], [1.012, -.5], [1.02, -.55], [1.012, -1.4], [1.02, -1.45], [1, -2.4], [1.005, -2.5], [.96, -3.6], [.965, -3.7], [.85, -5.2], [.6, -6.8], [0, -8]], f: () => { const d = ['#b98452'], h = [WOOD[0], WOOD[1]], u = [DARK]; return [d, d, d, [CLOTH], u, h, u, [WOOD[2]], u, h, u, [WOOD[2]], h, u]; }, gone: ['#f3ddb0', '#ecd3a2'] };
  function map(b, group, around, no) {
    const S = around.length, f = COLORFUL[no % 6], l = Builder(), P = (i, a = 0) => { const w = (i % S) / S * TAU, r = around[i % S] + a; return [cos(w) * r, sin(w) * r]; };
    for (let i = 0; i < S; i++) { const [x, z] = P(i, -.25), [u, v] = P(i + 1, -.25), n = max(1, round(hypot(u - x, v - z) / 1.5)); for (const [y, r] of [[.5, .045], [1, .1]]) stick(b, [x, y, z], [u, y, v], r, y > .9 ? DARK : ROPE, 6); for (let k = 0; k < n; k++) b.add(cyl(.07, .1, 1, 8), CLOTH, x + (u - x) * k / n, .5, z + (v - z) * k / n); if (i % 8 === 4) { const [X, Z] = P(i, -.25); b.add(cyl(.09, .12, 1.9, 8), DARK, X, .95, Z); lantern(b, l, X, 2.1, Z); } if (i % 3 === 0) { const [X, Z] = P(i, .28), w = Math.atan2(X, Z); l.add(cyl(.36, .36, .08, 16), '#ffe08e', X, -1.9, Z, PI / 2, 0, -w); b.add(gate(.42, .09, 7, 22), BRASS, X, -1.9, Z, 0, w); } }
    // Foremast with square sails, bowsprit
    const z = around.bug + 7.5; stick(b, [0, 0, z], [0, 17, z], .42, WOOD[2], 14, .22); b.add(ballAt(.34, 14, 10), BRASS, 0, 17.1, z); for (const [y, h, w] of [[3.4, 5.6, 7.4], [9.6, 4.6, 5.6]]) { for (const q of [y, y + h]) stick(b, [-w - .5, q, z + .3], [w + .5, q, z + .3], .16, WOOD[0], 10); sail(b, [-w, y + .1, z + .3], [w, y + .1, z + .3], [w * .9, y + h - .1, z + .3], [-w * .9, y + h - .1, z + .3], -1.7, f, 5); } for (const s of [-1, 1]) for (const d of [0, 1.6, 3.2]) stick(b, [0, 15.5, z], [s * 6.2, 1, z + 3.4 + d], .045, ROPE, 5); stick(b, [0, .6, around.bug + 1], [0, 4.6, around.bug - 7], .34, WOOD[2], 12, .14); stick(b, [0, 16, z], [0, 4.6, around.bug - 7], .045, ROPE, 5);
    // Cloth wings on both sides
    for (const s of [-1, 1]) for (const rnd of [-3, 6]) { const R = 5, T = Array.from({ length: R }, (_, i) => { const w = -.75 + i * .38, r = 9.5 - abs(i - 1.5) * .9; return [s * (around.xm - .4 + cos(w) * r), -1.2 + cos(w) * 1.6, rnd + sin(w) * r]; }), A = [s * (around.xm - .5), -1.5, rnd]; T.forEach(t => stick(b, A, t, .15, DARK, 8, .07)); for (let i = 0; i < R - 1; i++) sail(b, A, T[i], T[i + 1], A, .0, f, 3, [0, 1, 0]); }
    const n = l.net(true); n.raycast = () => {}; group.add(n);
  }
  // Things standing around on the deck
  function decor(b, x, z, u) { const y = .02; if (u < .3) pot(b, x, y, z, zw(.95, 1.5)); else if (u < .48) { barrel(b, x, y, z); if (u < .4) barrel(b, x + .78, y, z + .2); } else if (u < .64) { crate(b, x, y, z, 1, zw(0, 1)); if (u < .57) crate(b, x + .1, y + 1, z, .7, zw(0, 1)); } else if (u < .74) for (let i = 0; i < 3; i++) b.add(gate(.5 - i * .06, .11, 7, 24), ROPE, x, .12 + i * .17, z, PI / 2); else if (u < .9) { b.add(box(1.7, .4, .7), '#8d5832', x, .22, z).add(box(1.55, .1, .55), '#4a3020', x, .42, z); for (let i = 0; i < 7; i++) { const X = x - .66 + i * .22, h = .72 + (i * 5 % 3) * .1; b.add(cyl(.02, .02, h - .4, 4), '#3f9b4e', X, h / 2 + .2, z).add(ballAt(.11, 8, 6), ['#ff6f91', '#ffd02e', '#ffffff', '#b78bff'][i % 4], X, h, z + (i % 2 - .5) * .2).add(ballAt(.045, 6, 5), '#f0a21c', X, h + .07, z + (i % 2 - .5) * .2 + .08); } } else { for (let i = 0; i < 3; i++) stick(b, [x + cos(i * 2.1) * .5, 0, z + sin(i * 2.1) * .5], [x, 1.25, z], .05, WOOD[0]); stick(b, [x - .6, 1.05, z - .1], [x + .75, 1.75, z + .15], .13, BRASS, 14, .19); } }
  // small balloons in the distance
  const balloon = (b, x, y, z, s, i) => { b.add(ballAt(s, 16, 12), COLORFUL[i % 6], x, y, z, 0, 0, 0, 1, 1.12, 1).add(ballAt(s * 1.01, 16, 12), CLOTH, x, y, z, 0, 0, 0, .55, 1.12, 1.005).add(cone(s * .62, s * .8, 14), COLORFUL[i % 6], x, y - s * 1.12, z, PI).add(box(s * .5, s * .36, s * .5), '#a66c40', x, y - s * 2, z); for (const u of [-1, 1]) for (const v of [-1, 1]) stick(b, [x + u * s * .22, y - s * 1.85, z + v * s * .22], [x + u * s * .3, y - s * 1.2, z + v * s * .3], .02, ROPE, 4); };
  return { garden, ship, outline, profile, map, decor, balloon, rim: b => b.add(gate(6.35, .2, 8, 60), '#8d5832', 0, .02, 0, PI / 2) };
};
