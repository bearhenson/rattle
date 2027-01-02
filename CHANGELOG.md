# Changelog

Changes players can see, newest first, in the [Keep a Changelog](https://keepachangelog.com) style, starting from the repo's git history. When you ship a change players will notice, add a line under today's date (start the section if it isn't there).
## 2027-01-02

- More pictures for your dice table: tap Space or Nature again to fill the row to 12, and again for 12 new ones, as many times as you like. Loading more needs the internet, but the picture you choose is saved on the device, so it works offline. The photographer's name shows under the pictures.
- **Mine** now keeps every picture you pick: your own photos, and the Space and Nature ones. They're there under your name in future games, offline too. Tap + to add a photo, or remove one you don't want.

## 2027-01-01

- Your picture is now on the dice table, where the dice roll, and the felt color you pick fills the screen behind the game. Choose both under your cup: **Dice table** and **Background color**. What you had already picked carries over.
- The scorecard is always solid cream now, so the See-through scorecard slider is gone.

## 2026-12-31

- Over a picture, the scorecard can now let some of it show through. Each player has their own **See-through scorecard** slider under their Board background, from 0% (solid, where it starts) to 100%. It's saved with their cup.
- Redzee, Bluezee and Greenzee have the whistling firework sound again, the same one Fivezee has.
- On the play screen, a picture background now fills the screen behind the dice table. Felt colors still go on the scorecard.
- Fourth, fifth and sixth place on the results screen are now bobbleheads instead of a balloon: your emoji nods on a spring, with a 4, 5 or 6 on the base. With Calm motion on they hold still.
- Only the "I've got it!" button moves on from the Pass to… screen. Tapping anywhere else does nothing, and the second tap of a double tap no longer presses that button or rolls the dice.
- The Pass to… screen now fills with the next player's board background, so you see your own picture or felt each time it's your turn.
- New Silly music: a runaway circus band playing its own original tune, with a honking horn, a slide whistle, quacks and boings. Pick it under Music on the home screen or in Settings.
- Shake the device on the title screen to roll the three dice at the top and the die above the cup in the logo. They keep rolling for as long as you shake. This needs Shake to roll turned on in Settings, and an iPhone needs one tap first.
- Sound and music come back by themselves with your saved choices: on your first tap at the latest, and after a phone call, a locked screen or a switch to another app.
- An iPhone or iPad that still remembers you allowed motion is no longer asked again. Once the app has been fully closed, Apple makes it ask again, on your first tap.
- Cups: a **Stickers** button next to Photo opens your device's own keyboard, where your stickers and Memoji are. Tap one and it goes on the cup.
- The circle behind each player's emoji now matches the color of their cup, on every screen.
- On phones, computer players take one line in the player list, lined up with everyone else.
- A background for each player's board: dark red, dark green, black, dark blue or purple felt, or a picture. Choose Mine for your own photo, or pick from four Space and four Nature pictures. Tap your cup to find it under Board background. It comes back with your name, like your cup, and works offline.

## 2026-12-30 — six-player update

- Scott approved merging PR #12 and publishing this update with the documented accessibility and physical-device verification gaps retained.
- Play with one to six people/computers. Reuse any of the four computer personalities; repeated computers have distinct names such as Wise Owl 2.
- Add two seat colors/default cups, preserving the original four and existing saved games without a migration or storage reset.
- Keep setup and resume actions reachable with longer player lists. Compact play shows current/next player and a labeled Players control; wide landscape shows all six names and totals across the header.
- Show every player's total above the scrollable score comparison; use a labeled cup selector for five/six players, and show valid result markers through sixth place.
- Fix focus restoration when closing a cup opened from setup. Update the design audit for six-player layouts, pacing and remaining review work.

## 2026-12-29 — family game-night update (release approved)

- Added Redzee, Bluezee, Greenzee and Fivezee celebrations at the end of legally eligible rolls using approved recorded audio and visuals; Large Straight celebrates and the two distinct recorded house doorbells ring only after the matching positive score is confirmed.
- Upper Bonus now celebrates with recorded glockenspiel, bass and percussion and counts the actual subtotal through the 63-point target.
- Removed previous-player Undo; added Decorate my cup beneath I've got it! on the player handoff (returns there after editing), labeled gear Settings, and optional color-blind dice shapes (off by default).
- Replaced the cup sticker text box with a tap-to-open offline Emoji picker (over 600 choices, categories and optional search). Selection adds the sticker immediately; closing restores focus. No emoji keyboard switching is needed. Photos and paste remain available.
- Human players can choose their own avatar from the same offline Emoji picker. Set the starting turn order by dragging player rows with the dotted handles (or tap for Move earlier/later); names, avatars, decorated cups and computer personalities move together.

## 2026-12-23

### Added

- Your own cup: every player has one, in a different color. Tap a cup on the home screen, or Decorate the cups in the Menu, to pick from 10 colors and add up to 5 stickers (an emoji, a photo, or one from your phone's emoji keyboard). Stickers wrap around the cup, and your cup comes back the next time you play under the same name.
- Hold Roll, or the cup, to keep it rattling. The dice pour out when you let go. A quick tap still rolls the usual way.
- The Pass to… screen shows the next player's cup.

### Changed

- Shake to roll rattles for as long as you shake, and the dice pour out when you stop. Light and Hard both react to a slightly gentler shake than before.
- The cup is rounder, with a curved rim, bands that follow its shape, a soft shine and shading.

- The game is now called **Rattle**, with "Shake up game night." under the title on the home screen.
- New app icon: the plum dice cup with an ivory die coming out, on the night background.
- The game is now at https://bearhenson.github.io/rattle/. The old pass-and-roll link no longer works, so delete the old home screen icon and add Rattle again.
- The cup logo now sits next to the Rattle title, and the browser tab shows the cup instead of a 🎲.
- New "Shake" look: the cup icon has gold motion lines, the Rattle title letters tilt like they're being rattled, and both jiggle once when the home screen opens (Calm motion turns this off).
- Tap the Rattle title on the start screen to roll it: the cup rattles with dice sounds, the die flips out and lands on a new number.

## 2026-12-22

Scott approved publication after reviewing the update on his iPhone mini and Mac mini. iPad verification remains pending.

### Changed

- Shorter setup with Duplicate and Music under More game options.
- Saved games remain available during new setup; replacement asks first.
- Phone scoring keeps its place with a sticky action row; short landscape preserves useful dice size and compact handoff.
- Tablet/Mac menus, score comparisons and results use wider layouts with reachable return/replay actions.
- Badge details can be expanded without dominating final standings; dice are separated after rotation.
- Paused overlays block game actions. Saving and motion-capability failures show recovery messages.
- Updated all four app icon files, explicitly approved by Scott.

### Added

- A local HTTPS preview for the iPhone and iPad using the Mac's existing trusted development certificate, with public-file boundary tests.
- Focused UI state and dice-layout regression checks.
- The MIT License, copyright 2026 Scott Henson.

Dedicated accessibility work remains deferred at Scott's request.

## 2026-12-17

### Added
- A check on pull requests that flags code changes without a CHANGELOG line (add the `no changelog` label for changes nobody will notice).

## 2026-12-13

### Changed
- Full 3D rolls on every device; Calm motion is now a switch in the game.
- Rolls take about 3 seconds, and celebrations play only when a box is scored.

## 2026-12-12

### Added
- Computer players with four personalities.
- Shake and flick to roll, Duplicate mode (everyone gets the same dice), family records and badges, and Coach hints.
- 3D dice with physics and a redesign of every screen.
- A dice cup that rests on the rail while a roll is left (tap it to roll), and the dice live in the cup between turns.
- Celebrations for rolls, for earning the upper bonus, and a banner for a new leader.
- Three background jazz tracks.
- A landscape layout.
- Undo, a confirm before quitting, sticky dice, colorblind shapes on the dice, home-screen icons, sounds and celebrations.
- Offline play: a "Ready to play without internet" note, and the saved copy after 3 seconds on a weak connection.
- The first version: Classic and Rainbow modes for 1 to 4 players on one device, published on GitHub Pages.

### Changed
- Bigger board text, rolls left shown in words, and Confirm names the box it scores.
- Every die rolls and lands the same way (the last-two-dice reveal was removed).
- Shaking the phone no longer brings up iPhone's Undo Typing box, and dice that aren't held find an open spot.
- The offline copy always checks for a newer version when online.
