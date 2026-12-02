import { networkInterfaces } from "node:os";
import { WebSocketServer, type WebSocket } from "ws";

let server: WebSocketServer | null = null;

/**
 * The match server: two players, every message one sends goes to the
 * other (the host's game runs the ball and sends it; the guest sends its
 * paddle). Returns the addresses a guest can type.
 */
export function serve(port: number): string[] {
	if (!server) {
		server = new WebSocketServer({ port });
		const players: WebSocket[] = [];
		server.on("connection", (socket) => {
			if (players.length >= 2) return socket.close(4000, "The match is full");
			players.push(socket);
			const others = () => players.filter((p) => p !== socket);
			for (const p of players) p.send(JSON.stringify({ type: "players", count: players.length }));
			socket.on("message", (data) => {
				for (const p of others()) p.send(data.toString());
			});
			socket.on("close", () => {
				players.splice(players.indexOf(socket), 1);
				for (const p of players) p.send(JSON.stringify({ type: "players", count: players.length }));
			});
		});
	}
	const addresses = Object.values(networkInterfaces())
		.flat()
		.filter((a) => a && a.family === "IPv4" && !a.internal)
		.map((a) => `ws://${a!.address}:${port}`);
	return [`ws://localhost:${port}`, ...addresses];
}
