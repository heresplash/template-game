// The proof the desktop choices work: the HereSplash DESKTOP app makes an
// Electron project (and a Steam one) through File › New from Template
// (GitHub answered from this repository's HEAD), npm installs the latest
// packages, then the project builds, lints, publishes, and the game starts
// in its own Electron window: settings, window size, an online match
// hosted by the game with a second player joining over WebSocket.
//   EAPP=<hm05>/apps/electron-app  ELECTRON=<electron binary>  node .template/check-desktop.mjs
// (run from demos/_tools for playwright-core; `electron-vite build` the app first)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { electron, fakeGitHubRoutes } from "../../../demos/_tools/templates.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EAPP = process.env.EAPP;
const ELECTRON = process.env.ELECTRON;
const SHOTS = process.env.SHOTS ?? "/tmp/game-desktop-check";
mkdirSync(SHOTS, { recursive: true });
const fail = [];
const expect = (ok, what) => {
	console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
	if (!ok) fail.push(what);
};
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
const npm = (dir, ...args) => execFileSync("npm", args, { cwd: dir, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 600_000 });

const work = mkdtempSync(join(tmpdir(), "game-desktop-"));
/** no window on the screen: Chromium's headless platform (with a screen size, or every window is 1 × 1) */
const HEADLESS = ["--ozone-platform=headless", "--ozone-override-screen-size=1920,1080"];
/** no GPU here: WebGL through SwiftShader, as on a real machine (pixi's Canvas2D fallback draws no filters) */
const WEBGL = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
const app = await electron.launch({ executablePath: ELECTRON, args: [...HEADLESS, EAPP, `--user-data-dir=${join(work, "user")}`], env, timeout: 120_000 });
try {
	const win = await app.firstWindow();
	await win.waitForFunction(() => window.hm05?.getState().fileId, null, { timeout: 120_000 });
	await fakeGitHubRoutes(win, { "heresplash/template-game": REPO });
	const make = async (name, options) => {
		const folder = join(work, name);
		const r = await win.evaluate(([n, o, f]) => window.hm05.run("file.newFromTemplate", "game", { name: n, options: o, folder: f }), [name, options, folder]);
		expect(r?.success, `${name}: made (${r?.error ?? "ok"})`);
		return folder;
	};

	// ---------------------------------------------------------------- Electron, 2 players, online
	const dir = await make("Pong Desktop", { players: "multi", online: true, target: "electron" });
	expect(existsSync(join(dir, "node_modules/electron")) && existsSync(join(dir, "node_modules/typescript")) && existsSync(join(dir, "node_modules/eslint")), "electron: electron, typescript, eslint installed");
	expect(existsSync(join(dir, "electron/node_modules/ws")), "electron: ws installed for the app");
	const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
	expect(pkg.name === "pong-desktop" && /^\^?\d/.test(pkg.devDependencies?.electron ?? ""), `electron: package.json filled, electron ${pkg.devDependencies?.electron}`);
	expect(!existsSync(join(dir, ".git")), "electron: no git init");
	expect(!existsSync(join(dir, "electron/src/steam.ts")), "electron: no Steam files");
	expect(JSON.parse(readFileSync(join(dir, "electron/config.json"), "utf8")).online === true, "electron: config.json filled");
	try {
		npm(dir, "run", "build");
		expect(existsSync(join(dir, "electron/dist/main.js")), "electron: npm run build");
	} catch (e) {
		expect(false, `electron: npm run build — ${e.stdout}${e.stderr}`);
	}
	try {
		npm(dir, "run", "lint");
		expect(true, "electron: npm run lint clean");
	} catch (e) {
		expect(false, `electron: npm run lint — ${e.stdout}${e.stderr}`);
	}
	const published = await win.evaluate(() => window.hm05.run("publish.run", {}));
	expect(published?.success && existsSync(join(dir, "output/index.html")), `electron: published to output/ (${published?.error ?? "ok"})`);
	expect(readdir(join(dir, "output")).includes("assets"), "electron: output/assets beside index.html");

	// the game in its own Electron app
	// Electron downloads its binary the first time it is asked for (npm start does the same)
	const binary = execFileSync(process.execPath, ["-e", "process.stdout.write(require('electron'))"], { cwd: dir, env, encoding: "utf8", timeout: 600_000 }).trim().split("\n").pop();
	const game = await electron.launch({ executablePath: binary, args: [...HEADLESS, ...WEBGL, join(dir, "electron")], cwd: dir, env, timeout: 120_000 });
	try {
		const page = await game.firstWindow();
		const logs = [];
		page.on("pageerror", (e) => logs.push(String(e)));
		page.on("console", (m) => m.type() === "error" && logs.push(m.text()));
		await page.waitForFunction(() => window.clip?.ui, null, { timeout: 60_000 });
		expect(page.url().startsWith("app://game/"), `game: served as ${page.url()}`);
		// the canvas answers the context it already has (a Canvas2D one answers null)
		const webgl = await page.evaluate(() => !!document.querySelector("canvas")?.getContext("webgl2"));
		expect(webgl, "game: drawn with WebGL");
		expect(await page.evaluate(() => window.gameHost?.platform === "electron"), "game: window.gameHost");
		const names = await page.evaluate(() => window.clip.find("title").children.map((c) => c.name).filter(Boolean));
		expect(names.includes("quit") && names.includes("online"), `game: Title has Online and Quit (${names.join(", ")})`);
		await page.evaluate(() => window.gameHost.setSize(1280, 720));
		await page.waitForTimeout(500);
		const size = await game.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getContentSize());
		expect(size[0] === 1280 && size[1] === 720, `game: window size → ${size.join(" × ")}`);
		await page.screenshot({ path: join(SHOTS, "electron-title.png") });

		// online: the game hosts, a second player joins over WebSocket
		const addresses = await page.evaluate(() => window.gameHost.serve());
		expect(addresses[0] === "ws://localhost:7400", `online: hosting at ${addresses.join(", ")}`);
		const focus = () => page.evaluate(() => window.clip.ui.root.focus?.name ?? null);
		// the game reads the keys once a frame: a key is held over a few frames
		const key = async (k) => {
			await page.keyboard.down(k);
			await page.waitForTimeout(100);
			await page.keyboard.up(k);
			await page.waitForTimeout(150);
		};
		const goTo = async (name) => {
			for (let i = 0; i < 10 && (await focus()) !== name; i++) await key("ArrowDown");
			return (await focus()) === name;
		};
		expect(await goTo("online"), "online: Online button");
		await key("Enter");
		expect(await goTo("host"), "online: Host a match (desktop)");
		await key("Enter");
		await page.waitForTimeout(800);
		const guest = new WebSocket("ws://localhost:7400");
		const got = [];
		guest.onmessage = (e) => got.push(JSON.parse(String(e.data)));
		await new Promise((done, failed) => {
			guest.onopen = done;
			guest.onerror = failed;
		});
		guest.send(JSON.stringify({ type: "paddle", y: 400 }));
		await page.waitForTimeout(1500);
		const states = got.filter((m) => m.type === "state");
		expect(got.some((m) => m.type === "start") && states.length > 10, `online: the host started and sends the ball (${states.length} states)`);
		const right = await page.evaluate(() => Math.round(window.clip.find("right").y));
		expect(right === 400, `online: the guest's paddle moved the host's right paddle (${right})`);
		await page.screenshot({ path: join(SHOTS, "electron-online.png") });
		guest.close();
		expect(logs.length === 0, `game: no page errors ${logs.join(" | ")}`);
	} finally {
		await game.close();
	}

	// ---------------------------------------------------------------- Steam
	const steam = await make("Pong Steam", { players: "single", online: false, target: "steam" });
	expect(existsSync(join(steam, "electron/node_modules/steamworks.js")) && existsSync(join(steam, "electron/steam_appid.txt")), "steam: steamworks.js installed, app id file");
	expect(!existsSync(join(steam, "electron/src/server.ts")) && !existsSync(join(steam, "electron/node_modules/ws")), "steam: no online server");
	try {
		npm(steam, "run", "build");
		npm(steam, "run", "lint");
		expect(true, "steam: builds and lints");
	} catch (e) {
		expect(false, `steam: build / lint — ${e.stdout}${e.stderr}`);
	}
} finally {
	await app.close();
}
if (!fail.length && !process.env.KEEP) rmSync(work, { recursive: true, force: true });
console.log(fail.length ? `${fail.length} failed (kept ${work})` : "all passed");
process.exit(fail.length ? 1 : 0);

function readdir(d) {
	return existsSync(d) ? execFileSync("ls", [d], { encoding: "utf8" }).split("\n") : [];
}
