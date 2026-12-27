# Family Scores – design

**Why:** one web link for scoring family games, opened on any phone, instead of a private Claude artifact.

**Goals:** a home screen; darts exactly as the original scorer; Five Crowns; easy to add more games; works offline once opened.

**Not included:** history, win tallies between games, logins, live sharing. One person keeps score on one device.

**Approach:** plain HTML/CSS/JS with no build step (chosen) over a framework such as React, which adds upkeep. GitHub Pages (chosen) over Vercel, as no server is needed.

**Structure:** one page and one script per game. `js/picker.js` is the shared "who's playing" list. Names and the game in progress are kept in the browser's localStorage and never leave the device.

**Adding a game:** create `<game>.html` and `js/<game>.js`, add a card to `index.html`, a resume check to `js/home.js`, and both files to the list in `sw.js`.

**Five Crowns rules used:** 11 rounds, 3 to 13 cards; wild card matches the number of cards; lowest total wins; ties share a place; at least one player scores 0 each round.

**Card Games:** a general scorer for 2 to 8 players, with rummy as the first saved game. By place: first out scores 1, second 2 and so on, lowest total wins, and the last player left is placed automatically. By points: typed in each hand, lowest or highest wins. No fixed number of hands; **Finish game** shows the placings.

**Help:** `help.html`, opened from the ? in each header at the matching section. The video is made from the real app by `tools/video.html`; see the notes at the top of that file. Re-make it when the screens change noticeably.
