// Spielstand mitnehmen: Sterne, Punkte, Aussehen und Gekauftes als kurzer Code und QR-Code, ohne Server.
// Nicht dabei: Rekorde und eigene Staende der Spiele.
window.Umzug = (() => {
  const { $ } = LN;
  // Feste Nummern (= Stelle in der Liste). Gilt auch fuer TIERE und die Reihenfolge in PETS.regale. Nur hinten anhaengen, nie umsortieren oder loeschen, sonst werden alte Codes falsch gelesen!
  const ORTE = `mathe-zahlen mathe-brueche mathe-dezimal mathe-groessen mathe-winkel mathe-quader mathe-dreiecke mathe-prismen mathe-zuordnungen mathe-zufall
    biologie-fische biologie-lurche biologie-voegel biologie-saeugetiere biologie-pflanzen biologie-wirbellose biologie-wald biologie-zellen
    geografie-erde geografie-deutschland geografie-kueste geografie-landschaften geografie-metropolen geografie-norden geografie-alpen geografie-vulkane
    physik-licht physik-bewegung physik-temperatur physik-strom
    geschichte-steinzeit geschichte-aegypten geschichte-griechenland geschichte-rom geschichte-burg geschichte-stadt geschichte-religionen
    englisch-familie englisch-tiere englisch-schule englisch-essen englisch-einkaufen englisch-medien englisch-unterwegs englisch-feste
    gsmathe-bis100 gsmathe-plusminus gsmathe-einmaleins gsmathe-formen gsmathe-geld gsmathe-uhr gsmathe-symmetrie gsmathe-million gsmathe-messen gsmathe-zufall
    gsdeutsch-buchstaben gsdeutsch-silben gsdeutsch-saetze gsdeutsch-erzaehlen gsdeutsch-wortarten gsdeutsch-rechtschreiben gsdeutsch-lesen gsdeutsch-satzglieder gsdeutsch-texte gsdeutsch-medien
    sach-gesund sach-jahreszeiten sach-haustiere sach-wiese sach-luft sach-wasser sach-feuer sach-verkehr sach-karte sach-frueher
    gsenglisch-ich gsenglisch-koerper gsenglisch-zuhause gsenglisch-essen gsenglisch-einkaufen gsenglisch-schule gsenglisch-hobbys gsenglisch-tiere gsenglisch-ausflug gsenglisch-feste
    musik-stimme musik-rhythmus musik-instrumente musik-noten musik-tanz musik-komponisten
    kunst-farbkreis kunst-bilder kunst-drucken kunst-bauen kunst-schatten kunst-kunstwerke
    ethik-ich ethik-freundschaft ethik-wahrheit ethik-festzeit ethik-kinderrechte ethik-staunen
    zahlenriff-zaehlen zahlenriff-formen zahlenriff-muster zahlenriff-sortieren zahlenriff-vergleichen zahlenriff-raum
    sprachriff-reime sprachriff-silben sprachriff-anlaute sprachriff-geschichten sprachriff-zeichen sprachriff-woerter
    naturriff-tiere naturriff-garten naturriff-wetter naturriff-wasser naturriff-technik naturriff-umwelt
    klangriff-farben klangriff-malen klangriff-klaenge klangriff-rhythmus klangriff-lieder klangriff-theater
    koerperriff-koerper koerperriff-sinne koerperriff-essen koerperriff-zaehne koerperriff-bewegen koerperriff-sicher
    freunderiff-gefuehle freunderiff-familie freunderiff-freunde freunderiff-regeln freunderiff-feste freunderiff-mitmachen`.split(/\s+/);
  const DINGE = `figur.mensch figur.fuchs figur.roboter figur.katze figur.panda figur.alien figur.dino
    hut.ohne hut.helm hut.kappe hut.kopfhoerer hut.propeller hut.pirat hut.zauberer hut.krone
    kleid.jacke kleid.kapuze kleid.trikot kleid.raumanzug kleid.held kleid.ritter
    ruecken.ohne ruecken.rucksack ruecken.umhang ruecken.fluegel ruecken.jetpack
    tanz.winken tanz.flummi tanz.kreisel tanz.welle tanz.automat tanz.kopfstand
    pding.ohne pding.keks pding.schild pding.sanduhr pding.kraftstein
    pschmuck.ohne pschmuck.schleife pschmuck.partyhut pschmuck.brille pschmuck.blumen pschmuck.zylinder pschmuck.krone
    pfarbe.ohne pfarbe.bonbon pfarbe.eis pfarbe.nacht pfarbe.gold`.split(/\s+/);
  const TEILE = ['figur', 'hut', 'kleid', 'ruecken', 'tanz'], ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', VERSION = 2, TIERE = 'glimmi blubbo moosel wolli brumsel luno'.split(' '); // Fassung 1 kannte noch keine Pets und bleibt lesbar. Zeichen ohne I, L, O, U: nichts zum Verwechseln
  const REGALE = [...LADEN.regale, ...PETS.regale];
  const fehlt = [...PORTAL.alleFaecher.flatMap(f => f.themen.filter(t => t.champion).map(t => `${f.id}-${t.id}`)).filter(k => !ORTE.includes(k)), ...REGALE.flatMap(r => r.dinge.map(d => `${r.id}.${d.id}`)).filter(k => !DINGE.includes(k)), ...PETS.arten.map(a => a.id).filter(k => !TIERE.includes(k))]; if (fehlt.length) console.error('umzug.js: Nummer fehlt fuer', fehlt.join(', '));

  const summe = b => { let c = 0xffff; for (const x of b) { c ^= x << 8; for (let i = 0; i < 8; i++) c = (c & 0x8000 ? c << 1 ^ 0x1021 : c << 1) & 0xffff; } return [c >> 8, c & 255]; };
  // Zahlen zu je n Bit in Bytes packen, leeres Ende weglassen, Laenge voran
  const packe = (werte, n) => { const b = []; werte.forEach((w, i) => { const s = i * n; b[s >> 3] = (b[s >> 3] || 0) | w << (s & 7); }); while (b.length && !b.at(-1)) b.pop(); return [b.length, ...b]; };
  function code() {
    const { profil, sterne } = Portal, a = { ...LADEN.start, ...profil.a }, p = Math.min(0xffffff, Math.max(0, Math.floor(profil.p) || 0));
    const b = [VERSION, p >> 16, p >> 8 & 255, p & 255, ...TEILE.map(t => Math.max(0, DINGE.indexOf(`${t}.${a[t]}`))), a.haut << 4 | Math.max(0, LADEN.haar.indexOf(a.haar)), a.haarfarbe, ...packe(ORTE.map(k => sterne[k] || 0), 2), ...packe(DINGE.map(k => +profil.k.includes(k)), 1), ...packe(TIERE.map(k => profil.t[k]?.l || 0), 4), ...packe(profil.m.map(k => TIERE.indexOf(k) + 1), 4), ...packe(TIERE.flatMap(k => PETS.regale.map(r => Math.max(0, r.dinge.findIndex(d => d.id === profil.t[k]?.[r.feld])))), 4)]; b.push(...summe(b));
    let t = '', z = 0, n = 0; for (const x of b) { z = z << 8 | x; n += 8; while (n >= 5) { n -= 5; t += ABC[z >> n & 31]; } z &= (1 << n) - 1; } return n ? t + ABC[z << 5 - n & 31] : t;
  }
  // Text oder ganzer Link -> { p, a, k, sterne } oder null, wenn etwas nicht stimmt
  function lese(text) {
    const t = String(text).replace(/^.*stand-/is, '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'), b = []; let z = 0, n = 0; if (t.length > 400) return null;
    for (const c of t) { const w = ABC.indexOf(c); if (w < 0) return null; z = z << 5 | w; n += 5; if (n >= 8) { n -= 8; b.push(z >> n); z &= (1 << n) - 1; } }
    if (b.length < 15 || ![1, 2].includes(b[0]) || z) return null; const q = b.splice(-2); if (summe(b).join() !== q.join()) return null;
    let i = 11; const nimm = () => { const l = b[i++]; return b.slice(i, i += l); }, sb = nimm(), db = nimm(), [lb, mb, zb] = b[0] > 1 ? [nimm(), nimm(), nimm()] : [[], [], []], vier = (l, j) => (l[j >> 1] || 0) >> (j & 1) * 4 & 15; if (i !== b.length) return null;
    const sterne = {}; ORTE.forEach((k, j) => { const w = (sb[j >> 2] || 0) >> (j & 3) * 2 & 3; if (w) sterne[k] = w; });
    const alle = Object.fromEntries(REGALE.flatMap(r => r.dinge.map(d => [`${r.id}.${d.id}`, d]))), k = DINGE.filter((x, j) => (db[j >> 3] || 0) >> (j & 7) & 1 && alle[x]?.preis), a = { ...LADEN.start };
    TEILE.forEach((r, j) => { const x = DINGE[b[4 + j]], d = alle[x]; if (d && x.startsWith(r + '.') && (!d.preis || k.includes(x))) a[r] = d.id; });
    if (LADEN.haut[b[9] >> 4]) a.haut = b[9] >> 4; a.haar = LADEN.haar[b[9] & 15] || a.haar; if (LADEN.haarfarbe[b[10]]) a.haarfarbe = b[10];
    const tiere = {}; TIERE.forEach((id, j) => { const l = Math.min(PETS.MAX, vier(lb, j)); if (l) tiere[id] = { ...PETS.start(), l, ...Object.fromEntries(PETS.regale.map((r, n) => { const d = r.dinge[vier(zb, j * PETS.regale.length + n)]; return [r.feld, d && (!d.preis || k.includes(`${r.id}.${d.id}`)) ? d.id : 'ohne']; })) }; });
    const m = [...new Set([0, 1, 2].map(j => TIERE[vier(mb, j) - 1]).filter(id => tiere[id]))];
    return { t: tiere, m, p: b[1] << 16 | b[2] << 8 | b[3], a, k, sterne };
  }

  let art = 'beides', neu = null; const S = () => TEXTE[LN.sp], schoen = c => c.match(/.{1,4}/g).join(' ');
  const link = () => (PORTAL.adresse || location.href.replace(/#.*$/, '')) + '#stand-' + code();
  function malQR() {
    const q = qrcode(0, 'M'); q.addData(link()); q.make(); const n = q.getModuleCount(), r = 4, z = 8, c = $('mBild'), x = c.getContext('2d'); c.width = c.height = (n + 2 * r) * z; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#000';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect((j + r) * z, (i + r) * z, z, z);
  }
  function zeichne() {
    if (!$('umzug').open) return; const s = S(); $('mTitel').textContent = art === 'frage' ? (neu ? s.mFrage : s.mEin) : art === 'rein' ? s.mEin : s.mitnehmen; $('umzug').classList.toggle('nurRein', art !== 'beides');
    $('mRaus').hidden = art !== 'beides'; $('mRein').hidden = art === 'frage' && !!neu; $('mEin').hidden = art !== 'beides'; $('mFrage').hidden = art !== 'frage' || !neu; $('mZu').hidden = art === 'frage' && !!neu;
    if (art === 'beides') { malQR(); $('mCode').textContent = schoen(code()); }
    if (neu) $('mInhalt').textContent = s.mInhalt(Object.values(neu.sterne).reduce((a, b) => a + b, 0), neu.p);
  }
  function oeffne(a, n = null) { art = a; neu = n; $('mFeld').value = ''; $('mFehler').textContent = ''; if (!$('umzug').open) $('umzug').showModal(); zeichne(); $('umzug').scrollTop = 0; }
  // Code pruefen und nachfragen, bevor etwas geaendert wird
  function frage(text) { const n = lese(text); if (n) return oeffne('frage', n); if (!$('umzug').open) oeffne('frage'); $('mFehler').textContent = S().mFalsch; $('mFeld').focus(); $('mFehler').scrollIntoView({ block: 'end' }); }
  $('mRein').onsubmit = e => { e.preventDefault(); frage($('mFeld').value); }; $('mKopie').onclick = async () => { let t = S().mKopiert; try { await navigator.clipboard.writeText(schoen(code())); } catch (e) { t = S().kopierFehler; } $('mKopie').textContent = t; setTimeout(() => $('mKopie').textContent = S().mKopieren, 2500); };
  $('mJa').onclick = () => { $('umzug').close(); Portal.uebernimm(neu); LN.melde(S().mFertig); Welt.tanze(5); }; $('mNein').onclick = $('mZu').onclick = () => $('umzug').close();
  return { auf: erst => oeffne(erst ? 'rein' : 'beides'), frage, zeichne, code, lese };
})();
