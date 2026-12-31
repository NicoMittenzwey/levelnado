// Checks that games and lists match: node .github/check-games.js
// Runs before every upload, so that a typo in a list never reaches the children.
const fs = require('fs'), p = require('path'), vm = require('vm'), R = p.join(__dirname, '..'), wrong = [];
const LIMIT = 95; // megabytes, the web space at OVH has 100. Change it when the web space gets bigger
const files = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? files(p.join(d, f.name)) : p.join(d, f.name));
const all = files(R).map(f => p.relative(R, f)).filter(f => !/^(\.git|submissions|node_modules)/.test(f)), there = new Set(all);

const html = fs.readFileSync(p.join(R, 'index.html'), 'utf8'), box = {}; box.window = box; vm.createContext(box);
for (const [, f] of html.matchAll(/<script src="([^"]+)"/g)) if (!there.has(f)) wrong.push(`index.html loads ${f}, which does not exist`);
for (const f of all.filter(f => /^games\/[^/]+\/games\.js$/.test(f))) if (!html.includes(`"${f}"`)) wrong.push(`${f} is missing in index.html`);
for (const [, f] of html.matchAll(/<script src="((?:games|site\/settings|site\/levels)[^"]*)"/g)) if (there.has(f)) vm.runInContext(fs.readFileSync(p.join(R, f), 'utf8'), box, { filename: f });

const ids = new Set(), used = new Set(), levels = new Set();
for (const s of box.PORTAL.allSubjects) for (const t of s.topics) {
  levels.add(`${s.id}/${t.id}`);
  if (!t.champion && t.challengers.length) wrong.push(`${s.id}/${t.id} has challengers but no champion`);
  for (const g of [t.champion, ...t.challengers, ...t.former].filter(Boolean)) {
    if (!/^[a-z0-9_-]{1,40}$/.test(g.id)) wrong.push(`${g.id}: only small letters, digits, _ and -, at most 40`);
    if (ids.has(g.id)) wrong.push(`${g.id} exists twice, every game needs its own id`); ids.add(g.id);
    for (const f of [g.file, g.picture]) { used.add(f); if (!there.has(f)) wrong.push(`${g.id}: ${f} does not exist`); }
  }
}
for (const [s, l] of Object.entries(box.GAMES)) for (const t of Object.keys(l)) if (!levels.has(`${s}/${t}`)) wrong.push(`games/${s}/games.js: there is no level ${t}`);
const names = new Map(); // progress of games opened directly is saved under the file name, so it has to be unique as well
for (const f of all.filter(f => /^games\/.*\.(html|jpg)$/.test(f))) { if (!used.has(f)) wrong.push(`${f} is in no list`); const n = p.basename(f); if (names.has(n)) wrong.push(`${f} has the same name as ${names.get(n)}`); names.set(n, f); }

const size = all.reduce((n, f) => n + fs.statSync(p.join(R, f)).size, 0) / 1e6;
if (size > LIMIT) wrong.push(`The site has ${size.toFixed(1)} MB, the limit is ${LIMIT} MB`);
for (const w of wrong) console.log((process.env.CI ? '::error::' : '') + w);
console.log(`${ids.size} games in ${levels.size} levels, ${size.toFixed(1)} MB, ${wrong.length} problems`);
process.exit(wrong.length ? 1 : 0);
