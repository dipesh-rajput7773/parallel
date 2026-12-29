import { Phone } from "./Phone";
import { useEffect, useState, useRef } from "react";
import type { Hud, Spot } from "./city";
import { Meet } from "./Meet";
import { fort } from "../../packages/contracts/land.ts";
import {
	brands,
	displays,
	stops,
	home,
	bazaar,
	squares,
} from "../../packages/contracts/city.ts";
export type World = Omit<ReturnType<typeof import("./city").city>, "stop">;
/** "" roams alone, "private" opens an invite room and a number joins that plaza. */
export type Room = "" | "private" | number;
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
	shop: () => void;
	saved?: Spot;
	save: (spot: Spot) => void;
}) {
	const world = useRef<World>(null),
		cafe = useRef<HTMLDialogElement>(null);
	const props = useRef({ shop, saved, save });
	props.current = { shop, saved, save };
	const canvas = useRef<HTMLCanvasElement>(null);
	const [hud, show] = useState<Hud>(),
		[brand, open] = useState(-1),
		[failed, fail] = useState(false);
	const dialog = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		let live = true,
			stop: (() => void) | undefined;
		import("./city")
			.then(({ city }) => {
				if (live && canvas.current) {
					const made = city(
						canvas.current,
						low,
						show,
						(i) => {
							open(i);
							dialog.current?.showModal();
							window.dispatchEvent(new Event("blur"));
						},
						(door) => {
							window.dispatchEvent(new Event("blur"));
							if (door === "shop") props.current.shop();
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
		scale = far ? 0.112 : 0.61;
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
					{!room && <Phone canvas={canvas} hud={hud} meet={() => join(1)} />}
					<div className="mission">
						<b>{hud.place}</b>
						<br />
						{hud.goal}
						<br />M · Switch mission　 R · Restart
					</div>
					{!hud.inside && (
						<div className={far ? "map far" : "map"}>
							{far ? (
								pin(fort, "⛫")
							) : (
								<>
									{stops.map((p, i) => pin(p, String(i + 1)))}
									{pin(home, "H")}
									{pin(bazaar, "B")}
									{squares.map((p, i) => pin(p, "☕", 0, `cafe ${i}`))}
								</>
							)}
							{hud.target.length > 0 && pin(hud.target, "◎")}
							{pin([hud.x, hud.z], "▲", hud.angle)}
						</div>
					)}
					<aside>
						<b>
							{hud.speed} km/h　 {hud.action}
						</b>
						{hud.door && (
							<button
								type="button"
								onClick={() =>
									hud.door === "shop" ? shop() : cafe.current?.showModal()
								}
							>
								{hud.door === "shop" ? "Enter shop" : "Meet people"}
							</button>
						)}
						<span className="hint">
							WASD / arrows to move · Shift to run · Space to brake · Drag to
							look
							<br />
							Jump before a run · 1–4 showrooms · 5 home · 6 Bazaar · 7 café · 8
							fort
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
