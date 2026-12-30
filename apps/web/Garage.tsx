import { type RefObject, useState } from "react";
import {
	fleet,
	glows,
	type Mods,
	paints,
	parts,
	performance,
	rimPaints,
	stock,
} from "../../packages/contracts/tuning.ts";
import type { World } from "./Drive";
import { fittings } from "./memory";

const labels = {
	engine: "Engine",
	nitro: "Nitro",
	tyres: "Tyres",
	stance: "Ride height",
	wing: "Rear wing",
};
/** Fits free parts to the car on the forecourt, shown live behind the panel. */
export function Garage({
	car,
	world,
	close,
}: {
	car: number;
	world: RefObject<World | null>;
	close: () => void;
}) {
	const [mods, set] = useState<Mods>(fittings()[car]);
	function change(next: Partial<Mods>) {
		const all = { ...mods, ...next };
		set(all);
		world.current?.tune(all);
	}
	const { top, push, grip, tank } = performance(car, mods);
	const swatches = (
		title: string,
		key: "paint" | "rims" | "glow",
		colors: string[],
	) => (
		<fieldset>
			<legend>{title}</legend>
			{colors.map((c) => (
				<button
					type="button"
					className="paint"
					key={c || "none"}
					aria-pressed={mods[key] === c}
					aria-label={c ? `${title} ${c}` : `No ${title.toLowerCase()}`}
					style={{ background: c || "#0000" }}
					onClick={() => change({ [key]: c })}
				>
					{c ? "" : "✕"}
				</button>
			))}
		</fieldset>
	);
	return (
		<>
			<small>BASHIR’S GARAGE · ALL PARTS FREE</small>
			<h2>{fleet[car].name}</h2>
			<p>{fleet[car].about}</p>
			{(
				[
					["Top speed", top / 72, `${Math.round(top * 3.6)} km/h`],
					["Acceleration", push / 1.9, `${push.toFixed(2)}×`],
					["Grip", grip / 1.6, `${grip.toFixed(2)}×`],
					["Nitro", tank / 5.4, tank ? `${tank} s` : "None"],
				] as const
			).map(([name, share, text]) => (
				<div className="stat" key={name}>
					<span>{name}</span>
					<i>
						<b style={{ width: `${Math.min(100, share * 100)}%` }} />
					</i>
					<span>{text}</span>
				</div>
			))}
			{(Object.keys(labels) as (keyof typeof labels)[]).map((key) => (
				<fieldset key={key}>
					<legend>{labels[key]}</legend>
					{parts[key].map((name, i) => (
						<button
							type="button"
							key={name}
							aria-pressed={mods[key] === i}
							onClick={() => change({ [key]: i })}
						>
							{name}
						</button>
					))}
				</fieldset>
			))}
			{swatches("Paint", "paint", paints)}
			{swatches("Rims", "rims", rimPaints)}
			{swatches("Underglow", "glow", glows)}
			<button type="button" className="done" onClick={close}>
				Drive out
			</button>{" "}
			<button type="button" onClick={() => change(stock(car))}>
				Back to stock
			</button>
		</>
	);
}
