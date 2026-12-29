import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
	root: "apps/web",
	preview: { host: "127.0.0.1" },
});
const origin = new URL(server.resolvedUrls.local[0]).origin;
const users = Array.from({ length: 13 }, () => crypto.randomUUID());
async function send(token, action) {
	const response = await fetch(`${origin}/api/room`, {
		method: "POST",
		headers: { Origin: origin, "Content-Type": "application/json" },
		body: JSON.stringify({ token, code: "plaza-1", action }),
	});
	assert.equal(response.status, 200);
	return response.json();
}
try {
	const joined = await Promise.all(
		users.slice(0, 12).map((token) => send(token, { type: "seat" })),
	);
	assert.equal(new Set(joined.map((v) => v.me)).size, 12);
	assert.match((await send(users[12])).error, /full/);
	await new Promise((resolve) => setTimeout(resolve, 150));
	const views = await Promise.all(
		users.slice(0, 12).map((token) => send(token, { type: "wave" })),
	);
	for (const v of views) {
		assert.equal(v.people.length, 12);
		assert.ok(v.people.every((p) => p.sitting));
	}
	await send(users[0], { type: "leave" });
	assert.equal((await send(users[12])).people.length, 12);
	console.log(
		"12 simultaneous local API sessions, overflow and seat reuse passed",
	);
} finally {
	await server.close();
}
