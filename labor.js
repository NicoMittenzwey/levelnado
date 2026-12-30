// Mini-Spiel oben in der Werkstatt: erst langweilig, mit vier Schaltern wird daraus ein gutes Spiel.
window.Labor = (() => {
  const { $, el, knopf } = LN, L = () => TEXTE[LN.sp].lab, RUHIG = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const AUFG = [[3, 4], [1, 2], [2, 3], [1, 4], [2, 5], [5, 6], [1, 3], [4, 5], [3, 8]], OBEN = 78, H = 150, TOL = .055;
  const an = { look: false, gefuehl: false, intro: false, fehler: false };
  let nr = 0, a = 3, b = 4, voll = 0, ph = 'bereit', hilfe = false, serie = 0, schritt = 0, gesehen = false, zeit = 0, lauf = 0, ac, sicht = false, gefeiert = false;
  const spaeter = (f, ms) => { const l = lauf; setTimeout(() => { if (l === lauf) f(); }, ms); };
  const bruch = () => { const s = el('span', '', 'bruch'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', `${a}/${b}`); s.append(el('span', String(a)), el('i'), el('span', String(b))); return s; };
  function pieps(f, d = .14, art = 'triangle', ab = 0) { if (!an.gefuehl) return; try { ac ??= new AudioContext(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + ab; o.type = art; o.frequency.setValueAtTime(f, t); if (art === 'sawtooth') o.frequency.exponentialRampToValueAtTime(f * .35, t + d); g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) {} }

  /* ---------- Bild ---------- */
  const TANK = `<rect id="lTank" x="205" y="${OBEN}" width="70" height="${H}"/><rect id="lFuell" x="205" width="70"/><g id="lStriche"></g>`;
  const STERNE = Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 97) % 480}" cy="${(i * 53) % 190}" r="${.7 + i % 3 * .5}" opacity="${.4 + i % 4 * .18}"/>`).join('');
  const SCHOEN = `<defs>
    <linearGradient id="lHimmel" x2="0" y2="1"><stop stop-color="#101a4d"/><stop offset=".55" stop-color="#3b55b8"/><stop offset="1" stop-color="#7fd6e8"/></linearGradient>
    <linearGradient id="lRumpf"><stop stop-color="#fff"/><stop offset=".6" stop-color="#eef3fb"/><stop offset="1" stop-color="#a9b8d8"/></linearGradient>
    <linearGradient id="lRot"><stop stop-color="#ff6a4d"/><stop offset="1" stop-color="#c41f45"/></linearGradient>
    <linearGradient id="lSaft" x2="0" y2="1"><stop stop-color="#fff27a"/><stop offset="1" stop-color="#ff8a1f"/></linearGradient>
    <linearGradient id="lPlanet" x2="1" y2="1"><stop stop-color="#ffd59a"/><stop offset="1" stop-color="#e0567a"/></linearGradient>
    <clipPath id="lInnen"><rect x="211" y="${OBEN}" width="58" height="${H}" rx="14"/></clipPath></defs>
    <rect width="480" height="300" fill="url(#lHimmel)"/><g fill="#fff">${STERNE}</g>
    <g class="schweb"><circle cx="386" cy="76" r="40" fill="url(#lPlanet)"/><path d="M352 60q30 12 68 0M348 84q36 14 76 2" stroke="#fff" stroke-opacity=".35" stroke-width="6" fill="none"/><ellipse cx="386" cy="78" rx="68" ry="13" fill="none" stroke="#ffe9b0" stroke-width="6" transform="rotate(-16 386 78)" stroke-dasharray="150 74" stroke-dashoffset="-8"/></g>
    <circle cx="74" cy="66" r="17" fill="#dff6ff"/><circle cx="68" cy="61" r="4" fill="#b5d5ea"/><circle cx="80" cy="72" r="3" fill="#b5d5ea"/>
    <g fill="#5f7fd8" opacity=".75"><path d="M0 232q50-44 104-10t96-8q70-42 140 0t140-18V300H0z"/></g><g fill="#fff" opacity=".9"><ellipse cx="50" cy="286" rx="90" ry="24"/><ellipse cx="430" cy="288" rx="96" ry="26"/><ellipse cx="140" cy="300" rx="80" ry="20"/><ellipse cx="350" cy="302" rx="80" ry="20"/></g>
    <path d="M118 262q120-22 246 0l-34 38H150z" fill="#8a4a3a"/><path d="M230 252q70 2 134 10l-34 38h-60z" fill="#6a3338"/><path d="M112 262q126-34 258 0-20 14-60 10-20 12-52 2-34 14-62 0-44 8-84-12z" fill="#6fd06a"/><path d="M130 258q110-24 222 0" stroke="#b6f28d" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g><path d="M318 252V150h14v102M318 172l14 18M332 172l-14 18M318 206l14 18M332 206l-14 18" stroke="#26315f" stroke-width="5" fill="none"/><path d="M318 160h-30" stroke="#26315f" stroke-width="7"/><circle cx="325" cy="144" r="6" fill="#ff4d5e" class="blink"/></g>
    <g id="lRakete"><g id="lFeuer"><path d="M216 240q24 78 48 0z" fill="#ff7a1f"/><path d="M226 240q14 48 28 0z" fill="#fff27a"/></g>
      <path d="M200 178q-34 26-30 66l34-14zM280 178q34 26 30 66l-34-14z" fill="url(#lRot)"/><path d="M200 232h80l-10 14h-60z" fill="#26315f"/>
      <path d="M198 236V92q4-52 42-76 38 24 42 76v144z" fill="url(#lRumpf)"/><path d="M206 64q10-32 34-48 24 16 34 48-34 10-68 0z" fill="url(#lRot)"/>
      <rect x="205" y="${OBEN - 6}" width="70" height="${H + 12}" rx="19" fill="#26315f"/><g clip-path="url(#lInnen)">${TANK}</g><rect x="215" y="${OBEN + 6}" width="7" height="${H - 22}" rx="4" fill="#fff" opacity=".45"/></g><g id="lFunken"></g>`;
  const GRAU = `<rect width="480" height="300" fill="#e9e9e9"/>${TANK}`;
  function bild() { $('lBild').innerHTML = an.look ? SCHOEN : `<g id="lRakete">${GRAU}</g><g id="lFunken"></g>`; $('labor').classList.toggle('schoen', an.look); $('labor').classList.toggle('action', an.gefuehl); fuelle(); striche(); }
  function fuelle() { const h = voll * H, r = $('lFuell'); r.setAttribute('y', OBEN + H - h); r.setAttribute('height', h); }
  // Striche teilen den Tank. ziel zeigt die richtige Hoehe, du die eigene.
  function striche(teil, vergleich) {
    const y = t => OBEN + H - t * H, l = []; if (teil) l.push(`<rect class="ziel" x="205" width="70" y="${y(a / b)}" height="${a / b * H}"/>`);
    if (hilfe || teil) for (let i = 1; i < b; i++) l.push(`<path class="strich" d="M205 ${y(i / b)}h70"/>`);
    if (vergleich) l.push(`<path class="soll" d="M199 ${y(a / b)}h82"/>`); $('lStriche').innerHTML = l.join('');
  }
  function funken(n, bunt) {
    if (RUHIG || !an.gefuehl) return; const g = $('lFunken'), f = ['#ffd02e', '#ff6a4d', '#7ff0ff', '#fff', '#8dff9a']; g.innerHTML = Array.from({ length: n }, (_, i) => `<circle cx="240" cy="${bunt ? 130 : 246}" r="${3 + i % 4}" fill="${bunt ? f[i % 5] : i % 2 ? '#fff' : '#ffc37a'}"/>`).join('');
    [...g.children].forEach(c => { const w = Math.random() * Math.PI * (bunt ? 2 : 1), r = 70 + Math.random() * 150; c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(w) * r}px,${Math.sin(w) * r * (bunt ? 1 : .28)}px)`, opacity: 0 }], { duration: 700 + Math.random() * 600, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'forwards' }); }); spaeter(() => g.replaceChildren(), 1400);
  }

  /* ---------- Ablauf ---------- */
  function pult(...k) { $('lPult').replaceChildren(...k); }
  function ruf(t, art) { $('lRuf').textContent = t; $('lRuf').className = art || ''; }
  function aufgabe() {
    ph = 'bereit'; voll = 0; $('lFeuer')?.classList.remove('an'); fuelle(); striche(); ruf('');
    const t = el('p', '', 'aufgabe'), k = el('button', L().knopf, 'tanken'); t.append(L().tanke + ' ', bruch(), ' ' + L().voll);
    k.onpointerdown = e => { if (e.button) return; e.preventDefault(); try { k.setPointerCapture(e.pointerId); } catch (x) {} k.focus({ preventScroll: true }); tanke(); }; k.onpointerup = k.onpointercancel = k.onblur = lass; k.oncontextmenu = e => e.preventDefault();
    k.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); tanke(); } else if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); }; k.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); lass(); } };
    pult(t, k); if (an.intro && gesehen) pult(t, k, knopf(L().zeig, 'neben', intro));
  }
  function neu() { nr = (nr + 1) % AUFG.length; [a, b] = AUFG[nr]; hilfe = false; aufgabe(); }
  function tanke() { if (ph !== 'bereit') return; ph = 'tanken'; zeit = 0; ruf(''); if (an.gefuehl) $('lBild').classList.add('ruettel'); requestAnimationFrame(schleife); }
  function schleife(j) { if (ph !== 'tanken') return; if (zeit) { const alt = Math.floor(voll * 12); voll = Math.min(1, voll + Math.min(.05, (j - zeit) / 1000) * .4); if (Math.floor(voll * 12) !== alt) pieps(220 + voll * 420, .09); fuelle(); } zeit = j; voll >= 1 ? lass() : requestAnimationFrame(schleife); }
  function lass() {
    if (ph !== 'tanken') return; $('lBild').classList.remove('ruettel'); if (voll < .02) { ph = 'bereit'; voll = 0; fuelle(); return; }
    ph = 'flug'; const r = $('lRakete');
    if (Math.abs(voll - a / b) <= TOL) {
      serie++; ruf(an.gefuehl ? L().serie(serie) : L().richtig, 'ja'); [523, 659, 784, 1047].forEach((f, i) => pieps(f, .18, 'triangle', i * .08)); $('lFeuer')?.classList.add('an'); funken(26);
      if (an.gefuehl && !RUHIG) r.animate([{ transform: 'none' }, { transform: 'translateY(4px)', offset: .15 }, { transform: 'translateY(-340px)' }], { duration: 1250, easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'forwards' });
      spaeter(() => { r.getAnimations().forEach(x => x.cancel()); neu(); }, an.gefuehl ? 1700 : 1300);
    } else {
      serie = 0; ruf(L().falsch, 'nein'); pieps(240, .5, 'sawtooth'); if (an.gefuehl && !RUHIG) r.animate([{ transform: 'none' }, { transform: 'translateY(-34px) rotate(5deg)' }, { transform: 'translateY(0) rotate(-3deg)' }, { transform: 'translateY(-7px)' }, { transform: 'none' }], { duration: 750, easing: 'ease-out' });
      an.fehler ? spaeter(erklaere, an.gefuehl ? 800 : 300) : spaeter(neu, 1300);
    }
  }
  function erklaere() {
    ph = 'erklaert'; ruf(''); striche(true, true); const s = L(), zuviel = voll > a / b, t = Math.round(voll * b * 2) / 2, d = el('dl');
    for (const [k, x] of [[s.was, Math.abs(voll * b - a) < .5 ? s.knapp(zuviel) : s.wasT(t.toLocaleString(LN.sp), b, zuviel)], [s.warum, s.warumT(a, b)], [s.wie, s.wieT(a)]]) { const z = el('div'); z.append(el('dt', k), el('dd', x)); d.append(z); }
    const w = knopf(s.nochmal, 'tanken', () => { hilfe = true; aufgabe(); $('lPult').querySelector('.tanken').focus({ preventScroll: true }); }); pult(d, w);
  }
  function intro() { lauf++; ph = 'intro'; schritt = 0; hilfe = false; ruf(''); zeigSchritt(); }
  function zeigSchritt() {
    const s = L(), letzter = schritt === 2, k = el('div', '', 'knoepfe'), punkte = el('span', '', 'punkte'); hilfe = true; voll = 0; fuelle(); striche(schritt > 0); lauf++;
    const ende = () => { lauf++; gesehen = true; hilfe = !!letzter; aufgabe(); $('lPult').querySelector('.tanken').focus({ preventScroll: true }); };
    for (let i = 0; i < 3; i++) punkte.append(el('i', '', i === schritt ? 'da' : '')); k.append(knopf(s.skip, 'neben', ende), knopf(letzter ? s.los : s.weiter, 'tanken', letzter ? ende : () => { schritt++; zeigSchritt(); $('lPult').querySelector('.tanken').focus({ preventScroll: true }); }));
    const t = el('p', s.schritte(a, b)[schritt], 'aufgabe klein'); pult(punkte, t, k);
    if (letzter) { const l = lauf; let s0 = 0; const zeig = j => { if (l !== lauf || ph !== 'intro') return; s0 ||= j; voll = RUHIG ? a / b : Math.min(a / b, Math.max(0, (j - s0) / 1000 % 3.2 - .3) * .5); fuelle(); if (!RUHIG && sicht) requestAnimationFrame(zeig); }; requestAnimationFrame(zeig); }
  }
  function schalte(k) {
    lauf++; $('lBild').classList.remove('ruettel'); an[k] = !an[k]; hilfe = false; bild(); schalter(); const n = Object.values(an).filter(Boolean).length;
    if (!an[k]) return aufgabe();
    // Jeder Schalter zeigt sofort, was er bringt
    if (k === 'intro') { gesehen = false; intro(); } else if (k === 'fehler') { [a, b] = AUFG[nr = 0]; voll = .5; fuelle(); erklaere(); } else aufgabe();
    if (k === 'gefuehl') { $('lFeuer')?.classList.add('an'); spaeter(() => $('lFeuer')?.classList.remove('an'), 900); [392, 523, 659].forEach((f, i) => pieps(f, .15, 'triangle', i * .07)); funken(20); }
    if (n === 4 && !gefeiert) { gefeiert = true; funken(60, true); [523, 659, 784, 1047, 1319].forEach((f, i) => pieps(f, .22, 'triangle', i * .09)); }
  }
  function schalter() {
    const n = Object.values(an).filter(Boolean).length; $('lStand').textContent = L().stand[n];
    if ($('lSchalter').children.length !== 4) $('lSchalter').replaceChildren(...Object.keys(an).map(k => { const b = el('button'); b.dataset.k = k; b.setAttribute('role', 'switch'); b.append(el('i'), el('b'), el('span')); b.onclick = () => schalte(k); return b; }));
    for (const b of $('lSchalter').children) { const [t, u] = L().schalter[b.dataset.k]; b.setAttribute('aria-checked', an[b.dataset.k]); b.children[1].textContent = t; b.children[2].textContent = u; }
  }
  return { zeichne() { lauf++; $('labor').setAttribute('aria-label', TEXTE[LN.sp].wLab); bild(); schalter(); ph === 'erklaert' ? erklaere() : ph === 'intro' ? zeigSchritt() : aufgabe(); }, auf() { sicht = true; }, zu() { sicht = false; lauf++; if (ph !== 'bereit') { ph = 'bereit'; voll = 0; } } };
})();
