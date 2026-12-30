/** Aangan Mall, a real building on the east side of town. Entered on foot from the west. */
export const mall = { x: 92, z: 62, long: 46, half: 18, hall: 6, unit: 9 };
export const units = [
	["Saanjh Clothing", "cloth"],
	["Kadam Shoes", "shoes"],
	["Tara Electronics", "screens"],
	["Panna Books", "books"],
	["Rasoi Food Court", "food"],
	["Mitti Pottery", "pots"],
	["Khel Sports", "sport"],
	["Roop Cosmetics", "beauty"],
	["Gudiya Toys", "toys"],
	["Roz Grocery", "grocery"],
].map(([name, kind], i) => {
	const side = i < 5 ? 1 : -1,
		k = i % 5;
	return {
		name,
		kind,
		side,
		/** Centre of the shop front, and of the counter at the back. */
		x: mall.x + 0.5 + mall.unit * (k + 0.5),
		z: mall.z + side * mall.hall,
		till: mall.z + side * 15.6,
	};
});
type Rect = [number, number, number, number];
const { x: X, z: Z, long, half, hall, unit } = mall;
/** Free-standing displays, as [x, z, width, depth]. */
export const displays: Rect[] = units.flatMap((u): Rect[] => [
	[u.x - 2, Z + u.side * 10.8, 1.3, 4.2],
	[u.x + 2, Z + u.side * 10.8, 1.3, 4.2],
	[u.x, u.till, 3, 0.9],
]);
export const planters: Rect[] = [13, 23, 33].map((u) => [X + u, Z, 3.2, 1.7]);
/** Bollards let people in and keep cars out. */
export const bollards: Rect[] = [-2.4, -0.8, 0.8, 2.4].map((v) => [
	X - 1.6,
	Z + v,
	0.24,
	0.24,
]);
export const mallWalls: Rect[] = [
	[X, Z + 10.6, 0.5, 14.8],
	[X, Z - 10.6, 0.5, 14.8],
	[X + long, Z, 0.5, half * 2],
	[X + long / 2, Z + half, long, 0.5],
	[X + long / 2, Z - half, long, 0.5],
	// Shop fronts either side of each doorway.
	...units.flatMap((u): Rect[] => [
		[u.x - 2.95, u.z, 3.1, 0.24],
		[u.x + 2.95, u.z, 3.1, 0.24],
	]),
	// Party walls, with shelves on both faces.
	...[1, -1].flatMap((s) =>
		[0, 1, 2, 3, 4, 5].map(
			(k): Rect => [
				X + 0.5 + unit * k,
				Z + s * (half + hall + 0.4) * 0.5,
				1.1,
				half - hall - 0.4,
			],
		),
	),
	...displays,
	...planters,
	...bollards,
];
export const inMall = (x: number, z: number, pad = 0) =>
	x > X - pad && x < X + long + pad && Math.abs(z - Z) < half + pad;
/** Index of the shop being stood in, or -1 in the hall. */
export const unitAt = (x: number, z: number) =>
	units.findIndex(
		(u) =>
			Math.abs(x - u.x) < unit / 2 &&
			(z - Z) * u.side > hall &&
			(z - Z) * u.side < half,
	);
