import {
	useCallback,
	useEffect,
	useRef,
	useState,
	type RefObject,
} from "react";
import type { Hud } from "./city";
import "./phone.css";
function pairs() {
	const cards = ["☀", "♣", "✿", "☾", "☀", "♣", "✿", "☾"];
	for (let i = 7; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[cards[i], cards[j]] = [cards[j], cards[i]];
	}
	return cards;
}
function Memory() {
	const [cards, shuffle] = useState(pairs),
		[first, pick] = useState(-1),
		[second, reveal] = useState(-1),
		[found, keep] = useState<number[]>([]);
	function flip(i: number) {
		if (second >= 0 || first < 0) {
			pick(i);
			reveal(-1);
			return;
		}
		if (cards[first] === cards[i]) {
			keep([...found, first, i]);
			pick(-1);
		} else reveal(i);
	}
	return (
		<>
			<p>
				{found.length === 8
					? "All pairs found!"
					: "Find matching pairs at your own pace."}
			</p>
			<div className="tiles">
				{cards.map((v, i) => (
					<button
						key={String(i + 10)}
						type="button"
						disabled={first === i || found.includes(i)}
						onClick={() => flip(i)}
					>
						{first === i || second === i || found.includes(i) ? v : "?"}
					</button>
				))}
			</div>
			<button
				type="button"
				onClick={() => {
					shuffle(pairs());
					pick(-1);
					reveal(-1);
					keep([]);
				}}
			>
				Shuffle
			</button>
		</>
	);
}
export function Phone({
	canvas,
	hud,
	meet,
}: {
	canvas: RefObject<HTMLCanvasElement | null>;
	hud: Hud;
	meet: () => void;
}) {
	const modal = useRef<HTMLDialogElement>(null);
	const [app, set] = useState(""),
		[photo, save] = useState("");
	const toggle = useCallback(() => {
		if (modal.current?.open) {
			modal.current.close();
			return;
		}
		if (document.querySelector("dialog[open]")) return;
		window.dispatchEvent(new Event("blur"));
		modal.current?.showModal();
	}, []);
	useEffect(() => {
		function key(e: KeyboardEvent) {
			if (!e.repeat && e.key.toLowerCase() === "p") toggle();
		}
		window.addEventListener("keydown", key);
		return () => window.removeEventListener("keydown", key);
	}, [toggle]);
	function command(detail: string) {
		canvas.current?.dispatchEvent(new CustomEvent("phone", { detail }));
		modal.current?.close();
	}
	return (
		<>
			<button className="openPhone" type="button" onClick={toggle}>
				Phone · P
			</button>
			<dialog
				aria-label="City phone"
				className="phone"
				ref={modal}
				onClose={() => {
					set("");
					save("");
				}}
			>
				<div className="status">
					{new Date().toLocaleTimeString([], {
						hour: "2-digit",
						minute: "2-digit",
					})}
					<button type="button" onClick={toggle}>
						Close
					</button>
				</div>
				<h3>{app || "Parallel"}</h3>
				{!app && (
					<div className="apps">
						{["Routes", "Garage", "Camera", "World Plaza", "Home", "Pairs"].map(
							(name, i) => (
								<button
									key={name}
									type="button"
									onClick={() => {
										set(name);
										if (name === "Camera")
											save(canvas.current?.toDataURL("image/jpeg", 0.93) ?? "");
									}}
								>
									<span aria-hidden="true">
										{["↗", "◆", "◉", "◎", "⌂", "♣"][i]}
									</span>
									{name}
								</button>
							),
						)}
					</div>
				)}
				{app === "Routes" && (
					<>
						<p>
							{hud.place} · {hud.goal}
						</p>
						<p>
							{hud.target.length > 0
								? `Next stop ${Math.round(hud.target[0] - hud.x)} m east, ${Math.round(hud.target[1] - hud.z)} m north.`
								: "Route finished."}
						</p>
						<button type="button" onClick={() => command("route")}>
							Switch mission and restart
						</button>
					</>
				)}
				{app === "Home" && (
					<>
						<p>Leave the car here and restart your route at home?</p>
						<button type="button" onClick={() => command("home")}>
							Go home
						</button>
					</>
				)}
				{app === "World Plaza" && (
					<>
						<p>
							Walk into the nearest café square and meet players on this server.
							Your current run will end.
						</p>
						<button
							type="button"
							onClick={() => {
								modal.current?.close();
								meet();
							}}
						>
							Join public plaza
						</button>
					</>
				)}
				{app === "Pairs" && <Memory />}
				{app === "Garage" &&
					(hud.car < 0 ? (
						<p>Enter a car with F first.</p>
					) : (
						<>
							<p>Choose paint for this drive.</p>
							{[
								"#fc4a29",
								"#22c09a",
								"#377dff",
								"#e7c06a",
								"#24262d",
								"#eee8dd",
							].map((c) => (
								<button
									type="button"
									className="paint"
									key={c}
									style={{ background: c }}
									aria-label={`Paint ${c}`}
									onClick={() => command(c)}
								/>
							))}
						</>
					))}
				{app === "Camera" && photo && (
					<>
						<img src={photo} alt="Current city view" />
						<a download="City.jpg" href={photo}>
							Save photo
						</a>
					</>
				)}
				{app && (
					<button type="button" className="backApps" onClick={() => set("")}>
						All apps
					</button>
				)}
			</dialog>
		</>
	);
}
