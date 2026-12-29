import { rig } from "./actors";
import * as B from "babylonjs";
const V = B.Vector3;
function paint(scene: B.Scene, c: string, shine = 0) {
	const name = `${c}-${shine}`;
	const cached = scene.getMaterialByName(name);
	if (cached) return cached;
	const m = new B.StandardMaterial(name, scene);
	m.diffuseColor = B.Color3.FromHexString(c);
	m.specularColor = B.Color3.White().scale(shine);
	m.specularPower = 48;
	if (c === "#ff2515" || c === "#e8faff") m.emissiveColor = m.diffuseColor;
	return m;
}
function simpleHuman(scene: B.Scene, shirt: string, index: number) {
	const root = new B.TransformNode("person", scene);
	const skin = ["#ad6644", "#da9869", "#774430", "#e0ab85"][index % 4],
		hair = index % 3 ? "#231c21" : "#49302a",
		pants = index % 2 ? "#1e2938" : "#334461",
		shoe = "#f2efe4";
	function joint(parent: B.TransformNode, x: number, y: number, z: number) {
		const part = new B.TransformNode("joint", scene);
		part.parent = parent;
		part.position.set(x, y, z);
		return part;
	}
	function ell(
		parent: B.TransformNode,
		c: string,
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		d: number,
	) {
		const m = B.MeshBuilder.CreateSphere(
			"shape",
			{ diameter: 1, segments: 6 },
			scene,
		);
		m.scaling.set(w, h, d);
		m.position.set(x, y, z);
		m.parent = parent;
		m.material = paint(scene, c);
		return m;
	}
	const body = joint(root, 0, 0, 0);
	ell(body, pants, 0, 0.93, 0, 0.37, 0.29, 0.27);
	ell(body, shirt, 0, 1.15, 0, 0.4, 0.55, 0.29);
	ell(body, shirt, 0, 1.36, 0, 0.49, 0.34, 0.31);
	ell(body, skin, 0, 1.53, 0, 0.15, 0.24, 0.14);
	ell(body, skin, 0, 1.696, 0, 0.244, 0.316, 0.264);
	ell(body, skin, 0, 1.635, 0.05, 0.2, 0.2, 0.19);
	ell(body, hair, 0, 1.786, -0.036, 0.28, 0.21, 0.275);
	ell(body, hair, 0, 1.825, 0.063, 0.25, 0.105, 0.18).rotation.z = 0.22;
	if (index % 2) ell(body, hair, 0, 1.648, -0.105, 0.3, 0.45, 0.17);
	ell(body, skin, 0, 1.663, 0.14, 0.045, 0.069, 0.048);
	ell(body, "#783c35", 0, 1.609, 0.136, 0.08, 0.014, 0.015);
	const parts = [-1, 1].map((s) => {
		ell(body, skin, s * 0.124, 1.68, 0, 0.042, 0.083, 0.045);
		ell(body, hair, s * 0.05, 1.705, 0.123, 0.031, 0.018, 0.016);
		ell(body, hair, s * 0.05, 1.732, 0.12, 0.059, 0.012, 0.018);
		const arm = joint(body, s * 0.236, 1.413, 0);
		ell(arm, shirt, 0, -0.108, 0, 0.155, 0.33, 0.17);
		ell(arm, skin, 0, -0.32, 0.01, 0.107, 0.26, 0.115);
		ell(arm, skin, 0, -0.486, 0.049, 0.093, 0.265, 0.1).rotation.x = -0.22;
		ell(arm, skin, 0, -0.637, 0.078, 0.098, 0.163, 0.089);
		const leg = joint(body, s * 0.104, 0.933, 0),
			knee = joint(leg, 0, -0.435, 0);
		ell(leg, pants, 0, -0.2, 0, 0.185, 0.574, 0.218);
		ell(knee, pants, 0, -0.169, -0.016, 0.137, 0.474, 0.158);
		ell(knee, shoe, 0, -0.426, 0.048, 0.146, 0.137, 0.297);
		return { leg, knee, arm, s };
	});
	let t = 0;
	return {
		root,
		pose(walking: boolean, seated = false, waving = false) {
			t += scene.getEngine().getDeltaTime() * 0.008;
			body.position.y = seated
				? -0.39
				: walking
					? Math.abs(Math.sin(t)) * 0.037
					: 0;
			for (const { leg, knee, arm, s } of parts) {
				const a = walking ? Math.sin(t) * s : 0;
				leg.rotation.x = seated ? -1.52 : a * 0.52 - 0.1;
				knee.rotation.x = seated ? 1.55 : 0.13 + Math.max(a, 0) * 0.62;
				arm.rotation.x = seated ? -0.85 : -a * 0.52;
				arm.rotation.z =
					waving && s === 1 ? 2.5 + 0.24 * Math.sin(t) : s * 0.13;
			}
		},
	};
}
export function coupe(scene: B.Scene, color: string, index: number) {
	const root = new B.TransformNode("tourer", scene);
	const enamel = new B.StandardMaterial("lacquer", scene);
	enamel.diffuseColor = B.Color3.FromHexString(color);
	enamel.specularColor = B.Color3.White();
	enamel.specularPower = 40;
	const black = "#10151c",
		silver = "#bfcad6",
		glass = "#263e52";
	function shell(profile: number[][], mat: B.Material) {
		const pathArray = profile.map(([z, w, bottom, top]) => {
			const h = top - bottom;
			return [
				[0, 0],
				[0.84, 0],
				[0.97, 0.13],
				[1, 0.6],
				[0.96, 0.84],
				[0.85, 0.95],
				[0.55, 0.99],
				[0, 1],
				[-0.55, 0.99],
				[-0.85, 0.95],
				[-0.96, 0.84],
				[-1, 0.6],
				[-0.97, 0.13],
				[-0.84, 0],
			].map(([x, y]) => new V(x * w, bottom + y * h, z));
		});
		const mesh = B.MeshBuilder.CreateRibbon(
			"coachwork",
			{ pathArray, closePath: true, sideOrientation: B.Mesh.DOUBLESIDE },
			scene,
		);
		mesh.parent = root;
		mesh.material = mat;
	}
	shell(
		[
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
		enamel,
	);
	const roof = [1.39, 1.48, 1.61][index];
	shell(
		[
			[-1.84, 0.75, 0.83, 0.94],
			[-0.87, 0.86, 0.86, roof - 0.05],
			[-0.57, 0.84, 0.87, roof],
			[0.42, 0.81, 0.86, roof],
			[1.36, 0.81, 0.81, 0.91],
		],
		paint(scene, glass, 0.95),
	);
	shell(
		[
			[-0.94, 0.64, roof - 0.08, roof - 0.04],
			[-0.61, 0.72, roof - 0.03, roof + 0.025],
			[0.36, 0.69, roof - 0.03, roof + 0.02],
			[0.53, 0.63, roof - 0.05, roof],
		],
		enamel,
	);
	function detail(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		d: number,
		c: string,
		parent = root,
	) {
		const m = B.MeshBuilder.CreateBox(
			"trim",
			{ width: w, height: h, depth: d },
			scene,
		);
		m.parent = parent;
		m.position.set(x, y, z);
		m.material = paint(scene, c, 0.4);
		return m;
	}
	detail(0, 0.64, -2.32, 1.65, 0.23, 0.04, black);
	detail(0, 0.36, -2.31, 1.68, 0.14, 0.085, black);
	detail(0, 0.62, -2.354, 0.44, 0.13, 0.02, silver);
	detail(0, 0.73, -2.35, 1.54, 0.026, 0.025, "#ff2515");
	detail(0, 0.39, 2.31, 1.48, 0.17, 0.04, black);
	const wheels: B.TransformNode[] = [];
	for (const s of [-1, 1]) {
		detail(s * 0.84, 1.08, -0.29, 0.048, 0.3, 0.073, black);
		detail(s * 0.975, 0.31, 0, 0.049, 0.1, 1.95, black);
		detail(s * 0.96, 0.78, -0.57, 0.036, 0.033, 0.2, silver);
		detail(s * 0.973, 1.02, 0.7, 0.224, 0.097, 0.135, black);
		detail(s * 0.68, 0.635, -2.35, 0.26, 0.05, 0.035, "#ff2515");
		detail(s * 0.65, 0.63, 2.307, 0.34, 0.077, 0.053, "#e8faff");
		for (const t of [-1, 1]) {
			const hub = new B.TransformNode("rim", scene);
			hub.parent = root;
			hub.position.set(s * 0.939, 0.389, t * 1.437);
			wheels.push(hub);
			for (const [x, d, w, c] of [
				[0, 0.78, 0.236, black],
				[0.125, 0.54, 0.024, silver],
				[0.145, 0.46, 0.01, black],
				[0.166, 0.13, 0.036, silver],
			] as const) {
				const m = B.MeshBuilder.CreateCylinder(
					"wheel",
					{ diameter: d, height: w, tessellation: 36 },
					scene,
				);
				m.rotation.z = Math.PI / 2;
				m.parent = hub;
				m.position.x = s * x;
				m.material = paint(scene, c, 0.32);
			}
			for (let j = 0; j < 5; j++)
				detail(s * 0.161, 0, 0, 0.025, 0.51, 0.026, silver, hub).rotation.x =
					(j * Math.PI) / 5;
		}
	}
	const shadow = B.MeshBuilder.CreateGround(
		"contact",
		{ width: 2.24, height: 4.68 },
		scene,
	);
	shadow.parent = root;
	shadow.position.y = 0.039;
	shadow.material = paint(scene, "#202430");
	return { root, enamel, wheels };
}
export function human(scene: B.Scene, shirt: string, index: number) {
	const root = new B.TransformNode("person", scene);
	const fallback = simpleHuman(scene, shirt, index);
	fallback.root.parent = root;
	let loaded: Awaited<ReturnType<typeof rig>>;
	let requested = -1;
	function pose(
		walking: boolean,
		sit = false,
		wave = false,
		id = index,
		run = false,
	) {
		if (requested !== id) {
			requested = id;
			loaded?.dispose();
			loaded = undefined;
			fallback.root.setEnabled(true);
			rig(scene, root, id)
				.then((actor) => {
					if (requested !== id) {
						actor?.dispose();
						return;
					}
					if (actor) {
						loaded = actor;
						fallback.root.setEnabled(false);
					}
				})
				.catch((e) => {
					if (!scene.isDisposed) console.warn("Using fallback actor", e);
				});
		}
		if (loaded) loaded.play(walking, sit, wave, run);
		else fallback.pose(walking, sit, wave);
	}
	return { root, pose };
}
