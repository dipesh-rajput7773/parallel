import test from "node:test";
import assert from "node:assert/strict";
import { handle } from "../apps/game-server/rooms.mjs";
test("private rooms, movement, seat, gifts, capacity, leaving and timeout", () => {
	const code = crypto.randomUUID(),
		tokens = Array.from({ length: 5 }, () => crypto.randomUUID());
	const send = (id, now, action, extra = {}) =>
		handle({ code, token: tokens[id], action, ...extra }, now);
	for (let i = 0; i < 4; i++) assert.equal(send(i, 100).me, i);
	assert.ok(send(4, 100).error);
	assert.ok(send(1, 120).retry);
	assert.ok(send(0, 200, null, { dx: 999 }).error);
	assert.equal(send(0, 300, null, { dx: 1 }).people[0].x, -2);
	send(0, 400, { type: "seat" });
	send(0, 500, { type: "gift", to: 1, item: 0 });
	const v = send(1, 600);
	assert.equal(v.people[1].received, "Chai from Amber");
	assert.ok(v.people[0].sitting);
	send(1, 700, { type: "visit", to: 2 });
	assert.match(send(0, 800, { type: "gift", to: 1, item: 1 }).note, /same/);
	send(2, 900, { type: "leave" });
	assert.equal(send(4, 1000).me, 2);
	assert.equal(
		handle({ code: crypto.randomUUID(), token: tokens[0] }, 1000).people.length,
		1,
	);
	assert.equal(send(0, 23000).people.length, 1);
});
test("12 public seats, overflow, switching plazas, hiding and gift isolation", () => {
	const tokens = Array.from({ length: 13 }, () => crypto.randomUUID());
	const send = (id, now, action, code = "plaza-1") =>
		handle({ code, token: tokens[id], action }, now);
	const occupied = new Set();
	for (let i = 0; i < 12; i++) {
		const v = send(i, 30000, { type: "seat" });
		const { x, z } = v.people[i];
		occupied.add([x, z].join());
	}
	assert.equal(occupied.size, 12);
	assert.ok(send(12, 30100).error);
	assert.equal(send(12, 30100, null, "plaza-2").people.length, 1);
	assert.equal(send(0, 30200, { type: "block", to: 10 }).people.length, 11);
	assert.equal(
		send(10, 30400, { type: "gift", to: 0, item: 0 }).people.length,
		11,
	);
	assert.equal(send(0, 30800).people[0].received, "");
	assert.ok(send(0, 31000, null, "plaza-21").error);
});
