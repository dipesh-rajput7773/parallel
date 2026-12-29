import { Avatar } from "./Avatar";
import { chooseLook } from "./look";
import { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { products, money, total } from "../../packages/contracts/shop.ts";
import { safe } from "../../packages/contracts/world.ts";
import "./style.css";
import { Drive } from "./Drive";
import { Meet } from "./Meet";
import "./meet.css";
const key = "rose-v1";
const initial = { x: 0, z: -4, low: false };
const guest = { ...initial };
try {
	const g = JSON.parse(localStorage.getItem(key) || "null");
	if (g && safe(g.x, g.z))
		Object.assign(guest, { x: g.x, z: g.z, low: g.low === true });
} catch {}
function save() {
	try {
		localStorage.setItem(key, JSON.stringify(guest));
	} catch {}
}
function Game({ shop }: { shop: () => void }) {
	const ref = useRef<HTMLCanvasElement>(null);
	const [message, set] = useState("Loading plaza…");
	const [near, prompt] = useState(false);
	useEffect(() => {
		let active = true,
			stop: (() => void) | undefined;
		import("./world")
			.then(({ start }) => {
				if (active && ref.current) {
					stop = start(ref.current, guest, prompt, save);
					set("");
				}
			})
			.catch(() => {
				if (active) set("3D unavailable. Browse the catalog below.");
			});
		return () => {
			active = false;
			stop?.();
		};
	}, []);
	return (
		<>
			<canvas aria-label="Rose Bazaar" ref={ref} />
			<aside>
				{message ||
					"WASD or arrows to walk · Drag to look · Follow the teal awning"}{" "}
				{(near || message.startsWith("3D")) && (
					<button type="button" onClick={shop}>
						Enter shop
					</button>
				)}
			</aside>
		</>
	);
}
function App() {
	const [plaza, change] = useState(
		/^#plaza-([1-9]|1[0-9]|20)$/.test(location.hash)
			? Number(location.hash.slice(7))
			: 1,
	);
	const [page, go] = useState(
			/^#plaza-([1-9]|1[0-9]|20)$/.test(location.hash)
				? "plaza"
				: /^#[a-f0-9-]{36}$/.test(location.hash)
					? "meet"
					: "home",
		),
		[q, update] = useState([0, 0, 0]),
		[low, quality] = useState(guest.low);
	const [playing, play] = useState(false);
	const sum = total(q);
	function button(label: string, fn: () => void) {
		return (
			<button type="button" onClick={fn}>
				{label}
			</button>
		);
	}
	function back() {
		go(playing ? "game" : "home");
	}
	return (
		<>
			<header>
				<strong>✳ Parallel World</strong>
				<nav>
					{page !== "plaza" &&
						page !== "meet" &&
						page !== "shop" &&
						button("Catalog", () => go("shop"))}
					{page !== "plaza" &&
						page !== "meet" &&
						button(`Bag (${q.reduce((a, b) => a + b, 0)})`, () => go("bag"))}
					{page !== "home" &&
						button("Exit", () => {
							play(false);
							go("home");
						})}
				</nav>
			</header>
			{page === "home" && (
				<main className="hero">
					<section>
						<small>JAIPUR　DELHI　DUBAI　NEW YORK</small>
						<h1>
							City
							<br />
							Drive
						</h1>
						<p>
							Race through four districts, run a studio delivery or park up and
							explore on foot. Find your home at H on the map.
						</p>
						<p>
							Meet up to three friends at Sky Café. Share chai, plant flowers
							and travel together.
						</p>
						{button("Choose avatar", () => go("avatar"))}{" "}
						{button("Join World Plaza", () => go("plaza"))}{" "}
						{button("Meet at Sky Café", () => go("meet"))}{" "}
						{button("Drive the city  →", () => go("city"))}{" "}
						{button("Play as guest · Bazaar", () => {
							play(true);
							go("game");
						})}
						<p>
							<label>
								<input
									type="checkbox"
									checked={low}
									onChange={() => {
										guest.low = !low;
										quality(!low);
										save();
									}}
								/>{" "}
								Low graphics
							</label>{" "}
							{button("Reset progress", () => {
								Object.assign(guest, initial);
								chooseLook();
								quality(false);
								try {
									localStorage.removeItem(key);
								} catch {}
							})}
						</p>
					</section>
					<div className="art" />
				</main>
			)}
			{page === "avatar" && <Avatar back={() => go("home")} />}
			{page === "game" && <Game shop={() => go("shop")} />}
			{page === "plaza" && (
				<Meet key={plaza} low={low} plaza={plaza} change={change} />
			)}
			{page === "meet" && <Meet low={low} />}
			{page === "city" && <Drive low={low} meet={() => go("plaza")} />}
			{["shop", "bag", "done"].includes(page) && (
				<main>
					<small>ROSE BAZAAR　 /　 SIMULATED LISTINGS</small>
					<h2>
						{page === "shop"
							? "Pottery studio"
							: page === "bag"
								? "Demo bag"
								: "Demo complete"}
					</h2>
					<p>No charge, order or delivery.</p>
					{page !== "done" && (
						<div className="grid">
							{products.map((p, i) => {
								function change(n: number) {
									update(q.map((v, j) => (j === i ? Math.max(0, v + n) : v)));
								}
								return page === "bag" && !q[i] ? null : (
									<article key={p.name}>
										<div
											className="pot"
											style={{
												color: p.color,
												borderRadius: ["15% 15% 48% 48%", "45%", "10%"][i],
											}}
										/>
										<small>{p.kind} · Demo</small>
										<h3>{p.name}</h3>
										{p.variant}
										<p>{money(p.price)}</p>
										{q[i] ? (
											<>
												{button("−", () => change(-1))} {q[i]}{" "}
												{button("+", () => change(1))}　{money(p.price * q[i])}
											</>
										) : (
											button("Add to bag", () => change(1))
										)}
									</article>
								);
							})}
						</div>
					)}
					{page === "bag" && (
						<>
							<h3>Total {money(sum)}</h3>
							{sum > 0 &&
								button("Demo checkout", () => {
									update([0, 0, 0]);
									go("done");
								})}{" "}
							{button("Browse catalog", () => go("shop"))}
						</>
					)}{" "}
					{button(playing ? "Return to world" : "Back home", back)}
				</main>
			)}
		</>
	);
}
const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
