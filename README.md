# Levelnado

**A platform for HTML learning games that everyone can add to. One game is one HTML file.**

Play: [levelnado.com](https://levelnado.com) · Build: [levelnado.com/#workshop](https://levelnado.com/#workshop)

## The idea

Many learning games are quizzes with four answers and a few points. Levelnado wants games that children play because they are great, and that teach something along the way.

- **Competition makes the games better.** Several games can compete for the crown of every topic. Children rate them, and the best one becomes the champion. Every game may be copied and improved.
- **Everyone can take part.** Only the game counts, no matter whether it was coded by hand or with an AI.
- **Free and without strings.** No accounts for children, no ads, no fees.
- **Plain HTML.** Every game also runs on its own, just open the file in a browser.
- **For everyone, everywhere.** The site speaks German and English. Games speak at least English.

## How it works for children

1. They pick a world that suits their age: underwater (4 to 6), islands (7 to 9), sky (10 to 12) or outer space (13 to 16, still under construction).
2. Every island or airship is a school subject, with levels for its topics. They follow the school curriculum of Saxony, Germany.
3. Every level first runs its champion. A game gives up to three stars, and the first star opens the next level.
4. After the first star, up to two challengers join as a bonus. Children rate what they played: boring, pretty good or awesome.
5. Stars and coins unlock clothes and companions. There is nothing to buy with real money.

Progress stays in the browser and can be taken to another device with a code. Ratings are only counted as totals, without names or accounts.

## Add your own game

1. Open the [workshop](https://levelnado.com/#workshop). Pick a level and copy the starter file, a tiny game that already runs, or the build brief for an AI.
2. Build your game and test it on the workbench there. It checks whether everything works together with Levelnado.
3. Add your HTML file to the folder [`submissions/`](submissions/) with a pull request. Sending it directly on the site will follow.
4. We look at every game before children can play it. That can take a little time.

Your name goes with your game and into the top lists. If you like, also say which AI you used, or that you built it entirely yourself. Submitted games are under the MIT licence.

### What makes a good game

1. **It looks epic.** A world of its own instead of grey boxes.
2. **It feels great.** Every input does something at once, and a round takes one to three minutes.
3. **It shows how it works.** With a small introduction that can be skipped.
4. **It helps with mistakes.** The game pauses and explains what was wrong, why, and how to solve it.
5. **You win by understanding.** Guessing does not get you far, and a quiz with four answers does not count.
6. **Everyone can play.** On phones and computers, nothing violent, no ads, no questions about personal data.

When a game is over, a button leads back to the world.

### The technical side

A game is a single HTML file with everything inside: code, pictures and sounds. It runs sealed off and talks to the site only through a few messages:

| Message | Meaning |
| --- | --- |
| `start` | The site tells the game the language, age, character, companions and saved progress |
| `ready` | The game has loaded |
| `intro` | The introduction starts, is done or was skipped |
| `mistake` | A mistake with its explanation: what, why, how |
| `save` | Save progress |
| `result` | Score and stars |
| `exit` | Back to the world |

The starter file already contains all of this. The full description is in the workshop.

## Where to find what

The site has no build step and no database: open `index.html` through any static web server. Code and comments are in English, the texts on the site are in German and English.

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
