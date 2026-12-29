export const outfits = [
	"man-in-hoodie",
	"woman-in-summer-dress",
	"man-in-shorts-and-cap",
	"woman-in-denim-jacket",
	"man-in-flannel-shirt",
	"woman-in-oversized-sweater",
	"older-man-in-cardigan",
	"woman-in-puffer-jacket",
	"man-with-backpack",
	"woman-in-dungarees",
	"man-in-polo-shirt",
	"woman-in-tracksuit",
];
export function validLook(i: unknown): i is number {
	return (
		typeof i === "number" && Number.isInteger(i) && i >= 0 && i < outfits.length
	);
}
