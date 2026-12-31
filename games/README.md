# Games

Two folders deep: subject, then level. All games competing for the crown of a level are in the same folder.

```
games/
  maths/                    subject
    games.js                list of all games of this subject
    fractions/              level
      lavabridge.html       a game: one file that runs on its own
      lavabridge.jpg        its preview picture, 512 x 320
      pizzarush.html
      pizzarush.jpg
```

The folder names are the ones in the page address: `#maths-fractions` is `games/maths/fractions/`.

| World | Subjects |
| --- | --- |
| Underwater world, ages 4 to 6 | `numberreef`, `languagereef`, `naturereef`, `soundreef`, `bodyreef`, `friendsreef` |
| Island world, grades 1 to 4 | `juniormaths`, `juniorgerman`, `juniorenglish`, `juniorscience`, `music`, `art`, `ethics` |
| Sky world, grades 5 and 6 | `maths`, `biology`, `geography`, `physics`, `history`, `english` |
| Outer space, grades 7 to 10 | `seniormaths`, for the other subjects see `site/levels/worlds.js` |

## Add a game

1. Put `<id>.html` and `<id>.jpg` into the folder of the level. The id must be unique on the whole site and never change, because ratings and saved progress depend on it.
2. Add it to `games.js` of the subject, under `challengers` of its level. The first game of a level is its `champion`.
3. First game of a level: also append the level to the end of `PLACES` in `site/app/transfer.js`. First game of a subject: also load its `games.js` in `index.html`.
4. Run `node .github/check-games.js`. It finds missing files, duplicate ids and typos. It also runs before every upload.

## Change the champion

Move the entries in `games.js`: the winner becomes `champion`, the old one goes to `challengers`, or to `former` if it should no longer be played as a bonus. No file has to be moved.

Children play the champion first. After the first star, two random challengers are added as a bonus.

## Fields in `games.js`

| Field | Meaning |
| --- | --- |
| `id` | File name without ending |
| `title`, `short`, `goal` | Name, one sentence about the game, what children learn. Each in `de` and `en` |
| `from`, `github` | Builder and, if given, the GitHub account |
| `ai`, `prompt` | Model and, if given, the prompt |
| `stage`, `languages` | Age group and languages of the game |
| `stars` | Text saying what the three stars are given for. The game itself reports when they are earned |
| `file` | Only if the game is in the folder of another level |

`from`, `github`, `ai` and `prompt` are also in the game file under `levelnado-info`. The leaderboards are built from them, so always spell names the same way.
