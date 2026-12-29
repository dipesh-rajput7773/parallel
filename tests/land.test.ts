import test from "node:test";
import assert from "node:assert/strict";
import {
	altitude,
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
	for (let s = 0; s < 415; s += 0.5)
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
