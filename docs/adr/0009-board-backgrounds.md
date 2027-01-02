# 0009. Board backgrounds: pictures come with the game, photos stay on the device

Date: 2026-12-31 · Status: Accepted

## Context
Scott asked for a background for each player's board: felt colors, or a picture from Mine, Space or Nature, like Photo Match. Photo Match fetches its Space and Nature pictures from the internet as you play. Rattle has to work offline and makes no network calls.

## Decision
Four Space and four Nature pictures are kept in `boards/`, saved for offline play with everything else. "Mine" is one photo per player, shrunk and kept on the device. A player's board is saved with their cup (decision 0007), so both come back under their name.

## Consequences
- The pictures work on a plane, and nothing is uploaded or fetched while playing.
- There are eight pictures, not a fresh set each time. Adding one means a file in `boards/`, a line in `boards.js`, `sw.js` and `CREDITS.md`, and about 150 KB more to download.
- The pictures keep their own terms (NASA, and the Unsplash License), not the game's MIT License.
- Photos share the cups' storage limit. Since 2 January 2027 every picture a player picks is also kept in Mine (decision 0010), so choosing another doesn't lose it. The background color is saved separately.
