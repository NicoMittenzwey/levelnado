// Game world for children: islands, places, stars, points. The wardrobe is in wardrobe.js, everything for game builders in workshop.js.
window.Portal = (() => {
  const { $, read, store, w, el, button } = LN, REDUCED = matchMedia('(prefers-reduced-motion:reduce)').matches, STAR = 50, BONUS_STAR = 20, ROUND = 10, ROUNDS = 10, PRESENT = 50;
  // World = age group (worlds.js). Only the world is remembered, never an age or date of birth. Anyone who was here before the worlds existed stays in the sky.
  const remembered = PORTAL.worlds.find(x => x.id === read('world')), SKY = PORTAL.worlds.find(x => x.id === 'sky');
  let W = remembered || SKY, SUBJECTS = W.subjects, S = TEXTS[LN.lang], subject = null, T = SUBJECTS, current = 0, running = null;

  // Profile: n nickname (optional, stays on the device), p points, a appearance, k bought items ("hat.crown"), a flag for "character not chosen yet", t own pets { glimmi: { l level, d item, s jewelry, f colour, n name } }, m pets that come along
  const profile = { p: PRESENT, a: { ...SHOP.start }, k: [], isNew: true, t: {}, m: [], ...read('profile') }; profile.a = { ...SHOP.start, ...profile.a }; profile.m = profile.m.filter(id => profile.t[id]).slice(0, PETS.ACTIVE);
  let firstChoice = !remembered && !!profile.isNew; // on the first visit, ask for the age first
  const saveTo = () => { store('profile', profile); drawHead(); };
  const drawHead = () => { $('coins').textContent = profile.p; $('account').setAttribute('aria-label', S.points(profile.p)); $('shop').title = S.shop; $('petsOpen').title = S.pets; $('petsOpen').classList.toggle('calling', !profile.isNew && (!Object.keys(profile.t).length || Object.values(profile.t).some(x => x.l < PETS.MAX && power() >= PETS.price(x.l)))); $('greeting').textContent = profile.n ? S.hello(profile.n) : S.helloWho; $('greeting').className = profile.n ? '' : 'empty'; };
  // Stars belong to the place, not to the game. So a new champion never locks anything again.
  const stars = read('stars') || {}, key = (f, t) => `${f.id}-${t.id}`, hasStars = (f, t) => stars[key(f, t)] || 0;
  // Pets: star power = all stars minus what has already gone into pets. The stars themselves stay with the level.
  const power = () => Math.max(0, Object.values(stars).reduce((a, b) => a + b, 0) - Object.values(profile.t).reduce((a, x) => a + PETS.used(x.l), 0)), team = () => profile.m.map(id => ({ id, ...profile.t[id] }));
  // What a game learns about the character and pets (description: workshop-texts.js). The name chosen by the child stays here.
  const characters = (pets = team()) => World.ok ? { avatar: { ...World.character(), pictures: Images.character(profile.a) }, pets: pets.map(p => { const kind = PETS.find(p.id), item = PETS.item('pitem', p.d).value || null; return { id: p.id, name: PETS.name(p.id, p.l), element: kind.element, level: p.l, stage: PETS.stage(p.l), item, pictures: Images.pet(p) }; }) } : {};
  const previous = (f, t) => (f.paths[t.id] || []).slice(2).map(id => f.topics.find(x => x.id === id));
  // the place that currently blocks the path
  // Places that already have a star stay open, even if a new game is added before them later
  const lock = (f, t) => { if (hasStars(f, t)) return null; for (const v of previous(f, t)) { const s = lock(f, v); if (s) return s; if (v.champion && !hasStars(f, v)) return v; } return null; };
  const state = f => f.topics.map(t => lock(f, t) ? 'locked' : hasStars(f, t) ? 'done' : 'isOpen'), allStars = f => f.topics.map(t => hasStars(f, t));
  // next playable game: first here, then in other subjects, preferably one without three stars
  const nextUp = () => { const l = [subject, ...SUBJECTS.filter(f => f !== subject)].filter(Boolean).flatMap(f => f.topics.filter(t => t.champion && !lock(f, t)).map(t => [f, t])); return l.find(([f, t]) => hasStars(f, t) < 3) || l[0]; };

  const starsHtml = n => `<span class="stars" role="img" aria-label="${S.stars(n)}">` + [0, 1, 2].map(i => `<svg viewBox="0 0 24 24"${i < n ? ' class="on"' : ''}><path d="m12 1.500 3.200 6.900 7.500.9-5.500 5.200 1.400 7.500L12 18.300 5.400 22l1.400-7.500L1.300 9.300l7.500-.9z"/></svg>`).join('') + '</span>';

  function drawStart() {
    const e = T[current], n = $('state'), go = $('go'), world = !!e.topics, close = !world && lock(subject, e), c = e.champion;
    $('subject').textContent = world ? S.count(e.topics.length) : `${w(subject.name)}, ${S.grade(e.grades)}`; $('name').textContent = w(e.name);
    const build = world ? e.topics.filter(t => !t.champion).length : 0; n.hidden = world && !build; if (world) n.textContent = build ? S.inBuild(build) : ''; else if (close) n.textContent = S.locked(w(close.name)); else if (!c) n.textContent = S.site;
    else { n.innerHTML = starsHtml(hasStars(subject, e)); n.prepend(el('b', w(c.title))); }
    go.textContent = world ? S.enter : close ? S.goTo(w(close.name)) : c ? S.playing : S.toGame; go.classList.toggle('quiet', !world && !close && !c); go.disabled = !world && !close && !c && !nextUp(); if (go.disabled) go.textContent = S.gameSoon;
    [...$('islands').children].forEach((b, i) => { b.setAttribute('aria-current', i === current); if (i === current) { const n = $('islands'); n.scrollTo({ left: b.offsetLeft - n.offsetLeft - (n.clientWidth - b.clientWidth) / 2, behavior: 'smooth' }); } });
  }
  function drawList() {
    const open = T !== SUBJECTS; $('start').className = open ? 'map' : ''; $('islands').hidden = open; $('islands').replaceChildren(...T.map((t, i) => button(w(t.name), '', () => turnBy(i))));
    $('signs').replaceChildren(...(open ? T.map((t, i) => button(w(t.name), '', () => turnBy(i))) : [])); if (World.open) World.open.signs = open ? [...$('signs').children] : null; signs();
  }
  function signs() { const f = SUBJECTS.find(x => x.topics === T); if (f) state(f).forEach((s, i) => $('signs').children[i].className = T[i].champion ? s + ' game' : s === 'locked' ? 'locked' : 'build'); }

  /* ---------- Playing and rewards ---------- */
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  // Ratings: 1 to 3 per game, stored on this device
  const score = read('score') || {}, rate = (id, n) => { score[id] = n; store('score', score); notifyAll(); };
  // With the rating counter: report ratings per place anonymously. The state that last arrived is sent along as "previous", so that a changed rating is not counted twice.
  // 429: a rating for this place has just come from the same connection (school class), so try again later.
  const travel = new Set(), waiting = new Set(), equal = (a, b) => Object.keys({ ...a, ...b }).every(k => a[k] === b[k]);
  const notifyAll = () => { if (PORTAL.counter) for (const f of PORTAL.allSubjects) for (const t of f.topics) if (t.champion) notifyPlace(t); };
  async function notifyPlace(t) {
    const main = t.champion.id; if (travel.has(main)) return; travel.add(main);
    try {
      while (score[main]) { // once more, in case something was rated while sending
        const previous = read('reported')?.[main] || {}, after = Object.fromEntries([t.champion, ...t.challengers].filter(g => score[g.id]).map(g => [g.id, score[g.id]])); if (equal(previous, after)) break;
        const a = await fetch(PORTAL.counter, { method: 'POST', body: JSON.stringify({ main, previous, after }), keepalive: true });
        if (a.status === 429 && !waiting.has(main)) { waiting.add(main); setTimeout(() => { waiting.delete(main); notifyPlace(t); }, 31000 + Math.random() * 30000); }
        if (a.status !== 200) break; setTimeout(() => fetch(PORTAL.counter + '?cleanup', { cache: 'no-store' }).catch(() => {}), 32000); // deletes the hash of the IP address at the rating counter
        store('reported', { ...read('reported'), [main]: after });
      }
    } catch (e) {} // will be sent next time
    travel.delete(main);
  }
  // Kindergarten and primary school rate without reading: big coloured faces, pictures and a recorded voice. In kindergarten there are no words at all.
  const easy = () => W.age === '4-6' || W.age === '7-9', look = id => { $(id).classList.toggle('easy', easy()); $(id).classList.toggle('wordless', W.age === '4-6'); };
  // One player for all lines: Safari only lets it speak later if it was started during a tap once, see wakeVoice
  const voice = new Audio(), say = id => { voice.muted = false; voice.src = `site/sounds/${LN.lang}-${id}.mp3`; voice.play().catch(() => {}); }, hush = () => voice.pause();
  const wakeVoice = () => { if (!easy()) return; voice.muted = true; voice.src = `site/sounds/${LN.lang}-ask.mp3`; voice.play().then(() => { if (voice.muted) voice.pause(); }).catch(() => {}); };
  // Bored with half-closed eyes, smiling, thrilled with stars in the eyes
  const STAR_EYE = x => `<path class="ink" d="m${x} 24 2.700 5.600 6.100.8-4.500 4.300 1.100 6.100-5.400-3-5.400 3 1.100-6.100-4.500-4.300 6.100-.8z"/>`;
  const BIG_FACE = [
    '<circle class="skin" cx="40" cy="42" r="32"/><path d="M21 34h14M45 34h14M30 58c6-4 14-4 20 0"/><path class="ink" d="M22 34a6 6 0 0 0 12 0zM46 34a6 6 0 0 0 12 0z"/><path class="zzz" d="M62 4h9l-9 10h9M50 3h6l-6 7h6"/>',
    '<circle class="skin" cx="40" cy="42" r="32"/><ellipse class="ink" cx="29" cy="36" rx="4" ry="5.500"/><ellipse class="ink" cx="51" cy="36" rx="4" ry="5.500"/><path d="M27 52c6 8 20 8 26 0"/>',
    `<path class="rays" d="M40 1v6M10 12l5 5M70 12l-5 5M1 40h5M74 40h5"/><circle class="skin" cx="40" cy="42" r="32"/>${STAR_EYE(27)}${STAR_EYE(53)}<path class="ink" d="M21 48h38c-1 13-9 20-19 20s-18-7-19-20z"/><path class="tongue" d="M30 63c4-6 16-6 20 0-6 6-14 6-20 0z"/>`];
  const FACE = ['M8 16.500c1.200-1.700 2.500-2.300 4-2.300s2.800.6 4 2.300', 'M8 15h8', 'M7 13.500c.8 2.700 2.600 4 5 4s4.200-1.300 5-4z'];
  function faces(id, action) {
    const z = el('div', '', 'faces'); S.ratings.forEach((n, i) => { const b = button('', 'g' + (i + 1), () => { rate(id, i + 1); action(); if (easy()) say('r' + (i + 1)); }); b.innerHTML = easy() ? `<svg viewBox="0 0 80 80" aria-hidden="true">${BIG_FACE[i]}</svg>` : `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="${FACE[i]}"/><circle class="eye" cx="8.500" cy="9.500" r="1.400"/><circle class="eye" cx="15.500" cy="9.500" r="1.400"/></svg>`; b.append(el('span', n)); b.setAttribute('aria-pressed', score[id] === i + 1); z.append(b); }); z.classList.toggle('rated', !!score[id]); return z;
  }
  // Bonus: two random further games as soon as the main game has a star. New ones are only drawn when both are rated and unrated ones exist.
  const bonusIsOpen = (f, t) => hasStars(f, t) > 0 && t.challengers.length > 0;
  function bonus(f, t) {
    const z = read('bonus') || {}, k = key(f, t), l = t.challengers, old = (z[k] || []).map(id => l.find(g => g.id === id)).filter(Boolean), goalGrid = Math.min(2, l.length);
    if (old.length === goalGrid && !(old.every(g => score[g.id]) && l.some(g => !score[g.id]))) return old;
    const isNew = l.map(g => [score[g.id] ? 1 : 0, Math.random(), g]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, goalGrid).map(x => x[2]); z[k] = isNew.map(g => g.id); store('bonus', z); return isNew;
  }
  let choice = null; // place of the open picker: [subject, topic, games]
  function choose(f, t) { choice = [f, t, [t.champion, ...bonus(f, t)]]; look('picker'); drawChoice(); if (!$('picker').open) $('picker').showModal(); if (easy()) say('pick'); }
  function drawChoice() {
    if (!choice) return; const [f, t, l] = choice; $('aTitle').textContent = w(t.name); $('aText').textContent = l.every(g => score[g.id]) ? S.allRated : S.choose;
    $('aGames').replaceChildren(...l.map((g, i) => {
      const s = read(g.id) || {}, d = el('article'), b = button('', 'start', () => { $('picker').close(); games(f, t, g); }), n = el('div'); b.append(Object.assign(el('img'), { src: g.picture || '', alt: '', hidden: !g.picture }), el('i', i ? S.bonus : S.main, i ? 'extra' : ''), el('b', w(g.title)), el('span', w(g.short)));
      n.innerHTML = starsHtml(i ? s.s || 0 : hasStars(f, t)); d.append(b, n, s.g || score[g.id] ? faces(g.id, drawChoice) : el('p', S.unplayed)); return d;
    }));
  }

  function games(f, t, g = t.champion) {
    wakeVoice(); const k = key(f, t), main = g === t.champion; let since = Date.now(); const reward = { f, t, g, points: 0, stars: 0, free: [], played: false, from: Date.now() };
    $('sTitle').textContent = w(g.title) + (w(g.from) === PORTAL.name ? '' : ' - ' + S.builtFrom(w(g.from))); $('game').hidden = false; World.pause(true);
    running = { reward, ...LN.launch({ frame: $('frame'), file: g.file, title: w(g.title),
      start: () => { const s = read(g.id) || {}; return { lang: LN.lang, age: W.age, data: s.d ?? null, best: s.b || 0, stars: main ? hasStars(f, t) : s.s || 0, ...characters() }; },
      open(type, m, error) {
        if (type === 'exit') return finish(); if (error || type === 'ready') return; const s = read(g.id) || {};
        if (type === 'save') s.d = m.data;
        if (type === 'result') {
          s.b = Math.max(s.b || 0, m.score); const soFar = main ? hasStars(f, t) : s.s || 0;
          if (m.stars > soFar) {
            const old = state(f), plus = (m.stars - soFar) * (main ? STAR : BONUS_STAR); reward.stars = m.stars; profile.p += plus; reward.points += plus; LN.notify(S.rewardStar(m.stars) + ' ' + S.plus(plus));
            if (main) {
              stars[k] = m.stars; store('stars', stars); reward.free.push(...f.topics.filter((x, i) => old[i] === 'locked' && !lock(f, x) && previous(f, x).includes(t)).map(x => S.goneFree(w(x.name))));
              if (!soFar && t.challengers.length) reward.free.push(S.bonusFree(Math.min(2, t.challengers.length)));
            } else s.s = m.stars;
          }
          if (m.final) { reward.played = true; if (s.r?.[0] !== today()) s.r = [today(), 0]; if (m.score > 0 && Date.now() - since >= 20000 && s.r[1] < ROUNDS) { s.r[1]++; profile.p += ROUND; reward.points += ROUND; } since = Date.now(); }
          saveTo();
        }
        store(g.id, s);
      } }) };
  }
  let last = null; // reward in the open window
  function finish() {
    if (!running) return; const l = running.reward; running.end(); running = null; $('game').hidden = true; World.pause(false); if (subject) World.state(state(subject), allStars(subject)); signs(); drawStart(); $('go').focus();
    if (l.played || l.stars || Date.now() - l.from > 30000) { l.played = true; store(l.g.id, { ...read(l.g.id), g: 1 }); } if (!l.points && !(l.played && !score[l.g.id])) return next(l);
    $('toast').classList.remove('there'); last = l; look('reward'); drawReward(); $('reward').showModal(); if (easy()) say('ask'); if (l.points) World.doDance(7);
  }
  function drawReward() {
    const l = last; if (!l) return; $('lStars').innerHTML = l.stars ? starsHtml(l.stars) : ''; $('lTitle').textContent = l.stars ? S.rewardStar(l.stars) : S.rewardRound; $('lPoints').textContent = l.points ? easy() ? '+' + l.points : S.plus(l.points) : ''; $('lPoints').setAttribute('aria-label', S.plus(l.points)); $('lImage').src = l.g.picture || ''; $('lImage').hidden = !l.g.picture;
    $('lFree').replaceChildren(...l.free.map(x => el('span', x))); $('lAsk').textContent = S.howWasIt(w(l.g.title)); $('lRating').replaceChildren(faces(l.g.id, drawReward));
  }
  // After a game back to the picker, as long as there is something left to discover
  function next(l) { if (subject === l.f && bonusIsOpen(l.f, l.t) && ![l.t.champion, ...bonus(l.f, l.t)].every(g => score[g.id])) choose(l.f, l.t); }

  /* ---------- Moving around ---------- */
  const turnBy = i => { current = (i + T.length) % T.length; World.showAll(current); drawStart(); };
  const entries = (l, f) => l.map(e => ({ build: e.build, colors: e.colors || f.colors, ...(f && { game: !!e.champion, place: f.paths[e.id].slice(0, 2), to: f.paths[e.id].slice(2).map(id => l.findIndex(x => x.id === id)) }) }));
  // Switches between all islands and the map of a subject, hidden by a white cloud
  function world(f, i, instantly) {
    const l = f ? f.topics : SUBJECTS; if (l === T && !instantly) { if (i !== current) turnBy(i); return; }
    T = l; current = i; drawList(); drawStart();
    const go = () => f ? World.map(f.id, entries(l, f), f.base, state(f), allStars(f), i, instantly) : World.ring(W.id, entries(l), i, instantly);
    if (instantly) return go();
    $('fade').classList.add('there'); setTimeout(() => { go(); $('fade').classList.remove('there'); }, 280);
  }
  // Changing worlds: with the tornado if you can see it, otherwise with a fade
  function pullAround(isNew, f, i, flight) {
    const up = PORTAL.worlds.indexOf(isNew) > PORTAL.worlds.indexOf(W), go = () => { W = isNew; SUBJECTS = W.subjects; subject = f; store('world', W.id); document.body.dataset.age = W.age; World.surroundings(W.kind); T = null; world(f, i, true); $('up').hidden = !f; drawWorld(); };
    if (!flight || REDUCED || !World.ok) { $('fade').classList.add('there'); setTimeout(() => { go(); $('fade').classList.remove('there'); }, 280); return; }
    document.body.classList.add('flies'); for (const id of ['head', 'start', 'zoom', 'building', 'foot']) $(id).inert = true;
    World.flyTo(go, up, () => { document.body.classList.remove('flies'); for (const id of ['head', 'start', 'zoom', 'building', 'foot']) $(id).inert = false; LN.notify(S.welcome(w(W.name))); if (later) { later = false; route(); } });
  }
  let later = false; // the address changed during the flight
  const drawWorld = () => { $('age').querySelector('b').textContent = w(W.name); $('age').querySelector('small').textContent = S.years(W.age); $('age').setAttribute('aria-label', `${S.worldChanging}: ${w(W.name)}, ${S.years(W.age)}`); $('age').title = S.worldChanging; $('up').querySelector('i').innerHTML = OVERVIEW_PICTURES[W.id]; $('sEnd').querySelector('i').innerHTML = OVERVIEW_PICTURES.map(W.id); };
  // World picker: four bands on top of each other, the sea at the bottom, outer space at the top
  function drawWorlds() {
    $('wvTitle').textContent = firstChoice ? S.howOld : S.whichWorld; $('wvText').textContent = firstChoice ? S.howOldText : S.whichWorldText; $('wvClose').hidden = firstChoice;
    $('wvList').replaceChildren(...[...PORTAL.worlds].reverse().map(x => {
      const there = x === W && !firstChoice, b = button('', x.id, () => { const firstVisit = firstChoice; firstChoice = false; if (firstVisit) { if (x !== W) { W = x; SUBJECTS = W.subjects; subject = null; document.body.dataset.age = W.age; World.surroundings(W.kind); T = null; } store('world', x.id); first = true; drawWorld(); if (location.hash === '#worlds') history.replaceState(null, '', '#start'); return route(); } location.hash = x === W ? 'start' : x.id; });
      b.append(el('span', S.years(x.age), 'years'), el('b', w(x.name)), el('small', w(x.target) + (there ? ' - ' + S.hereAre : ''))); if (there) b.setAttribute('aria-current', 'true'); return b;
    }));
  }
  // Addresses: #worlds (picker), #deepsea, #islands, #sky, #outerspace (one world), #start (islands of your own world), #maths (map), #maths-fractions (place), #wardrobe, #pets, #workshop
  let first = true;
  function route() {
    if (World.ok && World.travel()) return later = true;
    let h = location.hash.slice(1); $('picker').close(); if (h.startsWith('state-')) { const code = h; history.replaceState(null, '', '#start'); setTimeout(() => Transfer.ask(code)); h = 'start'; } // progress from the QR code
    if (h === 'imprint' || h === 'privacy') { const what = h; history.replaceState(null, '', '#start'); setTimeout(() => Legal.open(what)); h = 'start'; }
    const shop = h === 'wardrobe' || h === 'pets', build = h === 'workshop', choiceOpen = firstChoice && !build || h === 'worlds'; finish(); $('worlds').hidden = !choiceOpen; if (choiceOpen) drawWorlds();
    $('workshop').hidden = !build; if (build) Workshop.open(); else Workshop.close();
    const different = !choiceOpen && (shop || (!build && profile.isNew)); if (different) { if (first) World.surroundings(W.kind); Wardrobe.open(profile.isNew, h === 'pets' && !profile.isNew); } else Wardrobe.close();
    if (!shop && !build && !choiceOpen || first) {
      const [fid, tid] = h.split('-'), old = subject, target = PORTAL.worlds.find(x => x.id === fid) || PORTAL.worldFrom(fid) || W, around = target !== W, f = target.subjects.find(x => x.id === fid) || null, ti = f ? f.topics.findIndex(t => t.id === tid) : -1; if (around && first) { W = target; SUBJECTS = W.subjects; store('world', W.id); T = null; } if (first) { document.body.dataset.age = W.age; World.surroundings(W.kind); drawWorld(); }
      if (around && !first) pullAround(target, f, f ? Math.max(0, ti) : 0, !f);
      else if (subject = f) { const playable = f.topics.findIndex(t => t.champion && !lock(f, t)); world(f, ti >= 0 ? ti : T === f.topics ? current : Math.max(0, playable), first); }
      else world(null, T === SUBJECTS ? current : Math.max(0, SUBJECTS.indexOf(old)), first);
      $('up').hidden = !f; first = false;
    }
    const gone = build || different || choiceOpen; World.pause(gone); for (const id of ['head', 'start']) $(id).hidden = gone; $('zoom').hidden = gone || !World.ok; $('building').hidden = gone; if (choiceOpen) $('worlds').scrollTop = 0;
  }
  const home = () => location.hash = subject ? subject.id : 'start';
  function setLanguage(l) {
    LN.lang = l; S = TEXTS[l]; document.documentElement.lang = l; $('brand').textContent = w(PORTAL.name);
    document.querySelectorAll('[data-t]').forEach(n => n.textContent = S[n.dataset.t]); document.querySelectorAll('[data-l]').forEach(n => n.setAttribute('aria-label', S[n.dataset.l]));
    document.querySelectorAll('.languagePicker').forEach(n => n.value = l); drawHead(); drawWorld(); drawWorlds(); drawList(); drawStart(); Wardrobe.draw(); Transfer.draw(); drawChoice(); Workshop.draw(); Legal.draw();
  }

  function launch() {
    $('wvStorm').innerHTML = Array.from({ length: 30 }, (_, i) => { const u = i / 29; return `<ellipse cx="${(100 + Math.sin(i * .55) * 16).toFixed(1)}" cy="${(790 - u * 770).toFixed(0)}" rx="${(9 + u ** 1.4 * 78).toFixed(1)}" ry="${(4 + u * 13).toFixed(1)}" pathLength="100" stroke-dasharray="${58 + i * 7 % 24} 14" stroke-width="${(5 + u * 8).toFixed(1)}" opacity="${(.92 - (i % 3) * .2).toFixed(2)}" style="animation-delay:${(-i * .21).toFixed(2)}s"/>`; }).join('');
    document.querySelectorAll('.languagePicker').forEach(n => { n.append(...Object.entries(TEXTS).map(([k, t]) => new Option(t.language, k))); n.onchange = e => { store('language', e.target.value); setLanguage(e.target.value); }; });
    $('left').onclick = () => turnBy(current - 1); $('right').onclick = () => turnBy(current + 1);
    $('go').onclick = () => {
      const e = T[current]; if (e.topics) return location.hash = e.id; const close = lock(subject, e); if (close) return turnBy(T.indexOf(close));
      if (e.champion) return bonusIsOpen(subject, e) ? choose(subject, e) : games(subject, e); const n = nextUp(); if (n) location.hash = '#' + key(...n); if (n?.[0] === subject) turnBy(T.indexOf(n[1]));
    };
    $('age').onclick = () => location.hash = 'worlds'; $('wvClose').onclick = () => location.hash = 'start';
    $('up').onclick = () => location.hash = 'start'; $('shop').onclick = () => location.hash = 'wardrobe'; $('petsOpen').onclick = () => location.hash = 'pets'; $('greeting').onclick = () => { location.hash = 'wardrobe'; setTimeout(() => $('uNameField').focus(), 60); }; $('sEnd').onclick = finish;
    $('rulesOpen').onclick = () => $('rules').showModal(); $('rulesClose').onclick = () => $('rules').close(); $('rulesWith').onclick = () => { $('rules').close(); Transfer.open(); }; $('lClose').onclick = () => $('reward').close(); $('lSay').onclick = () => say('ask'); $('aSay').onclick = () => say('pick'); $('reward').onclose = () => { hush(); const l = last; last = null; if (l) next(l); }; $('aClose').onclick = () => $('picker').close(); $('picker').onclose = () => { choice = null; if (!running) hush(); };
    $('near').onclick = () => World.zoomTo(.75); $('away').onclick = () => World.zoomTo(1.33);
    if (World.ok) { World.open.change = turnBy; World.open.leave = () => location.hash = 'start'; World.open.clickSound = i => { if (i !== current) turnBy(i); else $('go').click(); }; }
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && !$('worlds').hidden && !firstChoice) return location.hash = 'start'; if (running || World.ok && World.travel() || document.querySelector('dialog[open]') || $('start').hidden) return;
      if (e.key === 'Escape' && subject) location.hash = 'start'; if (e.key === '+') World.zoomTo(.8); if (e.key === '-') World.zoomTo(1.25);
      const r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!r || e.target.tagName === 'SELECT') return;
      if (T === SUBJECTS) { if (r[0]) turnBy(current + r[0]); } else { const i = World.direction(...r); if (i >= 0) turnBy(i); }
    });
    addEventListener('hashchange', route); World.avatar(profile.a); World.pets?.(team()); saveTo(); route(); setLanguage(LN.lang); notifyAll(); $('lAnonymous').hidden = $('aAnonymous').hidden = !PORTAL.counter;
  }
  // Add progress from another device: better stars and everything bought are kept, for points the higher value counts
  function adopt(n) {
    for (const k in n.stars) stars[k] = Math.max(stars[k] || 0, n.stars[k]); store('stars', stars);
    profile.k = [...new Set([...profile.k, ...n.k])]; profile.p = profile.isNew ? n.p : Math.max(profile.p, n.p); profile.a = { ...n.a }; profile.isNew = false; for (const id in n.t) profile.t[id] = { ...profile.t[id], ...n.t[id], l: Math.max(n.t[id].l, profile.t[id]?.l || 1) }; if (n.m.length) profile.m = n.m; saveTo(); World.avatar(profile.a); World.pets?.(team());
    if (subject) World.state(state(subject), allStars(subject)); signs(); drawStart(); route();
  }
  return { world: () => W, score, stars, adopt, profile, saveTo, home, launch, power, team, characters };
})();
