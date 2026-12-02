/** An online match: both players join the same server (a desktop build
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
