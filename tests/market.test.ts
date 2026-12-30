import test from "node:test";
import assert from "node:assert/strict";
import { quote, validListing } from "../packages/contracts/market.ts";
import { handle } from "../apps/game-server/rooms.mjs";
test("paise, shipping threshold, bad stock and unavailable units", () => {
	const p = { unit: 0, brand: 0, stock: 2, paise: 50000 };
	assert.deepEqual(quote(p, 1), {
		subtotal: 50000,
		delivery: 4900,
		total: 54900,
	});
	assert.equal(quote(p, 2)?.total, 100000);
	for (const n of [-1, 0, 1.5, 3, NaN]) assert.equal(quote(p, n), undefined);
	for (const bad of [
		{ unit: 4 },
		{ unit: -1 },
		{ stock: 1000 },
		{ paise: -1 },
		{ brand: 99 },
	])
		assert.ok(!validListing({ ...p, ...bad }));
});
test("two-party keepsake, opt-in, sitting, blocking and slot reuse", () => {
	const code = crypto.randomUUID(),
		tokens = Array.from({ length: 4 }, () => crypto.randomUUID());
	let now = 50000;
	function visit(i, type = "", to = 0) {
		now += 100;
		return handle(
			{ code, token: tokens[i], action: { type, to, item: 1 } },
			now,
		);
	}
	visit(0);
	visit(1);
	const card = visit(0, "gift", 1).moments[0];
	assert.equal(visit(1).moments[0].key, card.key);
	assert.equal(visit(2, "date", card.key).moments.length, 0);
	assert.equal(visit(0, "date", card.key).moments[0].together, false);
	assert.equal(visit(1, "date", card.key).moments[0].together, true);
	assert.equal(visit(0, "seat").moments[0].finished, false);
	assert.equal(visit(1, "seat").moments[0].finished, true);
	assert.equal(visit(0).moments[0].stamp, "1970-01-01");
	visit(1, "block", 0);
	assert.deepEqual(visit(0).moments, []);
	visit(1, "leave");
	assert.deepEqual(visit(3).moments, []);
});
