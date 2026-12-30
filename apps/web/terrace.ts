import * as B from "babylonjs";
import { squares } from "../../packages/contracts/city.ts";
import {
	colors,
	names,
	seat,
	table,
	type View,
} from "../../packages/contracts/meet.ts";
import { human } from "./models";
import {
	builder,
	ease,
	type Kind,
	material,
	type nursery,
	type Tools,
	turn,
} from "./realism";

const plot = (i: number) => [(i - 5.5) * 1.17, 5.5];
/** One café square: deck, tables, kiosk, planters and lights. */
export function cafe(
	scene: B.Scene,
	put: Tools,
	plant: ReturnType<typeof nursery>,
	index: number,
) {
	const mat = (kind: Kind, hex: string) => material(scene, kind, hex);
	const deck = mat("wood", "#a87b55"),
		wood = mat("wood", "#6b4430"),
		dark = mat("smooth", "#24272b"),
		cream = mat("plaster", "#efe3cf"),
		clay = mat("plaster", "#ad6248"),
		cushion = mat(
			"fabric",
			["#b0563f", "#8a4a3a", "#2f6f73", "#3f5a78"][index],
		),
		canvas = mat("fabric", "#eadfca"),
		cup = mat("smooth", "#f3ece0"),
		tea = mat("smooth", "#7a4526"),
		bulb = mat("lamp", "#ffd9a0");
	const [cx, cz] = squares[index],
		s = Math.sign(cz);
	for (let i = -26; i <= 26; i++)
		put.box([i * 0.36, 0.17, 0.4], [0.345, 0.1, 14.4], deck);
	for (const t of [0, 5, -5]) {
		put.tube([t, 0.56, 0], [0.12, 0.72, 0.12], dark);
		put.tube([t, 0.24, 0], [0.8, 0.05, 0.8], dark);
		put.box([t, 0.93, 0], [1.5, 0.06, 3.1], wood);
		put.tube([t, 1.02, 0], [0.13, 0.16, 0.13], clay);
		put.ball([t, 1.18, 0], [0.24, 0.22, 0.24], mat("fabric", "#c8894a"));
	}
	names.forEach((_, i) => {
		const { x, z } = seat(i),
			d = i % 2 ? 1 : -1;
		put.box([x, 0.56, z], [0.62, 0.1, 0.62], cushion);
		put.box([x + d * 0.3, 0.92, z], [0.06, 0.5, 0.6], wood, [0, 0, -d * 0.1]);
		for (const a of [-1, 1])
			for (const b of [-1, 1])
				put.box([x + a * 0.26, 0.37, z + b * 0.26], [0.05, 0.36, 0.05], wood);
		const place = table(i) + d * 0.5;
		put.tube([place, 0.97, z], [0.2, 0.02, 0.2], cup);
		put.tube([place, 1.02, z], [0.08, 0.09, 0.08], cup, undefined, 1.25);
		put.tube([place, 1.067, z], [0.088, 0.004, 0.088], tea);
		const [px, pz] = plot(i);
		put.tube([px, 0.42, pz], [0.46, 0.42, 0.46], clay, undefined, 1.25);
		put.tube([px, 0.635, pz], [0.54, 0.01, 0.54], mat("concrete", "#3d2d22"));
	});
	for (let i = -9; i <= 9; i++)
		put.box([i, 0.72, 7.4], [0.05, 1.05, 0.05], dark);
	put.box([0, 1.26, 7.4], [18.4, 0.07, 0.12], wood);
	put.box([0, 0.72, 7.4], [18.2, 0.03, 0.03], dark);
	for (const e of [-1, 1]) {
		put.box([e * 11.4, 0.75, 1], [2, 1.1, 5.4], wood);
		put.box([e * 11.3, 1.34, 1], [2.4, 0.08, 5.7], cream);
		for (const z of [-1.7, 3.7])
			put.box([e * 11.4, 1.8, z], [0.12, 2.9, 0.12], dark);
		for (let k = 0; k < 7; k++)
			put.box(
				[e * 11.3, 3.25, -1.75 + k * 0.92],
				[3, 0.06, 0.92],
				k % 2 ? canvas : cushion,
				[0, 0, e * 0.12],
			);
		for (let k = 0; k < 6; k++)
			put.tube([e * 11.2, 1.46, -1 + k * 0.7], [0.14, 0.18, 0.14], cup);
		for (const z of [-6.4, 9.8]) {
			put.tube([e * 9.2, 0.5, z], [0.9, 0.62, 0.9], clay, undefined, 1.25);
			plant("shrub", cx + s * e * 9.2, 0.8, cz + s * z, 1.7);
		}
		put.tube([e * 9.1, 2.1, -5.4], [0.09, 4, 0.09], dark);
		put.tube([e * 9.1, 2.1, 6.9], [0.09, 4, 0.09], dark);
		for (let k = 0; k <= 16; k++) {
			const t = k / 16,
				y = 4 - Math.sin(t * Math.PI) * 0.75;
			put.ball([e * 9.1, y, -5.4 + t * 12.3], [0.1, 0.13, 0.1], bulb);
			put.box(
				[e * 9.1, y + 0.07, -5.4 + t * 12.3],
				[0.015, 0.015, 0.78],
				dark,
				[-Math.cos(t * Math.PI) * -0.19, 0, 0],
			);
		}
	}
}
/** Original stylised landmark views that stand behind each square. */
export function landmark(scene: B.Scene, put: Tools, index: number) {
	const mat = (kind: Kind, hex: string) => material(scene, kind, hex);
	const rose = mat("plaster", "#b4624e"),
		peach = mat("plaster", "#cd8a6c"),
		cream = mat("plaster", "#f0dfc4"),
		sand = mat("stone", "#cfa886"),
		ink = mat("glass", "#ffffff"),
		steel = mat("metal", "#a9b4bb"),
		gold = mat("metal", "#d9a948"),
		lime = mat("stone", "#cfc6b4");
	put.box([0, 0.05, 36], [58, 0.2, 40], mat("paving", "#c4b7a6"));
	if (index === 0)
		for (let row = 0; row < 5; row++) {
			const count = 8 - row,
				base = row * 3.4;
			put.box([0, base + 1.7, 27], [count * 4, 3.4, 5], rose);
			put.box([0, base + 3.4, 27], [count * 4 + 0.7, 0.26, 6], cream);
			for (let i = 0; i < count; i++) {
				const x = (i - (count - 1) / 2) * 4,
					y = base + 1.6;
				put.box([x, y, 24], [3.2, 3, 1.3], peach);
				for (const dx of [-0.76, 0.76]) {
					put.box([x + dx, y, 23.29], [1.05, 1.7, 0.16], cream);
					put.ball([x + dx, y + 0.8, 23.29], [1.05, 1.1, 0.18], cream);
					put.box([x + dx, y, 23.25], [0.8, 1.6, 0.2], ink);
					put.ball([x + dx, y + 0.76, 23.25], [0.8, 0.9, 0.22], ink);
				}
				put.box([x, y - 1, 23.06], [3, 0.4, 0.6], cream);
				put.ball([x, y + 1.55, 24], [3.3, 1.3, 2.3], peach);
				put.box([x, y + 1.5, 23.6], [3.5, 0.12, 1.9], cream);
				if (row === 4) put.tube([x, y + 2.5, 24], [0.2, 1.3, 0.2], gold);
			}
		}
	if (index === 1) {
		for (const s of [-1, 1]) {
			put.box([s * 5, 6, 25], [5, 12, 6], sand);
			for (const y of [0.6, 1.6, 9.8, 10.8])
				put.box([s * 5, y, 25], [5.5, 0.4, 6.4], cream);
			put.box([s * 5, 5.6, 21.95], [2.6, 6, 0.2], rose);
		}
		put.box([0, 13.4, 25], [15, 3.4, 6], sand);
		put.box([0, 15, 25], [16.4, 0.5, 7], cream);
		put.box([0, 16, 25], [11.6, 1.6, 5], sand);
		put.box([0, 17, 25], [7, 0.8, 3.6], cream);
		for (let i = 0; i < 16; i++) {
			const a = (Math.PI * (i + 0.5)) / 16;
			put.box(
				[2.8 * Math.cos(a), 9 + 2.8 * Math.sin(a), 25],
				[0.75, 0.72, 6.2],
				cream,
				[0, 0, a - Math.PI / 2],
			);
			put.box(
				[3.3 * Math.cos(a), 9.6 + 3 * Math.sin(a), 25],
				[1, 1.2, 5.9],
				sand,
				[0, 0, a - Math.PI / 2],
			);
		}
	}
	if (index === 2) {
		for (let i = 0; i < 12; i++) {
			const w = 10 - i * 0.75,
				lean = Math.sin(i) * 0.55;
			put.tube([lean, 1.4 + i * 2.8, 44], [w, 2.8, w], ink, undefined, 1, 22);
			for (let k = 0; k < 9; k++) {
				const a = k * 0.698;
				put.box(
					[
						lean + (Math.sin(a) * w) / 2,
						1.4 + i * 2.8,
						44 + (Math.cos(a) * w) / 2,
					],
					[0.16, 2.8, 0.3],
					steel,
					[0, a, 0],
				);
			}
			for (let j = 0; j < 3; j++)
				put.tube(
					[lean, 0.4 + j * 0.93 + i * 2.8, 44],
					[w + 0.16, 0.12, w + 0.16],
					steel,
					undefined,
					1,
					22,
				);
		}
		put.tube([0, 38, 44], [0.6, 9, 0.6], steel, undefined, 0.1);
	}
	if (index === 3) {
		for (const [w, h] of [
			[14, 6],
			[10, 12],
			[7, 24],
			[5, 28],
			[3, 31],
			[1, 35],
		]) {
			put.box([0, h / 2, 43], [w, h, w], lime);
			put.box([0, h, 43], [w + 0.3, 0.3, w + 0.3], cream);
			for (let i = 1; i < w; i++) {
				put.box([i - w / 2, h / 2, 42.94 - w / 2], [0.5, h - 0.7, 0.16], ink);
				put.box(
					[w / 2 + 0.06, h / 2, 43 - w / 2 + i],
					[0.16, h - 0.7, 0.5],
					ink,
				);
			}
		}
		put.tube([0, 37, 43], [0.3, 7, 0.3], steel, undefined, 0.15);
	}
}
/** People and shared flowers in whichever square the room is visiting. */
export function company(scene: B.Scene) {
	type Guest = ReturnType<typeof human> & {
		badge: B.Mesh;
		tex: B.DynamicTexture;
		label: string;
		place: number;
	};
	const guests = new Map<number, Guest>(),
		flowers = new Map<string, B.TransformNode>();
	const world = (place: number, x: number, z: number) => {
		const [a, b] = squares[place],
			s = Math.sign(b);
		return new B.Vector3(a + x * s, 0.23, b + z * s);
	};
	function meet(id: number) {
		const found = guests.get(id);
		if (found) return found;
		const person = human(scene, colors[id], id);
		const badge = B.MeshBuilder.CreatePlane(
			`no-shadow ${names[id]}`,
			{ width: 1.3, height: 0.3 },
			scene,
		);
		badge.parent = person.root;
		badge.position.y = 2.12;
		badge.billboardMode = B.Mesh.BILLBOARDMODE_ALL;
		const tex = new B.DynamicTexture(
			names[id],
			{ width: 416, height: 96 },
			scene,
			true,
		);
		tex.hasAlpha = true;
		const mat = new B.StandardMaterial(names[id], scene);
		mat.emissiveTexture = tex;
		mat.fogEnabled = false;
		mat.opacityTexture = tex;
		mat.disableLighting = true;
		badge.material = mat;
		const guest = { ...person, badge, tex, label: "", place: -1 };
		guests.set(id, guest);
		return guest;
	}
	function write(guest: Guest, label: string) {
		if (guest.label === label) return;
		guest.label = label;
		const c = guest.tex.getContext() as CanvasRenderingContext2D;
		c.clearRect(0, 0, 416, 96);
		c.fillStyle = "#0c1519";
		c.beginPath();
		c.roundRect(4, 4, 408, 88, 44);
		c.fill();
		c.fillStyle = "#ffffff";
		c.font = "600 46px system-ui";
		c.textAlign = "center";
		c.textBaseline = "middle";
		c.fillText(label, 208, 50, 380);
		guest.tex.update();
	}
	function grow(place: number, id: number) {
		const root = new B.TransformNode("garden", scene),
			[x, z] = plot(id);
		root.position.copyFrom(world(place, x, z));
		const put = builder(scene, root),
			green = material(scene, "fabric", "#4f7a45"),
			petal = material(scene, "fabric", colors[id]);
		put.tube([0, 0.72, 0], [0.025, 0.64, 0.025], green);
		for (const s of [-1, 1])
			put.ball([s * 0.09, 0.62, 0], [0.2, 0.05, 0.09], green, [0, 0, s * 0.6]);
		for (let j = 0; j < 8; j++) {
			const a = j * 0.785;
			put.ball(
				[Math.sin(a) * 0.09, 1.05, Math.cos(a) * 0.09],
				[0.09, 0.03, 0.17],
				petal,
				[-0.35, a, 0],
			);
		}
		put.ball(
			[0, 1.06, 0],
			[0.09, 0.06, 0.09],
			material(scene, "fabric", "#e3b04a"),
		);
		put.done();
		return root;
	}
	return {
		/** Draws the room and returns where this player stands. */
		show(view: View, dt: number) {
			const me = view.people.find((p) => p.id === view.me);
			if (!me) return;
			for (const [id, guest] of guests)
				if (!view.people.some((p) => p.id === id && p.place === me.place)) {
					guest.root.setEnabled(false);
					guest.rest();
					guest.place = -1;
				}
			for (const p of view.people) {
				if (p.place !== me.place) continue;
				const guest = meet(p.id),
					{ root } = guest,
					goal = world(p.place, p.x, p.z),
					south = squares[p.place][1] < 0 ? Math.PI : 0;
				root.setEnabled(true);
				write(guest, p.sign || names[p.id] + (p.id === me.id ? " · You" : ""));
				if (guest.place !== p.place) root.position.copyFrom(goal);
				guest.place = p.place;
				const gap = B.Vector3.Distance(goal, root.position),
					moving = gap > 0.06 && !p.sitting;
				const heading = Math.atan2(
					goal.x - root.position.x,
					goal.z - root.position.z,
				);
				B.Vector3.LerpToRef(root.position, goal, ease(dt, 8), root.position);
				root.rotation.y = turn(
					root.rotation.y,
					p.sitting
						? south + ((p.id % 2 ? -1 : 1) * Math.PI) / 2
						: moving
							? heading
							: root.rotation.y,
					ease(dt, 9),
				);
				guest.pose(
					moving,
					p.sitting,
					!!p.sign,
					p.look,
					gap > 0.35,
					p.id === me.id,
					1.2,
				);
			}
			squares.forEach((_, place) => {
				for (let id = 0; id < names.length; id++) {
					const key = `${place}/${id}`,
						planted = !!(view.flowers[place] & (1 << id));
					let bloom = flowers.get(key);
					if (planted && !bloom) {
						bloom = grow(place, id);
						flowers.set(key, bloom);
					}
					bloom?.setEnabled(planted);
				}
			});
			return { place: me.place, at: guests.get(me.id)?.root.position };
		},
		hide() {
			for (const guest of guests.values()) {
				guest.root.setEnabled(false);
				guest.place = -1;
			}
			for (const bloom of flowers.values()) bloom.setEnabled(false);
		},
	};
}
