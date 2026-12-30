import { country, reach, walled } from "./land.ts";
import { near, safe } from "./world.ts";
export const districts = ["Jaipur", "Delhi", "Dubai", "New York"];
export const brands = ["Fabindia", "Tata Motors", "adidas", "Levi’s"];
export const displays = [
	"Handwoven textiles",
	"Electric mobility",
	"Running footwear",
	"Denim studio",
];
export const stops = [
	[-20, 5],
	[20, 5],
	[-20, -5],
	[20, -5],
];
export const home = [-5, 20];
export const routes = [
	{
		title: "Midnight circuit",
		points: [
			[0, 36],
			[40, 40],
			[40, -40],
			[-40, -40],
			[-40, 40],
			[0, 40],
		],
	},
	{ title: "Studio courier", points: [...stops, home] },
];
export function clearRoad(x: number, z: number, pad = 0) {
	return (
		reach(x, z) < 90 - pad &&
		Math.min(
			Math.abs(x - 40 * Math.round(x / 40)),
			Math.abs(z - 40 * Math.round(z / 40)),
		) <
			8 - pad
	);
}
/** Streets, or open country beyond them. */
export const passable = (x: number, z: number, pad: number) =>
	clearRoad(x, z, pad) || country(x, z, pad);
export function district(x: number, z: number) {
	return (x > 0 ? 1 : 0) + (z < 0 ? 2 : 0);
}
export function distance(x: number, z: number, [a, b]: number[]) {
	return Math.hypot(x - a, z - b);
}
export const kerb = 6;
/** Street trees and lamps, as [x, z]. They block people but not traffic lanes. */
export const trees = [-60, -20, 20, 60].flatMap((x) =>
	[-60, -20, 20, 60].flatMap((z) =>
		[-7, 7].map((n) => [x - Math.sign(x) * 12.65, z + n]),
	),
);
export const lamps = [-60, -20, 20, 60].flatMap((x) =>
	[-60, -20, 20, 60].flatMap((z) =>
		[-1, 1].map((n) => [x + n * 12.65, z - Math.sign(z) * 12.65]),
	),
);
/** Traffic signal posts at every corner. */
export const signals = [-40, 0, 40].flatMap((x) =>
	[-40, 0, 40].flatMap((z) =>
		[-6.7, 6.7].flatMap((a) => [-6.7, 6.7].map((b) => [x + a, z + b])),
	),
);
const posts = [...trees, ...lamps, ...signals];
export function pavement(x: number, z: number) {
	return (
		reach(x, z) < 74 &&
		Math.min(
			Math.abs(x - 40 * Math.round(x / 40)),
			Math.abs(z - 40 * Math.round(z / 40)),
		) > kerb
	);
}
export type Pose = { x: number; z: number; yaw: number };
/** Three circles along the body approximate a car closely enough to pass alongside. */
function touching(a: Pose, b: Pose, reach: number) {
	const spots = (p: Pose) =>
		[-1.35, 0, 1.35].map((s) => [
			p.x + s * Math.sin(p.yaw),
			p.z + s * Math.cos(p.yaw),
		]);
	const other = spots(b);
	return spots(a).some(([x, z]) =>
		other.some((q) => distance(x, z, q) < reach),
	);
}
export const collide = (a: Pose, b: Pose) => touching(a, b, 1.96);
export function onFoot(x: number, z: number, car: Pose) {
	return [-1.35, 0, 1.35].some(
		(s) =>
			distance(x, z, [
				car.x + s * Math.sin(car.yaw),
				car.z + s * Math.cos(car.yaw),
			]) < 1.25,
	);
}
const side = 34.4,
	bend = 4,
	straight = side - 2 * bend,
	arc = (Math.PI / 2) * bend;
export const lap = 4 * (straight + arc);
export const loops = [
	[20, 20],
	[-20, 20],
	[20, -20],
	[-20, -20],
];
/** Right-hand traffic circling one block. Loops never share a lane, so they never cross. */
export function lane(loop: number, travelled: number): Pose {
	const [cx, cz] = loops[loop],
		s = ((travelled % lap) + lap) % lap,
		leg = Math.floor(s / (straight + arc)),
		t = s - leg * (straight + arc);
	const half = side / 2;
	let x = -half,
		z = -half + bend + t,
		yaw = 0;
	if (t > straight) {
		yaw = (t - straight) / bend;
		x = -half + bend - bend * Math.cos(yaw);
		z = half - bend + bend * Math.sin(yaw);
	}
	for (let i = 0; i < leg; i++) [x, z] = [z, -x];
	return { x: cx + x, z: cz + z, yaw: yaw + (leg * Math.PI) / 2 };
}
/** Café squares in district order, and the Bazaar's origin. Squares south of centre face south. */
export const squares = [
	[-60, 60],
	[60, 60],
	[-60, -60],
	[60, -60],
];
export const bazaar = [-60, 22];
export const openBlock = (x: number, z: number) =>
	(x === -60 && z === 20) || squares.some(([a, b]) => a === x && b === z);
export function squareAt(x: number, z: number) {
	return squares.findIndex(
		([a, b]) => Math.abs(x - a) < 13.4 && Math.abs(z - b) < 13.4,
	);
}
export function local(x: number, z: number, square: number) {
	const [a, b] = squares[square],
		s = Math.sign(b);
	return [(x - a) * s, (z - b) * s];
}
function market(x: number, z: number) {
	const a = x - bazaar[0],
		b = z - bazaar[1];
	return (
		safe(a, b) ||
		(Math.abs(a) < 13.4 &&
			b > -16 &&
			(b < -7.5 || (Math.abs(a) > 11.5 && b < 4.4)))
	);
}
/** Open air or room to stand, before furniture. Also limits the camera. */
export const roomy = (x: number, z: number) =>
	clearRoad(x, z, 0.4) ||
	squareAt(x, z) >= 0 ||
	market(x, z) ||
	(reach(x, z) > 73.4 && !walled(x, z, 0.4));
export const atShop = (x: number, z: number) =>
	market(x, z) && near(x - bazaar[0], z - bazaar[1]);
export function walkable(x: number, z: number) {
	if (reach(x, z) > 74 && country(x, z)) return true;
	if (
		!(clearRoad(x, z, 0.4) || squareAt(x, z) >= 0 || market(x, z)) ||
		posts.some((p) => distance(x, z, p) < 0.45)
	)
		return false;
	const square = squareAt(x, z);
	if (square < 0) return true;
	const [a, b] = local(x, z, square);
	return !(
		(Math.abs(b) < 1.6 && [0, 5, -5].some((t) => Math.abs(a - t) < 2.1)) ||
		(Math.abs(a) < 10.4 && b > 6.9 && b < 7.9) ||
		(Math.abs(a) > 9.6 && Math.abs(b - 1) < 3.4)
	);
}
