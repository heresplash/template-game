// Rebuilds the game project in this repository through the hm05 editor: a
// Pong to rewrite, with the UI kit's menus (title, settings, controls,
// pause, online) and the game script reading its options from
// scripts/config.ts (filled in when a project is made). Every option's
// piece is in the repository; .template/setup.js takes out what a project
// does not use.
//   cd ../../demos/_tools && HM05_URL=<editor> node ../../templates/game/.template/build.mjs
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { openEditor } from "../../../demos/_tools/editor.mjs";
import { writeSounds } from "./sounds.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { enablePlugin, tools, COLORS } = await import(pathToFileURL(resolve(REPO, "../../ui/templates/kit.mjs")).href);
const W = 960;
const H = 540;

const CONFIG = `// Filled in by File › New from Template from the options picked. Change
// them here as the game grows (the menus' pieces for an option that was
// off were taken out of the project, so add those back first).

/** "single" = against the computer, "multi" = two players on one machine */
export const PLAYERS = "{{option.players}}" === "single" ? "single" : "multi";
/** online matches: a desktop build hosts one, the web joins one */
export const ONLINE = "{{option.online}}" === "true";
/** where the game runs: "offline" (one HTML file), "hosted" (a web server), "electron", "steam" */
export const TARGET = "{{option.target}}";
`;

const SETTINGS = `/** The player's settings, kept in the browser / app between sessions. */
export interface Settings {
	fullscreen: boolean;
	/** "960 × 540" … the window size (desktop builds) */
	window: string;
	/** 0..1 */
	volume: number;
}

const KEY = "game-settings";
const DEFAULTS: Settings = { fullscreen: false, window: "960 × 540", volume: 0.8 };

export function loadSettings(): Settings {
	try {
		return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
	} catch {
		return { ...DEFAULTS };
	}
}

export function saveSettings(s: Settings): void {
	localStorage.setItem(KEY, JSON.stringify(s));
}

/** what a desktop build adds (electron/src/preload.ts); absent on the web */
export interface GameHost {
	platform: "electron";
	setFullscreen(on: boolean): Promise<void>;
	setSize(width: number, height: number): Promise<void>;
	quit(): Promise<void>;
	serve(): Promise<string[]>;
	playerName(): Promise<string | null>;
}

export const host = (globalThis as { gameHost?: GameHost }).gameHost ?? null;

export function applyFullscreen(on: boolean): void {
	if (host) void host.setFullscreen(on);
	else if (on && !document.fullscreenElement) void document.documentElement.requestFullscreen?.().catch(() => undefined);
	else if (!on && document.fullscreenElement) void document.exitFullscreen();
}

export function applyWindow(size: string): void {
	const [w, h] = size.split("×").map((n) => Number(n.trim()));
	if (host && w && h) void host.setSize(w, h);
}
`;

const NET = `/** An online match: both players join the same server (a desktop build
 * can start one: electron/src/server.ts); the server passes every message
 * on to the other player. */
export type Message = { type: "players"; count: number } | { type: "state"; ball: [number, number]; left: number; score: [number, number] } | { type: "paddle"; y: number } | { type: "start" } | { type: "end" };

export class Match {
	private socket: WebSocket | null = null;
	players = 0;
	constructor(private onMessage: (m: Message) => void, private onStatus: (text: string) => void) {}

	join(address: string): void {
		this.leave();
		this.onStatus("Connecting to " + address + " …");
		let socket: WebSocket;
		try {
			socket = new WebSocket(address);
		} catch {
			this.onStatus("Not an address: " + address);
			return;
		}
		this.socket = socket;
		socket.onopen = () => this.onStatus("Connected — waiting for the other player");
		socket.onclose = () => {
			if (this.socket === socket) this.onStatus("Disconnected");
			this.players = 0;
		};
		socket.onerror = () => this.onStatus("Cannot reach " + address);
		socket.onmessage = (e) => {
			const m = JSON.parse(String(e.data)) as Message;
			if (m.type === "players") this.players = m.count;
			this.onMessage(m);
		};
	}

	send(m: Message): void {
		if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify(m));
	}

	leave(): void {
		const s = this.socket;
		this.socket = null;
		s?.close();
	}

	get open(): boolean {
		return this.socket?.readyState === WebSocket.OPEN;
	}
}
`;

const GAME = `import { Behaviour, sound, type SymbolInstance } from "pixi-heresplash";
import { input } from "./ui/Ui";
import { ONLINE, PLAYERS } from "./config";
import { Match, type Message } from "./net";
import { applyFullscreen, applyWindow, host, loadSettings, saveSettings } from "./settings";

const TOP = 70;
const BOTTOM = 520;
const REACH = 50; // half a paddle
const PADDLE = 0.45; // px per ms
const COMPUTER = 0.3; // the computer's paddle, px per ms
const WIN = 5;
/** who moves a paddle: a keyboard player, or the pad plugged in as that number */
const SEATS = [[0, 100], [1, 101]];

/** Pong to rewrite: the menus are UI kit symbols, the rules are below. */
export default class Game extends Behaviour {
	private paddles: SymbolInstance[] = [];
	private ball!: SymbolInstance;
	private speed = { x: 0, y: 0 };
	private score = [0, 0];
	private playing = false;
	/** online: "host" runs the ball, "guest" sends its paddle and shows what the host sends */
	private role: "local" | "host" | "guest" = "local";
	private match: Match | null = null;
	private settings = loadSettings();

	onCreate() {
		input.setup({
			analog: 1,
			keyboards: [
				{ up: "KeyW", down: "KeyS", left: "KeyA", right: "KeyD" },
				{ up: "KeyI", down: "KeyK", left: "KeyJ", right: "KeyL" },
			],
		});
		const c = this.clip;
		this.paddles = [c.find("left")!, c.find("right")!];
		this.ball = c.find("ball")!;
		for (const panel of ["pause", "settings", "keys", "online"]) {
			const p = c.find(panel);
			if (p) p.visible = false;
		}
		const on = (path: string, event: string, then: (value: any) => void) => c.find(path)?.on(event, (e: { value?: unknown }) => then(e?.value));
		const show = (panel: string) => (c.find(panel)!.visible = true);
		const hide = (panel: string) => (c.find(panel)!.visible = false);

		on("title.play", "press", () => this.start("local"));
		on("title.online", "press", () => show("online"));
		on("title.settings", "press", () => show("settings"));
		on("title.quit", "press", () => void host?.quit());
		on("pause.resume", "press", () => hide("pause"));
		on("pause.settings", "press", () => show("settings"));
		on("pause.quit", "press", () => this.end());
		on("settings.controls", "press", () => show("keys"));
		on("settings.done", "press", () => hide("settings"));
		on("keys.done", "press", () => hide("keys"));

		// settings: shown as saved, applied and saved on every change
		const s = this.settings;
		sound.volume = s.volume;
		applyWindow(s.window);
		if (host && s.fullscreen) applyFullscreen(true);
		on("settings.fullscreen", "change", (v: boolean) => {
			s.fullscreen = !!v;
			applyFullscreen(s.fullscreen);
			saveSettings(s);
		});
		on("settings.window", "change", (v: string) => {
			s.window = v;
			applyWindow(v);
			saveSettings(s);
		});
		on("settings.volume", "change", (v: number) => {
			s.volume = v;
			sound.volume = v;
			sound.play("hit.wav");
			saveSettings(s);
		});

		if (ONLINE) {
			const status = (text: string) => (c.findText("online.status")!.text = text);
			this.match = new Match((m) => this.message(m), status);
			on("online.host", "press", async () => {
				if (!host) return status("Only the desktop app can host a match");
				const addresses = await host.serve();
				status("Hosting. The other player joins " + addresses.slice(1).join(" or ") + "\\nWaiting …");
				this.role = "host";
				this.match!.join(addresses[0]);
			});
			let address = "ws://localhost:7400";
			on("online.address", "change", (v: string) => (address = String(v)));
			on("online.join", "press", () => {
				this.role = "guest";
				this.match!.join(address);
			});
			on("online.back", "press", () => {
				this.match!.leave();
				this.role = "local";
				hide("online");
			});
		}
		// Esc / Start that no menu used: the game's cue to pause
		c.on("escape", () => {
			if (this.playing && this.role === "local") show("pause");
		});
		this.show();
	}

	private message(m: Message) {
		if (m.type === "players" && m.count === 2 && this.role === "host") {
			this.match!.send({ type: "start" });
			this.start("host");
		}
		if (m.type === "start" && this.role === "guest") this.start("guest");
		if (m.type === "end") this.end();
		if (m.type === "paddle" && this.role === "host") this.paddles[1].y = m.y;
		if (m.type === "state" && this.role === "guest") {
			this.ball.position.set(m.ball[0], m.ball[1]);
			this.paddles[0].y = m.left;
			this.score = m.score;
			this.show();
		}
	}

	private start(role: "local" | "host" | "guest") {
		this.role = role;
		// a panel the project does not use was taken out when it was made
		for (const panel of ["title", "online", "pause"]) {
			const p = this.clip.find(panel);
			if (p) p.visible = false;
		}
		this.score = [0, 0];
		this.show();
		this.serve(1);
		this.playing = true;
	}

	private end() {
		if (this.role !== "local") {
			this.match?.send({ type: "end" });
			this.match?.leave();
			this.role = "local";
		}
		this.playing = false;
		this.clip.find("pause")!.visible = false;
		this.clip.find("title")!.visible = true;
	}

	private serve(toward: number) {
		this.ball.position.set(480, (TOP + BOTTOM) / 2);
		this.speed = { x: 0.34 * toward, y: 0.19 * (Math.random() < 0.5 ? -1 : 1) };
	}

	private show() {
		this.clip.findText("scoreL")!.text = String(this.score[0]);
		this.clip.findText("scoreR")!.text = String(this.score[1]);
	}

	/** this frame's move of a seat: -1 up, 1 down */
	private move(seat: number): number {
		let move = 0;
		for (const id of SEATS[seat]) {
			const pad = input.player(id)?.directionButton;
			if (pad?.up.press) move -= 1;
			if (pad?.down.press) move += 1;
		}
		return move;
	}

	private clamp(y: number) {
		return Math.min(BOTTOM - REACH, Math.max(TOP + REACH, y));
	}

	onUpdate(ms: number) {
		// while a menu is on top the players' input is empty and the ball waits
		if (!this.playing || input.menuOpen) return;
		const [left, right] = this.paddles;
		if (this.role === "guest") {
			// the guest plays the right paddle with either seat's keys
			right.y = this.clamp(right.y + (this.move(0) + this.move(1)) * PADDLE * ms);
			this.match!.send({ type: "paddle", y: right.y });
			return;
		}
		left.y = this.clamp(left.y + this.move(0) * PADDLE * ms);
		if (this.role === "local") {
			if (PLAYERS === "multi") right.y = this.clamp(right.y + this.move(1) * PADDLE * ms);
			else right.y = this.clamp(right.y + Math.max(-1, Math.min(1, (this.ball.y - right.y) / 20)) * COMPUTER * ms);
		}
		const ball = this.ball;
		ball.x += this.speed.x * ms;
		ball.y += this.speed.y * ms;
		if ((ball.y < TOP + 10 && this.speed.y < 0) || (ball.y > BOTTOM - 10 && this.speed.y > 0)) this.speed.y *= -1;
		this.paddles.forEach((paddle, i) => {
			const coming = i === 0 ? this.speed.x < 0 : this.speed.x > 0;
			if (!coming || Math.abs(ball.x - paddle.x) > 20 || Math.abs(ball.y - paddle.y) > REACH + 10) return;
			this.speed.x *= -1.06;
			this.speed.y += ((ball.y - paddle.y) / REACH) * 0.12;
			sound.play("hit.wav");
		});
		if (this.role === "host") this.match!.send({ type: "state", ball: [ball.x, ball.y], left: left.y, score: [this.score[0], this.score[1]] });
		const out = ball.x < -20 ? 1 : ball.x > 980 ? 0 : -1;
		if (out < 0) return;
		this.score[out]++;
		sound.play("point.wav");
		this.show();
		if (this.score[out] >= WIN) this.end();
		else this.serve(out === 0 ? 1 : -1);
	}
}
`;

const rect = (x, y, w, h) => [x, y, x + w, y, x + w, y + h, x, y + h];
const ellipse = (cx, cy, rx, ry, n = 32) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((i / n) * 2 * Math.PI), cy + ry * Math.sin((i / n) * 2 * Math.PI)]).flat();

const ed = await openEditor({ width: 1280, height: 720 });
const t = tools(ed);
try {
	await ed.newFile("Game", { width: W, height: H, fps: 60, background: "#0b1122" });
	await ed.run("color.setSecondary", "none");
	const kit = await enablePlugin(ed);
	const put = async (symbol, x, y, name, values, scale = 1) => {
		const at = await t.place(symbol, x, y, name);
		if (scale !== 1) await ed.run("element.setTransforms", { [at.key]: [scale, 0, 0, scale, x, y] });
		await t.ui(at, values);
	};
	const scope = async (name, w, h, title, ui, fill) => {
		const id = await t.symbol(
			name,
			async () => {
				await t.shape(rect(-w / 2, -h / 2, w, h), "#1b2540", { color: "#3a4c80", width: 3 });
				await ed.run("selection.deselect");
				await t.text(-w / 2 + 24, -h / 2 + 18, w - 48, title, { size: 22, align: "center" });
				await fill();
			},
			"menus"
		);
		await t.ui({ symbolId: id }, ui);
		return id;
	};

	// ---------------------------------------------------------------- the court
	await ed.run("layer.rename", (await ed.state()).layers[0].id, "Court");
	await t.shape(rect(0, 60, W, 6), "#3a4c80");
	await t.shape(rect(0, 524, W, 6), "#3a4c80");
	for (let y = 80; y < 520; y += 36) await t.shape(rect(477, y, 6, 20), "#24305a");
	await ed.run("selection.deselect");
	const paddle = await t.symbol("Paddle", () => t.shape(rect(-8, -50, 16, 100), "#ffffff"));
	const ball = await t.symbol("Ball", () => t.shape(ellipse(0, 0, 10, 10), COLORS.ring));
	await t.place(paddle, 40, 295, "left");
	await t.place(paddle, 920, 295, "right");
	await t.place(ball, 480, 295, "ball");
	await t.ownText("scoreL", 330, 80, 100, "0", { size: 54, align: "center" });
	await t.ownText("scoreR", 530, 80, 100, "0", { size: 54, align: "center" });

	// ---------------------------------------------------------------- the menus
	const title = await scope("Title", 360, 420, "P O N G", { role: "screen", layout: "column", loop: true, closeOnCancel: false }, async () => {
		await put(kit.button, 0, -90, "play", { label: "Play" });
		await put(kit.button, 0, -15, "online", { label: "Online" });
		await put(kit.button, 0, 60, "settings", { label: "Settings" });
		await put(kit.button, 0, 135, "quit", { label: "Quit" });
	});
	const settings = await scope("Settings", 480, 450, "SETTINGS", { role: "panel", layout: "column" }, async () => {
		await put(kit.toggle, 0, -120, "fullscreen", { label: "Full screen", value: "off" });
		await put(kit.selector, 0, -50, "window", { label: "Window", options: "960 × 540, 1280 × 720, 1920 × 1080", value: "960 × 540" });
		await put(kit.slider, 0, 20, "volume", { label: "Volume", min: 0, max: 1, step: 0.1, value: "0.8" });
		await put(kit.button, 0, 100, "controls", { label: "Controls" }, 0.85);
		await put(kit.button, 0, 170, "done", { label: "Done" }, 0.85);
	});
	const keys = await scope("Controls", 540, 300, "CONTROLS — Enter, then the new key", { role: "panel", layout: "grid", columns: 2 }, async () => {
		await put(kit.key, -125, -40, "p1up", { label: "P1 up", controller: 0, button: "up" });
		await put(kit.key, 125, -40, "p2up", { label: "P2 up", controller: 1, button: "up" });
		await put(kit.key, -125, 20, "p1down", { label: "P1 down", controller: 0, button: "down" });
		await put(kit.key, 125, 20, "p2down", { label: "P2 down", controller: 1, button: "down" });
		await put(kit.button, 0, 95, "done", { label: "Done" }, 0.78);
	});
	const pause = await scope("Pause", 360, 370, "PAUSED", { role: "panel", layout: "column", loop: true }, async () => {
		await put(kit.button, 0, -40, "resume", { label: "Resume" });
		await put(kit.button, 0, 40, "settings", { label: "Settings" });
		await put(kit.button, 0, 120, "quit", { label: "Quit to title" });
	});
	const online = await scope("Online", 560, 440, "ONLINE MATCH", { role: "panel", layout: "column" }, async () => {
		await put(kit.button, 0, -120, "host", { label: "Host a match" }, 0.9);
		await put(kit.text, 0, -45, "address", { label: "Address", value: "ws://localhost:7400", maxLength: 60 });
		await put(kit.button, 0, 30, "join", { label: "Join" }, 0.9);
		await t.ownText("status", -250, 80, 500, "Host on a desktop build, or type the host's address and Join", { size: 15, bold: false, align: "center", color: COLORS.dim });
		await put(kit.button, 0, 175, "back", { label: "Back" }, 0.78);
	});
	await t.place(title, 480, 290, "title");
	await t.place(online, 480, 290, "online");
	await t.place(pause, 480, 290, "pause");
	await t.place(settings, 480, 290, "settings");
	await t.place(keys, 480, 290, "keys");
	await ed.run("selection.deselect");

	// ---------------------------------------------------------------- scripts
	const script = async (name, code) => {
		await ed.run("script.new", { name });
		const id = Object.values((await ed.doc()).assets).find((a) => a.type === "script" && (a.name ?? "").startsWith(name) && !a.plugin).id;
		await ed.run("script.setText", id, code);
		return id;
	};
	await script("config", CONFIG);
	await script("settings", SETTINGS);
	await script("net", NET);
	const game = await script("Game", GAME);
	await ed.run("script.showCanvas");
	const sceneId = (await ed.doc()).scenes[0].id;
	await ed.run("script.bind", { kind: "scene", sceneId }, [...((await ed.doc()).scenes[0].scripts ?? []), { script: game }]);
	await ed.run("timeline.goto", 0);

	// ---------------------------------------------------------------- save (the repository's own files stay)
	const files = await ed.eval(() => window.hm05.projectFiles());
	const own = new Set([".git", ".github", ".template", ".gitignore", "README.md", "AGENTS.md", "assets", "electron", "package.json", "electron-builder.json", "eslint.config.mjs"]);
	for (const n of readdirSync(REPO)) if (!own.has(n)) rmSync(join(REPO, n), { recursive: true, force: true });
	for (const [p, b64] of Object.entries(files)) {
		mkdirSync(dirname(join(REPO, p)), { recursive: true });
		writeFileSync(join(REPO, p), Buffer.from(b64, "base64"));
	}
	mkdirSync(join(REPO, "assets"), { recursive: true });
	writeSounds(join(REPO, "assets"));
	await ed.shot(join(REPO, ".github/preview.png"), { frame: 0 });
	console.log(`saved ${Object.keys(files).length} files; errors: ${ed.errors.filter((e) => !/502/.test(e)).join("\n") || "none"}`);
} finally {
	await ed.close();
}
