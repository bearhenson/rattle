# Roadmap

Pick something, put your name next to it in a GitHub Issue, and build it with Claude.

## Six-player release — 30 December 2026

- [x] Extend to six people/computers, reusing the four computer personalities with distinct repeated names.
- [x] Preserve existing saves and first four seat identities; add six-player setup, compact/wide headers, overview and cup selection.
- [x] Automated six-player completion in both modes and Duplicate; saved-game compatibility checks; rendered phone/tablet/Mac viewport checks.
- [x] Scott approved merging PR #12 and publication on 30 December 2026 with documented verification gaps retained.
- [ ] Follow up on actual iPhone mini, iPad mini and Mac review, including longer six-player sessions and pacing. Release approval does not mark these checks as passed.

## ✅ Milestone 0: Starter (done)
- Engine for Classic + Rainbow with tests
- Simple pass-and-play UI for 1 to 4 players
- Saves the game in progress; works offline once loaded

## 🎯 Milestone 1: Match the iPad
- [ ] Check every 🔍 VERIFY item in `docs/RULES.md` on the iPad mini; photograph the scorecards
- [ ] Put scorecard boxes in the same order as the iPad
- [x] Put it online with GitHub Pages so everyone can "Add to Home Screen"
- [x] App icon (192px and 512px PNG) for the home screen

## 🎲 Milestone 2: Feel
- [x] Better dice roll animation: 3D dice with physics (bounce, tumble, collide, settle)
- [x] Shake-to-roll on phones (off by default, Hard or Light in Settings) and flick-the-table to roll
- [x] Hold Roll, or keep shaking the phone, and the cup rattles until you stop
- [x] A cup for each player: 10 colors, an offline tap-to-open emoji picker and wrap-around stickers, remembered by name on each device
- [x] For each player, a picture on the dice table and a felt color behind the game
- [x] More Space and Nature pictures from the internet when you ask for them
- [x] Mine keeps every picture a player picks, for future games
- [x] Sounds: dice rattle, recorded celebration fanfares and distinctive house doorbells (with a sound switch in Settings)
- [x] Celebration when someone rolls a legally selectable 5 of a kind or flush; Large Straight and recorded house doorbells only on confirmed positive matching scores; upper bonus overflow meter (family-approved release candidate).
- [x] Remove cross-player Undo; retain score confirmation and cancel (family review, 29 December 2026).

## 🏆 Milestone 3: Family records
- [x] High scores per player and per mode (saved on the device), plus badges
- [ ] Head-to-head record ("Mom leads Scott 14–9")
- [x] Per-player colors and human-selected emoji (tap avatar to open the shared picker); reorder players by dragging handles or using Move earlier/later before starting

## 🌈 Milestone 4: More modes from the original
- [x] Duplicate mode: everyone gets the same rolls
- [x] Duplicate Rainbow
- [ ] Battle mode

## 💡 Ideas parking lot
- ~~Colorblind-friendly option: symbols on colored dice~~ done: red ▲, green ◆, blue ■
- Dark/light table themes
- ~~A computer opponent for solo play~~ done: Wise Owl, Daring Dino, Greedy Goat, Sleepy Sloth
- ~~Coach hints~~ done (Settings → Coach hints)
