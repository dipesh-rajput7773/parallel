import * as B from "babylonjs";
import {
	bollards,
	displays,
	inMall,
	mall,
	planters,
	units,
} from "../../packages/contracts/mall.ts";
import { storeName } from "../../packages/contracts/market.ts";
import { ledgers } from "../../packages/contracts/trade.ts";
import { builder, ease, type Kind, material } from "./realism";
import { sheet } from "./street";

const W = 2048,
	H = 1024;
type Rect = [number, number, number, number];
const colours = [
	["#1d1b22", "#f4d9c0"],
	["#b3261e", "#ffffff"],
	["#0d2a4a", "#8fe0ff"],
	["#2d4a35", "#f2e3bd"],
	["#d9621e", "#fff4dc"],
	["#7a3b22", "#ffe0ae"],
	["#12633f", "#ffffff"],
	["#f3dde2", "#8c2f52"],
	["#ffcf33", "#2b3d8f"],
	["#eef3e6", "#2e7a35"],
];
const sign = (k: number): Rect => [
	(k % 4) * 512,
	Math.floor(k / 4) * 128,
	512,
	128,
];
const poster = (k: number): Rect => [k * 256, 384, 256, 384];
const screen = (k: number): Rect => [k * 512, 768, 512, 256];
function paint(c: CanvasRenderingContext2D) {
	const books = ledgers();
	c.textAlign = "center";
	c.textBaseline = "middle";
	const font = '"Segoe UI", "Nirmala UI", sans-serif';
	[...units.map((_, i) => storeName(i)), "AANGAN MALL", "आँगन · खुला है"].forEach(
		(text, k) => {
			const [x, y, w, h] = sign(k),
				gold = !!books[k]?.gold,
				[back, ink] = gold
					? ["#2a1a08", "#ffcf5a"]
					: (colours[k] ?? ["#14161b", "#ffd890"]);
			c.fillStyle = back;
			c.fillRect(x, y, w, h);
			if (gold) {
				c.strokeStyle = ink;
				c.lineWidth = 7;
				c.strokeRect(x + 9, y + 9, w - 18, h - 18);
			}
			c.fillStyle = ink;
			c.font = `600 60px ${font}`;
			const wide = c.measureText(text).width;
			if (wide > 460) c.font = `600 ${(60 * 460) / wide}px ${font}`;
			c.fillText(text, x + w / 2, y + h / 2 + 2);
		},
	);
	const looks = [
		["#d8a07a", "NEW", "season"],
		["#20304f", "40%", "less stuff"],
		["#c9d5c4", "slow", "mornings"],
		["#8c2f52", "ROOP", "colour"],
		["#e9b93a", "PLAY", "outside"],
		["#2f5a52", "read", "more"],
		["#e4dccd", "clay", "by hand"],
		["#33272b", "run", "further"],
	];
	looks.forEach(([back, big, small], k) => {
		const [x, y, w, h] = poster(k),
			dark = [0, 2, 4, 6].includes(k);
		const g = c.createLinearGradient(x, y, x + w, y + h);
		g.addColorStop(0, back);
		g.addColorStop(1, dark ? "#fff3df" : "#0b0d12");
		c.fillStyle = g;
		c.fillRect(x, y, w, h);
		// One large product drawing on each poster.
		const ink = dark ? "#3a2a24" : "#f6e6cf";
		c.save();
		c.translate(x + 128, y + 205);
		c.fillStyle = `${dark ? "#ffffff" : "#000000"}30`;
		c.beginPath();
		c.arc(0, 0, 98, 0, 7);
		c.fill();
		c.fillStyle = c.strokeStyle = ink;
		c.lineWidth = 9;
		c.lineJoin = c.lineCap = "round";
		const path = (points: string, fill = true) => {
			const line = new Path2D(points);
			fill ? c.fill(line) : c.stroke(line);
		};
		[
			// Kurta, phone, cup, lipstick, ball, books, pot, shoe.
			() => {
				path(
					"M-24-84 L24-84 L84-48 L66-8 L44-20 L52 88 L-52 88 L-44-20 L-66-8 L-84-48Z",
				);
				c.strokeStyle = back;
				c.lineWidth = 4;
				path("M0-84 V-20 M-14-84 Q0-64 14-84 M-48 74 H48", false);
			},
			() => {
				c.beginPath();
				c.roundRect(-44, -86, 88, 172, 14);
				c.fill();
				c.fillStyle = "#4ec3e8";
				c.fillRect(-36, -72, 72, 138);
				c.fillStyle = "#ffffffb0";
				path("M-36 66 L-36 10 L-6-26 L14 0 L36-20 L36 66Z");
			},
			() => {
				path("M-60-30 H44 V20 Q44 70-8 70 Q-60 70-60 20Z");
				path("M46-14 Q86-14 78 16 Q72 38 42 36", false);
				path("M-28-52 Q-40-68-26-82 M8-52 Q-4-68 10-82", false);
			},
			() => {
				path("M-30 0 H30 V88 H-30Z");
				c.fillStyle = "#e0476b";
				path("M-20-6 V-58 Q6-92 20-70 V-6Z");
			},
			() => {
				c.beginPath();
				c.arc(0, 0, 76, 0, 7);
				c.fill();
				c.strokeStyle = back;
				c.lineWidth = 6;
				path(
					"M-76 0 H76 M0-76 V76 M-54-54 Q0 0-54 54 M54-54 Q0 0 54 54",
					false,
				);
			},
			() => {
				for (const [dx, dy, w, tone] of [
					[-6, 36, 150, "#e8c069"],
					[8, 4, 132, "#d8694a"],
					[-4, -28, 142, "#f4ead6"],
					[6, -60, 118, "#69a7a0"],
				] as const) {
					c.fillStyle = tone;
					c.fillRect(dx - w / 2, dy, w, 27);
				}
			},
			() => {
				c.fillStyle = "#a9532f";
				path(
					"M-34-80 H34 L26-54 Q80-24 66 28 Q56 74 28 84 H-28 Q-56 74-66 28 Q-80-24-26-54Z",
				);
				c.strokeStyle = "#f6dcae";
				c.lineWidth = 5;
				path("M-68-4 L-46 14 L-22-4 L0 14 L22-4 L46 14 L68-4", false);
			},
			() => {
				path(
					"M-86-34 Q-70-16-44-40 L-22-50 Q8-2 60 6 Q92 12 90 38 H-88Q-96 0-86-34Z",
				);
				c.fillStyle = "#e9563a";
				c.fillRect(-90, 42, 182, 15);
			},
		][k]();
		c.restore();
		c.fillStyle = dark ? "#22191a" : "#ffffff";
		c.font = `800 58px ${font}`;
		c.fillText(big, x + 128, y + 56);
		c.font = `500 26px ${font}`;
		c.fillText(small, x + 128, y + h - 28);
	});
	for (let k = 0; k < 4; k++) {
		const [x, y, w, h] = screen(k);
		const g = c.createLinearGradient(x, y, x + w * 0.4, y + h);
		const [a, b, d] = [
			["#ff7a3c", "#6a2c8f", "#142b66"],
			["#9be0ff", "#2f7fc4", "#1d5a34"],
			["#ffe08a", "#e0587a", "#30164f"],
			["#0b1b3a", "#1a7f8f", "#c9f2d0"],
		][k];
		g.addColorStop(0, a);
		g.addColorStop(0.55, b);
		g.addColorStop(1, d);
		c.fillStyle = g;
		c.fillRect(x, y, w, h);
		c.fillStyle = "#00000055";
		c.beginPath();
		c.moveTo(x, y + h);
		for (let q = 0; q <= w; q += 8)
			c.lineTo(x + q, y + 168 + 34 * Math.sin(q / 46 + k * 2));
		c.lineTo(x + w, y + h);
		c.fill();
		c.fillStyle = "#fff8";
		c.beginPath();
		c.arc(x + 380, y + 74, 26, 0, 7);
		c.fill();
	}
}
/** The mall building, its shops and its sliding doors. */
export function mallBuilding(
	scene: B.Scene,
	low: boolean,
	plant: (
		kind: "tree" | "palm" | "shrub",
		x: number,
		y: number,
		z: number,
		size?: number,
	) => void,
) {
	const { x: X, z: Z, long, half, hall } = mall,
		mid = X + long / 2,
		TOP = 10;
	const mat = (kind: Kind, hex: string) => material(scene, kind, hex);
	const shell = builder(scene, undefined, { cell: 60 }),
		inner = builder(scene, undefined, { cell: 24, casts: false });
	const stone = mat("smooth", "#cfc5b3"),
		cream = mat("smooth", "#ece5d8"),
		dark = mat("smooth", "#1d2024"),
		steel = mat("metal", "#a9afb4"),
		brass = mat("metal", "#c49a58"),
		oak = mat("wood", "#a5794e"),
		strip = mat("lamp", "#fff3dc"),
		shelf = mat("smooth", "#d9d2c6");
	const tiles = new B.DynamicTexture("mall tiles", 256, scene, true),
		t = tiles.getContext() as CanvasRenderingContext2D;
	for (const [i, j] of [
		[0, 0],
		[1, 0],
		[0, 1],
		[1, 1],
	]) {
		t.fillStyle = (i + j) % 2 ? "#a89880" : "#c4b7a2";
		t.fillRect(i * 128, j * 128, 128, 128);
		for (let k = 0; k < 26; k++) {
			t.strokeStyle = k % 3 ? "#ffffff30" : "#8f7f6a26";
			t.beginPath();
			t.moveTo(i * 128, j * 128 + ((k * 37) % 128));
			t.lineTo(i * 128 + 128, j * 128 + ((k * 53 + 20) % 128));
			t.save();
			t.rect(i * 128, j * 128, 128, 128);
			t.stroke();
			t.restore();
		}
		t.strokeStyle = "#9c9282";
		t.strokeRect(i * 128, j * 128, 128, 128);
	}
	tiles.update();
	tiles.wrapU = tiles.wrapV = B.Texture.WRAP_ADDRESSMODE;
	tiles.uScale = tiles.vScale = 0.5;
	tiles.anisotropicFilteringLevel = 8;
	const marble = new B.PBRMaterial("marble", scene);
	marble.albedoTexture = tiles;
	marble.metallic = 0;
	marble.roughness = 0.3;
	marble.environmentIntensity = 0.7;
	const glass = new B.PBRMaterial("shop glass", scene);
	glass.albedoColor = new B.Color3(0.03, 0.05, 0.05);
	glass.metallic = 0.2;
	glass.roughness = 0.05;
	glass.alpha = 0.16;

	// Outside: walls, entrance portal, forecourt and roof.
	shell.box([X - 7, 0.02, Z], [14, 0.05, 30], mat("paving", "#c2b8a8"));
	shell.box([mid, 0.03, Z], [long, 0.05, half * 2], marble);
	for (const s of [-1, 1]) {
		shell.box([X, TOP / 2, Z + s * 10.6], [0.5, TOP, 14.8], stone);
		shell.box([mid, TOP / 2, Z + s * half], [long, TOP, 0.5], stone);
		for (let k = 0; k < 6; k++)
			shell.box(
				[X + 4 + k * 7.6, TOP / 2, Z + s * (half + 0.3)],
				[0.5, TOP, 0.3],
				dark,
			);
		// Roof either side of the skylight.
		shell.box(
			[mid, TOP + 0.15, Z + s * (half + hall) * 0.5],
			[long + 0.8, 0.3, half - hall + 0.6],
			stone,
		);
		shell.box([X - 0.4, 3, Z + s * 4.4], [1.4, 6, 1.6], dark);
		// Front: two tall display windows with lit pictures behind the frames.
		shell.box([X - 0.27, 0.35, Z + s * 11.6], [0.12, 0.7, 12.4], dark);
		for (const v of [5.6, 8.6, 11.6, 14.6, 17.6])
			shell.box([X - 0.36, 4.3, Z + s * v], [0.24, 7.4, 0.16], dark);
		for (const y of [0.8, 5.2, 8])
			shell.box([X - 0.34, y, Z + s * 11.6], [0.2, 0.14, 12.2], dark);
		shell.box([X - 0.5, 8.3, Z + s * 11.6], [0.7, 0.12, 12.6], brass);
		shell.box([X - 0.4, 8.2, Z + s * 11.6], [0.1, 0.06, 12.2], strip);
		// Timber fins above the windows.
		for (let v = 5.8; v < 17.8; v += 0.6)
			shell.box([X - 0.42, 9.15, Z + s * v], [0.3, 1.5, 0.14], oak);
		// Cladding joints on the long walls.
		for (const y of [2.5, 5, 7.5])
			shell.box([mid, y, Z + s * (half + 0.25)], [long, 0.05, 0.04], dark);
	}
	shell.box([X + long, TOP / 2, Z], [0.5, TOP, half * 2], stone);
	for (const y of [2.5, 5, 7.5])
		shell.box([X + long + 0.25, y, Z], [0.04, 0.05, half * 2], dark);
	shell.box([X, 7.2, Z], [0.5, 5.6, 6.4], dark);
	shell.box([X - 1.6, 4.2, Z], [3.6, 0.25, 11], dark);
	for (let k = -2; k <= 2; k++)
		shell.box([X - 1.6, 4.05, Z + k * 2], [2.6, 0.06, 0.14], strip);
	for (let k = 0; k <= 15; k++)
		shell.box([X + k * 3.05, TOP + 0.3, Z], [0.14, 0.3, 12.2], dark);
	for (const v of [-3, 0, 3])
		shell.box([mid, TOP + 0.32, Z + v], [long, 0.12, 0.1], dark);
	for (const [x, z] of bollards) {
		shell.tube([x, 0.5, z], [0.2, 1, 0.2], steel);
		shell.tube([x, 0.93, z], [0.21, 0.07, 0.21], strip);
	}
	for (const s of [-1, 1])
		for (const k of [0, 1])
			plant("palm", X - 5 - k * 4, 0.05, Z + s * 9.5, 1.05);

	// Hall: galleries, railings, lights and seats.
	const lit = sheet(W, H);
	for (const s of [-1, 1])
		[7.1, 10.1, 13.1, 16.1].forEach((v, k) => {
			const n = k + (s > 0 ? 0 : 4);
			lit.add([X - 0.3, 3, Z + s * v], [-1, 0], 2.8, 4.3, poster(n % 8));
			lit.add([X - 0.3, 6.6, Z + s * v], [-1, 0], 2.8, 2.7, screen(n % 4));
		});
	// The far end of the hall: timber slats around one large screen.
	const end = X + long - 0.3;
	inner.box([end, TOP / 2, Z], [0.08, TOP, hall * 2], dark);
	for (let v = -5.7; v <= 5.7; v += 0.38)
		inner.box([end - 0.1, TOP / 2, Z + v], [0.14, TOP, 0.13], oak);
	inner.box([end - 0.24, 5.6, Z], [0.16, 4.7, 8.6], dark);
	lit.add([end - 0.34, 5.6, Z], [-1, 0], 8.2, 4.3, screen(2));
	lit.add([end - 0.34, 2.4, Z], [-1, 0], 4.6, 1.15, sign(10));
	for (const s of [-1, 1]) {
		inner.box([mid, 4.6, Z + s * 5.3], [long - 0.5, 0.3, 2.2], cream);
		inner.box([mid, 4.5, Z + s * 4.22], [long - 0.5, 0.42, 0.08], brass);
		inner.box([mid, 5.3, Z + s * 4.3], [long - 0.5, 1, 0.04], glass);
		inner.box([mid, 5.84, Z + s * 4.3], [long - 0.5, 0.07, 0.09], steel);
		inner.box([mid, 4.42, Z + s * 5.4], [long - 1, 0.05, 0.16], strip);
		inner.box([mid, 8.2, Z + s * 6.25], [long - 0.5, 3.4, 0.2], cream);
		for (let k = 0; k <= 5; k++)
			inner.box(
				[X + 0.5 + k * 9, TOP / 2, Z + s * 5.95],
				[0.7, TOP, 0.5],
				cream,
			);
		// Lit upper windows with posters between them.
		for (let k = 0; k < 5; k++) {
			const x = X + 5 + k * 9;
			inner.box([x, 6, Z + s * 6.35], [8.2, 2.7, 0.1], dark);
			lit.add([x - 2.4, 5.95, Z + s * 6.22], [0, -s], 3, 2.3, screen(k % 4));
			lit.add(
				[x + 2.6, 5.95, Z + s * 6.22],
				[0, -s],
				1.7,
				2.4,
				poster((k * 3 + (s > 0 ? 0 : 1)) % 8),
			);
		}
	}
	for (const [x, z, w, d] of planters) {
		inner.box([x, 0.28, z], [w, 0.5, d], oak);
		inner.box([x, 0.5, z], [w - 1.1, 0.12, d - 0.4], mat("dirt", "#4a3728"));
		for (const s of [-1, 1])
			inner.box([x + s * (w / 2 - 0.25), 0.55, z], [0.5, 0.06, d], cream);
		plant("shrub", x - 0.5, 0.5, z, 1.5);
		plant("shrub", x + 0.5, 0.5, z, 1.2);
	}
	// Hanging lamps down the middle.
	for (let k = 0; k < 7; k++) {
		const x = X + 5 + k * 6;
		inner.box([x, 8.9, Z], [0.03, 2.4, 0.03], dark);
		inner.ball([x, 7.6, Z], [0.62, 0.62, 0.62], strip);
	}

	let seed = 5;
	const next = () => {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	};
	// A small palette: every distinct shade would otherwise be a material to prepare.
	const step = (v: number, size: number) => Math.round(v / size) * size;
	const shade = (h: number, s: number, l: number) =>
		B.Color3.FromHSV(step(h, 24) % 360, step(s, 0.2), step(l, 0.2))
			.toHexString()
			.toLowerCase();
	const hue = (h: number, s: number, l: number) =>
		mat("smooth", shade(h, s, l));
	const cloth = (h: number, s: number, l: number) =>
		mat("fabric", shade(h, s, Math.max(0.2, l)));
	units.forEach((u, i) => {
		const s = u.side,
			accent = mat("smooth", colours[i][0]);
		const at = (dx: number, y: number, depth: number) => [
			u.x + dx,
			y,
			Z + s * (hall + depth),
		];
		// Front: glazing, header and sign.
		for (const q of [-1, 1]) {
			inner.box(at(q * 2.95, 1.6, 0), [3.1, 3.1, 0.05], glass);
			inner.box(at(q * 2.95, 0.12, 0), [3.1, 0.2, 0.2], dark);
			inner.box(at(q * 1.42, 1.6, 0), [0.08, 3.1, 0.14], dark);
		}
		inner.box(at(0, 3.75, 0), [8.9, 1.2, 0.3], dark);
		lit.add(at(0, 3.75, -0.17), [0, -s], 4.4, 1.05, sign(i));
		// Room: ceiling, back wall, light strips, till.
		inner.box(at(0, 4.42, 6), [8.6, 0.12, 11.8], cream);
		inner.box(at(0, 2.2, 11.7), [8.8, 4.4, 0.1], accent);
		for (const q of [-2.4, 0, 2.4])
			inner.box(at(q, 4.33, 5.6), [0.16, 0.06, 9], strip);
		for (const q of [-1, 1])
			inner.box(at(q * 4.42, 2.2, 6), [0.16, 4.4, 11.8], cream);
		const [dx, dz, dw, dd] = displays[i * 3 + 2];
		inner.box([dx, 0.52, dz], [dw, 1, dd], oak);
		inner.box([dx, 1.05, dz], [dw + 0.1, 0.06, dd + 0.1], cream);
		inner.box([dx + 0.8, 1.22, dz], [0.4, 0.3, 0.06], dark, [0.2 * s, 0, 0]);
		lit.add(at(-2.7, 2.5, 11.6), [0, -s], 1.5, 2.2, poster(i % 8));
		lit.add(at(2.7, 2.5, 11.6), [0, -s], 1.5, 2.2, poster((i + 3) % 8));
		// Shelves along both side walls.
		for (const q of [-1, 1])
			for (const y of [0.35, 1.05, 1.75, 2.45]) {
				if (["cloth", "screens", "food"].includes(u.kind)) continue;
				inner.box(at(q * 4.12, y, 6), [0.5, 0.05, 10], shelf);
				for (let k = 0; k < (low ? 10 : 18); k++) {
					const depth = 1.4 + (k * 9.4) / (low ? 10 : 18),
						x = q * 4.12;
					const base = y + 0.03;
					if (u.kind === "shoes") {
						const m = hue(next() * 360, next() * 0.7, 0.2 + next() * 0.7);
						inner.box(at(x, base + 0.05, depth), [0.27, 0.09, 0.12], m);
						inner.box(
							at(x + q * 0.07, base + 0.12, depth),
							[0.12, 0.1, 0.11],
							m,
						);
						inner.box(at(x, base + 0.015, depth), [0.29, 0.03, 0.13], cream);
					} else if (u.kind === "books")
						inner.box(
							at(x, base + 0.17, depth),
							[0.22, 0.26 + next() * 0.12, 0.42],
							hue(next() * 360, 0.5, 0.25 + next() * 0.5),
						);
					else if (u.kind === "pots")
						inner.tube(
							at(x, base + 0.13, depth),
							[0.26, 0.26, 0.26],
							hue(14 + next() * 24, 0.65, 0.4 + next() * 0.4),
							undefined,
							0.55 + 0.45 * Math.round(next()),
							12,
						);
					else if (u.kind === "sport" || u.kind === "toys")
						k % 2
							? inner.ball(
									at(x, base + 0.13, depth),
									[0.26, 0.26, 0.26],
									hue(next() * 360, 0.8, 0.85),
								)
							: inner.box(
									at(x, base + 0.12, depth),
									[0.24, 0.24, 0.32],
									hue(next() * 360, 0.75, 0.8),
								);
					else if (u.kind === "beauty")
						inner.tube(
							at(x, base + 0.1, depth),
							[0.09, 0.2, 0.09],
							hue(320 + next() * 60, 0.45, 0.9),
							undefined,
							0.7,
							8,
						);
					else
						inner.box(
							at(x, base + 0.13, depth),
							[0.2, 0.25, 0.3],
							hue(next() * 120, 0.75, 0.8),
						);
				}
			}
		// The food court has lit menu boards and a tiled wall instead of shelves.
		if (u.kind === "food")
			for (const q of [-1, 1]) {
				inner.box(at(q * 4.3, 0.75, 6), [0.08, 1.5, 11.4], oak);
				inner.box(at(q * 4.29, 1.53, 6), [0.12, 0.06, 11.4], brass);
				for (let k = 0; k < 4; k++)
					lit.add(
						at(q * 4.25, 2.7, 2 + k * 2.6),
						[-q, 0],
						1.2,
						1.8,
						poster([2, 4, 6, 0][k]),
					);
			}
		// Free-standing displays.
		for (const [px, pz, w, d] of [displays[i * 3], displays[i * 3 + 1]]) {
			if (u.kind === "cloth") {
				for (const y of [1.55]) inner.box([px, y, pz], [0.05, 0.05, d], steel);
				for (const e of [-1, 1]) {
					inner.box([px, 0.05, pz + (e * d) / 2], [0.75, 0.05, 0.06], steel);
					inner.tube([px, 0.8, pz + (e * d) / 2], [0.05, 1.54, 0.05], steel);
				}
				for (let k = 0; k < 24; k++)
					inner.box(
						[px, 1.08, pz - d / 2 + 0.2 + (k * (d - 0.4)) / 23],
						[0.52, 0.85, 0.055],
						cloth(
							20 + Math.floor(k / 5) * 67 + i * 30,
							0.5,
							0.35 + next() * 0.45,
						),
						[0, (next() - 0.5) * 0.3, 0],
					);
			} else if (u.kind === "food") {
				inner.tube([px, 0.74, pz - 1.1], [1.1, 0.05, 1.1], oak);
				inner.tube([px, 0.37, pz - 1.1], [0.09, 0.74, 0.09], dark);
				inner.tube([px, 0.74, pz + 1.1], [1.1, 0.05, 1.1], oak);
				inner.tube([px, 0.37, pz + 1.1], [0.09, 0.74, 0.09], dark);
				for (const q of [-1.1, 1.1]) {
					inner.tube([px + 0.2, 0.8, pz + q], [0.3, 0.03, 0.3], cream);
					inner.ball(
						[px + 0.2, 0.84, pz + q],
						[0.2, 0.12, 0.2],
						hue(35, 0.8, 0.8),
					);
				}
				for (const q of [-2, -0.2, 0.2, 2])
					inner.tube([px, 0.24, pz + q], [0.36, 0.48, 0.36], accent);
			} else {
				inner.box([px, 0.42, pz], [w, 0.82, d], cream);
				inner.box([px, 0.86, pz], [w + 0.06, 0.06, d + 0.06], oak);
				for (let k = 0; k < 9; k++) {
					const z = pz - d / 2 + 0.3 + (k * (d - 0.6)) / 8;
					if (u.kind === "screens") {
						if (k % 3) continue;
						inner.box([px, 1.02, z + 0.3], [0.85, 0.03, 0.55], dark);
						inner.box([px, 1.24, z + 0.3], [0.03, 0.46, 0.72], dark);
						for (const q of [-1, 1])
							lit.add(
								[px + q * 0.025, 1.25, z + 0.3],
								[q, 0],
								0.68,
								0.4,
								screen((k + i) % 4),
							);
					} else if (u.kind === "books" || u.kind === "grocery")
						for (const q of [-0.3, 0.3])
							inner.box(
								[px + q, 0.93 + 0.05 * (k % 3), z],
								[0.4, 0.1 + 0.1 * (k % 3), 0.3],
								hue(next() * (u.kind === "books" ? 360 : 110), 0.65, 0.7),
							);
					else
						for (const q of [-0.3, 0.3])
							inner.ball(
								[px + q, 1.01, z],
								[0.24, 0.26, 0.24],
								hue(
									u.kind === "pots" ? 12 + next() * 30 : next() * 360,
									0.6,
									0.8,
								),
							);
				}
			}
		}
		if (u.kind === "screens")
			for (const q of [-1, 1])
				for (let k = 0; k < 4; k++) {
					inner.box(at(q * 4.28, 2, 2.2 + k * 2.4), [0.1, 1.3, 2.1], dark);
					lit.add(
						at(q * 4.21, 2, 2.2 + k * 2.4),
						[-q, 0],
						2,
						1.18,
						screen((k + (q > 0 ? 1 : 0)) % 4),
					);
				}
		if (u.kind === "cloth")
			// Dressed figures in the window and folded stacks along the walls.
			for (const q of [-1, 1]) {
				for (const e of [-0.6, 0.6]) {
					const p = at(q * 2.95 + e, 0, 1);
					const top = cloth(200 * next(), 0.5, 0.7),
						low = cloth(220, 0.35, 0.3);
					inner.box([p[0], 0.1, p[2]], [0.6, 0.2, 0.6], cream);
					for (const g of [-0.09, 0.09])
						inner.tube([p[0] + g, 0.62, p[2]], [0.15, 0.84, 0.15], low);
					inner.ball([p[0], 1.3, p[2]], [0.42, 0.72, 0.27], top);
					for (const g of [-0.24, 0.24])
						inner.tube([p[0] + g, 1.2, p[2]], [0.09, 0.62, 0.09], top, [
							0,
							0,
							g * 0.4,
						]);
					inner.ball([p[0], 1.76, p[2]], [0.2, 0.26, 0.22], shelf);
				}
				for (const y of [0.7, 1.4, 2.1]) {
					inner.box(at(q * 4.12, y, 6.4), [0.5, 0.05, 9], shelf);
					for (let k = 0; k < 12; k++)
						inner.box(
							at(q * 4.12, y + 0.13, 2.3 + k * 0.75),
							[0.42, 0.2, 0.5],
							cloth(k * 41 + y * 90, 0.4, 0.35 + next() * 0.5),
						);
				}
			}
	});
	// Name over the entrance, readable from the road.
	lit.add([X - 0.3, 7.6, Z], [-1, 0], 6, 1.5, sign(10));
	lit.add([X - 3.42, 4.2, Z], [-1, 0], 3, 0.24, sign(11));
	const art = new B.DynamicTexture("mall art", { width: W, height: H }, scene);
	paint(art.getContext() as CanvasRenderingContext2D);
	art.update();
	art.anisotropicFilteringLevel = 8;
	const bright = new B.PBRMaterial("mall signs", scene);
	bright.albedoTexture = bright.emissiveTexture = art;
	bright.emissiveColor = new B.Color3(0.75, 0.75, 0.75);
	bright.metallic = 0;
	bright.roughness = 0.4;
	bright.backFaceCulling = false;
	shell.done();
	const rooms = inner.done();
	const signs = lit.mesh(scene, "mall signs", bright);
	signs.freezeWorldMatrix();
	const doors = [-1, 1].map((s) => {
		const leaf = B.MeshBuilder.CreateBox(
			"no-shadow door",
			{ width: 0.06, height: 3.9, depth: 3.1 },
			scene,
		);
		leaf.position.set(X, 2, Z + s * 1.6);
		leaf.material = glass;
		leaf.isPickable = false;
		return leaf;
	});
	let open = 0;
	return {
		/** Repaints the shop names after the owner changes something. */
		refresh() {
			paint(art.getContext() as CanvasRenderingContext2D);
			art.update();
		},
		/** Slides the doors and hides the shops when they cannot be seen. */
		update(dt: number, x: number, z: number) {
			const near = Math.hypot(x - X, z - Z);
			const wanted = Math.abs(x - X) < 5 && Math.abs(z - Z) < 5 ? 1 : 0;
			open += (wanted - open) * ease(dt, 4);
			doors.forEach((d, i) => {
				d.position.z = Z + (i ? 1 : -1) * (1.6 + open * 2.6);
			});
			const seen = near < 70 || inMall(x, z, 8);
			for (const m of rooms) m.setEnabled(seen);
		},
	};
}
