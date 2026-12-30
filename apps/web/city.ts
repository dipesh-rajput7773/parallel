import * as B from "babylonjs";
import {
	atShop,
	bazaar,
	brands,
	clearRoad,
	collide,
	distance,
	district,
	districts,
	home,
	lamps,
	lane,
	lap,
	loops,
	onFoot,
	openBlock,
	type Pose,
	passable,
	pavement,
	roomy,
	routes,
	squareAt,
	squares,
	stops,
	trees,
	walkable,
} from "../../packages/contracts/city.ts";
import {
	crash,
	roll as handle,
	hurt,
	parked,
	lock as steerLock,
} from "../../packages/contracts/drive.ts";
import {
	bill,
	prices,
	rewards,
	slidePay,
} from "../../packages/contracts/earn.ts";
import {
	altitude,
	bay,
	fort,
	offRoad,
	reach,
} from "../../packages/contracts/land.ts";
import { inMall, mall, unitAt, units } from "../../packages/contracts/mall.ts";
import { goods, storeName, title } from "../../packages/contracts/market.ts";
import type { View } from "../../packages/contracts/meet.ts";
import { residents } from "../../packages/contracts/people.ts";
import {
	balance,
	grounded,
	jump,
	knock,
	upright,
} from "../../packages/contracts/physics.ts";
import { trade, VISIT } from "../../packages/contracts/trade.ts";
import {
	atBay,
	fleet,
	type Mods,
	performance as rating,
	type Shape,
	stock,
} from "../../packages/contracts/tuning.ts";
import { market } from "./bazaar";
import { clutter } from "./clutter";
import { countryside } from "./country";
import { plain } from "./detail";
import { effects } from "./effects";
import { look } from "./look";
import { mallBuilding } from "./mall";
import { cash, earn, fitted, fittings, happened } from "./memory";
import { human } from "./models";
import {
	atmosphere,
	builder,
	calm,
	daylight,
	ease,
	type Kind,
	material,
	nursery,
	panel,
	turn,
} from "./realism";
import { soundscape } from "./sound";
import { street } from "./street";
import { cafe, company, landmark } from "./terrace";
import { vehicle } from "./vehicles";
import { wildlife } from "./wildlife";
export type Door = "" | "shop" | "cafe" | "garage" | "talk" | "food";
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
	door: Door;
	car: number;
	/** Resident within speaking distance, or -1. */
	person: number;
	/** Nitro left from 0 to 1, or -1 when none is fitted. */
	nitro: number;
	boosting: boolean;
	/** Condition of the guest and of the car, from 0 to 1. */
	health: number;
	condition: number;
	cash: number;
	/** Short news line, and the place marked on the map. */
	note: string;
	mark: number[];
	/** Name of the car being driven. */
	ride: string;
};
export type Spot = Pose & { driving: boolean; car?: number };
export function city(
	canvas: HTMLCanvasElement,
	low: boolean,
	show: (h: Hud) => void,
	open: (i: number) => void,
	enter: (door: Exclude<Door, "" | "food">, index: number) => void,
	saved?: Spot,
	save?: (s: Spot) => void,
) {
	const engine = new B.Engine(canvas, plain(low), {
			// The lens pipeline smooths edges itself, so a second pass would be wasted.
			powerPreference: "high-performance",
		}),
		scene = new B.Scene(engine),
		V = B.Vector3;
	// Nothing is drawn while the city is being built, so skip the re-check of every
	// material on every mesh that each new texture would cause.
	scene.blockMaterialDirtyMechanism = true;
	const camera = new B.FreeCamera("chase", new V(), scene);
	camera.minZ = 0.25;
	camera.fov = 0.94;
	const { daytime } = atmosphere(scene, camera, low, daylight);
	const sound = soundscape("city");
	const mat = (kind: Kind, hex: string) => material(scene, kind, hex);
	const town = builder(scene, undefined, { cell: 40 }),
		skyline = builder(scene, undefined, { cell: 130, casts: false });
	const asphalt = mat("asphalt", "#5f5e5a"),
		white = mat("paint", "#dcd8cc"),
		amber = mat("paint", "#cf9a3c"),
		dark = mat("smooth", "#24272b"),
		steel = mat("metal", "#8b9095"),
		glass = mat("glass", "#ffffff"),
		bulb = mat("lamp", "#ffe2b0"),
		pale = mat("concrete", "#cfc8ba"),
		kerbs = mat("kerb", "#e3b02c"),
		roofing = mat("concrete", "#9b958b");
	skyline.box([0, -0.1, 0], [190, 0.2, 190], asphalt);
	for (const a of [-40, 0, 40]) {
		for (let b = -76; b <= 76; b += 4) {
			if (Math.abs(b % 40) < 8) continue;
			for (const offset of [-0.14, 0.14]) {
				town.box([a + offset, 0, b], [0.1, 0.02, 3.95], amber);
				town.box([b, 0, a + offset], [3.95, 0.02, 0.1], amber);
			}
			for (const s of [-1, 1]) {
				town.box([a + s * 5.7, 0, b], [0.11, 0.02, 3.96], white);
				town.box([b, 0, a + s * 5.7], [3.96, 0.02, 0.11], white);
			}
		}
		for (const b of [-40, 0, 40])
			for (let j = -5; j <= 5; j++)
				for (const s of [-1, 1]) {
					town.box([a + j, 0, b + s * 6], [0.52, 0.026, 1.7], white);
					town.box([a + s * 6, 0, b + j], [1.7, 0.026, 0.52], white);
				}
	}

	const shops = street(scene, town);
	// Facade detail is placed by distance along the wall, height and depth from it.
	type Facade = (
		along: number,
		y: number,
		out: number,
		w: number,
		h: number,
		d: number,
		m: B.Material,
		round?: boolean,
	) => void;
	function facade(cx: number, cz: number, axis: "x" | "z", s: number): Facade {
		return (along, y, out, w, h, d, m, round) => {
			const depth = s * (5.95 + out);
			const at =
				axis === "x"
					? [cx + depth, y, cz + along]
					: [cx + along, y, cz + depth];
			if (round)
				town.tube(
					at,
					[w, d, h],
					m,
					axis === "x" ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0],
					1,
					18,
				);
			else town.box(at, axis === "x" ? [d, h, w] : [w, h, d], m);
		};
	}
	const shades = [
		["#c98b74", "#d8ab8c", "#b97560", "#dcc0a0"],
		["#a5533f", "#c9a27e", "#93503f", "#d2bfa3"],
		["#d9d2c4", "#c4bdb0", "#b9c0c2", "#cdbfa8"],
		["#8a4a3a", "#a08a76", "#6f4438", "#b5a591"],
	];
	const awnings = ["#a63d32", "#2d6a66", "#c98a2e", "#3d5a80"];
	for (const x of [-60, -20, 20, 60])
		for (const z of [-60, -20, 20, 60]) {
			const i = district(x, z),
				sz = Math.sign(z);
			town.box([x, 0.08, z], [28, 0.2, 28], mat("paving", "#b9ada0"));
			for (const s of [-1, 1]) {
				town.box([x, 0.085, z + s * 13.92], [28.1, 0.23, 0.26], kerbs);
				town.box([x + s * 13.92, 0.085, z], [0.26, 0.23, 28.1], kerbs);
			}
			for (const u of openBlock(x, z) ? [] : [-1, 1])
				for (const v of [-1, 1]) {
					const a = x + 6 * u,
						b = z + 6 * v,
						pick = Math.abs(x * 3 + z + u * 9 + v * 5);
					const villa = x === -20 && z === 20 && u === 1,
						old = i < 2,
						modern = i === 2;
					const floors = villa ? 2 : (old ? 2 : 6) + (pick % (old ? 3 : 8));
					const height = floors * 3.35 + 0.5;
					const hue = villa ? "#e9dcc3" : shades[i][(pick >> 1) % 4];
					const wall = mat(
							modern
								? "concrete"
								: i === 3
									? "brick"
									: i === 1 && pick % 2
										? "stone"
										: "plaster",
							hue,
						),
						trim = mat("plaster", i === 0 ? "#f1e4d2" : "#ddd4c4");
					town.box([a, height / 2, b], [11.9, height, 11.9], wall);
					for (const [axis, s] of [
						["x", u],
						["z", v],
					] as const) {
						const put = facade(a, b, axis, s);
						if (!villa)
							shops.dress(
								a,
								b,
								axis,
								s,
								i,
								pick,
								// The showroom fronts already fill the middle of these walls.
								(k) =>
									axis === "x" ||
									Math.abs(x) !== 20 ||
									Math.abs(z) !== 20 ||
									v !== -sz ||
									Math.abs(a + k - x) > 6.7,
							);
						put(0, height / 2, 0, 11.8, height - 0.6, 0.1, glass);
						const pier = modern ? 0.16 : villa ? 1.1 : 0.92;
						for (let k = -6; k <= 6; k += 2)
							put(
								k,
								height / 2,
								0.17,
								Math.abs(k) === 6 ? pier / 2 + 0.1 : pier,
								height,
								modern ? 0.4 : 0.34,
								modern ? steel : wall,
							);
						for (let j = 0; j <= floors; j++) {
							const y = j * 3.35;
							const tall = modern ? 0.62 : old ? 1.6 : 1.35;
							put(0, y + 0.1, 0.14, 11.9, tall, 0.3, wall);
							if (j && !modern) put(0, y - 0.62, 0.24, 11.95, 0.1, 0.56, trim);
							if (modern && j) put(0, y + 0.1, 0.25, 11.95, 0.1, 0.5, steel);
							if (!old || j === floors || !j) continue;
							for (let k = -5; k <= 5; k += 2) {
								if (i === 0) {
									put(k, y + 2.42, 0.2, 1.36, 1.36, 0.34, trim, true);
									put(k, y + 2.38, 0.22, 1.06, 1.06, 0.34, glass, true);
									put(k, y + 1.92, 0.235, 1.06, 0.95, 0.34, glass);
									for (const e of [-1, 1])
										put(k + e * 0.6, y + 1.75, 0.22, 0.15, 1.5, 0.34, trim);
								}
								put(k, y + 0.93, 0.25, 1.3, 0.09, 0.5, trim);
								if ((k + pick) % 3 === 0) {
									put(k, y + 0.55, 0.5, 1.7, 0.14, 1, trim);
									for (let r = -3; r <= 3; r++)
										put(k + r * 0.25, y + 1, 0.92, 0.04, 0.8, 0.04, dark);
									put(k, y + 1.4, 0.92, 1.7, 0.06, 0.07, dark);
								} else if ((k + pick) % 5 === 0)
									put(k + 0.2, y + 1.25, 0.5, 0.8, 0.55, 0.4, pale);
							}
						}
						if (old && !villa)
							for (let k = -4; k <= 4; k += 4) {
								const cloth = mat(
									"fabric",
									awnings[(pick + k + 4) % awnings.length],
								);
								put(k, 2.86, 0.62, 2.9, 0.07, 1.1, cloth);
								put(k, 2.73, 1.16, 2.9, 0.28, 0.05, cloth);
							}
					}
					town.box([a, height + 0.03, b], [11.7, 0.1, 11.7], roofing);
					if (!villa && height < 26 && pick % 4 === 1)
						shops.advertise(
							a + u * 4.6,
							height + 0.5,
							b,
							[u, 0],
							(pick >> 2) % 2,
						);
					for (const s of [-1, 1]) {
						town.box([a + s * 5.95, height + 0.3, b], [0.3, 0.8, 12.2], wall);
						town.box([a, height + 0.3, b + s * 5.95], [12.2, 0.8, 0.3], wall);
						town.box([a + s * 5.98, height + 0.73, b], [0.5, 0.1, 12.5], trim);
						town.box([a, height + 0.73, b + s * 5.98], [12.5, 0.1, 0.5], trim);
					}
					if (i === 0 && !villa) {
						const cx = a + u * 4,
							cz = b + v * 4;
						for (const s of [-1, 1])
							for (const t of [-1, 1])
								town.tube(
									[cx + s * 0.9, height + 1.5, cz + t * 0.9],
									[0.2, 1.8, 0.2],
									trim,
								);
						town.box([cx, height + 2.45, cz], [2.7, 0.14, 2.7], trim);
						town.ball([cx, height + 2.5, cz], [2.1, 2.2, 2.1], wall);
						town.tube(
							[cx, height + 3.9, cz],
							[0.12, 0.8, 0.12],
							mat("metal", "#d9a948"),
							undefined,
							0.1,
						);
					} else if (old)
						town.tube(
							[a - u * 2, height + 0.95, b + v * 2],
							[1.7, 1.7, 1.7],
							mat("smooth", "#1f2124"),
							undefined,
							0.86,
						);
					else {
						town.box([a, height + 1.2, b], [6, 2.4, 6], wall);
						for (const s of [-1, 1])
							town.box(
								[a + s * 4.2, height + 0.7, b + 1],
								[1.6, 1.3, 2.2],
								steel,
							);
						if (i === 3 && pick % 2) {
							town.tube(
								[a + 2, height + 4.6, b - 2],
								[2.8, 2.8, 2.8],
								mat("wood", "#7c5a42"),
							);
							town.tube(
								[a + 2, height + 6.5, b - 2],
								[3.1, 1, 3.1],
								dark,
								undefined,
								0.02,
							);
							for (const s of [-1, 1])
								for (const t of [-1, 1])
									town.box(
										[a + 2 + s, height + 2.8, b - 2 + t],
										[0.14, 1.2, 0.14],
										dark,
									);
						} else town.box([a, height + 5, b], [0.14, 6, 0.14], steel);
					}
				}
			if (Math.abs(x) === 20 && Math.abs(z) === 20) {
				const front = (y: number, out: number, mesh: B.Mesh) => {
					mesh.position.set(x, y, sz * (8.05 - out));
					mesh.rotation.y = sz < 0 ? Math.PI : 0;
				};
				front(
					1.62,
					0.42,
					panel(
						scene,
						`window ${i}`,
						[9.6, 2.85],
						(c, w, h) => {
							const g = c.createLinearGradient(0, 0, 0, h);
							g.addColorStop(0, "#f7dcae");
							g.addColorStop(0.72, "#8f6a4a");
							g.addColorStop(0.73, "#5d4433");
							g.addColorStop(1, "#33261e");
							c.fillStyle = g;
							c.fillRect(0, 0, w, h);
							for (let k = 0; k < 6; k++) {
								const left = 24 + k * 170;
								if (k === 2 || k === 3) continue;
								for (let r = 0; r < 3; r++) {
									c.fillStyle = "#3d2b20";
									c.fillRect(left, 92 + r * 62, 126, 7);
									for (let n = 0; n < 4; n++) {
										c.fillStyle = [
											["#b4552f", "#d8a14a", "#7a2f38", "#e4d2ac"],
											["#3c6c78", "#c9cdd0", "#274b6b", "#e0e4e4"],
											["#e8e6e0", "#c4492e", "#26292e", "#6f8f9b"],
											["#34507a", "#5f7ba3", "#22334f", "#8a6a4c"],
										][i][(n + r + k) % 4];
										c.fillRect(left + 5 + n * 30, 58 + r * 62, 24, 34);
									}
								}
							}
							c.fillStyle = "#1e2226";
							for (let k = 0; k <= 6; k++) c.fillRect(k * 170 - 4, 0, 10, h);
							c.fillRect(0, 0, w, 9);
							c.fillRect(0, h - 16, w, 16);
							c.fillStyle = "#d5d9da";
							c.fillRect(496, 130, 5, 80);
							c.fillRect(524, 130, 5, 80);
						},
						0.55,
					),
				);
				const board = panel(
					scene,
					brands[i],
					[9.6, 1.1],
					(c, w, h) => {
						c.fillStyle = ["#5e2620", "#173a4c", "#1f2226", "#5b1d22"][i];
						c.fillRect(0, 0, w, h);
						c.fillStyle = "#f6ead2";
						c.font = "600 76px Georgia";
						c.textAlign = "center";
						c.textBaseline = "middle";
						c.fillText(brands[i], w / 2, h / 2 + 4);
					},
					0.4,
				);
				front(3.75, 0.62, board);
				town.box([x, 3.75, sz * 7.55], [9.8, 1.25, 0.2], dark);
			}
		}
	const plant = nursery(scene);
	market(scene, bazaar, town.within(bazaar[0], 0.18, bazaar[1]), plant);
	squares.forEach(([x, z], i) => {
		cafe(scene, town.within(x, 0, z, Math.sign(z)), plant, i);
		landmark(
			scene,
			skyline.within(x, 0, z + Math.sign(z) * 14, Math.sign(z)),
			i,
		);
	});
	const tend = countryside(scene, plant, low);
	const arcade = mallBuilding(scene, low, plant);
	const guests = company(scene);
	const plaque = panel(
		scene,
		"HOME",
		[2.2, 0.55],
		(c, w, h) => {
			c.fillStyle = "#213a37";
			c.fillRect(0, 0, w, h);
			c.fillStyle = "#f3dfb4";
			c.font = "600 150px Georgia";
			c.textAlign = "center";
			c.textBaseline = "middle";
			c.fillText("No. 1 · Home", w / 2, h / 2);
		},
		0.35,
	);
	plaque.position.set(-7.5, 3.05, 20);
	plaque.rotation.y = -Math.PI / 2;
	const timber = mat("wood", "#6b4430");
	town.box([-7.62, 1.35, 20], [0.2, 2.5, 2.3], mat("plaster", "#f4ead8"));
	town.box([-7.55, 1.3, 20], [0.16, 2.25, 1.8], timber);
	town.box([-7.45, 1.3, 20], [0.06, 2.2, 0.04], dark);
	for (const s of [-1, 1]) {
		town.ball([-7.42, 1.25, 20 + s * 0.16], [0.09, 0.09, 0.09], steel);
		town.box([-7.3, 2.1, 20 + s * 1.35], [0.2, 0.36, 0.2], bulb);
	}
	trees.forEach(([x, z], k) => {
		plant(
			x < 0 && z < 0 ? "palm" : "tree",
			x,
			0.18,
			z,
			0.9 + ((k * 7) % 5) * 0.06,
		);
		town.box([x, 0.19, z], [1.1, 0.03, 1.1], mat("concrete", "#4c3b30"));
	});
	for (const [x, z] of lamps) {
		const toward = Math.sign(40 * Math.round(x / 40) - x);
		town.tube([x, 0.4, z], [0.3, 0.5, 0.3], dark);
		town.tube([x, 2.9, z], [0.13, 5.6, 0.13], dark, undefined, 0.7);
		town.box([x + toward * 0.6, 5.68, z], [1.3, 0.07, 0.07], dark);
		town.box([x + toward * 1.2, 5.64, z], [0.7, 0.1, 0.24], dark);
		town.box([x + toward * 1.2, 5.58, z], [0.56, 0.03, 0.17], bulb);
	}
	town.done();
	skyline.done();
	shops.done();

	const models = fleet.map((c) => vehicle(scene, c.shape, c.paint));
	const cars = models.map((m) => m.root);
	let ratings = fittings().map((m, i) => rating(i, m));
	fittings().forEach((m, i) => {
		models[i].fit(m);
		const [a, b, heading] = fleet[i].spot;
		settle(cars[i], a, b, heading);
	});
	const kindsPassing: Shape[] = [
		"hatch",
		"saloon",
		"auto",
		"suv",
		"pickup",
		"hatch",
		"saloon",
		"suv",
	];
	const traffic = Array.from({ length: low ? 4 : 8 }, (_, i) => ({
		...vehicle(
			scene,
			kindsPassing[i],
			kindsPassing[i] === "auto"
				? "#1f7a45"
				: ["#d9d7d0", "#3a3d42", "#7f2a26", "#8d959b", "#e8e4d9", "#2b4a5e"][
						i % 6
					],
		),
		loop: i % loops.length,
		travelled: lap * (i < loops.length ? 0.42 : 0.86) + i * 3,
		speed: 0,
		stuck: 0,
		/** Seconds left standing after a crash, and bodywork from 0 to 1. */
		halt: 0,
		/** When it last stopped for a crash, and seconds left hurrying away. */
		struck: -99,
		flee: 0,
		sound: 1,
		shape: kindsPassing[i],
	}));
	cars.forEach((c, i) => {
		shops.headlights(c, () => car === i);
	});
	for (const t of traffic) shops.headlights(t.root, () => true);
	const wear = effects(scene, low);
	const animals = wildlife(scene, low),
		loose = clutter(scene);
	const { root: avatar, pose } = human(scene, "#ee6831", look() ?? 0);
	const strollers = residents.filter((p) => !p.post).slice(0, low ? 8 : 16);
	const walkers = [...strollers, ...residents.filter((p) => p.post)].map(
		(who, i) => ({
			...human(
				scene,
				["#3b687f", "#782850", "#e2ae43", "#228878"][i % 4],
				who.look === (look() ?? 0) ? 0 : who.look,
			),
			who,
			index: residents.indexOf(who),
			at: who.post ? [who.post[0], who.post[1]] : [0, 0],
			/** How far a collision has moved them from their usual path. */
			off: [0, 0],
			clock: i * 2.7,
			stance: upright(),
			shaken: -99,
			/** Seconds left running scared, and limping after a knock. */
			panic: 0,
			limp: 0,
		}),
	);

	const room = new B.TransformNode("loft", scene),
		lounge = new B.TransformNode("lounge", scene),
		bedroom = new B.TransformNode("bedroom", scene);
	room.position.y = 50;
	lounge.parent = bedroom.parent = room;
	const shell = builder(scene, room),
		cream = mat("smooth", "#eee5d6"),
		oak = mat("wood", "#c49a6c"),
		boards = mat("planks", "#a07850"),
		linen = mat("fabric", "#e6ddcd"),
		brass = mat("metal", "#c9a15a");
	shell.box([0, 0, 0], [14, 0.2, 12], boards);
	shell.box([0, 3.3, 0], [14.4, 0.2, 12.4], mat("smooth", "#ffffff"));
	shell.box([-7.1, 1.6, 0], [0.2, 3.4, 12.4], cream);
	shell.box([0, 1.6, -6.1], [14.4, 3.4, 0.2], cream);
	shell.box([0, 1.6, 6.1], [14.4, 3.4, 0.2], mat("smooth", "#c9b8a2"));
	shell.box([7.1, 0.25, 0], [0.2, 0.5, 12.4], cream);
	shell.box([7.1, 3, 0], [0.2, 0.5, 12.4], cream);
	for (let k = -6; k <= 6; k += 3)
		shell.box([7.1, 1.6, k], [0.12, 2.6, 0.1], dark);
	for (const s of [-1, 1]) shell.box([6.9, 1.7, s * 5.4], [0.1, 3, 1.1], linen);
	shell.box([0, 0.17, 6], [14, 0.14, 0.05], linen);
	shell.box([-6.98, 0.17, 0], [0.05, 0.14, 12], linen);
	shell.tube(
		[5.9, 0.4, 5],
		[0.55, 0.62, 0.55],
		mat("smooth", "#b9654a"),
		undefined,
		1.25,
	);
	shell.done();
	const sitting = builder(scene, lounge),
		clay = mat("fabric", "#a5533a"),
		olive = mat("fabric", "#6f7550");
	sitting.box([-0.6, 0.115, 1.6], [6, 0.03, 4], mat("fabric", "#8b5a49"));
	sitting.box([-0.6, 0.12, 1.6], [5.5, 0.03, 3.5], linen);
	sitting.box([-1, 0.36, 4.6], [3.6, 0.3, 1.3], clay);
	for (const s of [-1, 1]) {
		sitting.box([-1 + s * 0.82, 0.58, 4.5], [1.58, 0.2, 1.15], clay);
		sitting.box(
			[-1 + s * 0.82, 0.92, 5.05],
			[1.55, 0.66, 0.3],
			clay,
			[-0.14, 0, 0],
		);
		sitting.box([-1 + s * 1.88, 0.55, 4.6], [0.24, 0.62, 1.3], clay);
		sitting.ball([-1 + s * 1.3, 0.92, 4.72], [0.55, 0.5, 0.24], olive, [
			-0.3,
			0,
			s * 0.1,
		]);
		for (const t of [-1, 1])
			sitting.box(
				[-1 + s * 0.6, 0.25, 2.4 + t * 0.3],
				[0.05, 0.36, 0.05],
				dark,
			);
	}
	sitting.box([-1, 0.46, 2.4], [1.6, 0.07, 0.85], oak);
	sitting.box([-1.35, 0.52, 2.35], [0.42, 0.05, 0.3], olive, [0, 0.3, 0]);
	sitting.tube([-0.6, 0.55, 2.5], [0.09, 0.11, 0.09], cream);
	sitting.box([-6.6, 1.2, 1.5], [0.5, 2.2, 3.4], timber);
	for (let r = 0; r < 4; r++)
		for (let k = 0; k < 17; k++)
			if ((k * 7 + r * 5) % 6)
				sitting.box(
					[-6.42, 0.5 + r * 0.52 + (k % 3) * 0.02, 0.05 + k * 0.18],
					[0.34, 0.34 + (k % 3) * 0.04, 0.1 + (k % 2) * 0.04],
					[clay, olive, linen, mat("fabric", "#37556b")][(k + r) % 4],
				);
	sitting.box([4.4, 0.8, 3.4], [2.6, 0.07, 1.3], oak);
	for (const s of [-1, 1]) {
		for (const t of [-1, 1])
			sitting.box(
				[4.4 + s * 1.15, 0.44, 3.4 + t * 0.5],
				[0.07, 0.68, 0.07],
				oak,
			);
		sitting.box([4.4 + s * 0.65, 0.52, 2.35], [0.46, 0.06, 0.46], timber);
		sitting.box([4.4 + s * 0.65, 0.82, 2.14], [0.46, 0.55, 0.05], timber);
		for (const t of [-0.2, 0.2])
			sitting.box([4.4 + s * 0.65 + t, 0.3, 2.35], [0.04, 0.4, 0.4], timber);
	}
	sitting.done();
	const sleeping = builder(scene, bedroom);
	sleeping.box([0, 0.115, 2.4], [5, 0.03, 4], mat("fabric", "#7d8a86"));
	sleeping.box([0, 0.32, 4.3], [2.5, 0.32, 3], timber);
	sleeping.box([0, 0.58, 4.3], [2.35, 0.26, 2.85], linen);
	sleeping.box([0, 0.71, 3.8], [2.46, 0.12, 1.95], mat("fabric", "#47646c"));
	sleeping.box([0, 0.76, 3.1], [2.5, 0.09, 0.6], mat("fabric", "#b98a4e"));
	sleeping.box([0, 0.95, 5.88], [2.7, 1.5, 0.12], timber);
	for (const s of [-1, 1]) {
		sleeping.ball([s * 0.58, 0.82, 5.3], [0.95, 0.3, 0.55], cream);
		sleeping.box([s * 1.75, 0.38, 5.4], [0.6, 0.55, 0.55], oak);
		sleeping.tube([s * 1.75, 0.82, 5.4], [0.07, 0.35, 0.07], brass);
		sleeping.tube(
			[s * 1.75, 1.12, 5.4],
			[0.38, 0.3, 0.38],
			bulb,
			undefined,
			0.7,
		);
	}
	sleeping.box([-6.4, 1.3, 1], [1, 2.4, 3.4], oak);
	for (const s of [-1, 1])
		sleeping.box([-5.88, 1.3, 1 + s * 0.1], [0.04, 0.5, 0.03], brass);
	sleeping.done();
	for (const [parent, x] of [
		[lounge, -1],
		[bedroom, 3.6],
	] as const) {
		const art = panel(
			scene,
			`print ${x}`,
			[1.9, 1.25],
			(c, w, h) => {
				const g = c.createLinearGradient(0, 0, 0, h);
				g.addColorStop(0, "#e9c79a");
				g.addColorStop(1, "#c9785a");
				c.fillStyle = g;
				c.fillRect(0, 0, w, h);
				c.fillStyle = "#f6e6c4";
				c.beginPath();
				c.arc(w * 0.66, h * 0.36, 90, 0, 7);
				c.fill();
				["#a1573f", "#6f3f3a", "#2f4a48"].forEach((shade, k) => {
					c.fillStyle = shade;
					c.beginPath();
					c.moveTo(0, h);
					for (let q = 0; q <= w; q += 16)
						c.lineTo(
							q,
							h * (0.56 + k * 0.14) +
								46 * Math.sin(q / (150 - k * 25) + k * 2 + x),
						);
					c.lineTo(w, h);
					c.fill();
				});
			},
			0.12,
		);
		art.parent = parent;
		art.position.set(x, 1.95, 5.96);
	}
	plant("shrub", 5.9, 0.55, 5, 1.3, lounge);
	plant("shrub", 5.9, 0.55, 5, 1.3, bedroom);
	const glow = new B.PointLight("lamp", new V(0, 52.1, 1.5), scene);
	const warm = new B.Color3(1, 0.78, 0.55),
		cool = new B.Color3(0.9, 0.95, 1);
	glow.diffuse = warm;
	// One light serves every purpose and is never switched off, only dimmed:
	// changing the number of lights rebuilds every shader and freezes the game.
	glow.intensity = 0;
	glow.range = 14;
	// The day starts at sunset and takes twenty minutes to come round.
	let hour = 1.86,
		later = 0,
		night = 0,
		ambient = 1,
		bright = 0,
		skid = 0,
		nearLamp = lamps[0],
		reached = 0;
	const sky = (indoors: boolean) => {
		night = daytime(
			indoors ? 0.4 : Math.max(-1, Math.min(1, 0.3 + 0.95 * Math.cos(hour))),
		);
		shops.evening(night);
		ambient = scene.environmentIntensity;
	};
	const furniture = [
		[
			[-1, 4.6, 4.2, 1.6],
			[-1, 2.4, 1.6, 0.85],
			[4.4, 3.2, 2.7, 1.9],
		],
		[
			[0, 4.4, 2.6, 3.2],
			[-1.75, 5.4, 0.7, 0.7],
			[1.75, 5.4, 0.7, 0.7],
		],
	];

	const ring = B.MeshBuilder.CreateTorus(
		"no-shadow checkpoint",
		{ diameter: 5, thickness: 0.16, tessellation: 48 },
		scene,
	);
	const flag = B.MeshBuilder.CreateCylinder(
		"no-shadow waypoint",
		{ height: 60, diameter: 1.4, tessellation: 12 },
		scene,
	);
	const ray = new B.StandardMaterial("waypoint", scene);
	ray.emissiveColor = new B.Color3(0.55, 0.3, 0.95);
	ray.disableLighting = true;
	ray.alpha = 0.35;
	flag.material = ray;
	flag.isPickable = false;
	flag.setEnabled(false);
	ring.material = mat("lamp", "#3fd6b8");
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
		best = 0,
		steer = 0,
		stride = 0,
		tilt = 0,
		roll = 0,
		pitch = 0,
		view = 0,
		height = 0,
		bumped = 0,
		boost = 1,
		boosting = false,
		busy: "" | "garage" | "talk" = "",
		partner = -1;
	const me = upright();
	const motion = parked(),
		/** Which fleet model each car is; stolen ones are added at the end. */
		sort = fleet.map((_, i) => i),
		condition = fleet.map(() => 1),
		taken = new Map<number, (typeof traffic)[number]>();
	let health = 1,
		ached = -99,
		note = "",
		until = 0,
		mark: number[] = [],
		looked = -99,
		reachBack = 0,
		sliding = 0,
		depth = 0;
	const tell = (text: string, seconds = 3.5) => {
		note = text;
		until = clock + seconds;
	};
	/** Nearby people run from trouble. */
	const alarm = (a: number, b: number, wide: number) => {
		for (const w of walkers)
			if (distance(w.at[0], w.at[1], [a, b]) < wide && !w.stance.down)
				w.panic = 4 + Math.random() * 3;
	};
	const suffer = (force: number) => {
		health = hurt(health, force);
		ached = clock;
	};
	const steady = calm(),
		drift = [0, 0],
		eye = new V();
	let settled = false,
		fallen = 0,
		gathering: View | undefined,
		place = -1,
		kept = 0;
	if (saved && standable(saved)) {
		({ x, z, yaw } = saved);
		if (saved.driving) {
			car = saved.car ?? 0;
			settle(cars[car], x, z, yaw);
		} else car = -1;
	}
	/** Rests a car on the terrain, tilted to match it. */
	function settle(
		root: B.TransformNode,
		px: number,
		pz: number,
		heading: number,
		share = 1,
	) {
		const sx = Math.sin(heading),
			cz = Math.cos(heading),
			at = (f: number, r: number) =>
				altitude(px + sx * f + cz * r, pz + cz * f - sx * r);
		const front = at(1.4, 0),
			back = at(-1.4, 0),
			right = at(0, 0.9),
			left = at(0, -0.9);
		root.position.set(px, (front + back + right + left) / 4, pz);
		root.rotation.y = heading;
		root.rotation.x +=
			(-Math.atan((front - back) / 2.8) - root.rotation.x) * share;
		root.rotation.z +=
			(Math.atan((right - left) / 1.8) - root.rotation.z) * share;
	}
	avatar.rotation.y = yaw;
	const away = () => canvas.offsetParent === null;
	const keep = () => {
		if (!inside && !gathering)
			save?.({ x, z, yaw, driving: car >= 0, car: car < 0 ? 0 : sort[car] });
	};
	/** The closest resident who could be spoken to. */
	const listener = () => {
		if (car >= 0 || inside) return -1;
		let best = -1,
			gap = 2.6;
		walkers.forEach((w, i) => {
			const d = distance(w.at[0], w.at[1], [x, z]);
			if (d < gap && !w.stance.down) {
				best = i;
				gap = d;
			}
		});
		return best;
	};
	const threshold = (): Door =>
		inside
			? ""
			: car >= 0
				? atBay(x, z) && Math.abs(speed) < 4 && car < fleet.length
					? "garage"
					: ""
				: atShop(x, z) ||
						(unitAt(x, z) >= 0 && units[unitAt(x, z)]?.kind !== "food")
					? "shop"
					: units[unitAt(x, z)]?.kind === "food"
						? "food"
						: listener() >= 0 && store() < 0
							? "talk"
							: squareAt(x, z) >= 0
								? "cafe"
								: "";
	/** Opens whatever the guest is standing at. */
	function knockOn(door: Door) {
		if (!door) return;
		if (door === "food") {
			if (health > 0.99) tell("You are full already");
			else {
				earn(-bill(cash(), prices.meal));
				health = 1;
				tell(`Thali finished · ₹${prices.meal} · feeling well again`);
			}
			return;
		}
		if (door === "talk") {
			partner = listener();
			if (partner < 0) return;
			const w = walkers[partner];
			yaw = Math.atan2(w.at[0] - x, w.at[1] - z);
			orbit = 0.5;
			avatar.rotation.y = yaw;
		}
		if (door === "garage") {
			speed = 0;
			orbit = 2.5;
			if (condition[car] < 0.98) {
				const price = bill(cash(), prices.repair);
				earn(-price);
				condition[car] = 1;
				models[car].mend();
				tell(`Bodywork straightened · ₹${price}`);
			}
		}
		if (door === "talk" || door === "garage") busy = door;
		if (document.pointerLockElement) document.exitPointerLock();
		enter(
			door,
			door === "talk"
				? walkers[partner].index
				: door === "shop"
					? unitAt(x, z)
					: car,
		);
	}
	const keys = new Set<string>();
	const nearest = () =>
		cars.findIndex(
			(c, i) =>
				!returned.has(i) && distance(x, z, [c.position.x, c.position.z]) < 3.6,
		);
	/** Someone else's car close enough to take. */
	const target = () =>
		traffic.reduce(
			(best, t, i) => {
				const gap = distance(x, z, [t.root.position.x, t.root.position.z]);
				return gap < best[1] ? [i, gap] : best;
			},
			[-1, 4.8],
		)[0];
	const returned = new Set<number>();
	function steal(i: number) {
		const [t] = traffic.splice(i, 1);
		cars.push(t.root);
		models.push(t);
		sort.push(fleet.findIndex((c) => c.shape === t.shape));
		condition.push(t.sound);
		ratings.push(rating(sort[cars.length - 1], stock(sort[cars.length - 1])));
		car = cars.length - 1;
		taken.set(car, t);
		shops.headlights(t.root, () => car === cars.indexOf(t.root));
		// The driver is whichever resident is furthest from view.
		const owner = walkers
			.filter((w) => !w.who.post)
			.reduce((a, b) =>
				distance(a.at[0], a.at[1], [x, z]) > distance(b.at[0], b.at[1], [x, z])
					? a
					: b,
			);
		const { position: p, rotation: q } = t.root,
			side = [Math.cos(q.y), -Math.sin(q.y)];
		const door = [1, -1]
			.map((s) => [p.x - side[0] * 1.9 * s, p.z - side[1] * 1.9 * s])
			.find(([a, b]) => walkable(a, b));
		if (door) {
			owner.off = [
				owner.off[0] + door[0] - owner.at[0],
				owner.off[1] + door[1] - owner.at[1],
			];
			owner.at = door;
			knock(owner.stance, -side[0] * 2.5, -side[1] * 2.5);
			owner.shaken = clock;
		}
		happened(owner.who.name, "stole", fleet[sort[car]].name);
		tell(
			`${owner.who.name}: “Arre! Meri gaadi!” · You took the ${fleet[sort[car]].name}`,
			5,
		);
		alarm(p.x, p.z, 16);
		sound.horn();
	}
	/** Abandoned cars find their way back into traffic once out of sight. */
	function giveBack() {
		for (const [i, t] of taken) {
			const p = cars[i].position;
			if (i === car || distance(x, z, [p.x, p.z]) < 75) continue;
			const from = lane(t.loop, t.travelled);
			if (distance(x, z, [from.x, from.z]) < 45) continue;
			taken.delete(i);
			returned.add(i);
			t.mend();
			t.sound = 1;
			t.speed = t.halt = 0;
			t.root.rotation.x = t.root.rotation.z = 0;
			traffic.push(t);
		}
	}
	/** Walking uphill is slower, downhill a little quicker. */
	const climb = () => {
		if (inside) return 1;
		const ahead = yaw + Math.atan2(drift[1], drift[0]);
		const grade =
			altitude(x + Math.sin(ahead), z + Math.cos(ahead)) - altitude(x, z);
		return Math.max(0.35, Math.min(1.12, 1 - grade * 0.9));
	};
	const store = () => stops.findIndex((p) => distance(x, z, p) < 4);
	function down(e: KeyboardEvent) {
		if (document.querySelector("dialog[open]") || away() || gathering) return;
		const k = e.key.toLowerCase();
		keys.add(k);
		if (e.repeat) return;
		if (me.down && k !== "r") return;
		if (k === " " && car < 0) jump(me);
		if (k === "t" && !e.repeat) later += Math.PI / 4;
		if (k === "v") reachBack = (reachBack + 1) % 3;
		if (/^[0-9g]$/.test(k) && !step && !elapsed) {
			[x, z] = [
				...stops,
				home,
				[bazaar[0], bazaar[1] - 6],
				[squares[0][0], squares[0][1] - 9],
				[fort[0], fort[1] - 42],
				[bay[0] - 3, bay[1] - 5],
				[-190, -14],
				[mall.x - 9, mall.z],
			][k === "g" ? 10 : (Number(k) + 9) % 10];
			settled = false;
			car = -1;
			inside = orbit = speed = 0;
			yaw =
				k === "g"
					? Math.PI / 2
					: k === "5"
						? -Math.PI / 2
						: k === "9"
							? 0.8
							: z > 0
								? 0
								: Math.PI;
			avatar.rotation.y = yaw;
		}
		if (k === "m") {
			mission = 1 - mission;
			step = 0;
			elapsed = 0;
		}
		if (k === "r") {
			settled = false;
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
				const spot = spots.find(([a, b]) => walkable(a, b));
				if (spot) {
					[x, z] = spot;
					models[car].brake(false);
					models[car].burn(0);
					// Stepping out of a moving car means a tumble.
					if (Math.abs(speed) > 4) suffer(Math.abs(speed) * 0.6);
					if (Math.abs(speed) > 4)
						knock(me, Math.sin(yaw) * speed * 0.8, Math.cos(yaw) * speed * 0.8);
					avatar.rotation.y = yaw;
					car = -1;
					speed = 0;
				}
			} else {
				car = nearest();
				if (car < 0 && target() >= 0) steal(target());
				if (car >= 0) {
					const c = cars[car];
					x = c.position.x;
					z = c.position.z;
					yaw = c.rotation.y;
				}
			}
			orbit = 0;
			Object.assign(motion, parked());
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
			avatar.rotation.y = 0;
			settled = false;
		}
		if (k === "u" && inside) inside = 3 - inside;
		if (k === "e" && !inside && !e.ctrlKey) {
			const door = threshold();
			if (door) knockOn(door);
			else if (store() >= 0) open(store());
		}
	}
	const phone = (e: Event) => {
		const value = (e as CustomEvent<string>).detail;
		if (car >= 0 && /^#[a-f0-9]{6}$/i.test(value))
			tune({ ...(fittings()[car] ?? stock(sort[car])), paint: value });
		if (value === "route") {
			mission = 1 - mission;
			step = elapsed = 0;
		}
		if (value === "home") {
			car = -1;
			inside = 1;
			x = z = speed = yaw = orbit = 0;
			settled = false;
			step = elapsed = 0;
		}
	};
	/** Fits parts to the car being driven and keeps them for next time. */
	function tune(next: Mods) {
		if (car < 0) return;
		if (car >= fleet.length) {
			models[car].paintwork(next.paint);
			return;
		}
		fitted(car, next);
		models[car].fit(next);
		ratings = ratings.map((v, i) => (i === car ? rating(i, next) : v));
		if (ratings[car].tank) boost = 1;
	}
	// The picture is not kept between frames, so draw one just before it is saved.
	const snap = () => scene.render();
	canvas.addEventListener("snap", snap);
	canvas.addEventListener("phone", phone);
	const up = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
	const blur = () => {
		keys.clear();
		speed = 0;
		sound.update({});
	};
	const resize = new ResizeObserver(() => {
		if (!away()) engine.resize();
	});
	resize.observe(canvas);
	window.addEventListener("keydown", down);
	window.addEventListener("keyup", up);
	window.addEventListener("blur", blur);
	window.addEventListener("pagehide", keep);
	canvas.onpointermove = (e) => {
		const held = document.pointerLockElement === canvas;
		if (!held && e.buttons !== 1) return;
		const rate = held ? 0.42 : 1;
		orbit += e.movementX * 0.006 * rate;
		tilt = Math.max(-0.3, Math.min(0.7, tilt + e.movementY * 0.0032 * rate));
		looked = clock;
	};
	// A click hands the mouse to the camera; Escape gives it back.
	canvas.onclick = (e) => {
		if (
			(e as PointerEvent).pointerType !== "mouse" ||
			gathering ||
			busy ||
			document.pointerLockElement
		)
			return;
		Promise.resolve(canvas.requestPointerLock?.()).catch(() => {});
	};
	// Start once surfaces have arrived, or after a few seconds on a slow network.
	let prepared = false;
	const begin = () => {
		prepared = true;
	};
	const patience = setTimeout(begin, 5000);
	Promise.all([scene.whenReadyAsync(), models[0].ready]).then(begin, begin);
	let left = false,
		custom = 0;
	engine.runRenderLoop(() => {
		if (away()) {
			left = true;
			sound.update({});
			return;
		}
		if (left) {
			left = false;
			arcade.refresh();
		}
		if (!prepared) return;
		if (document.querySelector("dialog[open]:not(.live)") && !gathering) return;
		const dt = Math.min(0.08, engine.getDeltaTime() / 1000);
		clock += dt;
		if (clock - kept > 3) {
			kept = clock;
			keep();
		}
		if (gathering || busy) keys.clear();
		hour += dt * 0.0052;
		if (later > 0) {
			const step = Math.min(later, dt * 0.7);
			later -= step;
			hour += step;
			sky(!!inside);
		} else if (Math.floor(clock) !== Math.floor(clock - dt)) sky(!!inside);
		const axis = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
		const f = axis("w", "arrowup") - axis("s", "arrowdown"),
			r = axis("d", "arrowright") - axis("a", "arrowleft");
		const driving = car >= 0,
			hand = keys.has(" ");
		if (driving) {
			const braking = f * speed < 0,
				rough = reach(x, z) > 95 && offRoad(x, z) > 5.5,
				{ top, push: power, grip, rough: loss, tank } = ratings[car];
			const fall =
				(altitude(x + Math.sin(yaw) * 1.4, z + Math.cos(yaw) * 1.4) -
					altitude(x - Math.sin(yaw) * 1.4, z - Math.cos(yaw) * 1.4)) /
				2.8;
			if (f || Math.abs(speed) > 0.6 || Math.abs(fall) > 0.2)
				speed -= 5.5 * fall * dt;
			if (rough) speed *= Math.exp(-dt * 0.16 * loss);
			const wants = keys.has("shift") && f > 0 && tank > 0;
			boosting = wants && boost > (boosting ? 0 : 0.08);
			const handbraking = hand && Math.abs(speed) > 6;
			boost = boosting
				? Math.max(0, boost - dt / tank)
				: Math.min(1, boost + dt * (handbraking ? 0.2 : 0.075));
			motion.speed = speed;
			const { turned, slip } = handle(
				motion,
				{ throttle: f, turn: r, hand, boost: boosting },
				{ top, push: power, grip, rough: loss },
				dt,
				rough,
				condition[car],
			);
			speed = motion.speed;
			skid = slip;
			steer = motion.steer;
			const lock = steerLock(speed),
				turnRate = turned / Math.max(dt, 0.001);
			yaw += turned;
			// The view swings back behind the car once the mouse has been still.
			if (!steady && clock - looked > 1.4 && Math.abs(speed) > 1) {
				orbit = Math.atan2(Math.sin(orbit), Math.cos(orbit));
				orbit *= Math.exp(-2.6 * dt);
				tilt *= Math.exp(-1.2 * dt);
			}
			// Long slides pay once the car is straight again.
			if (slip > 0.3 && Math.abs(speed) > 6) {
				sliding += dt;
				depth = Math.max(depth, slip);
			} else if (sliding && slip < 0.12) {
				const pay = slidePay(sliding, depth);
				if (pay) {
					earn(pay);
					tell(`Drift ${sliding.toFixed(1)} s · +₹${pay}`);
				}
				sliding = depth = 0;
			}
			const lean = Math.max(-1, Math.min(1, (turnRate * speed) / 9)),
				dive = f * (braking ? 1.6 : 1) - (hand && speed ? 1.4 : 0);
			roll += (lean * 0.045 - roll) * ease(dt, 6);
			pitch += (-dive * 0.018 - pitch) * ease(dt, 5);
			const model = models[car];
			const shake =
				rough && !steady ? 0.0016 * Math.min(12, Math.abs(speed)) : 0;
			model.body.rotation.set(
				pitch + shake * Math.sin(clock * 31),
				0,
				roll + shake * Math.sin(clock * 23 + 1),
			);
			model.brake(braking || hand);
			for (const hub of model.steering) hub.rotation.y = steer * lock;
			drift[0] = drift[1] = 0;
		} else {
			skid = sliding = depth = 0;
			yaw += orbit;
			orbit = 0;
			speed = 0;
			const pace =
				((keys.has("shift") ? 5.2 : 2.5) / Math.max(1, Math.hypot(f, r))) *
				climb();
			// In the air there is nothing to push against, so momentum carries on.
			const hold = me.down || me.lean > 0.3 ? 0 : 1,
				share = ease(dt, grounded(me) ? 9 : 0.7);
			drift[0] += (f * pace * hold - drift[0]) * share;
			drift[1] += (r * pace * hold - drift[1]) * share;
			boosting = false;
			boost = Math.min(1, boost + dt * 0.075);
		}
		const forward = driving ? speed : drift[0],
			across = driving ? motion.slide : drift[1];
		const [thrownX, thrownZ] = balance(me, dt);
		const wholeX =
				dt * (Math.sin(yaw) * forward + Math.cos(yaw) * across) +
				(driving ? 0 : thrownX),
			wholeZ =
				dt * (Math.cos(yaw) * forward - Math.sin(yaw) * across) +
				(driving ? 0 : thrownZ);
		const pieces = Math.max(1, Math.ceil(Math.hypot(wholeX, wholeZ) / 0.9)),
			stepX = wholeX / pieces,
			stepZ = wholeZ / pieces;
		const bodies: Pose[] = [
			...cars.flatMap((c, i) =>
				i === car
					? []
					: [{ x: c.position.x, z: c.position.z, yaw: c.rotation.y }],
			),
			...traffic.map((t) => ({
				x: t.root.position.x,
				z: t.root.position.z,
				yaw: t.root.rotation.y,
			})),
		];
		let here = { x, z, yaw };
		const free = (a: number, b: number) => {
			if (inside)
				return (
					Math.abs(a) < 6.3 &&
					b > -5.4 &&
					b < 5.4 &&
					!furniture[inside - 1].some(
						([p, q, w, d]) =>
							Math.abs(a - p) < w / 2 + 0.3 && Math.abs(b - q) < d / 2 + 0.3,
					)
				);
			const next = { x: a, z: b, yaw };
			// Something already touching may always be backed away from.
			const parting = (o: Pose) =>
				distance(a, b, [o.x, o.z]) > distance(x, z, [o.x, o.z]);
			return driving
				? (reach(a, b) < 73 ? clearRoad(a, b, 2.35) : passable(a, b, 1.2)) &&
						!bodies.some(
							(o) => collide(next, o) && !(collide(here, o) && parting(o)),
						) &&
						!(animals.touches(a, b, 1.5) && !animals.touches(x, z, 1.5)) &&
						// A slow car stops for people; a fast one hits them.
						(Math.abs(speed) > 3.2 ||
							!walkers.some(
								(w) =>
									onFoot(w.at[0], w.at[1], next) &&
									!onFoot(w.at[0], w.at[1], here),
							))
				: walkable(a, b) &&
						!bodies.some(
							(o) => onFoot(a, b, o) && !(onFoot(x, z, o) && parting(o)),
						);
		};
		/** Damage from a blow along the given world direction. */
		function collision(force: number, wx: number, wz: number) {
			const l = Math.hypot(wx, wz) || 1,
				right = (wx * Math.cos(yaw) - wz * Math.sin(yaw)) / l,
				front = (wx * Math.sin(yaw) + wz * Math.cos(yaw)) / l;
			const before = condition[car];
			condition[car] = crash(before, force);
			if (force > 4.5) models[car].dent(right * 0.95, front * 2.2, force);
			if (force > 11) suffer(force * 0.42);
			if (force > 7) alarm(x, z, 13);
			if (before > 0.45 && condition[car] <= 0.45)
				tell("Engine is smoking · Bashir’s garage can fix it");
			// Whoever was hit stops, dented, and leans on the horn.
			const a = x + (wx / l) * 1.2,
				b = z + (wz / l) * 1.2;
			const other = traffic.find((t) =>
				collide(
					{ x: a, z: b, yaw },
					{
						x: t.root.position.x,
						z: t.root.position.z,
						yaw: t.root.rotation.y,
					},
				),
			);
			if (!other) return;
			const h = other.root.rotation.y;
			// A push from behind moves the car along its lane.
			const along = (wx * Math.sin(h) + wz * Math.cos(h)) / l;
			if (along > 0.4) {
				other.speed = Math.max(other.speed, force * along * 0.65);
				other.flee = 4;
			}
			if (force < 3) return;
			const ox = x - other.root.position.x,
				oz = z - other.root.position.z,
				gap = Math.hypot(ox, oz) || 1;
			if (force > 4.5)
				other.dent(
					((ox * Math.cos(h) - oz * Math.sin(h)) / gap) * 0.95,
					((ox * Math.sin(h) + oz * Math.cos(h)) / gap) * 2.2,
					force,
				);
			other.sound = crash(other.sound, force);
			// Stops once to complain, then drives on however often it is hit.
			if (clock - other.struck > 12) {
				other.halt = 1.6;
				other.struck = clock;
			}
			sound.horn();
			tell(
				[
					"“Andhe ho kya?!”",
					"“Dekh ke chala, bhai!”",
					"“Paint kaun bharega?!”",
				][Math.floor(clock) % 3],
			);
		}
		for (let piece = 0; piece < pieces; piece++) {
			here = { x, z, yaw };
			if (free(x + stepX, z + stepZ)) {
				x += stepX;
				z += stepZ;
			} else {
				// Slide along whatever was touched instead of stopping dead.
				const slideX = Math.abs(stepX) > 1e-4 && free(x + stepX, z),
					slideZ = Math.abs(stepZ) > 1e-4 && free(x, z + stepZ);
				const alongX = slideX && (!slideZ || Math.abs(stepX) > Math.abs(stepZ));
				const kept = Math.hypot(
						alongX ? stepX : 0,
						!alongX && slideZ ? stepZ : 0,
					),
					lost = 1 - kept / (Math.hypot(stepX, stepZ) || 1);
				if (alongX) x += stepX;
				else if (slideZ) z += stepZ;
				if (driving) {
					const force = Math.hypot(speed, motion.slide) * lost;
					if (force > 1.2 && clock - bumped > 0.35) {
						sound.bump(force);
						bumped = clock;
						collision(force, alongX ? 0 : stepX, slideZ && !alongX ? 0 : stepZ);
					}
					speed *= lost > 0.7 ? -0.18 : 1 - 3 * lost * dt;
					motion.slide *= 0.35;
					motion.spin *= 0.5;
				}
			}
		}
		if (driving)
			for (const w of walkers) {
				if (w.stance.down || w.stance.lean > 0.1) continue;
				const gap = distance(w.at[0], w.at[1], [x, z]);
				if (Math.abs(speed) > 3.2 && onFoot(w.at[0], w.at[1], { x, z, yaw })) {
					const side = Math.sign(
						(w.at[0] - x) * Math.cos(yaw) - (w.at[1] - z) * Math.sin(yaw),
					);
					const force = Math.min(16, Math.abs(speed) * 0.55) * Math.sign(speed);
					knock(
						w.stance,
						Math.sin(yaw) * force + Math.cos(yaw) * side * 2.4,
						Math.cos(yaw) * force - Math.sin(yaw) * side * 2.4,
					);
					w.root.rotation.y = yaw + Math.PI;
					w.shaken = clock;
					speed *= 0.8;
					sound.bump(4);
					w.limp = 40;
					condition[car] = crash(condition[car], Math.abs(speed) * 0.5);
					const fine = bill(cash(), 100);
					earn(-fine);
					alarm(x, z, 18);
					tell(`${w.who.name} is hurt · Challan ₹${fine}`, 4);
					happened(w.who.name, "hit", fleet[sort[car]].name);
				} else if (Math.abs(speed) > 9 && gap < 2.9 && clock - w.shaken > 20) {
					w.shaken = clock;
					w.panic = 3;
					earn(rewards.near);
					tell(`Close call · +₹${rewards.near}`, 2);
					happened(w.who.name, "scare", fleet[sort[car]].name);
				}
			}
		const jolt = inside
			? 0
			: loose.update(
					dt,
					x,
					z,
					yaw,
					driving,
					wholeX / Math.max(dt, 0.001),
					wholeZ / Math.max(dt, 0.001),
				);
		if (jolt > 2 && clock - bumped > 0.2) {
			sound.bump(Math.min(5, jolt * 0.4));
			speed *= 0.97;
			bumped = clock;
		}
		animals.update(dt, x, z, driving ? speed : drift[0], !!inside);
		if (driving) {
			settle(cars[car], x, z, yaw, ease(dt, 16));
		}
		const ground = inside ? 50.1 : pavement(x, z) ? 0.19 : altitude(x, z);
		height =
			inside || Math.abs(ground - height) > 1
				? ground
				: height + (ground - height) * ease(dt, driving ? 40 : 18);
		avatar.setEnabled(!driving);
		avatar.position.set(x, height + me.lift + 0.14 * me.lean, z);
		avatar.rotation.x = (-me.lean * Math.PI) / 2;
		const pace = Math.hypot(forward, across),
			onTheMove = !driving && pace > 0.25 && !me.down && grounded(me),
			running = pace > 3.4;
		if (onTheMove)
			avatar.rotation.y = turn(
				avatar.rotation.y,
				yaw + Math.atan2(across, forward),
				ease(dt, 11),
			);
		if (onTheMove) stride += (pace * dt) / (running ? 1.25 : 0.76);
		if (!driving)
			pose(
				onTheMove,
				false,
				false,
				look() ?? 0,
				running,
				true,
				pace / (running ? 3.6 : 1.4),
			);
		if (driving)
			for (const wheel of models[car].wheels)
				wheel.rotation.x += (speed * dt) / models[car].radius();
		sound.update({
			driving,
			speed,
			throttle: f,
			slip: hand && Math.abs(speed) > 4 ? 0.09 : (Math.abs(roll) - 0.036) * 4,
			stride,
			inside: !!inside,
			nitro: boosting ? 1 : 0,
		});
		if (driving)
			models[car].burn(boosting ? 1 : 0, 0.75 + 0.35 * Math.random());
		const obstacles = inside
			? bodies.slice(0, cars.length)
			: [...bodies.slice(0, cars.length - (driving ? 1 : 0)), { x, z, yaw }];
		traffic.forEach((t, i) => {
			const at = lane(t.loop, t.travelled);
			let limit = Math.abs(Math.sin(2 * at.yaw)) > 0.05 ? 4.6 : 8;
			if (Math.abs(Math.sin(2 * lane(t.loop, t.travelled + 9).yaw)) > 0.05)
				limit = Math.min(limit, 5.4);
			const ahead = [
				...obstacles,
				...traffic.flatMap((o, j) =>
					j !== i && o.loop === t.loop ? [lane(o.loop, o.travelled)] : [],
				),
			];
			t.halt = Math.max(0, t.halt - dt);
			t.flee = Math.max(0, t.flee - dt);
			if (t.flee) limit += 2.5;
			if (t.halt) limit = 0;
			// Nobody can stop dead for a person who steps out in front.
			if (
				!driving &&
				!inside &&
				t.speed > 2.4 &&
				!me.down &&
				clock - ached > 2 &&
				onFoot(x, z, at)
			) {
				knock(
					me,
					Math.sin(at.yaw) * t.speed * 0.7,
					Math.cos(at.yaw) * t.speed * 0.7,
				);
				suffer(t.speed * 2);
				t.halt = 3;
				sound.bump(4);
				tell("Look before you cross!");
			}
			const beside = (o: Pose) =>
				(o.x - at.x) * Math.sin(at.yaw) + (o.z - at.z) * Math.cos(at.yaw) < 1.2;
			for (const gap of [1, 2.5, 4, 6, 8.5, 11]) {
				const spot = lane(t.loop, t.travelled + gap);
				const hit = ahead.filter((o) => collide(spot, o));
				if (!hit.length) continue;
				// Crawl past whatever only touches the side, or both cars wait forever.
				if (hit.every(beside)) {
					limit = Math.min(limit, 2);
					continue;
				}
				limit = Math.min(limit, Math.max(0, (gap - 2.5) * 0.7));
				break;
			}
			const before = t.speed;
			t.speed += Math.max(
				-9 * dt,
				Math.min((t.flee ? 5 : 2.6) * dt, limit - t.speed),
			);
			t.travelled += t.speed * dt;
			t.stuck = t.speed < 0.3 ? t.stuck + dt : 0;
			if (t.stuck > 3.5 && distance(at.x, at.z, [x, z]) < 14 && !inside) {
				sound.horn();
				t.stuck = -9;
			}
			t.brake(t.speed < before - 0.01 || t.speed < 0.3);
			t.root.position.set(at.x, 0, at.z);
			t.root.rotation.y = at.yaw;
			const bend = Math.sin(lane(t.loop, t.travelled + 1.6).yaw - at.yaw);
			for (const hub of t.steering) hub.rotation.y = bend * 1.2;
			for (const wheel of t.wheels)
				wheel.rotation.x += (t.speed * dt) / t.radius();
			t.root.setEnabled(!inside);
		});
		walkers.forEach((w, i) => {
			const near = distance(w.at[0], w.at[1], [x, z]);
			const { stance, who } = w,
				talking = busy === "talk" && partner === i,
				fallen = stance.down > 0 || stance.lean > 0.05;
			const wary = talking || fallen || (!inside && near < (driving ? 4 : 1.7));
			w.panic = Math.max(0, w.panic - dt);
			w.limp = Math.max(0, w.limp - dt);
			const hurry = w.panic ? 2.7 : w.limp ? 0.45 : 1;
			if (!wary || (w.panic && !fallen && !talking))
				w.clock += dt * (0.115 + (i % 3) * 0.012) * hurry;
			const phase = w.clock % (Math.PI * 2);
			let base = who.post ?? [0, 0],
				heading = who.post?.[2] ?? 0;
			if (!who.post) {
				const side = i % 2 ? 1 : -1;
				const track = (Math.floor(i / 4) % 2 ? 40 : 0) * (i % 4 < 2 ? 1 : -1);
				const a = track + side * (6.42 + (i % 3) * 0.12),
					b = (i % 4 < 2 ? 20 : -20) + 11 * Math.sin(phase);
				const horizontal = i >= 8;
				base = horizontal ? [b, a] : [a, b];
				heading =
					(horizontal ? Math.PI / 2 : 0) + (Math.cos(phase) > 0 ? 0 : Math.PI);
			} else if (who.beat) {
				base = [base[0] + (who.beat / 2) * Math.sin(phase), base[1]];
				heading = Math.cos(phase) > 0 ? Math.PI / 2 : -Math.PI / 2;
			}
			const thrown = balance(stance, dt);
			if (fallen) {
				const to = [w.at[0] + thrown[0], w.at[1] + thrown[1]];
				if (roomy(to[0], to[1]))
					w.off = [w.off[0] + thrown[0], w.off[1] + thrown[1]];
				else stance.push = stance.push.map((v) => v * -0.2);
			}
			const strayed = Math.hypot(w.off[0], w.off[1]);
			const returning = !wary && strayed > 0.02;
			if (returning) {
				heading = Math.atan2(-w.off[0], -w.off[1]);
				const share = Math.max(0, 1 - (1.4 * dt) / strayed);
				w.off = w.off.map((v) => v * share);
			}
			if (talking || (wary && !fallen && near < 2.6 && !driving))
				heading = Math.atan2(x - w.at[0], z - w.at[1]);
			w.at = [base[0] + w.off[0], base[1] + w.off[1]];
			const { root } = w;
			root.position.set(
				w.at[0],
				(pavement(w.at[0], w.at[1]) ? 0.19 : altitude(w.at[0], w.at[1])) +
					stance.lift +
					0.14 * stance.lean,
				w.at[1],
			);
			root.rotation.x = (-stance.lean * Math.PI) / 2;
			if (!fallen)
				root.rotation.y = turn(root.rotation.y, heading, ease(dt, 4));
			const visible = !inside && near < (who.post ? 60 : 34);
			root.setEnabled(visible);
			const rate = returning
				? 1.4
				: who.post && !who.beat
					? 0
					: Math.abs(Math.cos(phase)) * 11 * (0.115 + (i % 3) * 0.012) * hurry;
			if (visible)
				w.pose(
					(!wary || w.panic > 0) && !fallen && rate > 0.14,
					false,
					(talking && clock % 7 < 1.6) ||
						(clock - w.shaken < 9 && !w.stance.down && clock % 2 < 1.4),
					undefined,
					rate > 2,
					false,
					Math.max(0.45, rate / 1.4),
				);
			else w.rest();
		});
		room.setEnabled(!!inside);
		lounge.setEnabled(inside === 1);
		bedroom.setEnabled(inside === 2);
		const trading = distance(x, z, bazaar) < 24;
		// One lamp at a time lights people and walls; it fades out before moving on.
		const shopping = inMall(x, z);
		const lit = !inside && !trading && !shopping && !low && night > 0.15,
			beaming = lit && driving;
		glow.intensity = inside || trading ? 9 : 0;
		glow.range = 14;
		glow.diffuse = beaming ? cool : warm;
		if (inside) glow.position.set(0, 52.1, 1.5);
		else if (trading) glow.position.set(bazaar[0], 2.9, bazaar[1] + 7.8);
		else if (shopping) {
			const shop = units[unitAt(x, z)];
			if (shop) glow.position.set(shop.x, 3.6, mall.z + shop.side * 10);
			else glow.position.set(x + 2, 6.6, mall.z);
			glow.range = 26;
			glow.intensity = shop ? 26 : 60;
		} else if (beaming) {
			// Headlights: a pool of light on whatever is ahead of the car.
			glow.position.set(
				x + Math.sin(yaw) * 9,
				height + 2.2,
				z + Math.cos(yaw) * 9,
			);
			glow.range = 24;
			glow.intensity = 120 * night;
		} else if (lit) {
			const best = lamps.reduce((a, b) =>
				distance(x, z, b) < distance(x, z, a) - 1 ? b : a,
			);
			reached += ((best === nearLamp ? 1 : 0) - reached) * ease(dt, 5);
			if (best !== nearLamp && reached < 0.05) nearLamp = best;
			const [p, q] = nearLamp;
			glow.position.set(
				p + 1.2 * Math.sign(40 * Math.round(p / 40) - p),
				5.3,
				q,
			);
			glow.range = 24;
			glow.intensity = 170 * reached * night;
		}
		shops.update(dt);
		arcade.update(dt, x, z);
		// Eyes adjust to the lit hall, whatever the hour outside.
		bright += ((shopping ? 1 : 0) - bright) * ease(dt, 2.2);
		if (bright > 0.01 || scene.environmentIntensity !== ambient)
			scene.environmentIntensity = ambient + (1.5 - ambient) * bright;
		wear.update(
			driving ? cars[car] : undefined,
			skid,
			driving ? condition[car] : 1,
			!(reach(x, z) > 95 && offRoad(x, z) > 5.5),
		);
		if (Math.floor(clock) !== Math.floor(clock - dt)) giveBack();
		// Now and then somebody looks in at the player's own shop.
		custom += dt;
		if (custom > VISIT) {
			custom = 0;
			const sale = trade();
			if (sale) {
				earn(sale.profit);
				const sold = goods[sale.listing.unit][0],
					{ profit } = sale;
				tell(
					`${title(sale.listing)} sold a ${sold.toLowerCase()} · ${profit < 0 ? "−" : "+"}₹${Math.abs(profit)}`,
				);
			}
		}
		if (clock - ached > 9 && health > 0)
			health = Math.min(1, health + dt * 0.02);
		if (clock > until) note = "";
		if (mark.length && distance(x, z, mark) < 9) {
			mark = [];
			tell("You have arrived");
		}
		flag.setEnabled(mark.length > 0 && !inside);
		if (mark.length)
			flag.position.set(mark[0], altitude(mark[0], mark[1]) + 30, mark[1]);
		if (health <= 0 && me.down < 0.1) {
			// Out cold: come round at home, patched up.
			const fee = bill(cash(), 120);
			earn(-fee);
			health = 1;
			if (driving) models[car].brake(false);
			car = -1;
			speed = inside = orbit = 0;
			[x, z] = [home[0], home[1]];
			yaw = avatar.rotation.y = Math.PI / 2;
			settled = false;
			tell(`You were patched up and taken home · Doctor ₹${fee}`, 6);
		}
		const route = routes[mission];
		if (!inside && step < route.points.length) {
			if (elapsed || ((mission || driving) && (f || r))) elapsed += dt;
			if (distance(x, z, route.points[step]) < 3.8 && (mission || driving)) {
				step++;
				if (
					step === route.points.length &&
					(!best || elapsed < best) &&
					!mission
				)
					best = elapsed;
				if (step === route.points.length) {
					const pay = mission ? rewards.courier : rewards.circuit;
					earn(pay);
					tell(`${route.title} complete · +₹${pay}`, 5);
				}
			}
		}
		const aim = route.points[step] ?? [];
		ring.setEnabled(!inside && !!aim.length);
		if (aim.length)
			ring.position.set(aim[0], 0.3 + 0.08 * Math.sin(clock * 2), aim[1]);
		view =
			settled && driving ? turn(view, yaw, ease(dt, steady ? 30 : 5.5)) : yaw;
		const angle = view + orbit,
			s = Math.sin(angle),
			c = Math.cos(angle);
		if (busy === "garage" && !steady) orbit += dt * 0.22;
		const rush =
			driving && !steady
				? Math.min(1.2, Math.abs(speed) / 26) + (boosting ? 0.5 : 0)
				: 0;
		// Leave room for the open panel on the right.
		const shift = busy ? (driving ? 1.5 : 0.7) : 0;
		// Step back and look down while the visitor is on the ground.
		fallen += ((me.down && !steady ? 1 : 0) - fallen) * ease(dt, 6);
		const seat = driving && !busy && reachBack === 2;
		let d = seat
			? -0.35
			: driving
				? busy
					? 6.2
					: [7, 10.5, 0][reachBack] + rush * 1.2
				: [3.3, 5, 2.2][reachBack] + fallen * 1.6;
		const open = (a: number, b: number) =>
			inside ? Math.abs(a) < 6.7 && Math.abs(b) < 5.7 : roomy(a, b);
		while (d > 0.7 && !open(x - s * d, z - c * d)) d -= 0.15;
		const lift = seat ? 1.32 : driving ? 1.25 + d * 0.17 : 1.62 + fallen * 0.9;
		const goal = new V(
			x - s * d,
			height + lift + tilt * Math.max(0, d),
			z - c * d,
		);
		// Walls apply at once; otherwise the camera trails slightly behind.
		if (!settled || driving) eye.copyFrom(goal);
		else V.LerpToRef(eye, goal, ease(dt, steady ? 40 : 16), eye);
		settled = true;
		if (!inside)
			eye.y = Math.max(eye.y, altitude(eye.x, eye.z) + (driving ? 0.9 : 0.5));
		camera.position.copyFrom(eye);
		tend(x, z);
		camera.fov = 0.9 + rush * 0.16;
		const far = busy ? 0.01 : 3;
		camera.setTarget(
			new V(
				x + s * far + c * shift,
				height +
					(seat
						? 1.15 - tilt * 2
						: driving
							? busy
								? 0.6
								: 1
							: 1.35 - fallen * 1.6 - Math.min(0, tilt) * 2.4),
				z + c * far - s * shift,
			),
		);
		avatar.setEnabled(!driving && d > 0.9);
		if (gathering) {
			const met = guests.show(gathering, dt);
			if (met?.at) {
				if (met.place !== place) {
					place = met.place;
					orbit = 0;
				}
				x = met.at.x;
				z = met.at.z;
				orbit = Math.max(-0.95, Math.min(0.95, orbit));
				const [a, b] = squares[place],
					s = Math.sign(b),
					lx = (x - a) * s,
					lz = (z - b) * s,
					wide = Math.max(1, 1.25 / engine.getAspectRatio(camera));
				yaw = s < 0 ? Math.PI : 0;
				camera.fov = 0.98;
				camera.position.set(
					a + s * (lx * 0.55 + Math.sin(orbit) * 8),
					3.3 + tilt * 5,
					b + s * (lz * 0.45 - 8.4 * wide * Math.cos(orbit)),
				);
				camera.setTarget(new V(a + s * lx * 0.4, 2.7, b + s * 4));
			}
			avatar.setEnabled(false);
		}
		if (Math.floor(clock * 8) !== Math.floor((clock - dt) * 8)) {
			const door = threshold();
			// Both keys work beside a car, so a resident nearby must not hide one.
			const ride =
				driving || inside
					? ""
					: nearest() >= 0
						? "F · Drive"
						: target() >= 0
							? "F · Take this car"
							: "";
			const action = gathering
				? "At the café"
				: door === "talk"
					? `E · Talk to ${walkers[listener()].who.name}   ${ride}`.trim()
					: door === "garage"
						? "E · Modify car   F · Exit car"
						: door === "food"
							? `E · Eat · ₹${prices.meal}`
							: door === "shop"
								? "E · Browse the shop"
								: door === "cafe"
									? "E · Meet people here"
									: inside
										? "U · Change floor   H · Leave"
										: store() >= 0
											? `E · ${brands[store()]}`
											: distance(x, z, home) < 4
												? "H · Enter home"
												: driving
													? atBay(x, z)
														? "Slow down to stop at the garage"
														: "F · Exit car"
													: ride || "On foot";
			show({
				x,
				z,
				angle,
				inside,
				door: gathering || busy ? "" : door,
				car,
				person: listener() >= 0 ? walkers[listener()].index : -1,
				nitro: driving && ratings[car].tank ? boost : -1,
				boosting,
				health,
				condition: driving ? condition[car] : -1,
				cash: cash(),
				note,
				mark,
				ride: driving ? fleet[sort[car]].name : "",
				target: aim,
				place: inside
					? `Home / floor ${inside}`
					: inMall(x, z)
						? (storeName(unitAt(x, z)) ?? "Aangan Mall")
						: reach(x, z) > 92
							? "Open country"
							: districts[district(x, z)],
				speed: Math.round(Math.abs(speed) * 3.6),
				action,
				goal:
					route.title +
					"  " +
					step +
					"/" +
					route.points.length +
					" · " +
					(aim.length
						? `${Math.ceil(distance(x, z, aim))} m`
						: "Complete! R to replay") +
					" · " +
					elapsed.toFixed(1) +
					"s" +
					(best && !mission ? `  PB ${best.toFixed(1)}` : ""),
			});
		}
		scene.render();
	});
	/** Shows a shared room in the squares, or returns to free roaming. */
	function visit(next?: View) {
		if (next && !gathering && car >= 0) {
			models[car].brake(false);
			car = -1;
		}
		if (next) {
			inside = 0;
			speed = 0;
		}
		if (gathering && !next) {
			guests.hide();
			const south = squares[Math.max(0, place)][1] < 0 ? -1 : 1;
			if (!walkable(x, z)) z = squares[Math.max(0, place)][1] - south * 4;
			orbit = 0;
			place = -1;
			settled = false;
			avatar.rotation.y = yaw;
		}
		gathering = next;
	}
	/** The café square being stood in; otherwise everyone starts in Jaipur. */
	const square = () => (inside ? 0 : Math.max(0, squareAt(x, z)));
	(
		scene as unknown as { _blockMaterialDirtyMechanism: boolean }
	)._blockMaterialDirtyMechanism = false;
	return {
		visit,
		square,
		tune,
		knockOn: () => knockOn(threshold()),
		/** Marks a place on the map, or clears it. */
		pin: (at: number[]) => {
			mark = at;
		},
		/** Ends a conversation or a garage visit. */
		release: () => {
			busy = "";
			partner = -1;
			orbit = 0;
			settled = false;
		},
		stop: () => {
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", blur);
			window.removeEventListener("pagehide", keep);
			resize.disconnect();
			keep();
			canvas.removeEventListener("snap", snap);
			canvas.removeEventListener("phone", phone);
			sound.stop();
			clearTimeout(patience);
			engine.dispose();
		},
	};
}
function standable(s: Spot) {
	return s.driving
		? reach(s.x, s.z) < 73
			? clearRoad(s.x, s.z, 2.35)
			: passable(s.x, s.z, 1.2)
		: walkable(s.x, s.z);
}
