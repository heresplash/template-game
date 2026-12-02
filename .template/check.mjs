// The proof this template works on the web: File › New from Template made
// through the editor's dialog (GitHub answered from this repository's HEAD)
// for two option sets, each project checked and PLAYED in Publish Preview
// with the keyboard; the desktop-only choices are greyed. Screenshots in SHOTS.
//   cd ../../demos/_tools && HM05_URL=<editor> node ../../templates/game/.template/check.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { openEditor } from "../../../demos/_tools/editor.mjs";
import { fakeGitHub, newFromTemplate, readProject } from "../../../demos/_tools/templates.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SHOTS = process.env.SHOTS ?? "/tmp/game-check";
mkdirSync(SHOTS, { recursive: true });
const fail = [];
const expect = (ok, what) => {
	console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
	if (!ok) fail.push(what);
};

/** Publish Preview in a new tab, waits for the UI kit to start */
async function preview(ed) {
	const opened = ed.page.context().waitForEvent("page", { timeout: 120_000 });
	const run = ed.page.evaluate(() => window.hm05.run("publish.preview"));
	const pv = await opened;
	const logs = [];
	pv.on("console", (m) => m.type() === "error" && logs.push(m.text()));
	pv.on("pageerror", (e) => logs.push(String(e)));
	const r = await run;
	if (!r?.success) throw new Error(`publish.preview failed: ${r?.error}`);
	await pv.waitForLoadState("load");
	await pv.waitForFunction(() => window.clip?.ui, null, { timeout: 60_000 });
	const frames = (n) =>
		pv.evaluate(
			(count) =>
				new Promise((done) => {
					const tick = () => {
						if (--count > 0) return;
						PIXI.Ticker.shared.remove(tick);
						done();
					};
					PIXI.Ticker.shared.add(tick);
				}),
			n
		);
	const key = async (k, hold = 0) => {
		if (!hold) await pv.keyboard.press(k);
		else {
			await pv.keyboard.down(k);
			await frames(hold);
			await pv.keyboard.up(k);
		}
		await frames(4);
	};
	const read = () =>
		pv.evaluate(() => {
			const c = window.clip;
			const ui = c.ui;
			return {
				focus: ui.root.focus?.name ?? null,
				layers: ui.root.scopes.length - 1,
				left: Math.round(c.find("left").y),
				right: Math.round(c.find("right").y),
				ballX: Math.round(c.find("ball").x),
				lost: ui.unreachable().map((n) => n.name),
				names: (scope) => null,
			};
		});
	const controls = (scope) => pv.evaluate((s) => window.clip.find(s).children.flatMap((ch) => (ch.name ? [ch.name] : [])), scope);
	/** walk the cursor down until it is on `name` */
	const goTo = async (name) => {
		for (let i = 0; i < 10 && (await read()).focus !== name; i++) await key("ArrowDown");
		return (await read()).focus === name;
	};
	await frames(6);
	return { pv, logs, frames, key, read, goTo, controls };
}

const symbolLayers = (doc, name) => Object.values(doc.library).find((s) => s.name === name).scenes[0].timeline.rows.map((r) => r.name);

const ed = await openEditor({ width: 1400, height: 900 });
try {
	ed.page.on("crash", () => console.log("EDITOR PAGE CRASHED"));
	ed.page.on("close", () => console.log("EDITOR PAGE CLOSED"));
	await fakeGitHub(ed.page, { "heresplash/template-game": REPO });

	// ---------------------------------------------------------------- the desktop choices are greyed on the web
	await ed.run("file.newFromTemplate");
	await ed.page.getByTestId("template-game").click();
	await ed.page.getByTestId("template-name").waitFor({ timeout: 60_000 });
	const greyed = await ed.page.getByTestId("new-from-template").locator("option[value=electron], option[value=steam]").evaluateAll((os) => os.map((o) => o.disabled));
	expect(greyed.length === 2 && greyed.every(Boolean), "web: Electron / Steam greyed");
	await ed.page.screenshot({ path: join(SHOTS, "dialog.png") });
	const automated = await ed.try("file.newFromTemplate", "game", { name: "No", options: { target: "steam" } });
	expect(!automated.success && /desktop app/.test(automated.error ?? ""), `web: refused by the command too (${automated.error})`);
	await ed.page.keyboard.press("Escape");

	// ---------------------------------------------------------------- 1 player, one HTML file
	{
		const name = "Pong Solo";
		await newFromTemplate(ed, "game", name, { players: "single", online: false, target: "offline" });
		const doc = await ed.doc();
		const files = await readProject(ed, name);
		const paths = Object.keys(files);
		expect(doc.name === name && doc.settings.publishType === "offline" && (await ed.state()).isDirty === false, "solo: opened, one HTML file, saved");
		expect(!paths.some((p) => p.startsWith("electron/") || p === "package.json" || p.startsWith(".template/")), "solo: no Electron files");
		expect(files["scripts/config.ts"].toString().includes('"single" === "single"') && files["scripts/config.ts"].toString().includes('"false" === "true"'), "solo: config.ts filled");
		expect(!!files["assets/hit.wav"] && !!files["AGENTS.md"] && !!files[".gitignore"], "solo: assets/, AGENTS.md, .gitignore");
		const title = symbolLayers(doc, "Title");
		expect(!title.includes("online") && !title.includes("quit") && title.includes("play"), `solo: Title without Online / Quit (${title.join(", ")})`);
		expect(!symbolLayers(doc, "Controls").includes("p2up") && !symbolLayers(doc, "Settings").includes("window"), "solo: no P2 keys, no window size");
		const pub = Object.values(doc.assets).filter((a) => a.public).map((a) => a.public).sort();
		expect(pub.join() === "hit.wav,point.wav", `solo: Library › assets lists ${pub.join(", ")}`);
		await ed.screen(join(SHOTS, "solo-editor.png"));

		const p = await preview(ed);
		const start = await p.read();
		expect(start.focus === "play" && start.layers === 1 && start.lost.length === 0, `solo: title, cursor on Play (${JSON.stringify(start)})`);
		await p.key("Enter");
		await p.frames(30);
		await p.key("KeyW", 12);
		const played = await p.read();
		expect(played.layers === 0 && played.left < start.left && played.ballX !== start.ballX, "solo: playing, W moves the left paddle, the ball moves");
		await p.frames(90);
		const cpu = await p.read();
		expect(cpu.right !== played.right, "solo: the computer moves the right paddle");
		await p.pv.screenshot({ path: join(SHOTS, "solo-play.png") });
		await p.key("Escape");
		expect((await p.read()).focus === "resume", "solo: Esc pauses");
		expect(await p.goTo("settings"), "solo: Settings in the pause panel");
		await p.key("Enter");
		const inSettings = await p.read();
		expect(inSettings.layers === 2 && inSettings.lost.length === 0, `solo: Settings open, every control reachable (${inSettings.lost.join(", ")})`);
		expect(await p.goTo("volume"), "solo: Volume slider");
		const before = await p.pv.evaluate(() => window.PixiHeresplash.sound.volume);
		await p.key("ArrowLeft");
		await p.key("ArrowLeft");
		const after = await p.pv.evaluate(() => ({ volume: window.PixiHeresplash.sound.volume, saved: JSON.parse(localStorage.getItem("game-settings") ?? "{}") }));
		expect(Math.abs(after.volume - (before - 0.2)) < 0.01 && Math.abs(after.saved.volume - after.volume) < 0.01, `solo: volume ${before} → ${after.volume}, saved`);
		expect(await p.goTo("fullscreen"), "solo: Full screen toggle");
		await p.key("Enter");
		await p.frames(10);
		expect((await p.pv.evaluate(() => JSON.parse(localStorage.getItem("game-settings") ?? "{}").fullscreen)) === true, "solo: full screen on, saved");
		await p.pv.screenshot({ path: join(SHOTS, "solo-settings.png") });
		expect(await p.goTo("controls"), "solo: Controls button");
		await p.key("Enter");
		const keys = await p.read();
		expect(keys.layers === 3 && keys.focus === "p1up", `solo: Controls panel, P1 keys (${keys.focus})`);
		await p.pv.screenshot({ path: join(SHOTS, "solo-controls.png") });
		expect(p.logs.length === 0, `solo: no page errors ${p.logs.join(" | ")}`);
		await p.pv.close();
	}

	// ---------------------------------------------------------------- 2 players, online, a hosted page
	{
		const name = "Pong Online";
		await newFromTemplate(ed, "game", name, { players: "multi", online: true, target: "hosted" });
		const doc = await ed.doc();
		const files = await readProject(ed, name);
		expect(doc.settings.publishType === "page", "online: page for a web server");
		expect(!Object.keys(files).some((p) => p.startsWith("electron/")), "online: no Electron files (web)");
		const title = symbolLayers(doc, "Title");
		expect(title.includes("online") && !title.includes("quit"), "online: Title has Online, no Quit");
		expect(!symbolLayers(doc, "Online").includes("host") && symbolLayers(doc, "Online").includes("join"), "online: the web joins, cannot host");
		expect(symbolLayers(doc, "Controls").includes("p2up"), "online: P2 keys");
		const p = await preview(ed);
		expect(await p.goTo("online"), "online: Online button");
		await p.key("Enter");
		const panel = await p.read();
		expect(panel.layers === 2 && panel.lost.length === 0 && (await p.controls("online")).includes("address"), `online: Online panel (${panel.focus})`);
		expect(await p.goTo("join"), "online: Join");
		await p.key("Enter");
		await p.frames(30);
		const status = await p.pv.evaluate(() => window.clip.findText("online.status").text);
		expect(/Connecting|Cannot reach|Disconnected/.test(status), `online: Join tries the address ("${status}")`);
		await p.pv.screenshot({ path: join(SHOTS, "online-panel.png") });
		await p.goTo("back");
		await p.key("Enter");
		expect(await p.goTo("play"), "online: back on the title");
		await p.key("Enter");
		await p.frames(20);
		await p.key("KeyI", 12);
		const two = await p.read();
		expect(two.right < 295, "online: local 2 players, I moves the right paddle");
		expect(p.logs.filter((l) => !/WebSocket|ERR_CONNECTION_REFUSED/.test(l)).length === 0, `online: no page errors ${p.logs.join(" | ")}`);
		await p.pv.close();
	}
} finally {
	await ed.close();
}
writeFileSync(join(SHOTS, "result.txt"), fail.length ? fail.join("\n") : "all passed");
console.log(fail.length ? `${fail.length} failed` : "all passed");
process.exit(fail.length ? 1 : 0);
