import { chromium } from "playwright";
import { preview } from "vite";
const server = await preview({
	root: "apps/web",
	preview: { host: "127.0.0.1" },
});
let browser;
const expect = (ok, text) => {
	if (!ok) throw new Error(text);
};
try {
	browser = await chromium.launch({
		channel: "msedge",
		args: ["--enable-unsafe-swiftshader"],
	});
	const context = await browser.newContext({
		viewport: { width: 1024, height: 640 },
	});
	// Each visit is a new page in one browser profile, so saved state carries over.
	async function visit(spot) {
		const p = await context.newPage();
		p.on("pageerror", (e) => {
			console.error(e);
			process.exitCode = 1;
		});
		await p.addInitScript(
			(s) =>
				localStorage.setItem(
					"world-v2",
					JSON.stringify({ low: true, spot: s }),
				),
			spot,
		);
		await p.goto(server.resolvedUrls.local[0]);
		await p.getByText(/Enter the world/).click();
		await p.locator("aside b").waitFor();
		return p;
	}
	const saved = (p, key) =>
		p.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), key);
	const bashir = { x: 11, z: 120.5, yaw: 1.3, driving: false };
	const button = (p, name) => p.getByRole("button", { name, exact: true });

	let p = await visit(bashir);
	await p.keyboard.press("e");
	await p.getByRole("heading", { name: "Ustad Bashir" }).waitFor();
	await button(p, "My name is…").click();
	await p.getByRole("textbox").fill("Test Guest");
	await button(p, "Tell Ustad Bashir").click();
	await button(p, "Remember this…").click();
	await p.getByRole("textbox").fill("the red kite");
	await button(p, "Tell Ustad Bashir").click();
	await button(p, "Goodbye").click();
	await p.close();
	p = await visit(bashir);
	await p.keyboard.press("e");
	await p.locator(".said", { hasText: "Test Guest" }).waitFor();
	await button(p, "What do you remember about me?").click();
	await p.locator(".said", { hasText: "the red kite" }).waitFor();
	await p.close();
	console.log("A resident remembered a name and a note on the next visit");

	const bay = { x: 10.5, z: 128, yaw: 1.57, driving: true, car: 1 };
	p = await visit(bay);
	await p.keyboard.press("e");
	const nitro = (page) =>
		page.getByRole("group", { name: "Nitro" }).getByRole("button").last();
	expect(
		(await nitro(p).getAttribute("aria-pressed")) === "false",
		"The nitro part was already fitted",
	);
	await nitro(p).click();
	await button(p, "Drive out").click();
	await p.close();
	p = await visit(bay);
	await p.keyboard.press("e");
	expect(
		(await nitro(p).getAttribute("aria-pressed")) === "true",
		"The nitro part was not kept",
	);
	await p.close();
	console.log("A fitted part was kept");

	p = await visit({ x: 432, z: 60, yaw: 0, driving: true, car: 0 });
	const tank = () =>
		p.locator(".tank i").evaluate((e) => Number.parseFloat(e.style.width));
	expect((await tank()) === 100, "The nitro tank did not start full");
	await p.keyboard.down("w");
	await p.waitForTimeout(1500);
	await p.keyboard.down("Shift");
	await p.locator(".tank.lit").waitFor();
	await p.waitForFunction(
		() =>
			Number.parseFloat(document.querySelector(".tank i").style.width) < 90,
	);
	await p.close();
	console.log("Nitro drained its tank");

	p = await visit({ x: 150, z: 13, yaw: Math.PI / 2, driving: true, car: 1 });
	await p.keyboard.down("w");
	await p.waitForFunction(() =>
		JSON.parse(
			localStorage.getItem("people-v1") ?? "null",
		)?.of?.Kamla?.past.some((h) => h.kind === "hit"),
	);
	await p.close();
	expect(
		(await saved(await visit(bashir), "people-v1")).of.Kamla.trust < 0,
		"Kamla forgot being hit",
	);
	console.log("A resident remembered being hit");
} finally {
	await browser?.close();
	await server.close();
}
