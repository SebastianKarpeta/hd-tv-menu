# hd-tv-menu

A menu in the Hacker Dungeon style for a Samsung TV (Tizen 5.5, so Chromium 69: no `?.`, `??` or flex `gap`).

- `apps.js`: the doors (name, colour, hero, lines and what they open)
- `menu.js`: the picture, the remote control and opening
- `music.js`, `music/`: the player, down = off and on, up = the next song (`tools/music.cjs` records the songs from `../landing`)
- `boot.js`: starts the menu and updates the installed app
- `tools/news.mjs`: what is new in Netflix, HBO Max, Player, Disney+ and Prime Video in Poland. GitHub runs it once a day (`.github/workflows/news.yml`, secret `TMDB_KEY`) and keeps `news.json` on the branch `news`; the menu shows it above the chosen door. Without it the heroes only talk.
- `tools/heroes.cjs`: makes `heroes/*.png` from the drawings in `../landing`

To look at it on a computer open `index.html`: arrows choose, Enter opens. On a computer no app is started.

## Two ways to have it on the TV

- **An app of its own** (`HackerDungeonTV.wgt` in the releases). Install it with TizenBrewInstaller: the repo name is `SebastianKarpeta/hd-tv-menu`.
  Every build has a new signature, so before installing a second build remove the old app from the TV.
- **A [TizenBrew](https://github.com/reisxd/TizenBrew) module**: add the GitHub module `SebastianKarpeta/hd-tv-menu`.

The installed app opens other apps by their full names with `tizen.application.launch`, the module asks the TV's own port 8001. YouTube starts as the TizenTube module of TizenBrew.

## Only a page

https://sebastiankarpeta.github.io/hd-tv-menu/ is the same menu in a browser. In the browser of a TV it sends a form to the TV (`127.0.0.1:8001`) to open the apps by their numbers; the browser or a newer TV may refuse. YouTube is then the usual one.

## A new version

Change the version in `package.json`, `index.html`, `config.xml` and `menu.js`, commit, tag `v<version>` and push both. GitHub builds the app.
The installed app takes `menu.css`, `apps.js`, `music.js` and `menu.js` of the new version by itself: it looks 20 seconds after its start and uses them at the next one.
Changes in other files (`index.html`, `boot.js`, pictures) need a new installation. To see a change at once: `https://purge.jsdelivr.net/gh/SebastianKarpeta/hd-tv-menu/package.json`.

## Data

This product uses the TMDB API but is not endorsed or certified by TMDB. What is available in which service comes from JustWatch through TMDB.
