# hd-tv-menu

A menu in the Hacker Dungeon style for a Samsung TV (Tizen 5.5, so Chromium 69: no `?.`, `??` or flex `gap`).
It is a [TizenBrew](https://github.com/reisxd/TizenBrew) module: TizenBrew loads it from npm or from a public GitHub repo and can open it by itself when it starts.

- `apps.js`: the doors (name, colour, hero, lines and what they open)
- `menu.js`: the picture, the remote control and opening
- `music.js`, `music.ogg`: the song Packet Goblins, the down button turns it off (`tools/music.cjs` records it from `../landing`)
- `tools/heroes.cjs`: makes `heroes/*.png` from the drawings in `../landing`

To look at it on a computer open `index.html`: arrows choose, Enter opens. On a computer no app is started.

Apps are opened through the TV's own port 8001 (checked with Netflix), `tizen.application.launch` is only the second way. YouTube starts as the TizenTube module of TizenBrew.
