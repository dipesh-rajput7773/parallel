import test from "node:test";
import assert from "node:assert/strict";
import {
	atShop,
	bazaar,
	clearRoad,
	collide,
	distance,
	home,
	lane,
	lap,
	loops,
	pavement,
	squareAt,
	squares,
	stops,
	walkable,
} from "../packages/contracts/city.ts";
test("traffic stays on the road, moves smoothly and never meets another loop", () => {
	const paths = loops.map((_, i) =>
		Array.from({ length: 262 }, (_, s) => lane(i, (s * lap) / 262)),
	);
	for (const path of paths)
		path.forEach((p, i) => {
			const next = path[(i + 1) % path.length];
			assert.ok(clearRoad(p.x, p.z, 2.35));
			assert.ok(!pavement(p.x, p.z));
			const step = distance(p.x, p.z, [next.x, next.z]);
			assert.ok(step > 0.4 && step < 0.52, `step ${step}`);
			const heading =
				Math.sin(p.yaw) * (next.x - p.x) + Math.cos(p.yaw) * (next.z - p.z);
			assert.ok(heading / step > 0.98, "cars face the way they travel");
		});
	for (let a = 0; a < 4; a++)
		for (let b = a + 1; b < 4; b++)
			for (const p of paths[a]) assert.ok(!paths[b].some((q) => collide(p, q)));
});
test("cars pass alongside but not through each other", () => {
	const parked = { x: -4.9, z: 12, yaw: 0 };
	assert.ok(!collide({ x: -2.8, z: 12, yaw: 0 }, parked));
	assert.ok(collide({ x: -4.5, z: 9, yaw: 0 }, parked));
});
test("doors stay reachable around street furniture", () => {
	for (const [x, z] of [...stops, home]) assert.ok(walkable(x, z));
	assert.ok(!walkable(7.35, 13));
});
test("the Bazaar and every café square join the streets on foot", () => {
	const [bx, bz] = bazaar;
	for (let z = 2; z < bz + 8; z += 0.1)
		assert.ok(walkable(bx, z), `bazaar ${z}`);
	assert.ok(atShop(bx, bz + 4));
	assert.ok(!walkable(bx + 8, bz + 5));
	squares.forEach(([x, z], i) => {
		const s = Math.sign(z);
		for (let a = -19; a < -2; a += 0.1)
			assert.ok(walkable(x, z + a * s), `square ${i} at ${a}`);
		assert.equal(squareAt(x, z), i);
		assert.ok(!walkable(x, z));
	});
});
