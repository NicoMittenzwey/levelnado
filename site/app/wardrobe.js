// Wardrobe: choose a character and pets, try items on and get them for points. Items for the character are in character.js (SHOP), pets and their items in pets.js (PETS).
window.Wardrobe = (() => {
  const { $, w, el, button } = LN, { profile, saveTo } = Portal, free = (r, d) => !d.price || profile.k.includes(`${r.id}.${d.id}`), REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isOpen = false, firstVisit = false, shelf = SHOP.shelves[0], sample = null, choice = null, V = null, time = 0, dancing = 0, turnBy = .35, train = null, pets = false, animal = null;
  const S = () => TEXTS[LN.lang];
  // The pet area has its own shelves: first the pets themselves, then their items. mine(id) = data of your own pet
  const ANIMALS = { id: 'pet', name: { de: 'Begleiter', en: 'Companions' }, items: PETS.kinds }, shelves = () => pets ? [ANIMALS, ...PETS.shelves] : SHOP.shelves, mine = id => profile.t[id], none = () => !Object.keys(profile.t).length;
  const animalSample = () => ({ id: animal, ...PETS.start(), ...mine(animal) }), belongs = (r, d) => r === ANIMALS ? !!mine(d.id) : free(r, d), on = d => shelf === ANIMALS ? d.id === animal : sample[pets ? shelf.field : shelf.id] === d.id;
  const construct = p => pets ? World.petBuild.construct(p) : World.build.construct(p);

  // Its own small 3D stage. The same canvas also draws the thumbnails on the shelf.
  function stage() {
    if (V || !World.ok) return V; const canvas = $('stage'), r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 50), sun = new THREE.DirectionalLight('#fff4e0', 2.8), pedestal = new THREE.Group(); sun.position.set(-4, 8, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 4, bottom: -3 });
    scene.add(sun, new THREE.HemisphereLight('#dff1ff', '#8a6a7a', 1.7), pedestal);
    for (const [o, u, h, y, f] of [[1.7, 1.8, .3, -.15, '#fffaf0'], [2.05, 2.2, .3, -.45, '#ffc21f']]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(o, u, h, 28), new THREE.MeshStandardMaterial({ color: f, flatShading: true })); m.position.y = y; m.receiveShadow = true; pedestal.add(m); }
    canvas.onpointerdown = e => { train = { x: e.clientX, d: turnBy, gone: 0 }; canvas.setPointerCapture(e.pointerId); }; canvas.onpointermove = e => { if (train) { train.gone = Math.abs(e.clientX - train.x); turnBy = train.d + (e.clientX - train.x) * .012; } }; canvas.onpointerup = canvas.onpointercancel = () => { if (train?.gone < 6) dancing = time; train = null; };
    return V = { r, scene, camera, pedestal, canvas, fig: null };
  }
  const wear = () => { if (!stage()) return; const all = World.kind?.() === 'outerspace'; V.pedestal.children.forEach((m, i) => { m.material.color.set(all ? ['#5c6a92', '#e6ebf4'][i] : ['#fffaf0', '#ffc21f'][i]); m.material.flatShading = !all; m.material.needsUpdate = true; }); if (V.fig) { V.scene.remove(V.fig.g); V.fig.g.traverse(o => o.geometry?.dispose()); } V.fig = construct(sample); if (pets) V.fig.g.scale.setScalar(1.45); V.scene.add(V.fig.g); };
  let last = 0;
  function picture(j) {
    if (!isOpen || !V) return; requestAnimationFrame(picture); const dt = Math.min(.05, (j - last) / 1000 || 0); last = j; if (!REDUCED) time += dt; if (wait.length) paintPicture();
    const b = V.canvas.clientWidth, h = V.canvas.clientHeight; if (!b || !h) return; V.r.setPixelRatio(Math.min(devicePixelRatio, 2)); V.r.setSize(b, h, false);
    const d = Math.max(8.2, 4.9 / (2 * Math.tan(Math.PI / 12) * b / h)); V.camera.aspect = b / h; V.camera.updateProjectionMatrix(); V.camera.position.set(0, 2.5, d); V.camera.lookAt(0, 1.38, 0);
    const t = time - dancing; V.pedestal.visible = true; V.fig.g.rotation.y = turnBy; if (pets) V.fig.tick(time, false, t < 1.6 && !REDUCED ? 'cheer' : ''); else V.fig.tick(shelf.id === 'dance' || t < 3.5 ? t : time, false, (shelf.id === 'dance' || t < 3.5) && !REDUCED && sample.dance); V.r.render(V.scene, V.camera);
  }
  // Thumbnails: one item per frame so that nothing stutters
  let wait = [];
  function paintPicture() {
    if (pets) return paintPet();
    const { target, r, d } = wait.shift(); if (!target.isConnected) return; const a = { ...SHOP.start, back: 'without', hat: 'without', skin: sample.skin, hair: sample.hair, hairColor: sample.hairColor, ...(r.id !== 'character' && { character: sample.character }), [r.id]: d.id }, f = World.build.construct(r.id === 'character' ? SHOP.switchTo(a, d.id) : a), N = 180;
    V.scene.remove(V.fig.g); V.scene.add(f.g); V.pedestal.visible = false; f.g.rotation.y = r.id === 'back' ? 2.5 : .4; f.tick(r.id === 'dance' ? { wave: .5, bouncyBall: .07, spinningTop: .07, bodywave: .3, arcade: .4, headstand: .1 }[d.id] : 0, false, r.id === 'dance' && d.id);
    V.r.setPixelRatio(1); V.r.setSize(N, N, false); V.camera.aspect = 1; V.camera.updateProjectionMatrix(); const head = r.id === 'hat' || r.id === 'character', near = head && f.up; V.camera.position.set(0, near ? f.up - .38 : head ? 2.5 : 1.6, near ? 3.3 : head ? 4.6 : 6); V.camera.lookAt(0, near ? f.up - .62 : head ? 2.2 : 1.35, 0); V.r.render(V.scene, V.camera);
    target.width = target.height = N; target.getContext('2d').drawImage(V.canvas, 0, 0); V.scene.remove(f.g); f.g.traverse(o => o.geometry?.dispose()); V.scene.add(V.fig.g);
  }

  function paintPet() {
    const { target, r, d } = wait.shift(); if (!target.isConnected) return; const p = r === ANIMALS ? { ...PETS.start(), ...mine(d.id), id: d.id } : { ...sample, [r.field]: d.id }, f = construct(p), N = 180, near = r.id === 'pjewelry' || r.id === 'pitem';
    V.scene.remove(V.fig.g); V.scene.add(f.g); V.pedestal.visible = false; f.g.rotation.y = r.id === 'pitem' ? .1 : .45; f.g.scale.setScalar(1.55 / Math.max(1.1, f.up) * (near ? 1.15 : 1)); f.tick(.4, false, '');
    V.r.setPixelRatio(1); V.r.setSize(N, N, false); V.camera.aspect = 1; V.camera.updateProjectionMatrix(); V.camera.position.set(0, near ? 1.3 : 1.15, near ? 4.1 : 4.7); V.camera.lookAt(0, near ? 1.02 : .82, 0); V.r.render(V.scene, V.camera);
    target.width = target.height = N; target.getContext('2d').drawImage(V.canvas, 0, 0); V.scene.remove(f.g); f.g.traverse(o => o.geometry?.dispose()); V.scene.add(V.fig.g);
  }

  // The name is there from the start: the species name is filled in and can be changed. Unchanged names are not saved, so that they change with the evolution.
  let draft = ''; // name for the first pet, until the child has decided on one
  function petName() {
    const s = S(), m = mine(animal), own = PETS.name(animal, m?.l || 1), n = el('input'), L = el('label', s.pName), z = el('div', '', 'name'); n.id = L.htmlFor = 'uPetName'; n.maxLength = 12; n.autocomplete = 'off'; n.spellcheck = false; n.enterKeyHint = 'done'; n.value = (m ? m.n : draft) || own;
    n.onfocus = () => n.select(); n.oninput = () => { const x = n.value.replace(/\s+/g, ' ').trim(), v = x === own ? '' : x; if (m) { m.n = v; saveTo(); const t = $('uItems').querySelector(`[data-id=${animal}] b`); if (t) t.textContent = v || own; } else draft = v; };
    n.onblur = () => { if (!n.value.trim()) n.value = own; }; n.onkeydown = e => { if (e.key === 'Enter') n.blur(); }; z.append(L, n); return z;
  }
  // Panel above the shelves: name, level, levelling up, taking along
  function drawPet() {
    const s = S(), k = $('uPet'); k.hidden = !pets || shelf !== ANIMALS; $('uName').hidden = pets || shelf.id !== 'character'; if (!pets) return; const m = mine(animal), kind = PETS.find(animal), l = m?.l || 1; k.className = m ? '' : 'isNew';
    const title = el('div', '', 'who'); const named = m || none(); if (!named) title.append(el('b', PETS.name(animal, l))); title.append(el('span', `${w(kind.kind)}${m ? ' - ' + s.pLevel(l) : ''}`)); k.replaceChildren(...named ? [petName(), title] : [title]); if (!m) { k.append(el('p', none() ? s.pFirst : s.pPrevious)); return; }
    const b = el('div', '', 'level'); b.setAttribute('role', 'img'); b.setAttribute('aria-label', s.pLevel(l) + ' / ' + PETS.MAX); for (let i = 1; i <= PETS.MAX; i++) b.append(el('i', '', (i <= l ? 'on' : '') + (PETS.STAGES.includes(i) && i > 1 ? ' convert' : ''))); k.append(b);
    const power = Portal.power(), price = PETS.price(l), up = button('', 'up', levelling), convert = PETS.STAGES.find(x => x > l), z = el('div', '', 'action'); up.innerHTML = STAR + '<span></span>'; up.lastChild.textContent = l >= PETS.MAX ? s.pMax : power < price ? s.pMissing(price - power) : s.pUp(l + 1, price); up.disabled = l >= PETS.MAX || power < price;
    const including = button(s.pWith, 'including', () => { const i = profile.m.indexOf(animal); if (i >= 0) profile.m.splice(i, 1); else if (profile.m.length >= PETS.ACTIVE) return LN.notify(s.pFull(PETS.ACTIVE)); else profile.m.push(animal); done(); draw(); }); including.setAttribute('aria-pressed', profile.m.includes(animal)); z.append(up, including); k.append(z);
    k.append(el('p', s.pPower(power) + (convert ? ' ' + s.pConvert(convert) : '')));
  }
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1.500 3.200 6.900 7.500.9-5.500 5.200 1.400 7.500L12 18.300 5.400 22l1.400-7.500L1.300 9.300l7.500-.9z"/></svg>';
  // Stars stay with the level. Only the power that every star gives once is handed out here.
  function levelling() {
    const m = mine(animal); if (!m || m.l >= PETS.MAX || Portal.power() < PETS.price(m.l)) return; const before = PETS.name(animal, m.l); m.l++; const to = PETS.name(animal, m.l); sample = animalSample(); done(); dancing = time; turnBy = .35;
    const c = $('stage'); c.classList.remove('shine'); void c.offsetWidth; c.classList.add('shine'); LN.notify(before === to ? S().pNow(m.n || to, m.l) : S().pIsNew(before, to)); draw();
  }

  function draw() {
    if (!isOpen) return; const s = S(); $('uTitle').textContent = pets ? firstVisit ? s.pChoice : s.pets : firstVisit ? s.whoAreYou : s.shop; $('uKind').hidden = firstVisit; [...$('uKind').children].forEach((b, i) => b.setAttribute('aria-pressed', pets === !!i)); $('uPanel').classList.toggle('pets', pets); drawPet(); $('uPoints').textContent = profile.p; $('uPoints').parentNode.hidden = firstVisit; $('uDone').textContent = firstVisit ? s.go : s.done;
    $('uShelves').hidden = firstVisit; $('uShelves').replaceChildren(...shelves().map(r => { const b = button(w(r.name), '', () => { if (pets && r !== ANIMALS && !mine(animal)) animal = profile.m[0] || Object.keys(profile.t)[0]; shelf = r; sample = pets ? animalSample() : { ...profile.a }; choice = null; turnBy = r.id === 'back' ? 2.5 : .35; dancing = time - (r.id === 'dance' ? 0 : 99); wear(); draw(); $('uContent').scrollTop = 0; }); b.setAttribute('aria-pressed', r === shelf); b.disabled = pets && r !== ANIMALS && none(); return b; }));
    wait = []; $('uTitle').textContent = pets && !firstVisit && shelf !== ANIMALS ? s.pFor(mine(animal).n || PETS.name(animal, mine(animal).l)) : $('uTitle').textContent; $('uItems').replaceChildren(...shelf.items.filter(d => !firstVisit || pets || !d.price).map(d => {
      const b = button('', '', () => take(d)), c = el('canvas'), there = belongs(shelf, d), m = shelf === ANIMALS && mine(d.id); b.dataset.id = d.id; b.setAttribute('aria-pressed', on(d)); b.append(c, el('b', m ? m.n || PETS.name(d.id, m.l) : w(d.name))); if (d.text) b.append(el('small', w(d.text)));
      if (m) b.append(el('span', s.pLevel(m.l), profile.m.includes(d.id) ? 'mine' : 'mine atHome')); else if (!there && !(shelf === ANIMALS && none())) { const p = el('span', String(d.price), 'price'); p.setAttribute('aria-label', s.points(d.price)); b.append(p); } else if (there && d.price) b.append(el('span', s.belongs, 'mine')); if (stage()) wait.push({ target: c, r: shelf, d }); return b;
    }));
    const m = $('uPerson'); m.hidden = pets || shelf.id !== 'character' || !SHOP.human(sample.character);
    if (!m.hidden) m.replaceChildren(...['skin', 'hair', 'hairColor'].map(k => { const z = el('div', '', 'row'); z.append(el('span', s[k])); SHOP[k].forEach((v, i) => { const value = k === 'hair' ? v : i, b = button(k === 'hair' ? s.hairs[v] : '', k === 'hair' ? 'word' : 'color', () => { sample[k] = profile.a[k] = value; done(); draw(); }); if (k !== 'hair') { b.style.background = v; b.setAttribute('aria-label', `${s[k]} ${i + 1}`); } b.setAttribute('aria-pressed', sample[k] === value); z.append(b); }); return z; }));
    buttonBuy();
  }
  function buttonBuy() { const s = S(), b = $('uBuy'), d = choice; b.hidden = !d; $('uWith').hidden = pets && firstVisit; $('uWith').textContent = firstVisit ? s.haveCode : s.takeAlong; if (pets && firstVisit) b.hidden = true; if (!d) return; if (pets && shelf === ANIMALS && none()) { b.disabled = false; b.textContent = s.pTake; return; } const missing = d.price - profile.p; b.disabled = missing > 0; b.textContent = missing > 0 ? s.missingAll(missing) : s.buying(d.price); }
  const done = () => { saveTo(); if (pets) World.pets?.(Portal.team()); else World.avatar(profile.a); wear(); };
  function take(d) {
    if (pets) {
      if (shelf === ANIMALS) { animal = d.id; sample = animalSample(); choice = mine(animal) ? null : d; } else { sample = { ...animalSample(), [shelf.field]: d.id }; choice = free(shelf, d) ? null : d; if (!choice) { mine(animal)[shelf.field] = d.id; saveTo(); World.pets?.(Portal.team()); } }
      dancing = time; wear(); [...$('uItems').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === d.id)); drawPet(); return buttonBuy();
    }
    sample = shelf.id === 'character' ? SHOP.switchTo(profile.a, d.id) : { ...profile.a, [shelf.id]: d.id }; dancing = shelf.id === 'dance' ? time : time - 99; choice = free(shelf, d) ? null : d; if (!choice) { profile.a = { ...sample }; done(); } else wear();
    [...$('uItems').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.id === d.id)); $('uPerson').hidden = shelf.id !== 'character' || !SHOP.human(sample.character); if (!$('uPerson').hidden && (shelf.id === 'character')) draw(); buttonBuy();
  }
  function getDataPet(id) { profile.t[id] = { ...PETS.start(), ...draft && { n: draft } }; draft = ''; if (profile.m.length < PETS.ACTIVE) profile.m.push(id); }
  function purchase() {
    const d = choice; if (pets && d && shelf === ANIMALS && none()) { getDataPet(d.id); choice = null; sample = animalSample(); done(); dancing = time; LN.notify(S().bought(mine(d.id).n || w(d.name))); return draw(); }
    if (!d || profile.p < d.price) return; if (pets) { profile.p -= d.price; if (shelf === ANIMALS) getDataPet(d.id); else { profile.k.push(`${shelf.id}.${d.id}`); mine(animal)[shelf.field] = d.id; } choice = null; sample = animalSample(); done(); dancing = time; LN.notify(S().bought(w(d.name))); return draw(); } profile.p -= d.price; profile.k.push(`${shelf.id}.${d.id}`); profile.a = { ...sample }; choice = null; done(); dancing = time; LN.notify(S().bought(w(d.name))); draw();
  }
  function switchTo(closePets) { pets = closePets; if (pets && !animal) animal = profile.m[0] || Object.keys(profile.t)[0] || PETS.kinds[0].id; shelf = shelves()[0]; sample = pets ? animalSample() : { ...profile.a }; choice = pets && !mine(animal) ? PETS.find(animal) : null; turnBy = .35; dancing = time - (pets ? 0 : 99); wait = []; if (stage()) wear(); $('uContent').scrollTop = 0; draw(); }
  const next = () => { if (location.hash === '#start') dispatchEvent(new Event('hashchange')); else location.hash = 'start'; };
  return {
    draw,
    open(isNew, closePets) { isOpen = true; firstVisit = isNew; pets = !!closePets; animal = null; draft = ''; $('wardrobe').hidden = false; $('uNameField').value = profile.n || ''; switchTo(pets); dancing = time - (isNew ? 0 : 99); if (stage()) requestAnimationFrame(picture);
      $('uBuy').onclick = purchase; $('uNameField').oninput = e => { profile.n = e.target.value.replace(/\s+/g, ' ').trim(); saveTo(); }; $('uNameField').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); }; $('uWith').onclick = () => Transfer.open(firstVisit); [...$('uKind').children].forEach((b, i) => b.onclick = () => { history.replaceState(null, '', i ? '#pets' : '#wardrobe'); switchTo(!!i); });
      // On the first visit: first the character, then the free pet
      $('uDone').onclick = () => { if (!firstVisit) return Portal.home(); if (!pets && none()) return switchTo(true); if (none()) getDataPet(animal); profile.isNew = false; done(); firstVisit = false; next(); }; },
    close() { isOpen = false; wait = []; $('wardrobe').hidden = true; },
  };
})();
