import assert from "node:assert/strict";
import { test } from "node:test";
import { crash, hurt, parked, roll } from "../packages/contracts/drive.ts";
import { altitude, country } from "../packages/contracts/land.ts";
import { bollards, mall, unitAt, units } from "../packages/contracts/mall.ts";
const car = { top: 55, push: 1.4, grip: 1, rough: 1 };
const keys = { throttle: 0, turn: 0, hand: false, boost: false };
function run(m = parked(), c = {}, seconds = 1, rating = car) {
	let turned = 0,
		slip = 0;
	for (let t = 0; t < seconds; t += 1 / 60) {
		const out = roll(m, { ...keys, ...c }, rating, 1 / 60);
		turned += out.turned;
		slip = Math.max(slip, out.slip);
	}
	return { m, turned, slip };
}
test("a car gathers speed, brakes to a stop and then reverses", () => {
	const { m } = run(parked(), { throttle: 1 }, 5);
	assert.ok(m.speed > 25 && m.speed < car.top, String(m.speed));
	run(m, { throttle: -1 }, 2.4);
	assert.ok(m.speed < 8, String(m.speed));
	run(m, { throttle: -1 }, 3);
	assert.ok(m.speed < -2 && m.speed >= -9);
});
test("steering turns toward the key without spinning the car", () => {
	for (const speed of [6, 15, 30, 45])
		for (const turn of [-1, 1]) {
			const { m, turned } = run(
				{ ...parked(), speed },
				{ turn, throttle: 0.6 },
				2,
			);
			assert.equal(Math.sign(turned), turn);
			assert.ok(Math.abs(turned) < 3.6, `${speed}: ${turned}`);
			assert.ok(Math.abs(m.slide) < 5, `${speed} slides ${m.slide}`);
		}
});
test("the handbrake breaks the back loose and grip returns afterwards", () => {
	const start = { ...parked(), speed: 22 };
	const plain = run({ ...start }, { turn: 1 }, 1);
	const drift = run({ ...start }, { turn: 1, hand: true }, 1);
	assert.ok(drift.slip > plain.slip + 0.15, `${drift.slip} ${plain.slip}`);
	run(drift.m, { throttle: 0.4 }, 2.5);
	assert.ok(Math.abs(drift.m.slide) < 0.8 && Math.abs(drift.m.spin) < 0.2);
});
test("handling does not depend on frame rate", () => {
	const a = { ...parked(), speed: 20 },
		b = { ...parked(), speed: 20 };
	let p = 0,
		q = 0;
	for (let i = 0; i < 60; i++)
		p += roll(a, { ...keys, turn: 1, throttle: 1 }, car, 1 / 60).turned;
	for (let i = 0; i < 20; i++)
		q += roll(b, { ...keys, turn: 1, throttle: 1 }, car, 1 / 20).turned;
	assert.ok(Math.abs(p - q) < 0.15, `${p} ${q}`);
});
test("small knocks do nothing and hard ones hurt more", () => {
	assert.equal(crash(1, 3), 1);
	assert.equal(hurt(1, 2), 1);
	assert.ok(crash(1, 30) < crash(1, 12) && crash(1, 12) > 0.7);
	assert.equal(hurt(0.05, 40), 0);
});
test("the mall is on level ground, open to people and closed to cars", () => {
	for (const u of [-10, 2, 20, 44])
		for (const v of [-16, 0, 16])
			assert.ok(Math.abs(altitude(mall.x + u, mall.z + v)) < 0.01);
	for (let x = mall.x - 12; x < mall.x + 8; x += 0.25)
		assert.ok(country(x, mall.z, 0.4), `walk ${x}`);
	assert.ok(!country(bollards[0][0], mall.z, 1.2));
	for (const u of units) {
		assert.ok(country(u.x, u.z, 0.4), u.name);
		assert.ok(country(u.x, u.till - u.side, 0.4), u.name);
		assert.equal(units[unitAt(u.x, u.till)].name, u.name);
	}
});
