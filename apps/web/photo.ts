export type Point = { x: number; y: number };
export type Photo = {
	image: HTMLCanvasElement;
	points: Point[];
	/** Hair colour as #rrggbb. Left out, the look keeps its own. */
	hair?: string;
};
let saved: Photo | undefined;
export function localPhoto() {
	return saved;
}
export function savePhoto(value?: Photo) {
	saved = value;
}

export async function readSelfie(file: File) {
	if (
		!["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
		file.size > 10 * 1024 * 1024
	)
		throw Error("Choose a JPG, PNG or WebP up to 10 MB.");
	const bitmap = await createImageBitmap(file, {
		imageOrientation: "from-image",
	}).catch(() => {
		throw Error("This image could not be opened. Try another photo.");
	});
	try {
		if (
			Math.min(bitmap.width, bitmap.height) < 128 ||
			bitmap.width * bitmap.height > 50000000
		)
			throw Error(
				"Use a clear photo at least 128 pixels wide and tall, up to 50 megapixels.",
			);
		const scale = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
		const image = document.createElement("canvas");
		image.width = Math.round(bitmap.width * scale);
		image.height = Math.round(bitmap.height * scale);
		const ctx = image.getContext("2d");
		if (!ctx) throw Error("Image preview unavailable");
		ctx.drawImage(bitmap, 0, 0, image.width, image.height);
		return image;
	} finally {
		bitmap.close();
	}
}

/** Hair colour from just above the forehead, or nothing for bare heads and hats like skin. */
export function hairTone({ image, points }: Photo) {
	const [a, b, c] = points.map((p) => ({
		x: p.x * image.width,
		y: p.y * image.height,
	}));
	const ctx = image.getContext("2d", { willReadFrequently: true });
	if (!a || !b || !c || !ctx) return;
	const wide = Math.hypot(b.x - a.x, b.y - a.y),
		mx = (a.x + b.x) / 2,
		my = (a.y + b.y) / 2,
		tall = Math.hypot(c.x - mx, c.y - my);
	const up = [(mx - c.x) / tall, (my - c.y) / tall];
	const middle = (from: number, to: number, reach: number) => {
		const found: number[][] = [];
		for (let u = from; u <= to; u += 0.05)
			for (let v = -reach; v <= reach; v += 0.1) {
				const x = Math.round(mx + up[0] * tall * u - up[1] * wide * v),
					y = Math.round(my + up[1] * tall * u + up[0] * wide * v);
				if (x < 0 || y < 0 || x >= image.width || y >= image.height) continue;
				found.push([...ctx.getImageData(x, y, 1, 1).data.slice(0, 3)]);
			}
		if (found.length < 12) return;
		return [0, 1, 2].map(
			(k) => found.map((f) => f[k]).sort((p, q) => p - q)[found.length >> 1],
		);
	};
	const hair = middle(1.15, 1.45, 0.45),
		skin = middle(-0.5, -0.3, 0.5);
	if (!hair || !skin) return;
	if (Math.hypot(...hair.map((v, k) => v - skin[k])) < 45) return;
	return `#${hair.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

// Fit an upright face using both pupils and the centre of the closed lips.
export function texture({ image, points }: Photo) {
	const [a, b, c] = points.map((p) => ({
		x: p.x * image.width,
		y: p.y * image.height,
	}));
	if (!a || !b || !c) return;
	const dx = b.x - a.x,
		dy = b.y - a.y,
		length = Math.hypot(dx, dy);
	const mx = (a.x + b.x) / 2,
		my = (a.y + b.y) / 2;
	const height = ((c.y - my) * dx - (c.x - mx) * dy) / length;
	if (
		dx < 20 ||
		height < length * 0.48 ||
		height > length * 1.7 ||
		Math.abs((c.x - mx) * dx + (c.y - my) * dy) > length * length * 0.45
	)
		return;
	const tile = document.createElement("canvas");
	tile.width = tile.height = 512;
	const ctx = tile.getContext("2d", { willReadFrequently: true });
	if (!ctx) return;
	ctx.translate(256, 126);
	ctx.scale(256 / length, 274 / height);
	ctx.rotate(-Math.atan2(dy, dx));
	ctx.drawImage(image, -mx, -my);
	ctx.resetTransform();
	// Match the neck and edges with skin sampled beneath both eyes.
	const sample = (x: number) => ctx.getImageData(x, 234, 20, 20).data;
	const pixels = [...sample(115), ...sample(377)];
	const tone = [0, 1, 2].map(
		(k) => pixels.filter((_, i) => i % 4 === k).sort((a, b) => a - b)[400],
	);
	const color = `rgb(${tone.join(",")})`;
	const mask = ctx.createRadialGradient(256, 256, 175, 256, 256, 267);
	mask.addColorStop(0, "transparent");
	mask.addColorStop(1, color);
	ctx.fillStyle = mask;
	ctx.fillRect(0, 0, 512, 512);
	ctx.globalCompositeOperation = "destination-over";
	ctx.fillStyle = color;
	ctx.fillRect(0, 0, 512, 512);
	return tile;
}
