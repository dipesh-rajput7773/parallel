import * as B from "babylonjs";
import { safe, near, walls } from "../../packages/contracts/world.ts";
import { products } from "../../packages/contracts/shop.ts";
export function start(
	canvas: HTMLCanvasElement,
	state: { x: number; z: number; low: boolean },
	prompt: (b: boolean) => void,
	save: () => void,
) {
	const engine = new B.Engine(canvas, true);
	const scene = new B.Scene(engine);
	scene.clearColor = B.Color4.FromHexString("#a9ddebff");
	const V = B.Vector3;
	const cam = new B.FreeCamera("view", new V(), scene);
	cam.minZ = 0.04;
	new B.HemisphericLight("sky", new V(-0.6, 1, -0.4), scene).intensity = 1.35;
	const cream = "#ffe2ac",
		rose = "#d97659",
		blue = "#145556",
		dark = "#432738";
	const mats = new Map<string, B.StandardMaterial>();
	function shape(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		d: number,
		c: string,
		round = false,
		parent?: B.TransformNode,
	) {
		const m = round
			? B.MeshBuilder.CreateCylinder(
					"column",
					{ diameter: 1, height: 1, tessellation: 16 },
					scene,
				)
			: B.MeshBuilder.CreateBox("block", {}, scene);
		m.position.set(x, y, z);
		m.scaling.set(w, h, d);
		m.parent = parent ?? null;
		let mat = mats.get(c);
		if (!mat) {
			mat = new B.StandardMaterial(c, scene);
			mat.diffuseColor = B.Color3.FromHexString(c);
			mat.specularColor = B.Color3.Black();
			mats.set(c, mat);
		}
		m.material = mat;
		return m;
	}
	shape(0, -0.12, 0, 70, 0.2, 70, "#ecbb89");
	for (let i = -5; i <= 5; i++)
		for (let j = -6; j <= 5; j++)
			shape(
				i * 2,
				0,
				j * 2,
				1.98,
				0.03,
				1.98,
				Math.abs(i) < 2 ? "#ffdfb1" : "#eeb083",
			);
	for (const [x, z, w, d] of walls) shape(x, 2, z, w, 4, d, rose);
	shape(0, 3.55, 5, 2.5, 0.9, 0.4, rose);
	for (const i of [-8, 0, 8]) {
		shape(i, 5, 8, 8, 2, 6, i === 0 ? rose : "#e99460");
		shape(i, 4, 8, 8.1, 0.25, 6.8, cream);
		shape(i, 6, 8, 8.1, 0.25, 6.4, cream);
		for (let a = -3; a <= 3; a++) {
			shape(i + a, 6.35, 5.2, 0.55, 0.6, 0.4, rose);
			shape(i + a, 4.95, 4.95, 0.55, 1.25, 0.2, blue);
			shape(i + a, 4.95, 4.8, 0.08, 1.25, 0.15, cream);
			shape(
				i + a,
				3.25,
				4.38,
				1,
				0.14,
				1.4,
				a % 2 ? cream : i ? rose : blue,
			).rotation.x = -0.25;
			shape(i + a, 3, 3.73, 1, 0.32, 0.1, a % 2 ? cream : i ? rose : blue);
		}
		for (const a of [-3.55, 3.55]) {
			shape(i + a, 1.5, 4.55, 0.4, 3, 0.4, cream, true);
			shape(i + a, 0.25, 4.55, 0.65, 0.5, 0.65, cream);
		}
		if (i) shape(i, 1.4, 4.75, 5, 2.75, 0.1, blue);
	}
	for (const [i, p] of products.entries()) {
		const x = (i - 1) * 2.55,
			z = i === 1 ? 9.8 : 4.52;
		shape(x, 0.45, z, 1.3, 0.9, 0.52, blue);
		shape(x, 1.28, z, 0.68, 0.76, 0.68, p.color, true);
		shape(x, 1.7, z, 0.35, 0.25, 0.35, p.color, true);
		shape(x, 1.48, z, 0.7, 0.08, 0.7, cream, true);
	}
	for (const x of [-13, 13])
		for (let z = -10; z < 6; z += 4) {
			shape(x, 1.6, z, 0.45, 3.2, 0.45, dark, true);
			shape(x, 3.5, z, 3, 2.8, 3, "#478579", true);
		}
	const hero = new B.TransformNode("guest", scene);
	shape(0, 1, 0, 0.67, 0.83, 0.46, blue, false, hero);
	shape(0, 1.64, 0, 0.48, 0.5, 0.48, "#ae6345", true, hero);
	shape(0, 1.88, 0, 0.59, 0.26, 0.59, "#ff9737", true, hero);
	const legs = [-0.18, 0.18].map((x) =>
		shape(x, 0.34, 0, 0.26, 0.66, 0.28, dark, false, hero),
	);
	let yaw = 0,
		last = false,
		phase = 0;
	const keys = new Set<string>();
	const down = (e: KeyboardEvent) => keys.add(e.key.toLowerCase());
	const up = (e: KeyboardEvent) => {
		keys.delete(e.key.toLowerCase());
		save();
	};
	const clear = () => keys.clear();
	const resize = () => {
		engine.setHardwareScalingLevel(state.low ? 1.7 : 1);
		engine.resize();
	};
	resize();
	window.addEventListener("resize", resize);
	window.addEventListener("keydown", down);
	window.addEventListener("keyup", up);
	window.addEventListener("blur", clear);
	canvas.onpointermove = (e) => {
		if (e.buttons === 1) yaw += e.movementX * 0.006;
	};
	const axis = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
	engine.runRenderLoop(() => {
		const f = axis("w", "arrowup") - axis("s", "arrowdown"),
			r = axis("d", "arrowright") - axis("a", "arrowleft");
		const s = Math.sin(yaw),
			c = Math.cos(yaw),
			speed =
				(Math.min(50, engine.getDeltaTime()) * 0.005) /
				Math.max(1, Math.hypot(f, r));
		const dx = (s * f + c * r) * speed,
			dz = (c * f - s * r) * speed;
		if (safe(state.x + dx, state.z)) state.x += dx;
		if (safe(state.x, state.z + dz)) state.z += dz;
		const { x, z } = state;
		hero.position.set(x, 0, z);
		if (f || r) {
			hero.rotation.y = Math.atan2(dx, dz);
			phase += speed * 3;
		}
		legs[0].rotation.x = f || r ? Math.sin(phase) * 0.5 : 0;
		legs[1].rotation.x = -legs[0].rotation.x;
		let dist = 0.25;
		while (dist < 5 && safe(x - s * dist, z - c * dist)) dist += 0.1;
		cam.position.set(x - s * dist, 1.85 + dist * 0.32, z - c * dist);
		hero.setEnabled(dist > 1.4);
		cam.setTarget(new V(x + s, 1.42, z + c));
		if (near(x, z) !== last) {
			last = !last;
			prompt(last);
		}
		scene.render();
	});
	return () => {
		save();
		window.removeEventListener("resize", resize);
		window.removeEventListener("keydown", down);
		window.removeEventListener("keyup", up);
		window.removeEventListener("blur", clear);
		engine.dispose();
	};
}
