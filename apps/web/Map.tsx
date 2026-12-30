import {
	bazaar,
	home,
	openBlock,
	squares,
} from "../../packages/contracts/city.ts";
import {
	bay,
	forest,
	fort,
	garage,
	houses,
	LIMIT,
	lake,
	RING,
	strip,
} from "../../packages/contracts/land.ts";
import { mall } from "../../packages/contracts/mall.ts";
import type { Hud } from "./city";

const places: [string, string, number, number][] = [
	["Home", "⌂", home[0], home[1]],
	["Aangan Mall", "▣", mall.x - 4, mall.z],
	["Bashir’s garage", "⚙", bay[0], bay[1]],
	["Rose Bazaar", "✿", bazaar[0], bazaar[1] - 4],
	["Café square", "☕", squares[0][0], squares[0][1]],
	["Fort", "⛫", fort[0], fort[1] - 40],
	["Forest", "♣", forest[0] + 60, -14],
	["Lake", "≈", lake[0], lake[1] + lake[2] + 14],
	["Airstrip", "✈", strip.x, 60],
];
/** The whole map. Choosing a place puts a marker on it and in the world. */
export function CityMap({
	hud,
	wide,
	zoom,
	pin,
	close,
}: {
	hud: Hud;
	wide: boolean;
	zoom: (wide: boolean) => void;
	pin: (at: number[]) => void;
	close: () => void;
}) {
	const span = wide ? LIMIT : 165;
	const mark = hud.mark;
	const size = span / 26;
	return (
		<>
			<div className="mapHead">
				<h2>Map</h2>
				<button type="button" aria-pressed={!wide} onClick={() => zoom(false)}>
					City
				</button>
				<button type="button" aria-pressed={wide} onClick={() => zoom(true)}>
					Whole region
				</button>
				<button type="button" className="done" onClick={close}>
					Close · N
				</button>
			</div>
			<div className="mapBody">
				{/* The list beside the drawing offers the same places to the keyboard. */}
				<svg
					viewBox={`${-span} ${-span} ${span * 2} ${span * 2}`}
					role="img"
					aria-label="City map"
					onPointerDown={(e) => {
						const frame = e.currentTarget.getScreenCTM();
						if (!frame) return;
						const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(
							frame.inverse(),
						);
						if (Math.max(Math.abs(at.x), Math.abs(at.y)) < span)
							pin([at.x, -at.y]);
					}}
				>
					<rect
						x={-LIMIT}
						y={-LIMIT}
						width={LIMIT * 2}
						height={LIMIT * 2}
						fill="#3d4a34"
					/>
					<circle cx={forest[0]} cy={-forest[1]} r={forest[2]} fill="#24381f" />
					<circle cx={lake[0]} cy={-lake[1]} r={lake[2]} fill="#2d5f7d" />
					<g stroke="#8a929a" strokeWidth={9} fill="none">
						<path d={`M0 ${-LIMIT}V${LIMIT}M${-LIMIT} 0H${LIMIT}`} />
						<rect x={-RING} y={-RING} width={RING * 2} height={RING * 2} />
						<path d={`M${strip.x} 0V${-strip.to}`} strokeWidth={22} />
					</g>
					<rect x={-94} y={-94} width={188} height={188} fill="#7f878e" />
					{[-60, -20, 20, 60].flatMap((x) =>
						[-60, -20, 20, 60].map((z) => (
							<rect
								key={`${x}/${z}`}
								x={x - 14}
								y={-z - 14}
								width={28}
								height={28}
								fill={openBlock(x, z) ? "#7c8f63" : "#c9bda8"}
							/>
						)),
					)}
					{houses.map(([x, z, w, d]) => (
						<rect
							key={`${x}/${z}`}
							x={x - w / 2}
							y={-z - d / 2}
							width={w}
							height={d}
							fill="#b9a88e"
						/>
					))}
					<rect
						x={mall.x}
						y={-mall.z - mall.half}
						width={mall.long}
						height={mall.half * 2}
						fill="#e8b45c"
					/>
					<rect
						x={garage[0] - 7}
						y={-garage[1] - 9}
						width={14}
						height={18}
						fill="#d9632a"
					/>
					{hud.target.length > 0 && (
						<circle
							cx={hud.target[0]}
							cy={-hud.target[1]}
							r={size * 0.5}
							fill="none"
							stroke="#55ffd9"
							strokeWidth={size * 0.2}
						/>
					)}
					{places
						.filter(([, , x, z]) => Math.max(Math.abs(x), Math.abs(z)) < span)
						.map(([name, icon, x, z]) => (
							<g key={name} transform={`translate(${x} ${-z})`}>
								<circle r={size * 0.62} fill="#101b30" />
								<text
									y={size * 0.28}
									fontSize={size * 0.8}
									fill="#fff"
									textAnchor="middle"
								>
									{icon}
								</text>
								<text
									y={size * 1.5}
									fontSize={size * 0.62}
									fill="#fff"
									stroke="#101b30"
									strokeWidth={size * 0.14}
									paintOrder="stroke"
									textAnchor="middle"
								>
									{name}
								</text>
							</g>
						))}
					{mark.length > 0 && (
						<path
							d={`M${mark[0]} ${-mark[1]}l${-size * 0.6} ${-size * 1.3}h${size * 1.2}z`}
							fill="#b07bff"
							stroke="#fff"
							strokeWidth={size * 0.12}
						/>
					)}
					<path
						transform={`translate(${hud.x} ${-hud.z}) rotate(${(hud.angle * 180) / Math.PI})`}
						d={`M0 ${-size * 0.8}L${size * 0.55} ${size * 0.6}L0 ${size * 0.25}L${-size * 0.55} ${size * 0.6}Z`}
						fill="#ffba43"
						stroke="#101b30"
						strokeWidth={size * 0.12}
					/>
				</svg>
				<div className="placeList">
					<p>Pick a place, or click anywhere on the map.</p>
					{places.map(([name, icon, x, z]) => (
						<button
							type="button"
							key={name}
							aria-pressed={mark[0] === x && mark[1] === z}
							onClick={() => pin([x, z])}
						>
							{icon} {name}
							<span>{Math.round(Math.hypot(hud.x - x, hud.z - z))} m</span>
						</button>
					))}
					{mark.length > 0 && (
						<button type="button" onClick={() => pin([])}>
							Clear marker
						</button>
					)}
				</div>
			</div>
		</>
	);
}
