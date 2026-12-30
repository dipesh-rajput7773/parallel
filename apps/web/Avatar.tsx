import { useEffect, useRef, useState } from "react";
import { outfits } from "../../packages/contracts/avatars.ts";
import { chooseLook, look } from "./look";
import { localPhoto, savePhoto } from "./photo";
import { Selfie } from "./Selfie";
import "./avatars.css";
export function Avatar({ back }: { back: () => void }) {
	const [photo, apply] = useState(localPhoto),
		[busy, hold] = useState(false);
	const [id, select] = useState(look() ?? 0),
		[mode, set] = useState(0),
		[state, status] = useState("Loading model…");
	const ref = useRef<HTMLCanvasElement>(null),
		app = useRef<ReturnType<typeof import("./studio").studio> | null>(null);
	useEffect(() => {
		let live = true;
		status("Loading model…");
		set(0);
		import("./studio")
			.then(({ studio }) => {
				if (live && ref.current)
					app.current = studio(
						ref.current,
						id,
						(ok) => {
							if (live) status(ok ? "" : "3D preview unavailable");
						},
						photo,
					);
			})
			.catch(() => {
				if (live) status("3D preview unavailable");
			});
		return () => {
			live = false;
			app.current?.dispose();
			app.current = null;
		};
	}, [id, photo]);
	return (
		<div className="studio">
			<div className="portrait">
				<canvas ref={ref} aria-label="3D avatar preview" />
				{state && <p role="status">{state}</p>}
				<div>
					{["Face", "Full body", "Walk"].map((label, i) => (
						<button
							type="button"
							aria-pressed={mode === i}
							key={label}
							onClick={() => {
								set(i);
								app.current?.mode(i === 0, i === 2);
							}}
						>
							{label}
						</button>
					))}
				</div>
			</div>
			<section>
				<small>CHARACTER STUDIO</small>
				<h2>Make your avatar</h2>
				<p>Drag the model to turn. Your outfit is saved on this device.</p>
				<Selfie photo={photo} apply={apply} busy={hold} />
				<strong>Body, hairstyle and clothes</strong>
				<div className="looks">
					{outfits.map((name, i) => (
						<button
							type="button"
							key={name}
							aria-label={name.replaceAll("-", " ")}
							aria-pressed={id === i}
							onClick={() => select(i)}
						>
							<img src={`/people/${name}.webp`} alt="" />
						</button>
					))}
				</div>
				<h3>{outfits[id].replaceAll("-", " ")}</h3>
				<button
					type="button"
					disabled={busy || !!(photo && state)}
					onClick={() => {
						savePhoto(photo);
						chooseLook(id);
						back();
					}}
				>
					Use this avatar
				</button>
				<p className="credits">
					<a href="https://vinish.dev/free-3d-models/casual-people/">
						Casual People by vinish.dev
					</a>{" "}
					· <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
					<br />
					Custom face textures and poses in game.
				</p>
			</section>
		</div>
	);
}
