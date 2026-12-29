export const names = ["Amber", "Sky", "Jade", "Rose"];
export const colors = ["#ffad42", "#55aaff", "#2dc995", "#ef7195"];
export const places = [
	"Hawa Mahal · Jaipur",
	"India Gate · Delhi",
	"Burj Khalifa · Dubai",
	"Empire State · New York",
];
export const gifts = ["Chai", "Tulip", "Paper star"];
export type Person = {
	id: number;
	x: number;
	z: number;
	place: number;
	sitting: boolean;
	sign: string;
	received: string;
};
export type View = {
	me: number;
	people: Person[];
	flowers: number[];
	note: string;
};
export type Action = {
	type: "visit" | "seat" | "wave" | "plant" | "gift" | "leave";
	to?: number;
	item?: number;
};
export function seat(id: number) {
	return { x: id % 2 ? 1.55 : -1.55, z: id < 2 ? -1 : 1 };
}
