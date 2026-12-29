export const products = [
	{
		name: "Indigo urn",
		variant: "Ceramics · Indigo / 24 cm",
		kind: "Physical",
		price: 145000,
		color: "#24538b",
	},
	{
		name: "Marigold pot",
		variant: "Virtual decor · Gold / Small",
		kind: "Virtual",
		price: 19900,
		color: "#bc581d",
	},
	{
		name: "Mint vessel",
		variant: "Ceramics · Sage / 18 cm",
		kind: "Physical",
		price: 85000,
		color: "#287568",
	},
];
export function total(q: number[]) {
	return products.reduce((sum, p, i) => sum + p.price * (q[i] ?? 0), 0);
}
export const money = (n: number) =>
	new Intl.NumberFormat("en-IN", {
		style: "currency",
		currency: "INR",
		maximumFractionDigits: 0,
	}).format(n / 100);
