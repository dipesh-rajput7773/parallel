import assert from "node:assert/strict";
import test from "node:test";
import { modest } from "../apps/web/detail.ts";
import {
	demand,
	takings,
	validLedger,
	visitor,
} from "../packages/contracts/trade.ts";

const shop = { unit: 0, brand: 1, paise: 79900, stock: 2 };
test("a sale takes stock, commission and cost", () => {
	assert.deepEqual(takings(shop), {
		gross: 799,
		fee: 64,
		cost: 559,
		profit: 176,
	});
	const sale = visitor([shop], {}, 0, 0);
	assert.equal(sale?.open[0].stock, 1);
	assert.deepEqual(sale?.books[0], {
		sold: 1,
		gross: 799,
		fee: 64,
		profit: 176,
		gold: false,
	});
	assert.equal(shop.stock, 2);
	assert.ok(takings({ ...shop, paise: 30000 }).profit < 0);
});
test("price and signs change demand; empty or overpriced shops never sell", () => {
	assert.ok(demand({ ...shop, paise: 60000 }) > demand(shop));
	assert.ok(demand(shop, true) > demand(shop));
	assert.equal(demand({ ...shop, paise: 160000 }, true), 0);
	assert.equal(visitor([{ ...shop, stock: 0 }], {}, 0.5, 0), undefined);
	assert.equal(visitor([], {}, 0.5, 0), undefined);
	assert.equal(visitor([shop], {}, 0, 0.99), undefined);
});
test("damaged records are reset, losses are kept", () => {
	assert.equal(validLedger({ sold: "9", gold: 1 }).sold, 0);
	assert.equal(validLedger(null).gold, false);
	assert.equal(validLedger({ profit: -40 }).profit, -40);
});
test("older built-in graphics start light, separate cards do not", () => {
	assert.ok(
		modest("ANGLE (Intel, Intel(R) HD Graphics 530 Direct3D11 vs_5_0, D3D11)"),
	);
	assert.ok(modest("ANGLE (Intel, Intel(R) UHD Graphics 620)"));
	assert.ok(!modest("ANGLE (NVIDIA GeForce RTX 3060)"));
	assert.ok(!modest("Apple M4"));
});
