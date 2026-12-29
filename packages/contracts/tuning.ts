import { bay } from "./land.ts";
export type Shape = "concept" | "hatch" | "saloon" | "suv" | "pickup" | "auto";
/** Cars that can be driven. Original designs; no manufacturer is represented. */
export const fleet: {
	name: string;
	about: string;
	shape: Shape;
	paint: string;
	spot: [number, number, number];
	/** Top speed in m/s, acceleration and cornering grip against the saloon. */
	top: number;
	push: number;
	grip: number;
}[] = [
	{
		name: "Comet GT",
		about: "Low concept supercar",
		shape: "concept",
		paint: "#b3131b",
		spot: [2.8, 0, 0],
		top: 58,
		push: 1.35,
		grip: 1.2,
	},
	{
		name: "Chiku",
		about: "City hatchback",
		shape: "hatch",
		paint: "#2f62a8",
		spot: [-4.9, 11.5, 0],
		top: 38,
		push: 0.95,
		grip: 1,
	},
	{
		name: "Raja",
		about: "Family saloon",
		shape: "saloon",
		paint: "#c08a2c",
		spot: [44.7, 21, 0],
		top: 44,
		push: 1,
		grip: 1,
	},
	{
		name: "Himal 4x4",
		about: "Tall SUV that shrugs off dirt",
		shape: "suv",
		paint: "#39463a",
		spot: [9, 143, 0],
		top: 40,
		push: 1,
		grip: 0.9,
	},
	{
		name: "Bolt",
		about: "Working pickup",
		shape: "pickup",
		paint: "#d8d3c6",
		spot: [424, 40, 0],
		top: 38,
		push: 1.05,
		grip: 0.88,
	},
	{
		name: "Tuk",
		about: "Three-wheeled auto-rickshaw",
		shape: "auto",
		paint: "#1f7a45",
		spot: [-44.9, 21, 0],
		top: 20,
		push: 0.7,
		grip: 0.85,
	},
];
export type Mods = {
	paint: string;
	rims: string;
	wing: number;
	stance: number;
	glow: string;
	engine: number;
	tyres: number;
	nitro: number;
};
export const stock = (car: number): Mods => ({
	paint: fleet[car].paint,
	rims: "#cdd3d8",
	wing: 0,
	stance: 0,
	glow: "",
	engine: 0,
	tyres: 0,
	nitro: 1,
});
/** Named choices for each part, in order of their stored value. */
export const parts = {
	wing: ["None", "Lip", "Race wing"],
	engine: ["Stock", "Sport", "Race"],
	tyres: ["Road", "Sport", "All-terrain"],
	nitro: ["None", "Single bottle", "Twin bottles"],
	stance: ["Standard", "Lowered", "Raised"],
} as const;
export const paints = [
	"#b3131b",
	"#fc4a29",
	"#e7c06a",
	"#1f7a45",
	"#22c09a",
	"#2f62a8",
	"#377dff",
	"#6b3fa0",
	"#eee8dd",
	"#8d959b",
	"#24262d",
	"#39463a",
];
export const rimPaints = ["#cdd3d8", "#1b1d20", "#c9a14a", "#b3131b"];
export const glows = ["", "#3fd6b8", "#4a7dff", "#ff3fa4", "#ff7a2a"];
const hex = (v: unknown): v is string =>
	typeof v === "string" && /^#[a-f0-9]{6}$/i.test(v);
/** Accepts only known parts, so an edited or old save cannot break a car. */
export function validMods(value: unknown, car: number): Mods {
	const out = stock(car);
	if (!value || typeof value !== "object") return out;
	const v = value as Record<string, unknown>;
	if (hex(v.paint)) out.paint = v.paint;
	if (hex(v.rims)) out.rims = v.rims;
	if (v.glow === "" || hex(v.glow)) out.glow = v.glow;
	for (const key of Object.keys(parts) as (keyof typeof parts)[]) {
		const n = v[key];
		if (typeof n === "number" && n in parts[key]) out[key] = n;
	}
	return out;
}
/** What the fitted parts do on the road. */
export function performance(car: number, m: Mods) {
	const { top, push, grip } = fleet[car];
	return {
		top: top * (1 + 0.09 * m.engine) - (m.wing === 2 ? 1 : 0),
		push: push * (1 + 0.16 * m.engine),
		grip:
			grip *
			([1, 1.14, 0.96][m.tyres] +
				[0, 0.02, 0.07][m.wing] +
				[0, 0.04, -0.05][m.stance]),
		/** Share of speed lost off the road; lower is better. */
		rough: m.tyres === 2 ? 0.3 : fleet[car].shape === "suv" ? 0.45 : 1,
		/** Seconds of boost in a full tank. */
		tank: [0, 3.2, 5.4][m.nitro],
	};
}
export const atBay = (x: number, z: number) =>
	Math.hypot(x - bay[0], z - bay[1]) < 8;
