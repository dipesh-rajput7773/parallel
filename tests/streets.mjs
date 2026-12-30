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
	// Every visit is a fresh guest.
	async function visit(spot) {
		const context = await browser.newContext({
			viewport: { width: 1024, height: 640 },
		});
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

	let p = await visit({ x: 86, z: 62, yaw: Math.PI / 2, driving: false });
	await p.keyboard.down("w");
	await p.locator(".mission b", { hasText: "Aangan Mall" }).waitFor();
	await p.keyboard.up("w");
	await p.context().close();
	console.log("Walked in through the mall doors");

	p = await visit({ x: 133, z: 71, yaw: 0, driving: false });
	await p.keyboard.press("e");
	await p.locator(".news", { hasText: "full already" }).waitFor();
	expect((await saved(p, "cash-v1")) === null, "A full guest was charged");
	console.log("The food court does not charge a healthy guest");
	await p.keyboard.press("n");
	await p.getByRole("button", { name: /Fort/ }).click();
	await p.getByRole("button", { name: "Close · N" }).click();
	await p.locator(".map", { hasText: "⚑" }).waitFor();
	console.log("Set a place on the map");
	await p.keyboard.press("p");
	await p.getByRole("button", { name: "Money" }).click();
	await p.locator(".balance", { hasText: "₹200" }).waitFor();
	await p.context().close();
	console.log("The phone shows the balance");

	// Straight across a road into a shop front.
	p = await visit({ x: 0, z: 0, yaw: Math.PI / 4, driving: true, car: 0 });
	await p.keyboard.down("w");
	await p.waitForFunction(
		() =>
			Number.parseFloat(
				document.querySelectorAll(".vitals .meter i i")[1].style.width,
			) < 95,
	);
	await p.context().close();
	console.log("A crash damaged the car");

	p = await visit({ x: 33.4, z: 10, yaw: 0, driving: false });
	// Leave the guest's own car behind.
	await p.keyboard.down("w");
	await p.waitForFunction(
		() =>
			!document.querySelector("aside b").textContent.includes("F · Drive"),
	);
	await p.waitForTimeout(800);
	await p.keyboard.up("w");
	// Traffic passes; take the first car that stops within reach.
	await p.waitForFunction(
		() =>
			document
				.querySelector("aside b")
				?.textContent.includes("F · Take this car"),
		undefined,
		{ timeout: 60000, polling: 50 },
	);
	await p.keyboard.press("f");
	await p.getByText(/Exit car/).waitFor();
	const book = await saved(p, "people-v1");
	expect(
		Object.values(book?.of ?? {}).some((r) =>
			r.past?.some((h) => h.kind === "stole"),
		),
		"Nobody remembered the theft",
	);
	await p.screenshot({ path: "apps/web/dist/taken.jpg" });
	await p.context().close();
	console.log("Took a car and its driver remembered");
} finally {
	await browser?.close();
	await server.close();
}
