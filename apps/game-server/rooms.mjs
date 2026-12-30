import { validLook } from "../../packages/contracts/avatars.ts";
import {
	names,
	places,
	gifts,
	seat,
	spawn,
	publicRoom,
} from "../../packages/contracts/meet.ts";
const rooms = new Map();
let serial = 0;
function depart(room, key) {
	const guest = room?.users.get(key);
	if (!guest) return;
	room.users.delete(key);
	for (const other of room.users.values()) {
		other.moments.delete(guest);
		other.blocked.delete(guest.p.id);
	}
}
function prune(now) {
	for (const [code, room] of rooms) {
		for (const [key, user] of room.users)
			if (now - user.last > 20000) depart(room, key);
		if (!room.users.size) rooms.delete(code);
	}
}
const valid = (s) => typeof s === "string" && /^[a-f0-9-]{36}$/.test(s);
export function handle(
	{ code, token, look, dx = 0, dz = 0, action },
	now = Date.now(),
) {
	if (
		(!valid(code) && !(typeof code === "string" && publicRoom(code))) ||
		!valid(token) ||
		![dx, dz].every((n) => Number.isFinite(n) && Math.abs(n) <= 1)
	)
		return { error: "Invalid room or input" };
	prune(now);
	const plaza = publicRoom(code);
	const cap = plaza ? names.length : 4;
	let room = rooms.get(code);
	if (action?.type === "leave") {
		depart(room, token);
		return {};
	}
	if (!room) {
		if (rooms.size >= 50) return { error: "Room limit reached" };
		room = { users: new Map(), flowers: places.map(() => 0) };
		rooms.set(code, room);
	}
	let user = room.users.get(token);
	if (!user) {
		if (room.users.size >= cap)
			return {
				error: plaza
					? "Plaza full · choose another plaza"
					: "Room full · up to four guests",
			};
		const id = names.findIndex(
			(_, i) => ![...room.users.values()].some((u) => u.p.id === i),
		);
		user = {
			p: {
				id,
				...spawn(id),
				look: validLook(look) ? look : id,
				place: 0,
				sitting: false,
				sign: "",
				received: "",
			},
			blocked: new Set(),
			moments: new Map(),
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
		if (Math.abs(z) > 1.6 || [0, 5, -5].every((t) => Math.abs(x - t) > 2.1)) {
			p.x = x;
			p.z = z;
		}
	}
	if (action) {
		const { type, to, item } = action;
		if (
			type === "block" &&
			Number.isInteger(to) &&
			to !== p.id &&
			to >= 0 &&
			to < cap
		) {
			user.blocked.add(to);
			for (const other of user.moments.keys())
				if (other.p.id === to) {
					other.moments.delete(user);
					user.moments.delete(other);
				}
			p.received = "";
			note = "Hidden for this visit.";
		} else if (type === "date" || type === "dismiss") {
			for (const [other, m] of user.moments) {
				if (m.key !== to) continue;
				if (type === "dismiss") {
					other.moments.delete(user);
					user.moments.delete(other);
				} else if (other.p.place === p.place && p.place === m.place) {
					m.accepted.add(p.id);
				} else note = "Return to the gift location together first.";
			}
		} else if (type === "visit" && Number.isInteger(to) && places[to]) {
			for (const m of user.moments.values()) m.accepted.delete(p.id);
			Object.assign(p, {
				place: to,
				sitting: false,
				...spawn(p.id),
				sign: "",
			});
		} else if (type === "seat") {
			Object.assign(p, p.sitting ? spawn(p.id) : seat(p.id));
			p.sitting = !p.sitting;
		} else if (type === "plant") {
			room.flowers[p.place] |= 1 << p.id;
			note = "Your flower is growing here.";
		} else if (type === "wave") {
			p.sign = "Hello!";
			user.until = now + 3500;
		} else if (type === "gift" && Number.isInteger(item) && gifts[item]) {
			const friend = [...room.users.values()].find(
				(u) =>
					u.p.id === to &&
					u.p.place === p.place &&
					u !== user &&
					!u.blocked.has(p.id) &&
					!user.blocked.has(to),
			);
			if (!friend) note = "Meet your friend at the same café first.";
			else if (user.cool > now) note = "Give your friend a moment.";
			else {
				friend.p.received = `${gifts[item]} from ${names[p.id]}`;
				const moment = {
					key: ++serial,
					from: p.id,
					to: friend.p.id,
					place: p.place,
					gift: item,
					accepted: new Set(),
					finished: false,
				};
				user.moments.set(friend, moment);
				friend.moments.set(user, moment);
				user.cool = now + 2500;
				note = `Sent ${gifts[item]} to ${names[to]}`;
			}
		}
	}
	return {
		me: p.id,
		moments: [...user.moments].map(([other, m]) => {
			const together =
				m.accepted.size === 2 &&
				other.p.place === p.place &&
				p.place === m.place;
			if (together && p.sitting && other.p.sitting && !m.finished) {
				m.finished = true;
				m.stamp = new Date(now).toISOString().slice(0, 10);
			}
			return {
				key: m.key,
				from: m.from,
				to: m.to,
				gift: m.gift,
				place: m.place,
				ready: m.accepted.has(p.id),
				together,
				finished: m.finished,
				stamp: m.stamp,
			};
		}),
		people: [...room.users.values()]
			.filter((u) => !user.blocked.has(u.p.id) && !u.blocked.has(p.id))
			.map((u) => ({
				...u.p,
				received: u === user ? u.p.received : "",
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
