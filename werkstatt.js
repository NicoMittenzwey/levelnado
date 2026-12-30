// Werkstatt fuer alle, die Spiele bauen: Kriterien, Baukasten mit Ideen-Wuerfel, Pruefstand, Level, Schnittstelle. Das Mini-Spiel oben steht in labor.js.
window.Werkstatt = (() => {
  const { $, w, el, knopf } = LN; let offen = false, filter = 'alle', nurFrei = false, lauf = null, spiel = null, stand = null, log = [], P = {}, zahlen = {}, info = null, nachKi = false;
  const S = () => TEXTE[LN.sp], lb = a => a.map(x => S().lb(...x.split('.'))).join(', '), plan = (f, t) => t.plan ? w(t.plan) : S().plan(w(f.name), lb(t.gym), lb(t.os));
const FA = a => PORTAL.welten.find(x => x.alter === a)?.faecher, eigen = () => !FA(bau.alter); // Altersstufen ohne Welt haben keine Level, dort zaehlt das eigene Thema
  const infoDaten = () => { const n = $('bName').value.trim(), h = LN.gitName($('bGit').value.trim().replace(/^@/, '')), i = $('bIdee').value.trim(); return { creator: n, ...(h && { github: h }), age: bau.alter, level: eigen() ? `${bau.f.id}: ${$('bThema').value.trim()}` : `${bau.f.id}-${bau.t.id}`, model: LN.MODELL, ...($('bPrompt').checked && i && { prompt: i }) }; }, infoBlock = () => LN.infoBlock(infoDaten());
  // Startdatei fuer alle, die selbst programmieren: ein winziges Spiel, das jede Pruefung der Werkbank besteht
  const startdatei = () => { const k = S().startKommentar, i = infoDaten(); if ($('bHuman').checked) i.model = LN.HUMAN; else delete i.model; return `<!DOCTYPE html>
<!-- ${k[0]} -->
<html lang="${LN.sp}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:">
<title>${LN.sp === 'de' ? 'Mein Spiel' : 'My game'}</title>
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
  en: { intro: 'Add the two numbers and pick the right sum.', go: 'Got it', skip: 'Skip', next: 'Next', again: 'Play again', end: n => n + ' of 5 correct!',
    what: (a, b, x) => 'You picked ' + x + ' for ' + a + ' + ' + b + '.', why: (a, b, x) => x + ' is ' + (x > a + b ? 'too big' : 'too small') + '.', how: (a, b) => 'Start at ' + a + ' and count ' + b + ' further: ' + (a + b) + '.' },
  de: { intro: 'Zähl die beiden Zahlen zusammen und wähl das Ergebnis.', go: 'Verstanden', skip: 'Überspringen', next: 'Weiter', again: 'Noch mal', end: n => n + ' von 5 richtig!',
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
    show(T.end(right), pics.cheer, [T.again, () => { task = right = 0; next(); }]);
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
  const auftrag = (f, t, idee) => S().brief(w(t.name), w(t.ziel) + '. ' + plan(f, t), t.champion && { titel: w(t.champion.titel), kurz: w(t.champion.kurz) }, idee, infoBlock(), alterVon(t));
  const hole = async g => { const a = await fetch(g.datei); if (!a.ok) throw 0; return a.text(); };

  // Summen aller Kinder vom Zaehldienst
  async function holeZahlen() { if (!PORTAL.zaehldienst) return; try { const a = await fetch(PORTAL.zaehldienst); if (!a.ok) throw 0; zahlen = await a.json(); if (offen) { zeichneThemen(); zeichneRang(); } } catch (e) { if (offen) LN.melde(S().keineZahlen); } }
  function summen(c, g) {
    const s = S(), z = zahlen[c?.id], n = z?.noten?.[g.id], d = z?.duelle?.[g.id], l = []; if (n) l.push(el('small', s.alleNoten(n, s.noten)));
    if (d && g !== c) { l.push(el('small', s.duell(d))); if (d.vorschlag) l.push(el('strong', s.vorschlag, 'vorschlag')); } return l;
  }

  /* ---------- Level mit ihren besten Spielen ---------- */
  const MIN_STIMMEN = 10, KURZ = 3, LANG = 7; // ab so vielen Stimmen zaehlt eine Bewertung; so viele Spiele zeigt ein Level zu und aufgeklappt
  const mehr = new Set(), alterVon = t => t.alter || PORTAL.alter; let alterF = Portal.welt().alter;
  // Bewertung aller Kinder: Mega zaehlt voll, Ganz gut halb. wert ist null, solange Stimmen fehlen.
  function wertung(g) { const n = Object.values(zahlen).reduce((a, z) => a.map((x, i) => x + (z?.noten?.[g.id]?.[i] || 0)), [0, 0, 0]), stimmen = n[0] + n[1] + n[2]; return { stimmen, wert: stimmen >= MIN_STIMMEN ? Math.round((n[2] + n[1] / 2) / stimmen * 100) : null }; }
  // Bestbewertete zuerst, danach Spiele ohne genug Stimmen: Champion, Herausforderer, fruehere
  const spieleVon = t => [t.champion, ...t.herausforderer, ...t.frueher].filter(Boolean).map(g => ({ t, g, ...wertung(g) })).sort((a, b) => (b.wert ?? -1) - (a.wert ?? -1));

  function spielZeile(f, t, x, i, auf) {
    const s = S(), { g } = x, c = t.champion, d = Object.assign(el('details'), { open: auf.has(g.id) }), k = el('summary'), wer = el('span'), note = el('em'), i2 = el('div', '', 'innen'), r = el('div', '', 'reihe'); d.dataset.id = g.id;
    wer.append(el('b', w(g.titel)), el('small', s.von(w(g.von)))); if (g === c) wer.append(el('small', s.zuerst, 'zuerst'));
    if (x.wert === null) note.append(el('small', x.stimmen ? s.nochStimmen(MIN_STIMMEN - x.stimmen) : s.ohneStimmen)); else { note.append(el('b', s.rPunkte(x.wert)), el('small', s.stimmen(x.stimmen))); const bar = el('i', '', 'balken'), voll = el('i'); voll.style.width = x.wert + '%'; bar.append(voll); note.append(bar); }
    k.append(el('span', x.wert === null ? '' : String(i + 1), 'rang'), wer, note); i2.append(el('p', w(g.kurz)), el('small', s.spricht(g.sprachen.map(l => TEXTE[l]?.sprache || l).join(', ')) + '.'), ...(g.ki ? [el('small', s.womit(g.ki))] : []), ...summen(c, g));
    if (Portal.wertung[g.id]) i2.append(el('small', s.note(s.noten[Portal.wertung[g.id] - 1]))); r.append(knopf(s.pruefen, '', () => lade(g)), knopf(s.code, '', () => LN.kopiere(() => hole(g), s.codeOk))); if (g.prompt) r.append(knopf(s.prompt, '', () => LN.kopiere(() => g.prompt, s.promptOk))); i2.append(r); d.append(k, i2); return d;
  }
  function zeichneThemen() {
    const s = S(), auf = new Set([...$('wListe').querySelectorAll('details[open]')].map(d => d.dataset.id)), wahl = (id, l, da, tun) => $(id).replaceChildren(...l.map(x => { const b = knopf(w(x.name), '', () => { tun(x.id); zeichneThemen(); $(id).querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }); b.setAttribute('aria-pressed', da === x.id); return b; }));
    wahl('wAlter', [{ id: 'alle', name: s.alleAlter }, ...Object.entries(s.alterName).map(([id, name]) => ({ id, name }))], alterF, x => { alterF = x; filter = 'alle'; }); wahl('wFilter', [{ id: 'alle', name: s.alle }, ...(FA(alterF) || [])], filter, x => filter = x);
    $('fInselT').hidden = $('wFilter').hidden = !FA(alterF); $('wFreiZeile').hidden = !PORTAL.alleFaecher.some(f => f.themen.some(t => !t.champion)); $('wFrei').checked = nurFrei; $('wFrei').onchange = e => { nurFrei = e.target.checked; zeichneThemen(); };
    const l = PORTAL.alleFaecher.filter(f => filter === 'alle' || f.id === filter).flatMap(f => f.themen.filter(t => (!nurFrei || !t.champion) && (alterF === 'alle' || alterVon(t) === alterF)).map(t => {
      const a = el('article'), k = el('div', '', 'wLevel'), id = `${f.id}-${t.id}`, alle = spieleVon(t), h = el('h3', w(t.name)), offen = mehr.has(id); k.append(h, el('p', `${w(f.name)}, ${s.klasse(t.klassen)}, ${s.alterName[alterVon(t)]}`), el('small', w(t.ziel) + '. ' + plan(f, t)), knopf(s.nimm, '', () => nimm(f, t)));
      const o = el('div', '', 'wSpiele'); if (!alle.length) o.append(el('p', s.bFrei)); o.append(...alle.slice(0, offen ? LANG : KURZ).map((x, i) => spielZeile(f, t, x, i, auf)));
      if (alle.length > KURZ) { const b = knopf(offen ? s.wenigerSpiele : '...', 'mehr', () => { offen ? mehr.delete(id) : mehr.add(id); zeichneThemen(); $('wListe').querySelector(`[data-mehr="${id}"]`).focus({ preventScroll: true }); }); b.dataset.mehr = id; b.setAttribute('aria-expanded', offen); b.setAttribute('aria-label', offen ? s.wenigerSpiele : s.mehrSpiele(Math.min(LANG, alle.length))); b.title = b.getAttribute('aria-label'); o.append(b); }
      a.append(k, o); return a;
    }));
    if (!l.length) { const a = el('div', '', 'wLeer'); a.append(el('p', alterF !== 'alle' && !PORTAL.alleFaecher.some(f => f.themen.some(t => alterVon(t) === alterF)) ? s.keinLevelAlter : s.nichtsDa)); if (alterF !== 'alle') a.append(knopf(s.erstesBauen, 'haupt', () => { bau.alter = alterF; zeichneBau(); hin('wBauen'); })); l.push(a); }
    $('wListe').replaceChildren(...l);
  }

  /* ---------- Bestenlisten: aus von und ki in themen.js, Bewertungen vom Zaehldienst ---------- */
  const HAUS = 'Levelnado'; // eigene Spiele der Plattform zaehlen bei den Erbauern nicht mit
  function rangliste() {
    const alle = PORTAL.alleFaecher.flatMap(f => f.themen.flatMap(spieleVon)).map(x => ({ ...x, wer: nachKi ? x.g.ki : w(x.g.von), git: nachKi ? '' : LN.gitName(x.g.github || '') })); // Ohne Angabe zur KI gibt es in der Liste nach KI kein wer: Solche Spiele behalten ihren Platz 1, werden aber nicht aufgefuehrt
    // Gleiches GitHub-Konto = gleiche Person, sonst zaehlt der Name
    const zaehle = l => { const m = new Map(); for (const x of l) { if (!x.wer || !nachKi && x.wer === HAUS) continue; const k = x.git ? '@' + x.git.toLowerCase() : x.wer, e = m.get(k) || { wer: x.wer, git: x.git, n: 0 }; e.n++; m.set(k, e); } return [...m.values()].sort((a, b) => b.n - a.n).slice(0, 5); };
    const benotet = alle.filter(x => x.wert !== null).sort((a, b) => b.wert - a.wert), sieger = benotet.filter((x, i) => benotet.findIndex(y => y.t === x.t) === i);
    return { viele: zaehle(alle), sieger: zaehle(sieger), beste: benotet.filter(x => x.wer).slice(0, 5), benotet: benotet.length };
  }
  function zeichneRang() {
    const s = S(), r = rangliste(), wahl = (t, an) => { const b = knopf(t, '', () => { nachKi = an; zeichneRang(); $('wRangWahl').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }); b.setAttribute('aria-pressed', nachKi === an); return b; }; $('wRangWahl').replaceChildren(wahl(s.nachWem, false), wahl(s.nachKi, true)); document.querySelector('#wRang>.gross').textContent = nachKi ? s.rangKi : s.rangText;
    const liste = (titel, tipp, zeilen, leer) => { const d = el('div'), o = el('ol'); d.append(el('h3', titel)); if (tipp) d.append(el('small', tipp)); zeilen.forEach(([a, b, c, git]) => { const l = el('li'), x = el('span'), n = el(git ? 'a' : 'b', a); if (git) Object.assign(n, { href: 'https://github.com/' + git, target: '_blank', rel: 'noopener' }); x.append(n); if (c) x.append(el('small', c)); l.append(x, el('em', b)); o.append(l); }); d.append(zeilen.length ? o : el('p', leer, 'leer')); return d; };
    const wenig = r.benotet ? s.rLeer : s.rWenig(MIN_STIMMEN);
    $('wListen').replaceChildren(liste(s.rViele, '', r.viele.map(x => [x.wer, s.rSpiele(x.n), '', x.git]), s.rLeer), liste(s.rSieger, s.rSiegerT, r.sieger.map(x => [x.wer, s.rMal(x.n), '', x.git]), wenig), liste(s.rBeste, s.rBesteT, r.beste.map(x => [w(x.g.titel), s.rPunkte(x.wert), nachKi ? s.womit(x.g.ki) : s.von(w(x.g.von))]), wenig));
  }

  /* ---------- Kriterien und Baukasten ---------- */
  const ICONS = ['M32 6 60 24 32 58 4 24zM4 24h56M22 24l10 34 10-34-10-18z', 'M36 4 12 36h16l-6 24 30-36H34z', 'M10 8v48M10 12h36l-8 11 8 11H10', 'M32 6a19 19 0 0 0-10 35v7h20v-7A19 19 0 0 0 32 6zM24 57h16', 'M24 42a14 14 0 1 1 9-7l25 23-9 1-2-7-7-1-2-6-7-3', 'M12 6h22v52H12zM42 22h14v36H42M20 50h6'];
  const HAUPT = FA('13-16'), bau = { alter: Portal.welt().alter, f: null, t: null, wurf: [0, 0, 0], eigen: false }, zz = n => Math.floor(Math.random() * n);
  const satz = () => { const l = S().wuerfel; return `${l[0][bau.wurf[0]]} ${l[1][bau.wurf[1]]}. ${l[2][bau.wurf[2]]}`; };
  const text = () => eigen() ? S().brief(`${$('bThema').value.trim() || '...'} (${w(bau.f.name)})`, '', null, $('bIdee').value.trim(), infoBlock(), bau.alter) : auftrag(bau.f, bau.t, $('bIdee').value.trim());
  const hin = id => $(id).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  function wuerfle(i) { const l = S().wuerfel; for (const k of i === undefined ? [0, 1, 2] : [i]) bau.wurf[k] = (bau.wurf[k] + 1 + zz(l[k].length - 1)) % l[k].length; bau.eigen = false; zeichneWurf(i); }
  function zeichneWurf(neu) {
    const k = $('bWuerfel'); if (k.children.length !== 3) k.replaceChildren(...[0, 1, 2].map(i => knopf('', '', () => wuerfle(i))));
    [...k.children].forEach((b, i) => { b.textContent = S().wuerfel[i][bau.wurf[i]]; if (neu !== null && (neu === undefined || neu === i)) { b.classList.remove('roll'); void b.offsetWidth; b.classList.add('roll'); } });
    if (!bau.eigen) $('bIdee').value = satz(); $('bText').textContent = text();
  }
  function zeichneBau() {
    const s = S(), opt = (id, l, da) => $(id).replaceChildren(...l.map(x => Object.assign(el('option', w(x.name)), { value: x.id, selected: x === da }))); if (FA(bau.alter) && !FA(bau.alter).includes(bau.f)) { bau.f = FA(bau.alter)[0]; bau.t = bau.f.themen[0]; } opt('bInsel', FA(bau.alter) || HAUPT, bau.f); opt('bLevel', bau.f.themen, bau.t); opt('bAlter', Object.entries(s.alterName).map(([id, name]) => ({ id, name })), null); $('bAlter').value = bau.alter;
    $('bLevel').parentNode.hidden = $('bZiel').hidden = $('bChampion').hidden = eigen(); $('bThemaZeile').hidden = !eigen();
    $('bZiel').replaceChildren(el('b', s.bLernen), ` ${w(bau.t.ziel)}.`); $('bChampion').textContent = bau.t.champion ? s.bSchlag(w(bau.t.champion.titel)) : s.bFrei; $('bText').textContent = text();
  }
  function nimm(f, t) { bau.alter = alterVon(t); bau.f = f; bau.t = t; zeichneBau(); hin('wBauen'); $('bLevel').focus({ preventScroll: true }); }
  function zeichneKasten() {
    const s = S(); if (!bau.f) { bau.f = FA(bau.alter)[0]; bau.t = bau.f.themen[1] || bau.f.themen[0]; bau.wurf = s.wuerfel.map(l => zz(l.length)); }
    $('wRegeln').replaceChildren(...s.gut.map(([t, x], i) => { const l = el('li'), d = el('div'); l.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="${ICONS[i]}"/></svg>`; d.append(el('h3', t), el('p', x)); l.append(d); return l; }));
    zeichneWurf(null); zeichneBau(); $('bSaetze').replaceChildren(...s.saetze.map(([t, x]) => { const b = knopf(t, '', () => LN.kopiere(() => x, s.satzOk)); b.title = x; return b; }));
    const h = [...$('wSelbst').querySelectorAll('input')].map(x => x.checked), pruef = () => $('wSelbstOk').textContent = [...$('wSelbst').querySelectorAll('input')].every(x => x.checked) ? S().selbstOk : '';
    $('wSelbst').replaceChildren(...s.selbst.map((x, i) => { const l = el('label'), c = Object.assign(el('input'), { type: 'checkbox', checked: !!h[i], id: 'wSelbst' + i, onchange: pruef }); l.append(c, el('span', x)); return l; })); pruef();
  }
  $('bInsel').onchange = e => { bau.f = PORTAL.alleFaecher.find(f => f.id === e.target.value); bau.t = bau.f.themen[0]; zeichneBau(); }; $('bLevel').onchange = e => { bau.t = bau.f.themen.find(t => t.id === e.target.value); zeichneBau(); };
  $('bIdee').oninput = () => { bau.eigen = true; $('bText').textContent = text(); }; $('bAlter').onchange = e => { bau.alter = e.target.value; zeichneBau(); }; $('bName').oninput = $('bGit').oninput = $('bThema').oninput = $('bPrompt').onchange = () => $('bText').textContent = text(); $('bAlle').onclick = () => wuerfle(); $('bKopie').onclick = () => { if (eigen() && !$('bThema').value.trim()) { LN.melde(S().bThemaFehlt); return $('bThema').focus(); } LN.kopiere(text, S().auftragOk); }; $('wLos').onclick = () => hin('wBauen');
  $('bStart').onclick = () => { if (eigen() && !$('bThema').value.trim()) { LN.melde(S().bThemaFehlt); return $('bThema').focus(); } LN.kopiere(startdatei, S().bStartOk); };
  // Abendhimmel hinter der Ueberschrift: Sonne, Wolken, schwebende Inseln am Horizont
  const insel = (x, y, k, c, d) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-120 0C-70 14 70 14 120 0 104 34 60 40 44 74 32 98 14 112 0 134-16 108-34 96-46 70-60 40-104 32-120 0z" fill="${d}"/><path d="M-126 0C-90-20-60-14-40-30-14-50 24-46 44-26 64-16 96-20 126 0 70 18-70 18-126 0z" fill="${c}"/></g>`;
  $('wInseln').innerHTML = `<circle cx="470" cy="330" r="150" fill="#ffd98a" opacity=".55"/><circle cx="470" cy="330" r="104" fill="#fff0c2" opacity=".8"/>${insel(90, 215, .5, '#c9502f', '#a83a30')}${insel(1350, 175, .6, '#c9502f', '#a83a30')}${insel(300, 265, .3, '#d9683a', '#bf4c33')}<g fill="#ffc98a" opacity=".75"><ellipse cx="200" cy="372" rx="260" ry="34"/><ellipse cx="760" cy="380" rx="300" ry="38"/><ellipse cx="1290" cy="366" rx="250" ry="36"/></g><path d="M0 420V372q180-54 360-20t380-6 360 4 340-16V420z" fill="#3d0f28"/>`;

  /* ---------- Pruefstand ---------- */
  async function lade(g) { try { spiel = { name: w(g.titel), html: await hole(g) }; start(true); } catch (e) { LN.melde(S().kopierFehler); } }
  // frisch = wie beim allerersten Mal. Sonst bleibt der Spielstand, damit man das Ueberspringen der Einfuehrung testen kann.
  const wahlPets = () => ({ keine: [], eins: [{ id: 'glimmi', ...PETS.start() }], drei: [{ id: 'blubbo', ...PETS.start(), l: 10, d: 'schild' }, { id: 'brumsel', ...PETS.start(), l: 10, d: 'kraftstein' }, { id: 'moosel', ...PETS.start(), l: 10, d: 'keks' }] })[$('wPetWahl').value];
  function start(frisch, still) {
    if (!spiel) return; lauf?.ende(); if (frisch || !stand) stand = { data: null, best: 0, stars: 0 }; const h = spiel.html, d = stand; log = [];
    info = LN.info(h); P = { info: !!info.creator, groesse: new Blob([h]).size <= 5e6, netz: !/(?:src|href)\s*=\s*["']?(?:https?:)?\/\/|url\(\s*["']?(?:https?:)?\/\/|@import|\bfetch\s*\(|XMLHttpRequest|WebSocket/i.test(h), csp: /http-equiv\s*=\s*["']?Content-Security-Policy/i.test(h), lizenz: /MIT[- ]?(Lizenz|licen[sc]e)/i.test(h), ready: null, intro: d.intro ? true : null, mistake: null, result: null, final: null, save: null };
    lauf = LN.starte({ rahmen: $('wRahmen'), html: h, titel: spiel.name, start: () => ({ lang: LN.sp, data: d.data, best: d.best, stars: d.stars, age: info.age || '10-12', ...Portal.figuren(wahlPets()) }), auf(typ, m, fehler) {
      const { levelnado, type, ...rest } = m; log.unshift({ typ: String(typ), text: JSON.stringify(rest).slice(0, 400), fehler }); log.length = Math.min(log.length, 12);
      if (typ === 'ready') P.ready = true; if (typ === 'save') { P.save = !fehler && P.save !== false; if (!fehler) d.data = m.data; }
      if (typ === 'intro') { P.intro = !fehler && P.intro !== false; if (!fehler) d.intro = true; } if (typ === 'mistake') P.mistake = !fehler && P.mistake !== false;
      if (typ === 'result') { P.result = !fehler && P.result !== false; if (!fehler) { d.best = Math.max(d.best, m.score); d.stars = Math.max(d.stars, m.stars); if (m.final) { P.final = true; P.intro ??= false; } } } zeichnePruef();
    } });
    $('wRahmen').hidden = false; if (!still) $('wRahmen').scrollIntoView({ block: 'center' }); const l = lauf; setTimeout(() => { if (lauf === l && P.ready === null) { P.ready = false; zeichnePruef(); } }, 5000); zeichnePruef();
  }
  // Einreichen ueber GitHub: Formular (Issue) mit ausgefuellten Feldern oder neue Datei im Ordner einreichungen (GitHub macht daraus Fork und Pull Request)
  function zeichneEin() {
    const s = S(), r = PORTAL.einreichen, da = !!spiel && !!info, titel = da ? new DOMParser().parseFromString(spiel.html, 'text/html').title.trim().slice(0, 60) || spiel.name : '';
    $('wEin').textContent = !r ? s.einBald : da ? '' : s.einLeer; const q = o => new URLSearchParams(o);
    // Hochgeladene Datei: was drinsteht und was noch fehlt. Das Abschicken braucht noch einen Empfaenger (Entscheidung offen), bis dahin ist der Knopf gesperrt.
    const p = $('wPaket'); p.replaceChildren(); $('wSenden').hidden = $('wMailFeld').hidden = !da;
    if (da) { const fehlt = ['info', 'groesse', 'netz', 'csp', 'lizenz', 'ready'].filter(k => P[k] === false); p.append(el('b', titel)); if (P.info) p.append(el('p', s.von(info.creator))); p.append(el('p', fehlt.length ? s.einFehlt : P.ready ? s.einBereit : '')); if (fehlt.length) { const l = el('ul'); l.append(...fehlt.map(k => el('li', s.pruefungen[k], 'nein'))); p.append(l); } }
    for (const [id, u] of [['wEinIssue', () => `${r}/issues/new?${q({ template: 'spiel.yml', title: `Spiel: ${titel}`, name: info.creator, alter: info.age, level: info.level, ...(info.model && { ki: info.model }) })}`], ['wEinPr', () => `${r}/new/main?${q({ filename: `einreichungen/${(titel.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'spiel')}.html` })}`]]) {
      const a = $(id); if (r && da) { a.href = u(); a.removeAttribute('aria-disabled'); } else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); }
    }
  }
  function zeichnePruef() {
    zeichneEin();
    const s = S(); $('wNochmal').hidden = $('wFrisch').hidden = !spiel; $('wSpielname').textContent = spiel ? spiel.name : ''; $('wInfo').textContent = !spiel || !info ? '' : P.info ? [s.von(info.creator) + '.', info.model && s.womit(info.model), info.prompt && s.promptDa].filter(Boolean).join(' ') : s.infoFehlt; $('wRahmen').hidden = !spiel; { const n = $('wPetWahl'), v = n.value || 'meine'; n.replaceChildren(...Object.entries(s.wPetWahl).map(([k, t]) => new Option(t, k))); n.value = v; n.onchange = () => start(); $('wPetZeile').hidden = !spiel; }
    $('wPruefungen').replaceChildren(...Object.entries(s.pruefungen).map(([k, t]) => el('li', t, P[k] === true ? 'ja' : P[k] === false ? 'nein' : '')), ...(P.final && P.mistake === null ? [el('small', s.keinFehler, 'hinweis')] : []));
    $('wLog').replaceChildren(...(log.length ? log.map(l => { const z = el('li', '', l.fehler ? 'nein' : ''); z.append(el('b', l.typ), ' ' + l.text + (l.fehler ? ' - ' + s.fehler[l.fehler] : '')); return z; }) : [el('li', s.stumm)]));
  }
  function zeichne() {
    if (!offen) return; const s = S(); $('wApi').replaceChildren(...s.apiListe.map(([c, t]) => { const z = el('div'); z.append(el('code', c), el('p', t)); return z; })); $('wCode').textContent = LN.CODE; $('wCodeKopie').onclick = () => LN.kopiere(() => LN.CODE, s.apiOk);
    zeichneKasten(); Labor.zeichne(); zeichneThemen(); zeichneRang(); zeichnePruef();
  }
  $('wDatei').onchange = async e => { const f = e.target.files[0]; if (!f) return; spiel = { name: f.name, html: await f.text() }; e.target.value = ''; start(true); }; $('wNochmal').onclick = () => start();
  $('wUpload').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (!/\.html?$/i.test(f.name)) return LN.melde(S().einKeinHtml); spiel = { name: f.name, html: await f.text() }; start(true, true); };
  $('wFrisch').onclick = () => start(true); $('wHeim').onclick = () => Portal.heim();
  return { zeichne, auf() { if (offen) return; offen = true; document.body.classList.add('bau'); Labor.auf(); zeichne(); holeZahlen(); $('werkstatt').scrollTop = 0; }, zu() { if (!offen) return; offen = false; document.body.classList.remove('bau'); Labor.zu(); lauf?.ende(); lauf = null; spiel = null; log = []; P = {}; } };
})();
Portal.starte();
