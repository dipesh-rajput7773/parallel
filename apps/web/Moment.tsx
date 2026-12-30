import {
	names,
	gifts,
	places,
	type Moment,
} from "../../packages/contracts/meet.ts";
function download(m: Moment) {
	const canvas = document.createElement("canvas");
	canvas.width = 1200;
	canvas.height = 820;
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const wash = ctx.createLinearGradient(0, 0, 1200, 820);
	wash.addColorStop(0, "#122f40");
	wash.addColorStop(1, "#0e6158");
	ctx.fillStyle = wash;
	ctx.fillRect(0, 0, 1200, 820);
	ctx.strokeStyle = "#eac781";
	ctx.lineWidth = 3;
	ctx.strokeRect(38, 38, 1124, 744);
	ctx.fillStyle = "#f9d593";
	ctx.textAlign = "center";
	ctx.font = "26px system-ui";
	ctx.fillText(
		"P A R A L L E L    W O R L D     /     S K Y    C A F É",
		600,
		133,
	);
	ctx.font = "130px Georgia";
	ctx.fillText(["☕", "✿", "✧"][m.gift] ?? "🎁", 600, 320);
	ctx.fillStyle = "#fff5df";
	ctx.font = "88px Georgia";
	ctx.fillText(`${names[m.from]} & ${names[m.to]}`, 600, 450);
	ctx.font = "38px Georgia";
	ctx.fillText(`${gifts[m.gift]}  ·  ${places[m.place]}`, 600, 552);
	ctx.font = "30px system-ui";
	ctx.fillStyle = "#ffdb92";
	ctx.fillText(
		m.finished
			? `A chai date to remember · ${m.stamp}`
			: "A little gift between us",
		600,
		670,
	);
	const a = document.createElement("a");
	a.href = canvas.toDataURL("image/png");
	a.download = `Sky-Cafe-${m.key}.png`;
	a.click();
}
export function Keepsake({
	m,
	act,
}: {
	m: Moment;
	act: (type: "date" | "dismiss", key: number) => void;
}) {
	return (
		<div className="keepsake">
			<small>
				{gifts[m.gift]} · {places[m.place]}
			</small>
			<h3>
				{names[m.from]} & {names[m.to]}
			</h3>
			<p>
				{m.finished
					? "Chai date complete. Your souvenir now has a date stamp."
					: m.together
						? "Your free date is on. Both choose Sit for chai to complete it."
						: m.ready
							? "Waiting for your partner to opt in."
							: "Both opt in at this café, then sit for chai. Free and optional."}
			</p>
			{m.finished && (
				<p>
					{
						[
							"Pick a city for your next trip together.",
							"Which view would you frame at home?",
							"Share a favourite memory from today.",
						][m.gift % 3]
					}
				</p>
			)}
			<button type="button" onClick={() => download(m)}>
				Save keepsake
			</button>
			{!m.ready && !m.finished && (
				<button type="button" onClick={() => act("date", m.key)}>
					Join free date
				</button>
			)}
			<button type="button" onClick={() => act("dismiss", m.key)}>
				Dismiss for both
			</button>
		</div>
	);
}
