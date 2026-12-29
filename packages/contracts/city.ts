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
		Math.max(Math.abs(x), Math.abs(z)) < 76 - pad &&
		Math.min(
			Math.abs(x - 40 * Math.round(x / 40)),
			Math.abs(z - 40 * Math.round(z / 40)),
		) <
			8 - pad
	);
}
export function district(x: number, z: number) {
	return (x > 0 ? 1 : 0) + (z < 0 ? 2 : 0);
}
export function distance(x: number, z: number, [a, b]: number[]) {
	return Math.hypot(x - a, z - b);
}
