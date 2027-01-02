# 0010. More Space and Nature pictures come from the internet, only when asked for

Date: 2027-01-02 · Status: Accepted

## Context
Scott asked for more pictures to choose from when Space or Nature is tapped again. Rattle comes with four of each (decision 0009), and until now it made no network calls (decision 0001).

## Decision
Tapping Space or Nature again reads the photo list that Pale Blue Web's GitHub Action builds (`data/catalogue.json`), the same one Photo Match uses, and loads pictures from Unsplash: up to 12 in the row, then 12 new ones each time. Space uses its `nasa-unsplash` category and Nature its `zen-*` categories. The chosen picture is shrunk and saved on the device like a player's own photo.

Every picture a player picks, and every photo of their own, is kept in Mine under their name. Mine is in IndexedDB, because `localStorage` only has room for a few.

## Consequences
- About 100 space and 700 nature pictures to choose from, with no keys and nothing bigger to download with the game.
- Playing still never needs the internet. Only loading more pictures does, and the chosen one works offline.
- NASA's own site doesn't let a web page save its pictures, so Space uses NASA's collection on Unsplash.
- Rattle now depends on Pale Blue Web for this one feature: renaming its categories or photo fields would stop new pictures loading.
- Mine has no limit, so a player can remove a picture from it. If the browser clears the site's data, Mine goes with the saved games.
