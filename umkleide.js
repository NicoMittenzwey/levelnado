// Umkleide: Figur und Pets waehlen, Dinge anprobieren und gegen Punkte holen. Dinge fuer die Figur stehen in figur.js (LADEN), Pets und ihre Dinge in pets.js (PETS).
window.Umkleide = (() => {
  const { $, w, el, knopf } = LN, { profil, sichere } = Portal, frei = (r, d) => !d.preis || profil.k.includes(`${r.id}.${d.id}`), ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let offen = false, erst = false, regal = LADEN.regale[0], probe = null, wahl = null, V = null, zeit = 0, tanzt = 0, dreh = .35, zug = null, pets = false, tier = null;
  const S = () => TEXTE[LN.sp];
  // Im Pet-Bereich gibt es eigene Regale: zuerst die Pets selbst, dann ihre Dinge. meins(id) = Daten des eigenen Pets
  const TIERE = { id: 'pet', name: { de: 'Pets', en: 'Pets' }, dinge: PETS.arten }, regale = () => pets ? [TIERE, ...PETS.regale] : LADEN.regale, meins = id => profil.t[id], keins = () => !Object.keys(profil.t).length;
  const tierProbe = () => ({ id: tier, ...PETS.start(), ...meins(tier) }), gehoert = (r, d) => r === TIERE ? !!meins(d.id) : frei(r, d), an = d => regal === TIERE ? d.id === tier : probe[pets ? regal.feld : regal.id] === d.id;
  const baue = p => pets ? Welt.petbau.baue(p) : Welt.bau.baue(p);

  // Eigene kleine 3D-Buehne. Dieselbe Zeichenflaeche malt auch die Bildchen im Regal.
  function buehne() {
    if (V || !Welt.ok) return V; const canvas = $('buehne'), r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const szene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(30, 1, .1, 50), sonne = new THREE.DirectionalLight('#fff4e0', 2.8), podest = new THREE.Group(); sonne.position.set(-4, 8, 7); sonne.castShadow = true; sonne.shadow.mapSize.set(1024, 1024); sonne.shadow.normalBias = .03; Object.assign(sonne.shadow.camera, { left: -3, right: 3, top: 4, bottom: -3 });
    szene.add(sonne, new THREE.HemisphereLight('#dff1ff', '#8a6a7a', 1.7), podest);
    for (const [o, u, h, y, f] of [[1.7, 1.8, .3, -.15, '#fffaf0'], [2.05, 2.2, .3, -.45, '#ffc21f']]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(o, u, h, 28), new THREE.MeshStandardMaterial({ color: f, flatShading: true })); m.position.y = y; m.receiveShadow = true; podest.add(m); }
    canvas.onpointerdown = e => { zug = { x: e.clientX, d: dreh, weg: 0 }; canvas.setPointerCapture(e.pointerId); }; canvas.onpointermove = e => { if (zug) { zug.weg = Math.abs(e.clientX - zug.x); dreh = zug.d + (e.clientX - zug.x) * .012; } }; canvas.onpointerup = canvas.onpointercancel = () => { if (zug?.weg < 6) tanzt = zeit; zug = null; };
    return V = { r, szene, kamera, podest, canvas, fig: null };
  }
  const anziehen = () => { if (!buehne()) return; const all = Welt.art?.() === 'weltall'; V.podest.children.forEach((m, i) => { m.material.color.set(all ? ['#5c6a92', '#e6ebf4'][i] : ['#fffaf0', '#ffc21f'][i]); m.material.flatShading = !all; m.material.needsUpdate = true; }); if (V.fig) { V.szene.remove(V.fig.g); V.fig.g.traverse(o => o.geometry?.dispose()); } V.fig = baue(probe); if (pets) V.fig.g.scale.setScalar(1.45); V.szene.add(V.fig.g); };
  let letzte = 0;
  function bild(j) {
    if (!offen || !V) return; requestAnimationFrame(bild); const dt = Math.min(.05, (j - letzte) / 1000 || 0); letzte = j; if (!ruhig) zeit += dt; if (warte.length) malBild();
    const b = V.canvas.clientWidth, h = V.canvas.clientHeight; if (!b || !h) return; V.r.setPixelRatio(Math.min(devicePixelRatio, 2)); V.r.setSize(b, h, false);
    const d = Math.max(8.2, 4.9 / (2 * Math.tan(Math.PI / 12) * b / h)); V.kamera.aspect = b / h; V.kamera.updateProjectionMatrix(); V.kamera.position.set(0, 2.5, d); V.kamera.lookAt(0, 1.38, 0);
    const t = zeit - tanzt; V.podest.visible = true; V.fig.g.rotation.y = dreh; if (pets) V.fig.tick(zeit, false, t < 1.6 && !ruhig ? 'cheer' : ''); else V.fig.tick(regal.id === 'tanz' || t < 3.5 ? t : zeit, false, (regal.id === 'tanz' || t < 3.5) && !ruhig && probe.tanz); V.r.render(V.szene, V.kamera);
  }
  // Bildchen: ein Ding pro Bild, damit nichts ruckelt
  let warte = [];
  function malBild() {
    if (pets) return malPet();
    const { ziel, r, d } = warte.shift(); if (!ziel.isConnected) return; const a = { ...LADEN.start, ruecken: 'ohne', hut: 'ohne', haut: probe.haut, haar: probe.haar, haarfarbe: probe.haarfarbe, ...(r.id !== 'figur' && { figur: probe.figur }), [r.id]: d.id }, f = Welt.bau.baue(a), N = 180;
    V.szene.remove(V.fig.g); V.szene.add(f.g); V.podest.visible = false; f.g.rotation.y = r.id === 'ruecken' ? 2.5 : .4; f.tick(r.id === 'tanz' ? { winken: .5, flummi: .07, kreisel: .07, welle: .3, automat: .4, kopfstand: .1 }[d.id] : 0, false, r.id === 'tanz' && d.id);
    V.r.setPixelRatio(1); V.r.setSize(N, N, false); V.kamera.aspect = 1; V.kamera.updateProjectionMatrix(); const kopf = r.id === 'hut' || r.id === 'figur'; V.kamera.position.set(0, kopf ? 2.5 : 1.6, kopf ? 4.6 : 6); V.kamera.lookAt(0, kopf ? 2.2 : 1.35, 0); V.r.render(V.szene, V.kamera);
    ziel.width = ziel.height = N; ziel.getContext('2d').drawImage(V.canvas, 0, 0); V.szene.remove(f.g); f.g.traverse(o => o.geometry?.dispose()); V.szene.add(V.fig.g);
  }

  function malPet() {
    const { ziel, r, d } = warte.shift(); if (!ziel.isConnected) return; const p = r === TIERE ? { ...PETS.start(), ...meins(d.id), id: d.id } : { ...probe, [r.feld]: d.id }, f = baue(p), N = 180, nah = r.id === 'pschmuck' || r.id === 'pding';
    V.szene.remove(V.fig.g); V.szene.add(f.g); V.podest.visible = false; f.g.rotation.y = r.id === 'pding' ? .1 : .45; f.g.scale.setScalar(1.55 / Math.max(1.1, f.hoch) * (nah ? 1.15 : 1)); f.tick(.4, false, '');
    V.r.setPixelRatio(1); V.r.setSize(N, N, false); V.kamera.aspect = 1; V.kamera.updateProjectionMatrix(); V.kamera.position.set(0, nah ? 1.3 : 1.15, nah ? 4.1 : 4.7); V.kamera.lookAt(0, nah ? 1.02 : .82, 0); V.r.render(V.szene, V.kamera);
    ziel.width = ziel.height = N; ziel.getContext('2d').drawImage(V.canvas, 0, 0); V.szene.remove(f.g); f.g.traverse(o => o.geometry?.dispose()); V.szene.add(V.fig.g);
  }

  // Tafel ueber den Regalen: Level, Hochleveln, mitnehmen, Name
  function zeichnePet() {
    const s = S(), k = $('uPet'); k.hidden = !pets || regal !== TIERE; $('uName').hidden = pets; if (!pets) return; const m = meins(tier), art = PETS.finde(tier), l = m?.l || 1; k.className = m ? '' : 'neu';
    const titel = el('div', '', 'wer'); titel.append(el('b', PETS.name(tier, l)), el('span', `${w(art.art)}${m ? ' - ' + s.pLevel(l) : ''}`)); k.replaceChildren(titel); if (!m) { k.append(el('p', keins() ? s.pErstes : s.pVorher)); return; }
    const b = el('div', '', 'level'); b.setAttribute('role', 'img'); b.setAttribute('aria-label', s.pLevel(l) + ' / ' + PETS.MAX); for (let i = 1; i <= PETS.MAX; i++) b.append(el('i', '', (i <= l ? 'an' : '') + (PETS.STUFEN.includes(i) && i > 1 ? ' wandel' : ''))); k.append(b);
    const kraft = Portal.kraft(), preis = PETS.preis(l), hoch = knopf('', 'hoch', leveln), wandel = PETS.STUFEN.find(x => x > l), z = el('div', '', 'tun'); hoch.innerHTML = STERN + '<span></span>'; hoch.lastChild.textContent = l >= PETS.MAX ? s.pMax : kraft < preis ? s.pFehlt(preis - kraft) : s.pHoch(l + 1, preis); hoch.disabled = l >= PETS.MAX || kraft < preis;
    const mit = knopf(s.pMit, 'mit', () => { const i = profil.m.indexOf(tier); if (i >= 0) profil.m.splice(i, 1); else if (profil.m.length >= PETS.AKTIV) return LN.melde(s.pVoll(PETS.AKTIV)); else profil.m.push(tier); fertig(); zeichne(); }); mit.setAttribute('aria-pressed', profil.m.includes(tier)); z.append(hoch, mit); k.append(z);
    k.append(el('p', s.pKraft(kraft) + (wandel ? ' ' + s.pWandel(wandel) : ''))); const n = el('input'); n.id = 'uPetName'; n.maxLength = 12; n.autocomplete = 'off'; n.spellcheck = false; n.value = m.n || ''; n.placeholder = PETS.name(tier, l); n.setAttribute('aria-label', s.pName); n.enterKeyHint = 'done'; n.oninput = () => { m.n = n.value.replace(/\s+/g, ' ').trimStart(); sichere(); }; n.onkeydown = e => { if (e.key === 'Enter') n.blur(); }; const L = el('label', s.pName); L.htmlFor = n.id; const zn = el('div', '', 'name'); zn.append(L, n); k.append(zn);
  }
  const STERN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1.500 3.200 6.900 7.500.9-5.500 5.200 1.400 7.500L12 18.300 5.400 22l1.400-7.500L1.300 9.300l7.500-.9z"/></svg>';
  // Sterne bleiben am Level. Hier wird nur die Kraft verteilt, die jeder Stern einmal gibt.
  function leveln() {
    const m = meins(tier); if (!m || m.l >= PETS.MAX || Portal.kraft() < PETS.preis(m.l)) return; const vor = PETS.name(tier, m.l); m.l++; const nach = PETS.name(tier, m.l); probe = tierProbe(); fertig(); tanzt = zeit; dreh = .35;
    const c = $('buehne'); c.classList.remove('glanz'); void c.offsetWidth; c.classList.add('glanz'); LN.melde(vor === nach ? S().pJetzt(m.n || nach, m.l) : S().pNeu(vor, nach)); zeichne();
  }

  function zeichne() {
    if (!offen) return; const s = S(); $('uTitel').textContent = pets ? erst ? s.pWahl : s.pets : erst ? s.werBistDu : s.laden; $('uArt').hidden = erst; [...$('uArt').children].forEach((b, i) => b.setAttribute('aria-pressed', pets === !!i)); $('uTafel').classList.toggle('pets', pets); zeichnePet(); $('uPunkte').textContent = profil.p; $('uPunkte').parentNode.hidden = erst; $('uFertig').textContent = erst ? s.los : s.fertig;
    $('uRegale').hidden = erst; $('uRegale').replaceChildren(...regale().map(r => { const b = knopf(w(r.name), '', () => { if (pets && r !== TIERE && !meins(tier)) tier = profil.m[0] || Object.keys(profil.t)[0]; regal = r; probe = pets ? tierProbe() : { ...profil.a }; wahl = null; dreh = r.id === 'ruecken' ? 2.5 : .35; tanzt = zeit - (r.id === 'tanz' ? 0 : 99); anziehen(); zeichne(); }); b.setAttribute('aria-pressed', r === regal); b.disabled = pets && r !== TIERE && keins(); return b; }));
    warte = []; $('uTitel').textContent = pets && !erst && regal !== TIERE ? s.pFuer(meins(tier).n || PETS.name(tier, meins(tier).l)) : $('uTitel').textContent; $('uDinge').replaceChildren(...regal.dinge.filter(d => !erst || pets || !d.preis).map(d => {
      const b = knopf('', '', () => nimm(d)), c = el('canvas'), da = gehoert(regal, d), m = regal === TIERE && meins(d.id); b.dataset.id = d.id; b.setAttribute('aria-pressed', an(d)); b.append(c, el('b', m ? m.n || PETS.name(d.id, m.l) : w(d.name))); if (d.text) b.append(el('small', w(d.text)));
      if (m) b.append(el('span', s.pLevel(m.l), profil.m.includes(d.id) ? 'meins' : 'meins daheim')); else if (!da && regal === TIERE && keins()) b.append(el('span', s.pGeschenk, 'meins')); else if (!da) { const p = el('span', String(d.preis), 'preis'); p.setAttribute('aria-label', s.punkte(d.preis)); b.append(p); } else if (d.preis) b.append(el('span', s.gehoert, 'meins')); if (buehne()) warte.push({ ziel: c, r: regal, d }); return b;
    }));
    const m = $('uMensch'); m.hidden = pets || regal.id !== 'figur' || probe.figur !== 'mensch';
    if (!m.hidden) m.replaceChildren(...['haut', 'haar', 'haarfarbe'].map(k => { const z = el('div', '', 'zeile'); z.append(el('span', s[k])); LADEN[k].forEach((v, i) => { const wert = k === 'haar' ? v : i, b = knopf(k === 'haar' ? s.haare[v] : '', k === 'haar' ? 'wort' : 'farbe', () => { probe[k] = profil.a[k] = wert; fertig(); zeichne(); }); if (k !== 'haar') { b.style.background = v; b.setAttribute('aria-label', `${s[k]} ${i + 1}`); } b.setAttribute('aria-pressed', probe[k] === wert); z.append(b); }); return z; }));
    knopfKauf();
  }
  function knopfKauf() { const s = S(), b = $('uKauf'), d = wahl; b.hidden = !d; $('uHinweis').textContent = pets ? '' : erst ? s.geschenk(Portal.GESCHENK) : ''; $('uMit').hidden = pets && erst; $('uMit').textContent = erst ? s.habCode : s.mitnehmen; if (pets && erst) b.hidden = true; if (!d) return; if (pets && regal === TIERE && keins()) { b.disabled = false; b.textContent = s.pNimm; return; } const fehlt = d.preis - profil.p; b.disabled = fehlt > 0; b.textContent = fehlt > 0 ? s.fehlen(fehlt) : s.kaufen(d.preis); }
  const fertig = () => { sichere(); if (pets) Welt.pets?.(Portal.team()); else Welt.avatar(profil.a); anziehen(); };
  function nimm(d) {
    if (pets) {
      if (regal === TIERE) { tier = d.id; probe = tierProbe(); wahl = meins(tier) ? null : d; } else { probe = { ...tierProbe(), [regal.feld]: d.id }; wahl = frei(regal, d) ? null : d; if (!wahl) { meins(tier)[regal.feld] = d.id; sichere(); Welt.pets?.(Portal.team()); } }
      tanzt = zeit; anziehen(); [...$('uDinge').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === d.id)); zeichnePet(); return knopfKauf();
    }
    probe = { ...profil.a, [regal.id]: d.id }; tanzt = regal.id === 'tanz' ? zeit : zeit - 99; wahl = frei(regal, d) ? null : d; if (!wahl) { profil.a = { ...probe }; fertig(); } else anziehen();
    [...$('uDinge').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === d.id)); $('uMensch').hidden = regal.id !== 'figur' || probe.figur !== 'mensch'; if (!$('uMensch').hidden && !$('uMensch').children.length) zeichne(); knopfKauf();
  }
  function holePet(id) { profil.t[id] = PETS.start(); if (profil.m.length < PETS.AKTIV) profil.m.push(id); }
  function kaufe() {
    const d = wahl; if (pets && d && regal === TIERE && keins()) { holePet(d.id); wahl = null; probe = tierProbe(); fertig(); tanzt = zeit; LN.melde(S().gekauft(w(d.name))); return zeichne(); }
    if (!d || profil.p < d.preis) return; if (pets) { profil.p -= d.preis; if (regal === TIERE) holePet(d.id); else { profil.k.push(`${regal.id}.${d.id}`); meins(tier)[regal.feld] = d.id; } wahl = null; probe = tierProbe(); fertig(); tanzt = zeit; LN.melde(S().gekauft(w(d.name))); return zeichne(); } profil.p -= d.preis; profil.k.push(`${regal.id}.${d.id}`); profil.a = { ...probe }; wahl = null; fertig(); tanzt = zeit; LN.melde(S().gekauft(w(d.name))); zeichne();
  }
  function wechsle(zuPets) { pets = zuPets; if (pets && !tier) tier = profil.m[0] || Object.keys(profil.t)[0] || PETS.arten[0].id; regal = regale()[0]; probe = pets ? tierProbe() : { ...profil.a }; wahl = pets && !meins(tier) ? PETS.finde(tier) : null; dreh = .35; tanzt = zeit - (pets ? 0 : 99); warte = []; if (buehne()) anziehen(); $('uInhalt').scrollTop = 0; zeichne(); }
  const weiter = () => { if (location.hash === '#start') dispatchEvent(new Event('hashchange')); else location.hash = 'start'; };
  return {
    zeichne,
    auf(neu, zuPets) { offen = true; erst = neu; pets = !!zuPets; tier = null; $('umkleide').hidden = false; $('uNameFeld').value = profil.n || ''; wechsle(pets); tanzt = zeit - (neu ? 0 : 99); if (buehne()) requestAnimationFrame(bild);
      $('uKauf').onclick = kaufe; $('uNameFeld').oninput = e => { profil.n = e.target.value.replace(/\s+/g, ' ').trim(); sichere(); }; $('uNameFeld').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); }; $('uMit').onclick = () => Umzug.auf(erst); [...$('uArt').children].forEach((b, i) => b.onclick = () => { history.replaceState(null, '', i ? '#pets' : '#umkleide'); wechsle(!!i); });
      // Beim ersten Besuch: erst die Figur, dann das geschenkte Pet
      $('uFertig').onclick = () => { if (!erst) return Portal.heim(); if (!pets && keins()) return wechsle(true); if (keins()) holePet(tier); profil.neu = false; fertig(); erst = false; weiter(); }; },
    zu() { offen = false; warte = []; $('umkleide').hidden = true; },
  };
})();
