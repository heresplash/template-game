# {{name}}

A HereSplash game made from the Game template: {{option.players}} player
mode, online match {{option.online}}, runs as {{option.target}}.

- Open `{{name}}.xh5` (or this folder) in HereSplash. **Ctrl+Enter** plays
  it; arrows / a pad move through the menus, Enter / A presses, Esc /
  Start pauses.
- The menus are UI kit symbols (Library › menus): Title, Settings (full
  screen, window size, volume, controls), Controls (key rows), Pause,
  Online. Select a control: Properties › Object › UI holds its role and
  settings.
- The rules are in Library › scripts: `Game.ts` (Pong — rewrite it),
  `settings.ts` (saved settings, full screen, window size), `net.ts`
  (online matches), `config.ts` (the options this project was made with).
- `assets/` = files published as they are and loaded from there, never
  packed (like a Vite project's `public/`): `hit.wav`, `point.wav`.
- **Publish** (Shift+F12) writes `output/`.

## Desktop builds (Electron)

Needs Node.js. The packages were installed when the project was made; run
`npm install` again after cloning.

```sh
npm start        # build electron/, open the game from output/ (Publish first)
npm run lint
npm run dist     # installers in release/
```

- `electron/src/main.ts` serves `output/` as `app://game/` and answers the
  game's `window.gameHost` (`preload.ts`): full screen, window size, quit,
  hosting a match.
- Online: "Host a match" starts `electron/src/server.ts` on port 7400 (a
  relay for two players); the other player types the address shown. A web
  build can only join (a page on https can join only a `wss://` server).
- Steam: `electron/src/steam.ts` (steamworks.js) with the app id in
  `electron/steam_appid.txt` (480 = Valve's test app until yours exists).
