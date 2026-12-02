import * as steamworks from "steamworks.js";

let client: ReturnType<typeof steamworks.init> | null = null;

/** Steam: the app id in ../steam_appid.txt (480 = Valve's test app until yours exists) */
export async function startSteam(): Promise<void> {
	const { readFile } = await import("node:fs/promises");
	const { join } = await import("node:path");
	const id = Number((await readFile(join(__dirname, "../steam_appid.txt"), "utf8")).trim());
	client = steamworks.init(id);
	steamworks.electronEnableSteamOverlay();
}

export function playerName(): string | null {
	return client ? client.localplayer.getName() : null;
}
