import { useEffect, useRef, useState } from "react";
import {
	type Photo,
	type Point,
	readSelfie,
	texture,
	savePhoto,
} from "./photo";
const labels = ["Left eye on screen", "Right eye on screen", "Centre of lips"];
export function Selfie({
	photo,
	apply,
	busy,
}: {
	photo?: Photo;
	apply: (p?: Photo) => void;
	busy: (b: boolean) => void;
}) {
	const [image, show] = useState(photo?.image),
		[points, mark] = useState<Point[]>(photo?.points ?? []),
		[active, select] = useState(0);
	const [message, tell] = useState(""),
		[loading, wait] = useState(false),
		[dirty, edit] = useState(false);
	const seq = useRef(0),
		ref = useRef<HTMLCanvasElement>(null);
	useEffect(
		() => () => {
			seq.current++;
		},
		[],
	);
	useEffect(() => {
		const c = ref.current;
		if (!image || !c) return;
		c.width = image.width;
		c.height = image.height;
		c.getContext("2d")?.drawImage(image, 0, 0);
	}, [image]);
	async function upload(file: File) {
		const request = ++seq.current;
		wait(true);
		busy(true);
		tell("Finding eyes and lips on this device…");
		try {
			const source = await readSelfie(file);
			if (request !== seq.current) return;
			const detected = await import("./detect")
				.then((m) => m.detect(source))
				.catch(() => []);
			if (request !== seq.current) return;
			show(source);
			select(0);
			const next = { image: source, points: detected };
			if (texture(next)) {
				mark(detected);
				apply(next);
				busy(false);
				edit(false);
				tell("Face aligned. Check the preview and adjust if needed.");
			} else {
				mark([]);
				edit(true);
				tell(
					"Tap both eyes and the centre of the lips in order, or choose another photo.",
				);
			}
		} catch (e) {
			if (request === seq.current) {
				tell(e instanceof Error ? e.message : "Choose another photo.");
				busy(dirty);
			}
		} finally {
			if (request === seq.current) {
				wait(false);
			}
		}
	}
	function place(x: number, y: number) {
		if (loading) return;
		const updated = points.slice();
		updated[active] = {
			x: Math.min(1, Math.max(0, x)),
			y: Math.min(1, Math.max(0, y)),
		};
		mark(updated);
		select((active + 1) % 3);
		edit(true);
		busy(true);
		tell("");
	}
	function clear() {
		seq.current++;
		wait(false);
		busy(false);
		mark([]);
		select(0);
		show(undefined);
		apply(undefined);
		savePhoto();
		edit(false);
		tell("Photo removed.");
	}
	return (
		<section className="selfie">
			<strong>Use your own face</strong>
			<p>
				Pick your body and hairstyle below. Choose a clear, front-facing photo
				of yourself, in soft light.
			</p>
			<label className="upload">
				Upload photo
				<input
					type="file"
					accept="image/jpeg,image/png,image/webp"
					onChange={(e) => {
						const f = e.target.files?.[0];
						e.target.value = "";
						if (f) upload(f);
					}}
				/>
			</label>
			<p>
				Only you see your custom face. It stays in this tab until you refresh or
				remove it. Saved screenshots can include it.
			</p>
			{message && <p aria-live="polite">{message}</p>}
			{image && (
				<>
					<div className="alignment">
						<button
							type="button"
							className="photoFrame"
							aria-label={`Mark ${labels[active]}`}
							onClick={(e) => {
								const r = e.currentTarget.getBoundingClientRect();
								if (e.detail)
									place(
										(e.clientX - r.left) / r.width,
										(e.clientY - r.top) / r.height,
									);
							}}
						>
							<canvas ref={ref} />
							{points.map((p, i) => (
								<span
									className={active === i ? "chosen" : ""}
									key={labels[i]}
									style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
								>
									{i + 1}
								</span>
							))}
						</button>
					</div>
					<p>Choose a point, then tap its position on the photo.</p>
					<div className="marks">
						{labels.map((name, i) => (
							<button
								type="button"
								aria-pressed={active === i}
								disabled={i > points.length || loading}
								key={name}
								onClick={() => select(i)}
							>
								{i + 1} · {name}
							</button>
						))}
					</div>
					{dirty && (
						<button
							type="button"
							disabled={loading || points.length !== 3}
							onClick={() => {
								const next = { image, points };
								if (!texture(next)) {
									tell(
										"Mark the left eye, right eye and lips again. Use a larger face if needed.",
									);
									return;
								}
								apply(next);
								edit(false);
								busy(false);
								tell("Preview updated.");
							}}
						>
							Update preview
						</button>
					)}
				</>
			)}
			{(loading || image) && (
				<button type="button" className="clearPhoto" onClick={clear}>
					Remove photo
				</button>
			)}
		</section>
	);
}
