import { app, BrowserWindow, ipcMain, net, protocol } from "electron";
import { readFileSync } from "node:fs";
import { join, normalize } from "node:path";
import { pathToFileURL } from "node:url";

/** the options the project was made with (filled in by File › New from Template) */
const config = JSON.parse(readFileSync(join(__dirname, "../config.json"), "utf8")) as { target: string; online: boolean; port: number };

/** the published game: `output/` beside the project in development, the
 * packaged copy (electron-builder `extraResources`) in a release */
const GAME = app.isPackaged ? join(process.resourcesPath, "game") : join(__dirname, "../../output");

// the game is served as app://game/… so it can fetch its own files (file:// cannot)
protocol.registerSchemesAsPrivileged([{ scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

let window: BrowserWindow | null = null;
/** a module loaded only when its feature is on (its file is absent otherwise) */
const optional = (name: string) => import(name) as Promise<Record<string, (...args: unknown[]) => unknown>>;

async function start() {
	protocol.handle("app", (request) => {
		const path = normalize(join(GAME, decodeURIComponent(new URL(request.url).pathname)));
		if (!path.startsWith(GAME)) return new Response("Not found", { status: 404 });
		return net.fetch(pathToFileURL(path.endsWith("/") || path === GAME ? join(path, "index.html") : path).href);
	});
	if (config.target === "steam") await optional("./steam.js").then((m) => m.startSteam()).catch((err: unknown) => console.warn("Steam:", err));
	window = new BrowserWindow({
		width: 960,
		height: 540,
		useContentSize: true,
		backgroundColor: "#0b1122",
		autoHideMenuBar: true,
		webPreferences: { preload: join(__dirname, "preload.js"), contextIsolation: true, sandbox: true },
	});
	window.on("closed", () => (window = null));
	await window.loadURL("app://game/index.html");
}

ipcMain.handle("host:fullscreen", (_e, on: boolean) => window?.setFullScreen(!!on));
ipcMain.handle("host:size", (_e, width: number, height: number) => {
	if (!window || window.isFullScreen()) return;
	window.setContentSize(Math.round(width), Math.round(height));
	window.center();
});
ipcMain.handle("host:quit", () => app.quit());
ipcMain.handle("host:serve", async () => {
	if (!config.online) throw new Error("Online play is off in this project");
	const server = await optional("./server.js");
	return server.serve(config.port);
});
ipcMain.handle("host:playerName", async () => {
	if (config.target !== "steam") return null;
	return (await optional("./steam.js")).playerName();
});

app.whenReady().then(start);
app.on("window-all-closed", () => app.quit());
