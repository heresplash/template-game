# {{name}} (agent notes)

A HereSplash folder project: a game ({{option.players}} player, online
{{option.online}}, runs as {{option.target}}).

- The project is the folder: `doc.json` (settings, main timeline),
  `library/<id>.json` (one symbol each), `scripts/*.ts` (player scripts,
  TypeScript, bundled by HereSplash), `{{name}}.xh5` (the index — what
  every file is). Prefer the editor or its MCP tools for art and
  timelines; scripts may be edited as files (the editor reloads them).
- Game rules: `scripts/Game.ts` (a `Behaviour` on the main timeline).
  Input: `import { input } from "./ui/Ui"` (the UI plugin's controlwrap;
  `input.player(id)` = keyboard players 0–3, gamepads 100–103;
  `input.menuOpen` = a menu is on top, the game waits).
- Menus are UI kit symbols; what a player does arrives as clip events
  (`clip.find("settings.volume").on("change", e => e.value)`,
  `.on("press", …)`). A panel is open while its instance is visible.
- `assets/` = files published as they are, loaded by their path, never
  packed. Add / rename / delete them on disk.
- `output/` (Publish), `release/`, `electron/dist/` are generated: never
  edit them.
- Electron (desktop targets): `electron/src/*.ts` → `npm run build`;
  keep `npm run lint` clean. The game page talks to the app only through
  `window.gameHost` (`electron/src/preload.ts`).
