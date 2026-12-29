export const walls = [
	[-8, 5, 7.8, 0.4],
	[8, 5, 7.8, 0.4],
	[-2.6, 5, 2.8, 0.4],
	[2.6, 5, 2.8, 0.4],
	[-4, 8, 0.3, 6],
	[4, 8, 0.3, 6],
	[0, 11, 8, 0.4],
];
export function safe(x: number, z: number) {
	return (
		Number.isFinite(x) &&
		Number.isFinite(z) &&
		Math.abs(x) < 11.6 &&
		z > -8 &&
		z < 10.5 &&
		(z < 5 || Math.abs(x) < 4) &&
		!walls.some(
			([a, b, w, d]) =>
				Math.abs(x - a) < w / 2 + 0.36 && Math.abs(z - b) < d / 2 + 0.36,
		)
	);
}
export function near(x: number, z: number) {
	return Math.abs(x) < 1.7 && z > 3;
}
