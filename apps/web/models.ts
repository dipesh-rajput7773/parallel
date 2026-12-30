import * as B from "babylonjs";
import { rig } from "./actors";
import { localPhoto } from "./photo";
import { grounding } from "./realism";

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
export function human(scene: B.Scene, shirt: string, index: number) {
	const root = new B.TransformNode("person", scene);
	const fallback = simpleHuman(scene, shirt, index);
	fallback.root.parent = root;
	grounding(scene, root, 0.85, 0.85, 0.02);
	let loaded: Awaited<ReturnType<typeof rig>>;
	let requested = -1;
	function pose(
		walking: boolean,
		sit = false,
		wave = false,
		id = index,
		run = false,
		personal = false,
		pace = 1,
	) {
		const key = personal ? 100 + id : id;
		if (requested !== key) {
			requested = key;
			loaded?.dispose();
			loaded = undefined;
			fallback.root.setEnabled(true);
			rig(scene, root, id, personal ? localPhoto() : undefined)
				.then((actor) => {
					if (requested !== key) {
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
		if (loaded) loaded.play(walking, sit, wave, run, pace);
		else fallback.pose(walking, sit, wave);
	}
	return { root, pose, rest: () => loaded?.rest() };
}
