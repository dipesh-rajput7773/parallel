import test from "node:test";
import assert from "node:assert/strict";
import { total } from "../packages/contracts/shop.ts";
import { near, safe } from "../packages/contracts/world.ts";
test("paise totals", () => {
	assert.equal(total([]), 0);
	assert.equal(total([1, 2, 0]), 184800);
});
test("accessible shop and solid walls", () => {
	for (let z = -4; z < 10; z += 0.1) assert.ok(safe(0, z));
	assert.ok(near(0, 4));
	assert.ok(!near(8, 4));
	for (const x of [-8, -2, 2, 8]) assert.ok(!safe(x, 5));
	assert.ok(!safe(4, 7));
	assert.ok(!safe(NaN, 0));
});
