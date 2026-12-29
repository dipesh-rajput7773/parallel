import { names, places, gifts, seat } from "../../packages/contracts/meet.ts";
const rooms = new Map();
function prune(now) {
	for (const [code, room] of rooms) {
		for (const [key, user] of room.users)
			if (now - user.last > 20000) room.users.delete(key);
		if (!room.users.size) rooms.delete(code);
	}
}
const valid = (s) => typeof s === "string" && /^[a-f0-9-]{36}$/.test(s);
export function handle(
	{ code, token, dx = 0, dz = 0, action },
	now = Date.now(),
) {
	if (
		!valid(code) ||
		!valid(token) ||
		![dx, dz].every((n) => Number.isFinite(n) && Math.abs(n) <= 1)
	)
		return { error: "Invalid room or input" };
	prune(now);
	let room = rooms.get(code);
	if (action?.type === "leave") {
		room?.users.delete(token);
		return {};
	}
	if (!room) {
		if (rooms.size >= 50) return { error: "Room limit reached" };
		room = { users: new Map(), flowers: places.map(() => 0) };
		rooms.set(code, room);
	}
	let user = room.users.get(token);
	if (!user) {
		if (room.users.size >= 4) return { error: "Room full · up to four guests" };
		const id = names.findIndex(
			(_, i) => ![...room.users.values()].some((u) => u.p.id === i),
		);
		user = {
			p: {
				id,
				x: id * 2 - 3,
				z: -3,
				place: 0,
				sitting: false,
				sign: "",
				received: "",
			},
			last: now,
			until: 0,
			cool: 0,
		};
		room.users.set(token, user);
	} else if (now - user.last < 55) return { retry: true };
	const p = user.p;
	const stride =
		(Math.min(220, now - user.last) * 0.005) / Math.max(1, Math.hypot(dx, dz));
	user.last = now;
	let note = "";
	if (!p.sitting) {
		const x = Math.max(-7, Math.min(7, p.x + dx * stride)),
			z = Math.max(-5, Math.min(6, p.z + dz * stride));
		if (Math.abs(x) > 2.1 || Math.abs(z) > 1.6) {
			p.x = x;
			p.z = z;
		}
	}
	if (action) {
		const { type, to, item } = action;
		if (type === "visit" && Number.isInteger(to) && places[to]) {
			Object.assign(p, {
				place: to,
				sitting: false,
				x: p.id * 2 - 3,
				z: -3,
				sign: "",
			});
		} else if (type === "seat") {
			Object.assign(p, p.sitting ? { x: p.id * 2 - 3, z: -3 } : seat(p.id));
			p.sitting = !p.sitting;
		} else if (type === "plant") {
			room.flowers[p.place] |= 1 << p.id;
			note = "Your flower is growing here.";
		} else if (type === "wave") {
			p.sign = "Hello!";
			user.until = now + 3500;
		} else if (type === "gift" && Number.isInteger(item) && gifts[item]) {
			const friend = [...room.users.values()].find(
				(u) => u.p.id === to && u.p.place === p.place && u !== user,
			);
			if (!friend) note = "Meet your friend at the same café first.";
			else if (user.cool > now) note = "Give your friend a moment.";
			else {
				friend.p.received = `${gifts[item]} from ${names[p.id]}`;
				user.cool = now + 2500;
				note = `Sent ${gifts[item]} to ${names[to]}`;
			}
		}
	}
	return {
		me: p.id,
		people: [...room.users.values()].map((u) => ({
			...u.p,
			sign: u.until > now ? u.p.sign : "",
		})),
		flowers: room.flowers,
		note,
	};
}
export function install(server) {
	server.middlewares.use("/api/room", async (req, res) => {
		res.setHeader("Content-Type", "application/json");
		res.setHeader("Cache-Control", "no-store");
		try {
			if (
				req.method !== "POST" ||
				req.headers["content-type"] !== "application/json" ||
				!req.headers.origin ||
				new URL(req.headers.origin).host !== req.headers.host
			) {
				res.statusCode = 403;
				res.end("{}");
				return;
			}
			let body = "";
			for await (const chunk of req) {
				body += chunk;
				if (body.length > 1024) throw Error();
			}
			res.end(JSON.stringify(handle(JSON.parse(body))));
		} catch {
			res.statusCode = 400;
			res.end("{}");
		}
	});
}
