// Von Spielwelt und Werkstatt genutzt: Speichern, Sprache, kleine Helfer und die Schnittstelle zu den Spielen.
window.LN = (() => {
  const $ = id => document.getElementById(id);
  // Alles liegt im Speicher dieses Browsers und geht nie an den Webhoster. Ist er gesperrt, haelt der Stand nur bis zum Neuladen.
  const notiz = {};
  const lies = id => { try { const t = localStorage.getItem('ls_' + id); if (t) return JSON.parse(t); } catch (e) {} return notiz[id] ?? null; };
  const merke = (id, d) => { notiz[id] = d; try { localStorage.setItem('ls_' + id, JSON.stringify(d)); } catch (e) {} };
  // Fruehere Fassung speicherte in Cookies: einmal uebernehmen, dann loeschen
  try { for (const c of document.cookie.split('; ')) { const m = c.match(/^ls_(\w+)=(.*)$/); if (!m) continue; if (localStorage.getItem('ls_' + m[1]) === null) localStorage.setItem('ls_' + m[1], JSON.stringify(JSON.parse(decodeURIComponent(m[2])))); document.cookie = `ls_${m[1]}=; max-age=0; path=${location.pathname.replace(/[^/]*$/, '')}`; } } catch (e) {}
  // Sprache: gemerkte Wahl, sonst Browsersprache, sonst Englisch
  const LN = { $, lies, merke, sp: [lies('sprache'), ...(navigator.languages || [navigator.language]).map(l => l.slice(0, 2))].find(l => TEXTE[l]) || 'en', w: o => typeof o === 'string' ? o : o?.[LN.sp] ?? o?.en ?? o?.de ?? '' };
  LN.el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  LN.knopf = (text, cls, tun) => { const b = LN.el('button', text, cls); b.onclick = tun; return b; };
  let mt; LN.melde = t => { $('meldung').textContent = t; $('meldung').classList.add('da'); clearTimeout(mt); mt = setTimeout(() => $('meldung').classList.remove('da'), 2600); };
  LN.kopiere = async (text, ok) => { try { await navigator.clipboard.writeText(await text()); LN.melde(ok); } catch (e) { LN.melde(TEXTE[LN.sp].kopierFehler); } };

  /* ---------- Levelnado-Schnittstelle, Version 1 ----------
     Spiel -> Portal: ready | save {data} | result {score, stars, final} | intro {step} | mistake {what, why, how} | exit
     Portal -> Spiel: start {lang, age, data, best, stars, avatar, pets}
     Jede Nachricht traegt levelnado: 1. Beschreibung fuer Spielebauer: Werkstatt, Abschnitt Schnittstelle. */
  LN.MAX = 50000; // Zeichen fuer data als JSON
  // auf(typ, nachricht, fehler) bekommt jede Nachricht des Spiels. Gibt { ende } zurueck.
  LN.starte = ({ rahmen, datei, html, titel, start, auf }) => {
    const f = document.createElement('iframe'); let da = false, aus = false;
    f.setAttribute('sandbox', 'allow-scripts'); f.title = titel; f.onload = () => f.focus(); // abgeschottet: kein Zugriff auf Portal und Cookies
    const hoer = e => {
      const m = e.data; if (aus || e.source !== f.contentWindow || !m || m.levelnado !== 1) return; let fehler = null;
      if (m.type === 'ready') { da = true; f.contentWindow.postMessage({ levelnado: 1, type: 'start', age: '10-12', ...start() }, '*'); }
      else if (m.type === 'save') { const n = JSON.stringify(m.data ?? null).length; if (n > LN.MAX) fehler = 'gross'; }
      else if (m.type === 'result') { if (!Number.isFinite(m.score) || !Number.isInteger(m.stars) || m.stars < 0 || m.stars > 3) fehler = 'wert'; }
      else if (m.type === 'intro') { if (!['start', 'done', 'skipped'].includes(m.step)) fehler = 'schritt'; }
      else if (m.type === 'mistake') { if (![m.what, m.why, m.how].every(x => typeof x === 'string' && x.trim().length > 4)) fehler = 'erklaerung'; }
      else if (m.type !== 'exit') fehler = 'typ';
      auf(m.type, m, fehler);
    };
    addEventListener('message', hoer); if (html) f.srcdoc = html; else f.src = datei; rahmen.replaceChildren(f);
    // Meldet sich das Spiel nicht, wird seine Datei direkt eingesetzt (manche Vorschau-Umgebungen blocken Unterseiten)
    if (!html) setTimeout(async () => { if (da || aus) return; try { const a = await fetch(datei); if (a.ok && !da && !aus) f.srcdoc = await a.text(); } catch (e) {} }, 2500);
    return { ende() { aus = true; removeEventListener('message', hoer); rahmen.replaceChildren(); } };
  };
  // Angaben zum Spiel stehen als JSON in der Spieldatei: <script type="application/json" id="levelnado-info">{creator, github?, age, level, model?, prompt?}. Beim Einreichen kommen sie als von, github, stufe, ki und prompt in themen.js.
  LN.MODELL = 'HIER DEIN MODELL EINTRAGEN'; // Platzhalter im Bauauftrag, die KI ersetzt ihn
  LN.HUMAN = 'Real Human'; // steht statt einer KI in der Bestenliste nach KI, nur wenn der Erbauer es ausdruecklich angibt
  LN.gitName = x => /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(x) ? x : '';
  LN.info = html => {
    let o = {}; try { o = JSON.parse(new DOMParser().parseFromString(html, 'text/html').getElementById('levelnado-info').textContent) || {}; } catch (e) {}
    const t = (x, n) => typeof x === 'string' && x.trim().length <= n ? x.trim() : '', m = t(o.model, 60);
    return { creator: t(o.creator, 40), github: LN.gitName(t(o.github, 39)), age: t(o.age, 8), level: t(o.level, 80), model: m === LN.MODELL ? '' : m.toLowerCase() === LN.HUMAN.toLowerCase() ? LN.HUMAN : m, prompt: t(o.prompt, 20000) };
  };
  LN.infoBlock = o => `<script type="application/json" id="levelnado-info">\n${JSON.stringify(o, null, 2).replace(/</g, '\\u003c')}\n<\/script>`;
  // Der Baustein bringt gezeichnete Standard-Figuren mit, damit ein Spiel auch ohne Portal laeuft (Datei direkt oeffnen)
  LN.CODE = `const Levelnado = (() => {
  // Default character and pet, used when the file runs without Levelnado
  const svg = (w, h, body) => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" stroke-linecap="round">' + body + '</svg>');
  const line = (c, w, d) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>', dot = (c, x, y, rx, ry = rx) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + c + '"/>';
  const poses = draw => ({ idle: draw(0, 0, 0), side: draw(0, 0, 1), walk: [draw(1, 0, 1), draw(0, 0, 1), draw(-1, 0, 1), draw(0, 0, 1)], jump: draw(1.3, 1, 1), cheer: draw(0, 2, 0), attack: draw(.6, 1, 1), hurt: draw(-.5, 3, 1) });
  const eyes = (x, y, g, pose, s) => pose === 3 ? line('#1d1a26', 4, 'M' + (x - g - 5) + ' ' + y + 'h10M' + (x + g - 5) + ' ' + y + 'h10') : dot('#1d1a26', x - g + s * 7, y, 5, 7) + dot('#1d1a26', x + g + s * 7, y, 5, 7);
  const person = poses((l, p, s) => svg(224, 288, line('#26324f', 24, 'M100 215L' + (100 - l * 30) + ' 268M124 215L' + (124 + l * 30) + ' 268') + (s ? '<rect x="62" y="140" width="34" height="60" rx="12" fill="#7a4a2b"/>' : '') + line('#17b3a6', 20, p === 2 ? 'M82 150L52 96M142 150L172 96' : p === 1 ? 'M86 150L70 190M138 152L186 146' : 'M82 152L' + (74 - l * 18) + ' 200M142 152L' + (150 + l * 18) + ' 200') + '<rect x="78" y="130" width="68" height="92" rx="24" fill="#17b3a6"/>' + dot('#f2b98d', 112, 94, 40) + eyes(112, 96, 14, p, s) + line('#1d1a26', 4, p === 3 ? 'M106 118q8-7 16 0' : 'M' + (102 + s * 7) + ' 112q10 9 20 0') + '<path d="M66 84a46 46 0 0 1 92 0z" fill="#ffd02e"/>' + line('#ffd02e', 9, 'M60 84h104')));
  const pet = poses((l, p, s) => svg(224, 224, dot('#ff8a1f', 58, 168, 20, 13) + line('#a8371f', 20, 'M94 188L' + (94 - l * 12) + ' 208M130 188L' + (130 + l * 12) + ' 208') + '<path d="M78 112L70 74 100 94zM146 112L154 74 124 94z" fill="#a8371f"/>' + dot('#c9492f', 112, 150, 52, 50) + dot('#ffdca6', 112 + s * 9, 168, 32, 28) + line('#c9492f', 15, p === 2 ? 'M66 142L44 112M158 142L180 112' : p === 1 ? 'M70 160L60 172M154 152L188 144' : 'M66 156L52 172M158 156L172 172') + eyes(112, 132, 18, p, s) + line('#1d1a26', 4, 'M' + (104 + s * 7) + ' 152q8 7 16 0')));
  const avatar = { skin: '#f2b98d', top: '#17b3a6', legs: '#26324f', accent: '#ff4d5e', pictures: person }, pets = [{ id: 'glimmi', name: 'Glimmi', element: 'fire', level: 1, stage: 1, item: null, pictures: pet }];
  // Without Levelnado (file opened directly) progress stays in this browser
  const solo = parent === window, key = 'levelnado ' + location.pathname.split('/').pop();
  let own = { data: null, best: 0, stars: 0 }; try { if (solo) own = { ...own, ...JSON.parse(localStorage.getItem(key)) }; } catch (e) {}
  const send = (type, extra) => {
    if (!solo) return parent.postMessage({ levelnado: 1, type, ...extra }, '*');
    if (type === 'save') own.data = extra.data; else if (type === 'result') { own.best = Math.max(own.best, extra.score); own.stars = Math.max(own.stars, extra.stars); } else return;
    try { localStorage.setItem(key, JSON.stringify(own)); } catch (e) {}
  };
  return {
    start(callback) {
      if (solo) return setTimeout(() => callback({ lang: (navigator.language || 'en').slice(0, 2), age: '10-12', ...own, avatar, pets }));
      addEventListener('message', e => { if (e.source === parent && e.data?.levelnado === 1 && e.data.type === 'start') callback({ ...e.data, avatar: { ...avatar, ...e.data.avatar }, pets: e.data.pets || pets }); });
      send('ready');
    },
    lentPet: pets[0], // for games that need a pet when the player brings none
    save: data => send('save', { data }),
    result: (score, stars, final = false) => send('result', { score, stars, final }),
    intro: step => send('intro', { step }),
    mistake: (what, why, how) => send('mistake', { what, why, how }),
    exit: () => send('exit'),
  };
})();`;
  return LN;
})();
