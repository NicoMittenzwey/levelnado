// Detailstufen: je aelter die Kinder, desto feiner die Welt. 0 Unterwasser (einfach), 1 Inselwelt, 2 Himmel, 3 Weltall.
// welt.js und figur.js bauen weiter aus einfachen Grundformen. Hier werden sie beim Zusammensetzen verfeinert: mehr Flaechen, runde Kanten, weiches Licht, feine Oberflaechen.
window.FEIN = ({ THREE }) => {
  const { sin, cos, PI, min, max, abs, floor, round, hypot } = Math, STUFEN = { tiefsee: 0, meer: 1, himmel: 2, weltall: 3 };
  const klein = min(screen.width, screen.height) < 600; // Handy: weniger Flaechen, sieht man dort nicht
  const F = { klein, stufe: 0, laub: true, rund: true, setze(art) { F.stufe = STUFEN[art] ?? 0; } };
  const speicher = new Map(), merk = (k, f) => { let g = speicher.get(k); if (!g) { if (speicher.size > 900) speicher.clear(); speicher.set(k, g = f()); } return g; };
  // weiches Rauschen, gleiche Stelle = gleicher Wert
  const h3 = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - floor(s); }, w = t => t * t * (3 - 2 * t), mi = (a, b, t) => a + (b - a) * t;
  const rausch = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), a = w(x - i), b = w(y - j), c = w(z - k), e = d => mi(mi(h3(i, j, k + d), h3(i + 1, j, k + d), a), mi(h3(i, j + 1, k + d), h3(i + 1, j + 1, k + d), a), b); return mi(e(0), e(1), c) * 2 - 1; };
  const roh = (p, n) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); if (n) g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n), 3)); return g; };

  // Quader mit gebrochenen, weich schattierten Kanten
  function kasten(a, b, c, f) {
    const X = a / 2, Y = b / 2, Z = c / 2, p = [], n = [], S = [-1, 1], N = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], D = [X, Y, Z];
    const ecke = (s, ax) => D.map((d, i) => s[i] * (i === ax ? d : d - f)), tri = (P, M, soll) => { const [u, v, q] = P, e = [v[0] - u[0], v[1] - u[1], v[2] - u[2]], g = [q[0] - u[0], q[1] - u[1], q[2] - u[2]], k = (e[1] * g[2] - e[2] * g[1]) * soll[0] + (e[2] * g[0] - e[0] * g[2]) * soll[1] + (e[0] * g[1] - e[1] * g[0]) * soll[2]; for (const i of k > 0 ? [0, 1, 2] : [0, 2, 1]) { p.push(...P[i]); n.push(...M[i]); } };
    const nor = (s, ax) => N[ax].map(v => v * s[ax]);
    for (let ax = 0; ax < 3; ax++) { const u = (ax + 1) % 3, v = (ax + 2) % 3; for (const s of S) { const q = (i, j) => { const e = [0, 0, 0]; e[ax] = s; e[u] = i; e[v] = j; return e; }, E = [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)], P = E.map(e => ecke(e, ax)), M = nor(E[0], ax); tri([P[0], P[1], P[2]], [M, M, M], M); tri([P[0], P[2], P[3]], [M, M, M], M); }
      for (const s of S) for (const t of S) { const e = i => { const r = [0, 0, 0]; r[ax] = i; r[u] = s; r[v] = t; return r; }, A = e(-1), B = e(1), a1 = ecke(A, u), a2 = ecke(A, v), b1 = ecke(B, u), b2 = ecke(B, v), nu = nor(A, u), nv = nor(A, v), so = nu.map((k, i) => k + nv[i]); tri([a1, b1, b2], [nu, nu, nv], so); tri([a1, b2, a2], [nu, nv, nv], so); } }
    for (const i of S) for (const j of S) for (const k of S) { const s = [i, j, k]; tri([ecke(s, 0), ecke(s, 1), ecke(s, 2)], [nor(s, 0), nor(s, 1), nor(s, 2)], s); }
    return roh(p, n);
  }
  // Kugel aus gleichmaessigen Dreiecken, mit Beulen: Felsen, Wolken, Blattwerk
  function beule(r, fein, staerke, takt, weich = true) {
    const g = new THREE.IcosahedronGeometry(1, fein), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = r * (1 + rausch(x * takt + 7, y * takt + 3, z * takt) * staerke + rausch(x * takt * 2.3, y * takt * 2.3, z * takt * 2.3 + 9) * staerke * .5); p.setXYZ(i, x * d, y * d, z * d); }
    const a = p.array; return roh(a, normalen(a, weich ? -.2 : .8));
  }
  // Normalen ueber gleiche Punkte mitteln, scharfe Kanten (Winkel ueber grenze) bleiben
  function normalen(p, grenze = .55, farben) {
    const n = p.length / 9, fn = new Float32Array(n * 3), O = new Map(), key = i => round(p[i] * 500) + ',' + round(p[i + 1] * 500) + ',' + round(p[i + 2] * 500), K = [];
    for (let f = 0; f < n; f++) { const o = f * 9, ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2]; fn[f * 3] = ay * bz - az * by; fn[f * 3 + 1] = az * bx - ax * bz; fn[f * 3 + 2] = ax * by - ay * bx; for (let k = 0; k < 3; k++) { const s = key(o + k * 3); K.push(s); let l = O.get(s); if (!l) O.set(s, l = []); l.push(f); } }
    const r = new Float32Array(p.length), c = farben && new Float32Array(p.length);
    K.forEach((s, v) => { const f = floor(v / 3) * 3, x = fn[f], y = fn[f + 1], z = fn[f + 2], L = hypot(x, y, z) || 1; let X = 0, Y = 0, Z = 0, a = 0, b = 0, d = 0, m = 0; for (const q of O.get(s)) { const i = q * 3, l = hypot(fn[i], fn[i + 1], fn[i + 2]) || 1; if ((fn[i] * x + fn[i + 1] * y + fn[i + 2] * z) / l / L < grenze) continue; X += fn[i]; Y += fn[i + 1]; Z += fn[i + 2]; if (c) { a += farben[q * 9]; b += farben[q * 9 + 1]; d += farben[q * 9 + 2]; m++; } } const l = hypot(X, Y, Z) || 1; r[v * 3] = X / l; r[v * 3 + 1] = Y / l; r[v * 3 + 2] = Z / l; if (c) { const e = v * 3; c[e] = m ? a / m : farben[e]; c[e + 1] = m ? b / m : farben[e + 1]; c[e + 2] = m ? d / m : farben[e + 2]; } });
    return c ? [r, c] : r;
  }
  // glatt = true: nur glaetten, nichts aufrauen (Decks der Raumstationen)
  F.glatt = false;
  // Gelaende: jedes Dreieck vierteln und die Haenge aufrauen. farben je Ecke
  function gelaende(p, c, mal) {
    let [n, f] = normalen(p, .45, c);
    for (let it = 0; it < mal; it++) {
      const P = [], N = [], C = []; for (let o = 0; o < p.length; o += 9) { const v = [0, 3, 6].map(k => [p, n, f].map(a => [a[o + k], a[o + k + 1], a[o + k + 2]])), m = (a, b) => a.map((q, j) => q.map((x, i) => (x + b[j][i]) / 2)), A = m(v[0], v[1]), B = m(v[1], v[2]), D = m(v[2], v[0]); for (const t of [[v[0], A, D], [A, v[1], B], [D, B, v[2]], [A, B, D]]) for (const e of t) { P.push(...e[0]); N.push(...e[1]); C.push(...e[2]); } } p = P; n = N; f = C;
    }
    if (F.glatt) return [p, n, f]; p = Float32Array.from(p); // Verschiebung haengt nur am Ort, damit benachbarte Streifen zusammenpassen. Oberseite (y um 0) bleibt eben
    for (let i = 0; i < p.length; i += 3) { const [x, y, z] = [p[i], p[i + 1], p[i + 2]].map(q => round(q * 200) / 200), t = min(1, max(0, (-y - .06) / .8)); if (!t) continue; const l = hypot(x, z) || 1, d = (rausch(x * .8, y * .8, z * .8) + rausch(x * 2.1, y * 2.1, z * 2.1) * .55) * t * (F.stufe > 1 ? .5 : .28); p[i] += x / l * d; p[i + 1] += d * .3; p[i + 2] += z / l * d; }
    return [p, normalen(p, .35), f];
  }

  // Formen, die schon in der richtigen Feinheit gebaut sind, nicht noch einmal verfeinern
  F.genau = f => (...a) => { const g = f(...a); if (g.type !== 'BoxGeometry') g.userData.genau = true; return g; };
  const hsl = { h: 0, s: 0, l: 0 }, farbe = new THREE.Color(), gruen = f => { farbe.set(f).getHSL(hsl); return hsl.h > .2 && hsl.h < .47 && hsl.s > .2; };
  // Blattwerk: beulige Krone mit vielen kleinen Blaettern
  function krone(r) {
    const k = beule(r * .92, r > .5 ? 3 : 2, .16, 2.4), p = [...k.attributes.position.array], n = [...k.attributes.normal.array], Z = floor(F.stufe > 1 ? min(klein ? 110 : 200, 50 + r * 90) : min(90, 25 + r * 45)), a = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3();
    for (let i = 0; i < Z; i++) { const y = 1 - (i + .5) / Z * 2, q = Math.sqrt(1 - y * y), v = i * 2.39996; a.set(cos(v) * q, y, sin(v) * q); const d = r * (.93 + h3(i, 1, 2) * .16), g = min(.17, r * .1 + .05); t.set(h3(i, 4, 1) - .5, h3(i, 5, 1) - .2, h3(i, 6, 1) - .5).cross(a).normalize(); b.crossVectors(a, t); const P = [[-.5, 0], [.5, 0], [0, 1.9]].map(([u, w2]) => [0, 1, 2].map(j => { const e = ['x', 'y', 'z'][j]; return a[e] * (d + w2 * g * .55) + t[e] * u * g + b[e] * w2 * g; })); p.push(...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[1]); for (let j = 0; j < 6; j++) n.push(a.x, a.y, a.z); }
    return roh(p, n);
  }
  // Tauscht eine Grundform gegen ihre feine Fassung. s = Massstab, f = Farbe
  function form(g, s = 1, f) {
    const S = F.stufe, q = g.parameters, T = g.type; if (!S || !q || g.userData.genau) return g; const m = [1, 1.6, 2, 2.2][S] * (klein ? .8 : 1), zahl = (n, r, u = 1) => round(min(48, max(n, min(n * m, 8 + r * s * (klein ? 16 : 24) * u)) ));
    const k = [T, S, F.laub, F.rund, s.toFixed(1), ...Object.values(q).map(x => typeof x === 'number' ? x.toFixed(3) : x)].join();
    if (T === 'BoxGeometry') { const kl = min(q.width, q.height, q.depth); if (kl * s < .05) return g; return merk(k, () => kasten(q.width, q.height, q.depth, min(kl * .24, (S > 2 ? .05 : .075) / s))); }
    if (T === 'IcosahedronGeometry') {
      const r = q.radius, gr = typeof f === 'string' && F.laub && gruen(f); if (r * s < .1) return q.detail ? g : merk(k, () => new THREE.IcosahedronGeometry(r, 1).toNonIndexed());
      if (gr && r * s > 1.7) return merk(k + 'h', () => beule(r, 5, .12, 2.2)); if (gr && r * s > .3) return merk(k + 'l', () => krone(r)); if (!q.detail) return F.laub ? merk(k + 's', () => beule(r, r * s > .3 ? S > 1 ? 4 : 3 : 1, .2, 1.5, false)) : g;
      return merk(k, () => new THREE.IcosahedronGeometry(r, r * s < .35 ? 3 : [0, 4, 5, 6][S]));
    }
    if (T === 'SphereGeometry') return merk(k, () => new THREE.SphereGeometry(q.radius, max(3, round(zahl(q.widthSegments, q.radius) * (q.phiLength < 1 ? .5 : 1))), zahl(q.heightSegments, q.radius, .7), q.phiStart, q.phiLength, q.thetaStart, q.thetaLength));
    if (T === 'TorusGeometry') return merk(k, () => new THREE.TorusGeometry(q.radius, q.tube, min(12, max(q.radialSegments, round(5 + S + q.tube * s * 14))), min(72, round(q.tubularSegments * m)), q.arc));
    const c = T === 'ConeGeometry', r = c ? q.radius : max(q.radiusTop, q.radiusBottom);
    if (c || T === 'CylinderGeometry') { if (q.radialSegments < 9 && q.thetaLength > 6 && (!F.rund || q.radialSegments < 5 || q.radialSegments === 6 && r * s > 1.4 || c && r * s > .8)) return merk(k, () => { const e = (g.index ? g.toNonIndexed() : g.clone()); e.computeVertexNormals(); return e; }); const n = zahl(q.radialSegments, r, q.thetaLength < 1 ? .4 : 1); return merk(k, () => c ? new THREE.ConeGeometry(q.radius, q.height, n, 1, q.openEnded, q.thetaStart, q.thetaLength) : new THREE.CylinderGeometry(q.radiusTop, q.radiusBottom, q.height, n, 1, q.openEnded, q.thetaStart, q.thetaLength)); }
    return g;
  }

  /* ---------- Oberflaechen: feine Koernung, im Weltall Metall und Bodenplatten ---------- */
  const RAUSCH = `float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vr(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  function stoff({ metall = 0, platten = 0, planken = 0, korn = 1, rau } = {}) {
    const S = F.stufe, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rau ?? (metall ? .42 : .78), metalness: metall }), amt = [0, .1, .2, .13][S] * korn;
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOrt;varying vec3 vAuf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOrt=position;vAuf=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOrt;varying vec3 vAuf;\n' + RAUSCH).replace('#include <color_fragment>', `#include <color_fragment>
float ko=vr(vOrt*3.1)*.5+vr(vOrt*9.)*.3+vr(vOrt*27.)*.2;diffuseColor.rgb*=1.+(ko-.5)*${(amt * 2.6).toFixed(3)};float rz=ko;
${platten ? `if(vAuf.y>.8&&vOrt.y<.13){vec2 g=vOrt.xz/3.4;g.x+=step(1.,mod(floor(g.y),2.))*.5;vec2 z=floor(g),q=fract(g);float hz=h31(vec3(z,3.));vec2 kl=hz>.45?fract(q*vec2(hz>.72?2.:1.,2.)):q;float w=(fwidth(vOrt.x)+fwidth(vOrt.z))*.6+.012;vec2 d1=min(q,1.-q)*3.4,d2=min(kl,1.-kl)*1.7;float f1=smoothstep(w,w*2.2,min(d1.x,d1.y)),f2=smoothstep(w*.7,w*1.6,min(d2.x,d2.y));
diffuseColor.rgb*=.9+hz*.2;diffuseColor.rgb*=mix(.55,1.,f1)*mix(.8,1.,f2);vec2 nt=abs(abs(q-.5)-.455)*3.4;diffuseColor.rgb*=1.+.5*(1.-smoothstep(.02,.045,length(nt)));if(hz>.955){float st=step(.5,fract((vOrt.x+vOrt.z)*1.6));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.05,.055,.08),vec3(.75,.42,.04),st),.8*f1*step(d1.y,.42));}rz=hz;}` : ''}${planken ? `if(vAuf.y>.8&&vOrt.y<.012){vec2 g=${planken === 1 ? 'vOrt.zx' : 'vOrt.xz'}/vec2(.62,4.6);float n=floor(g.x);g.y+=h31(vec3(n,1.,7.));float q=fract(g.x),e=fract(g.y),hz=h31(vec3(n,floor(g.y),5.)),w=(fwidth(vOrt.x)+fwidth(vOrt.z))*.6+.012;float f1=smoothstep(w*.6,w*1.7,min(q,1.-q)*.62),f2=smoothstep(w*.6,w*1.7,min(e,1.-e)*4.6);float ma=vr(vec3(g.x*9.,g.y*2.2,hz*9.))*.6+vr(vec3(g.x*26.,g.y*5.,hz*9.))*.4;diffuseColor.rgb*=(.8+hz*.36)*(.84+ma*.32)*mix(.5,1.,f1*f2);}` : ''}`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(rz-.5)*.35,.08,1.);');
    }; m.customProgramCacheKey = () => `fein${S}${metall}${platten}${korn}${planken}`; return m;
  }
  // Farben: im Weltall weniger bonbonbunt
  const daempfe = c => { if (F.stufe < 2) return c; const g = c.r * .3 + c.g * .59 + c.b * .11, u = F.stufe > 2 ? .24 : .07; c.r = mi(c.r, g, u); c.g = mi(c.g, g, u); c.b = mi(c.b, g, u); return c; };
  // Einzelne bewegte Teile (nicht ueber Bau gebaut) nachtraeglich verfeinern
  function verfeinere(gruppe) {
    if (!F.stufe) return; gruppe.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.userData.fein || o.geometry.attributes.color) return; o.userData.fein = 1; const g = o.geometry; if (g.parameters && g.type !== 'BoxGeometry' && g.type !== 'ExtrudeGeometry') { const ur = g.parameters, frisch = { SphereGeometry: 1, TorusGeometry: 1, ConeGeometry: 1, CylinderGeometry: 1, IcosahedronGeometry: 1 }[g.type]; if (frisch) { const n = form(g, max(o.scale.x, o.scale.y, .01)), v = new THREE[g.type](...Object.values(ur)).attributes.position.array, a = g.attributes.position.array; if (n !== g && v[0] === a[0] && v[1] === a[1] && v[2] === a[2]) o.geometry = n.clone(); if (o.material.flatShading) { o.material.flatShading = false; o.material.needsUpdate = true; } } } });
  }
  // Grashalme als einzelne Dreiecke. stellen: Anzahl, ort(): [x, y, z] oder null
  function gras(bau, zahl, ort, toene, hoch = .34) {
    const p = [], n = [], c = []; for (let i = 0; i < zahl; i++) { const o = ort(); if (!o) continue; for (let k = 0; k < 5; k++) { const w = h3(i, k, 1) * 6.28, x = o[0] + (h3(i, k, 2) - .5) * .3, z = o[2] + (h3(i, k, 3) - .5) * .3, h = hoch * (.55 + h3(i, k, 4) * .7), a = cos(w) * .035, b = sin(w) * .035, l = (h3(i, k, 5) - .5) * h * .8, L = (h3(i, k, 6) - .5) * h * .8, A = [x - a, o[1], z - b], B = [x + a, o[1], z + b], C = [x + l, o[1] + h, z + L]; p.push(...A, ...B, ...C, ...A, ...C, ...B); farbe.set(toene[floor(h3(i, k, 7) * toene.length)]); const u = [farbe.r * .8, farbe.g * .8, farbe.b * .8], t = [min(1, farbe.r * 1.25), min(1, farbe.g * 1.2), farbe.b]; c.push(...u, ...u, ...t, ...u, ...t, ...u); for (let j = 0; j < 6; j++) n.push(0, 1, 0); } }
    bau.fertig(p, n, c);
  }
  return Object.assign(F, { form, stoff, daempfe, verfeinere, gelaende, normalen, beule, rausch, gras, gruen, kasten, roh, RAUSCH });
};
