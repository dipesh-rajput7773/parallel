import { chromium } from "playwright";
import { preview } from "vite";
const server = await preview({
	root: "apps/web",
	preview: { host: "127.0.0.1" },
});
let browser;
try {
	browser = await chromium.launch({
		channel: "msedge",
		args: ["--enable-unsafe-swiftshader"],
	});
	const page = async () => {
		const p = await browser.newPage({ viewport: { width: 1040, height: 700 } });
		p.setDefaultTimeout(90000);
		await p.addInitScript(() =>
			localStorage.setItem("world-v2", JSON.stringify({ low: true })),
		);
		p.on("pageerror", console.error);
		return p;
	};
	const a = await page(),
		b = await page();
	const click = async (p, name) => {
		await p.getByRole("button", { name, exact: true }).click();
		console.log(name);
	};
	await a.goto(server.resolvedUrls.local[0]);
	await click(a, "Meet friends");
	await click(a, "Invite friends");
	await b.goto(await a.getByLabel("Invite link").inputValue());
	await click(a, "Invite friends");
	await click(b, "Sit for chai");
	await click(a, "Sit for chai");
	await b.getByText(/✓ Chai together/).waitFor();
	await a
		.getByRole("option", { name: /Clay mug duo/ })
		.waitFor({ state: "attached" });
	await click(a, "Give Chai");
	await b.getByText(/Chai from Amber/).waitFor();
	await click(a, "Join free date");
	await a.getByText(/Waiting for your partner/).waitFor();
	await click(b, "Join free date");
	for (const p of [a, b]) {
		await p.getByText(/Chai date complete/).waitFor();
		const download = p.waitForEvent("download");
		await click(p, "Save keepsake");
		if (!(await download).suggestedFilename().endsWith(".png"))
			throw Error("No card");
	}
	await click(a, "Plant a flower");
	await b.getByText(/Planted/).waitFor({ state: "hidden" });
	await click(a, "Save postcard");
	await a.screenshot({ path: "apps/web/dist/cafe.jpg" });
	for (const i of [1, 2, 3]) {
		await a.getByLabel("Travel to").selectOption(String(i));
		await a.getByText(/Join in Jaipur/).waitFor();
		await click(a, "Plant a flower");
		await a.getByText(/Planted/).waitFor();
	}
	await b.getByText(/✓ Four gardens/).waitFor();
	await click(b, "Join in New York");
	await b.locator(".caption").filter({ hasText: "Empire State" }).waitFor();
	await click(a, "Save postcard");
	await a.getByText(/✓ Postcard pair/).waitFor();
	await click(a, "Back to the city");
	await a.getByText("Phone · P").waitFor();
	await b.getByText(/1 OF 4/).waitFor();
	await a.keyboard.press("e");
	await click(a, "Join World Plaza");
	await a.getByText(/1 OF 12/).waitFor();
	await a.locator(".caption").filter({ hasText: "Empire State" }).waitFor();
	await click(b, "Exit");
	await b.getByText(/Enter the world/).waitFor();
	console.log(
		"Two guests, shared chai, gifting, garden, travel, postcards and exit passed",
	);
} finally {
	await browser?.close();
	await server.close();
}
