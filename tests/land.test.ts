import test from "node:test";
import assert from "node:assert/strict";
import {
	RING,
	WATER,
	altitude,
	bay,
	forest,
	lake,
	offTrack,
	strip,
	boulders,
	country,
	fort,
	houses,
	offRoad,
	slope,
	wildTrees,
} from "../packages/contracts/land.ts";
import { passable, squares, walkable } from "../packages/contracts/city.ts";
test("every highway can be driven from the city centre to the hills", () => {
	for (let s = 0; s < 780; s += 0.5)
		for (const [x, z] of [
			[s, 2.8],
			[-s, 2.8],
			[2.8, s],
			[2.8, -s],
		]) {
			assert.ok(passable(x, z, 1.2), `blocked at ${x},${z}`);
			assert.ok(slope(x, z) < 0.25, `too steep at ${x},${z}`);
		}
});
test("city ground is level and terrain has no steps", () => {
	for (let x = -130; x <= 130; x += 13)
		for (let z = -130; z <= 130; z += 13) assert.equal(altitude(x, z), 0);
	for (let k = 0; k < 4000; k++) {
		const x = Math.sin(k) * 410,
			z = Math.cos(k * 1.7) * 410;
		assert.ok(Math.abs(altitude(x + 0.1, z) - altitude(x, z)) < 0.3);
	}
});
test("scenery keeps off the roads and the fort can be entered", () => {
	for (const [x, z] of [...wildTrees, ...boulders, ...houses])
		assert.ok(offRoad(x, z) > 10);
	assert.ok(wildTrees.length > 200);
	for (let b = -40; b < 0; b += 0.5)
		assert.ok(country(fort[0], fort[1] + b), `gate ${b}`);
	assert.ok(!country(fort[0] + 15, fort[1] - 24));
	for (const [x, z] of squares) assert.ok(walkable(x, z + Math.sign(z) * 11));
});
test("the ring, the airstrip and the forest track can all be driven", () => {
	const open = (x: number, z: number, pad = 1.2) =>
		assert.ok(passable(x, z, pad), `blocked at ${x},${z}`);
	for (let t = -RING; t <= RING; t += 1)
		for (const s of [-1, 1]) {
			open(t, s * RING + 2);
			open(s * RING + 2, t);
		}
	for (let z = strip.from; z < strip.to; z += 1) open(strip.x + 3, z);
	for (let z = -8; z > -RING; z -= 1) {
		open(forest[0] + 16 * Math.sin(z / 28), z);
		assert.ok(offTrack(forest[0] + 16 * Math.sin(z / 28), z) < 0.01);
	}
	open(bay[0], bay[1]);
});
test("the lake holds water that nobody can drive into", () => {
	assert.ok(altitude(lake[0], lake[1]) < WATER - 4);
	assert.ok(!country(lake[0], lake[1]));
	for (let a = 0; a < 6.3; a += 0.1) {
		const x = lake[0] + (lake[2] + 12) * Math.cos(a),
			z = lake[1] + (lake[2] + 12) * Math.sin(a);
		assert.ok(altitude(x, z) > WATER, `shore ${x},${z}`);
	}
});
test("the forest is denser than open country", () => {
	const inside = wildTrees.filter(
		([x, z]) => Math.hypot(x - forest[0], z - forest[1]) < forest[2],
	).length;
	assert.ok(inside > 180);
});
