import * as B from "babylonjs";
import {
	altitude,
	boulders,
	corner,
	drift,
	fort,
	GRID,
	houses,
	offRoad,
	ramparts,
	reach,
	towers,
	wildTrees,
} from "../../packages/contracts/land.ts";
import { builder, cutout, material, type Kind, type nursery } from "./realism";
const HALF = 122;
/** Hills, highways, villages and a fort beyond the last street. */
export function countryside(
	scene: B.Scene,
	plant: ReturnType<typeof nursery>,
	low: boolean,
) {
	const mat = (kind: Kind, hex: string) => material(scene, kind, hex);
	function ground(
		kind: Kind,
		alpha: (x: number, z: number, steep: number) => number,
		tint: (x: number, z: number) => number[],
		lift = 0,
		half = HALF,
	) {
		const p: number[] = [],
			uv: number[] = [],
			c: number[] = [],
			n: number[] = [],
			ix: number[] = [],
			index = new Map<number, number>();
		const vertex = (i: number, j: number) => {
			const key = (i + 512) * 2048 + j;
			const found = index.get(key);
			if (found !== undefined) return found;
			const x = i * GRID,
				z = j * GRID,
				dx = (corner(i - 1, j) - corner(i + 1, j)) / (2 * GRID),
				dz = (corner(i, j - 1) - corner(i, j + 1)) / (2 * GRID),
				l = Math.hypot(dx, 1, dz);
			const sunk = reach(x, z) < 94 ? -0.4 : 0;
			p.push(x, corner(i, j) + sunk + lift, z);
			n.push(dx / l, 1 / l, dz / l);
			// Leaning the mapping with height keeps cliffs from smearing.
			const high = corner(i, j) * 0.55,
				wide = kind === "rock" ? 2.7 : 1;
			uv.push((x + high) / wide, (z + high) / wide);
			c.push(...tint(x, z), alpha(x, z, Math.hypot(dx, dz)));
			index.set(key, p.length / 3 - 1);
			return p.length / 3 - 1;
		};
		for (let i = -half; i < half; i++)
			for (let j = -half; j < half; j++) {
				if (Math.max(Math.abs(i + 0.5), Math.abs(j + 0.5)) < 14) continue;
				const x = (i + 0.5) * GRID,
					z = (j + 0.5) * GRID;
				if (lift) {
					const e = GRID;
					const steep = Math.hypot(
						(altitude(x + e, z) - altitude(x - e, z)) / (2 * e),
						(altitude(x, z + e) - altitude(x, z - e)) / (2 * e),
					);
					if (
						[-1, 0, 1].every((s) =>
							[-1, 0, 1].every(
								(t) => alpha(x + s * e, z + t * e, steep) < 0.02,
							),
						)
					)
						continue;
				}
				const a = vertex(i, j),
					b = vertex(i + 1, j),
					d = vertex(i + 1, j + 1),
					e = vertex(i, j + 1);
				ix.push(a, d, b, a, e, d);
			}
		const mesh = new B.Mesh(`no-shadow ground ${kind}`, scene),
			data = new B.VertexData();
		data.positions = p;
		data.normals = n;
		data.uvs = uv;
		data.colors = c;
		data.indices = ix.reverse();
		data.applyToMesh(mesh);
		mesh.receiveShadows = true;
		mesh.isPickable = false;
		mesh.freezeWorldMatrix();
		const base = material(scene, kind, "#ffffff");
		if (lift) {
			const blend = base.clone(`${kind} blend`);
			blend.transparencyMode = B.PBRMaterial.PBRMATERIAL_ALPHABLEND;
			mesh.hasVertexAlpha = true;
			mesh.alphaIndex = 1;
			mesh.material = blend;
		} else mesh.material = base;
	}
	const linear = (hex: string) =>
		B.Color3.FromHexString(hex).toLinearSpace().asArray();
	const lush = linear("#6b6a34"),
		dry = linear("#94804f"),
		stone = linear("#8f8068"),
		sand = linear("#a88b66");
	const smooth = (a: number, b: number, v: number) => {
		const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
		return t * t * (3 - 2 * t);
	};
	ground(
		"field",
		() => 1,
		(x, z) => {
			const t = smooth(0.3, 0.75, drift(x / 85 + 3, z / 85));
			const shade = 0.72 + 0.56 * drift(x / 33 + 40, z / 33);
			return lush.map((v, i) => (v + (dry[i] - v) * t) * shade);
		},
	);
	ground(
		"rock",
		(_x, _z, steep) => smooth(0.42, 0.78, steep),
		(x, z) => {
			const shade = 0.6 + 0.75 * drift(x / 47, z / 47 + 20);
			return stone.map((v) => v * shade);
		},
		0.05,
	);
	// Worn earth along the highways and in the villages.
	ground(
		"dirt",
		(x, z) =>
			reach(x, z) > 460
				? 0
				: Math.max(
						1 - smooth(6, 15, offRoad(x, z)),
						1 - smooth(92, 112, reach(x, z)),
						smooth(0.62, 0.8, drift(x / 26, z / 26)) * 0.8,
					),
		() => sand,
		0.03,
		78,
	);
	function highway(east: boolean, s: number) {
		const across = [-5, 5],
			p: number[] = [],
			n: number[] = [],
			uv: number[] = [],
			c: number[] = [],
			ix: number[] = [];
		const tar = linear("#5c5b57");
		for (let k = 15; k <= 110; k++) {
			const along = k * GRID * s;
			for (const o of across) {
				const x = east ? along : o,
					z = east ? o : along;
				p.push(x, altitude(x, z) + 0.07, z);
				n.push(0, 1, 0);
				uv.push(x, z);
				c.push(...tar, 1);
			}
			if (k > 15) {
				const v = p.length / 3 - 4;
				ix.push(
					...(east === s > 0
						? [v, v + 2, v + 1, v + 1, v + 2, v + 3]
						: [v, v + 1, v + 2, v + 1, v + 3, v + 2]),
				);
			}
		}
		const mesh = new B.Mesh("no-shadow highway", scene),
			data = new B.VertexData();
		data.positions = p;
		data.normals = n;
		data.uvs = uv;
		data.colors = c;
		data.indices = ix;
		data.applyToMesh(mesh);
		const base = material(scene, "asphalt", "#ffffff");
		const lane = base.clone("highway asphalt");
		lane.zOffset = -1;
		lane.backFaceCulling = false;
		mesh.material = lane;
		mesh.receiveShadows = true;
		mesh.freezeWorldMatrix();
	}
	const rural = builder(scene, undefined, { cell: 170 }),
		white = mat("paint", "#d6d2c6"),
		dark = mat("smooth", "#2a2c2e"),
		timber = mat("planks", "#6d5138"),
		glass = mat("glass", "#ffffff"),
		steel = mat("metal", "#8d9296");
	for (const east of [true, false])
		for (const s of [-1, 1]) {
			highway(east, s);
			for (let k = 98; k < 640; k += 9) {
				const at = (o: number, y: number) => {
					const a = k * s,
						[x, z] = east ? [a, o] : [o, a];
					return [x, altitude(x, z) + y, z];
				};
				const tilt = Math.atan(
					(east
						? altitude((k + 2) * s, 0) - altitude((k - 2) * s, 0)
						: altitude(0, k * s + 2) - altitude(0, k * s - 2)) / 4,
				);
				const size = (w: number, h: number, d: number) =>
					east ? [d, h, w] : [w, h, d];
				const turn: [number, number, number] = east
					? [0, 0, tilt * s]
					: [-tilt, 0, 0];
				rural.box(at(0, 0.08), size(0.13, 0.03, 4), white, turn);
				if (k < 460)
					for (const e of [-1, 1]) {
						rural.box(at(e * 5.9, 0.4), size(0.12, 0.8, 0.12), white);
						rural.box(at(e * 5.9, 0.66), size(0.13, 0.16, 0.13), dark);
					}
				if (k < 460 && (k - 98) % 36 === 0) {
					rural.tube(
						at(9.5, 3.6),
						[0.22, 7.4, 0.22],
						timber,
						undefined,
						0.7,
						8,
					);
					rural.box(at(9.5, 6.9), size(2, 0.12, 0.12), timber);
				}
			}
		}
	// Overhead wires follow the poles.
	const wires: B.Vector3[][] = [];
	for (const east of [true, false])
		for (const s of [-1, 1])
			for (const e of [-0.9, 0.9]) {
				const line: B.Vector3[] = [];
				for (let k = 98; k <= 458; k += 6) {
					const base = 98 + Math.floor((k - 98) / 36) * 36,
						t = (k - base) / 36,
						h = (v: number) =>
							east ? altitude(v * s, 9.5) : altitude(9.5, v * s);
					const y =
						h(base) * (1 - t) +
						h(Math.min(458, base + 36)) * t +
						6.95 -
						1.1 * 4 * t * (1 - t);
					line.push(
						east
							? new B.Vector3(k * s, y, 9.5 + e)
							: new B.Vector3(9.5 + e, y, k * s),
					);
				}
				wires.push(line);
			}
	const cable = B.MeshBuilder.CreateLineSystem(
		"no-shadow wires",
		{ lines: wires },
		scene,
	);
	cable.color = new B.Color3(0.07, 0.07, 0.07);
	cable.isPickable = false;

	houses.forEach(([x, z, w, d, storeys], k) => {
		const y =
			Math.min(
				...[-1, 1].flatMap((s) =>
					[-1, 1].map((t) => altitude(x + (s * w) / 2, z + (t * d) / 2)),
				),
			) - 0.1;
		const top = Math.max(altitude(x, z), y + 0.3) + 0.15 + storeys * 3.1;
		const wall = mat(
			k % 4 === 2 ? "brick" : "plaster",
			["#d9c7a6", "#c9d3cf", "#a5644c", "#dfb48a", "#b9c7a4", "#e4dcc9"][k % 6],
		);
		rural.box([x, (y + top) / 2, z], [w, top - y, d], wall);
		rural.box(
			[x, top + 0.05, z],
			[w + 0.7, 0.16, d + 0.7],
			mat("concrete", "#a39c8f"),
		);
		for (const s of [-1, 1]) {
			rural.box([x + (s * w) / 2, top + 0.45, z], [0.16, 0.75, d], wall);
			rural.box([x, top + 0.45, z + (s * d) / 2], [w, 0.75, 0.16], wall);
			for (let f = 0; f < storeys; f++) {
				const v = top - storeys * 3.1 + f * 3.1 + 1.65;
				for (const o of [-0.28, 0.28]) {
					rural.box(
						[x + o * w, v, z + s * (d / 2 + 0.02)],
						[1.1, 1.2, 0.08],
						glass,
					);
					rural.box(
						[x + o * w, v + 0.75, z + s * (d / 2 + 0.25)],
						[1.6, 0.08, 0.6],
						mat("concrete", "#a39c8f"),
					);
					rural.box(
						[x + s * (w / 2 + 0.02), v, z + o * d],
						[0.08, 1.2, 1.1],
						glass,
					);
				}
			}
		}
		const nearX = Math.abs(x) < Math.abs(z);
		const base = top - storeys * 3.1;
		if (nearX)
			rural.box(
				[x - Math.sign(x) * (w / 2 + 0.03), base + 1.05, z],
				[0.1, 2.1, 1],
				timber,
			);
		else
			rural.box(
				[x, base + 1.05, z - Math.sign(z) * (d / 2 + 0.03)],
				[1, 2.1, 0.1],
				timber,
			);
		rural.tube(
			[x + w * 0.25, top + 1, z + d * 0.2],
			[1.2, 1.3, 1.2],
			dark,
			undefined,
			0.86,
		);
	});
	towers.forEach(([x, z, h], k) => {
		const skin = mat("concrete", ["#c9c2b4", "#aeb4b6", "#bfae97"][k % 3]);
		rural.box([x, h / 2, z], [10, h, 10], glass);
		for (let y = 0.3; y < h; y += 3.35)
			rural.box([x, y, z], [10.4, 0.7, 10.4], skin);
		for (let q = -4; q <= 4; q += 4) {
			rural.box([x + q, h / 2, z], [0.7, h, 10.5], skin);
			rural.box([x, h / 2, z + q], [10.5, h, 0.7], skin);
		}
		rural.box([x, h + 0.6, z], [10.6, 1.2, 10.6], skin);
		rural.box([x + 2, h + 2, z], [3, 2, 3], skin);
		rural.tube([x - 2, h + 4.5, z], [0.1, 7, 0.1], steel);
	});
	const sandstone = mat("stone", "#b39a7c"),
		floor = altitude(fort[0], fort[1]);
	ramparts.forEach(([x, z, w, d], k) => {
		const h = k === 5 ? 9 : 7.5;
		rural.box([x, floor + h / 2 - 1.5, z], [w, h + 3, d], sandstone);
		const long = Math.max(w, d);
		if (k === 5) {
			for (let q = -6; q <= 6; q += 3) {
				rural.box([x + q, floor + 5, z - d / 2 - 0.05], [1.5, 2.6, 0.2], glass);
				rural.tube(
					[x + q, floor + 6.3, z - d / 2 - 0.05],
					[1.5, 0.2, 1.5],
					glass,
					[Math.PI / 2, 0, 0],
				);
			}
			for (const q of [-5, 5]) {
				rural.box([x + q, floor + 10.2, z], [3, 1.6, 3], sandstone);
				rural.ball(
					[x + q, floor + 11.2, z],
					[3, 3, 3],
					mat("plaster", "#d8b27e"),
				);
			}
			return;
		}
		for (let q = -long / 2 + 0.8; q < long / 2; q += 1.9)
			rural.box(
				w > d ? [x + q, floor + h + 0.4, z] : [x, floor + h + 0.4, z + q],
				w > d ? [1.1, 0.9, 1] : [1, 0.9, 1.1],
				sandstone,
			);
	});
	for (const s of [-1, 1])
		for (const t of [-1, 1]) {
			const x = fort[0] + s * 24,
				z = fort[1] + t * 24;
			rural.tube(
				[x, floor + 3, z],
				[7.4, 13, 7.4],
				sandstone,
				undefined,
				0.86,
				20,
			);
			rural.tube(
				[x, floor + 9.8, z],
				[7.2, 0.8, 7.2],
				sandstone,
				undefined,
				1,
				20,
			);
			rural.ball([x, floor + 10.4, z], [5, 4.4, 5], mat("plaster", "#d8b27e"));
		}
	const gate = [fort[0], floor + 7.4, fort[1] - 24];
	rural.box(gate, [10.4, 3, 2.6], sandstone);
	rural.done();

	const list = low ? wildTrees.filter((_, i) => i % 3 === 0) : wildTrees;
	plant.grove(
		"tree",
		list.map(([x, z, s]) => [x, altitude(x, z) - 0.1, z, s * 1.45]),
	);
	plant.grove(
		"shrub",
		list.map(([x, z, s], i) => {
			const a = x + 5 * Math.sin(i * 3),
				b = z + 5 * Math.cos(i * 5);
			return [a, altitude(a, b) - 0.35, b, s * 2.1];
		}),
	);
	const rock = B.MeshBuilder.CreateIcoSphere(
			"boulder",
			{ radius: 1, subdivisions: 4, flat: false, updatable: true },
			scene,
		),
		points = rock.getVerticesData("position") ?? [],
		normals: number[] = [];
	for (let i = 0; i < points.length; i += 3) {
		const [a, b, c] = [points[i], points[i + 1], points[i + 2]];
		const k =
			0.78 +
			0.5 * drift(a * 1.7 + b * 1.3 + 7, c * 1.7 - b + 4) +
			0.12 * drift(a * 5 + b * 3, c * 5 + b * 4);
		points[i] = a * k * 1.2;
		points[i + 1] = b * k * 0.75;
		points[i + 2] = c * k;
	}
	B.VertexData.ComputeNormals(points, rock.getIndices(), normals);
	rock.setVerticesData("position", points);
	rock.setVerticesData("normal", normals);
	rock.setVerticesData(
		"uv",
		Array.from({ length: points.length / 3 }, (_, i) => [
			points[i * 3] * 2 + points[i * 3 + 1],
			points[i * 3 + 2] * 2,
		]).flat(),
	);
	rock.material = mat("rock", "#a39782");
	rock.receiveShadows = true;
	for (const [i, [x, z, s]] of boulders.entries())
		rock.thinInstanceAdd(
			B.Matrix.Compose(
				new B.Vector3(s, s, s),
				B.Quaternion.FromEulerAngles(0, i * 2.1, 0),
				new B.Vector3(x, altitude(x, z) + 0.15 * s, z),
			),
			i === boulders.length - 1,
		);
	rock.thinInstanceRefreshBoundingInfo();

	if (low) return () => {};
	// A patch of grass that is replanted around the viewer as they move.
	const blades = cutout(scene, "tuft"),
		tuft = new B.Mesh("no-shadow grass", scene),
		sheet = new B.VertexData();
	const gp: number[] = [],
		gu: number[] = [],
		gn: number[] = [],
		gi: number[] = [];
	for (let k = 0; k < 3; k++) {
		const a = (k * Math.PI) / 3,
			dx = Math.cos(a) * 0.42,
			dz = Math.sin(a) * 0.42,
			v = k * 4;
		gp.push(-dx, -0.04, -dz, dx, -0.04, dz, dx, 0.42, dz, -dx, 0.42, -dz);
		gu.push(0, 0, 1, 0, 1, 1, 0, 1);
		for (let q = 0; q < 4; q++) gn.push(0, 1, 0);
		gi.push(v, v + 1, v + 2, v, v + 2, v + 3);
	}
	sheet.positions = gp;
	sheet.uvs = gu;
	sheet.normals = gn;
	sheet.indices = gi;
	sheet.applyToMesh(tuft);
	blades.albedoColor = new B.Color3(2.3, 2, 1.35);
	tuft.material = blades;
	tuft.isPickable = false;
	tuft.alwaysSelectAsActiveMesh = true;
	const SPAN = 36,
		GAP = 0.82,
		buffer = new Float32Array(16 * 6000),
		m = new B.Matrix(),
		size = new B.Vector3(),
		spin = new B.Quaternion(),
		where = new B.Vector3();
	tuft.thinInstanceSetBuffer("matrix", buffer, 16, false);
	let cx = Number.NaN,
		cz = 0;
	return (x: number, z: number) => {
		const shown = reach(x, z) > 60;
		tuft.setEnabled(shown);
		if (!shown || Math.hypot(x - cx, z - cz) < 5) return;
		cx = x;
		cz = z;
		let n = 0;
		for (let i = Math.ceil((x - SPAN) / GAP); i * GAP < x + SPAN; i++)
			for (let j = Math.ceil((z - SPAN) / GAP); j * GAP < z + SPAN; j++) {
				const r1 = drift(i + 0.37, j + 0.61),
					r2 = drift(j + 0.29, i + 0.83);
				const a = i * GAP + (r1 - 0.5) * 1.6,
					b = j * GAP + (r2 - 0.5) * 1.6,
					far = Math.hypot(a - x, b - z);
				if (far > SPAN || reach(a, b) < 98 || offRoad(a, b) < 7.6) continue;
				if (drift(a / 26, b / 26) > 0.66 - r1 * 0.1 || n >= 6000) continue;
				const s =
					(0.55 + 0.8 * r1) *
					Math.min(1, (offRoad(a, b) - 6) / 5) *
					Math.min(1, (SPAN - far) / 12);
				size.set(s, s * (0.7 + r2 * 0.6), s);
				B.Quaternion.FromEulerAnglesToRef(0, i * 2.4 + j, 0, spin);
				where.set(a, altitude(a, b), b);
				B.Matrix.ComposeToRef(size, spin, where, m);
				m.copyToArray(buffer, n++ * 16);
			}
		tuft.thinInstanceCount = n;
		tuft.thinInstanceBufferUpdated("matrix");
	};
}
