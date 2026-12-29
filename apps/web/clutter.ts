import * as B from "babylonjs";
import { altitude, strip } from "../../packages/contracts/land.ts";
import { solid, strike, tumble } from "../../packages/contracts/physics.ts";
import { builder, material } from "./realism";
const kinds = {
	crate: [0.42, 0.42, 0.42],
	barrel: [0.3, 0.46, 0.3],
	cone: [0.21, 0.36, 0.21],
};
type Kind = keyof typeof kinds;
const spots: [Kind, number, number][] = [
	["barrel", 13.8, 139.4],
	["barrel", 13.1, 140.1],
	["barrel", 13.9, 116.8],
	["crate", 12.6, 116.4],
	["crate", 11.6, 117.1],
	["cone", 6.4, 119],
	["cone", 6.4, 137],
	["crate", 8.5, -99],
	["crate", 9.6, -99.6],
	["barrel", 9, -101],
	["crate", 100, 8.6],
	["barrel", 101.2, 9.2],
	["crate", -100, 9],
	["cone", -99, 7.6],
	...Array.from({ length: 11 }, (_, i): [Kind, number, number] => [
		"cone",
		strip.x + (i % 2 ? 3 : -3),
		96 + i * 21,
	]),
	...Array.from({ length: 7 }, (_, i): [Kind, number, number] => [
		i % 3 === 1 ? "barrel" : "crate",
		strip.x - 6 + i * 2,
		366 + (i % 2) * 1.1,
	]),
];
/** Loose objects that cars and people can knock about. */
export function clutter(scene: B.Scene) {
	const sources = Object.fromEntries(
		(Object.keys(kinds) as Kind[]).map((kind) => {
			const [w, h] = kinds[kind],
				put = builder(scene),
				mat = (k: "planks" | "paint", hex: string) => material(scene, k, hex);
			if (kind === "crate") {
				put.box(
					[0, 0, 0],
					[w * 1.9, h * 1.9, w * 1.9],
					mat("planks", "#a88455"),
				);
				for (const a of [-1, 1])
					for (const b of [-1, 1]) {
						const edge = 0.1,
							at = w - edge / 2,
							trim = mat("planks", "#7d5d38");
						put.box([a * at, 0, b * at], [edge, h * 2, edge], trim);
						put.box([a * at, b * at, 0], [edge, edge, w * 2], trim);
						put.box([0, a * at, b * at], [w * 2, edge, edge], trim);
					}
			} else if (kind === "barrel") {
				put.tube(
					[0, 0, 0],
					[w * 2, h * 2, w * 2],
					mat("paint", "#2f5d73"),
					undefined,
					1,
					20,
				);
				for (const y of [-0.98, -0.33, 0.33, 0.98])
					put.tube(
						[0, y * h, 0],
						[w * 2.08, 0.035, w * 2.08],
						mat("paint", "#274a5b"),
						undefined,
						1,
						20,
					);
			} else {
				put.box(
					[0, -h + 0.025, 0],
					[w * 2, 0.05, w * 2],
					mat("paint", "#26282b"),
				);
				put.tube(
					[0, 0, 0],
					[w * 1.5, h * 1.92, w * 1.5],
					mat("paint", "#e0561f"),
					undefined,
					0.16,
					16,
				);
				put.tube(
					[0, 0.02, 0],
					[w * 1.06, h * 0.42, w * 1.06],
					mat("paint", "#efece4"),
					undefined,
					0.7,
					16,
				);
			}
			const [mesh] = put.done();
			mesh.unfreezeWorldMatrix();
			mesh.setEnabled(false);
			mesh.name = kind;
			return [kind, mesh];
		}),
	) as Record<Kind, B.Mesh>;
	const things = spots.map(([kind, x, z], i) => {
		const half = kinds[kind],
			body = solid([x, altitude(x, z) + half[1], z], half, i * 1.3),
			mesh = sources[kind].createInstance(kind);
		mesh.isPickable = false;
		mesh.rotationQuaternion = new B.Quaternion(...body.turn);
		mesh.position.fromArray(body.at);
		return { body, mesh, rest: 0 };
	});
	return {
		/** Moves everything and returns how hard the car was hit, if at all. */
		update(
			dt: number,
			x: number,
			z: number,
			yaw: number,
			driving: boolean,
			vx: number,
			vz: number,
		) {
			let jolt = 0;
			const speed = Math.hypot(vx, vz);
			for (const t of things) {
				const { body, mesh } = t,
					gap = Math.hypot(body.at[0] - x, body.at[2] - z);
				mesh.setEnabled(gap < 130);
				t.rest -= dt;
				if (gap < 4 && speed > 0.4 && t.rest < 0) {
					const size = body.half[0] + (driving ? 1.02 : 0.28);
					for (const f of driving ? [-1.4, 0, 1.6] : [0]) {
						const dx = body.at[0] - x - f * Math.sin(yaw),
							dz = body.at[2] - z - f * Math.cos(yaw),
							d = Math.hypot(dx, dz) || 1;
						if (d > size || dx * vx + dz * vz < 0) continue;
						const out = speed * 0.3;
						strike(body, [
							vx * (driving ? 0.95 : 0.5) + (dx / d) * out,
							Math.min(5.5, speed * 0.2),
							vz * (driving ? 0.95 : 0.5) + (dz / d) * out,
						]);
						t.rest = 0.25;
						if (driving) jolt = Math.max(jolt, speed);
						break;
					}
				}
				if (body.asleep || gap > 130) continue;
				tumble(body, dt, altitude);
				mesh.position.fromArray(body.at);
				mesh.rotationQuaternion?.set(...body.turn);
			}
			return jolt;
		},
	};
}
