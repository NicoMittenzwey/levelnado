# levelnado
Platform for learning games for kids. Pure HTML, no accounts, no ads, no fees. Anyone can build one, kids rate them, and the best game for every topic takes the top spot.

## Where to find what

The site has no build step: open `index.html` through any static web server. Code and comments are in English, the texts on the site are in German and English.

| Path | What it is |
| --- | --- |
| `index.html` | The page itself |
| `games/<subject>/<level>/` | All games of a level, one HTML file each plus its preview picture. See [games/README.md](games/README.md) |
| `games/<subject>/games.js` | Which games a subject has and which one wears the crown |
| `site/settings.js` | Name, address, legal notice, rating counter |
| `site/levels/` | Subjects and levels: `topics.js` for grades 5 and 6, `worlds.js` for all other ages |
| `site/texts/` | All texts, German and English |
| `site/app/` | The game world, wardrobe and the page for building games. `shared.js` saves progress and talks to the games, `transfer.js` takes progress to another device |
| `site/world/` | The 3D worlds |
| `site/characters/` | Characters and pets |
| `site/styles/`, `site/images/`, `site/fonts/`, `site/lib/` | Styles, pictures, fonts and libraries by others |
| `ratings.php` | Counts ratings, as totals only |
| `submissions/` | Games waiting for review, not published |
| `.github/` | Upload to the web hosting, checks and forms |

Want to build a game? Everything you need is in the "Build games" section on the site.
