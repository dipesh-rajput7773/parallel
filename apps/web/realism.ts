import * as B from "babylonjs";
import { budgets, plain, remember, settled } from "./detail";

export type Palette = {
	zenith: string;
	horizon: string;
	ground: string;
	sun: string;
	toSun: [number, number, number];
	sunPower: number;
	skyPower: number;
};
export const daylight: Palette = {
	zenith: "#4a6da8",
	horizon: "#b9c6d6",
	ground: "#7f7a6c",
	sun: "#fff0da",
	toSun: [0.5, 0.8, -0.46],
	sunPower: 6.2,
	skyPower: 1.7,
};

const SIZE = 512;
function random(seed: number) {
	let s = seed | 0;
	return () => {
		s = (s + 0x6d2b79f5) | 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const table = (() => {
	const next = random(7);
	return Float32Array.from({ length: 65536 }, next);
})();
const cell = (x: number, y: number, seed: number) =>
	table[((x * 73) ^ (y * 9277) ^ (seed * 3571)) & 65535];
function noise(u: number, v: number, period: number, seed: number) {
	const x = u * period,
		y = v * period,
		i = Math.floor(x),
		j = Math.floor(y);
	const a = x - i,
		b = y - j,
		s = a * a * (3 - 2 * a),
		t = b * b * (3 - 2 * b);
	const wrap = (n: number) => ((n % period) + period) % period;
	const x0 = wrap(i),
		x1 = wrap(i + 1),
		y0 = wrap(j),
		y1 = wrap(j + 1);
	const top = cell(x0, y0, seed) * (1 - s) + cell(x1, y0, seed) * s,
		low = cell(x0, y1, seed) * (1 - s) + cell(x1, y1, seed) * s;
	return top * (1 - t) + low * t;
}
const cloudy = (u: number, v: number, period: number, seed: number) =>
	noise(u, v, period, seed) * 0.5 +
	noise(u, v, period * 2, seed + 1) * 0.27 +
	noise(u, v, period * 4, seed + 2) * 0.15 +
	noise(u, v, period * 8, seed + 3) * 0.08;

// Each surface returns [tone, height]. Tone multiplies the material colour.
type Surface = {
	metres: number;
	bump: number;
	rough: number;
	at: (u: number, v: number) => [number, number];
};
const surfaces = {
	weather: {
		metres: 5,
		bump: 0.22,
		rough: 0.92,
		at: (u, v) => {
			const a = cloudy(u, v, 5, 21),
				b = cloudy(u, v, 40, 25);
			return [0.76 + 0.2 * a + 0.05 * b, a * 0.4 + b * 0.6];
		},
	},
	wood: {
		metres: 1.6,
		bump: 0.7,
		rough: 0.62,
		at: (u, v) => {
			const warp = noise(u, v, 4, 51) * 0.05;
			const grain = noise(u + warp, v * 0.06, 128, 52),
				ring = noise(u + warp, v * 0.12, 24, 53);
			return [0.6 + 0.2 * grain + 0.2 * ring, grain * 0.5 + ring * 0.5];
		},
	},
	fabric: {
		metres: 0.6,
		bump: 0.7,
		rough: 0.97,
		at: (u, v) => {
			const weave =
				0.5 +
				0.25 * Math.sin(u * Math.PI * 128) +
				0.25 * Math.sin(v * Math.PI * 128);
			return [0.78 + 0.12 * weave + 0.1 * cloudy(u, v, 6, 61), weave];
		},
	},
	paint: {
		metres: 1.6,
		bump: 0.4,
		rough: 0.72,
		at: (u, v) => {
			const worn = cloudy(u, v, 9, 71);
			return [worn < 0.3 ? 0.55 : 0.8 + 0.2 * worn, worn];
		},
	},
	/** Kerbs in alternating metre-long blocks of colour and black. */
	kerb: {
		metres: 2,
		bump: 0.25,
		rough: 0.85,
		at: (u, v) => {
			const worn = cloudy(u, v, 8, 81),
				on = (Math.floor(u * 2 + 0.5) + Math.floor(v * 2 + 0.5)) % 2;
			return [on ? 0.66 + 0.34 * worn : 0.06 + 0.1 * worn, worn];
		},
	},
	smooth: {
		metres: 3,
		bump: 0,
		rough: 0.42,
		at: () => [1, 0.5],
	},
} satisfies Record<string, Surface>;
/** Photographed surfaces: tile size in metres, roughness and relief strength. */
const scans = {
	plaster: [4.5, 0.93, 1],
	asphalt: [5.5, 0.9, 1],
	paving: [2.6, 0.8, 1],
	stone: [4.4, 0.9, 1],
	brick: [2.6, 0.92, 1],
	concrete: [4, 0.88, 1],
	planks: [1.5, 0.72, 1],
	bark: [1.6, 0.95, 1],
	field: [19, 0.97, 1],
	rock: [13, 0.93, 1.3],
	dirt: [4.2, 0.96, 1],
} satisfies Record<string, number[]>;
export type Kind =
	keyof typeof scans | keyof typeof surfaces | "glass" | "metal" | "lamp";

function upload(scene: B.Scene, data: Uint8Array, metres: number) {
	const tex = B.RawTexture.CreateRGBATexture(
		data,
		SIZE,
		SIZE,
		scene,
		true,
		false,
		B.Texture.TRILINEAR_SAMPLINGMODE,
	);
	tex.wrapU = tex.wrapV = B.Texture.WRAP_ADDRESSMODE;
	tex.anisotropicFilteringLevel = 8;
	tex.uScale = tex.vScale = 1 / metres;
	return tex;
}
function scan(scene: B.Scene, name: string, metres: number) {
	const tex = new B.Texture(`/scans/${name}.webp`, scene, {
		samplingMode: B.Texture.TRILINEAR_SAMPLINGMODE,
		onError: () => console.warn(`Surface ${name} unavailable`),
	});
	tex.anisotropicFilteringLevel = 8;
	tex.uScale = tex.vScale = 1 / metres;
	return tex;
}
const drawn = new Map<string, { tone: Uint8Array; relief: Uint8Array }>();
function draw(kind: keyof typeof surfaces) {
	const cached = drawn.get(kind);
	if (cached) return cached;
	const { at, bump } = surfaces[kind] as Surface;
	const tone = new Uint8Array(SIZE * SIZE * 4),
		relief = new Uint8Array(SIZE * SIZE * 4),
		height = new Float32Array(SIZE * SIZE);
	for (let y = 0; y < SIZE; y++)
		for (let x = 0; x < SIZE; x++) {
			const i = y * SIZE + x,
				[t, h] = at(x / SIZE, y / SIZE);
			height[i] = h;
			tone.fill(Math.min(255, t * 255), i * 4, i * 4 + 3);
			tone[i * 4 + 3] = 255;
		}
	const h = (x: number, y: number) =>
		height[((y + SIZE) % SIZE) * SIZE + ((x + SIZE) % SIZE)];
	for (let y = 0; y < SIZE; y++)
		for (let x = 0; x < SIZE; x++) {
			const i = (y * SIZE + x) * 4;
			const dx = (h(x - 1, y) - h(x + 1, y)) * bump * 2,
				dy = (h(x, y - 1) - h(x, y + 1)) * bump * 2,
				l = Math.hypot(dx, dy, 1);
			relief[i] = (dx / l) * 127 + 128;
			relief[i + 1] = (dy / l) * 127 + 128;
			relief[i + 2] = (1 / l) * 127 + 128;
			relief[i + 3] = 255;
		}
	const result = { tone, relief };
	drawn.set(kind, result);
	return result;
}

// Window cells are 2 m wide and one 3.35 m storey high, matching the city grid.
function windows(scene: B.Scene) {
	const next = random(19),
		pane = new Uint8Array(SIZE * SIZE * 4),
		glow = new Uint8Array(SIZE * SIZE * 4);
	const rooms = Array.from({ length: 64 }, () => ({
		blind: next() < 0.45 ? 0.15 + next() * 0.6 : 0,
		lit: next() < 0.42,
		tint: next(),
		shade: 0.6 + next() * 0.5,
	}));
	for (let y = 0; y < SIZE; y++)
		for (let x = 0; x < SIZE; x++) {
			const i = (y * SIZE + x) * 4,
				a = (x / SIZE) * 8,
				b = (y / SIZE) * 8;
			const room = rooms[Math.floor(b) * 8 + Math.floor(a)],
				up = b % 1;
			const frame = Math.min(a % 1, 1 - (a % 1)) < 0.035;
			const blind = up > 1 - room.blind;
			const slat = blind && y % 4 < 1 ? 0.82 : 1;
			const c = frame
				? [46, 48, 52]
				: blind
					? [150 * slat, 146 * slat, 134 * slat]
					: [54 * room.shade, 70 * room.shade, 82 * room.shade];
			pane.set([...c, 255], i);
			const l = room.lit && !frame ? (blind ? 0.75 : 0.45 + 0.4 * up) : 0;
			const tint =
				room.tint < 0.62
					? [255, 178, 98]
					: room.tint < 0.85
						? [255, 222, 176]
						: [176, 208, 255];
			glow.set([...tint.map((v) => v * l), 255], i);
		}
	const make = (data: Uint8Array) => {
		const tex = upload(scene, data, 16);
		tex.vScale = 1 / (8 * 3.35);
		return tex;
	};
	return { pane: make(pane), glow: make(glow) };
}

const library = new WeakMap<B.Scene, Map<string, B.PBRMaterial>>();
const textures = new WeakMap<B.Scene, Map<string, B.BaseTexture>>();
function shared<T extends B.BaseTexture>(
	scene: B.Scene,
	key: string,
	make: () => T,
) {
	let map = textures.get(scene);
	if (!map) {
		map = new Map();
		textures.set(scene, map);
	}
	const found = map.get(key) ?? make();
	map.set(key, found);
	return found as T;
}
export function material(scene: B.Scene, kind: Kind, hex: string) {
	let map = library.get(scene);
	if (!map) {
		map = new Map();
		library.set(scene, map);
	}
	const key = kind + hex,
		cached = map.get(key);
	if (cached) return cached;
	const m = new B.PBRMaterial(key, scene);
	const color = B.Color3.FromHexString(hex).toLinearSpace();
	m.albedoColor = color;
	m.metallic = 0;
	// This engine reads height as depth unless both axes are flipped.
	m.invertNormalMapX = m.invertNormalMapY = true;
	if (kind !== "glass" && kind !== "lamp") m.metadata = { kind, color };
	if (kind === "glass") {
		const { pane, glow } = windowSet(scene);
		m.albedoTexture = pane;
		m.emissiveTexture = glow;
		m.emissiveColor = new B.Color3(1, 1, 1);
		m.metallic = 0.5;
		m.roughness = 0.08;
	} else if (kind === "metal") {
		m.metallic = 0.85;
		m.roughness = 0.38;
	} else if (kind === "lamp") {
		m.emissiveColor = color.scale(2.6);
		m.roughness = 0.6;
	} else if (kind in scans) {
		const [metres, rough, relief] = scans[kind as keyof typeof scans];
		// Scans are stored around half brightness so any colour can tint them.
		m.albedoColor = color.scale(2);
		m.roughness = rough;
		m.albedoTexture = shared(scene, kind, () => scan(scene, kind, metres));
		m.bumpTexture = shared(scene, `${kind}-n`, () => {
			const t = scan(scene, `${kind}-n`, metres);
			t.level = relief;
			t.gammaSpace = false;
			return t;
		});
		m.ambientTexture = shared(scene, "weather", () =>
			upload(scene, draw("weather").tone, 41),
		);
		m.ambientTextureImpactOnAnalyticalLights = 1;
	} else {
		const { metres, rough, bump } = surfaces[kind as "wood"] as Surface;
		m.roughness = rough;
		if (bump) {
			m.albedoTexture = shared(scene, `${kind}-tone`, () =>
				upload(scene, draw(kind as "wood").tone, metres),
			);
			m.bumpTexture = shared(scene, `${kind}-relief`, () => {
				const t = upload(scene, draw(kind as "wood").relief, metres);
				t.gammaSpace = false;
				return t;
			});
			// Broad weathering at a different scale hides the texture repeat.
			m.ambientTexture = shared(scene, "weather", () =>
				upload(scene, draw("weather").tone, 41),
			);
			m.ambientTextureImpactOnAnalyticalLights = 1;
		}
	}
	map.set(key, m);
	return m;
}
/** Sets how strongly windows and lamps shine, from 0 by day to 1 at night. */
function shine(scene: B.Scene, night: number) {
	for (const [key, m] of library.get(scene) ?? []) {
		if (key.startsWith("glass")) m.emissiveColor.setAll(0.16 + 0.95 * night);
		else if (key.startsWith("lamp"))
			B.Color3.FromHexString(key.slice(4))
				.toLinearSpace()
				.scaleToRef(1.2 + 1.9 * night, m.emissiveColor);
	}
}
const glazing = new WeakMap<B.Scene, ReturnType<typeof windows>>();
function windowSet(scene: B.Scene) {
	const set = glazing.get(scene) ?? windows(scene);
	glazing.set(scene, set);
	return set;
}

type Turn = [number, number, number];
/** Collects static shapes into one mesh per material with metre-scaled UVs. */
export function builder(
	scene: B.Scene,
	parent?: B.TransformNode,
	{ cell = 0, casts = true } = {},
) {
	type Group = {
		mat: B.Material;
		c: number[];
		p: number[];
		n: number[];
		uv: number[];
		i: number[];
	};
	const outlines = new Map<string, Pick<Group, "p" | "n" | "i">>(),
		groups = new Map<string, Group>(),
		forms = new Map<string, B.VertexData>();
	const at = new B.Vector3(),
		dir = new B.Vector3();
	function add(
		form: B.VertexData,
		mat: B.Material,
		[x, y, z]: number[],
		[w, h, d]: number[],
		turn: Turn = [0, 0, 0],
		plain = form,
	) {
		// Colour travels with the vertices so every shade of a surface is one draw.
		const { kind, color } = (mat.metadata ?? {}) as {
			kind?: Kind;
			color?: B.Color3;
		};
		const tint = color ?? B.Color3.White();
		if (kind) mat = material(scene, kind, "#ffffff");
		// Splitting by area lets the camera and shadows skip distant blocks.
		const key = cell
			? `${mat.uniqueId}/${Math.floor(x / cell)}/${Math.floor(z / cell)}`
			: `${mat.uniqueId}`;
		let g = groups.get(key);
		if (!g) {
			g = { mat, c: [], p: [], n: [], uv: [], i: [] };
			groups.set(key, g);
		}
		const spin = B.Quaternion.FromEulerAngles(...turn),
			full = B.Matrix.Compose(
				new B.Vector3(w, h, d),
				spin,
				new B.Vector3(x, y, z),
			),
			rot = B.Matrix.Compose(
				new B.Vector3(1 / w, 1 / h, 1 / d),
				spin,
				B.Vector3.Zero(),
			);
		// Shadows only need outlines: one simple mesh an area, without small parts.
		const sizes = [w, h, d].sort((a, b) => b - a);
		if (cell && casts && (sizes[1] > 0.3 || sizes[0] > 2.5)) {
			const area = `${Math.floor(x / cell)}/${Math.floor(z / cell)}`,
				line = outlines.get(area) ?? { p: [], n: [], i: [] };
			outlines.set(area, line);
			const start = line.p.length / 3,
				from = plain.positions ?? [];
			for (let k = 0; k < from.length; k += 3) {
				B.Vector3.TransformCoordinatesFromFloatsToRef(
					from[k],
					from[k + 1],
					from[k + 2],
					full,
					at,
				);
				line.p.push(at.x, at.y, at.z);
			}
			for (const v of plain.normals ?? []) line.n.push(v);
			for (const k of plain.indices ?? []) line.i.push(start + k);
		}
		const first = g.p.length / 3,
			pos = form.positions ?? [],
			nor = form.normals ?? [];
		for (let k = 0; k < pos.length; k += 3) {
			B.Vector3.TransformCoordinatesFromFloatsToRef(
				pos[k],
				pos[k + 1],
				pos[k + 2],
				full,
				at,
			);
			B.Vector3.TransformNormalFromFloatsToRef(
				nor[k],
				nor[k + 1],
				nor[k + 2],
				rot,
				dir,
			);
			dir.normalize();
			g.p.push(at.x, at.y, at.z);
			g.c.push(tint.r, tint.g, tint.b, 1);
			g.n.push(dir.x, dir.y, dir.z);
			if (Math.abs(dir.y) > 0.7) g.uv.push(at.x, at.z);
			else if (Math.abs(dir.x) > Math.abs(dir.z)) g.uv.push(at.z, at.y);
			else g.uv.push(at.x, at.y);
		}
		for (const k of form.indices ?? []) g.i.push(first + k);
	}
	function form(key: string, make: () => B.VertexData) {
		const f = forms.get(key) ?? make();
		forms.set(key, f);
		return f;
	}
	function tools(frame: (at: number[], turn?: Turn) => [number[], Turn]) {
		const lay = (
			shape: B.VertexData,
			m: B.Material,
			at: number[],
			size: number[],
			turn?: Turn,
			plain?: B.VertexData,
		) => {
			const [where, spin] = frame(at, turn);
			add(shape, m, where, size, spin, plain);
		};
		return {
			box: (at: number[], size: number[], m: B.Material, turn?: Turn) =>
				lay(
					form("box", () => B.CreateBoxVertexData({ size: 1 })),
					m,
					at,
					size,
					turn,
				),
			/** A cylinder; taper is the top diameter as a share of the base. */
			tube: (
				at: number[],
				size: number[],
				m: B.Material,
				turn?: Turn,
				taper = 1,
				sides = 14,
			) =>
				lay(
					form(`tube${taper}/${sides}`, () =>
						B.CreateCylinderVertexData({
							height: 1,
							diameterBottom: 1,
							diameterTop: taper,
							tessellation: sides,
						}),
					),
					m,
					at,
					size,
					turn,
					form(`plain${taper}`, () =>
						B.CreateCylinderVertexData({
							height: 1,
							diameterBottom: 1,
							diameterTop: taper,
							tessellation: 7,
						}),
					),
				),
			ball: (at: number[], size: number[], m: B.Material, turn?: Turn) =>
				lay(
					form("ball", () =>
						B.CreateSphereVertexData({ diameter: 1, segments: 7 }),
					),
					m,
					at,
					size,
					turn,
					form("plain ball", () =>
						B.CreateSphereVertexData({ diameter: 1, segments: 2 }),
					),
				),
		};
	}
	return {
		...tools((at, turn = [0, 0, 0]) => [at, turn]),
		/** The same tools in a frame moved to a spot and optionally turned about. */
		within: (x: number, y: number, z: number, facing = 1) =>
			tools(([a, b, c], turn = [0, 0, 0]) => [
				[x + a * facing, y + b, z + c * facing],
				[turn[0], turn[1] + (facing < 0 ? Math.PI : 0), turn[2]],
			]),
		done() {
			for (const { p, n, i } of outlines.values()) {
				const data = new B.VertexData();
				data.positions = new Float32Array(p);
				data.normals = new Float32Array(n);
				data.indices = new Uint32Array(i);
				const mesh = new B.Mesh("silhouette", scene);
				data.applyToMesh(mesh);
				mesh.geometry?.clearCachedData();
				mesh.material = material(scene, "smooth", "#ffffff");
				mesh.isPickable = false;
				mesh.isVisible = false;
				mesh.freezeWorldMatrix();
				mesh.doNotSyncBoundingInfo = true;
			}
			return [...groups.values()].map((g) => {
				const { mat } = g,
					mesh = new B.Mesh(
						`${casts && !cell ? "" : "no-shadow "}static ${mat.name}`,
						scene,
					),
					data = new B.VertexData();
				data.positions = new Float32Array(g.p);
				data.normals = new Float32Array(g.n);
				data.uvs = new Float32Array(g.uv);
				data.colors = new Float32Array(g.c);
				data.indices = new Uint32Array(g.i);
				data.applyToMesh(mesh);
				// The graphics card has its own copy; keeping ours costs hundreds of MB.
				mesh.refreshBoundingInfo();
				mesh.geometry?.clearCachedData();
				mesh.material = mat;
				mesh.receiveShadows = true;
				mesh.isPickable = false;
				if (parent) mesh.parent = parent;
				else {
					mesh.freezeWorldMatrix();
					mesh.doNotSyncBoundingInfo = true;
				}
				return mesh;
			});
		},
	};
}
export type Tools = Pick<ReturnType<typeof builder>, "box" | "tube" | "ball">;

/** A thrown pot from a radius profile, listed base to rim. */
export function vessel(scene: B.Scene, profile: number[][], mat: B.Material) {
	const mesh = B.MeshBuilder.CreateLathe(
		"vessel",
		{
			shape: B.Curve3.CreateCatmullRomSpline(
				profile.map(([r, y]) => new B.Vector3(r, y, 0)),
				5,
			).getPoints(),
			tessellation: 36,
			sideOrientation: B.Mesh.DOUBLESIDE,
		},
		scene,
	);
	mesh.material = mat;
	mesh.receiveShadows = true;
	return mesh;
}

export function cutout(
	scene: B.Scene,
	name: string,
	paint?: (c: CanvasRenderingContext2D, next: () => number) => void,
) {
	let tex: B.BaseTexture;
	if (paint) {
		const drawn = new B.DynamicTexture(name, 256, scene, true);
		paint(drawn.getContext() as CanvasRenderingContext2D, random(name.length));
		drawn.update();
		tex = drawn;
	} else tex = new B.Texture(`/scans/${name}.webp`, scene);
	tex.hasAlpha = true;
	const m = new B.PBRMaterial(name, scene);
	m.albedoTexture = tex;
	m.metallic = 0;
	m.roughness = 0.85;
	m.transparencyMode = B.PBRMaterial.PBRMATERIAL_ALPHATEST;
	m.alphaCutOff = 0.38;
	m.backFaceCulling = false;
	return m;
}
/** Returns planters for shared leafy trees and palms. */
export function nursery(scene: B.Scene) {
	const leaves = cutout(scene, "leaves");
	leaves.albedoColor = new B.Color3(2, 1.95, 1.5);
	const frond = cutout(scene, "frond", (c, next) => {
		c.lineWidth = 5;
		for (let i = 0; i < 58; i++) {
			const x = i * 4.4,
				reach = 118 * Math.sin(Math.min(1, 0.25 + i / 30) * 1.57);
			c.strokeStyle = `hsl(${78 + next() * 24} 34% ${22 + next() * 15}%)`;
			for (const s of [-1, 1]) {
				c.beginPath();
				c.moveTo(x, 128);
				c.lineTo(x + 34, 128 + s * reach * (1 - i / 90));
				c.stroke();
			}
		}
		c.fillStyle = "#6a6a3c";
		c.fillRect(0, 124, 256, 8);
	});
	const bark = material(scene, "bark", "#6f6250");
	function join(parts: B.Mesh[]) {
		const mesh = B.Mesh.MergeMeshes(parts, true, true, undefined, false, true);
		if (!mesh) throw Error("Tree could not be built");
		mesh.receiveShadows = true;
		mesh.isPickable = false;
		mesh.setEnabled(false);
		return mesh;
	}
	function trunk(height: number, base: number, top: number) {
		const m = B.MeshBuilder.CreateCylinder(
			"trunk",
			{ height, diameterBottom: base, diameterTop: top, tessellation: 9 },
			scene,
		);
		m.position.y = height / 2;
		m.material = bark;
		return m;
	}
	function crown(
		count: number,
		wide: number,
		tall: number,
		y: number,
		x = 0,
		z = 0,
		card = wide * 0.36,
	) {
		const next = random(count),
			p: number[] = [],
			n: number[] = [],
			uv: number[] = [],
			ix: number[] = [];
		for (let i = 0; i < count; i++) {
			const up = 1 - (2 * (i + 0.5)) / count,
				a = i * 2.39996,
				ring = Math.sqrt(1 - up * up),
				r =
					(0.5 + 0.5 * next()) *
					(0.82 + 0.26 * Math.sin(a * 1.9 + 1) * Math.cos(up * 4 + a));
			const out = new B.Vector3(ring * Math.cos(a), up, ring * Math.sin(a));
			const turn = B.Matrix.RotationYawPitchRoll(
				next() * 6.3,
				next() * 6.3,
				next() * 6.3,
			);
			const size = card * (0.75 + 0.5 * next());
			for (const [s, t] of [
				[-1, -1],
				[1, -1],
				[1, 1],
				[-1, 1],
			]) {
				const q = B.Vector3.TransformCoordinates(
					new B.Vector3(s * size, t * size, 0),
					turn,
				);
				p.push(
					x + out.x * wide * r + q.x,
					y + out.y * tall * r + q.y,
					z + out.z * wide * r + q.z,
				);
				n.push(out.x, out.y * 0.8 + 0.3, out.z);
				uv.push((s + 1) / 2, (t + 1) / 2);
			}
			const k = i * 4;
			ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
		}
		const mesh = new B.Mesh("crown", scene),
			data = new B.VertexData();
		data.positions = p;
		data.normals = n;
		data.uvs = uv;
		data.indices = ix;
		data.applyToMesh(mesh);
		mesh.material = leaves;
		return mesh;
	}
	const makers = {
		tree: () =>
			join([
				trunk(3.6, 0.34, 0.2),
				...[0, 1, 2, 3, 4].map((k) => {
					const limb = trunk(2.2, 0.13, 0.04),
						a = k * 1.257 + 0.4;
					limb.position.set(Math.sin(a) * 0.55, 4, Math.cos(a) * 0.55);
					limb.rotation.set(Math.cos(a) * 0.62, 0, -Math.sin(a) * 0.62);
					return limb;
				}),
				// Several uneven masses of foliage read as a tree, one ball does not.
				...[
					[0.1, 5.5, 0, 1.35],
					[1.25, 4.7, 0.5, 1.1],
					[-1.1, 4.9, 0.75, 1.15],
					[-0.7, 4.45, -1.15, 1.05],
					[0.85, 5.05, -0.95, 1],
				].map(([x, y, z, r], k) => crown(36 + k, r, r * 0.72, y, x, z, 0.52)),
			]),
		/** A tree for the distance, with a tenth of the leaves. */
		far: () =>
			join([trunk(4.2, 0.36, 0.2), crown(30, 1.9, 1.3, 4.95, 0, 0, 1.05)]),
		shrub: () => join([trunk(0.5, 0.12, 0.06), crown(46, 0.5, 0.5, 0.75)]),
		palm: () =>
			join([
				trunk(6.2, 0.38, 0.23),
				...Array.from({ length: 13 }, (_, i) => {
					const a = i * 2.4,
						lift = 0.9 - (i / 13) * 1.1;
					const path = [-1, 1].map((s) =>
						Array.from({ length: 7 }, (_, j) => {
							const t = j / 6,
								r = t * 2.7,
								y = 6.1 + lift * r - 0.34 * r * r;
							return new B.Vector3(
								Math.cos(a) * r - Math.sin(a) * s * 0.5,
								y,
								Math.sin(a) * r + Math.cos(a) * s * 0.5,
							);
						}),
					);
					const m = B.MeshBuilder.CreateRibbon(
						"frond",
						{ pathArray: path },
						scene,
					);
					m.setVerticesData(
						"uv",
						[0, 1].flatMap((v) =>
							Array.from({ length: 7 }, (_, j) => [j / 6, v]).flat(),
						),
					);
					m.setVerticesData(
						"normal",
						Array.from({ length: 14 }, () => [0, 1, 0]).flat(),
					);
					m.material = frond;
					return m;
				}),
			]),
	};
	const stock = new Map<string, B.Mesh>();
	const single = (
		kind: keyof typeof makers,
		x: number,
		y: number,
		z: number,
		size = 1,
		parent?: B.TransformNode,
	) => {
		const source = stock.get(kind) ?? makers[kind]();
		stock.set(kind, source);
		const plant = source.createInstance(kind);
		plant.position.set(x, y, z);
		plant.scaling.setAll(size);
		plant.rotation.y = x * 1.7 + z * 2.3;
		plant.isPickable = false;
		if (parent) plant.parent = parent;
		return plant;
	};
	return Object.assign(single, {
		/**
		 * Many plants at once, listed as [x, y, z, size] and drawn by area. The
		 * returned function keeps detail near the viewer and drops what is too far.
		 */
		grove(
			kind: keyof typeof makers,
			spots: number[][],
			{
				near = 90,
				limit = 620,
				thin,
			}: {
				near?: number;
				limit?: number;
				thin?: keyof typeof makers;
			} = {},
		) {
			const size = 100,
				areas = new Map<string, number[][]>();
			for (const spot of spots) {
				const key = `${Math.floor(spot[0] / size)}/${Math.floor(spot[2] / size)}`;
				areas.set(key, [...(areas.get(key) ?? []), spot]);
			}
			const detail = makers[kind](),
				plain = thin ? makers[thin]() : undefined;
			const drawn = [...areas].map(([key, list]) => {
				const data = new Float32Array(list.length * 16);
				list.forEach(([x, y, z, size], i) => {
					B.Matrix.Compose(
						new B.Vector3(size, size * (0.9 + ((i * 7) % 5) * 0.06), size),
						B.Quaternion.FromEulerAngles(0, x * 1.7 + z * 2.3, 0),
						new B.Vector3(x, y, z),
					).copyToArray(data, i * 16);
				});
				const plantAll = (source: B.Mesh, name: string) => {
					const mesh = source.clone(name);
					mesh.makeGeometryUnique();
					mesh.thinInstanceSetBuffer("matrix", data, 16, true);
					mesh.thinInstanceRefreshBoundingInfo();
					mesh.receiveShadows = true;
					mesh.isPickable = false;
					return mesh;
				};
				const [i, j] = key.split("/").map(Number);
				return {
					x: (i + 0.5) * size,
					z: (j + 0.5) * size,
					close: plantAll(detail, kind),
					away: plain && plantAll(plain, "no-shadow grove"),
				};
			});
			return (x: number, z: number) => {
				for (const area of drawn) {
					const gap =
						Math.max(Math.abs(area.x - x), Math.abs(area.z - z)) - size / 2;
					const close = gap < near;
					area.close.setEnabled(close || (!area.away && gap < limit));
					area.away?.setEnabled(!close && gap < limit);
				}
			};
		},
	});
}

/** Soft contact darkening beneath something that moves. */
export function grounding(
	scene: B.Scene,
	parent: B.TransformNode,
	width: number,
	depth: number,
	y = 0.035,
) {
	const mat = (scene.getMaterialByName("contact") ??
		(() => {
			const tex = new B.DynamicTexture("contact", 128, scene, true),
				c = tex.getContext() as CanvasRenderingContext2D,
				g = c.createRadialGradient(64, 64, 8, 64, 64, 64);
			g.addColorStop(0, "#000000c8");
			g.addColorStop(0.55, "#00000082");
			g.addColorStop(1, "#00000000");
			c.fillStyle = g;
			c.fillRect(0, 0, 128, 128);
			tex.hasAlpha = true;
			tex.update();
			const m = new B.StandardMaterial("contact", scene);
			m.diffuseColor = B.Color3.Black();
			m.specularColor = B.Color3.Black();
			m.opacityTexture = tex;
			m.disableLighting = true;
			m.zOffset = -2;
			return m;
		})()) as B.StandardMaterial;
	const m = B.MeshBuilder.CreateGround(
		"no-shadow contact",
		{ width, height: depth },
		scene,
	);
	m.material = mat;
	m.parent = parent;
	m.position.y = y;
	return m;
}

B.Effect.ShadersStore.realSkyVertexShader = `
precision highp float;
attribute vec3 position;
uniform mat4 worldViewProjection;
varying vec3 dir;
void main() { dir = position; gl_Position = worldViewProjection * vec4(position, 1.); }`;
B.Effect.ShadersStore.realSkyFragmentShader = `
precision highp float;
varying vec3 dir;
uniform vec3 horizon, ground, toSun, sunColor;
uniform sampler2D photo;
uniform float spin, direct, night, dusk;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
	vec3 d = normalize(dir);
	float up = asin(clamp(d.y, 0., 1.)) / 1.5707963;
	float u = fract(atan(d.x, d.z) / 6.2831853 + spin);
	vec3 c = pow(texture2D(photo, vec2(u, up)).rgb, vec3(2.2));
	// The photograph has its own sun; cover it so the moving one is alone.
	float gap = length(vec2((u - .5918) * 236., (up - .543) * 90.));
	vec3 other = pow(texture2D(photo, vec2(fract(u + .27), up)).rgb, vec3(2.2));
	c = mix(c, other, 1. - smoothstep(12., 30., gap));
	c = c * 1.15 + 2.2 * pow(c, vec3(5.));
	c = mix(horizon, c, smoothstep(0., .11, d.y));
	vec2 grid = vec2(u * 900., up * 230.);
	vec2 off = fract(grid) - .5;
	float star = step(.988, hash(floor(grid))) * smoothstep(.3, 0., length(off));
	float dim = dot(c, vec3(.3, .5, .2));
	c = mix(c, vec3(.012, .019, .045) + dim * vec3(.03, .036, .06), night);
	c += star * night * night * .7 * smoothstep(.05, .4, d.y) * (1. - smoothstep(.2, .5, dim));
	// Evening colour gathers low in the sky, strongest around the sun.
	float side = .45 + .55 * max(0., dot(normalize(d.xz + .0001), normalize(toSun.xz)));
	c = mix(c, vec3(.95, .33, .1) * side, dusk * .78 * exp(-max(0., d.y) * 5.5));
	c = mix(c, c * vec3(.62, .5, .78), dusk * .6 * smoothstep(.12, .6, d.y));
	float s = max(0., dot(d, toSun));
	c += sunColor * (pow(s, 9000.) * 60. + pow(s, 700.) * 1.1 + pow(s, 60.) * .28 + pow(s, 7.) * .1);
	c = mix(ground, c, smoothstep(-.09, 0., d.y));
	if (direct > .5) c = pow(clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.), vec3(1. / 2.2));
	gl_FragColor = vec4(c, 1.);
}`;

type Seen = (azimuth: number, up: number) => B.Color3;
function lightProbe(scene: B.Scene, p: Palette, seen?: Seen) {
	const n = 64;
	const linear = (hex: string) => B.Color3.FromHexString(hex).toLinearSpace();
	const zenith = linear(p.zenith),
		horizon = linear(p.horizon),
		ground = linear(p.ground),
		sun = linear(p.sun),
		to = new B.Vector3(...p.toSun).normalize();
	const byte = (v: number) => Math.min(1, v) ** (1 / 2.2) * 255;
	const faces = [
		(u: number, v: number) => [1, -v, -u],
		(u: number, v: number) => [-1, -v, u],
		(u: number, v: number) => [u, 1, v],
		(u: number, v: number) => [u, -1, -v],
		(u: number, v: number) => [u, -v, 1],
		(u: number, v: number) => [-u, -v, -1],
	].map((toward) => {
		const data = new Uint8Array(n * n * 4);
		for (let y = 0; y < n; y++)
			for (let x = 0; x < n; x++) {
				const d = B.Vector3.FromArray(
					toward(((x + 0.5) / n) * 2 - 1, ((y + 0.5) / n) * 2 - 1),
				).normalize();
				const c = seen
					? seen(Math.atan2(d.x, d.z), Math.max(0, d.y))
					: B.Color3.Lerp(horizon, zenith, Math.sqrt(Math.max(0, d.y)));
				const glow = seen ? 0 : 0.35 * Math.max(0, B.Vector3.Dot(d, to)) ** 8;
				c.addToRef(sun.scale(glow), c);
				const mix = Math.max(0, Math.min(1, 0.5 - d.y * 9));
				B.Color3.LerpToRef(c, ground, mix, c);
				data.set([byte(c.r), byte(c.g), byte(c.b), 255], (y * n + x) * 4);
			}
		return data;
	});
	const cube = new B.RawCubeTexture(
		scene,
		faces,
		n,
		B.Constants.TEXTUREFORMAT_RGBA,
		B.Constants.TEXTURETYPE_UNSIGNED_BYTE,
		true,
		false,
		B.Texture.TRILINEAR_SAMPLINGMODE,
	);
	cube.gammaSpace = true;
	const [right, left, up, down, front, back] = faces;
	cube.sphericalPolynomial =
		B.CubeMapToSphericalPolynomialTools.ConvertCubeMapToSphericalPolynomial({
			size: n,
			right,
			left,
			up,
			down,
			front,
			back,
			format: B.Constants.TEXTUREFORMAT_RGBA,
			type: B.Constants.TEXTURETYPE_UNSIGNED_BYTE,
			gammaSpace: true,
		});
	return cube;
}

/** Sky, sun, image-based light, shadows and lens response for one scene. */
export function atmosphere(
	scene: B.Scene,
	camera: B.Camera,
	low: boolean,
	palette: Palette,
	{ reach = 75, fog = 0.0008 } = {},
) {
	const engine = scene.getEngine();
	scene.skipPointerMovePicking = true;
	camera.maxZ = 2400;
	const dome = B.MeshBuilder.CreateSphere(
		"no-shadow sky",
		{ diameter: 3000, segments: 24, sideOrientation: B.Mesh.BACKSIDE },
		scene,
	);
	dome.infiniteDistance = true;
	dome.isPickable = false;
	dome.applyFog = false;
	const air = new B.ShaderMaterial("sky", scene, "realSky", {
		attributes: ["position"],
		uniforms: [
			"worldViewProjection",
			"horizon",
			"ground",
			"toSun",
			"sunColor",
			"spin",
			"direct",
			"night",
			"dusk",
		],
		samplers: ["photo"],
		needAlphaBlending: true,
	});
	air.disableDepthWrite = true;
	// Drawn after solid objects so hidden clouds cost nothing.
	dome.alphaIndex = -1;
	dome.material = air;
	air.setTexture(
		"photo",
		new B.Texture("/scans/sky.webp", scene, {
			noMipmap: true,
			samplingMode: B.Texture.BILINEAR_SAMPLINGMODE,
		}),
	);
	const sun = new B.DirectionalLight("sun", new B.Vector3(0, -1, 0), scene);
	const grade = scene.imageProcessingConfiguration;
	grade.toneMappingEnabled = true;
	grade.toneMappingType = B.ImageProcessingConfiguration.TONEMAPPING_ACES;
	grade.exposure = 1.2;
	grade.contrast = 1.08;
	let step = settled();
	const spare = plain(low);
	let lighten = (_: number) => {};
	const rich = !spare && engine.getCaps().textureHalfFloatRender;
	if (rich) {
		const lens = new B.DefaultRenderingPipeline("lens", true, scene, [camera]);
		lens.fxaaEnabled = true;
		lens.bloomEnabled = true;
		lens.bloomThreshold = 0.92;
		lens.bloomWeight = 0.22;
		lens.bloomKernel = 32;
		lens.bloomScale = 0.25;
		lens.imageProcessing.vignetteEnabled = true;
		grade.vignetteWeight = 0.6;
		grade.vignetteColor = new B.Color4(0, 0, 0, 0);
		const shade = new B.CascadedShadowGenerator(1024, sun);
		shade.numCascades = 2;
		shade.lambda = 0.75;
		shade.shadowMaxZ = reach;
		shade.stabilizeCascades = true;
		shade.cascadeBlendPercentage = 0.06;
		shade.filteringQuality = B.ShadowGenerator.QUALITY_MEDIUM;
		shade.bias = 0.004;
		shade.normalBias = 0.02;
		shade.transparencyShadow = false;
		const map = shade.getShadowMap();
		// Lighter steps redraw shadows less often. Changing the glow stalls the
		// game, so that only follows the step this visit started with.
		lens.bloomEnabled = step < 2;
		lighten = (n) => {
			if (map) map.refreshRate = n < 1 ? 2 : n < 3 ? 3 : 4;
		};
		if (map) {
			const show = (on: boolean) => () => {
				for (const m of scene.meshes)
					if (m.name === "silhouette") m.isVisible = on;
			};
			map.onBeforeBindObservable.add(show(true));
			map.onAfterUnbindObservable.add(show(false));
			const casts = (m: B.AbstractMesh) => {
				if (m.name.startsWith("no-shadow") || !m.isEnabled()) return false;
				// Woods and boulders only matter once the viewer has left town.
				if (
					m.hasThinInstances &&
					Math.max(
						Math.abs(camera.globalPosition.x),
						Math.abs(camera.globalPosition.z),
					) < 85
				)
					return false;
				const ball = m.getBoundingInfo().boundingSphere;
				return (
					B.Vector3.Distance(ball.centerWorld, camera.globalPosition) -
						ball.radiusWorld <
					(m.skeleton ? 14 : Math.min(reach, 12 + ball.radiusWorld * 15))
				);
			};
			// Editing the engine's own list re-prepares every material on each refresh,
			// so it holds one empty mesh and the real casters are supplied here.
			map.renderList = [new B.Mesh("no-shadow marker", scene)];
			const casters: B.AbstractMesh[] = [];
			map.getCustomRenderList = (layer) => {
				if (layer === 0 || !casters.length) {
					casters.length = 0;
					for (const m of scene.meshes) if (casts(m)) casters.push(m);
				}
				return casters;
			};
		}
	}
	air.setFloat("direct", rich ? 0 : 1);
	/** Draws no more pixels than the current step allows, whatever the window size. */
	function fit() {
		const canvas = engine.getRenderingCanvas();
		if (!canvas) return;
		const area = canvas.clientWidth * canvas.clientHeight;
		const level = Math.max(low ? 1.7 : 1, Math.sqrt(area / budgets[step]));
		if (area && Math.abs(level - engine.getHardwareScalingLevel()) > 0.01)
			engine.setHardwareScalingLevel(level);
	}
	function detail(next: number) {
		step = next;
		lighten(step);
		fit();
		// A visit without shadows cannot tell whether they would have been affordable.
		if (!spare) remember(step);
	}
	lighten(step);
	fit();
	const sized = engine.onResizeObservable.add(fit);
	const frames: number[] = [];
	let spent = 0,
		warm = 0,
		quick = 0,
		limit = 0;
	const tick = scene.onBeforeRenderObservable.add(() => {
		const dt = engine.getDeltaTime() / 1000;
		// One long pause, such as a hidden tab, says nothing about speed.
		if (dt > 0.5) return;
		warm += dt;
		if (warm < 3) return;
		frames.push(dt);
		spent += dt;
		if (spent < 1.5) return;
		// The middle frame, so a single stall while loading costs no sharpness.
		const rate = 1 / frames.sort((a, b) => a - b)[frames.length >> 1];
		frames.length = spent = 0;
		quick = rate > 55 ? quick + 1 : 0;
		if (rate < 40 && step < budgets.length - 1) {
			// Never climb back to a step that was too slow during this visit.
			limit = step + 1;
			detail(Math.min(budgets.length - 1, step + (rate < 25 ? 2 : 1)));
		} else if (quick >= 12 && step > limit) {
			quick = 0;
			detail(step - 1);
		}
	});
	const probes = new Map<Palette, B.RawCubeTexture>();
	function set(p: Palette) {
		const linear = (hex: string) => B.Color3.FromHexString(hex).toLinearSpace();
		const to = new B.Vector3(...p.toSun).normalize();
		for (const name of ["horizon", "ground"] as const)
			air.setColor3(name, linear(p[name]));
		// Turn the photograph so its sun sits where the light comes from.
		const spin = 0.5918 - Math.atan2(to.x, to.z) / (Math.PI * 2);
		air.setFloat("spin", spin);
		sun.direction = to.scale(-1);
		sun.diffuse = linear(p.sun);
		sun.intensity = p.sunPower;
		let probe = probes.get(p);
		if (!probe) {
			probe = lightProbe(scene, p);
			probes.set(p, probe);
			const img = new Image();
			img.onload = () => {
				if (scene.isDisposed) return;
				const canvas = document.createElement("canvas");
				canvas.width = 128;
				canvas.height = 32;
				const c = canvas.getContext("2d", { willReadFrequently: true });
				if (!c) return;
				c.drawImage(img, 0, 0, 128, 32);
				const { data } = c.getImageData(0, 0, 128, 32);
				const real = lightProbe(scene, p, (azimuth, up) => {
					const u = (((azimuth / (Math.PI * 2) + spin) % 1) + 1) % 1,
						v = 1 - Math.asin(Math.min(1, up)) / (Math.PI / 2);
					const i =
						(Math.min(31, Math.floor(v * 32)) * 128 + Math.floor(u * 127.9)) *
						4;
					return B.Color3.FromInts(
						data[i],
						data[i + 1],
						data[i + 2],
					).toLinearSpace();
				});
				probes.set(p, real);
				// Same kind of texture, so the materials need no re-check. The public
				// setter would start one and hold up loading for about a second.
				if (scene.environmentTexture === probe)
					(
						scene as unknown as { _environmentTexture: B.BaseTexture }
					)._environmentTexture = real;
			};
			img.src = "/scans/sky.webp";
		}
		scene.environmentTexture = probe;
		scene.environmentIntensity = p.skyPower;
		scene.fogMode = B.Scene.FOGMODE_EXP2;
		scene.fogDensity = fog;
		scene.fogColor = B.Color3.Lerp(
			B.Color3.FromHexString(p.horizon),
			B.Color3.FromHexString(p.zenith),
			0.1,
		);
	}
	set(palette);
	const early = B.Color3.FromHexString("#ffb267").toLinearSpace(),
		noon = B.Color3.FromHexString("#fff0da").toLinearSpace(),
		haze = scene.fogColor.clone(),
		dim = B.Color3.FromHexString("#cdbfae");
	const evening = B.Color3.FromHexString("#b98468"),
		dark = B.Color3.FromHexString("#0c1222"),
		moon = B.Color3.FromHexString("#9fb8ff").toLinearSpace();
	/**
	 * Places the sun. Share runs from 1 at midday through 0 at sunset to -1 at
	 * midnight. Returns how dark it is, from 0 to 1.
	 */
	function daytime(share: number) {
		const rise = Math.max(0, share),
			fade = Math.max(0, Math.min(1, (0.14 - share) / 0.5)),
			night = fade * fade * (3 - 2 * fade),
			dusk = Math.exp(-(((share + 0.02) / 0.2) ** 2));
		const up = 0.2 + 0.6 * share,
			round = 1.12 + 0.75 * share;
		const aim = (height: number, about: number) =>
			new B.Vector3(
				Math.cos(height) * Math.sin(about),
				Math.sin(height),
				Math.cos(height) * Math.cos(about),
			);
		const warm = B.Color3.Lerp(early, noon, Math.min(1, 0.15 + rise * 1.3));
		air.setVector3("toSun", aim(up, round));
		air.setColor3("sunColor", warm);
		air.setFloat("night", night);
		air.setFloat("dusk", dusk);
		if (fade < 1) {
			// Low light keeps a little height so shadows stay a sensible length.
			sun.direction = aim(Math.max(0.17, up), round).scale(-1);
			sun.diffuse = warm;
			sun.intensity = (5 + 1.4 * rise) * (1 - night) ** 1.4;
		} else {
			sun.direction = aim(0.9, 2.4).scale(-1);
			sun.diffuse = moon;
			sun.intensity = 0.6 * Math.min(1, (-0.36 - share) / 0.2);
		}
		scene.environmentIntensity = palette.skyPower * (1 - 0.76 * night);
		scene.fogColor = B.Color3.Lerp(
			B.Color3.Lerp(
				B.Color3.Lerp(dim, haze, Math.min(1, 0.25 + rise)),
				evening,
				dusk * 0.7,
			),
			dark,
			night,
		);
		// The public setter re-checks every material on every mesh, which froze the
		// game for a second or more. The value itself is read again each frame.
		(grade as unknown as { _exposure: number })._exposure = 1.2 + 0.25 * night;
		shine(scene, night);
		return night;
	}
	daytime(0.22);
	scene.onDisposeObservable.addOnce(() => {
		scene.onBeforeRenderObservable.remove(tick);
		engine.onResizeObservable.remove(sized);
	});
	return { set, rich, sun, daytime };
}

/** Text or artwork on a lit panel. */
export function panel(
	scene: B.Scene,
	name: string,
	[width, height]: number[],
	paint: (c: CanvasRenderingContext2D, w: number, h: number) => void,
	glow = 0.9,
) {
	const w = 1024,
		h = Math.round((1024 * height) / width);
	const mesh = B.MeshBuilder.CreatePlane(
		`no-shadow ${name}`,
		{ width, height },
		scene,
	);
	const tex = new B.DynamicTexture(name, { width: w, height: h }, scene, true);
	tex.anisotropicFilteringLevel = 8;
	paint(tex.getContext() as CanvasRenderingContext2D, w, h);
	tex.update();
	const mat = new B.PBRMaterial(name, scene);
	mat.albedoTexture = tex;
	mat.emissiveTexture = tex;
	mat.emissiveColor = new B.Color3(glow, glow, glow);
	mat.metallic = 0;
	mat.roughness = 0.35;
	mesh.material = mat;
	return mesh;
}
export const calm = () =>
	window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const ease = (dt: number, rate: number) => 1 - Math.exp(-rate * dt);
/** Moves an angle toward another by the shorter way round. */
export function turn(from: number, to: number, share: number) {
	const gap = Math.atan2(Math.sin(to - from), Math.cos(to - from));
	return from + gap * share;
}
