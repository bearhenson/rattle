# Rattle architecture

How the game is put together, as of 23 December 2026. The README describes every feature, CLAUDE.md has the file map, and `docs/RULES.md` has the rules; this page is how the parts fit. Big choices and why we made them are in `docs/adr/`.

## The big picture

Rattle (called Pass & Roll until December 2026) is a pass-and-play dice game for 1 to 6 players on one device. It's a static web app (plain HTML, CSS and JavaScript ES modules, no build step or packages) that works offline once opened. Its code is in the public repo `bearhenson/rattle`, and GitHub Pages serves `main` at https://bearhenson.github.io/rattle/ (Tier 0), so anything merged to `main` goes live.

## Layers

| Layer | Files | Rules |
| --- | --- | --- |
| Engine | `src/engine/scoring.js`, `game.js`, `coach.js`, `records.js`, `bot.js` | Pure: no DOM, no storage, and randomness only through an `rng` parameter. Must match `docs/RULES.md` |
| Pure helpers | `src/ui/physics.js`, `cupshape.js`, `cupstore.js`, `shake.js` | Dice physics that land on the engine's numbers; the shape of the cup; whose cup is whose; when a shake or a hold starts and stops. All tested |
| Drawing and sound | `src/ui/dice3d.js`, `src/ui/cups.js`, `src/ui/stickers.js`, `src/ui/cupeditor.js`, `src/ui/boards.js`, `src/ui/webpictures.js`, `src/ui/mine.js`, `src/ui/sound.js`, `src/ui/music.js` | CSS 3D dice and the hold rail, the cup drawn as SVG with stickers painted around it, the sheet for decorating it and the shared dependency-free offline emoji modal for stickers and human avatars, with optional search, Web Audio sound effects, and background music (three jazz tracks and Silly) played live in code |
| App | `src/ui/app.js`, `index.html`, `styles.css` | Screens (home, resume, game, pass the device, menu, scorecards, game over), settings, celebrations, saving to `localStorage` |
| Offline shell | `sw.js`, `manifest.webmanifest`, `icons/`, `boards/` | The service worker caches every file in `FILES` under the name in `CACHE`; the manifest makes it a home-screen app |

## What the engine does

- `scoring.js`: the boxes and their points (`POINTS`), the upper bonus at 63, the 5 of a Kind bonus, the Joker rule, and Rainbow's flushes and Color Full House.
- `game.js`: creating a game (Classic, 13 rounds; Rainbow, 17), rolling (three rolls a turn), holding, scoring, turn order and standings. In Duplicate mode a game seed fixes each die by round, roll and position, so every player gets the same dice.
- `bot.js`: four computer personalities (Wise Owl, Daring Dino, Greedy Goat, Sleepy Sloth) choosing dice to hold and boxes to score. The UI can reuse personalities across six seats and gives repeated computers distinct names.
- `coach.js`: the 💡 hint for a good box.
- `records.js`: family bests, personal bests and badges.

## A turn, start to finish

1. A tap on Roll, an upward flick, or the start of a hold or a shake asks the engine to roll the dice that aren't held. While Roll is held or the phone is shaken, the cup keeps rattling; the dice pour out when that stops.
2. The engine picks the values (from the seed in Duplicate mode) and returns the new state.
3. `physics.js` throws the dice so they tumble and land on those values; `dice3d.js` draws it and `sound.js` plays the clacks.
4. The engine's `rollCelebrations` checks actual dice patterns against legal open boxes. `celebrations.js` plays the approved flush and Fivezee cues in sequence using offline `celebration-audio.js` and `celebration-samples.js` (recorded CC0/public-domain one-shots; credits in the sample module). The scorecard then shows available scores. Confirming computes `scoreCelebration` for actual, positive Full House, Color Full House or Large Straight scores and saves the score before playing the cue. A newly earned upper bonus animates its actual subtotal before handoff.

## What it keeps on the device

`localStorage` keys starting `passandroll.`: the game in progress (`game.v2`), the player setup (`setup.v2`, ordered player records with each human's selected avatar and cup), settings (`settings.v1`), family records (`records.v1`) and everyone's cups with their stickers and board backgrounds (`cups.v1`, see decisions 0007 and 0009). Older `v1` saves are carried forward.

The pictures in each player's Mine are in IndexedDB instead (database `rattle`, store `mine`, see `mine.js`), because `localStorage` has room for only a few. The one on the dice table is also in `cups.v1`, so drawing the table never waits for IndexedDB.

## Outside services

One, and only when a player taps Space or Nature again for more dice table pictures: `webpictures.js` reads the photo list Pale Blue Web publishes (`data/catalogue.json`) and loads the pictures from Unsplash. The chosen one is saved on the device. No keys, accounts, analytics, ads or CDNs. See decision 0010.

## Dependencies

None to run it. Node's built-in test runner runs the tests (`npm test`), and Python's `http.server` serves it locally (`npm start`).

## Related projects

Liar's Dice copied this game's dice, physics, sounds and look, back when it was called Pass & Roll. It never changes Rattle; fixes are copied across by hand. In December 2026 Rattle copied its cup stickers and hold-to-shake back (`cups.js`, `cupshape.js`, `stickers.js`, `shake.js`).

## Local device preview

npm run preview runs tools/serve.py, a Python standard-library HTTPS server on port 8444. It reads the public file list from sw.js and exposes only those files plus sw.js through a temporary directory whose links follow local edits. Hidden paths, traversal and links outside the project are rejected. Documentation, Git metadata, tests, tools and audit fixtures are excluded.

The server reuses the existing Mac development certificate outside the repository; it does not change game hosting or add runtime dependencies. Certificate material is excluded by .gitignore. tools/test-preview.py checks the public-file boundary. See docs/LOCAL-HTTPS.md and decision 0004.

Six-player support retains every existing persistence key and the v1/v2 readers above; it needs no save migration or storage reset. The original four seat colors/default cups retain their order, with blue and green added for seats five and six. Compact play uses a current/next summary linked to the score overview; at landscape widths of 1000px or more, the six-player strip spans both columns.
