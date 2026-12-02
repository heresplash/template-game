import { contextBridge, ipcRenderer } from "electron";

/** what the game page may ask of the desktop app (`window.gameHost` in the game's scripts) */
contextBridge.exposeInMainWorld("gameHost", {
	platform: "electron",
	setFullscreen: (on: boolean) => ipcRenderer.invoke("host:fullscreen", on),
	setSize: (width: number, height: number) => ipcRenderer.invoke("host:size", width, height),
	quit: () => ipcRenderer.invoke("host:quit"),
	/** starts the match server in this app → the addresses other players join */
	serve: () => ipcRenderer.invoke("host:serve"),
	/** the Steam user's name (Steam builds), else null */
	playerName: () => ipcRenderer.invoke("host:playerName"),
});
