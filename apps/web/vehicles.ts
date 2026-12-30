import * as B from "babylonjs";
import "babylonjs-loaders";
import type { Mods, Shape } from "../../packages/contracts/tuning.ts";
import { builder, grounding, material } from "./realism";

type Profile = number[][];
/** Stations run tail to nose as [z, half width, bottom, top]. */
type Plan = {
	body: Profile;
	cabin: Profile;
	roof: Profile;
	/** Pillars as [half width, low y, low z, high y, high z, thickness]. */
	pillars: number[][];
	wheel: [track: number, front: number, rear: number, radius: number];
	/** Tail z, nose z, half width there, lamp height. */
	ends: [number, number, number, number];
};
function saloon(roof: number): Plan {
	return {
		body: [
			[-2.32, 0.01, 0.57, 0.58],
			[-2.31, 0.84, 0.31, 0.88],
			[-2.13, 0.99, 0.22, 0.97],
			[-1.46, 1.01, 0.2, 1.01],
			[-0.74, 0.96, 0.19, 0.94],
			[0.5, 0.95, 0.19, 0.94],
			[1.44, 1.01, 0.2, 0.93],
			[2.08, 0.97, 0.24, 0.8],
			[2.31, 0.8, 0.25, 0.67],
			[2.32, 0.01, 0.45, 0.46],
		],
		cabin: [
			[-1.84, 0.75, 0.83, 0.94],
			[-0.87, 0.86, 0.86, roof - 0.05],
			[-0.57, 0.84, 0.87, roof],
			[0.42, 0.81, 0.86, roof],
			[1.36, 0.81, 0.81, 0.91],
		],
		roof: [
			[-0.94, 0.64, roof - 0.08, roof - 0.04],
			[-0.61, 0.72, roof - 0.03, roof + 0.025],
			[0.36, 0.69, roof - 0.03, roof + 0.02],
			[0.53, 0.63, roof - 0.05, roof],
		],
		pillars: [
			[0.735, 0.9, 1.3, roof - 0.01, 0.42, 0.055],
			[0.725, 0.92, -1.72, roof - 0.06, -0.9, 0.09],
		],
		wheel: [0.939, 1.437, -1.437, 0.389],
		ends: [-2.32, 2.31, 0.78, 0.63],
	};
}
const plans: Record<"hatch" | "saloon" | "suv" | "pickup", Plan> = {
	saloon: saloon(1.44),
	hatch: {
		body: [
			[-1.92, 0.01, 0.6, 0.61],
			[-1.91, 0.78, 0.3, 0.98],
			[-1.74, 0.87, 0.22, 1.02],
			[-1.2, 0.9, 0.2, 1.0],
			[0.3, 0.86, 0.2, 0.97],
			[1.15, 0.89, 0.21, 0.96],
			[1.72, 0.85, 0.24, 0.84],
			[1.92, 0.7, 0.27, 0.68],
			[1.93, 0.01, 0.48, 0.49],
		],
		cabin: [
			[-1.86, 0.7, 0.9, 1.02],
			[-1.6, 0.77, 0.9, 1.46],
			[-1.15, 0.78, 0.9, 1.54],
			[0.22, 0.76, 0.88, 1.53],
			[1.18, 0.74, 0.84, 0.95],
		],
		roof: [
			[-1.7, 0.6, 1.45, 1.5],
			[-1.2, 0.68, 1.51, 1.57],
			[0.16, 0.66, 1.5, 1.55],
			[0.32, 0.6, 1.48, 1.52],
		],
		pillars: [
			[0.69, 0.92, 1.12, 1.52, 0.22, 0.055],
			[0.7, 0.95, -1.84, 1.5, -1.58, 0.15],
		],
		wheel: [0.82, 1.24, -1.24, 0.335],
		ends: [-1.92, 1.92, 0.7, 0.76],
	},
	suv: {
		body: [
			[-2.24, 0.01, 0.75, 0.76],
			[-2.23, 0.9, 0.42, 1.14],
			[-2.08, 0.98, 0.36, 1.17],
			[-1.4, 1.01, 0.34, 1.16],
			[0.6, 0.98, 0.34, 1.13],
			[1.3, 1.01, 0.34, 1.12],
			[2.04, 0.98, 0.37, 1.07],
			[2.24, 0.9, 0.4, 0.94],
			[2.25, 0.01, 0.65, 0.66],
		],
		cabin: [
			[-2.16, 0.82, 1.05, 1.2],
			[-2.02, 0.87, 1.05, 1.76],
			[-1.7, 0.88, 1.05, 1.83],
			[0.38, 0.86, 1.04, 1.82],
			[1.12, 0.84, 1.0, 1.12],
		],
		roof: [
			[-2.1, 0.76, 1.75, 1.8],
			[-1.75, 0.82, 1.8, 1.87],
			[0.32, 0.8, 1.8, 1.86],
			[0.5, 0.74, 1.77, 1.81],
		],
		pillars: [
			[0.82, 1.08, 1.06, 1.82, 0.4, 0.07],
			[0.84, 1.1, -2.12, 1.8, -2.0, 0.16],
			[0.87, 1.1, -1.05, 1.8, -1.05, 0.11],
		],
		wheel: [0.93, 1.38, -1.36, 0.43],
		ends: [-2.24, 2.24, 0.82, 0.86],
	},
	pickup: {
		body: [
			[-2.52, 0.01, 0.7, 0.71],
			[-2.51, 0.92, 0.45, 0.88],
			[-1.5, 0.97, 0.38, 0.9],
			[-0.62, 0.97, 0.36, 0.92],
			[0.7, 0.96, 0.34, 1.07],
			[1.45, 1.0, 0.34, 1.08],
			[2.1, 0.97, 0.37, 1.02],
			[2.32, 0.88, 0.4, 0.88],
			[2.33, 0.01, 0.6, 0.61],
		],
		cabin: [
			[-0.72, 0.84, 0.88, 1.6],
			[-0.52, 0.87, 0.9, 1.72],
			[0.5, 0.85, 0.96, 1.71],
			[1.22, 0.83, 0.96, 1.07],
		],
		roof: [
			[-0.74, 0.76, 1.64, 1.7],
			[-0.52, 0.81, 1.69, 1.76],
			[0.44, 0.79, 1.69, 1.75],
			[0.62, 0.72, 1.66, 1.7],
		],
		pillars: [
			[0.81, 1.02, 1.16, 1.71, 0.5, 0.07],
			[0.83, 0.94, -0.7, 1.68, -0.68, 0.2],
		],
		wheel: [0.92, 1.45, -1.5, 0.41],
		ends: [-2.52, 2.32, 0.82, 0.76],
	},
};
const lacquers = new WeakMap<B.Scene, B.PBRMaterial>();
function windscreen(scene: B.Scene) {
	let glass = lacquers.get(scene);
	if (!glass) {
		glass = new B.PBRMaterial("windscreen", scene);
		glass.albedoColor = new B.Color3(0.012, 0.018, 0.022);
		glass.metallic = 0.1;
		glass.roughness = 0.04;
		lacquers.set(scene, glass);
	}
	return glass;
}
const linear = (hex: string) => B.Color3.FromHexString(hex).toLinearSpace();
/** Any drivable or passing vehicle. Every shape answers to the same controls. */
export function vehicle(scene: B.Scene, shape: Shape, color: string) {
	const root = new B.TransformNode("tourer", scene),
		body = new B.TransformNode("chassis", scene);
	body.parent = root;
	const enamel = new B.PBRMaterial("lacquer", scene);
	enamel.metallic = 0.25;
	enamel.roughness = 0.42;
	enamel.clearCoat.isEnabled = true;
	enamel.clearCoat.roughness = 0.06;
	const tail = new B.PBRMaterial("tail lamp", scene);
	tail.albedoColor = new B.Color3(0.35, 0.01, 0.01);
	tail.metallic = 0;
	tail.roughness = 0.2;
	const alloy = new B.PBRMaterial("alloy", scene);
	alloy.metallic = 0.85;
	alloy.roughness = 0.3;
	const black = material(scene, "smooth", "#15171b"),
		rubber = material(scene, "smooth", "#101011"),
		silver = material(scene, "metal", "#cdd3d8"),
		lamp = material(scene, "smooth", "#f4f7fa"),
		head = material(scene, "lamp", "#f4f7fa"),
		glass = windscreen(scene);
	const paintwork = (hex: string) => {
		enamel.albedoColor = linear(hex);
	};
	paintwork(color);
	const brake = (on: boolean) => {
		tail.emissiveColor.set(on ? 3.2 : 0.35, on ? 0.12 : 0.012, 0.01);
	};
	brake(false);

	/** Adds smooth stations between the drawn ones, keeping the ends crisp. */
	const loft = (rows: Profile) =>
		rows.flatMap((row, i) => {
			const next = rows[i + 1];
			if (!next) return [row];
			if (row[1] < 0.02 || next[1] < 0.02) return [row];
			const before = rows[i - 1]?.[1] > 0.02 ? rows[i - 1] : row,
				after = rows[i + 2]?.[1] > 0.02 ? rows[i + 2] : next;
			return [0, 0.25, 0.5, 0.75].map((t) =>
				row.map((v, k) => {
					const c =
						0.5 *
						(2 * v +
							(next[k] - before[k]) * t +
							(2 * before[k] - 5 * v + 4 * next[k] - after[k]) * t * t +
							(3 * v - before[k] - 3 * next[k] + after[k]) * t * t * t);
					return Math.max(
						Math.min(v, next[k]),
						Math.min(Math.max(v, next[k]), c),
					);
				}),
			);
		});
	const half = [
		[0, 0],
		[0.84, 0],
		[0.94, 0.05],
		[0.98, 0.17],
		[1, 0.4],
		[1, 0.62],
		[0.985, 0.76],
		[0.95, 0.87],
		[0.88, 0.94],
		[0.76, 0.975],
		[0.45, 0.995],
		[0, 1],
	];
	const outline = [
		...half,
		...half
			.slice(1, -1)
			.reverse()
			.map(([x, y]) => [-x, y]),
	];
	function shell(profile: Profile, mat: B.Material, name = "coachwork") {
		const mesh = B.MeshBuilder.CreateRibbon(
			name,
			{
				pathArray: loft(profile).map(([z, w, bottom, top]) =>
					outline.map(
						([x, y]) => new B.Vector3(x * w, bottom + y * (top - bottom), z),
					),
				),
				closePath: true,
				sideOrientation: B.Mesh.DOUBLESIDE,
			},
			scene,
		);
		mesh.parent = body;
		mesh.material = mat;
		mesh.receiveShadows = true;
	}
	const wheels: B.TransformNode[] = [],
		steering: B.TransformNode[] = [];
	function hub(x: number, y: number, z: number, steers: boolean) {
		const node = new B.TransformNode("rim", scene);
		node.parent = root;
		node.position.set(x, y, z);
		wheels.push(node);
		if (steers) steering.push(node);
		return node;
	}
	function wheel(x: number, z: number, r: number, wide = 0.236) {
		const part = builder(scene, hub(x, r, z, z > 0)),
			d = r * 2,
			s = Math.sign(x) || 1,
			face = wide / 2;
		const disc = (at: number, w: number, h: number, m: B.Material) =>
			part.tube([s * at, 0, 0], [w, h, w], m, [0, 0, Math.PI / 2], 1, 24);
		disc(0, d, wide, rubber);
		disc(face + 0.007, d * 0.69, 0.024, alloy);
		disc(face + 0.027, d * 0.59, 0.01, black);
		disc(face + 0.048, d * 0.17, 0.036, alloy);
		for (let j = 0; j < 5; j++)
			part.box([s * (face + 0.043), 0, 0], [0.025, d * 0.65, 0.032], alloy, [
				(j * Math.PI) / 5,
				0,
				0,
			]);
		for (const mesh of part.done()) mesh.name = "no-shadow wheel";
	}
	const trim = builder(scene, body);
	const finish = () => {
		for (const mesh of trim.done()) mesh.name = "no-shadow trim";
	};
	let radius = 0.389,
		wide = 0.95,
		tailZ = -2.32,
		deck = 0.97;
	function build({ body: hull, cabin, roof, pillars, wheel: w, ends }: Plan) {
		shell(hull, enamel);
		shell(cabin, glass);
		shell(roof, enamel, "no-shadow roof");
		const [rear, nose, side, y] = ends;
		radius = w[3];
		tailZ = rear;
		wide = side + 0.17;
		deck = hull[2][3];
		for (const s of [-1, 1]) {
			for (const [x, y0, z0, y1, z1, t] of pillars)
				trim.box(
					[s * x, (y0 + y1) / 2, (z0 + z1) / 2],
					[t, Math.hypot(y1 - y0, z1 - z0), t],
					enamel,
					[Math.atan2(z1 - z0, y1 - y0), 0, 0],
				);
			trim.box([s * side * 0.86, y, rear - 0.03], [0.26, 0.09, 0.04], tail);
			trim.box([s * side * 0.82, y, nose], [0.34, 0.1, 0.06], head);
			trim.box([s * side * 0.82, y, nose + 0.012], [0.4, 0.15, 0.04], black);
			trim.box([s * (wide + 0.02), radius - 0.06, 0], [0.05, 0.1, 1.95], black);
			trim.ball(
				[s * (wide + 0.05), deck + 0.05, 0.72],
				[0.22, 0.14, 0.15],
				enamel,
			);
			trim.box(
				[s * (wide + 0.005), deck - 0.18, -0.57],
				[0.03, 0.033, 0.2],
				silver,
			);
			for (const z of [-0.8, 0.92])
				trim.box(
					[s * (wide + 0.005), deck - 0.36, z],
					[0.012, 0.52, 0.012],
					black,
				);
			for (const [z, r] of [
				[w[1], w[3]],
				[w[2], w[3]],
			]) {
				trim.tube(
					[s * (w[0] + 0.046), r + 0.03, z],
					[r * 2.3, 0.06, r * 2.3],
					black,
					[0, 0, Math.PI / 2],
					1,
					28,
				);
				wheel(s * w[0], z, r);
			}
		}
		trim.box([0, y, rear + 0.01], [side * 2.1, 0.23, 0.04], black);
		trim.box([0, y - 0.27, rear], [side * 2.1, 0.14, 0.085], black);
		trim.box([0, y - 0.01, rear - 0.035], [0.44, 0.12, 0.02], lamp);
		trim.box([0, y - 0.24, nose], [side * 1.8, 0.17, 0.05], black);
		trim.box([0, y - 0.23, nose + 0.03], [0.44, 0.11, 0.02], lamp);
	}
	function rickshaw() {
		const canvas = material(scene, "fabric", "#d9a520"),
			frame = material(scene, "smooth", "#1c1e20");
		shell(
			[
				[-1.28, 0.02, 0.6, 0.61],
				[-1.27, 0.6, 0.32, 0.98],
				[-1.05, 0.64, 0.27, 1.02],
				[-0.35, 0.64, 0.26, 0.92],
				[-0.2, 0.62, 0.26, 0.42],
				[0.55, 0.58, 0.26, 0.4],
				[0.72, 0.55, 0.27, 0.92],
				[1.12, 0.34, 0.36, 0.98],
				[1.3, 0.16, 0.48, 0.88],
				[1.31, 0.01, 0.65, 0.66],
			],
			enamel,
		);
		shell(
			[
				[-1.28, 0.56, 0.98, 1.5],
				[-1.18, 0.62, 0.98, 1.68],
				[-0.8, 0.65, 1.42, 1.76],
				[0.3, 0.63, 1.6, 1.77],
				[0.78, 0.56, 1.62, 1.72],
			],
			canvas,
		);
		trim.box([0, 1.26, 0.86], [0.98, 0.68, 0.03], glass, [-0.24, 0, 0]);
		for (const s of [-1, 1]) {
			trim.box(
				[s * 0.52, 1.26, 0.87],
				[0.05, 0.76, 0.05],
				frame,
				[-0.24, 0, 0],
			);
			trim.box([s * 0.62, 1.2, -0.32], [0.05, 0.86, 0.05], frame);
			trim.box([s * 0.5, 0.62, -1.3], [0.13, 0.1, 0.04], tail);
			trim.box([s * 0.62, 1.06, 0.76], [0.1, 0.13, 0.05], black);
			wheel(s * 0.56, -0.86, 0.25, 0.12);
		}
		trim.box([0, 0.62, -0.74], [1.1, 0.16, 0.46], black);
		trim.box([0, 0.92, -0.98], [1.1, 0.5, 0.12], black);
		trim.box([0, 0.6, 0.14], [0.6, 0.14, 0.4], black);
		trim.tube([0, 1, 0.62], [0.05, 0.62, 0.05], silver, [0, 0, Math.PI / 2]);
		trim.ball([0, 0.86, 1.28], [0.2, 0.2, 0.12], head);
		trim.box([0, 0.55, -1.3], [0.42, 0.12, 0.03], lamp);
		wheel(0, 1.06, 0.25, 0.12);
		radius = 0.25;
		tailZ = -1.28;
		wide = 0.62;
		deck = 1;
	}
	/** The downloaded concept car; its parts are named by surface. */
	async function concept() {
		const pack = await B.LoadAssetContainerAsync("/cars/concept.glb", scene);
		if (scene.isDisposed) return;
		const clear = windscreen(scene).clone("clear glass");
		clear.alpha = 0.55;
		const seat = material(scene, "smooth", "#7a1a1c"),
			signal = material(scene, "lamp", "#ff9a3c"),
			head = material(scene, "lamp", "#eaf4ff");
		const surface: Record<string, B.Material> = {
			paint: enamel,
			trim: black,
			glass: clear,
			seat,
			dark: black,
			metal: silver,
			head,
			tail,
			signal,
			"wheel-metal": alloy,
			"wheel-disc": material(scene, "metal", "#4a4d50"),
			"wheel-dark": rubber,
		};
		const hubs = [
			[0.96, 1.485],
			[-0.96, 1.485],
			[0.982, -1.314],
			[-0.982, -1.314],
		].map(([x, z]) => hub(x, 0.384, z, z > 0));
		for (const source of pack.meshes) {
			if (!(source instanceof B.Mesh) || !source.getTotalVertices()) continue;
			const key = source.name;
			if (!surface[key]) continue;
			source.computeWorldMatrix(true);
			const matrix = source.getWorldMatrix();
			const data = B.VertexData.ExtractFromMesh(source, true, true);
			data.transform(matrix);
			// The file winds its faces the other way round.
			data.indices = Array.from(data.indices ?? []).reverse();
			const place = (parent: B.TransformNode, facing: number) => {
				const mesh = new B.Mesh(
					key === "paint" ? "coachwork" : `no-shadow ${key}`,
					scene,
				);
				data.applyToMesh(mesh);
				mesh.parent = parent;
				mesh.material = surface[key];
				mesh.receiveShadows = true;
				mesh.isPickable = false;
				if (facing < 0) mesh.rotation.y = Math.PI;
			};
			if (key.startsWith("wheel"))
				hubs.forEach((h, i) => {
					place(h, i % 2 ? -1 : 1);
				});
			else place(body, 1);
		}
		pack.dispose();
		tailZ = -1.94;
		wide = 1.02;
		deck = 1.0;
		radius = 0.384;
	}
	let ready: Promise<unknown> = Promise.resolve();
	if (shape === "concept")
		ready = concept()
			.catch(() => {
				if (!scene.isDisposed) build(saloon(1.39));
			})
			.then(() => {
				if (!scene.isDisposed) finish();
			});
	else {
		if (shape === "auto") rickshaw();
		else build(plans[shape]);
		if (shape === "pickup") {
			trim.box([0, 0.9, -1.62], [1.6, 0.04, 1.66], black);
			for (const s of [-1, 1])
				trim.box([s * 0.87, 1.0, -1.62], [0.1, 0.22, 1.76], enamel);
			trim.box([0, 1.0, -2.46], [1.72, 0.22, 0.08], enamel);
			trim.box([0, 1.06, -0.78], [1.6, 0.34, 0.06], black);
		}
		if (shape === "suv") {
			trim.tube(
				[0, 0.95, -2.34],
				[0.78, 0.22, 0.78],
				rubber,
				[Math.PI / 2, 0, 0],
				1,
				24,
			);
			trim.tube(
				[0, 0.95, -2.44],
				[0.46, 0.06, 0.46],
				alloy,
				[Math.PI / 2, 0, 0],
				1,
				20,
			);
			for (const s of [-1, 1])
				trim.box([s * 0.7, 1.93, -0.75], [0.05, 0.05, 2.2], black);
			trim.box([0, 0.52, 2.3], [1.5, 0.12, 0.12], black);
		}
		finish();
	}
	grounding(scene, root, wide * 2.9, shape === "auto" ? 3.4 : 5.6);

	// Extras are built the first time a part asks for them.
	let wing: B.TransformNode | undefined,
		fitted = 0,
		halo: B.Mesh | undefined,
		flames: B.Mesh[] = [];
	function fit(mods: Mods) {
		paintwork(mods.paint);
		alloy.albedoColor = linear(mods.rims);
		body.position.y = [0, -0.055, 0.1][mods.stance];
		if (fitted !== mods.wing) {
			fitted = mods.wing;
			for (const m of wing?.getChildMeshes() ?? []) m.dispose();
			wing?.dispose();
			wing = undefined;
		}
		if (mods.wing && !wing) {
			wing = new B.TransformNode("wing", scene);
			wing.parent = body;
			const top =
				shape === "hatch" || shape === "suv"
					? shape === "suv"
						? 1.86
						: 1.54
					: deck;
			wing.position.set(0, top, tailZ + (mods.wing === 2 ? 0.28 : 0.16));
			const put = builder(scene, wing),
				w = wide * 1.75;
			if (mods.wing === 1)
				put.box([0, 0.05, 0], [w, 0.035, 0.24], black, [-0.22, 0, 0]);
			else {
				put.box([0, 0.36, 0], [w * 1.04, 0.035, 0.34], black, [-0.14, 0, 0]);
				for (const s of [-1, 1]) {
					put.box([s * w * 0.52, 0.34, 0], [0.025, 0.22, 0.4], enamel);
					put.box([s * w * 0.27, 0.17, 0.02], [0.03, 0.36, 0.14], black);
				}
			}
			for (const m of put.done()) m.name = "no-shadow wing";
		}
		if (mods.glow && !halo) {
			halo = grounding(scene, root, wide * 3.6, 6.4, 0.06);
			const base = halo.material as B.StandardMaterial,
				lit = base.clone("underglow");
			lit.alphaMode = B.Constants.ALPHA_ADD;
			lit.zOffset = -3;
			halo.material = lit;
		}
		if (halo) {
			halo.setEnabled(!!mods.glow);
			if (mods.glow)
				(halo.material as B.StandardMaterial).emissiveColor =
					B.Color3.FromHexString(mods.glow);
		}
	}
	const sound = new Map<B.Mesh, Float32Array>();
	/** Pushes bodywork in where it was struck. The point is in the car's own frame. */
	function dent(px: number, pz: number, force: number) {
		const deep = Math.min(0.3, 0.03 + force * 0.011),
			wide = 0.75 + Math.min(0.6, force * 0.025);
		for (const mesh of body.getChildMeshes(true)) {
			if (!(mesh instanceof B.Mesh) || !/coachwork|roof/.test(mesh.name))
				continue;
			const at = mesh.getVerticesData("position");
			if (!at) continue;
			let whole = sound.get(mesh);
			if (!whole) {
				whole = new Float32Array(at);
				sound.set(mesh, whole);
			}
			let touched = false;
			for (let k = 0; k < at.length; k += 3) {
				const near =
					1 -
					Math.hypot(
						whole[k] - px,
						(whole[k + 1] - 0.65) * 0.8,
						whole[k + 2] - pz,
					) /
						wide;
				if (near <= 0) continue;
				touched = true;
				// Crumple unevenly, but never further than sheet metal could go.
				const rough =
					0.65 +
					0.5 * Math.sin(whole[k + 1] * 23 + whole[k] * 31 + whole[k + 2] * 19);
				const push = deep * near * rough,
					l = Math.hypot(px, pz) || 1;
				at[k] -= (px / l) * push;
				at[k + 1] -= 0.25 * push;
				at[k + 2] -= (pz / l) * push;
				const gone = Math.hypot(
					at[k] - whole[k],
					at[k + 1] - whole[k + 1],
					at[k + 2] - whole[k + 2],
				);
				if (gone > 0.42)
					for (let j = 0; j < 3; j++)
						at[k + j] =
							whole[k + j] + ((at[k + j] - whole[k + j]) * 0.42) / gone;
			}
			if (!touched) continue;
			const normals: number[] = [];
			B.VertexData.ComputeNormals(at, mesh.getIndices(), normals);
			mesh.setVerticesData("position", at, true);
			mesh.setVerticesData("normal", normals, true);
		}
	}
	/** Straightens all the bodywork again. */
	function mend() {
		for (const [mesh, whole] of sound) {
			const normals: number[] = [];
			B.VertexData.ComputeNormals(whole, mesh.getIndices(), normals);
			mesh.setVerticesData("position", whole.slice(), true);
			mesh.setVerticesData("normal", normals, true);
		}
		sound.clear();
	}
	/** Exhaust flame length from 0 to 1. */
	function burn(share: number, flicker = 1) {
		if (!share && !flames.length) return;
		if (!flames.length) {
			const hot = new B.StandardMaterial("flame", scene);
			hot.disableLighting = true;
			hot.emissiveColor = new B.Color3(0.45, 0.75, 1);
			hot.alphaMode = B.Constants.ALPHA_ADD;
			hot.alpha = 0.85;
			flames = [-1, 1].map((s) => {
				const f = B.MeshBuilder.CreateCylinder(
					"no-shadow flame",
					{ height: 1, diameterTop: 0, diameterBottom: 0.2, tessellation: 10 },
					scene,
				);
				f.bakeTransformIntoVertices(
					B.Matrix.Translation(0, 0.5, 0).multiply(
						B.Matrix.RotationX(-Math.PI / 2),
					),
				);
				f.position.set(s * wide * 0.5, radius - 0.07, tailZ - 0.06);
				f.material = hot;
				f.parent = body;
				return f;
			});
		}
		for (const f of flames) {
			f.setEnabled(share > 0.02);
			f.scaling.set(1, 1, Math.max(0.01, share * 1.15 * flicker));
		}
	}
	return {
		root,
		body,
		wheels,
		steering,
		paintwork,
		brake,
		fit,
		burn,
		dent,
		mend,
		ready,
		radius: () => radius,
	};
}
