// Run once by File › New from Template with the options picked: the
// publish type for where the game runs, and the menu pieces the project
// does not use taken out (the game script skips what it cannot find).
const OPTIONS = [
	{ key: "players", type: "select", choices: ["single", "multi"], default: "single" },
	{ key: "online", type: "boolean", default: false },
	{ key: "target", type: "select", choices: ["offline", "hosted", "electron", "steam"], default: "offline" },
];

export default hm05.defineCommand({
	name: "Game options",
	options: OPTIONS,
	async run(api, o) {
		const desktop = o.target === "electron" || o.target === "steam";
		// one HTML file: from disk, and inside the desktop app (no CDN offline)
		await api.run("document.setSettings", { publishType: o.target === "hosted" ? "page" : "offline" });

		/** symbol name → the object layers (by name) to take out of it */
		const drop = {
			Title: [...(o.online ? [] : ["online"]), ...(desktop ? [] : ["quit"])],
			Online: desktop ? [] : ["host"],
			Controls: o.players === "multi" ? [] : ["p2up", "p2down"],
			Settings: desktop ? [] : ["window"],
		};
		let dropped = 0;
		for (const [symbol, names] of Object.entries(drop)) {
			if (!names.length) continue;
			const sym = Object.values(api.doc.library).find((s) => s.name === symbol);
			if (!sym) throw new Error(`No symbol "${symbol}"`);
			const wanted = new Set(names.flatMap((n) => [n, `${n} (free)`]));
			const layers = sym.scenes[0].timeline.rows.filter((r) => wanted.has(r.name));
			await api.run("symbol.edit", sym.id);
			for (const layer of layers) await api.run("layer.delete", layer.id);
			await api.run("symbol.exitEdit");
			dropped += layers.length;
		}
		if (!o.online) {
			// the online panel itself goes with the Online button
			const main = api.doc.scenes[0].timeline.rows.filter((r) => r.name === "online" || r.name === "online (free)");
			for (const layer of main) await api.run("layer.delete", layer.id);
		}
		return `${o.players}, ${o.online ? "online" : "offline"}, ${o.target} (${dropped} pieces taken out)`;
	},
});
