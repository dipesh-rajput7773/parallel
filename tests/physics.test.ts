import test from "node:test";
import assert from "node:assert/strict";
import {
	balance,
	grounded,
	jump,
	knock,
	rotate,
	solid,
	strike,
	tumble,
	upright,
} from "../packages/contracts/physics.ts";
test("a struck crate flies, lands flat and goes to sleep", () => {
	for (const push of [
		[6, 3, 1],
		[0, 1, 14],
		[-20, 5, 9],
	]) {
		const b = solid([0, 0.4, 0], [0.4, 0.4, 0.4]);
		strike(b, push);
		let top = 0;
		for (let t = 0; t < 12 && !b.asleep; t += 0.03) {
			tumble(b, 0.03, () => 0);
			top = Math.max(top, b.at[1]);
			assert.ok(b.at.every(Number.isFinite) && b.at[1] > 0.3 && b.at[1] < 12);
		}
		assert.ok(b.asleep, "settles");
		assert.ok(top > 0.45);
		assert.ok(Math.hypot(b.at[0], b.at[2]) > 0.5);
		const level = Math.max(
			...[
				[1, 0, 0],
				[0, 1, 0],
				[0, 0, 1],
			].map((axis) => Math.abs(rotate(b.turn, axis)[1])),
		);
		assert.ok(level > 0.97, `rests on a face ${level}`);
	}
});
test("a jump lasts as long as gravity says and needs the ground", () => {
	const s = upright();
	jump(s);
	let time = 0,
		top = 0;
	do {
		balance(s, 0.01);
		if (s.lift > 0) jump(s);
		time += 0.01;
		top = Math.max(top, s.lift);
	} while (!grounded(s) && time < 3);
	assert.ok(Math.abs(time - (2 * 4.3) / 9.81) < 0.05, `${time}`);
	assert.ok(top > 0.85 && top < 1);
});
test("someone knocked over slides to a stop and gets up", () => {
	const s = upright();
	knock(s, 9, 0);
	let x = 0,
		lying = 0;
	for (let t = 0; t < 8; t += 0.02) {
		x += balance(s, 0.02)[0];
		if (s.lean === 1) lying += 0.02;
	}
	assert.ok(x > 5 && x < 25, `${x}`);
	assert.ok(lying > 1);
	assert.deepEqual([s.lean, s.lift, s.down], [0, 0, 0]);
});
