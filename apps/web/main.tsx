import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { money, products, total } from "../../packages/contracts/shop.ts";
import { Avatar } from "./Avatar";
import { chooseLook } from "./look";
import { Market } from "./Market";
import { savePhoto } from "./photo";
import "./style.css";
import { fleet } from "../../packages/contracts/tuning.ts";
import type { Spot } from "./city";
import { Drive, type Room } from "./Drive";
import { budgets, forgetDetail, plain, remember } from "./detail";
import { forget } from "./memory";
import { audible, setAudible } from "./sound";
import "./meet.css";

const key = "world-v2";
const guest: { low: boolean; spot?: Spot } = { low: false };
try {
	const g = JSON.parse(localStorage.getItem(key) || "null");
	guest.low = g?.low === true;
	const s = g?.spot;
	if (s && [s.x, s.z, s.yaw].every(Number.isFinite))
		guest.spot = {
			x: s.x,
			z: s.z,
			yaw: s.yaw,
			driving: s.driving === true,
			car: s.car in fleet ? Number(s.car) : 0,
		};
} catch {}
function save() {
	try {
		localStorage.setItem(key, JSON.stringify(guest));
	} catch {}
}
function invited(): Room {
	const plaza = /^#plaza-([1-9]|1[0-9]|20)$/.exec(location.hash);
	if (plaza) return Number(plaza[1]);
	return /^#[a-f0-9-]{36}$/.test(location.hash) ? "private" : "";
}
function App() {
	const [unit, chooseUnit] = useState(0);
	function shop(index: number) {
		if (index < 0) go("shop");
		else {
			chooseUnit(index);
			go("market");
		}
	}
	const [room, join] = useState<Room>(invited);
	const [page, go] = useState(room ? "world" : "home"),
		[q, update] = useState([0, 0, 0]),
		[low, quality] = useState(guest.low),
		[full, enrich] = useState(() => !plain(guest.low));
	const [playing, play] = useState(!!room),
		[loud, hush] = useState(audible);
	useEffect(() => {
		// Fetch the world while the visitor reads the front page.
		const early = setTimeout(() => import("./city").catch(() => {}), 400);
		return () => clearTimeout(early);
	}, []);
	const sum = total(q);
	function button(label: string, fn: () => void) {
		return (
			<button type="button" onClick={fn}>
				{label}
			</button>
		);
	}
	function enter(next: Room) {
		play(true);
		join(next);
		go("world");
	}
	function back() {
		go(playing ? "world" : "home");
	}
	return (
		<>
			<header
				className={page === "home" || (page === "world" && !room) ? "over" : ""}
			>
				<strong>✳ Parallel World</strong>
				<nav>
					{button(loud ? "Sound on" : "Sound off", () => {
						setAudible(!loud);
						hush(!loud);
					})}
					{!room && page !== "shop" && button("Catalog", () => go("shop"))}
					{!room && page !== "market" && button("City shops", () => shop(0))}
					{!room &&
						button(`Bag (${q.reduce((a, b) => a + b, 0)})`, () => go("bag"))}
					{page !== "home" &&
						button("Exit", () => {
							play(false);
							join("");
							go("home");
						})}
				</nav>
			</header>
			{page === "home" && (
				<main className="hero">
					<section>
						<small>JAIPUR　DELHI　DUBAI　NEW YORK</small>
						<h1>
							Parallel
							<br />
							World
						</h1>
						<p>
							One open city after sunset. Drive, walk, talk to people who
							remember you, and head for the hills.
						</p>
						{button("Enter the world  →", () => enter(""))}{" "}
						{button("Meet friends", () => enter("private"))}{" "}
						{button("Make my avatar", () => go("avatar"))}
						<p>
							<label>
								<input
									type="checkbox"
									checked={low}
									onChange={() => {
										guest.low = !low;
										forgetDetail();
										enrich(!plain(!low));
										quality(!low);
										save();
									}}
								/>{" "}
								Low graphics
							</label>{" "}
							<label>
								<input
									type="checkbox"
									checked={full}
									disabled={low}
									onChange={() => {
										remember(full ? budgets.length - 1 : 0);
										enrich(!full);
									}}
								/>{" "}
								Shadows and glow (heavier)
							</label>{" "}
							{button("Reset progress", () => {
								guest.low = false;
								guest.spot = undefined;
								chooseLook();
								savePhoto();
								forget();
								forgetDetail();
								enrich(!plain(false));
								quality(false);
								try {
									localStorage.removeItem(key);
								} catch {}
							})}
						</p>
					</section>
				</main>
			)}
			{page === "avatar" && <Avatar back={() => go("home")} />}
			{page === "market" && <Market initial={unit} back={back} />}
			{playing && (
				<div hidden={page !== "world"}>
					<Drive
						low={low}
						room={room}
						join={join}
						shop={shop}
						saved={guest.spot}
						save={(spot) => {
							guest.spot = spot;
							save();
						}}
					/>
				</div>
			)}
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
