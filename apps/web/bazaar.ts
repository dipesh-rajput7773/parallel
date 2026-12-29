import * as B from "babylonjs";
import { products } from "../../packages/contracts/shop.ts";
import { walls } from "../../packages/contracts/world.ts";
import {
	material,
	panel,
	vessel,
	type Kind,
	type nursery,
	type Tools,
} from "./realism";
/** Rose Bazaar: a paved court with three shopfronts, one of them open. */
export function market(
	scene: B.Scene,
	at: number[],
	put: Tools,
	plant: ReturnType<typeof nursery>,
) {
	const mat = (kind: Kind, hex: string) => material(scene, kind, hex);
	const pink = mat("plaster", "#c98670"),
		deep = mat("plaster", "#b2614d"),
		cream = mat("plaster", "#f0e2cc"),
		stone = mat("stone", "#d3b592"),
		timber = mat("wood", "#6b4430"),
		dark = mat("smooth", "#24272b"),
		glass = mat("glass", "#ffffff"),
		bulb = mat("lamp", "#ffd9a0"),
		brass = mat("metal", "#d2a552");
	const root = new B.TransformNode("bazaar", scene);
	root.position.set(at[0], 0.18, at[1]);
	put.box([0, 0.01, -2], [25, 0.04, 13.6], stone);
	put.box([0, 0.02, -2], [3.6, 0.04, 13.6], cream);
	put.box([0, 0.02, 8], [7.8, 0.04, 6], mat("planks", "#9a7048"));
	for (const [x, z, w, d] of walls) put.box([x, 2, z], [w, 4, d], pink);
	put.box([0, 3.6, 5], [2.6, 0.85, 0.42], pink);
	put.box([0, 4.06, 8.1], [24, 0.14, 6.4], cream);
	const arch = (x: number, y: number, w: number, h: number, z: number) => {
		const flat: [number, number, number] = [Math.PI / 2, 0, 0];
		put.box([x, y + h / 2, z], [w + 0.34, h, 0.2], cream);
		put.tube([x, y + h, z], [w + 0.34, 0.2, w + 0.34], cream, flat, 1, 24);
		put.box([x, y + h / 2, z - 0.03], [w, h, 0.2], glass);
		put.tube([x, y + h, z - 0.03], [w, 0.2, w], glass, flat, 1, 24);
	};
	for (const i of [-8, 0, 8]) {
		put.box([i, 5.4, 8], [8, 2.7, 6], i ? deep : pink);
		put.box([i, 6.85, 8], [8.2, 0.22, 6.5], cream);
		put.box([i, 4.12, 4.75], [8.1, 0.2, 0.6], cream);
		for (let a = -3; a <= 3; a++) {
			put.box([i + a * 1.1, 7.2, 5], [0.62, 0.5, 0.26], i ? deep : pink);
			put.tube([i + a * 1.1, 7.45, 5], [0.62, 0.26, 0.62], i ? deep : pink, [
				Math.PI / 2,
				0,
				0,
			]);
		}
		for (const a of [-2.7, 0, 2.7]) {
			arch(i + a, 4.75, 0.9, 0.9, 4.94);
			put.box([i + a, 4.6, 4.7], [1.6, 0.12, 0.7], cream);
			for (let r = -3; r <= 3; r++)
				put.box([i + a + r * 0.23, 4.85, 4.4], [0.04, 0.4, 0.04], brass);
			put.box([i + a, 5.06, 4.4], [1.6, 0.05, 0.06], brass);
		}
		const cloths = i ? ["#a8412f", "#eadcc4"] : ["#1f5e58", "#eadcc4"];
		for (let a = -4; a <= 4; a++) {
			const cloth = mat("fabric", cloths[Math.abs(a) % 2]);
			put.box(
				[i + a * 0.83, 3.3, 4.2],
				[0.83, 0.05, 1.7],
				cloth,
				[-0.32, 0, 0],
			);
			put.box([i + a * 0.83, 2.93, 3.4], [0.83, 0.26, 0.03], cloth);
		}
		for (const a of [-3.62, 3.62]) {
			put.tube([i + a, 1.6, 4.55], [0.32, 2.9, 0.32], cream, undefined, 0.82);
			put.box([i + a, 0.18, 4.55], [0.56, 0.36, 0.56], stone);
			put.tube([i + a, 3.02, 4.55], [0.3, 0.2, 0.3], cream, undefined, 1.6);
			put.box([i + a, 2.35, 4.32], [0.16, 0.26, 0.16], bulb);
		}
		if (!i) continue;
		put.box([i, 1.4, 4.72], [5.6, 2.8, 0.1], timber);
		for (const a of [-1.8, 0, 1.8]) arch(i + a, 0.3, 1.15, 1.5, 4.66);
	}
	const sign = panel(
		scene,
		"ROSE BAZAAR",
		[4.6, 0.5],
		(c, w, h) => {
			c.fillStyle = "#1f4f4a";
			c.fillRect(0, 0, w, h);
			c.fillStyle = "#f4dfb2";
			c.font = "600 74px Georgia";
			c.textAlign = "center";
			c.textBaseline = "middle";
			c.fillText("Rose Bazaar", w / 2, h / 2 + 4);
		},
		0.4,
	);
	sign.parent = root;
	sign.position.set(0, 3.72, 4.74);
	const shapes = [
		[
			[0.001, 0],
			[0.17, 0.01],
			[0.3, 0.3],
			[0.27, 0.52],
			[0.12, 0.7],
			[0.17, 0.82],
			[0.145, 0.815],
			[0.09, 0.7],
		],
		[
			[0.001, 0],
			[0.16, 0.01],
			[0.33, 0.24],
			[0.31, 0.4],
			[0.2, 0.5],
			[0.24, 0.56],
			[0.21, 0.55],
			[0.17, 0.48],
		],
		[
			[0.001, 0],
			[0.13, 0.01],
			[0.16, 0.1],
			[0.27, 0.42],
			[0.2, 0.64],
			[0.13, 0.7],
			[0.11, 0.69],
			[0.16, 0.6],
		],
	];
	for (const [i, p] of products.entries()) {
		const glaze = new B.PBRMaterial(p.name, scene);
		glaze.albedoColor = B.Color3.FromHexString(p.color).toLinearSpace();
		glaze.metallic = 0;
		glaze.roughness = 0.34;
		glaze.clearCoat.isEnabled = true;
		glaze.clearCoat.roughness = 0.08;
		const pot = vessel(scene, shapes[i], glaze);
		pot.parent = root;
		const x = (i - 1) * 2.55,
			z = i === 1 ? 9.8 : 4.52;
		pot.position.set(x, 0.92, z);
		put.box([x, 0.44, z], [1.2, 0.8, 0.52], timber);
		put.box([x, 0.88, z], [1.34, 0.08, 0.6], cream);
		for (const s of [-1, 1]) {
			for (let r = 0; r < 3; r++)
				for (let k = 0; k < 5; k++) {
					if ((k + r) % 3 !== i) continue;
					const copy = pot.createInstance("pot");
					copy.parent = root;
					copy.position.set(s * 3.5, 0.68 + r * 0.72, 6.6 + k * 0.72);
					copy.scaling.setAll(0.6);
				}
		}
	}
	for (const s of [-1, 1]) {
		for (let r = 0; r < 3; r++)
			put.box([s * 3.5, 0.64 + r * 0.72, 8.05], [0.6, 0.06, 3.9], timber);
		for (const z of [6.1, 10])
			put.box([s * 3.5, 1.2, z], [0.6, 2.4, 0.07], timber);
		for (const [x, z] of [
			[12.2, -3.4],
			[12.2, -12.6],
		]) {
			put.tube([s * x, 0.3, z], [0.9, 0.6, 0.9], deep, undefined, 1.25);
			plant("shrub", at[0] + s * x, 0.6, at[1] + z, 1.5);
		}
		// Lights strung from the shopfronts to posts across the court.
		put.tube([s * 6, 2, -8.4], [0.09, 4, 0.09], dark);
		let last = [0, 0, 0];
		for (let k = 0; k <= 12; k++) {
			const t = k / 12,
				spot = [
					s * 6,
					4 + 0.3 * t - Math.sin(t * Math.PI) * 0.8,
					-8.4 + t * 13,
				];
			if (k) {
				const run = Math.hypot(spot[1] - last[1], spot[2] - last[2]);
				put.box(
					spot.map((v, j) => (v + last[j]) / 2),
					[0.015, 0.015, run],
					dark,
					[-Math.atan2(spot[1] - last[1], spot[2] - last[2]), 0, 0],
				);
				if (k < 12)
					put.ball([spot[0], spot[1] - 0.07, spot[2]], [0.1, 0.13, 0.1], bulb);
			}
			last = spot;
		}
	}
	put.tube([0, 3.5, 7.8], [0.02, 1, 0.02], dark);
	put.ball([0, 2.95, 7.8], [0.42, 0.36, 0.42], bulb);
	return root;
}
