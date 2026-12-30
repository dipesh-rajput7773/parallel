import * as B from "babylonjs";
import { lamps } from "../../packages/contracts/city.ts";
import { material, type Tools } from "./realism";

const W = 2048,
	H = 1792;
/** Fictional shop names, four to a district. */
const names = [
	["शर्मा मिष्ठान", "#a3271c", "#ffe9b8"],
	["राजस्थान साड़ी घर", "#7b1f4b", "#ffd9e6"],
	["Gulab Attar", "#e7c36a", "#4a1f12"],
	["नमकीन भंडार", "#e36a1b", "#fff6dc"],
	["गुप्ता मेडिकल ✚", "#f4f6f3", "#12804a"],
	["Old City Books", "#1f3f35", "#f0e2b9"],
	["दिल्ली टेलर्स", "#17336b", "#ffffff"],
	["Raju Mobile Repair", "#ffd22e", "#b3141b"],
	["مخبز النور · Al Noor", "#0f5c55", "#f7e6b0"],
	["Desert Rose Café", "#3a241c", "#ffcfa0"],
	["ذهب · Gold House", "#14110c", "#f2c14b"],
	["Marina Optics", "#e9f2f7", "#175a86"],
	["CORNER DELI 24h", "#c21f2b", "#ffffff"],
	["Laundromat", "#1769a8", "#ffffff"],
	["PIZZA by the slice", "#17803d", "#fff3d2"],
	["Hudson Records", "#191919", "#ff7a3c"],
];
const blades = [
	["चाय", "#c4321f", "#fff1c9"],
	["HOTEL", "#152a5c", "#ffd76a"],
	["قهوة", "#0f5c55", "#ffe9b0"],
	["OPEN", "#1a1a1d", "#57e3ff"],
];
type Rect = [number, number, number, number];
const sign = (k: number): Rect => [
	(k % 4) * 512,
	Math.floor(k / 4) * 128,
	512,
	128,
];
const front = (k: number): Rect => [
	(k % 4) * 512,
	512 + Math.floor(k / 4) * 384,
	512,
	384,
];
const hoarding = (k: number): Rect => [k * 768, 1280, 768, 512];
const blade = (k: number): Rect => [1536 + k * 128, 1280, 128, 512];
function paint(c: CanvasRenderingContext2D) {
	let seed = 11;
	const next = () => {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	};
	c.textAlign = "center";
	c.textBaseline = "middle";
	const write = (text: string, size: number, room: number) => {
		c.font = `700 ${size}px "Nirmala UI", "Segoe UI", sans-serif`;
		const wide = c.measureText(text).width;
		if (wide > room)
			c.font = `700 ${(size * room) / wide}px "Nirmala UI", "Segoe UI", sans-serif`;
	};
	names.forEach(([text, back, ink], k) => {
		const [x, y, w, h] = sign(k);
		c.fillStyle = back;
		c.fillRect(x, y, w, h);
		c.strokeStyle = ink;
		c.lineWidth = 5;
		c.strokeRect(x + 9, y + 9, w - 18, h - 18);
		c.fillStyle = ink;
		write(text, 68, w - 60);
		c.fillText(text, x + w / 2, y + h / 2 + 3);
	});
	// Six lit interiors and two closed shutters.
	const tones = [
		["#ffe2a8", "#c9924e"],
		["#ffd995", "#b8713a"],
		["#ffe6cf", "#b77f86"],
		["#f2fbf4", "#9cc3ae"],
		["#dcecff", "#7f9cc4"],
		["#fff0cf", "#a99a78"],
	];
	for (let k = 0; k < 8; k++) {
		const [x, y, w, h] = front(k);
		if (k > 5) {
			for (let r = 0; r < h; r += 12) {
				const t = 82 + 26 * ((r / 12) % 2) + next() * 8;
				c.fillStyle =
					k === 6
						? `rgb(${t},${t + 4},${t + 9})`
						: `rgb(${t * 0.5},${t * 0.85},${t})`;
				c.fillRect(x, y + r, w, 12);
			}
			c.fillStyle = "#26282b";
			c.fillRect(x, y, w, 26);
			c.fillRect(x + w / 2 - 34, y + h - 40, 68, 12);
			for (let n = 0; n < 5; n++) {
				c.fillStyle = ["#d7c9a3", "#b9d0d8", "#e0b6a0"][n % 3];
				c.fillRect(x + 40 + next() * 380, y + 120 + next() * 150, 38, 52);
			}
			continue;
		}
		const g = c.createLinearGradient(0, y, 0, y + h);
		g.addColorStop(0, tones[k][0]);
		g.addColorStop(1, tones[k][1]);
		c.fillStyle = g;
		c.fillRect(x, y, w, h);
		for (let r = 0; r < 4; r++) {
			const shelf = y + 96 + r * 58;
			for (let a = x + 16; a < x + w - 20; ) {
				const wide = 10 + next() * 20,
					tall = 18 + next() * 28;
				const hue = [28, 14, next() * 360, 140, 210, 40][k];
				c.fillStyle = `hsl(${hue + next() * 50} ${45 + next() * 35}% ${28 + next() * 42}%)`;
				c.fillRect(a, shelf - tall, wide, tall);
				a += wide + 3;
			}
			c.fillStyle = "#4a3524";
			c.fillRect(x + 8, shelf, w - 16, 6);
		}
		// Counter, shopkeeper and strip lights.
		c.fillStyle = "#2c211b";
		c.beginPath();
		c.ellipse(x + 330, y + 196, 19, 24, 0, 0, 7);
		c.fill();
		c.fillStyle = [
			"#7a2f2a",
			"#e8e2d4",
			"#345f7a",
			"#f4f4f4",
			"#26304a",
			"#6c7a3e",
		][k];
		c.fillRect(x + 294, y + 218, 72, 100);
		c.fillStyle = "#5b4230";
		c.fillRect(x + 200, y + 280, w - 216, h - 280);
		c.fillStyle = "#ffffff66";
		c.fillRect(x + 212, y + 292, w - 240, 44);
		c.fillStyle = "#fffef4";
		c.fillRect(x + 60, y + 34, 150, 9);
		c.fillRect(x + 300, y + 34, 150, 9);
		c.fillStyle = "#23262a";
		for (const a of [0, 170, w - 12]) c.fillRect(x + a, y, 12, h);
		c.fillRect(x, y, w, 14);
		c.fillRect(x, y + h - 14, w, 14);
	}
	const boards = [
		["चाय पियो,", "मस्त जियो", "#b3361c", "#ffe9b5", "#f0a03c"],
		["Sky Café", "a seat in every square", "#10294d", "#ffffff", "#3bb7a4"],
	];
	boards.forEach(([big, small, back, ink, accent], k) => {
		const [x, y, w, h] = hoarding(k);
		c.fillStyle = back;
		c.fillRect(x, y, w, h);
		c.fillStyle = accent;
		c.beginPath();
		c.arc(x + w - 150, y + h - 130, 190, 0, 7);
		c.fill();
		c.fillStyle = "#fff7ea";
		c.beginPath();
		c.moveTo(x + w - 240, y + h - 210);
		c.lineTo(x + w - 70, y + h - 210);
		c.lineTo(x + w - 100, y + h - 50);
		c.lineTo(x + w - 210, y + h - 50);
		c.fill();
		c.fillStyle = "#8c4a22";
		c.fillRect(x + w - 232, y + h - 200, 154, 16);
		c.fillStyle = ink;
		c.textAlign = "left";
		write(big, 124, 640);
		c.fillText(big, x + 44, y + 120);
		write(small, k ? 54 : 124, 520);
		c.fillText(small, x + 44, y + (k ? 220 : 260));
		c.textAlign = "center";
	});
	blades.forEach(([text, back, ink], k) => {
		const [x, y, w, h] = blade(k);
		c.fillStyle = back;
		c.fillRect(x, y, w, h);
		c.strokeStyle = ink;
		c.lineWidth = 6;
		c.strokeRect(x + 7, y + 7, w - 14, h - 14);
		c.save();
		c.translate(x + w / 2, y + h / 2);
		c.rotate(Math.PI / 2);
		c.fillStyle = ink;
		write(text, 92, h - 70);
		c.fillText(text, 0, 5);
		c.restore();
	});
}
/** Flat pictures collected into one mesh. */
export function sheet(width = W, height = H) {
	const p: number[] = [],
		n: number[] = [],
		uv: number[] = [],
		ix: number[] = [];
	return {
		/** Adds a panel facing along the given axis. */
		add(
			[x, y, z]: number[],
			[nx, nz]: number[],
			w: number,
			h: number,
			[left, top, wide, tall]: Rect,
		) {
			const first = p.length / 3;
			for (const [a, b] of [
				[-1, -1],
				[1, -1],
				[1, 1],
				[-1, 1],
			]) {
				p.push(x - (nz * a * w) / 2, y + (b * h) / 2, z + (nx * a * w) / 2);
				n.push(nx, 0, nz);
				uv.push(
					(left + 3 + ((a + 1) / 2) * (wide - 6)) / width,
					1 - (top + 3 + ((1 - b) / 2) * (tall - 6)) / height,
				);
			}
			ix.push(first, first + 1, first + 2, first, first + 2, first + 3);
		},
		/** Adds a patch lying on the ground. */
		lay(x: number, y: number, z: number, w: number, d: number) {
			const first = p.length / 3;
			for (const [a, b] of [
				[0, 0],
				[1, 0],
				[1, 1],
				[0, 1],
			]) {
				p.push(x + (a - 0.5) * w, y, z + (b - 0.5) * d);
				n.push(0, 1, 0);
				uv.push(a, b);
			}
			ix.push(first, first + 1, first + 2, first, first + 2, first + 3);
		},
		mesh(scene: B.Scene, name: string, mat: B.Material) {
			const mesh = new B.Mesh(`no-shadow ${name}`, scene),
				data = new B.VertexData();
			data.positions = p;
			data.normals = n;
			data.uvs = uv;
			data.indices = ix;
			data.applyToMesh(mesh);
			mesh.material = mat;
			mesh.isPickable = false;
			return mesh;
		},
	};
}
/** Shops, signs, wires, signals and lamp light for the city streets. */
export function street(scene: B.Scene, town: Tools) {
	const bright = sheet(),
		dull = sheet(),
		pools = sheet();
	const dark = material(scene, "smooth", "#24272b"),
		bulb = material(scene, "lamp", "#ffd08a");
	const wires: B.Vector3[][] = [];
	function wire(a: number[], b: number[], sag: number) {
		wires.push(
			Array.from({ length: 9 }, (_, i) => {
				const t = i / 8;
				return new B.Vector3(
					a[0] + (b[0] - a[0]) * t,
					a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t),
					a[2] + (b[2] - a[2]) * t,
				);
			}),
		);
	}
	// Overhead lines run from lamp to lamp.
	lamps.forEach((a, i) => {
		for (const b of lamps.slice(i + 1)) {
			const gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
			if (gap > 27) continue;
			for (const k of [0, 1, 2])
				wire(
					[a[0], 5.45 - k * 0.22, a[1]],
					[b[0], 5.45 - k * 0.22, b[1]],
					0.35 + k * 0.17 + (i % 3) * 0.08,
				);
		}
	});
	for (const [x, z] of lamps) {
		const toward = Math.sign(40 * Math.round(x / 40) - x);
		pools.lay(x + toward * 1.2, 0.235, z, 13, 13);
	}
	// Strings of bulbs over the old town's main street.
	for (const z of [13, 18.5, 24, 29.5]) {
		wire([-8, 5.6, z], [8, 5.6, z], 0.9);
		for (let k = 1; k < 16; k++) {
			const t = k / 16;
			town.ball(
				[-8 + 16 * t, 5.52 - 3.6 * t * (1 - t), z],
				[0.13, 0.17, 0.13],
				bulb,
			);
		}
	}
	// One signal head for each approach, on the far right corner.
	const lenses = [0, 1].map(() =>
		["#ff2b1c", "#ffb020", "#27e07a"].map((hex) => {
			const m = new B.PBRMaterial(`signal ${hex}`, scene);
			const color = B.Color3.FromHexString(hex).toLinearSpace();
			m.albedoColor = color.scale(0.12);
			m.metallic = 0;
			m.roughness = 0.4;
			return { m, color, spots: [] as number[][] };
		}),
	);
	for (const a of [-40, 0, 40])
		for (const b of [-40, 0, 40])
			for (const [u, v, nx, nz] of [
				[1, 1, 0, -1],
				[-1, -1, 0, 1],
				[1, -1, -1, 0],
				[-1, 1, 1, 0],
			]) {
				const x = a + u * 6.7,
					z = b + v * 6.7;
				town.tube([x, 1.75, z], [0.13, 3.3, 0.13], dark, undefined, 1, 8);
				town.box([x, 3.55, z], [0.3, 0.98, 0.3], dark);
				for (const k of [0, 1, 2]) {
					const y = 3.86 - k * 0.3;
					lenses[nx ? 1 : 0][k].spots.push([x + nx * 0.14, y, z + nz * 0.14]);
					town.box(
						[x + nx * 0.22, y + 0.12, z + nz * 0.22],
						[nx ? 0.2 : 0.24, 0.02, nz ? 0.2 : 0.24],
						dark,
					);
				}
				// Stop line for that approach.
				if (nz)
					town.box(
						[a + u * 2.9, 0, b - v * 7.3],
						[5.2, 0.024, 0.32],
						material(scene, "paint", "#dcd8cc"),
					);
				else
					town.box(
						[a - u * 7.3, 0, b + v * 2.9],
						[0.32, 0.024, 5.2],
						material(scene, "paint", "#dcd8cc"),
					);
			}
	const pictures = new B.DynamicTexture(
		"shop art",
		{ width: W, height: H },
		scene,
		true,
	);
	pictures.anisotropicFilteringLevel = 8;
	paint(pictures.getContext() as CanvasRenderingContext2D);
	pictures.update();
	const picture = (name: string, glows: boolean) => {
		const m = new B.PBRMaterial(name, scene);
		m.albedoTexture = pictures;
		if (glows) m.emissiveTexture = pictures;
		m.metallic = 0;
		m.roughness = 0.5;
		m.backFaceCulling = false;
		return m;
	};
	const lit = picture("lit shops", true),
		unlit = picture("closed shops", false);
	/** Soft light added over the ground. The texture carries the colour. */
	const spill = (name: string, [r, g, b]: number[]) => {
		const soft = new B.DynamicTexture(name, 128, scene, true),
			c = soft.getContext() as CanvasRenderingContext2D,
			fade = c.createRadialGradient(64, 64, 0, 64, 64, 63);
		for (let k = 0; k <= 10; k++) {
			const v = (1 - k / 10) ** 2;
			fade.addColorStop(k / 10, `rgb(${r * v},${g * v},${b * v})`);
		}
		c.fillStyle = fade;
		c.fillRect(0, 0, 128, 128);
		soft.update();
		const m = new B.StandardMaterial(name, scene);
		m.emissiveTexture = soft;
		m.diffuseColor = m.specularColor = B.Color3.Black();
		m.disableLighting = true;
		m.alphaMode = B.Constants.ALPHA_ADD;
		m.alpha = 0.99;
		m.zOffset = -2;
		m.fogEnabled = false;
		m.backFaceCulling = false;
		return { m, soft };
	};
	const warm = spill("street light", [255, 168, 84]),
		beam = spill("headlight", [214, 226, 255]);
	const ray = sheet();
	ray.lay(0, 0.05, 6.4, 5.4, 11);
	for (const s of [-1, 1])
		ray.add([s * 0.62, 0.7, 2.42], [0, 1], 0.75, 0.6, [-3, -3, W + 6, H + 6]);
	const source = ray.mesh(scene, "beam", beam.m);
	source.setEnabled(false);
	const beams: { b: B.InstancedMesh; on: () => boolean }[] = [];
	let night = 0,
		pool: B.Mesh | undefined,
		clock = 0;
	return {
		/** Fills one street-facing wall with shops. */
		dress(
			cx: number,
			cz: number,
			axis: "x" | "z",
			s: number,
			area: number,
			pick: number,
			free: (along: number) => boolean,
		) {
			const spot = (along: number, y: number, out: number) =>
				axis === "x"
					? [cx + s * (5.95 + out), y, cz + along]
					: [cx + along, y, cz + s * (5.95 + out)];
			const facing = axis === "x" ? [s, 0] : [0, s];
			[-4, 0, 4].forEach((along, k) => {
				if (!free(along)) return;
				const shop = (pick + k * 3 + (axis === "x" ? 1 : 0)) % 8,
					name = area * 4 + ((pick + k + (axis === "x" ? 2 : 0)) % 4);
				const open = shop < 6;
				(open ? bright : dull).add(
					spot(along, 1.42, 0.42),
					facing,
					3.5,
					2.4,
					front(shop),
				);
				const back = spot(along, 3.72, 0.4);
				town.box(
					back,
					axis === "x" ? [0.16, 0.94, 3.7] : [3.7, 0.94, 0.16],
					dark,
				);
				(open ? bright : dull).add(
					spot(along, 3.72, 0.5),
					facing,
					3.6,
					0.86,
					sign(name),
				);
				if (open) {
					const [x, , z] = spot(along, 0, 1.7);
					pools.lay(x, 0.23, z, axis === "x" ? 5 : 5.5, axis === "x" ? 5.5 : 5);
				}
				if ((pick + k) % 3 === 0) {
					const [x, y, z] = spot(along + 1.95, 5.6, 0.85);
					town.box(
						[x, y, z],
						axis === "x" ? [0.72, 2.6, 0.12] : [0.12, 2.6, 0.72],
						dark,
					);
					for (const side of [-1, 1])
						bright.add(
							axis === "x" ? [x, y, z + side * 0.07] : [x + side * 0.07, y, z],
							axis === "x" ? [0, side] : [side, 0],
							0.66,
							2.5,
							blade(area),
						);
				}
			});
		},
		/** Puts an advertisement on a roof. */
		advertise(
			x: number,
			y: number,
			z: number,
			facing: number[],
			which: number,
		) {
			const [nx, nz] = facing;
			for (const k of [-3, 0, 3])
				town.box(
					[x + Math.abs(nz) * k, y + 1.4, z + Math.abs(nx) * k],
					[0.12, 2.8, 0.12],
					dark,
				);
			town.box([x, y + 3.6, z], nx ? [0.2, 5, 7.4] : [7.4, 5, 0.2], dark);
			bright.add(
				[x + nx * 0.12, y + 3.6, z + nz * 0.12],
				facing,
				7.2,
				4.8,
				hoarding(which),
			);
		},
		/** Gives a vehicle a patch of light on the road ahead. */
		headlights(root: B.TransformNode, on: () => boolean) {
			const b = source.createInstance("no-shadow beam");
			b.parent = root;
			b.isPickable = false;
			b.setEnabled(false);
			beams.push({ b, on });
		},
		done() {
			for (const m of [
				bright.mesh(scene, "lit shops", lit),
				dull.mesh(scene, "closed shops", unlit),
			]) {
				m.receiveShadows = true;
				m.freezeWorldMatrix();
			}
			pool = pools.mesh(scene, "lamp light", warm.m);
			pool.freezeWorldMatrix();
			pool.setEnabled(false);
			const lines = B.MeshBuilder.CreateLineSystem(
				"no-shadow wires",
				{ lines: wires },
				scene,
			);
			lines.color = new B.Color3(0.05, 0.05, 0.055);
			lines.isPickable = false;
			lines.freezeWorldMatrix();
			for (const { m, spots } of lenses.flat()) {
				const parts = spots.map((at) => {
					const lens = B.MeshBuilder.CreateSphere(
						"lens",
						{ diameter: 0.21, segments: 5 },
						scene,
					);
					lens.position.fromArray(at);
					return lens;
				});
				const mesh = B.Mesh.MergeMeshes(parts, true);
				if (!mesh) continue;
				mesh.name = "no-shadow signal";
				mesh.material = m;
				mesh.isPickable = false;
			}
		},
		/** Night runs from 0 in daylight to 1. */
		evening(share: number) {
			night = share;
			const shine = 0.12 + 1.05 * night;
			lit.emissiveColor.set(shine, shine, shine);
			warm.soft.level = 1.1 * night;
			beam.soft.level = 0.95 * night;
			pool?.setEnabled(night > 0.05);
		},
		update(dt: number) {
			clock += dt;
			for (const { b, on } of beams) b.setEnabled(night > 0.05 && on());
			const t = clock % 24;
			lenses.forEach((set, k) => {
				const own = (t + k * 12) % 24;
				const show = own < 9 ? 2 : own < 11.5 ? 1 : 0;
				set.forEach(({ m, color }, i) => {
					color.scaleToRef(i === show ? 3 : 0.04, m.emissiveColor);
				});
			});
		},
	};
}
