// The game's two sounds, made as 16-bit mono WAV (no recording needed):
// a short blip when the ball hits a paddle, a falling tone for a point.
import { writeFileSync } from "node:fs";

const RATE = 22050;
function wav(seconds, sample) {
	const n = Math.round(RATE * seconds);
	const out = Buffer.alloc(44 + n * 2);
	out.write("RIFF", 0);
	out.writeUInt32LE(36 + n * 2, 4);
	out.write("WAVEfmt ", 8);
	out.writeUInt32LE(16, 16);
	out.writeUInt16LE(1, 20);
	out.writeUInt16LE(1, 22);
	out.writeUInt32LE(RATE, 24);
	out.writeUInt32LE(RATE * 2, 28);
	out.writeUInt16LE(2, 32);
	out.writeUInt16LE(16, 34);
	out.write("data", 36);
	out.writeUInt32LE(n * 2, 40);
	for (let i = 0; i < n; i++) out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, sample(i / RATE, i / n))) * 0.6 * 32767), 44 + i * 2);
	return out;
}
const square = (f, t) => (Math.sin(2 * Math.PI * f * t) >= 0 ? 1 : -1);

export function writeSounds(dir) {
	writeFileSync(`${dir}/hit.wav`, wav(0.07, (t, p) => square(880, t) * (1 - p)));
	writeFileSync(`${dir}/point.wav`, wav(0.35, (t, p) => square(660 - 360 * p, t) * (1 - p) * 0.8));
}
