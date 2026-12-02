# HereSplash template: Game

![preview](preview.png)

Pong to rewrite, with the HereSplash UI kit's menus already made: title,
settings (full screen, window size, volume, controller keys), pause and
an online match panel. **Use it from HereSplash: File › New from
Template… › Game** and pick:

- **Players**: 1 (against the computer) or 2 on one machine;
- **Online match**: a desktop build can host a match, the web joins one;
- **Runs as**: a one-file web page, a web page for a server, a desktop
  app (Electron) or a desktop app for Steam. The desktop choices are
  offered by the HereSplash desktop app only: it installs the latest
  Electron, TypeScript, ESLint (and ws / steamworks.js) with npm.

The editor downloads this repository's latest commit, keeps the files
the options need (`.template/template.json`), fills in the project's name
and options, and runs `.template/setup.js` (publish type, menu pieces the
project does not use taken out). Nothing in `.template/` or `.github/` is
copied into a new project.

`.template/build.mjs` rebuilds this repository's project through the
editor; `.template/check.mjs` makes projects through File › New from
Template and plays them.
