import { inMall, mallWalls } from "./mall.ts";
/** Open country around the city. Everything here is deterministic and shared with tests. */
export const LIMIT = 820;
export const GRID = 8;
export const fort = [-228, 210];
/** The ring highway is a square this far from the centre. */
export const RING = 320;
/** Airstrip centre line, running north from the eastern highway. */
export const strip = { x: 432, from: 0, to: 416 };
/** Centre and radius of the lake, and the height of its water. */
export const lake = [200, -196, 74];
export const WATER = -5;
/** Centre and radius of the forest. */
export const forest = [-196, -190, 104];
/** Workshop building, and the forecourt where a car can be changed. */
export const garage = [22, 128];
export const bay = [10.5, 128];
const between = (a: number, b: number, v: number) => {
	const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
	return t * t * (3 - 2 * t);
};
const spot = (x: number, z: number, seed = 0) => {
	const v = Math.sin(x * 127.1 + z * 311.7 + seed * 74.7) * 43758.5453;
	return v - Math.floor(v);
};
export function drift(x: number, z: number) {
	const i = Math.floor(x),
		j = Math.floor(z),
		a = between(0, 1, x - i),
		b = between(0, 1, z - j);
	const top = spot(i, j) * (1 - a) + spot(i + 1, j) * a,
		low = spot(i, j + 1) * (1 - a) + spot(i + 1, j + 1) * a;
	return top * (1 - b) + low * b;
}
export const reach = (x: number, z: number) =>
	Math.max(Math.abs(x), Math.abs(z));
/** Distance from the nearest highway: both axes, the ring and the airstrip. */
export const offRoad = (x: number, z: number) =>
	Math.min(
		Math.abs(x),
		Math.abs(z),
		Math.abs(reach(x, z) - RING),
		Math.hypot(
			Math.max(0, Math.abs(x - strip.x) - 5),
			Math.max(0, strip.from - z, z - strip.to),
		),
	);
/** Distance from the earth track that winds through the forest. */
export const offTrack = (x: number, z: number) =>
	z > 0 || z < -RING ? 999 : Math.abs(x - forest[0] - 16 * Math.sin(z / 28));
const wooded = (x: number, z: number) =>
	Math.hypot(x - forest[0], z - forest[1]);
function shape(x: number, z: number) {
	const r = reach(x, z);
	if (r < 144) return 0;
	const rise = between(144, 235, r),
		road = rise * (4 * Math.sin(r / 47) + 2 * Math.sin(r / 23 + 1));
	const wood = between(forest[2], forest[2] + 60, wooded(x, z));
	const hills =
		rise *
		(0.4 + 0.6 * wood) *
		(1 + 0.9 * between(380, 620, r)) *
		(30 * (drift(x / 95, z / 95) - 0.42) + 6 * (drift(x / 31, z / 31) - 0.5));
	const peaks =
		between(LIMIT - 60, LIMIT + 260, Math.hypot(x, z)) *
		(60 +
			130 * (1 - Math.abs(2 * drift(x / 150 + 9, z / 150) - 1)) +
			26 * drift(x / 38, z / 38) +
			12 * drift(x / 15, z / 15)) *
		between(0, 190, offRoad(x, z));
	const summit = Math.hypot(x - fort[0], z - fort[1]),
		knoll = 34 * (1 - between(34, 150, summit));
	const calm = between(34, 90, summit);
	const shore = Math.hypot(x - lake[0], z - lake[1]) - lake[2];
	let wild = hills * calm + peaks + knoll;
	if (shore < 44) {
		const dry = Math.max(wild, WATER + 1.6);
		wild =
			dry +
			(wild - dry) * between(10, 44, shore) -
			13 * (1 - between(-34, 2, shore));
	}
	return road + (wild - road) * between(8, 62, offRoad(x, z));
}
const nodes = new Map<number, number>();
/** Height at a grid corner; the drawn terrain uses exactly these points. */
export function corner(i: number, j: number) {
	const key = (i + 512) * 2048 + j + 512;
	let h = nodes.get(key);
	if (h === undefined) {
		h = shape(i * GRID, j * GRID);
		nodes.set(key, h);
	}
	return h;
}
export function altitude(x: number, z: number) {
	const i = Math.floor(x / GRID),
		j = Math.floor(z / GRID),
		a = x / GRID - i,
		b = z / GRID - j;
	const p = corner(i, j),
		q = corner(i + 1, j + 1);
	return a > b
		? p + (corner(i + 1, j) - p) * a + (q - corner(i + 1, j)) * b
		: p + (corner(i, j + 1) - p) * b + (q - corner(i, j + 1)) * a;
}
export function slope(x: number, z: number) {
	return Math.hypot(
		(altitude(x + 2, z) - altitude(x - 2, z)) / 4,
		(altitude(x, z + 2) - altitude(x, z - 2)) / 4,
	);
}
/** Towers on the edge of town: [x, z, height], each about ten metres square. */
export const towers = [
	[108, -22, 38],
	[112, -54, 52],
	[-108, -24, 44],
	[-113, -52, 31],
	[20, -110, 47],
	[-22, -113, 35],
	[110, 26, 24],
	[-110, 24, 20],
];
/** Village houses: [x, z, width, depth, storeys]. */
export const houses = [
	170, 188, 205, 262, 282, 344, 362, 470, 490, 512, 600, 622, 700,
].flatMap((s, k) =>
	[
		[1, 0],
		[-1, 0],
		[0, 1],
		[0, -1],
	].flatMap(([a, b], arm) =>
		[-1, 1].flatMap((side) => {
			const n = spot(s, arm, side);
			if (n < 0.2) return [];
			const off = side * (17 + 7 * spot(s, arm, side + 5)),
				along = s + 6 * spot(arm, k, side);
			const w = 7 + Math.floor(4 * n),
				d = 7 + Math.floor(4 * spot(k, arm, side + 2));
			const x = a * along + b * off,
				z = b * along + a * off;
			// The airstrip and the forest track each cross a plot.
			if ((Math.abs(x - strip.x) < 34 && z > 0) || offTrack(x, z) < 13)
				return [];
			return [[x, z, w, d, n > 0.62 ? 2 : 1]];
		}),
	),
);
/** Fort walls as [x, z, width, depth]; the south wall has a gateway. */
export const ramparts = [
	[0, 24, 50, 2.4],
	[-24, 0, 2.4, 50],
	[24, 0, 2.4, 50],
	[-15, -24, 20, 2.4],
	[15, -24, 20, 2.4],
	[0, 10, 16, 10],
].map(([x, z, w, d]) => [x + fort[0], z + fort[1], w, d]);
const monuments = [
	[-60, 101, 33, 9],
	[55, 99, 6, 8],
	[65, 99, 6, 8],
	[-60, -118, 11, 11],
	[60, -117, 15, 15],
];
const solid = [
	...towers.map(([x, z]) => [x, z, 11, 11]),
	...houses,
	...ramparts,
	...monuments,
	[garage[0], garage[1], 14, 18],
	...mallWalls,
];
export const walled = (x: number, z: number, pad: number) =>
	solid.some(
		([a, b, w, d]) =>
			Math.abs(x - a) < w / 2 + pad && Math.abs(z - b) < d / 2 + pad,
	);
function scatter(count: number, seed: number, gap: number) {
	const out: number[][] = [];
	for (let k = 0; out.length < count && k < count * 14; k++) {
		const x = (spot(k, 1, seed) * 2 - 1) * (LIMIT + 60),
			z = (spot(k, 2, seed) * 2 - 1) * (LIMIT + 60);
		if (
			reach(x, z) < 100 ||
			inMall(x, z, 7) ||
			offRoad(x, z) < 12 ||
			offTrack(x, z) < 5 ||
			wooded(x, z) < forest[2] ||
			Math.hypot(x - lake[0], z - lake[1]) < lake[2] + 6 ||
			walled(x, z, gap) ||
			slope(x, z) > 0.6 ||
			(Math.abs(Math.abs(x) - 60) < 34 && Math.abs(z) < 136) ||
			Math.hypot(x - fort[0], z - fort[1]) < 40 ||
			drift(x / 60 + 40, z / 60) < 0.36
		)
			continue;
		out.push([x, z, 0.8 + 0.8 * spot(k, 3, seed)]);
	}
	return out;
}
/** Close-set trunks on a loose grid, with the track left clear. */
const woods = Array.from({ length: 441 }, (_, k) => {
	const i = (k % 21) - 10,
		j = Math.floor(k / 21) - 10;
	return [
		forest[0] + i * 10 + 7 * (spot(i, j, 61) - 0.5),
		forest[1] + j * 10 + 7 * (spot(i, j, 62) - 0.5),
		1.15 + 0.75 * spot(i, j, 63),
	];
}).filter(
	([x, z]) =>
		wooded(x, z) < forest[2] - 4 && offTrack(x, z) > 4.5 && offRoad(x, z) > 12,
);
export const wildTrees = [...scatter(420, 11, 4), ...woods];
export const boulders = scatter(130, 23, 3);
const cell = 24,
	nearby = new Map<string, number[][]>();
for (const [list, width] of [
	[wildTrees, 0.25],
	[boulders, 1.1],
] as const)
	for (const [x, z, s] of list) {
		const key = `${Math.floor(x / cell)}/${Math.floor(z / cell)}`;
		nearby.set(key, [...(nearby.get(key) ?? []), [x, z, s * width]]);
	}
function clear(x: number, z: number, pad: number) {
	const i = Math.floor(x / cell),
		j = Math.floor(z / cell);
	for (let a = i - 1; a <= i + 1; a++)
		for (let b = j - 1; b <= j + 1; b++)
			for (const [p, q, r] of nearby.get(`${a}/${b}`) ?? [])
				if (Math.hypot(x - p, z - q) < pad + r) return false;
	return true;
}
/** Whether something of the given radius can stand or drive here. */
export function country(x: number, z: number, pad = 0.4) {
	return (
		reach(x, z) > 73 + pad &&
		Math.hypot(x, z) < LIMIT &&
		!walled(x, z, pad) &&
		slope(x, z) < 0.8 &&
		(Math.hypot(x - lake[0], z - lake[1]) > lake[2] + 4 ||
			altitude(x, z) > WATER - 0.4) &&
		clear(x, z, pad)
	);
}
