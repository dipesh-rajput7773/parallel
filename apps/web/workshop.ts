import type * as B from "babylonjs";
import { garage } from "../../packages/contracts/land.ts";
import { type builder, type Kind, panel } from "./realism";
/** The garage on the north road. Its open bays face west, toward the highway. */
export function workshop(
	scene: B.Scene,
	put: ReturnType<typeof builder>,
	mat: (kind: Kind, hex: string) => B.Material,
) {
	const [x, z] = garage,
		front = x - 7;
	const wall = mat("plaster", "#c9c2b2"),
		dark = mat("smooth", "#22262a"),
		steel = mat("metal", "#8d9296"),
		orange = mat("paint", "#d9632a"),
		rubber = mat("smooth", "#141415"),
		lamp = mat("lamp", "#fff1d6"),
		floor = mat("concrete", "#8f8b83");
	put.box([x - 4.4, 0.03, z], [23, 0.08, 21], floor);
	put.box([x + 6.9, 2.7, z], [0.25, 5.4, 18], wall);
	for (const s of [-1, 1])
		put.box([x, 2.7, z + s * 8.9], [14, 5.4, 0.25], wall);
	put.box([x, 5.5, z], [15, 0.25, 18.8], mat("metal", "#5d6468"));
	put.box([front, 4.75, z], [0.3, 1.5, 18], dark);
	for (const p of [-8.6, 0, 8.6])
		put.box([front, 2, z + p], [0.5, 4, 0.7], orange);
	for (const p of [-4.3, 4.3]) {
		put.box([front + 0.2, 3.85, z + p], [0.24, 0.42, 7.8], steel);
		for (const q of [-1.5, 1.5])
			put.box([x, 5.2, z + p + q], [6, 0.08, 0.2], lamp);
		// A two-post lift in each bay.
		for (const q of [-1.6, 1.6]) {
			put.box([x + 0.5, 1.6, z + p + q], [0.35, 3.2, 0.3], orange);
			put.box([x + 0.5, 0.35, z + p + q * 0.62], [2.2, 0.12, 0.2], orange);
		}
		put.box([x + 6.2, 1, z + p], [0.9, 2, 5], mat("metal", "#7a2f28"));
		put.box([x + 5.9, 2.05, z + p], [1.3, 0.1, 5.4], mat("planks", "#7d5d3c"));
		for (let i = 0; i < 6; i++)
			put.box(
				[x + 6.6, 3 + (i % 2) * 0.6, z + p - 2 + i * 0.8],
				[0.3, 0.4, 0.5],
				mat("paint", ["#2f5d73", "#d9a53a", "#a83a2c"][i % 3]),
			);
	}
	for (const [a, b, count] of [
		[front - 0.9, z - 8, 4],
		[front - 0.9, z + 8, 3],
		[x - 3, z + 8, 5],
		[x + 2, z - 8, 4],
	])
		for (let k = 0; k < count; k++) {
			put.tube(
				[a, 0.19 + k * 0.23, b],
				[0.72, 0.21, 0.72],
				rubber,
				undefined,
				1,
				18,
			);
			put.tube(
				[a, 0.19 + k * 0.23, b],
				[0.36, 0.22, 0.36],
				steel,
				undefined,
				1,
				14,
			);
		}
	const board = panel(
		scene,
		"garage sign",
		[13, 1.25],
		(c, w, h) => {
			c.fillStyle = "#1a1d20";
			c.fillRect(0, 0, w, h);
			c.fillStyle = "#e8632a";
			c.fillRect(0, h - 10, w, 10);
			c.fillStyle = "#f6ead2";
			c.font = "800 66px system-ui";
			c.textAlign = "center";
			c.textBaseline = "middle";
			c.fillText(
				"BASHIR'S GARAGE  ·  NITRO  TYRES  PAINT",
				w / 2,
				h / 2 - 4,
				w - 40,
			);
		},
		0.5,
	);
	board.position.set(front - 0.17, 4.75, z);
	board.rotation.y = Math.PI / 2;
}
