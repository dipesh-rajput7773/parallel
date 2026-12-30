import { useCallback, useEffect, useRef, useState } from "react";
import {
	bazaar,
	brands,
	displays,
	home,
	squares,
	stops,
} from "../../packages/contracts/city.ts";
import {
	bay,
	forest,
	fort,
	lake,
	strip,
} from "../../packages/contracts/land.ts";
import { mall } from "../../packages/contracts/mall.ts";
import { residents } from "../../packages/contracts/people.ts";
import type { Hud, Spot } from "./city";
import { Garage } from "./Garage";
import { CityMap } from "./Map";
import { Meet } from "./Meet";
import { Phone } from "./Phone";
import { Talk } from "./Talk";
export type World = Omit<ReturnType<typeof import("./city").city>, "stop">;
/** "" roams alone, "private" opens an invite room and a number joins that plaza. */
export type Room = "" | "private" | number;
function Meter({
	name,
	share,
	tone,
}: {
	name: string;
	share: number;
	tone: string;
}) {
	return (
		<span className="meter">
			{name} {Math.round(share * 100)}%
			<i>
				<i
					style={{
						width: `${share * 100}%`,
						background: share < 0.35 ? "#ff6a4d" : tone,
					}}
				/>
			</i>
		</span>
	);
}
export function Drive({
	low,
	room,
	join,
	shop,
	saved,
	save,
}: {
	low: boolean;
	room: Room;
	join: (room: Room) => void;
	shop: (unit: number) => void;
	saved?: Spot;
	save: (spot: Spot) => void;
}) {
	const world = useRef<World>(null),
		cafe = useRef<HTMLDialogElement>(null),
		side = useRef<HTMLDialogElement>(null),
		lastCar = useRef(-1);
	const props = useRef({ shop, saved, save });
	props.current = { shop, saved, save };
	const canvas = useRef<HTMLCanvasElement>(null);
	const [hud, show] = useState<Hud>(),
		[panel, slide] = useState<{ door: "talk" | "garage"; index: number }>(),
		[brand, open] = useState(-1),
		[failed, fail] = useState(false);
	const dialog = useRef<HTMLDialogElement>(null);
	const chart = useRef<HTMLDialogElement>(null);
	const [charted, spread] = useState(false),
		[wide, zoom] = useState(false);
	const unfold = useCallback(() => {
		if (chart.current?.open) {
			chart.current.close();
			return;
		}
		if (document.querySelector("dialog[open]") || !canvas.current?.offsetParent)
			return;
		if (document.pointerLockElement) document.exitPointerLock();
		window.dispatchEvent(new Event("blur"));
		spread(true);
		chart.current?.showModal();
	}, []);
	useEffect(() => {
		const key = (e: KeyboardEvent) => {
			if (!e.repeat && !e.ctrlKey && e.key.toLowerCase() === "n") unfold();
		};
		window.addEventListener("keydown", key);
		return () => window.removeEventListener("keydown", key);
	}, [unfold]);
	useEffect(() => {
		let live = true,
			stop: (() => void) | undefined;
		import("./city")
			.then(({ city }) => {
				if (live && canvas.current) {
					const made = city(
						canvas.current,
						low,
						(next) => {
							if (next.car >= 0) lastCar.current = next.car;
							show(next);
						},
						(i) => {
							open(i);
							dialog.current?.showModal();
							window.dispatchEvent(new Event("blur"));
						},
						(door, index) => {
							window.dispatchEvent(new Event("blur"));
							if (door === "talk" || door === "garage") {
								slide({ door, index });
								side.current?.showModal();
								return;
							}
							if (door === "shop") props.current.shop(index);
							else cafe.current?.showModal();
						},
						props.current.saved,
						(spot) => props.current.save(spot),
					);
					world.current = made;
					stop = made.stop;
				}
			})
			.catch((e) => {
				console.error(e);
				if (live) fail(true);
			});
		return () => {
			live = false;
			world.current = null;
			stop?.();
		};
	}, [low]);
	const far = !!hud && Math.max(Math.abs(hud.x), Math.abs(hud.z)) > 80,
		scale = far ? 0.058 : 0.61;
	function pin([x, z]: number[], name: string, angle = 0, key = name) {
		return (
			<i
				key={key}
				className={name === "▲" ? "you" : name === "◎" ? "goal" : undefined}
				style={{
					left: `${50 + x * scale}%`,
					top: `${50 - z * scale}%`,
					transform: `translate(-50%,-50%) rotate(${angle}rad)`,
				}}
			>
				{name}
			</i>
		);
	}
	return (
		<div className={room ? "drive together" : "drive"}>
			<canvas aria-label="City drive" ref={canvas} />
			{hud ? (
				<>
					{!room && (
						<Phone
							canvas={canvas}
							hud={hud}
							meet={() => join(1)}
							map={unfold}
						/>
					)}
					<div className="mission">
						<b>{hud.place}</b>
						<br />
						{hud.goal}
						<br />M · Switch mission　 R · Restart
					</div>
					{!room && (
						<div className="vitals">
							<b>₹{hud.cash.toLocaleString("en-IN")}</b>
							<Meter name="Health" share={hud.health} tone="#5fd98a" />
							{hud.condition >= 0 && (
								<Meter name={hud.ride} share={hud.condition} tone="#6fb6ff" />
							)}
						</div>
					)}
					{hud.note && !room && (
						<p className="news" role="status">
							{hud.note}
						</p>
					)}
					{!hud.inside && (
						<button
							type="button"
							aria-label="Open map"
							onClick={unfold}
							className={far ? "map far" : "map"}
						>
							{far ? (
								<>
									{pin(fort, "⛫")}
									{pin(forest, "♣")}
									{pin(lake, "≈")}
									{pin([strip.x, strip.to / 2], "✈")}
									{pin([bay[0], bay[1] + 20], "⚙")}
									{pin([mall.x + 40, mall.z], "▣")}
								</>
							) : (
								<>
									{stops.map((p, i) => pin(p, String(i + 1)))}
									{pin(home, "H")}
									{pin([0, 77], "⚙")}
									{pin(bazaar, "B")}
									{squares.map((p, i) => pin(p, "☕", 0, `cafe ${i}`))}
								</>
							)}
							{hud.target.length > 0 && pin(hud.target, "◎")}
							{hud.mark.length > 0 && pin(hud.mark, "⚑")}
							{pin([hud.x, hud.z], "▲", hud.angle)}
							<span className="mapKey">N</span>
						</button>
					)}
					<aside>
						<b>
							{hud.speed} km/h　 {hud.action}
						</b>
						{hud.nitro >= 0 && (
							<span
								className={hud.boosting ? "tank lit" : "tank"}
								aria-hidden="true"
							>
								<i style={{ width: `${hud.nitro * 100}%` }} />
							</span>
						)}
						{hud.door && (
							<button
								type="button"
								onClick={() =>
									hud.door === "cafe"
										? cafe.current?.showModal()
										: world.current?.knockOn()
								}
							>
								{hud.door === "shop"
									? "Enter shop"
									: hud.door === "cafe"
										? "Meet people"
										: hud.door === "food"
											? "Order food"
											: hud.door === "garage"
												? "Open garage"
												: `Talk to ${residents[hud.person]?.name ?? "them"}`}
							</button>
						)}
						<span className="hint">
							{hud.car >= 0
								? `${hud.ride} · WASD to drive · Shift nitro · Space handbrake · V camera`
								: "WASD to walk · Shift run · Space jump · E use · F take a car"}
							<br />
							Click to look with the mouse · N map · P phone · T later in the
							day
							<br />
							Jump to · 1–4 showrooms · 5 home · 6 Bazaar · 7 café · 8 fort · 9
							garage · 0 forest · G mall
						</span>
					</aside>
				</>
			) : (
				<aside>
					{failed ? "3D unavailable. Open Catalog above." : "Loading city…"}
				</aside>
			)}
			{room && (hud || failed) && (
				<Meet
					key={room}
					world={world}
					canvas={canvas}
					plaza={room === "private" ? 0 : room}
					change={join}
					leave={() => join("")}
				/>
			)}
			<dialog
				ref={chart}
				className="chart"
				aria-label="Map"
				onClose={() => spread(false)}
			>
				{charted && hud && (
					<CityMap
						hud={hud}
						wide={wide}
						zoom={zoom}
						pin={(at) => {
							world.current?.pin(at);
							show((h) => h && { ...h, mark: at });
						}}
						close={() => chart.current?.close()}
					/>
				)}
			</dialog>
			<dialog
				ref={side}
				className="live"
				aria-label={panel?.door === "garage" ? "Garage" : "Conversation"}
				onClose={() => {
					slide(undefined);
					world.current?.release();
				}}
			>
				{panel?.door === "talk" && (
					<Talk
						key={panel.index}
						index={panel.index}
						car={lastCar.current}
						close={() => side.current?.close()}
					/>
				)}
				{panel?.door === "garage" && (
					<Garage
						car={panel.index}
						world={world}
						close={() => side.current?.close()}
					/>
				)}
			</dialog>
			<dialog ref={cafe} className="door">
				<h2>Sky Café</h2>
				<p>Meet other guests in this square, or open a table for friends.</p>
				<button
					type="button"
					onClick={() => {
						cafe.current?.close();
						join(1);
					}}
				>
					Join World Plaza
				</button>{" "}
				<button
					type="button"
					onClick={() => {
						cafe.current?.close();
						join("private");
					}}
				>
					Private table
				</button>{" "}
				<button type="button" onClick={() => cafe.current?.close()}>
					Keep walking
				</button>
			</dialog>
			<dialog ref={dialog}>
				<small>UNOFFICIAL CONCEPT SHOWROOM</small>
				<h2>{brands[brand]}</h2>
				<svg
					viewBox="0 0 360 150"
					width="100%"
					aria-label="Original concept illustration"
					role="img"
				>
					<title>Concept illustration</title>
					<rect width="360" height="150" rx="15" fill="#192437" />
					{brand === 0 &&
						Array.from({ length: 9 }, (_, i) => (
							<path
								key={String(i * 35)}
								transform={`translate(${i * 35 + 40} 75)`}
								d="M0 -62L18 0 0 62 -18 0Z M0 -25L-8 0 0 25 8 0Z"
								fill={i % 2 ? "#ff7955" : "#ffcb79"}
							/>
						))}
					{brand === 1 && (
						<g>
							<path
								d="M42 99L52 70 99 63 145 33H225L270 65 310 78 317 106H43Z"
								fill="#63e6d7"
							/>
							<path d="M125 62L151 40H218L250 62Z" fill="#192437" />
							{[102, 255].map((x) => (
								<circle
									key={x}
									cx={x}
									cy="103"
									r="21"
									stroke="white"
									strokeWidth="5"
									fill="#192437"
								/>
							))}
						</g>
					)}
					{brand === 2 && (
						<g>
							<path
								d="M75 40Q110 80 146 28L210 75 279 90Q303 109 276 112H62Z"
								fill="#ec6c42"
							/>
							<path d="M61 100Q200 120 294 97L285 119H59Z" fill="white" />
							<path
								d="M152 52L178 41M161 62L190 51M173 72L202 61"
								stroke="white"
								strokeWidth="5"
							/>
						</g>
					)}
					{brand === 3 && (
						<g fill="#496eaa" stroke="#ffce87" strokeWidth="2">
							<path d="M126 13H234L249 136H194L180 62 166 136H111Z" />
							<path d="M126 28H234M132 33H166V58L149 66 132 58ZM194 33H228V58L211 66 194 58Z" />
						</g>
					)}
				</svg>
				<h3>{displays[brand]}</h3>
				<p>
					Independent design study. No affiliation, products for sale or brand
					endorsement.
				</p>
				<button type="button" onClick={() => dialog.current?.close()}>
					Back to city
				</button>
			</dialog>
		</div>
	);
}
