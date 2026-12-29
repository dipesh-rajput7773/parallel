import { look } from "./look";
import { human, coupe } from "./models";
import * as B from "babylonjs";
import {
	brands,
	stops,
	clearRoad,
	district,
	districts,
	distance,
	home,
	routes,
} from "../../packages/contracts/city.ts";
export type Hud = {
	place: string;
	action: string;
	speed: number;
	goal: string;
	x: number;
	z: number;
	target: number[];
	angle: number;
	inside: number;
	car: number;
};
export function city(
	canvas: HTMLCanvasElement,
	low: boolean,
	show: (h: Hud) => void,
	open: (i: number) => void,
) {
	const engine = new B.Engine(canvas, true, { preserveDrawingBuffer: true }),
		scene = new B.Scene(engine),
		V = B.Vector3;
	const camera = new B.FreeCamera("chase", new V(), scene);
	camera.minZ = 0.05;
	camera.fov = 0.94;
	scene.clearColor = B.Color4.FromHexString("#ffc69fff");
	scene.fogMode = B.Scene.FOGMODE_EXP2;
	scene.fogDensity = 0.009;
	scene.fogColor = B.Color3.FromHexString("#ffcfb7");
	const sky = B.MeshBuilder.CreateSphere(
		"sky",
		{ diameter: 550, sideOrientation: B.Mesh.BACKSIDE },
		scene,
	);
	const skyMat = new B.StandardMaterial("dusk", scene);
	skyMat.disableLighting = true;
	skyMat.fogEnabled = false;
	const grad = new B.DynamicTexture(
		"sky",
		{ width: 32, height: 512 },
		scene,
		false,
	);
	const ctx = grad.getContext(),
		gradient = ctx.createLinearGradient(0, 0, 0, 512);
	gradient.addColorStop(0, "#274782");
	gradient.addColorStop(0.39, "#83b7dd");
	gradient.addColorStop(0.49, "#ffc69f");
	gradient.addColorStop(1, "#ffba8a");
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, 32, 512);
	grad.update();
	skyMat.emissiveTexture = grad;
	sky.material = skyMat;
	const ambient = new B.HemisphericLight("sky", new V(0, 1, 0), scene);
	ambient.intensity = 0.82;
	ambient.groundColor = new B.Color3(0.57, 0.5, 0.6);
	const sun = new B.DirectionalLight("sun", new V(-0.65, -1, 0.48), scene);
	sun.diffuse = new B.Color3(1, 0.8, 0.62);
	sun.intensity = 1.08;
	const ink = "#192437",
		white = "#fff2db",
		gold = "#ffbc44",
		glass = "#31516b",
		red = "#ee5032",
		mint = "#49ffe1";
	const batches = new Map<string, B.Mesh[]>(),
		materials = new Map<string, B.StandardMaterial>();
	function box(
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		d: number,
		color: string,
		parent?: B.TransformNode,
		round = false,
	) {
		const m = round
			? B.MeshBuilder.CreateCylinder(
					"round",
					{ diameter: 1, height: 1, tessellation: 16 },
					scene,
				)
			: B.MeshBuilder.CreateBox("block", {}, scene);
		m.position.set(x, y, z);
		m.scaling.set(w, h, d);
		let mat = materials.get(color);
		if (!mat) {
			mat = new B.StandardMaterial(color, scene);
			mat.diffuseColor = B.Color3.FromHexString(color);
			mat.specularColor = B.Color3.Black();
			if ([mint, gold, "#fffaca"].includes(color))
				mat.emissiveColor = mat.diffuseColor.scale(0.85);
			materials.set(color, mat);
		}
		m.material = mat;
		if (parent) m.parent = parent;
		else {
			if (!batches.has(color)) batches.set(color, []);
			batches.get(color)?.push(m);
		}
		return m;
	}
	function sign(x: number, y: number, z: number, name: string, rot = 0) {
		const plane = B.MeshBuilder.CreatePlane(
			name,
			{ width: 10, height: 1.8 },
			scene,
		);
		plane.position.set(x, y, z);
		plane.rotation.y = rot;
		const tex = new B.DynamicTexture(
			name,
			{ width: 768, height: 128 },
			scene,
			false,
		);
		tex.drawText(name, null, 89, "bold 68px Arial", "#fff5db", "#162335", true);
		const mat = new B.StandardMaterial(name, scene);
		mat.disableLighting = true;
		mat.emissiveTexture = tex;
		plane.material = mat;
	}
	box(0, -0.14, 0, 170, 0.25, 170, "#38404c");
	for (const a of [-40, 0, 40]) {
		for (let b = -76; b <= 76; b += 4) {
			if (Math.abs(b % 40) < 8) continue;
			for (const offset of [-0.14, 0.14]) {
				box(a + offset, 0, b, 0.09, 0.02, 3.95, "#eaa65e");
				box(b, 0, a + offset, 3.95, 0.02, 0.09, "#eaa65e");
			}
			for (const s of [-1, 1]) {
				box(a + s * 5.7, 0, b, 0.13, 0.02, 3.96, white);
				box(b, 0, a + s * 5.7, 3.96, 0.02, 0.13, white);
			}
		}
		for (const b of [-40, 0, 40])
			for (let j = -5; j <= 5; j++)
				for (const s of [-1, 1]) {
					box(a + j, 0.012, b + s * 6, 0.52, 0.02, 1.6, white);
					box(a + s * 6, 0.012, b + j, 1.6, 0.02, 0.52, white);
				}
	}
	for (const x of [-60, -20, 20, 60])
		for (const z of [-60, -20, 20, 60]) {
			const i = district(x, z),
				sx = Math.sign(x),
				sz = Math.sign(z);
			const base = ["#de7757", "#ac5942", "#6796ad", "#565267"][i];
			box(x, 0.08, z, 28, 0.2, 28, "#c6b4a6");
			for (const u of [-1, 1])
				for (const v of [-1, 1]) {
					const a = x + 6 * u,
						b = z + 6 * v;
					const floors =
						(i < 2 ? 2 : 6) +
						(Math.abs(x * 3 + z + u * 9 + v * 5) % (i < 2 ? 3 : 8));
					const h = floors * 3.35;
					const villa = x === -20 && z === 20 && u === 1;
					const height = villa ? 7 : h;
					box(a, height / 2, b, 11.9, height, 11.9, villa ? "#ffdeb3" : base);
					for (let j = 0; j < (villa ? 2 : floors); j++) {
						const y = 1.9 + j * 3.35;
						box(
							a,
							y,
							b,
							12,
							i < 2 ? 1.95 : 2.78,
							12,
							i === 2 ? "#386285" : glass,
						);
						box(a, y + 1.1, b, 12.35, 0.18, 12.35, i === 2 ? mint : white);
						for (let k = -4; k <= 4; k += 2) {
							box(
								a + k,
								y,
								b,
								i < 2 ? 0.6 : 0.12,
								2.9,
								12.1,
								i < 2 ? base : ink,
							);
							box(
								a,
								y,
								b + k,
								12.1,
								2.9,
								i < 2 ? 0.6 : 0.12,
								i < 2 ? base : ink,
							);
						}
						if (j % 3 === 1) box(a + 2, y, b, 1.7, 1.7, 12.05, "#fffaca");
					}
					box(a, height, b, 12.5, 0.38, 12.5, white);
					if (i === 0 && !villa) {
						box(a, height + 1, b, 5, 2, 5, base, undefined, true);
						box(a, height + 2.3, b, 3, 0.9, 3, white, undefined, true);
						box(a, height + 3, b, 0.3, 1.5, 0.3, gold);
					}
					if (i >= 2) {
						box(a, height + 1, b, 7, 2, 7, ink);
						box(a, height + 4, b, 0.2, 7, 0.2, gold);
					}
				}
			if (Math.abs(x) === 20 && Math.abs(z) === 20) {
				sign(x, 4.3, sz * 7.65, brands[i], sz < 0 ? Math.PI : 0);
				box(x, 3.2, sz * 7.55, 11, 0.13, 1, mint);
				box(x, 1.6, sz * 7.84, 3, 3, 0.2, ink);
			}
			for (const n of [-1, 1]) {
				const a = x + n * 12,
					b = z - sz * 12;
				box(a, 2.8, b, 0.16, 5.6, 0.16, ink);
				box(a, 5.6, b, 1, 0.34, 1, "#fffaca");
				const t = x - sx * 12;
				box(t, 1.9, z + n * 7, 0.38, 3.8, 0.38, "#704738", undefined, true);
				for (let j = 0; j < 3; j++)
					box(
						t,
						3.6 + j * 0.86,
						z + n * 7,
						3.3 - j * 0.7,
						1.5,
						3.3 - j * 0.7,
						j === 0 ? "#235449" : "#478065",
						undefined,
						true,
					);
			}
		}
	sign(-7.6, 4.5, 20, "01   /   HOME", -Math.PI / 2);
	box(-7.75, 1.6, 20, 0.45, 3.2, 3, "#774431");
	for (const s of [-1, 1])
		for (let i = -8; i <= 8; i++) {
			const height = 12 + (((i + 9) * 17) % 43);
			for (const [a, b] of [
				[i * 11, s * 94],
				[s * 94, i * 11],
			]) {
				box(a, height / 2, b, 10, height, 10, glass);
				for (let h = 2; h < height; h += 4)
					box(a, h, b, 10.1, 0.52, 10.1, "#ffcc89");
				box(a, height + 2, b, 0.22, 5, 0.22, ink);
			}
		}
	const models = [red, "#287df4", gold].map((c, i) => coupe(scene, c, i));
	const cars = models.map((m) => m.root);
	cars[0].position.set(2.8, 0, 0);
	cars[1].position.set(-3, 0, 0);
	cars[2].position.set(43, 0, 21);
	const { root: avatar, pose } = human(scene, "#ee6831", look() ?? 0);
	const walkers = Array.from({ length: low ? 6 : 16 }, (_, i) =>
		human(
			scene,
			["#3b687f", "#782850", "#e2ae43", "#228878"][i % 4],
			(i + 1) % (low ? 3 : 6),
		),
	);
	const room = new B.TransformNode("loft", scene);
	room.position.y = 120;
	const furniture = (
		x: number,
		y: number,
		z: number,
		w: number,
		h: number,
		d: number,
		c: string,
	) => box(x, y, z, w, h, d, c, room);
	furniture(0, 0, 0, 14, 0.15, 12, "#ce986c");
	furniture(0, 2, 6, 14, 4, 0.2, white);
	furniture(0, 0.1, 0, 6, 0.05, 4, "#2a7874");
	for (const s of [-1, 1]) {
		furniture(s * 7, 2, 0, 0.2, 4, 12, white);
		furniture(4 * s, 2, 5.8, 4, 2, 0.1, glass);
	}
	furniture(-4, 0.52, 3, 4, 0.9, 2, "#b74932");
	furniture(-4, 1.2, 4, 4, 1, 0.4, "#b74932");
	furniture(4, 0.45, 3, 4, 0.75, 3, white);
	furniture(4, 0.9, 3, 4, 0.16, 2, glass);
	const lounge = room.getChildMeshes().slice(-4);
	furniture(0, 2.4, 5.8, 3, 2, 0.12, red);
	const bedroom = [
		furniture(0, 0.55, 3.5, 4, 1, 4, white),
		furniture(0, 1.12, 3, 4, 0.2, 3, "#386285"),
		furniture(-1, 1.2, 5.1, 1.7, 0.3, 0.75, white),
		furniture(1, 1.2, 5.1, 1.7, 0.3, 0.75, white),
		furniture(5, 1.6, 3, 2, 3.2, 1.4, "#704738"),
	];
	const ring = B.MeshBuilder.CreateTorus(
		"checkpoint",
		{ diameter: 5, thickness: 0.27, tessellation: 40 },
		scene,
	);
	ring.material = materials.get(mint) ?? null;
	for (const list of batches.values()) B.Mesh.MergeMeshes(list, true, true);
	let car = 0,
		x = 2.8,
		z = 0,
		yaw = 0,
		speed = 0,
		mission = 0,
		step = 0,
		inside = 0,
		orbit = 0,
		elapsed = 0,
		clock = 0,
		best = 0;
	const keys = new Set<string>();
	const nearest = () =>
		cars.findIndex((c) => distance(x, z, [c.position.x, c.position.z]) < 3.6);
	const store = () => stops.findIndex((p) => distance(x, z, p) < 4);
	function down(e: KeyboardEvent) {
		if (document.querySelector("dialog[open]")) return;
		const k = e.key.toLowerCase();
		keys.add(k);
		if (e.repeat) return;
		if (/^[1-5]$/.test(k) && !step && !elapsed) {
			[x, z] = [...stops, home][Number(k) - 1];
			car = -1;
			inside = orbit = speed = 0;
			yaw = k === "5" ? -Math.PI / 2 : z > 0 ? 0 : Math.PI;
		}
		if (k === "m") {
			mission = 1 - mission;
			step = 0;
			elapsed = 0;
		}
		if (k === "r") {
			inside = 0;
			car = 0;
			x = 2.8;
			z = 0;
			yaw = orbit = speed = 0;
			step = 0;
			elapsed = 0;
		}
		if (k === "f" && !inside) {
			if (car >= 0) {
				const spots = [1, -1].map((s) => [
					x + s * 1.8 * Math.cos(yaw),
					z - s * 1.8 * Math.sin(yaw),
				]);
				const spot = spots.find(([a, b]) => clearRoad(a, b, 0.4));
				if (spot) {
					[x, z] = spot;
					car = -1;
					speed = 0;
				}
			} else {
				car = nearest();
				if (car >= 0) {
					const c = cars[car];
					x = c.position.x;
					z = c.position.z;
					yaw = c.rotation.y;
				}
			}
			orbit = 0;
		}
		if (k === "h" && (inside || distance(x, z, home) < 4)) {
			if (inside) {
				inside = 0;
				x = -5;
				z = 20;
			} else {
				inside = 1;
				car = -1;
				x = z = 0;
				speed = 0;
			}
			yaw = orbit = 0;
		}
		if (k === "u" && inside) inside = 3 - inside;
		if (k === "e" && !inside && store() >= 0) open(store());
	}
	const phone = (e: Event) => {
		const value = (e as CustomEvent<string>).detail;
		if (car >= 0 && /^#[a-f0-9]{6}$/i.test(value))
			models[car].enamel.diffuseColor = B.Color3.FromHexString(value);
		if (value === "route") {
			mission = 1 - mission;
			step = elapsed = 0;
		}
		if (value === "home") {
			car = -1;
			inside = 1;
			x = z = speed = yaw = orbit = 0;
			step = elapsed = 0;
		}
	};
	canvas.addEventListener("phone", phone);
	const up = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
	const blur = () => {
		keys.clear();
		speed = 0;
	};
	const resize = () => engine.resize();
	engine.setHardwareScalingLevel(low ? 1.7 : 1);
	window.addEventListener("keydown", down);
	window.addEventListener("keyup", up);
	window.addEventListener("blur", blur);
	window.addEventListener("resize", resize);
	canvas.onpointermove = (e) => {
		if (e.buttons === 1) orbit += e.movementX * 0.006;
	};
	engine.runRenderLoop(() => {
		if (document.querySelector("dialog[open]")) return;
		const dt = Math.min(0.08, engine.getDeltaTime() / 1000);
		clock += dt;
		const axis = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
		const f = axis("w", "arrowup") - axis("s", "arrowdown"),
			r = axis("d", "arrowright") - axis("a", "arrowleft");
		const driving = car >= 0;
		if (driving) {
			speed =
				Math.max(-9, Math.min(26, speed + f * dt * 16)) *
				Math.exp(-dt * (keys.has(" ") ? 8 : f ? 0.12 : 1.6));
			yaw += r * dt * 1.9 * Math.min(1, Math.abs(speed) / 3) * Math.sign(speed);
			if (f) orbit *= Math.exp(-4 * dt);
		} else {
			yaw += orbit;
			orbit = 0;
			speed = 0;
		}
		const forward = driving ? speed : f * 6,
			side = driving ? 0 : r * 6;
		const nx = x + dt * (Math.sin(yaw) * forward + Math.cos(yaw) * side),
			nz = z + dt * (Math.cos(yaw) * forward - Math.sin(yaw) * side);
		if (inside) {
			x = Math.max(-6, Math.min(6, nx));
			z = Math.max(-4, Math.min(4, nz));
		} else if (
			clearRoad(nx, nz, driving ? 2.35 : 0.4) &&
			cars.every(
				(c, i) =>
					i === car ||
					distance(nx, nz, [c.position.x, c.position.z]) > (driving ? 4 : 1.25),
			)
		) {
			x = nx;
			z = nz;
		} else speed = 0;
		if (driving) {
			cars[car].position.set(x, 0, z);
			cars[car].rotation.y = yaw;
		}
		avatar.setEnabled(!driving);
		avatar.position.set(x, inside ? 120.1 : 0, z);
		avatar.rotation.y = yaw + (f || r ? Math.atan2(r, f) : 0);
		if (!driving) pose(!!(f || r), false, false, look() ?? 0, true);
		if (driving)
			for (const wheel of models[car].wheels)
				wheel.rotation.x += (speed * dt) / 0.39;
		walkers.forEach(({ root, pose }, i) => {
			const side = i % 2 ? 1 : -1;
			const lane = (Math.floor(i / 4) % 2 ? 40 : 0) * (i % 4 < 2 ? 1 : -1);
			const phase =
				(clock * (0.12 + (i % 3) * 0.015) + i * 2.7) % (Math.PI * 2);
			const a = lane + side * 6.65,
				b = (i % 4 < 2 ? 20 : -20) + 10 * Math.sin(phase);
			const horizontal = i >= 8;
			root.position.set(horizontal ? b : a, 0.19, horizontal ? a : b);
			root.rotation.y =
				(horizontal ? Math.PI / 2 : 0) + (Math.cos(phase) > 0 ? 0 : Math.PI);
			const visible =
				!inside && Math.hypot(root.position.x - x, root.position.z - z) < 43;
			root.setEnabled(visible);
			if (visible) pose(Math.abs(Math.cos(phase)) > 0.08);
		});
		room.setEnabled(!!inside);
		for (const mesh of lounge) mesh.setEnabled(inside === 1);
		for (const mesh of bedroom) mesh.setEnabled(inside === 2);
		const route = routes[mission];
		if (!inside && step < route.points.length) {
			if (elapsed || f || r) elapsed += dt;
			if (distance(x, z, route.points[step]) < 3.8 && (mission || driving)) {
				step++;
				if (
					step === route.points.length &&
					(!best || elapsed < best) &&
					!mission
				)
					best = elapsed;
			}
		}
		const target = route.points[step] ?? [];
		ring.setEnabled(!inside && !!target.length);
		if (target.length)
			ring.position.set(target[0], 0.24 + 0.1 * Math.sin(clock * 3), target[1]);
		const angle = yaw + orbit,
			s = Math.sin(angle),
			c = Math.cos(angle);
		let d = driving ? 9 : 3.25;
		while (!inside && d > 1 && !clearRoad(x - s * d, z - c * d, 0.3)) d -= 0.25;
		camera.position.set(
			x - s * d,
			inside ? 125 : driving ? 1.7 + d * 0.27 : 1.72,
			z - c * d,
		);
		camera.setTarget(new V(x + s * 3, inside ? 120.6 : 1.12, z + c * 3));
		sky.position.copyFrom(camera.position);
		if (Math.floor(clock * 12) !== Math.floor((clock - dt) * 12)) {
			const action = inside
				? "U · Change floor   H · Leave"
				: store() >= 0
					? `E · ${brands[store()]}`
					: distance(x, z, home) < 4
						? "H · Enter home"
						: driving
							? "F · Exit car"
							: nearest() >= 0
								? "F · Drive"
								: "On foot";
			show({
				x,
				z,
				angle,
				inside,
				car,
				target,
				place: inside ? `Home / floor ${inside}` : districts[district(x, z)],
				speed: Math.round(Math.abs(speed) * 3.6),
				action,
				goal:
					route.title +
					"  " +
					step +
					"/" +
					route.points.length +
					" · " +
					(target.length
						? `${Math.ceil(distance(x, z, target))} m`
						: "Complete! R to replay") +
					" · " +
					elapsed.toFixed(1) +
					"s" +
					(best && !mission ? `  PB ${best.toFixed(1)}` : ""),
			});
		}
		scene.render();
	});
	return () => {
		window.removeEventListener("keydown", down);
		window.removeEventListener("keyup", up);
		window.removeEventListener("blur", blur);
		window.removeEventListener("resize", resize);
		canvas.removeEventListener("phone", phone);
		engine.dispose();
	};
}
