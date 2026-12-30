import { units } from "./mall.ts";
export const goods = [
	["Block print scarf", "Cotton · Indigo", 799, "🧣"],
	["City runners", "Blue · UK 7", 1499, "👟"],
	["Desk headphones", "Wireless · Ink", 1999, "🎧"],
	["Jaipur sketchbook", "A5 · 100 pages", 399, "📓"],
	["", "", 0, ""],
	["Clay mug duo", "Terracotta · 2 cups", 599, "☕"],
	["Training ball", "Size 5", 699, "⚽"],
	["Pocket mirror", "Brass · Round", 499, "🪞"],
	["Soft bear", "Honey · 25 cm", 899, "🧸"],
	["Woven basket", "Natural · Small", 349, "🧺"],
] as const;
export const prefixes = [
	"Gulabi",
	"Meher",
	"Savera",
	"Mogra",
	"Neel",
	"Chandni",
];
export type Listing = {
	unit: number;
	brand: number;
	paise: number;
	stock: number;
};
export function validListing(p: Listing) {
	return (
		!!p &&
		Number.isInteger(p.unit) &&
		!!goods[p.unit]?.[0] &&
		Number.isInteger(p.brand) &&
		!!prefixes[p.brand] &&
		Number.isSafeInteger(p.paise) &&
		p.paise >= 100 &&
		p.paise <= 10000000 &&
		Number.isInteger(p.stock) &&
		p.stock >= 0 &&
		p.stock <= 999
	);
}
export function title(p: Listing) {
	return `${prefixes[p.brand]} ${units[p.unit].name.split(" ").slice(1).join(" ")}`;
}
export function quote(p: Listing, n: number) {
	if (!validListing(p) || !Number.isInteger(n) || n < 1 || n > p.stock) return;
	const subtotal = n * p.paise;
	const delivery = subtotal >= 100000 ? 0 : 4900;
	return { subtotal, delivery, total: subtotal + delivery };
}
export function listings(): Listing[] {
	try {
		const saved = JSON.parse(localStorage.getItem("aangan-demo-1") ?? "[]");
		if (
			Array.isArray(saved) &&
			saved.every(validListing) &&
			new Set(saved.map((p) => p.unit)).size === saved.length
		)
			return saved;
	} catch {}
	return [];
}
export function storeName(unit: number) {
	const p = listings().find((l) => l.unit === unit);
	return p ? title(p) : units[unit]?.name;
}
