// Transfer progress: stars, points, appearance and purchases as a short code and QR code, without a server.
// Not included: high scores and the games' own saved data.
window.Transfer = (() => {
  const { $ } = LN;
  // Fixed numbers (= position in the list). This also applies to ANIMALS and the order of the shelves in PETS. Only append at the end, never reorder or delete, otherwise old codes are read wrongly!
  const PLACES = `maths-numbers maths-fractions maths-decimals maths-measures maths-angle maths-cuboids maths-triangles maths-prisms maths-proportions maths-chance
    biology-fish biology-amphibians biology-birds biology-mammals biology-plants biology-invertebrates biology-forest biology-cells
    geography-earth geography-germany geography-coast geography-landscapes geography-capitals geography-arctic geography-alps geography-volcanoes
    physics-light physics-motion physics-temperature physics-electricity
    history-stoneage history-egypt history-greece history-rome history-castle history-town history-religions
    english-family english-animals english-school english-food english-shopping english-media english-travel english-festivals
    juniormaths-to100 juniormaths-plusminus juniormaths-timestables juniormaths-shapes juniormaths-money juniormaths-clock juniormaths-symmetry juniormaths-million juniormaths-measuring juniormaths-chance
    juniorgerman-letters juniorgerman-syllables juniorgerman-sentences juniorgerman-storytelling juniorgerman-wordtypes juniorgerman-spelling juniorgerman-reading juniorgerman-sentenceparts juniorgerman-texts juniorgerman-media
    juniorscience-healthy juniorscience-seasons juniorscience-pets juniorscience-meadow juniorscience-air juniorscience-water juniorscience-fire juniorscience-traffic juniorscience-map juniorscience-longago
    juniorenglish-me juniorenglish-body juniorenglish-home juniorenglish-food juniorenglish-shopping juniorenglish-school juniorenglish-hobbies juniorenglish-animals juniorenglish-daytrip juniorenglish-festivals
    music-voice music-rhythm music-instruments music-notes music-dance music-composers
    art-colorwheel art-pictures art-printing art-building art-shadow art-artworks
    ethics-me ethics-friendship ethics-truth ethics-celebrations ethics-childrensrights ethics-wonder
    numberreef-counting numberreef-shapes numberreef-pattern numberreef-sorting numberreef-comparing numberreef-space
    languagereef-rhymes languagereef-syllables languagereef-firstsounds languagereef-stories languagereef-signs languagereef-words
    naturereef-animals naturereef-garden naturereef-weather naturereef-water naturereef-technology naturereef-environment
    soundreef-colors soundreef-painting soundreef-sounds soundreef-rhythm soundreef-songs soundreef-theater
    bodyreef-body bodyreef-senses bodyreef-food bodyreef-teeth bodyreef-moving bodyreef-safe
    friendsreef-feelings friendsreef-family friendsreef-friends friendsreef-rules friendsreef-festivals friendsreef-joiningin
    seniormaths-rational`.split(/\s+/);
  const ITEMS = `character.person character.fox character.robot character.cat character.panda character.alien character.dino
    hat.without hat.helmet hat.cap hat.headphones hat.propeller hat.pirate hat.wizard hat.crown
    outfit.jacket outfit.hood outfit.jersey outfit.spacesuit outfit.hero outfit.knight
    back.without back.backpack back.cape back.wing back.jetpack
    dance.wave dance.bouncyBall dance.spinningTop dance.bodywave dance.arcade dance.headstand
    pitem.without pitem.cookie pitem.shield pitem.hourglass pitem.powerStone
    pjewelry.without pjewelry.ribbon pjewelry.partyhat pjewelry.glasses pjewelry.flowers pjewelry.topHat pjewelry.crown
    pcolor.without pcolor.candy pcolor.ice pcolor.night pcolor.gold
    character.girl outfit.dress`.split(/\s+/);
  const PARTS = ['character', 'hat', 'outfit', 'back', 'dance'], ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', VERSION = 2, ANIMALS = 'glimmi blubbo moosel wolli brumsel luno'.split(' '); // version 1 did not know pets yet and can still be read. Characters without I, L, O, U: nothing to mix up
  const SHELVES = [...SHOP.shelves, ...PETS.shelves];
  const missing = [...PORTAL.allSubjects.flatMap(f => f.topics.filter(t => t.champion).map(t => `${f.id}-${t.id}`)).filter(k => !PLACES.includes(k)), ...SHELVES.flatMap(r => r.items.map(d => `${r.id}.${d.id}`)).filter(k => !ITEMS.includes(k)), ...PETS.kinds.map(a => a.id).filter(k => !ANIMALS.includes(k))]; if (missing.length) console.error('transfer.js: number missing for', missing.join(', '));

  const sum = b => { let c = 0xffff; for (const x of b) { c ^= x << 8; for (let i = 0; i < 8; i++) c = (c & 0x8000 ? c << 1 ^ 0x1021 : c << 1) & 0xffff; } return [c >> 8, c & 255]; };
  // Pack numbers of n bits each into bytes, drop the empty end, length first
  const pack = (values, n) => { const b = []; values.forEach((w, i) => { const s = i * n; b[s >> 3] = (b[s >> 3] || 0) | w << (s & 7); }); while (b.length && !b.at(-1)) b.pop(); return [b.length, ...b]; };
  function code() {
    const { profile, stars } = Portal, a = { ...SHOP.start, ...profile.a }, p = Math.min(0xffffff, Math.max(0, Math.floor(profile.p) || 0));
    const b = [VERSION, p >> 16, p >> 8 & 255, p & 255, ...PARTS.map(t => Math.max(0, ITEMS.indexOf(`${t}.${a[t]}`))), a.skin << 4 | Math.max(0, SHOP.hair.indexOf(a.hair)), a.hairColor, ...pack(PLACES.map(k => stars[k] || 0), 2), ...pack(ITEMS.map(k => +profile.k.includes(k)), 1), ...pack(ANIMALS.map(k => profile.t[k]?.l || 0), 4), ...pack(profile.m.map(k => ANIMALS.indexOf(k) + 1), 4), ...pack(ANIMALS.flatMap(k => PETS.shelves.map(r => Math.max(0, r.items.findIndex(d => d.id === profile.t[k]?.[r.field])))), 4)]; b.push(...sum(b));
    let t = '', z = 0, n = 0; for (const x of b) { z = z << 8 | x; n += 8; while (n >= 5) { n -= 5; t += ABC[z >> n & 31]; } z &= (1 << n) - 1; } return n ? t + ABC[z << 5 - n & 31] : t;
  }
  // Text or whole link -> { p, a, k, stars } or null if something is wrong
  function decodeText(text) {
    const t = String(text).replace(/^.*state-/is, '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'), b = []; let z = 0, n = 0; if (t.length > 400) return null;
    for (const c of t) { const w = ABC.indexOf(c); if (w < 0) return null; z = z << 5 | w; n += 5; if (n >= 8) { n -= 8; b.push(z >> n); z &= (1 << n) - 1; } }
    if (b.length < 15 || ![1, 2].includes(b[0]) || z) return null; const q = b.splice(-2); if (sum(b).join() !== q.join()) return null;
    let i = 11; const take = () => { const l = b[i++]; return b.slice(i, i += l); }, sb = take(), db = take(), [lb, mb, zb] = b[0] > 1 ? [take(), take(), take()] : [[], [], []], four = (l, j) => (l[j >> 1] || 0) >> (j & 1) * 4 & 15; if (i !== b.length) return null;
    const stars = {}; PLACES.forEach((k, j) => { const w = (sb[j >> 2] || 0) >> (j & 3) * 2 & 3; if (w) stars[k] = w; });
    const all = Object.fromEntries(SHELVES.flatMap(r => r.items.map(d => [`${r.id}.${d.id}`, d]))), k = ITEMS.filter((x, j) => (db[j >> 3] || 0) >> (j & 7) & 1 && all[x]?.price), a = { ...SHOP.start };
    PARTS.forEach((r, j) => { const x = ITEMS[b[4 + j]], d = all[x]; if (d && x.startsWith(r + '.') && (!d.price || k.includes(x))) a[r] = d.id; });
    if (SHOP.skin[b[9] >> 4]) a.skin = b[9] >> 4; a.hair = SHOP.hair[b[9] & 15] || a.hair; if (SHOP.hairColor[b[10]]) a.hairColor = b[10];
    const animals = {}; ANIMALS.forEach((id, j) => { const l = Math.min(PETS.MAX, four(lb, j)); if (l) animals[id] = { ...PETS.start(), l, ...Object.fromEntries(PETS.shelves.map((r, n) => { const d = r.items[four(zb, j * PETS.shelves.length + n)]; return [r.field, d && (!d.price || k.includes(`${r.id}.${d.id}`)) ? d.id : 'without']; })) }; });
    const m = [...new Set([0, 1, 2].map(j => ANIMALS[four(mb, j) - 1]).filter(id => animals[id]))];
    return { t: animals, m, p: b[1] << 16 | b[2] << 8 | b[3], a, k, stars };
  }

  let kind = 'both', isNew = null; const S = () => TEXTS[LN.lang], pretty = c => c.match(/.{1,4}/g).join(' ');
  const link = () => (PORTAL.address || location.href.replace(/#.*$/, '')) + '#state-' + code();
  function paintQR() {
    const q = qrcode(0, 'M'); q.addData(link()); q.make(); const n = q.getModuleCount(), r = 4, z = 8, c = $('mPicture'), x = c.getContext('2d'); c.width = c.height = (n + 2 * r) * z; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#000';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect((j + r) * z, (i + r) * z, z, z);
  }
  function draw() {
    if (!$('transfer').open) return; const s = S(); $('mTitle').textContent = kind === 'ask' ? (isNew ? s.mAsk : s.mSubmit) : kind === 'inside' ? s.mSubmit : s.takeAlong; $('transfer').classList.toggle('onlyIn', kind !== 'both');
    $('mOut').hidden = kind !== 'both'; $('mIn').hidden = kind === 'ask' && !!isNew; $('mSubmit').hidden = kind !== 'both'; $('mAsk').hidden = kind !== 'ask' || !isNew; $('mClose').hidden = kind === 'ask' && !!isNew;
    if (kind === 'both') { paintQR(); $('mCode').textContent = pretty(code()); }
    if (isNew) $('mContent').textContent = s.mContent(Object.values(isNew.stars).reduce((a, b) => a + b, 0), isNew.p);
  }
  function openDialog(a, n = null) { kind = a; isNew = n; $('mField').value = ''; $('mError').textContent = ''; if (!$('transfer').open) $('transfer').showModal(); draw(); $('transfer').scrollTop = 0; }
  // Check the code and ask before anything is changed
  function ask(text) { const n = decodeText(text); if (n) return openDialog('ask', n); if (!$('transfer').open) openDialog('ask'); $('mError').textContent = S().mWrong; $('mField').focus(); $('mError').scrollIntoView({ block: 'end' }); }
  $('mIn').onsubmit = e => { e.preventDefault(); ask($('mField').value); }; $('mCopy').onclick = async () => { let t = S().mCopied; try { await navigator.clipboard.writeText(pretty(code())); } catch (e) { t = S().copyError; } $('mCopy').textContent = t; setTimeout(() => $('mCopy').textContent = S().mCopy, 2500); };
  $('mYes').onclick = () => { $('transfer').close(); Portal.adopt(isNew); LN.notify(S().mDone); World.doDance(5); }; $('mNo').onclick = $('mClose').onclick = () => $('transfer').close();
  return { open: firstVisit => openDialog(firstVisit ? 'inside' : 'both'), ask, draw, code, decodeText };
})();
