// Workshop for everyone who builds games: criteria, construction kit with idea dice, workbench, levels, interface. The mini game at the top is in lab.js.
window.Workshop = (() => {
  const { $, w, el, button } = LN; let isOpen = false, filter = 'all', onlyFree = false, run = null, game = null, state = null, log = [], P = {}, numbers = {}, info = null, toAi = false;
  const S = () => TEXTS[LN.lang], lb = a => a.map(x => S().lb(...x.split('.'))).join(', '), plan = (f, t) => t.plan ? w(t.plan) : S().plan(w(f.name), lb(t.gym), lb(t.os));
const FA = a => PORTAL.worlds.find(x => x.age === a)?.subjects, own = () => !FA(build.age); // Age groups without a world have no levels, there your own topic counts
  const infoData = () => { const n = $('bName').value.trim(), h = LN.gitName($('bGit').value.trim().replace(/^@/, '')), i = $('bIdea').value.trim(); return { creator: n, ...(h && { github: h }), age: build.age, level: own() ? `${build.f.id}: ${$('bTopic').value.trim()}` : `${build.f.id}-${build.t.id}`, model: LN.MODEL, ...($('bPrompt').checked && i && { prompt: i }) }; }, infoBlock = () => LN.infoBlock(infoData());
  // Starter file for everyone who programs by hand: a tiny game that passes every check of the workbench
  const starterFile = () => { const k = S().startComment, i = infoData(); if ($('bHuman').checked) i.model = LN.HUMAN; else delete i.model; return `<!DOCTYPE html>
<!-- ${k[0]} -->
<html lang="${LN.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:">
<title>${LN.lang === 'de' ? 'Mein Spiel' : 'My game'}</title>
${LN.infoBlock(i)}
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-content: center; justify-items: center; gap: 20px; padding: 20px; box-sizing: border-box; font: 22px/1.4 system-ui, sans-serif; text-align: center; background: #173b63; color: #fff; }
  p { margin: 0; max-width: 30ch; white-space: pre-line; }
  button { font: inherit; padding: 12px 24px; margin: 4px; border: 0; border-radius: 14px; background: #ffd02e; color: #2b1030; cursor: pointer; }
  img { height: 140px; }
</style>
</head>
<body>
<img id="hero" alt="">
<p id="text"></p>
<div id="buttons"></div>
<script>
// ${k[2]}
${LN.CODE}

// ${k[1]}
const TEXTS = {
  en: { intro: 'Add the two numbers and pick the right sum.', go: 'Got it', skip: 'Skip', next: 'Next', again: 'Play again', world: 'Back to the world', end: n => n + ' of 5 correct!',
    what: (a, b, x) => 'You picked ' + x + ' for ' + a + ' + ' + b + '.', why: (a, b, x) => x + ' is ' + (x > a + b ? 'too big' : 'too small') + '.', how: (a, b) => 'Start at ' + a + ' and count ' + b + ' further: ' + (a + b) + '.' },
  de: { intro: 'Zähl die beiden Zahlen zusammen und wähl das Ergebnis.', go: 'Verstanden', skip: 'Überspringen', next: 'Weiter', again: 'Noch mal', world: 'Zurück zur Welt', end: n => n + ' von 5 richtig!',
    what: (a, b, x) => 'Du hast bei ' + a + ' + ' + b + ' die ' + x + ' gewählt.', why: (a, b, x) => x + ' ist zu ' + (x > a + b ? 'groß' : 'klein') + '.', how: (a, b) => 'Starte bei ' + a + ' und zähl ' + b + ' weiter: ' + (a + b) + '.' },
};

// ${k[3]}
Levelnado.start(m => {
  const T = TEXTS[m.lang] || TEXTS.en, $ = id => document.getElementById(id), pics = m.avatar.pictures, rnd = n => 1 + Math.floor(Math.random() * n);
  let task = 0, right = 0;
  const show = (text, pic, ...buttons) => {
    $('text').textContent = text; $('hero').src = pic;
    $('buttons').replaceChildren(...buttons.map(([label, action]) => { const b = document.createElement('button'); b.textContent = label; b.onclick = action; return b; }));
  };
  const next = () => {
    if (task === 5) return end();
    task++;
    const a = rnd(9), b = rnd(9), sum = a + b;
    show(a + ' + ' + b, pics.idle, ...[sum - 1, sum, sum + 1].map(x => [x, () => {
      if (x === sum) { right++; return show('\u2713', pics.cheer, [T.next, next]); }
      // ${k[5]}
      const help = [T.what(a, b, x), T.why(a, b, x), T.how(a, b)];
      Levelnado.mistake(...help);
      show(help.join('\\n'), pics.hurt, [T.next, next]);
    }]));
  };
  // ${k[6]}
  const end = () => {
    Levelnado.result(right, right === 5 ? 3 : right === 4 ? 2 : right === 3 ? 1 : 0, true);
    show(T.end(right), pics.cheer, [T.again, () => { task = right = 0; next(); }], [T.world, () => Levelnado.exit()]);
  };
  // ${k[4]}
  const begin = how => { Levelnado.intro(how); Levelnado.save({ seen: true }); next(); };
  if (m.data && m.data.seen) next();
  else { Levelnado.intro('start'); show(T.intro, pics.idle, [T.go, () => begin('done')], [T.skip, () => begin('skipped')]); }
});
</scr` + `ipt>
</body>
</html>
`; };
  const brief = (f, t, idea) => S().letter(w(t.name), w(t.target) + '. ' + plan(f, t), t.champion && { title: w(t.champion.title), short: w(t.champion.short) }, idea, infoBlock(), ageFrom(t));
  const getData = async g => { const a = await fetch(g.file); if (!a.ok) throw 0; return a.text(); };

  // Totals of all children from the rating counter
  async function getDataNumbers() { if (!PORTAL.counter) return; try { const a = await fetch(PORTAL.counter); if (!a.ok) throw 0; numbers = await a.json(); if (isOpen) { drawTopics(); drawRank(); } } catch (e) { if (isOpen) LN.notify(S().noneNumbers); } }
  function sums(c, g) {
    const s = S(), z = numbers[c?.id], n = z?.ratings?.[g.id], d = z?.duels?.[g.id], l = []; if (n) l.push(el('small', s.allRatings(n, s.ratings)));
    if (d && g !== c) { l.push(el('small', s.duel(d))); if (d.suggestion) l.push(el('strong', s.suggestion, 'suggestion')); } return l;
  }

  /* ---------- Levels with their best games ---------- */
  const MIN_VOTES = 10, SHORT = 3, LANG = 7; // a rating counts from this many votes on; this many games are shown per level, collapsed and expanded
  const more = new Set(), ageFrom = t => t.age || PORTAL.age; let ageF = Portal.world().age;
  // Rating by all children: "awesome" counts fully, "quite good" counts half. The value is null as long as votes are missing.
  function score(g) { const n = Object.values(numbers).reduce((a, z) => a.map((x, i) => x + (z?.ratings?.[g.id]?.[i] || 0)), [0, 0, 0]), votes = n[0] + n[1] + n[2]; return { votes, value: votes >= MIN_VOTES ? Math.round((n[2] + n[1] / 2) / votes * 100) : null }; }
  // Best rated first, then games without enough votes: champion, challengers, former ones
  const gamesFrom = t => [t.champion, ...t.challengers, ...t.former].filter(Boolean).map(g => ({ t, g, ...score(g) })).sort((a, b) => (b.value ?? -1) - (a.value ?? -1));

  function gameRow(f, t, x, i, open) {
    const s = S(), { g } = x, c = t.champion, d = Object.assign(el('details'), { open: open.has(g.id) }), k = el('summary'), who = el('span'), rating = el('em'), i2 = el('div', '', 'inner'), r = el('div', '', 'row'); d.dataset.id = g.id;
    who.append(el('b', w(g.title)), el('small', s.from(w(g.from)))); if (g === c) who.append(el('small', s.firstUp, 'firstUp'));
    if (x.value === null) rating.append(el('small', x.votes ? s.stillVotes(MIN_VOTES - x.votes) : s.withoutVotes)); else { rating.append(el('b', s.rPoints(x.value)), el('small', s.votes(x.votes))); const bar = el('i', '', 'bar'), full = el('i'); full.style.width = x.value + '%'; bar.append(full); rating.append(bar); }
    k.append(el('span', x.value === null ? '' : String(i + 1), 'rank'), who, rating); i2.append(el('p', w(g.short)), el('small', s.speaks(g.languages.map(l => TEXTS[l]?.language || l).join(', ')) + '.'), ...(g.ai ? [el('small', s.madeWith(g.ai))] : []), ...sums(c, g));
    if (Portal.score[g.id]) i2.append(el('small', s.rating(s.ratings[Portal.score[g.id] - 1]))); r.append(button(s.checking, '', () => load(g)), button(s.code, '', () => LN.copyText(() => getData(g), s.codeOk))); if (g.prompt) r.append(button(s.prompt, '', () => LN.copyText(() => g.prompt, s.promptOk))); i2.append(r); d.append(k, i2); return d;
  }
  function drawTopics() {
    const s = S(), open = new Set([...$('wList').querySelectorAll('details[open]')].map(d => d.dataset.id)), choice = (id, l, there, action) => $(id).replaceChildren(...l.map(x => { const b = button(w(x.name), '', () => { action(x.id); drawTopics(); $(id).querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }); b.setAttribute('aria-pressed', there === x.id); return b; }));
    choice('wAge', [{ id: 'all', name: s.allAge }, ...Object.entries(s.ageName).map(([id, name]) => ({ id, name }))], ageF, x => { ageF = x; filter = 'all'; }); choice('wFilter', [{ id: 'all', name: s.all }, ...(FA(ageF) || [])], filter, x => filter = x);
    $('fIslandT').hidden = $('wFilter').hidden = !FA(ageF); $('wFreeRow').hidden = !PORTAL.allSubjects.some(f => f.topics.some(t => !t.champion)); $('wFree').checked = onlyFree; $('wFree').onchange = e => { onlyFree = e.target.checked; drawTopics(); };
    const l = PORTAL.allSubjects.filter(f => filter === 'all' || f.id === filter).flatMap(f => f.topics.filter(t => (!onlyFree || !t.champion) && (ageF === 'all' || ageFrom(t) === ageF)).map(t => {
      const a = el('article'), k = el('div', '', 'wLevel'), id = `${f.id}-${t.id}`, all = gamesFrom(t), h = el('h3', w(t.name)), isOpen = more.has(id); k.append(h, el('p', `${w(f.name)}, ${s.grade(t.grades)}, ${s.ageName[ageFrom(t)]}`), el('small', w(t.target) + '. ' + plan(f, t)), button(s.take, '', () => take(f, t)));
      const o = el('div', '', 'wGames'); if (!all.length) o.append(el('p', s.bFree)); o.append(...all.slice(0, isOpen ? LANG : SHORT).map((x, i) => gameRow(f, t, x, i, open)));
      if (all.length > SHORT) { const b = button(isOpen ? s.fewerGames : '...', 'more', () => { isOpen ? more.delete(id) : more.add(id); drawTopics(); $('wList').querySelector(`[data-more="${id}"]`).focus({ preventScroll: true }); }); b.dataset.more = id; b.setAttribute('aria-expanded', isOpen); b.setAttribute('aria-label', isOpen ? s.fewerGames : s.moreGames(Math.min(LANG, all.length))); b.title = b.getAttribute('aria-label'); o.append(b); }
      a.append(k, o); return a;
    }));
    if (!l.length) { const a = el('div', '', 'wEmpty'); a.append(el('p', ageF !== 'all' && !PORTAL.allSubjects.some(f => f.topics.some(t => ageFrom(t) === ageF)) ? s.noneLevelAge : s.nothingThere)); if (ageF !== 'all') a.append(button(s.firstBuilding, 'main', () => { build.age = ageF; drawBuild(); goTo('wBuilding'); })); l.push(a); }
    $('wList').replaceChildren(...l);
  }

  /* ---------- Leaderboards: from "from" and "ai" in games/<subject>/games.js, ratings from the rating counter ---------- */
  const HOUSE = 'Levelnado'; // the platform's own games do not count among the builders
  function ranking() {
    const all = PORTAL.allSubjects.flatMap(f => f.topics.flatMap(gamesFrom)).map(x => ({ ...x, who: toAi ? x.g.ai : w(x.g.from), git: toAi ? '' : LN.gitName(x.g.github || '') })); // Without details about the AI there is no name in the list by AI: such games keep their first place but are not listed
    // Same GitHub account = same person, otherwise the name counts
    const countUp = l => { const m = new Map(); for (const x of l) { if (!x.who || !toAi && x.who === HOUSE) continue; const k = x.git ? '@' + x.git.toLowerCase() : x.who, e = m.get(k) || { who: x.who, git: x.git, n: 0 }; e.n++; m.set(k, e); } return [...m.values()].sort((a, b) => b.n - a.n).slice(0, 5); };
    const graded = all.filter(x => x.value !== null).sort((a, b) => b.value - a.value), winners = graded.filter((x, i) => graded.findIndex(y => y.t === x.t) === i);
    return { many: countUp(all), winners: countUp(winners), highest: graded.filter(x => x.who).slice(0, 5), graded: graded.length };
  }
  function drawRank() {
    const s = S(), r = ranking(), choice = (t, on) => { const b = button(t, '', () => { toAi = on; drawRank(); $('wRankChoice').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }); b.setAttribute('aria-pressed', toAi === on); return b; }; $('wRankChoice').replaceChildren(choice(s.toWhom, false), choice(s.toAi, true)); document.querySelector('#wRank>.big').textContent = toAi ? s.rankAi : s.rankText;
    const list = (title, tip, lines, empty) => { const d = el('div'), o = el('ol'); d.append(el('h3', title)); if (tip) d.append(el('small', tip)); lines.forEach(([a, b, c, git]) => { const l = el('li'), x = el('span'), n = el(git ? 'a' : 'b', a); if (git) Object.assign(n, { href: 'https://github.com/' + git, target: '_blank', rel: 'noopener' }); x.append(n); if (c) x.append(el('small', c)); l.append(x, el('em', b)); o.append(l); }); d.append(lines.length ? o : el('p', empty, 'empty')); return d; };
    const few = r.graded ? s.rEmpty : s.rFew(MIN_VOTES);
    $('wLists').replaceChildren(list(s.rMany, '', r.many.map(x => [x.who, s.rGames(x.n), '', x.git]), s.rEmpty), list(s.rWinners, s.rWinnersT, r.winners.map(x => [x.who, s.rPaint(x.n), '', x.git]), few), list(s.rHighest, s.rHighestT, r.highest.map(x => [w(x.g.title), s.rPoints(x.value), toAi ? s.madeWith(x.g.ai) : s.from(w(x.g.from))]), few));
  }

  /* ---------- Criteria and construction kit ---------- */
  const ICONS = ['M32 6 60 24 32 58 4 24zM4 24h56M22 24l10 34 10-34-10-18z', 'M36 4 12 36h16l-6 24 30-36H34z', 'M10 8v48M10 12h36l-8 11 8 11H10', 'M32 6a19 19 0 0 0-10 35v7h20v-7A19 19 0 0 0 32 6zM24 57h16', 'M24 42a14 14 0 1 1 9-7l25 23-9 1-2-7-7-1-2-6-7-3', 'M12 6h22v52H12zM42 22h14v36H42M20 50h6'];
  const MAIN = FA('13-16'), build = { age: Portal.world().age, f: null, t: null, toss: [0, 0, 0], own: false }, rnd = n => Math.floor(Math.random() * n);
  const sentence = () => { const l = S().dice; return `${l[0][build.toss[0]]} ${l[1][build.toss[1]]}. ${l[2][build.toss[2]]}`; };
  const text = () => own() ? S().letter(`${$('bTopic').value.trim() || '...'} (${w(build.f.name)})`, '', null, $('bIdea').value.trim(), infoBlock(), build.age) : brief(build.f, build.t, $('bIdea').value.trim());
  const goTo = id => $(id).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  function rollDice(i) { const l = S().dice; for (const k of i === undefined ? [0, 1, 2] : [i]) build.toss[k] = (build.toss[k] + 1 + rnd(l[k].length - 1)) % l[k].length; build.own = false; drawToss(i); }
  function drawToss(isNew) {
    const k = $('bDice'); if (k.children.length !== 3) k.replaceChildren(...[0, 1, 2].map(i => button('', '', () => rollDice(i))));
    [...k.children].forEach((b, i) => { b.textContent = S().dice[i][build.toss[i]]; if (isNew !== null && (isNew === undefined || isNew === i)) { b.classList.remove('roll'); void b.offsetWidth; b.classList.add('roll'); } });
    if (!build.own) $('bIdea').value = sentence(); $('bText').textContent = text();
  }
  function drawBuild() {
    const s = S(), opt = (id, l, there) => $(id).replaceChildren(...l.map(x => Object.assign(el('option', w(x.name)), { value: x.id, selected: x === there }))); if (FA(build.age) && !FA(build.age).includes(build.f)) { build.f = FA(build.age)[0]; build.t = build.f.topics[0]; } opt('bIsland', FA(build.age) || MAIN, build.f); opt('bLevel', build.f.topics, build.t); opt('bAge', Object.entries(s.ageName).map(([id, name]) => ({ id, name })), null); $('bAge').value = build.age;
    $('bLevel').parentNode.hidden = $('bTarget').hidden = $('bChampion').hidden = own(); $('bTopicRow').hidden = !own();
    $('bTarget').replaceChildren(el('b', s.bLearning), ` ${w(build.t.target)}.`); $('bChampion').textContent = build.t.champion ? s.bBeat(w(build.t.champion.title)) : s.bFree; $('bText').textContent = text();
  }
  function take(f, t) { build.age = ageFrom(t); build.f = f; build.t = t; drawBuild(); goTo('wBuilding'); $('bLevel').focus({ preventScroll: true }); }
  function drawKit() {
    const s = S(); if (!build.f) { build.f = FA(build.age)[0]; build.t = build.f.topics[1] || build.f.topics[0]; build.toss = s.dice.map(l => rnd(l.length)); }
    $('wRules').replaceChildren(...s.good.map(([t, x], i) => { const l = el('li'), d = el('div'); l.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="${ICONS[i]}"/></svg>`; d.append(el('h3', t), el('p', x)); l.append(d); return l; }));
    drawToss(null); drawBuild(); $('bSentences').replaceChildren(...s.sentences.map(([t, x]) => { const b = button(t, '', () => LN.copyText(() => x, s.sentenceOk)); b.title = x; return b; }));
    const h = [...$('wSelf').querySelectorAll('input')].map(x => x.checked), check = () => $('wSelfOk').textContent = [...$('wSelf').querySelectorAll('input')].every(x => x.checked) ? S().selfOk : '';
    $('wSelf').replaceChildren(...s.self.map((x, i) => { const l = el('label'), c = Object.assign(el('input'), { type: 'checkbox', checked: !!h[i], id: 'wSelf' + i, onchange: check }); l.append(c, el('span', x)); return l; })); check();
  }
  $('bIsland').onchange = e => { build.f = PORTAL.allSubjects.find(f => f.id === e.target.value); build.t = build.f.topics[0]; drawBuild(); }; $('bLevel').onchange = e => { build.t = build.f.topics.find(t => t.id === e.target.value); drawBuild(); };
  $('bIdea').oninput = () => { build.own = true; $('bText').textContent = text(); }; $('bAge').onchange = e => { build.age = e.target.value; drawBuild(); }; $('bName').oninput = $('bGit').oninput = $('bTopic').oninput = $('bPrompt').onchange = () => $('bText').textContent = text(); $('bAll').onclick = () => rollDice(); $('bCopy').onclick = () => { if (own() && !$('bTopic').value.trim()) { LN.notify(S().bTopicMissing); return $('bTopic').focus(); } LN.copyText(text, S().briefOk); }; $('wGo').onclick = () => goTo('wBuilding');
  $('bStart').onclick = () => { if (own() && !$('bTopic').value.trim()) { LN.notify(S().bTopicMissing); return $('bTopic').focus(); } LN.copyText(starterFile, S().bStartOk); };
  // Evening sky behind the heading: sun, clouds, floating islands on the horizon
  const island = (x, y, k, c, d) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-120 0C-70 14 70 14 120 0 104 34 60 40 44 74 32 98 14 112 0 134-16 108-34 96-46 70-60 40-104 32-120 0z" fill="${d}"/><path d="M-126 0C-90-20-60-14-40-30-14-50 24-46 44-26 64-16 96-20 126 0 70 18-70 18-126 0z" fill="${c}"/></g>`;
  $('wIslands').innerHTML = `<circle cx="470" cy="330" r="150" fill="#ffd98a" opacity=".55"/><circle cx="470" cy="330" r="104" fill="#fff0c2" opacity=".8"/>${island(90, 215, .5, '#c9502f', '#a83a30')}${island(1350, 175, .6, '#c9502f', '#a83a30')}${island(300, 265, .3, '#d9683a', '#bf4c33')}<g fill="#ffc98a" opacity=".75"><ellipse cx="200" cy="372" rx="260" ry="34"/><ellipse cx="760" cy="380" rx="300" ry="38"/><ellipse cx="1290" cy="366" rx="250" ry="36"/></g><path d="M0 420V372q180-54 360-20t380-6 360 4 340-16V420z" fill="#3d0f28"/>`;

  /* ---------- Workbench ---------- */
  async function load(g) { try { game = { name: w(g.title), html: await getData(g) }; start(true); } catch (e) { LN.notify(S().copyError); } }
  // fresh = like the very first time. Otherwise the progress is kept, so that skipping the introduction can be tested.
  const choicePets = () => ({ none: [], one: [{ id: 'glimmi', ...PETS.start() }], three: [{ id: 'blubbo', ...PETS.start(), l: 10, d: 'shield' }, { id: 'brumsel', ...PETS.start(), l: 10, d: 'powerStone' }, { id: 'moosel', ...PETS.start(), l: 10, d: 'cookie' }] })[$('wPetChoice').value];
  function start(fresh, still) {
    if (!game) return; run?.end(); if (fresh || !state) state = { data: null, best: 0, stars: 0 }; const h = game.html, d = state; log = [];
    info = LN.info(h); P = { info: !!info.creator, size: new Blob([h]).size <= 5e6, net: !/(?:src|href)\s*=\s*["']?(?:https?:)?\/\/|url\(\s*["']?(?:https?:)?\/\/|@import|\bfetch\s*\(|XMLHttpRequest|WebSocket/i.test(h), csp: /http-equiv\s*=\s*["']?Content-Security-Policy/i.test(h), licence: /MIT[- ]?(Lizenz|licen[sc]e)/i.test(h), ready: null, intro: d.intro ? true : null, mistake: null, exit: null, result: null, final: null, save: null };
    run = LN.launch({ frame: $('wFrame'), html: h, title: game.name, start: () => ({ lang: LN.lang, data: d.data, best: d.best, stars: d.stars, age: info.age || '10-12', ...Portal.characters(choicePets()) }), open(fileType, m, error) {
      const { levelnado, type, ...rest } = m; log.unshift({ type: String(fileType), text: JSON.stringify(rest).slice(0, 400), error }); log.length = Math.min(log.length, 12);
      if (fileType === 'ready') P.ready = true; if (fileType === 'exit') P.exit = true; if (fileType === 'save') { P.save = !error && P.save !== false; if (!error) d.data = m.data; }
      if (fileType === 'intro') { P.intro = !error && P.intro !== false; if (!error) d.intro = true; } if (fileType === 'mistake') P.mistake = !error && P.mistake !== false;
      if (fileType === 'result') { P.result = !error && P.result !== false; if (!error) { d.best = Math.max(d.best, m.score); d.stars = Math.max(d.stars, m.stars); if (m.final) { P.final = true; P.intro ??= false; } } } drawCheck();
    } });
    $('wFrame').hidden = false; if (!still) $('wFrame').scrollIntoView({ block: 'center' }); const l = run; setTimeout(() => { if (run === l && P.ready === null) { P.ready = false; drawCheck(); } }, 5000); drawCheck();
  }
  // Submitting via GitHub: form (issue) with the fields filled in or a new file in the folder submissions (GitHub turns it into a fork and a pull request)
  function drawSubmit() {
    const s = S(), r = PORTAL.submitUrl, there = !!game && !!info, title = there ? new DOMParser().parseFromString(game.html, 'text/html').title.trim().slice(0, 60) || game.name : '';
    $('wSubmit').textContent = !r ? s.submitSoon : there ? '' : s.submitEmpty; const q = o => new URLSearchParams(o);
    // Uploaded file: what is in it and what is still missing. Sending still needs a recipient (not decided yet), until then the button is disabled.
    const p = $('wPackage'); p.replaceChildren(); $('wSendButton').hidden = $('wMailField').hidden = !there;
    if (there) { const missing = ['info', 'size', 'net', 'csp', 'licence', 'ready'].filter(k => P[k] === false); p.append(el('b', title)); if (P.info) p.append(el('p', s.from(info.creator))); p.append(el('p', missing.length ? s.submitMissing : P.ready ? s.submitIsReady : '')); if (missing.length) { const l = el('ul'); l.append(...missing.map(k => el('li', s.checks[k], 'no'))); p.append(l); } }
    for (const [id, u] of [['wSubmitIssue', () => `${r}/issues/new?${q({ template: 'game.yml', title: `Game: ${title}`, name: info.creator, age: info.age, level: info.level, ...(info.model && { ai: info.model }) })}`], ['wSubmitPr', () => `${r}/new/main?${q({ filename: `submissions/${(title.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'game')}.html` })}`]]) {
      const a = $(id); if (r && there) { a.href = u(); a.removeAttribute('aria-disabled'); } else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); }
    }
  }
  function drawCheck() {
    drawSubmit();
    const s = S(); $('wAgain').hidden = $('wFresh').hidden = !game; $('wGameName').textContent = game ? game.name : ''; $('wInfo').textContent = !game || !info ? '' : P.info ? [s.from(info.creator) + '.', info.model && s.madeWith(info.model), info.prompt && s.promptThere].filter(Boolean).join(' ') : s.infoMissing; $('wFrame').hidden = !game; { const n = $('wPetChoice'), v = n.value || 'mine'; n.replaceChildren(...Object.entries(s.wPetChoice).map(([k, t]) => new Option(t, k))); n.value = v; n.onchange = () => start(); $('wPetRow').hidden = !game; }
    $('wChecks').replaceChildren(...Object.entries(s.checks).map(([k, t]) => el('li', t, P[k] === true ? 'yes' : P[k] === false ? 'no' : '')), ...(P.final && P.mistake === null ? [el('small', s.noneError, 'hint')] : []));
    $('wLog').replaceChildren(...(log.length ? log.map(l => { const z = el('li', '', l.error ? 'no' : ''); z.append(el('b', l.type), ' ' + l.text + (l.error ? ' - ' + s.error[l.error] : '')); return z; }) : [el('li', s.muted)]));
  }
  function draw() {
    if (!isOpen) return; const s = S(); $('wApi').replaceChildren(...s.apiList.map(([c, t]) => { const z = el('div'); z.append(el('code', c), el('p', t)); return z; })); $('wCode').textContent = LN.CODE; $('wCodeCopy').onclick = () => LN.copyText(() => LN.CODE, s.apiOk);
    drawKit(); Lab.draw(); drawTopics(); drawRank(); drawCheck();
  }
  $('wFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; game = { name: f.name, html: await f.text() }; e.target.value = ''; start(true); }; $('wAgain').onclick = () => start();
  $('wUpload').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (!/\.html?$/i.test(f.name)) return LN.notify(S().submitNoneHtml); game = { name: f.name, html: await f.text() }; start(true, true); };
  $('wFresh').onclick = () => start(true); $('wHome').onclick = () => Portal.home();
  return { draw, open() { if (isOpen) return; isOpen = true; document.body.classList.add('build'); Lab.open(); draw(); getDataNumbers(); $('workshop').scrollTop = 0; }, close() { if (!isOpen) return; isOpen = false; document.body.classList.remove('build'); Lab.close(); run?.end(); run = null; game = null; log = []; P = {}; } };
})();
Portal.launch();
