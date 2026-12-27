# hd-tv-menu

A menu in the Hacker Dungeon style for a Samsung TV (Tizen 5.5, so Chromium 69: no `?.`, `??` or flex `gap`).
It is a [TizenBrew](https://github.com/reisxd/TizenBrew) module: TizenBrew loads it from npm or from a public GitHub repo and can open it by itself when it starts.

- `apps.js`: the doors (name, colour, hero, lines and what they open)
- `menu.js`: the picture, the remote control and opening
- `tools/heroes.cjs`: makes `heroes/*.png` from the drawings in `../landing`

To look at it on a computer open `index.html`: arrows choose, Enter opens. On a computer no app is started.

Not checked on the TV yet: starting apps from a module (`tizen.application.launch`, then port 8001 as the second way) and starting TizenTube through TizenBrew.
