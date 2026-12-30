import { type RefObject, useEffect, useRef, useState } from "react";
import {
	type Action,
	gifts,
	names,
	places,
	type View,
} from "../../packages/contracts/meet.ts";
import type { World } from "./Drive";
import { look } from "./look";
import { Keepsake } from "./Moment";

const uuid = () =>
	Array.from(crypto.getRandomValues(new Uint8Array(18)), (n) =>
		n.toString(16).padStart(2, "0"),
	).join("");
export function Meet({
	world,
	canvas,
	plaza = 0,
	change,
	leave: close,
}: {
	world: RefObject<World | null>;
	canvas: RefObject<HTMLCanvasElement | null>;
	leave: () => void;
	plaza?: number;
	change?: (id: number) => void;
}) {
	const queue = useRef<Action[]>([]);
	const [tea, shared] = useState(false),
		[photos, snap] = useState<number[]>([]);
	const held = useRef(new Set<string>());
	const [view, set] = useState<View>(),
		[status, msg] = useState("Connecting…"),
		[invite, link] = useState(false),
		[item, choose] = useState(0);
	const [code] = useState(() =>
		plaza
			? `plaza-${plaza}`
			: /^#[a-f0-9-]{36}$/.test(location.hash)
				? location.hash.slice(1)
				: uuid(),
	);
	const url = `${location.origin + location.pathname}#${code}`;
	// biome-ignore lint/correctness/useExhaustiveDependencies: world is a stable ref read at call time
	useEffect(() => {
		let live = true,
			timer = 0,
			latest: View | undefined;
		const token = uuid(),
			keys = held.current;
		history.replaceState(null, "", `#${code}`);
		// Arrive at the square this guest was already standing in.
		const start = world.current?.square() ?? 0;
		if (start) queue.current.push({ type: "visit", to: start });
		const send = (action?: Action, dx = 0, dz = 0) =>
			fetch("/api/room", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ code, token, look: look(), action, dx, dz }),
				keepalive: action?.type === "leave",
				signal: AbortSignal.timeout(5000),
			});
		const axis = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
		async function poll() {
			const action = queue.current[0];
			try {
				const res = await send(
					action,
					axis("d", "arrowright") - axis("a", "arrowleft"),
					axis("w", "arrowup") - axis("s", "arrowdown"),
				);
				const data = await res.json();
				if (!live) return;
				if (data.error) {
					msg(data.error);
					return;
				}
				if (!data.retry) {
					if (!data.people) throw Error();
					if (action) queue.current.shift();
					if (!latest || data.note || action) msg(data.note || "");
					latest = data;
					const self = data.people.find(
						(p: View["people"][number]) => p.id === data.me,
					);
					if (
						self?.sitting &&
						data.people.some(
							(p: View["people"][number]) =>
								p.id !== self.id && p.place === self.place && p.sitting,
						)
					)
						shared(true);
					world.current?.visit(data);
					set(data);
				}
			} catch {
				if (live) {
					queue.current.length = 0;
					keys.clear();
					msg("Connection lost · reconnecting");
					latest = undefined;
				}
			}
			if (live) timer = window.setTimeout(poll, latest ? 120 : 2000);
		}
		const down = (e: KeyboardEvent) => {
			if (
				!(
					e.target instanceof HTMLSelectElement ||
					e.target instanceof HTMLInputElement
				)
			)
				keys.add(e.key.toLowerCase());
		};
		const up = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
		const blur = () => keys.clear();
		const leave = () => {
			send({ type: "leave" }).catch(() => {});
		};
		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", blur);
		window.addEventListener("pagehide", leave);
		poll();
		return () => {
			live = false;
			clearTimeout(timer);
			leave();
			world.current?.visit();
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", blur);
			window.removeEventListener("pagehide", leave);
			history.replaceState(null, "", location.pathname);
		};
	}, [code, plaza]);
	const me = view?.people.find((p) => p.id === view.me);
	function act(type: Action["type"], to?: number) {
		if (queue.current.length < 3) queue.current.push({ type, to, item });
	}
	function photo() {
		if (!canvas.current) return;
		canvas.current.dispatchEvent(new Event("snap"));
		const a = document.createElement("a");
		a.href = canvas.current.toDataURL("image/png");
		a.download = "Parallel-World-Postcard.png";
		a.click();
		if (me && !photos.includes(me.place)) snap([...photos, me.place]);
	}
	return (
		<div className="meet">
			<div className="window">
				{me && (
					<div className="caption">
						{places[me.place]}
						<br />
						<span>WASD to walk · Drag to look · Stylized view</span>
					</div>
				)}
				<div className="pad">
					{["w", "a", "s", "d"].map((k, i) => (
						<button
							key={k}
							type="button"
							onPointerDown={(e) => {
								e.currentTarget.setPointerCapture(e.pointerId);
								held.current.add(k);
							}}
							onLostPointerCapture={() => held.current.delete(k)}
						>
							{["↑", "←", "↓", "→"][i]}
						</button>
					))}
				</div>
			</div>
			<section>
				<small>
					{plaza ? "PUBLIC PLAZA" : "PRIVATE ROOM"}　 /　{" "}
					{view?.people.length ?? 0} OF {plaza ? names.length : 4}
				</small>
				<h2>{plaza ? "World Plaza" : "Sky Café"}</h2>
				<button type="button" onClick={close}>
					Back to the city
				</button>
				{plaza > 0 && (
					<>
						<label>
							Public plaza
							<select
								value={plaza}
								onChange={(e) => change?.(Number(e.target.value))}
							>
								{Array.from({ length: 20 }, (_, i) => (
									<option key={String(i + 1)} value={i + 1}>
										Plaza {i + 1}
									</option>
								))}
							</select>
						</label>
						<p>
							Anyone on this server can join. Hide a guest to stop interactions
							for this visit.
						</p>
					</>
				)}
				<p role="status">{status}</p>
				{me && view && (
					<>
						<button type="button" onClick={() => link(!invite)}>
							Invite friends
						</button>
						{invite && (
							<p>
								Anyone with this link can enter. Localhost works on this device
								only.
								<input
									aria-label="Invite link"
									value={url}
									readOnly
									onFocus={(e) => e.target.select()}
								/>
								<button
									type="button"
									onClick={() =>
										navigator.clipboard
											?.writeText(url)
											.then(() => msg("Link copied"))
											.catch(() => msg("Select the link and copy it"))
									}
								>
									Copy link
								</button>
							</p>
						)}
						<label>
							Travel to
							<select
								value={me.place}
								onChange={(e) => act("visit", Number(e.target.value))}
							>
								{places.map((p, i) => (
									<option key={p} value={i}>
										{p}
									</option>
								))}
							</select>
						</label>
						<details open>
							<summary>Optional missions · no time limit</summary>
							<ul>
								<li>
									{tea ? "✓ Chai together" : "Sit with a friend for chai"}
								</li>
								<li>
									{view.flowers.every((n) => n)
										? "✓ Four gardens"
										: "Grow a flower at each stop together or solo"}
								</li>
								<li>
									{photos.length >= 2
										? "✓ Postcard pair"
										: "Save postcards from two cities"}
								</li>
							</ul>
						</details>
						<div className="actions">
							<button type="button" onClick={() => act("seat")}>
								{me.sitting ? "Stand up" : "Sit for chai"}
							</button>
							<button type="button" onClick={() => act("wave")}>
								Wave
							</button>
							<button
								type="button"
								disabled={!!(view.flowers[me.place] & (1 << me.id))}
								onClick={() => act("plant")}
							>
								{view.flowers[me.place] & (1 << me.id)
									? "Planted ✓"
									: "Plant a flower"}
							</button>
							<button type="button" onClick={photo}>
								Save postcard
							</button>
						</div>
						<h3>At the café</h3>
						{me.received && <p>Latest gift · {me.received}</p>}
						{view.moments.map((m) => (
							<Keepsake key={m.key} m={m} act={act} />
						))}
						<p>
							Each gift includes a shared card and an optional virtual café
							date. Save your card before leaving or exchanging another gift
							with the same person.
						</p>
						<label>
							Free virtual gift
							<select
								value={item}
								onChange={(e) => choose(Number(e.target.value))}
							>
								{gifts.map((g, i) => (
									<option key={g} value={i}>
										{g}
									</option>
								))}
							</select>
						</label>
						{view.people.map((p) => (
							<div key={p.id} className="friend">
								{names[p.id]} {p.sign} {p.sitting ? "☕" : ""}
								{p.id !== me.id && (
									<button type="button" onClick={() => act("block", p.id)}>
										Hide {names[p.id]}
									</button>
								)}
								{p.id === me.id ? (
									"(you)"
								) : p.place === me.place ? (
									<button type="button" onClick={() => act("gift", p.id)}>
										Give {gifts[item]}
									</button>
								) : (
									<button type="button" onClick={() => act("visit", p.place)}>
										Join in {places[p.place].split(" · ")[1]}
									</button>
								)}
							</div>
						))}
					</>
				)}
			</section>
		</div>
	);
}
