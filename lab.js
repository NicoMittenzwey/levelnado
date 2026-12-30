// Mini game at the top of the workshop: boring at first, four switches turn it into a good game.
window.Lab = (() => {
  const { $, el, button } = LN, L = () => TEXTS[LN.lang].lab, REDUCED = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const TASK_LIST = [[3, 4], [1, 2], [2, 3], [1, 4], [2, 5], [5, 6], [1, 3], [4, 5], [3, 8]], TOP = 78, H = 150, TOL = .055;
  const on = { look: false, feeling: false, intro: false, error: false };
  let no = 0, a = 3, b = 4, full = 0, phase = 'isReady', help = false, streak = 0, step = 0, seen = false, time = 0, run = 0, ac, visible = false, celebrated = false;
  const later = (f, ms) => { const l = run; setTimeout(() => { if (l === run) f(); }, ms); };
  const fraction = () => { const s = el('span', '', 'fraction'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', `${a}/${b}`); s.append(el('span', String(a)), el('i'), el('span', String(b))); return s; };
  function beep(f, d = .14, kind = 'triangle', from = 0) { if (!on.feeling) return; try { ac ??= new AudioContext(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + from; o.type = kind; o.frequency.setValueAtTime(f, t); if (kind === 'sawtooth') o.frequency.exponentialRampToValueAtTime(f * .35, t + d); g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) {} }

  /* ---------- Picture ---------- */
  const TANK = `<rect id="lTank" x="205" y="${TOP}" width="70" height="${H}"/><rect id="lFill" x="205" width="70"/><g id="lStrokes"></g>`;
  const STARS = Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 97) % 480}" cy="${(i * 53) % 190}" r="${.7 + i % 3 * .5}" opacity="${.4 + i % 4 * .18}"/>`).join('');
  const PRETTY = `<defs>
    <linearGradient id="lSky" x2="0" y2="1"><stop stop-color="#101a4d"/><stop offset=".55" stop-color="#3b55b8"/><stop offset="1" stop-color="#7fd6e8"/></linearGradient>
    <linearGradient id="lHull"><stop stop-color="#fff"/><stop offset=".6" stop-color="#eef3fb"/><stop offset="1" stop-color="#a9b8d8"/></linearGradient>
    <linearGradient id="lRed"><stop stop-color="#ff6a4d"/><stop offset="1" stop-color="#c41f45"/></linearGradient>
    <linearGradient id="lSaft" x2="0" y2="1"><stop stop-color="#fff27a"/><stop offset="1" stop-color="#ff8a1f"/></linearGradient>
    <linearGradient id="lPlanet" x2="1" y2="1"><stop stop-color="#ffd59a"/><stop offset="1" stop-color="#e0567a"/></linearGradient>
    <clipPath id="lInner"><rect x="211" y="${TOP}" width="58" height="${H}" rx="14"/></clipPath></defs>
    <rect width="480" height="300" fill="url(#lSky)"/><g fill="#fff">${STARS}</g>
    <g class="float"><circle cx="386" cy="76" r="40" fill="url(#lPlanet)"/><path d="M352 60q30 12 68 0M348 84q36 14 76 2" stroke="#fff" stroke-opacity=".35" stroke-width="6" fill="none"/><ellipse cx="386" cy="78" rx="68" ry="13" fill="none" stroke="#ffe9b0" stroke-width="6" transform="rotate(-16 386 78)" stroke-dasharray="150 74" stroke-dashoffset="-8"/></g>
    <circle cx="74" cy="66" r="17" fill="#dff6ff"/><circle cx="68" cy="61" r="4" fill="#b5d5ea"/><circle cx="80" cy="72" r="3" fill="#b5d5ea"/>
    <g fill="#5f7fd8" opacity=".75"><path d="M0 232q50-44 104-10t96-8q70-42 140 0t140-18V300H0z"/></g><g fill="#fff" opacity=".9"><ellipse cx="50" cy="286" rx="90" ry="24"/><ellipse cx="430" cy="288" rx="96" ry="26"/><ellipse cx="140" cy="300" rx="80" ry="20"/><ellipse cx="350" cy="302" rx="80" ry="20"/></g>
    <path d="M118 262q120-22 246 0l-34 38H150z" fill="#8a4a3a"/><path d="M230 252q70 2 134 10l-34 38h-60z" fill="#6a3338"/><path d="M112 262q126-34 258 0-20 14-60 10-20 12-52 2-34 14-62 0-44 8-84-12z" fill="#6fd06a"/><path d="M130 258q110-24 222 0" stroke="#b6f28d" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g><path d="M318 252V150h14v102M318 172l14 18M332 172l-14 18M318 206l14 18M332 206l-14 18" stroke="#26315f" stroke-width="5" fill="none"/><path d="M318 160h-30" stroke="#26315f" stroke-width="7"/><circle cx="325" cy="144" r="6" fill="#ff4d5e" class="blink"/></g>
    <g id="lRocket"><g id="lFire"><path d="M216 240q24 78 48 0z" fill="#ff7a1f"/><path d="M226 240q14 48 28 0z" fill="#fff27a"/></g>
      <path d="M200 178q-34 26-30 66l34-14zM280 178q34 26 30 66l-34-14z" fill="url(#lRed)"/><path d="M200 232h80l-10 14h-60z" fill="#26315f"/>
      <path d="M198 236V92q4-52 42-76 38 24 42 76v144z" fill="url(#lHull)"/><path d="M206 64q10-32 34-48 24 16 34 48-34 10-68 0z" fill="url(#lRed)"/>
      <rect x="205" y="${TOP - 6}" width="70" height="${H + 12}" rx="19" fill="#26315f"/><g clip-path="url(#lInner)">${TANK}</g><rect x="215" y="${TOP + 6}" width="7" height="${H - 22}" rx="4" fill="#fff" opacity=".45"/></g><g id="lSparks"></g>`;
  const GRAY = `<rect width="480" height="300" fill="#e9e9e9"/>${TANK}`;
  function picture() { $('lPicture').innerHTML = on.look ? PRETTY : `<g id="lRocket">${GRAY}</g><g id="lSparks"></g>`; $('lab').classList.toggle('pretty', on.look); $('lab').classList.toggle('action', on.feeling); fillUp(); strokes(); }
  function fillUp() { const h = full * H, r = $('lFill'); r.setAttribute('y', TOP + H - h); r.setAttribute('height', h); }
  // Lines divide the tank. One marker shows the right height, the other your own.
  function strokes(part, comparison) {
    const y = t => TOP + H - t * H, l = []; if (part) l.push(`<rect class="target" x="205" width="70" y="${y(a / b)}" height="${a / b * H}"/>`);
    if (help || part) for (let i = 1; i < b; i++) l.push(`<path class="stroke" d="M205 ${y(i / b)}h70"/>`);
    if (comparison) l.push(`<path class="goalGrid" d="M199 ${y(a / b)}h82"/>`); $('lStrokes').innerHTML = l.join('');
  }
  function sparks(n, colorful) {
    if (REDUCED || !on.feeling) return; const g = $('lSparks'), f = ['#ffd02e', '#ff6a4d', '#7ff0ff', '#fff', '#8dff9a']; g.innerHTML = Array.from({ length: n }, (_, i) => `<circle cx="240" cy="${colorful ? 130 : 246}" r="${3 + i % 4}" fill="${colorful ? f[i % 5] : i % 2 ? '#fff' : '#ffc37a'}"/>`).join('');
    [...g.children].forEach(c => { const w = Math.random() * Math.PI * (colorful ? 2 : 1), r = 70 + Math.random() * 150; c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(w) * r}px,${Math.sin(w) * r * (colorful ? 1 : .28)}px)`, opacity: 0 }], { duration: 700 + Math.random() * 600, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'forwards' }); }); later(() => g.replaceChildren(), 1400);
  }

  /* ---------- Flow ---------- */
  function desk(...k) { $('lDesk').replaceChildren(...k); }
  function shout(t, kind) { $('lShout').textContent = t; $('lShout').className = kind || ''; }
  function task() {
    phase = 'isReady'; full = 0; $('lFire')?.classList.remove('on'); fillUp(); strokes(); shout('');
    const t = el('p', '', 'task'), k = el('button', L().button, 'refuelling'); t.append(L().refuel + ' ', fraction(), ' ' + L().full);
    k.onpointerdown = e => { if (e.button) return; e.preventDefault(); try { k.setPointerCapture(e.pointerId); } catch (x) {} k.focus({ preventScroll: true }); refuel(); }; k.onpointerup = k.onpointercancel = k.onblur = lass; k.oncontextmenu = e => e.preventDefault();
    k.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); refuel(); } else if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); }; k.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); lass(); } };
    desk(t, k); if (on.intro && seen) desk(t, k, button(L().show, 'beside', intro));
  }
  function isNew() { no = (no + 1) % TASK_LIST.length; [a, b] = TASK_LIST[no]; help = false; task(); }
  function refuel() { if (phase !== 'isReady') return; phase = 'refuelling'; time = 0; shout(''); if (on.feeling) $('lPicture').classList.add('shake'); requestAnimationFrame(ribbon); }
  function ribbon(j) { if (phase !== 'refuelling') return; if (time) { const old = Math.floor(full * 12); full = Math.min(1, full + Math.min(.05, (j - time) / 1000) * .4); if (Math.floor(full * 12) !== old) beep(220 + full * 420, .09); fillUp(); } time = j; full >= 1 ? lass() : requestAnimationFrame(ribbon); }
  function lass() {
    if (phase !== 'refuelling') return; $('lPicture').classList.remove('shake'); if (full < .02) { phase = 'isReady'; full = 0; fillUp(); return; }
    phase = 'flight'; const r = $('lRocket');
    if (Math.abs(full - a / b) <= TOL) {
      streak++; shout(on.feeling ? L().streak(streak) : L().correct, 'yes'); [523, 659, 784, 1047].forEach((f, i) => beep(f, .18, 'triangle', i * .08)); $('lFire')?.classList.add('on'); sparks(26);
      if (on.feeling && !REDUCED) r.animate([{ transform: 'none' }, { transform: 'translateY(4px)', offset: .15 }, { transform: 'translateY(-340px)' }], { duration: 1250, easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'forwards' });
      later(() => { r.getAnimations().forEach(x => x.cancel()); isNew(); }, on.feeling ? 1700 : 1300);
    } else {
      streak = 0; shout(L().wrong, 'no'); beep(240, .5, 'sawtooth'); if (on.feeling && !REDUCED) r.animate([{ transform: 'none' }, { transform: 'translateY(-34px) rotate(5deg)' }, { transform: 'translateY(0) rotate(-3deg)' }, { transform: 'translateY(-7px)' }, { transform: 'none' }], { duration: 750, easing: 'ease-out' });
      on.error ? later(explainAll, on.feeling ? 800 : 300) : later(isNew, 1300);
    }
  }
  function explainAll() {
    phase = 'explained'; shout(''); strokes(true, true); const s = L(), tooMuch = full > a / b, t = Math.round(full * b * 2) / 2, d = el('dl');
    for (const [k, x] of [[s.what, Math.abs(full * b - a) < .5 ? s.nearly(tooMuch) : s.whatT(t.toLocaleString(LN.lang), b, tooMuch)], [s.why, s.whyT(a, b)], [s.how, s.howT(a)]]) { const z = el('div'); z.append(el('dt', k), el('dd', x)); d.append(z); }
    const w = button(s.again, 'refuelling', () => { help = true; task(); $('lDesk').querySelector('.refuelling').focus({ preventScroll: true }); }); desk(d, w);
  }
  function intro() { run++; phase = 'intro'; step = 0; help = false; shout(''); showStep(); }
  function showStep() {
    const s = L(), last = step === 2, k = el('div', '', 'buttons'), points = el('span', '', 'points'); help = true; full = 0; fillUp(); strokes(step > 0); run++;
    const end = () => { run++; seen = true; help = !!last; task(); $('lDesk').querySelector('.refuelling').focus({ preventScroll: true }); };
    for (let i = 0; i < 3; i++) points.append(el('i', '', i === step ? 'there' : '')); k.append(button(s.skip, 'beside', end), button(last ? s.go : s.next, 'refuelling', last ? end : () => { step++; showStep(); $('lDesk').querySelector('.refuelling').focus({ preventScroll: true }); }));
    const t = el('p', s.steps(a, b)[step], 'task small'); desk(points, t, k);
    if (last) { const l = run; let s0 = 0; const show = j => { if (l !== run || phase !== 'intro') return; s0 ||= j; full = REDUCED ? a / b : Math.min(a / b, Math.max(0, (j - s0) / 1000 % 3.2 - .3) * .5); fillUp(); if (!REDUCED && visible) requestAnimationFrame(show); }; requestAnimationFrame(show); }
  }
  function toggle(k) {
    run++; $('lPicture').classList.remove('shake'); on[k] = !on[k]; help = false; picture(); switches(); const n = Object.values(on).filter(Boolean).length;
    if (!on[k]) return task();
    // Every switch shows at once what it does
    if (k === 'intro') { seen = false; intro(); } else if (k === 'error') { [a, b] = TASK_LIST[no = 0]; full = .5; fillUp(); explainAll(); } else task();
    if (k === 'feeling') { $('lFire')?.classList.add('on'); later(() => $('lFire')?.classList.remove('on'), 900); [392, 523, 659].forEach((f, i) => beep(f, .15, 'triangle', i * .07)); sparks(20); }
    if (n === 4 && !celebrated) { celebrated = true; sparks(60, true); [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, .22, 'triangle', i * .09)); }
  }
  function switches() {
    const n = Object.values(on).filter(Boolean).length; $('lState').textContent = L().state[n];
    if ($('lSwitches').children.length !== 4) $('lSwitches').replaceChildren(...Object.keys(on).map(k => { const b = el('button'); b.dataset.k = k; b.setAttribute('role', 'switch'); b.append(el('i'), el('b'), el('span')); b.onclick = () => toggle(k); return b; }));
    for (const b of $('lSwitches').children) { const [t, u] = L().switches[b.dataset.k]; b.setAttribute('aria-checked', on[b.dataset.k]); b.children[1].textContent = t; b.children[2].textContent = u; }
  }
  return { draw() { run++; $('lab').setAttribute('aria-label', TEXTS[LN.lang].wLab); picture(); switches(); phase === 'explained' ? explainAll() : phase === 'intro' ? showStep() : task(); }, open() { visible = true; }, close() { visible = false; run++; if (phase !== 'isReady') { phase = 'isReady'; full = 0; } } };
})();
