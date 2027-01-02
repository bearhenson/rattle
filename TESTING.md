# Testing Rattle

How to check a change before the family plays it. Someone else in the family plays a change before it's merged.

## Automatic tests

Run `npm test` (Node 18 or later, nothing to install). It uses Node's built-in test runner on `tests/*.test.js`:

| File | What it checks |
| --- | --- |
| `tests/scoring.test.js` | Every box: upper section, 3 and 4 of a kind, full house, straights, 5 of a Kind and chance, Rainbow flushes and Color Full House, the upper bonus at 63, and the Joker rules |
| `tests/game.test.js` | 1 to 6 players, 13 or 17 rounds, three rolls a turn, held dice, turn order and the end of the game, the 100-point 5 of a Kind bonus, and Duplicate mode (same dice for everyone, colors too in Rainbow) |
| `tests/bot.test.js` | Computer players keep good dice and every personality plays a whole legal game |
| `tests/records.test.js` | Badges, family and personal bests, coach hints |
| `tests/cups.test.js` | Stickers stay on the cup and bend around it, each player gets their own cup back, saved cups never use up the room for the game, and every script is listed in `sw.js` |
| `tests/boards.test.js` | Dice table pictures and background colors: each player chooses them separately, older saves carry over, damaged ones are dropped, only well-formed pictures come off the web list, Mine keeps each picture once, each comes back with its player, and every bundled picture is in `sw.js` and credited |
| `tests/shake.test.js` | When a shake or a hold starts, keeps rattling and pours |
| `tests/physics.test.js` | Thrown dice land showing the rolled values, inside the tray, without overlapping |

Add a test for every scoring rule or bug fix. A rules change updates `docs/RULES.md`, the engine and the tests together. The engine takes an `rng` so a test can fix the dice.

## By hand

1. `npm start`, then open http://localhost:8000.
2. In a phone-width window (375px), check the screens you changed, portrait and landscape, and that tap targets are 44px or bigger.
3. On a real phone, try what a browser can't fake: Shake to roll, holding Roll, opening the Emoji picker without a keyboard, optional search with keyboard dismissal, adding a photo and a sticker from the Stickers button, the flick, sounds and music, and Calm motion.
4. Play a short game with a computer player to the game-over screen; confirm scores are final and pass the device.
5. Check `CACHE` in `sw.js` was bumped and any new file is in `FILES`. Then turn on airplane mode and reload: the game should still open.

## Local design audit — 22 December 2026

Full findings, device matrix, evidence and proposed acceptance checks are in docs/DESIGN-AUDIT.md. The local screenshot review is artifacts/design-audit-2026-12-22/review.html, served at http://127.0.0.1:8013/artifacts/design-audit-2026-12-22/review.html while the audit server is running.

- All 31 Node tests passed.
- Browser viewport review covered 375 × 812/635 and 812 × 375/295 phone views, 744 × 1133 and 1133 × 744 iPad views, 1440 × 800 representative Mac, 507 × 744 split view and 320 × 568 narrow reflow.
- Exercised two/four players, long names, Classic/Rainbow rolls, holding, score confirmation, Undo, handoff, resume, menu quit cancellation, scorecards, records and a synthetic near-complete Rainbow game through actual final scoring and badge results.
- CSS root text enlargement to 200% exposed overlapping music labels, phone horizontal overflow and an unusably compressed landscape dice area. This is not a native Dynamic Type or browser zoom certification.
- Keyboard review confirmed focus behind open Menu, background die activation and missing Escape dismissal. Reference contrast calculations exposed enabled zero text at 2.17:1. Music/shake choices are 38px high; short-landscape dice targets shrink below the project's 44px aim.
- With the local server stopped, cached reload and resume retained the exact held die and remaining roll count. The audit server was then restarted.
- Sound mute and Calm settings changed state; Calm rolling completed. Actual audio quality was not assessed.
- No runtime fixes, commits, pushes or deployment were made for this audit. Existing icon changes remain untouched.
- Physical iPhone/iPad Safari, actual safe areas and browser bars, VoiceOver, hardware gestures/audio, installed mode/update behavior, every celebration, permission/storage failure rendering and a full human/bot playthrough remain pending. Findings are not a conformance claim.

For repeatable local review, fixtures.html in the evidence directory creates disposable final-turn data only on the dedicated audit origin; app-text200.html imports the actual app with a 200% root font. Do not use the fixture against a player's normal saved-game origin.

## Responsive iteration 1 — local review, unreleased

Implemented on codex/responsive-local-review; see docs/DESIGN-AUDIT.md for the finding-by-finding scope and evidence.

- npm test: 35 passed. New tests run the actual UI handlers to check saved-game retention/replacement, paused-action guards and storage/motion recovery; a DiceTable layout check verifies the die-size floor and non-overlap after rotation.
- python3 tools/test-preview.py: two passed, covering live public assets and rejection of hidden/traversal/external-symlink paths.
- JavaScript syntax checks and git diff --check passed.
- Rendered normal-text checks covered 375 × 635, 812 × 375/295, 744 × 1133, 1133 × 744, 1440 × 800, 507 × 744 and narrow-grid behavior. The final 812 × 295 HTTPS view fits without page overflow, with Roll at y237–289 and projected die targets at least 48px high.
- Verified lower score selection without a header jump, persistent dialog return actions, wider comparisons, compact handoff, saved-game replacement confirmation, and collapsed/expanded badge-rich results using an isolated synthetic final-turn fixture.
- Verified a full 3D roll, hold/reroll, score, pass and Undo on the HTTPS device-preview origin; Undo restored the held die and roll count.
- HTTPS certificate verification passed for the 19 public game URLs. Git metadata, Markdown, a private-key path, preview source and audit fixture URLs returned 404. The preview also opened in the Mac browser.
- Physical iPhone/iPad review remains pending. Dedicated contrast, keyboard/focus/screen-reader, OS motion/transparency and comprehensive 200% text work is deferred at Scott's request.
- No commit, push or release was made. Existing icon edits were preserved.

Run npm run preview, then open https://Scotts-MacBook-Air-2.local:8444/ on the devices on the same Wi-Fi. Keep the Mac awake; use docs/LOCAL-HTTPS.md for restart and review steps.

## Release verification — 22 December 2026

- Scott reported that the update looks good on his iPhone mini and Mac mini and explicitly authorized publishing to main. This is user-reported device review; it does not certify the untested iPad or every Safari/hardware state.
- npm test: 36 passed. The additional release check proves that published audit fixtures cannot overwrite a player's saved game; fixture writes are restricted to the isolated local audit origin.
- Both Python public-preview tests, JavaScript syntax checks and git diff --check pass.
- All four updated PNG icons have their expected dimensions: 180, 192, 512 and 512 pixels square. Scott explicitly approved including them.
- MIT License added with Copyright (c) 2026 Scott Henson.
- The dedicated accessibility work remains deferred by Scott's decision. Detailed iPad, VoiceOver and hardware verification remain open.

## Family review iteration — 29 December 2026 (local, unreleased)

- 67 Node tests passed, including legal roll cues (filled boxes, forced Joker, multiple eligible patterns and current-player isolation), actual score-time upper bonus (57 to 87), no confirmation replay, removal of Undo, persistent shape settings, recorded-only scheduling and mute for all eight cues, and explicit iframe keyboard dismissal. Two Python public-preview tests passed; JS syntax and diff checks passed.
- All recording/visual modules are cached in service worker v25. `npm start` and `npm run preview` could not bind their ports in this managed session. A temporary isolated file-based fixture was prepared but Safari's file-open dialog prevented visual review; no family storage was cleared.
- Pending before release: phone/tablet/desktop portrait/landscape on actual local server, offline reload with new audio bank, audition all recorded cues and Skip/Calm, shape toggle and cup customization/keyboard dismissal on iPad mini. Family play review required.

## Family feedback follow-up — 29 December 2026 (local, unreleased)

- 70 Node tests passed: handoff-only Decorate my cup, correct recipient and return to pass screen, no cup button beside Roll, full/color house and large straight silent on roll or cancelled selection, exactly one cue on positive actual score confirmation, no cue for other/zero/filled/Joker-imputed categories. Two public-preview tests, JavaScript syntax and diff checks passed. Offline cache v26.
- Reviewed source layout for phone, tablet and desktop: centered portrait/roomy landscape, compact six-row landscape, 52px secondary target and overlay scrolling. Scott's iPad mini photos confirm the desired placement, not the updated rendering. Headless browser launch was denied by the managed session; rendered viewport checks, physical-device sound, keyboard and focus behavior remain pending.

## Emoji picker follow-up — 29 December 2026 (local, unreleased)

- 72 Node tests passed; checks cover more than 600 named Unicode entries, category and cross-category search, sticker limit, no editable emoji iframe, direct opening and selection, optional-search blur, focus restoration, cancellation and visual viewport calculations. Two Python public-preview tests, syntax and diff checks passed; cache v27.
- Actual HTTPS local preview in an isolated browser: verified modal open/focus, search for black cat, sticker added to cup, Escape dismissal and focus restoration. Removed test sticker without clearing family storage. Modal fit at 375 × 635, 812 × 295, 744 × 1133, 1133 × 744 and 1440 × 800; targets measured 47–49 × 48px with scrollable choices. No physical iPhone/iPad keyboard, VoiceOver, or offline reload validation yet.

## Player setup follow-up — 29 December 2026 (local, unreleased)

- 75 Node tests passed; avatar selection persists independently of cup stickers, reordering moves the whole record including an actual saved cup, turn order follows the setup, previous game is retained until replacement, and live game cannot reorder. Two public-preview tests, syntax and diff checks passed; cache v28.
- Actual local HTTPS preview: selected black-cat avatar, dragged Player 1 below Player 2, verified order and avatar together, reversed via keyboard, used tap-menu Move earlier and returned focus with Escape; restored test setup. Opened shared picker from cup button; one modal exists. Viewport checks at 375 × 635, 812 × 295, 744 × 1133, 1133 × 744, 1440 × 800, and corrected 320 × 568 found no horizontal overflow and 44 × 52px reorder targets. Phone name field 117px, narrow two-row name field 158px. Physical iPhone/iPad touch drag, scrolling with four players, VoiceOver and installed offline reload remain pending.

## Family game-night release — 29 December 2026

- Final candidate: 75 Node tests and two Python preview tests passed; diff whitespace check passed. Scott approved merging to main after local review. Remaining physical-device and accessibility checks are noted above. Publication is confirmed separately by the GitHub main branch and Pages deployment.

## Space audit — 30 December 2026

- Baseline main at 940b609; report/evidence on codex/design-audit-space. Runtime game files unchanged. Full findings and proposed acceptance checks are appended to docs/DESIGN-AUDIT.md.
- 75 Node tests passed. Browser matrix: 375 × 812/635, 812 × 375/295, 744 × 1133, 1133 × 744, 1440 × 800, 800 × 1100, 507 × 744 and 320 × 568. These are viewport probes, not physical Apple devices. Representative Mac dimensions are provisional; tall-window proportions cover portrait.
- Actual controls checked: two/four-player setup; Classic/Rainbow roll, hold, select, cancel and confirm; handoff; resume preserving held die and two rolls; replacement-warning cancellation; end-game cancellation; Settings, scorecards, cups and emoji no-results/Escape/focus return. Mute and Calm state changed and a roll completed. A separate fresh solo Classic game completed all 13 rounds at 34 points through real controls; results rendered at 375 × 635, 812 × 295 and 1440 × 800.
- Defects measured: phone primary setup action below fold; hidden four-player strip content; phone lower-scoring context loss; roomy tray capped at 350px; short-landscape cup preview obscured by fixed chrome; poor overflow discovery; Settings focus reaches background dice and Escape does not close it; setup-cup close throws an invalid-selector error at app.js:1137; 200% root text gives a 394px page at 375px, overlapping Music labels and x404 Shake control; active zero contrast 2.17:1; Music/Shake choices 38px high.
- Evidence: artifacts/design-audit-2026-12-30/review.html, layout-measurements.json, contrast-measurements.json and completion-steps.json. Screenshots from uncertain rapid resize captures were removed. The enlarged-text wrapper imports the current app only on the localhost:8014 test origin and does not seed/clear storage.
- Automatic approval review blocked replacing the first test save; it was preserved. Separate empty origins supported Rainbow and solo completion. No normal player storage was cleared.
- Not reverified: physical Safari/safe areas/browser bars, touch reach/accuracy, VoiceOver, native text enlargement/zoom, long names, hardware gestures/audio, photo keyboard behavior, installed/offline update, all celebration/record combinations, error rendering and prolonged family play. Existing accessibility deferral remains unresolved. No conformance or release sign-off.

## Six-player release — 30 December 2026

- 81 Node tests pass. New coverage: limits 1–6/reject 7; six-player complete Classic/Rainbow games (including Duplicate identical rolls and order); six computers using repeated personalities completing both modes; all four personalities still selectable with distinct names; sixth-seat overview/cup selector/result markers; legacy v1 and current v2 four-player save preservation; guarded final-turn fixture refuses every existing game/cup/setup/record tested.
- Saved keys and formats remain unchanged. Compatibility tests retain current player, round, held dice, remaining rolls, scored boxes and stored cups while six-player setup is edited or cancelled. Actual browser reload of a new six-player mixed game retained its held green six and two rolls remaining.
- Rendered six-seat matrix: 375 × 812/635, 812 × 375/295, 744 × 1133, 1133 × 744, 1440 × 800, 800 × 1100, 507 × 744, 320 × 568. Normal text has no horizontal page overflow. At 812 × 295, Roll occupies y236–288 and page height is 295px. At wide sizes all six names/totals fit without strip scrolling. Setup/resume primary actions remain within the viewport. One/two/four-player setup, sixth-seat keyboard reorder/return and native cup selection were checked.
- Actual six-computer setup generated Wise Owl 2 and Daring Dino 2, started legally and advanced into round 3 before pausing. Full engine-level six-computer games cover all 78/102 turns; no full real-time browser six-computer or six-human playthrough is claimed.
- Synthetic last-turn Rainbow data (six players, repeated owls, long names, three-digit scores) was created only on an empty localhost:8022 origin. Actual confirmation produced six-place results and records, with replay controls reachable while collapsed/expanded awards scroll on phone, iPad and Mac. It never replaces existing data, clears records or runs on the public game origin.
- Evidence: artifacts/six-players-2026-12-30/review.html, screenshots and layout-measurements.json. Root-text 200% checks covered compact summary/overview. Existing large-text page/Settings overflow, zero contrast, shared-sheet focus/Escape and system motion exceptions remain open; the setup-cup closing selector is fixed and focus returned to the selected cup.
- Service worker cache v29; all changed runtime files remain in FILES. Physical iPhone/iPad Safari, safe areas/browser bars, touch accuracy/drag, VoiceOver/native text enlargement, hardware sound/shake/photo keyboard, installed/offline update and six-person enjoyment/pacing remain pending. Scott explicitly approved merging and publication on 30 December 2026 with these gaps documented.

## Publication approval — 30 December 2026

Scott explicitly authorized merging [PR #12](https://github.com/bearhenson/rattle/pull/12) into main and publishing the six-player update on 30 December 2026, after receiving the test results and remaining verification gaps. This is release approval, not evidence of additional physical-device testing or accessibility conformance. Existing saves remain compatible; the Pages deployment for the merge commit is the publication record.

Release preparation reran all 81 Node tests, both Python preview tests and the whitespace check successfully. The PR's GitHub Changelog check passed. Publication uses the existing GitHub Pages main/root configuration. No save migration or clearing of player storage is part of release.
