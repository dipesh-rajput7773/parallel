import { goods } from "./market.ts";
export const names = [
	"Amber",
	"Sky",
	"Jade",
	"Rose",
	"Ash",
	"Lime",
	"Iris",
	"Dawn",
	"Leo",
	"Rio",
	"Noor",
	"Kai",
];
export const colors = [
	"#ffad42",
	"#55aaff",
	"#2dc995",
	"#ef7195",
	"#cbd6df",
	"#92c946",
	"#b890fa",
	"#fb915d",
	"#ecca45",
	"#40cdd2",
	"#ee7a64",
	"#a39aff",
];
export const places = [
	"Hawa Mahal · Jaipur",
	"India Gate · Delhi",
	"Burj Khalifa · Dubai",
	"Empire State · New York",
];
export const gifts = [
	"Chai",
	"Tulip",
	"Paper star",
	...goods.filter((p) => p[0]).map((p) => `${p[0]} · Virtual`),
];
export type Person = {
	id: number;
	look: number;
	x: number;
	z: number;
	place: number;
	sitting: boolean;
	sign: string;
	received: string;
};
export type View = {
	me: number;
	moments: Moment[];
	people: Person[];
	flowers: number[];
	note: string;
};
export type Moment = {
	key: number;
	from: number;
	to: number;
	gift: number;
	place: number;
	ready: boolean;
	together: boolean;
	finished: boolean;
	stamp?: string;
};
export type Action = {
	type:
		| "visit"
		| "seat"
		| "wave"
		| "plant"
		| "gift"
		| "leave"
		| "block"
		| "date"
		| "dismiss";
	to?: number;
	item?: number;
};
export function seat(id: number) {
	return { x: table(id) + (id % 2 ? 1.55 : -1.55), z: id % 4 < 2 ? -1 : 1 };
}
export const table = (id: number) => [0, -5, 5][Math.floor(id / 4)];
export const spawn = (id: number) => ({
	x: (id % 4) * 2 - 3,
	z: [-3, 3, 4.5][Math.floor(id / 4)],
});
export const publicRoom = (s: string) => /^plaza-([1-9]|1[0-9]|20)$/.test(s);
