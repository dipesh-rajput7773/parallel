import { human } from "./models";
import * as B from "babylonjs";
import {
	colors,
	names,
	seat,
	table,
	type View,
} from "../../packages/contracts/meet.ts";
export function terrace(
	canvas: HTMLCanvasElement,
	low: boolean,
	publicMode = false,
) {
	const engine = new B.Engine(canvas, true, { preserveDrawingBuffer: true });
	engine.setHardwareScalingLevel(low ? 1.6 : 1);
	const scene = new B.Scene(engine),
		V = B.Vector3;
	const camera = new B.FreeCamera("postcard", new V(0, 5, -12), scene);
	camera.fov = 1.05;
	const light = new B.HemisphericLight("sky", new V(-0.5, 1, -0.65), scene);
	light.intensity = 1.25;
	light.groundColor = B.Color3.FromHexString("#92677c");
	const peach = "#ee9165",
		rose = "#be5445",
		cream = "#ffe2aa",
		wood = "#683b39",
		ink = "#243552",
		teal = "#247776",
		gold = "#ffce65",
		blue = "#537ca0";
	const mats = new Map<string, B.StandardMaterial>();
	function node(name: string) {
		return new B.TransformNode(name, scene);
	}
	const deck = node("deck");
	function part(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		d: number,
		c: string,
		parent = deck,
		form = 0,
	) {
		const m =
			form === 1
				? B.MeshBuilder.CreateCylinder(
						"pillar",
						{ diameter: 1, height: 1, tessellation: 20 },
						scene,
					)
				: form === 2
					? B.MeshBuilder.CreateSphere(
							"round",
							{ diameter: 1, segments: 8 },
							scene,
						)
					: B.MeshBuilder.CreateBox("wall", {}, scene);
		m.parent = parent;
		m.position.set(x, y, z);
		m.scaling.set(w, h, d);
		let mat = mats.get(c);
		if (!mat) {
			mat = new B.StandardMaterial(c, scene);
			mat.diffuseColor = B.Color3.FromHexString(c);
			mat.specularColor = B.Color3.Black();
			if (c === gold) mat.emissiveColor = mat.diffuseColor;
			mats.set(c, mat);
		}
		m.material = mat;
		return m;
	}
	part(0, -1, 18, 250, 0.2, 240, "#468c99");
	part(-20, 18, 62, 13, 13, 13, gold, deck, 2);
	for (let i = -10; i <= 10; i++)
		part(i, -0.16, 0, 0.985, 0.3, 16, i % 2 ? "#ca8460" : "#da966c");
	for (let i = -5; i <= 5; i++) {
		part(i * 2, 0.5, 7.4, 0.12, 1, 0.12, wood);
		part(i * 2, 1.16, 7.4, 0.22, 0.27, 0.22, gold, deck, 2);
	}
	part(0, 0.94, 7.4, 20, 0.11, 0.11, wood);
	for (const s of [-1, 1]) {
		for (const z of [-4, 5]) {
			part(8 * s, 2.6, z, 0.24, 5.2, 0.24, wood);
			part(8 * s, 5.2, z, 4.7, 0.2, 2.4, teal);
			for (let i = -2; i <= 2; i++)
				part(8 * s + i, 5.05, z, 0.47, 0.24, 2.45, cream);
			part(8 * s, 0.52, z, 1.4, 1, 1.4, rose, deck, 1);
			for (let j = -1; j <= 1; j++)
				part(8 * s + j * 0.46, 1.5, z, 0.75, 2, 0.8, teal, deck, 2).rotation.z =
					-j * 0.4;
		}
		for (let i = 0; i < 7; i++)
			part(
				s * 8,
				4.6 - 0.55 * Math.sin(i * 0.53),
				-4 + i * 1.5,
				0.23,
				0.35,
				0.23,
				gold,
				deck,
				2,
			);
	}
	const slots = names.slice(0, publicMode ? 12 : 4);
	for (const a of publicMode ? [0, 5, -5] : [0]) {
		part(a, 0.36, 0, 0.44, 0.72, 0.44, wood, deck, 1);
		part(a, 0.74, 0, 2, 0.1, 3.3, cream);
	}
	const flowers = slots.map((_, i) => {
		const { x, z } = seat(i),
			dir = i % 2 ? 1 : -1;
		part(x, 0.22, z, 0.82, 0.44, 0.85, teal);
		part(x + dir * 0.34, 0.65, z, 0.15, 0.75, 0.85, teal);
		part(table(i) + dir * 0.68, 0.88, z, 0.16, 0.18, 0.16, rose, deck, 1);
		part(table(i) + dir * 0.68, 0.97, z, 0.14, 0.01, 0.14, wood, deck, 1);
		const f = node("garden");
		f.position.set(
			publicMode ? (i - 5.5) * 1.17 : [-5.8, -4.3, 4.3, 5.8][i],
			0,
			5.5,
		);
		part(f.position.x, 0.3, 5.5, 0.8, 0.6, 0.8, peach, deck, 1);
		part(0, 0.66, 0, 0.08, 1.3, 0.08, teal, f);
		for (let j = 0; j < 6; j++)
			part(
				Math.sin(j * 1.047) * 0.25,
				1.38 + Math.cos(j * 1.047) * 0.25,
				0,
				0.36,
				0.36,
				0.21,
				colors[i],
				f,
				2,
			);
		part(0, 1.38, -0.1, 0.3, 0.3, 0.3, gold, f, 2);
		return f;
	});
	const sights = names.map(node);
	const [palace, gate, spire, tower] = sights;
	for (let row = 0; row < 5; row++) {
		const count = 8 - row;
		part(0, 1.7 + row * 3.4, 27, count * 4, 3.4, 5, rose, palace);
		part(0, 3.4 + row * 3.4, 27, count * 4 + 0.7, 0.26, 6, cream, palace);
		for (let i = 0; i < count; i++) {
			const x = (i - (count - 1) / 2) * 4,
				y = 1.6 + row * 3.4;
			part(x, y, 24, 3.2, 3, 1.3, peach, palace);
			for (const dx of [-0.76, 0.76]) {
				part(x + dx, y, 23.29, 0.85, 1.5, 0.2, ink, palace);
				part(x + dx, y + 0.73, 23.29, 0.85, 1, 0.22, ink, palace, 2);
			}
			part(x, y - 0.7, 23.06, 3, 0.48, 0.5, cream, palace);
			part(x, y + 1.6, 24, 3.2, 1.2, 2.2, peach, palace, 2);
			if (row === 4) part(x, y + 2.4, 24, 0.22, 1.2, 0.22, gold, palace);
		}
	}
	for (const s of [-1, 1]) {
		part(s * 5, 6, 25, 5, 12, 6, peach, gate);
		for (const y of [1, 2, 10, 11])
			part(s * 5, y, 25, 5.6, 0.45, 6.4, cream, gate);
		part(s * 5, 6, 21.9, 3, 6, 0.3, rose, gate);
	}
	part(0, 13, 25, 16, 4, 6, peach, gate);
	part(0, 15, 25, 17, 0.55, 7, cream, gate);
	part(0, 16, 25, 12, 1.6, 5, rose, gate);
	for (let i = 0; i < 12; i++) {
		const a = (Math.PI * (i + 0.5)) / 12;
		part(
			3 * Math.cos(a),
			9 + 3 * Math.sin(a),
			24.8,
			0.87,
			1,
			6.1,
			cream,
			gate,
		).rotation.z = a - Math.PI / 2;
	}
	for (let i = 0; i < 12; i++) {
		const w = 10 - i * 0.75;
		part(Math.sin(i) * 0.55, 1.4 + i * 2.8, 49, w, 2.8, w, blue, spire, 1);
		for (let j = 0; j < 5; j++)
			part(
				Math.sin(i) * 0.55,
				0.3 + j * 0.55 + i * 2.8,
				49,
				w + 0.1,
				0.08,
				w + 0.1,
				cream,
				spire,
				1,
			);
	}
	part(0, 36, 49, 0.23, 9, 0.23, ink, spire);
	for (let i = -6; i <= 6; i++) {
		if (!i) continue;
		const h = 4 + ((i * i * 5) % 13);
		part(i * 6, h / 2, 55, 5, h, 7, blue, tower);
		for (let j = 1; j < h; j += 2)
			part(i * 6, j, 51.4, 4, 0.32, 0.2, gold, tower);
	}
	for (const [w, h] of [
		[14, 6],
		[10, 12],
		[7, 24],
		[5, 28],
		[3, 31],
		[1, 35],
	]) {
		part(0, h / 2, 43, w, h, w, cream, tower);
		for (let i = 1; i < w; i++)
			part(i - w / 2, h / 2, 42.9 - w / 2, 0.45, h - 0.6, 0.21, ink, tower);
	}
	part(0, 36, 43, 0.16, 6, 0.16, gold, tower);
	for (const root of [deck, ...sights]) {
		const meshes = root.getChildMeshes() as B.Mesh[];
		for (const mat of mats.values()) {
			const group = meshes.filter((m) => m.material === mat);
			if (group.length < 2) continue;
			const merged = B.Mesh.MergeMeshes(group, true, true);
			if (merged) merged.parent = root;
		}
	}
	const guests = slots.map((name, i) => {
		const { root, pose } = human(scene, colors[i], i);
		const badge = B.MeshBuilder.CreatePlane(
			name,
			{ width: 2.3, height: 0.56 },
			scene,
		);
		badge.parent = root;
		badge.position.y = 2.25;
		badge.billboardMode = B.Mesh.BILLBOARDMODE_ALL;
		const tex = new B.DynamicTexture(
			name,
			{ width: 256, height: 64 },
			scene,
			false,
		);
		const mat = new B.StandardMaterial(name, scene);
		mat.emissiveTexture = tex;
		mat.disableLighting = true;
		badge.material = mat;
		return { root, pose, tex, label: "" };
	});
	let view: View | undefined,
		angle = 0;
	canvas.onpointermove = (e) => {
		if (e.buttons === 1)
			angle = Math.max(-0.95, Math.min(0.95, angle + e.movementX * 0.005));
	};
	function resize() {
		engine.resize();
	}
	window.addEventListener("resize", resize);
	engine.runRenderLoop(() => {
		if (!view) return;
		const me = view.people.find((p) => p.id === view?.me);
		if (!me) return;
		scene.clearColor = B.Color4.FromHexString(
			["#ffd3acff", "#bcdfeaff", "#e2b6caff", "#889bd0ff"][me.place],
		);
		sights.forEach((r, i) => {
			r.setEnabled(i === me.place);
		});
		flowers.forEach((r, i) => {
			r.setEnabled(!!((view?.flowers[me.place] ?? 0) & (1 << i)));
		});
		guests.forEach((g, i) => {
			const p = view?.people.find((u) => u.id === i && u.place === me.place);
			g.root.setEnabled(!!p);
			if (!p) return;
			const label = p.sign || names[i] + (i === me.id ? " · You" : "");
			if (g.label !== label) {
				g.label = label;
				g.tex.drawText(
					label,
					null,
					45,
					"bold 35px Arial",
					colors[i],
					ink,
					true,
				);
			}
			g.root.position = B.Vector3.Lerp(
				g.root.position,
				new V(p.x, 0, p.z),
				Math.min(1, engine.getDeltaTime() / 90),
			);
			const dx = p.x - g.root.position.x,
				dz = p.z - g.root.position.z;
			const moving = Math.hypot(dx, dz) > 0.04 && !p.sitting;
			g.root.rotation.y = p.sitting
				? ((i % 2 ? -1 : 1) * Math.PI) / 2
				: moving
					? Math.atan2(dx, dz)
					: Math.PI;
			g.pose(moving, p.sitting, !!p.sign, p.look);
		});
		const wide = Math.max(1, 1.3 / engine.getAspectRatio(camera));
		camera.position.set(
			me.x * 0.4 + Math.sin(angle) * 12,
			5.3,
			me.z * 0.28 - 12 * wide * Math.cos(angle),
		);
		camera.setTarget(new V(me.x * 0.24, 3.6, 3));
		scene.render();
	});
	return {
		update: (v: View) => {
			view = v;
		},
		dispose: () => {
			window.removeEventListener("resize", resize);
			engine.dispose();
		},
	};
}
