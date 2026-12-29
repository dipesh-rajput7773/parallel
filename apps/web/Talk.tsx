import { useEffect, useState } from "react";
import {
	confide,
	greet,
	introduce,
	recall,
	reply,
	residents,
	type Topic,
} from "../../packages/contracts/people.ts";
import { fleet } from "../../packages/contracts/tuning.ts";
import { memories, remember } from "./memory";
/** A conversation with one resident. What they remember stays on this device. */
export function Talk({
	index,
	car,
	close,
}: {
	index: number;
	/** Last car driven, or -1. */
	car: number;
	close: () => void;
}) {
	const who = residents[index];
	const [line, say] = useState(""),
		[asking, ask] = useState<"" | "name" | "note">(""),
		[text, write] = useState("");
	useEffect(() => {
		const { text, book } = greet(
			memories(),
			who,
			Date.now(),
			fleet[car]?.name ?? "",
		);
		remember(book);
		say(text);
	}, [who, car]);
	const topic = (t: Topic) => {
		const { text, book } = reply(memories(), who, t, Date.now());
		remember(book);
		say(text);
		ask("");
	};
	const trust = recall(memories(), who.name).trust;
	return (
		<>
			<small>{who.role.toUpperCase()}</small>
			<h2>{who.name}</h2>
			<p className="said" aria-live="polite">
				{line}
			</p>
			{asking ? (
				<form
					onSubmit={(e) => {
						e.preventDefault();
						if (!text.trim()) return;
						if (asking === "name") {
							remember(introduce(memories(), who.name, text));
							say(`${memories().name}. I will remember that.`);
						} else {
							remember(confide(memories(), who.name, text));
							say("I will keep that in mind.");
						}
						write("");
						ask("");
					}}
				>
					<label>
						{asking === "name"
							? "Your name in the city"
							: "What should I remember?"}
						<input
							// biome-ignore lint/a11y/noAutofocus: opened by a direct request to type
							autoFocus
							value={text}
							maxLength={asking === "name" ? 24 : 100}
							onChange={(e) => write(e.target.value)}
						/>
					</label>
					<button type="submit">Tell {who.name}</button>
					<button type="button" onClick={() => ask("")}>
						Never mind
					</button>
				</form>
			) : (
				<div className="choices">
					<button type="button" onClick={() => topic("about")}>
						Tell me about yourself
					</button>
					<button type="button" onClick={() => topic("tip")}>
						Any advice?
					</button>
					<button type="button" onClick={() => topic("memory")}>
						What do you remember about me?
					</button>
					<button type="button" onClick={() => topic("chai")}>
						Offer chai
					</button>
					<button type="button" onClick={() => topic("sorry")}>
						Say sorry
					</button>
					<button type="button" onClick={() => ask("name")}>
						My name is…
					</button>
					<button type="button" onClick={() => ask("note")}>
						Remember this…
					</button>
				</div>
			)}
			<p className="mood">
				{trust > 1 ? "Fond of you" : trust < 0 ? "Wary of you" : "Friendly"} ·
				Memories stay on this device
			</p>
			<button type="button" className="done" onClick={close}>
				Goodbye
			</button>
		</>
	);
}
