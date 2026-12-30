import * as B from "babylonjs";
import "babylonjs-loaders";
import {
	altitude,
	country,
	forest,
	offRoad,
} from "../../packages/contracts/land.ts";
import { ease, turn } from "./realism";

/** Species: height in metres, how close a walker may come, walking and running speed. */
const species = {
	deer: [1.35, 13, 1.1, 9],
	stag: [2.1, 15, 1.2, 9],
	fox: [0.62, 11, 1, 7],
	wolf: [0.95, 9, 1.2, 8],
	horse: [2.05, 5, 1.4, 10],
	cow: [1.55, 1.6, 0.8, 3.2],
	bull: [1.7, 1.8, 0.8, 4],
};
type Species = keyof typeof species;
const herds: [Species, number, number, number, number][] = [
	["deer", forest[0] + 34, -118, 7, 16],
	["stag", forest[0] + 40, -128, 2, 18],
	["deer", forest[0] - 46, -226, 5, 18],
	["fox", forest[0] - 30, -150, 2, 22],
	["wolf", forest[0] + 40, -246, 3, 20],
	["cow", 214, 34, 5, 13],
	["bull", 226, 40, 1, 9],
	["cow", -36, 232, 4, 13],
	["horse", -168, 150, 5, 20],
	["deer", 268, -268, 5, 18],
	["horse", 380, 210, 3, 24],
];
type Animal = {
	kind: Species;
	x: number;
	z: number;
	yaw: number;
	goal: number[];
	speed: number;
	wait: number;
	fright: number;
	home: number[];
	range: number;
	node?: B.TransformNode;
	clips: B.AnimationGroup[];
	playing: string;
};
/** Herds that graze, wander and run from anything that comes too close. */
export function wildlife(scene: B.Scene, low: boolean) {
	let seed = 7;
	const next = () => {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	};
	const open = (x: number, z: number) =>
		country(x, z, 0.7) && offRoad(x, z) > 7;
	const animals: Animal[] = herds.flatMap(([kind, x, z, count, range]) =>
		Array.from({ length: low ? Math.ceil(count / 2) : count }, () => {
			let a = x,
				b = z;
			for (let k = 0; k < 20; k++) {
				const p = x + (next() - 0.5) * range * 1.4,
					q = z + (next() - 0.5) * range * 1.4;
				if (!open(p, q)) continue;
				[a, b] = [p, q];
				break;
			}
			return {
				kind,
				x: a,
				z: b,
				yaw: next() * 6.3,
				goal: [a, b],
				speed: 0,
				wait: next() * 9,
				fright: 0,
				home: [x, z],
				range,
				clips: [],
				playing: "",
			};
		}),
	);
	const packs = new Map<Species, Promise<B.AssetContainer>>();
	function appear(a: Animal) {
		const node = new B.TransformNode(a.kind, scene);
		a.node = node;
		let pack = packs.get(a.kind);
		if (!pack) {
			pack = B.LoadAssetContainerAsync(`/animals/${a.kind}.glb`, scene);
			packs.set(a.kind, pack);
		}
		pack
			.then((p) => {
				if (scene.isDisposed) return;
				const copy = p.instantiateModelsToScene((n) => n, false, {
					doNotInstantiate: true,
				});
				for (const root of copy.rootNodes) root.parent = node;
				const { min, max } = node.getHierarchyBoundingVectors();
				const size =
					(species[a.kind][0] / (max.y - min.y)) * (0.9 + 0.2 * next());
				node.scaling.setAll(size);
				for (const m of node.getChildMeshes()) {
					m.receiveShadows = true;
					m.isPickable = false;
				}
				a.clips = copy.animationGroups;
				for (const c of a.clips) {
					c.enableBlending = true;
					c.blendingSpeed = 0.08;
				}
				a.playing = "";
			})
			.catch((e) => {
				if (!scene.isDisposed) console.warn("Animal unavailable", e);
			});
	}
	function play(a: Animal, name: string, rate = 1) {
		for (const c of a.clips) c.speedRatio = rate;
		if (a.playing === name) return;
		a.playing = name;
		for (const c of a.clips) {
			if (c.name === name) c.start(true);
			else c.stop();
		}
	}

	// A small flock that circles wherever the viewer goes.
	const feather = new B.StandardMaterial("feather", scene);
	feather.diffuseColor = new B.Color3(0.07, 0.07, 0.08);
	feather.specularColor = B.Color3.Black();
	feather.backFaceCulling = false;
	const wing = (s: number) => {
		const m = new B.Mesh("no-shadow wing", scene),
			d = new B.VertexData();
		d.positions = [
			0,
			0,
			0.16,
			0,
			0,
			-0.14,
			s * 0.34,
			0,
			-0.02,
			s * 0.62,
			0,
			-0.16,
		];
		d.indices = [0, 1, 2, 2, 1, 3];
		d.normals = Array.from({ length: 4 }, () => [0, 1, 0]).flat();
		d.applyToMesh(m);
		m.material = feather;
		m.setEnabled(false);
		m.isPickable = false;
		return m;
	};
	const sides = [wing(-1), wing(1)];
	const flock = Array.from({ length: low ? 7 : 15 }, (_, i) => {
		const root = new B.TransformNode("bird", scene);
		const wings = sides.map((w) => {
			const copy = w.createInstance("no-shadow bird");
			copy.parent = root;
			return copy;
		});
		return { root, wings, phase: i * 1.7 };
	});
	let clock = 0;
	return {
		/** Whether something of this radius would touch an animal. */
		touches: (x: number, z: number, r: number) =>
			animals.some(
				(a) => a.node?.isEnabled() && Math.hypot(a.x - x, a.z - z) < r,
			),
		update(dt: number, x: number, z: number, speed: number, inside: boolean) {
			clock += dt;
			for (const { root, wings, phase } of flock) {
				const t = clock * 0.16 + phase * 0.09,
					r = 34 + 9 * Math.sin(phase * 3);
				root.setEnabled(!inside);
				root.position.set(
					x + r * Math.cos(t) + 7 * Math.sin(phase),
					altitude(x, z) + 25 + 4 * Math.sin(clock * 0.3 + phase),
					z + r * Math.sin(t) + 7 * Math.cos(phase * 2),
				);
				root.rotation.y = -t;
				const glide = Math.sin(clock * 0.7 + phase) > 0.35;
				const flap = glide ? 0.14 : 0.62 * Math.sin(clock * 11 + phase);
				wings[0].rotation.z = -flap;
				wings[1].rotation.z = flap;
			}
			for (const a of animals) {
				const gap = Math.hypot(a.x - x, a.z - z),
					seen = !inside && gap < (low ? 110 : 170);
				if (seen && !a.node) appear(a);
				a.node?.setEnabled(seen);
				if (!seen) {
					if (a.playing) {
						for (const c of a.clips) c.stop();
						a.playing = "";
					}
					continue;
				}
				const [, near, walk, run] = species[a.kind];
				const alarm =
					near + Math.min(22, Math.abs(speed) * (near > 4 ? 1.1 : 0.25));
				if (gap < alarm) {
					a.fright = 2.4;
					const away = Math.atan2(a.x - x, a.z - z) + (next() - 0.5) * 0.7;
					a.goal = [a.x + Math.sin(away) * 30, a.z + Math.cos(away) * 30];
				}
				a.fright = Math.max(0, a.fright - dt);
				a.wait -= dt;
				if (a.wait < 0 && !a.fright) {
					a.wait = 6 + next() * 14;
					const goal = [
						a.home[0] + (next() - 0.5) * 2 * a.range,
						a.home[1] + (next() - 0.5) * 2 * a.range,
					];
					if (open(goal[0], goal[1])) a.goal = goal;
				}
				const left = Math.hypot(a.goal[0] - a.x, a.goal[1] - a.z);
				const wanted = left < 0.8 ? 0 : a.fright ? run : walk;
				a.speed += (wanted - a.speed) * ease(dt, a.fright ? 3.5 : 2);
				if (left > 0.8)
					a.yaw = turn(
						a.yaw,
						Math.atan2(a.goal[0] - a.x, a.goal[1] - a.z),
						ease(dt, a.fright ? 5 : 1.8),
					);
				if (a.speed > 0.05) {
					const p = a.x + Math.sin(a.yaw) * a.speed * dt,
						q = a.z + Math.cos(a.yaw) * a.speed * dt;
					if (country(p, q, 0.6)) {
						a.x = p;
						a.z = q;
					} else {
						const side = a.yaw + 1.3;
						a.goal = [a.x + Math.sin(side) * 12, a.z + Math.cos(side) * 12];
					}
				}
				if (!a.node) continue;
				a.node.position.set(a.x, altitude(a.x, a.z), a.z);
				a.node.rotation.y = a.yaw;
				a.node.rotation.x = -Math.atan(
					(altitude(a.x + Math.sin(a.yaw), a.z + Math.cos(a.yaw)) -
						altitude(a.x - Math.sin(a.yaw), a.z - Math.cos(a.yaw))) /
						2,
				);
				if (a.speed > walk * 1.6)
					play(a, "Gallop", Math.max(0.6, a.speed / (run * 0.95)));
				else if (a.speed > 0.25) play(a, "Walk", a.speed / walk);
				else play(a, a.wait > 5 ? "Eating" : "Idle");
			}
		},
	};
}
