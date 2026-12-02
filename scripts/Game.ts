import { Behaviour, sound, type SymbolInstance } from "pixi-heresplash";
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
				status("Hosting. The other player joins " + addresses.slice(1).join(" or ") + "\nWaiting …");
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
