/** The player's settings, kept in the browser / app between sessions. */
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
