import * as B from "babylonjs";
import { altitude, strip } from "../../packages/contracts/land.ts";
import { solid, strike, tumble } from "../../packages/contracts/physics.ts";
import { builder, material } from "./realism";

const kinds = {
	crate: [0.42, 0.42, 0.42],
	barrel: [0.3, 0.46, 0.3],
	cone: [0.21, 0.36, 0.21],
	scooter: [0.3, 0.56, 0.84],
	moped: [0.3, 0.56, 0.84],
	bike: [0.3, 0.56, 0.84],
};
const enamel: Partial<Record<Kind, string>> = {
	scooter: "#b8322a",
	moped: "#d9d4c6",
	bike: "#1f4d6e",
};
type Kind = keyof typeof kinds;
/** Two-wheelers stand nose to the kerb in rows: x, z, step along the street, count. */
const rows = [
	[-5, 26.5, 0, 0.86, 5],
	[5, 13, 0, 0.86, 4],
	[5, -26, 0, 0.86, 5],
	[-5, -14, 0, 0.86, 3],
	[-26, 35, 0.86, 0, 5],
	[24, 35, 0.86, 0, 4],
	[-28, -35, 0.86, 0, 4],
	[22, -35, 0.86, 0, 5],
	[-35, 14, 0, 0.86, 4],
	[35, 22, 0, 0.86, 4],
];
const spots: [Kind, number, number, number?][] = [
	...rows.flatMap(([x, z, dx, dz, count], r) =>
		Array.from({ length: count }, (_, i): [Kind, number, number, number] => [
			(["scooter", "moped", "bike"] as const)[(i * 2 + r) % 3],
			x + dx * i,
			z + dz * i,
			(dx ? (z > 0 ? 0 : Math.PI) : (x / Math.abs(x)) * (Math.PI / 2)) +
				0.35 +
				0.1 * Math.sin(i * 5 + r),
		]),
	),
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
			} else if (enamel[kind]) {
				const paint = material(scene, "smooth", enamel[kind]),
					dark = material(scene, "smooth", "#17181a"),
					pale = material(scene, "smooth", "#aeb4b8");
				const y = (n: number) => n - h;
				for (const at of [-0.6, 0.6]) {
					put.tube(
						[0, y(0.25), at],
						[0.5, 0.1, 0.5],
						dark,
						[0, 0, Math.PI / 2],
						1,
						14,
					);
					put.tube(
						[0, y(0.25), at],
						[0.26, 0.12, 0.26],
						pale,
						[0, 0, Math.PI / 2],
						1,
						10,
					);
				}
				put.box([0, y(0.34), 0.08], [0.3, 0.07, 0.62], paint);
				put.ball([0, y(0.52), -0.46], [0.42, 0.46, 0.88], paint);
				put.box([0, y(0.62), 0.42], [0.36, 0.6, 0.06], paint, [-0.24, 0, 0]);
				put.ball([0, y(0.5), 0.6], [0.2, 0.2, 0.52], paint);
				put.ball([0, y(0.77), -0.42], [0.32, 0.16, 0.84], dark);
				put.tube([0, y(0.72), 0.48], [0.06, 0.62, 0.06], dark, [-0.24, 0, 0]);
				put.ball([0, y(0.98), 0.42], [0.24, 0.2, 0.2], paint);
				put.ball([0, y(0.98), 0.51], [0.14, 0.14, 0.08], pale);
				put.box([0, y(1.04), 0.38], [0.66, 0.035, 0.035], dark);
				for (const s of [-1, 1]) {
					put.box([s * 0.3, y(1.18), 0.4], [0.12, 0.08, 0.02], dark);
					put.tube([s * 0.28, y(1.1), 0.39], [0.015, 0.14, 0.015], dark);
				}
				put.box([0, y(0.5), -0.88], [0.2, 0.12, 0.03], pale);
				put.box(
					[0, y(0.63), -0.87],
					[0.16, 0.06, 0.05],
					material(scene, "smooth", "#a3140f"),
				);
				put.tube([-0.16, y(0.14), 0.02], [0.03, 0.3, 0.03], dark, [0, 0, 0.5]);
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
	const things = spots.map(([kind, x, z, yaw], i) => {
		const half = kinds[kind],
			body = solid([x, altitude(x, z) + half[1], z], half, yaw ?? i * 1.3),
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
					// A walker cannot shove a standing motorbike.
					if (!driving && body.half[2] > 0.6) continue;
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
