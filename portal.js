// Spielwelt fuer Kinder: Inseln, Orte, Sterne, Punkte. Umkleide steht in umkleide.js, alles fuer Spielebauer in werkstatt.js.
window.Portal = (() => {
  const { $, lies, merke, w, el, knopf } = LN, ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, STERN = 50, BONUSSTERN = 20, RUNDE = 10, RUNDEN = 10, GESCHENK = 50;
  // Welt = Altersstufe (welten.js). Gemerkt wird nur die Welt, nie ein Alter oder Geburtsdatum. Wer schon vor den Welten hier war, bleibt im Himmel.
  const gemerkt = PORTAL.welten.find(x => x.id === lies('welt')), HIMMEL = PORTAL.welten.find(x => x.id === 'himmel');
  let W = gemerkt || HIMMEL, FAECHER = W.faecher, S = TEXTE[LN.sp], fach = null, T = FAECHER, akt = 0, laeuft = null;

  // Profil: n Spitzname (freiwillig, bleibt auf dem Geraet), p Punkte, a Aussehen, k gekaufte Dinge ("hut.krone"), neu = Figur noch nicht gewaehlt, t eigene Pets { glimmi: { l Level, d Gegenstand, s Schmuck, f Farbe, n Name } }, m Pets, die mitkommen
  const profil = { p: GESCHENK, a: { ...LADEN.start }, k: [], neu: true, t: {}, m: [], ...lies('profil') }; profil.a = { ...LADEN.start, ...profil.a }; profil.m = profil.m.filter(id => profil.t[id]).slice(0, PETS.AKTIV);
  let ersteWahl = !gemerkt && !!profil.neu; // beim ersten Besuch zuerst nach dem Alter fragen
  const sichere = () => { merke('profil', profil); zeichneKopf(); };
  const zeichneKopf = () => { $('muenzen').textContent = profil.p; $('konto').setAttribute('aria-label', S.punkte(profil.p)); $('laden').title = S.laden; $('petsAuf').title = S.pets; $('petsAuf').classList.toggle('ruft', !profil.neu && (!Object.keys(profil.t).length || Object.values(profil.t).some(x => x.l < PETS.MAX && kraft() >= PETS.preis(x.l)))); $('gruss').textContent = profil.n ? S.hallo(profil.n) : S.halloWer; $('gruss').className = profil.n ? '' : 'leer'; };
  // Sterne gehoeren zum Ort, nicht zum Spiel. Ein neuer Champion sperrt also nichts wieder zu.
  const sterne = lies('sterne') || {}, key = (f, t) => `${f.id}-${t.id}`, hat = (f, t) => sterne[key(f, t)] || 0;
  // Pets: Sternkraft = alle Sterne minus das, was schon in Pets steckt. Die Sterne selbst bleiben am Level.
  const kraft = () => Math.max(0, Object.values(sterne).reduce((a, b) => a + b, 0) - Object.values(profil.t).reduce((a, x) => a + PETS.gebraucht(x.l), 0)), team = () => profil.m.map(id => ({ id, ...profil.t[id] }));
  // Was ein Spiel ueber Figur und Pets erfaehrt (Beschreibung: bautexte.js). Der selbst gewaehlte Name bleibt hier.
  const figuren = (pets = team()) => Welt.ok ? { avatar: { ...Welt.figur(), pictures: Bilder.figur(profil.a) }, pets: pets.map(p => { const art = PETS.finde(p.id), item = PETS.ding('pding', p.d).wert || null; return { id: p.id, name: PETS.name(p.id, p.l), element: art.element, level: p.l, stage: PETS.stufe(p.l), item, pictures: Bilder.pet(p) }; }) } : {};
  const vorher = (f, t) => (f.wege[t.id] || []).slice(2).map(id => f.themen.find(x => x.id === id));
  // der Ort, der den Weg gerade versperrt
  // Wo schon ein Stern ist, bleibt offen, auch wenn davor spaeter ein neues Spiel dazukommt
  const sperre = (f, t) => { if (hat(f, t)) return null; for (const v of vorher(f, t)) { const s = sperre(f, v); if (s) return s; if (v.champion && !hat(f, v)) return v; } return null; };
  const stand = f => f.themen.map(t => sperre(f, t) ? 'zu' : hat(f, t) ? 'fertig' : 'offen'), alleSterne = f => f.themen.map(t => hat(f, t));
  // naechstes spielbares Spiel: erst hier, dann in anderen Faechern, am liebsten eins ohne drei Sterne
  const naechstes = () => { const l = [fach, ...FAECHER.filter(f => f !== fach)].filter(Boolean).flatMap(f => f.themen.filter(t => t.champion && !sperre(f, t)).map(t => [f, t])); return l.find(([f, t]) => hat(f, t) < 3) || l[0]; };

  const sterneHtml = n => `<span class="sterne" role="img" aria-label="${S.sterne(n)}">` + [0, 1, 2].map(i => `<svg viewBox="0 0 24 24"${i < n ? ' class="an"' : ''}><path d="m12 1.500 3.200 6.900 7.500.9-5.500 5.200 1.400 7.500L12 18.300 5.400 22l1.400-7.500L1.300 9.300l7.500-.9z"/></svg>`).join('') + '</span>';

  function zeichneStart() {
    const e = T[akt], n = $('stand'), los = $('los'), welt = !!e.themen, zu = !welt && sperre(fach, e), c = e.champion;
    $('fach').textContent = welt ? S.anzahl(e.themen.length) : `${w(fach.name)}, ${S.klasse(e.klassen)}`; $('name').textContent = w(e.name);
    const bau = welt ? e.themen.filter(t => !t.champion).length : 0; n.hidden = welt && !bau; if (welt) n.textContent = bau ? S.imBau(bau) : ''; else if (zu) n.textContent = S.gesperrt(w(zu.name)); else if (!c) n.textContent = S.baustelle;
    else { n.innerHTML = sterneHtml(hat(fach, e)); n.prepend(el('b', w(c.titel))); }
    los.textContent = welt ? S.betreten : zu ? S.hin(w(zu.name)) : c ? S.spielen : S.zumSpiel; los.classList.toggle('leise', !welt && !zu && !c); los.disabled = !welt && !zu && !c && !naechstes(); if (los.disabled) los.textContent = S.spielBald;
    [...$('inseln').children].forEach((b, i) => { b.setAttribute('aria-current', i === akt); if (i === akt) { const n = $('inseln'); n.scrollTo({ left: b.offsetLeft - n.offsetLeft - (n.clientWidth - b.clientWidth) / 2, behavior: 'smooth' }); } });
  }
  function zeichneListe() {
    const auf = T !== FAECHER; $('start').className = auf ? 'karte' : ''; $('inseln').hidden = auf; $('inseln').replaceChildren(...T.map((t, i) => knopf(w(t.name), '', () => dreh(i))));
    $('schilder').replaceChildren(...(auf ? T.map((t, i) => knopf(w(t.name), '', () => dreh(i))) : [])); if (Welt.auf) Welt.auf.schilder = auf ? [...$('schilder').children] : null; schilder();
  }
  function schilder() { const f = FAECHER.find(x => x.themen === T); if (f) stand(f).forEach((s, i) => $('schilder').children[i].className = T[i].champion ? s + ' spiel' : s === 'zu' ? 'zu' : 'bau'); }

  /* ---------- Spielen und Belohnung ---------- */
  const heute = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  // Bewertungen: 1 bis 3 je Spiel, liegen auf diesem Geraet
  const wertung = lies('wertung') || {}, bewerte = (id, n) => { wertung[id] = n; merke('wertung', wertung); meldeAlle(); };
  // Mit Zaehldienst: Noten je Ort anonym melden. Der zuletzt angekommene Stand geht als "vorher" mit, damit eine geaenderte Note nicht doppelt zaehlt.
  // 429: Vom selben Anschluss kam gerade schon eine Bewertung zu diesem Ort (Schulklasse), dann spaeter noch einmal.
  const unterwegs = new Set(), wartet = new Set(), gleich = (a, b) => Object.keys({ ...a, ...b }).every(k => a[k] === b[k]);
  const meldeAlle = () => { if (PORTAL.zaehldienst) for (const f of PORTAL.alleFaecher) for (const t of f.themen) if (t.champion) meldeOrt(t); };
  async function meldeOrt(t) {
    const haupt = t.champion.id; if (unterwegs.has(haupt)) return; unterwegs.add(haupt);
    try {
      while (wertung[haupt]) { // noch einmal, falls waehrend des Sendens neu bewertet wurde
        const vorher = lies('gemeldet')?.[haupt] || {}, nachher = Object.fromEntries([t.champion, ...t.herausforderer].filter(g => wertung[g.id]).map(g => [g.id, wertung[g.id]])); if (gleich(vorher, nachher)) break;
        const a = await fetch(PORTAL.zaehldienst, { method: 'POST', body: JSON.stringify({ haupt, vorher, nachher }), keepalive: true });
        if (a.status === 429 && !wartet.has(haupt)) { wartet.add(haupt); setTimeout(() => { wartet.delete(haupt); meldeOrt(t); }, 31000 + Math.random() * 30000); }
        if (a.status !== 200) break; setTimeout(() => fetch(PORTAL.zaehldienst + '?aufraeumen', { cache: 'no-store' }).catch(() => {}), 32000); // loescht die Pruefsumme der IP-Adresse beim Zaehldienst
        merke('gemeldet', { ...lies('gemeldet'), [haupt]: nachher });
      }
    } catch (e) {} // kommt beim naechsten Mal nach
    unterwegs.delete(haupt);
  }
  const GESICHT = ['M8 16.500c1.200-1.700 2.500-2.300 4-2.300s2.800.6 4 2.300', 'M8 15h8', 'M7 13.500c.8 2.700 2.600 4 5 4s4.200-1.300 5-4z'];
  function gesichter(id, tun) {
    const z = el('div', '', 'gesichter'); S.noten.forEach((n, i) => { const b = knopf('', 'g' + (i + 1), () => { bewerte(id, i + 1); tun(); }); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="${GESICHT[i]}"/><circle class="auge" cx="8.500" cy="9.500" r="1.400"/><circle class="auge" cx="15.500" cy="9.500" r="1.400"/></svg>`; b.append(el('span', n)); b.setAttribute('aria-pressed', wertung[id] === i + 1); z.append(b); }); return z;
  }
  // Bonus: zwei zufaellige weitere Spiele, sobald das Hauptspiel einen Stern hat. Neu gezogen wird erst, wenn beide bewertet sind und es unbewertete gibt.
  const bonusOffen = (f, t) => hat(f, t) > 0 && t.herausforderer.length > 0;
  function bonus(f, t) {
    const z = lies('bonus') || {}, k = key(f, t), l = t.herausforderer, alt = (z[k] || []).map(id => l.find(g => g.id === id)).filter(Boolean), soll = Math.min(2, l.length);
    if (alt.length === soll && !(alt.every(g => wertung[g.id]) && l.some(g => !wertung[g.id]))) return alt;
    const neu = l.map(g => [wertung[g.id] ? 1 : 0, Math.random(), g]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, soll).map(x => x[2]); z[k] = neu.map(g => g.id); merke('bonus', z); return neu;
  }
  let wahl = null; // Ort der offenen Auswahl: [Fach, Thema, Spiele]
  function waehle(f, t) { wahl = [f, t, [t.champion, ...bonus(f, t)]]; zeichneWahl(); if (!$('auswahl').open) $('auswahl').showModal(); }
  function zeichneWahl() {
    if (!wahl) return; const [f, t, l] = wahl; $('aTitel').textContent = w(t.name); $('aText').textContent = l.every(g => wertung[g.id]) ? S.alleBewertet : S.waehle;
    $('aSpiele').replaceChildren(...l.map((g, i) => {
      const s = lies(g.id) || {}, d = el('article'), b = knopf('', 'start', () => { $('auswahl').close(); spiele(f, t, g); }), n = el('div'); b.append(Object.assign(el('img'), { src: g.bild || '', alt: '', hidden: !g.bild }), el('i', i ? S.bonus : S.haupt), el('b', w(g.titel)), el('span', w(g.kurz)));
      n.innerHTML = sterneHtml(i ? s.s || 0 : hat(f, t)); d.append(b, n, s.g || wertung[g.id] ? gesichter(g.id, zeichneWahl) : el('p', S.ungespielt)); return d;
    }));
  }

  function spiele(f, t, g = t.champion) {
    const k = key(f, t), haupt = g === t.champion; let seit = Date.now(); const lohn = { f, t, g, punkte: 0, sterne: 0, frei: [], gespielt: false, von: Date.now() };
    $('sTitel').textContent = w(g.titel) + (w(g.von) === PORTAL.name ? '' : ' - ' + S.gebautVon(w(g.von))); $('spiel').hidden = false; Welt.pause(true);
    laeuft = { lohn, ...LN.starte({ rahmen: $('rahmen'), datei: g.datei, titel: w(g.titel),
      start: () => { const s = lies(g.id) || {}; return { lang: LN.sp, age: W.alter, data: s.d ?? null, best: s.b || 0, stars: haupt ? hat(f, t) : s.s || 0, ...figuren() }; },
      auf(typ, m, fehler) {
        if (typ === 'exit') return beende(); if (fehler || typ === 'ready') return; const s = lies(g.id) || {};
        if (typ === 'save') s.d = m.data;
        if (typ === 'result') {
          s.b = Math.max(s.b || 0, m.score); const bisher = haupt ? hat(f, t) : s.s || 0;
          if (m.stars > bisher) {
            const alt = stand(f), plus = (m.stars - bisher) * (haupt ? STERN : BONUSSTERN); lohn.sterne = m.stars; profil.p += plus; lohn.punkte += plus; LN.melde(S.lohnStern(m.stars) + ' ' + S.plus(plus));
            if (haupt) {
              sterne[k] = m.stars; merke('sterne', sterne); lohn.frei.push(...f.themen.filter((x, i) => alt[i] === 'zu' && !sperre(f, x) && vorher(f, x).includes(t)).map(x => S.wegFrei(w(x.name))));
              if (!bisher && t.herausforderer.length) lohn.frei.push(S.bonusFrei(Math.min(2, t.herausforderer.length)));
            } else s.s = m.stars;
          }
          if (m.final) { lohn.gespielt = true; if (s.r?.[0] !== heute()) s.r = [heute(), 0]; if (m.score > 0 && Date.now() - seit >= 20000 && s.r[1] < RUNDEN) { s.r[1]++; profil.p += RUNDE; lohn.punkte += RUNDE; } seit = Date.now(); }
          sichere();
        }
        merke(g.id, s);
      } }) };
  }
  let letzter = null; // Belohnung im offenen Fenster
  function beende() {
    if (!laeuft) return; const l = laeuft.lohn; laeuft.ende(); laeuft = null; $('spiel').hidden = true; Welt.pause(false); if (fach) Welt.stand(stand(fach), alleSterne(fach)); schilder(); zeichneStart(); $('los').focus();
    if (l.gespielt || l.sterne || Date.now() - l.von > 30000) { l.gespielt = true; merke(l.g.id, { ...lies(l.g.id), g: 1 }); } if (!l.punkte && !(l.gespielt && !wertung[l.g.id])) return weiter(l);
    $('meldung').classList.remove('da'); letzter = l; zeichneLohn(); $('lohn').showModal(); if (l.punkte) Welt.tanze(7);
  }
  function zeichneLohn() {
    const l = letzter; if (!l) return; $('lSterne').innerHTML = l.sterne ? sterneHtml(l.sterne) : ''; $('lTitel').textContent = l.sterne ? S.lohnStern(l.sterne) : S.lohnRunde; $('lPunkte').textContent = l.punkte ? S.plus(l.punkte) : '';
    $('lFrei').replaceChildren(...l.frei.map(x => el('span', x))); $('lFrage').textContent = S.wieWars(w(l.g.titel)); $('lNote').replaceChildren(gesichter(l.g.id, zeichneLohn));
  }
  // Nach einem Spiel zurueck zur Auswahl, solange dort noch etwas zu entdecken ist
  function weiter(l) { if (fach === l.f && bonusOffen(l.f, l.t) && ![l.t.champion, ...bonus(l.f, l.t)].every(g => wertung[g.id])) waehle(l.f, l.t); }

  /* ---------- Bewegen ---------- */
  const dreh = i => { akt = (i + T.length) % T.length; Welt.zeige(akt); zeichneStart(); };
  const eintraege = (l, f) => l.map(e => ({ bau: e.bau, farben: e.farben || f.farben, ...(f && { spiel: !!e.champion, ort: f.wege[e.id].slice(0, 2), nach: f.wege[e.id].slice(2).map(id => l.findIndex(x => x.id === id)) }) }));
  // Wechselt zwischen allen Inseln und der Karte eines Fachs, verdeckt von einer weissen Wolke
  function welt(f, i, sofort) {
    const l = f ? f.themen : FAECHER; if (l === T && !sofort) { if (i !== akt) dreh(i); return; }
    T = l; akt = i; zeichneListe(); zeichneStart();
    const los = () => f ? Welt.karte(f.id, eintraege(l, f), f.grund, stand(f), alleSterne(f), i, sofort) : Welt.ring(W.id, eintraege(l), i, sofort);
    if (sofort) return los();
    $('blende').classList.add('da'); setTimeout(() => { los(); $('blende').classList.remove('da'); }, 280);
  }
  // Weltwechsel: mit dem Tornado, wenn man es sehen kann, sonst mit einer Blende
  function zieheUm(neu, f, i, flug) {
    const hoch = PORTAL.welten.indexOf(neu) > PORTAL.welten.indexOf(W), los = () => { W = neu; FAECHER = W.faecher; fach = f; merke('welt', W.id); document.body.dataset.alter = W.alter; Welt.umgebung(W.art); T = null; welt(f, i, true); $('hoch').hidden = !f; zeichneWelt(); };
    if (!flug || ruhig || !Welt.ok) { $('blende').classList.add('da'); setTimeout(() => { los(); $('blende').classList.remove('da'); }, 280); return; }
    document.body.classList.add('fliegt'); for (const id of ['kopf', 'start', 'zoom', 'bauen', 'fuss']) $(id).inert = true;
    Welt.fliege(los, hoch, () => { document.body.classList.remove('fliegt'); for (const id of ['kopf', 'start', 'zoom', 'bauen', 'fuss']) $(id).inert = false; LN.melde(S.willkommen(w(W.name))); if (spaeter) { spaeter = false; route(); } });
  }
  let spaeter = false; // Adresse hat sich waehrend des Flugs geaendert
  const zeichneWelt = () => { $('alter').querySelector('b').textContent = w(W.name); $('alter').querySelector('small').textContent = S.jahre(W.alter); $('alter').setAttribute('aria-label', `${S.weltWechseln}: ${w(W.name)}, ${S.jahre(W.alter)}`); $('alter').title = S.weltWechseln; };
  // Weltauswahl: vier Baender uebereinander, unten das Meer, oben das Weltall
  function zeichneWelten() {
    $('wvTitel').textContent = ersteWahl ? S.wieAlt : S.welcheWelt; $('wvText').textContent = ersteWahl ? S.wieAltText : S.welcheWeltText; $('wvZu').hidden = ersteWahl;
    $('wvListe').replaceChildren(...[...PORTAL.welten].reverse().map(x => {
      const da = x === W && !ersteWahl, b = knopf('', x.id, () => { const erst = ersteWahl; ersteWahl = false; if (erst) { if (x !== W) { W = x; FAECHER = W.faecher; fach = null; document.body.dataset.alter = W.alter; Welt.umgebung(W.art); T = null; } merke('welt', x.id); erster = true; zeichneWelt(); if (location.hash === '#welten') history.replaceState(null, '', '#start'); return route(); } location.hash = x === W ? 'start' : x.id; });
      b.append(el('span', S.jahre(x.alter), 'jahre'), el('b', w(x.name)), el('small', w(x.fuer) + (da ? ' - ' + S.hierBist : ''))); if (da) b.setAttribute('aria-current', 'true'); return b;
    }));
  }
  // Adressen: #welten (Auswahl), #tiefsee, #inselwelt, #himmel, #weltall (eine Welt), #start (Inseln der eigenen Welt), #mathe (Karte), #mathe-brueche (Ort), #umkleide, #pets, #werkstatt
  let erster = true;
  function route() {
    if (Welt.ok && Welt.unterwegs()) return spaeter = true;
    let h = location.hash.slice(1); $('auswahl').close(); if (h.startsWith('stand-')) { const code = h; history.replaceState(null, '', '#start'); setTimeout(() => Umzug.frage(code)); h = 'start'; } // Spielstand aus dem QR-Code
    if (h === 'impressum' || h === 'datenschutz') { const was = h; history.replaceState(null, '', '#start'); setTimeout(() => Recht.auf(was)); h = 'start'; }
    const laden = h === 'umkleide' || h === 'pets', bau = h === 'werkstatt', wahlAuf = ersteWahl && !bau || h === 'welten'; beende(); $('welten').hidden = !wahlAuf; if (wahlAuf) zeichneWelten();
    $('werkstatt').hidden = !bau; if (bau) Werkstatt.auf(); else Werkstatt.zu();
    const anders = !wahlAuf && (laden || (!bau && profil.neu)); if (anders) { if (erster) Welt.umgebung(W.art); Umkleide.auf(profil.neu, h === 'pets' && !profil.neu); } else Umkleide.zu();
    if (!laden && !bau && !wahlAuf || erster) {
      const [fid, tid] = h.split('-'), alt = fach, ziel = PORTAL.welten.find(x => x.id === fid) || PORTAL.weltVon(fid) || W, um = ziel !== W, f = ziel.faecher.find(x => x.id === fid) || null, ti = f ? f.themen.findIndex(t => t.id === tid) : -1; if (um && erster) { W = ziel; FAECHER = W.faecher; merke('welt', W.id); T = null; } if (erster) { document.body.dataset.alter = W.alter; Welt.umgebung(W.art); zeichneWelt(); }
      if (um && !erster) zieheUm(ziel, f, f ? Math.max(0, ti) : 0, !f);
      else if (fach = f) { const spielbar = f.themen.findIndex(t => t.champion && !sperre(f, t)); welt(f, ti >= 0 ? ti : T === f.themen ? akt : Math.max(0, spielbar), erster); }
      else welt(null, T === FAECHER ? akt : Math.max(0, FAECHER.indexOf(alt)), erster);
      $('hoch').hidden = !f; erster = false;
    }
    const weg = bau || anders || wahlAuf; Welt.pause(weg); for (const id of ['kopf', 'start']) $(id).hidden = weg; $('zoom').hidden = weg || !Welt.ok; $('bauen').hidden = weg; if (wahlAuf) $('welten').scrollTop = 0;
  }
  const heim = () => location.hash = fach ? fach.id : 'start';
  function setzeSprache(l) {
    LN.sp = l; S = TEXTE[l]; document.documentElement.lang = l; $('marke').textContent = w(PORTAL.name);
    document.querySelectorAll('[data-t]').forEach(n => n.textContent = S[n.dataset.t]); document.querySelectorAll('[data-l]').forEach(n => n.setAttribute('aria-label', S[n.dataset.l]));
    document.querySelectorAll('.sprachwahl').forEach(n => n.value = l); zeichneKopf(); zeichneWelt(); zeichneWelten(); zeichneListe(); zeichneStart(); Umkleide.zeichne(); Umzug.zeichne(); zeichneWahl(); Werkstatt.zeichne(); Recht.zeichne();
  }

  function starte() {
    $('wvSturm').innerHTML = Array.from({ length: 30 }, (_, i) => { const u = i / 29; return `<ellipse cx="${(100 + Math.sin(i * .55) * 16).toFixed(1)}" cy="${(790 - u * 770).toFixed(0)}" rx="${(9 + u ** 1.4 * 78).toFixed(1)}" ry="${(4 + u * 13).toFixed(1)}" pathLength="100" stroke-dasharray="${58 + i * 7 % 24} 14" stroke-width="${(5 + u * 8).toFixed(1)}" opacity="${(.92 - (i % 3) * .2).toFixed(2)}" style="animation-delay:${(-i * .21).toFixed(2)}s"/>`; }).join('');
    document.querySelectorAll('.sprachwahl').forEach(n => { n.append(...Object.entries(TEXTE).map(([k, t]) => new Option(t.sprache, k))); n.onchange = e => { merke('sprache', e.target.value); setzeSprache(e.target.value); }; });
    $('links').onclick = () => dreh(akt - 1); $('rechts').onclick = () => dreh(akt + 1);
    $('los').onclick = () => {
      const e = T[akt]; if (e.themen) return location.hash = e.id; const zu = sperre(fach, e); if (zu) return dreh(T.indexOf(zu));
      if (e.champion) return bonusOffen(fach, e) ? waehle(fach, e) : spiele(fach, e); const n = naechstes(); if (n) location.hash = '#' + key(...n); if (n?.[0] === fach) dreh(T.indexOf(n[1]));
    };
    $('alter').onclick = () => location.hash = 'welten'; $('wvZu').onclick = () => location.hash = 'start';
    $('hoch').onclick = () => location.hash = 'start'; $('laden').onclick = () => location.hash = 'umkleide'; $('petsAuf').onclick = () => location.hash = 'pets'; $('gruss').onclick = () => { location.hash = 'umkleide'; setTimeout(() => $('uNameFeld').focus(), 60); }; $('sEnde').onclick = beende;
    $('regelnAuf').onclick = () => $('regeln').showModal(); $('regelnZu').onclick = () => $('regeln').close(); $('regelnMit').onclick = () => { $('regeln').close(); Umzug.auf(); }; $('lZu').onclick = () => $('lohn').close(); $('lohn').onclose = () => { const l = letzter; letzter = null; if (l) weiter(l); }; $('aZu').onclick = () => $('auswahl').close(); $('auswahl').onclose = () => wahl = null;
    $('nah').onclick = () => Welt.zoome(.75); $('fern').onclick = () => Welt.zoome(1.33);
    if (Welt.ok) { Welt.auf.wechsel = dreh; Welt.auf.klick = i => { if (i !== akt) dreh(i); else $('los').click(); }; }
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && !$('welten').hidden && !ersteWahl) return location.hash = 'start'; if (laeuft || Welt.ok && Welt.unterwegs() || document.querySelector('dialog[open]') || $('start').hidden) return;
      if (e.key === 'Escape' && fach) location.hash = 'start'; if (e.key === '+') Welt.zoome(.8); if (e.key === '-') Welt.zoome(1.25);
      const r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!r || e.target.tagName === 'SELECT') return;
      if (T === FAECHER) { if (r[0]) dreh(akt + r[0]); } else { const i = Welt.richtung(...r); if (i >= 0) dreh(i); }
    });
    addEventListener('hashchange', route); Welt.avatar(profil.a); Welt.pets?.(team()); sichere(); route(); setzeSprache(LN.sp); meldeAlle(); $('lAnonym').hidden = $('aAnonym').hidden = !PORTAL.zaehldienst;
  }
  // Spielstand von einem anderen Geraet dazunehmen: bessere Sterne und alles Gekaufte bleiben, bei Punkten gilt der hoehere Wert
  function uebernimm(n) {
    for (const k in n.sterne) sterne[k] = Math.max(sterne[k] || 0, n.sterne[k]); merke('sterne', sterne);
    profil.k = [...new Set([...profil.k, ...n.k])]; profil.p = profil.neu ? n.p : Math.max(profil.p, n.p); profil.a = { ...n.a }; profil.neu = false; for (const id in n.t) profil.t[id] = { ...profil.t[id], ...n.t[id], l: Math.max(n.t[id].l, profil.t[id]?.l || 1) }; if (n.m.length) profil.m = n.m; sichere(); Welt.avatar(profil.a); Welt.pets?.(team());
    if (fach) Welt.stand(stand(fach), alleSterne(fach)); schilder(); zeichneStart(); route();
  }
  return { welt: () => W, wertung, sterne, uebernimm, profil, sichere, heim, starte, kraft, team, figuren, GESCHENK };
})();
