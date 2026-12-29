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
	const p = await browser.newPage();
	p.on("pageerror", console.error);
	const click = (name) => p.getByRole("button", { name }).first().click();
	await p.goto(server.resolvedUrls.local[0]);
	await click("Catalog");
	await click("Add to bag");
	await click("Bag (1)");
	await click("Demo checkout");
	await p.getByText("Demo complete").waitFor();
	await click("Back home");
	await click("Play as guest");
	await p.getByText(/WASD/).waitFor();
	await p.keyboard.down("w");
	await p.getByText("Enter shop").waitFor();
	await p.keyboard.up("w");
	await click("Enter shop");
	await click("Return to world");
	await p.getByText("Enter shop").waitFor();
	await p.reload();
	await p.addInitScript(() => {
		HTMLCanvasElement.prototype.getContext = () => null;
	});
	await p.reload();
	await click("Play as guest");
	await p.getByText(/3D unavailable/).waitFor();
	await click("Catalog");
	await p.getByText("Pottery studio").waitFor();
	console.log("Guest, shop, checkout and fallback passed");
} finally {
	await browser?.close();
	await server.close();
}
