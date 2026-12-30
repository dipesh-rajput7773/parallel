import assert from "node:assert/strict";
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
	p.setDefaultTimeout(12000);
	const click = (name) => p.getByRole("button", { name, exact: true }).click();
	await p.goto(server.resolvedUrls.local[0]);
	await click("City shops");
	await click("Open a demo shop");
	await p.getByLabel("Shop name").selectOption("2");
	await p.getByLabel(/Price in/).fill("500");
	await p.getByLabel("Stock").fill("2");
	await click("Publish locally");
	await p.getByLabel("Quantity").fill("2");
	await p.getByText(/Total ₹1,000/).waitFor();
	await click("Preview home delivery");
	await click("Simulate packing");
	await click("Simulate pickup");
	await click("Simulate delivery");
	await p.getByText(/No parcel/).waitFor();
	await p.reload();
	await click("City shops");
	assert.ok(await p.getByRole("button", { name: "Out of stock" }).isDisabled());
	await p.getByLabel("Shop location").selectOption("1");
	await p.getByText("City runners").waitFor();
	await p.evaluate(() =>
		localStorage.setItem(
			"world-v2",
			JSON.stringify({
				low: true,
				spot: { x: 97, z: 71, yaw: 0, driving: false },
			}),
		),
	);
	await p.reload();
	p.setDefaultTimeout(60000);
	await p.getByText(/Enter the world/).click();
	await click("Enter shop");
	await p.getByRole("heading", { name: "Savera Clothing" }).waitFor();
	// Restock, fit the gold sign, then let a resident buy while playing.
	await click("Manage demo shop");
	await p.getByLabel(/Price in/).fill("799");
	await p.getByLabel("Stock").fill("3");
	await p.getByText(/About ₹176/).waitFor();
	await click("Publish locally");
	await p.evaluate(() => localStorage.setItem("aangan-books-1", "{}"));
	await click("Fit a gold sign · ₹500 play money");
	await p.getByText(/You have ₹200/).waitFor();
	await p.evaluate(() => {
		Math.random = () => 0;
	});
	await click("Go back");
	await p.getByText(/sold a block print scarf · \+₹176/).waitFor();
	await p.evaluate(() => {
		Math.random = () => 0.999;
	});
	const kept = await p.evaluate(() => [
		JSON.parse(localStorage["aangan-books-1"])[0],
		JSON.parse(localStorage["aangan-demo-1"])[0].stock,
		Number(localStorage["cash-v1"]),
	]);
	assert.equal(kept[0].profit, 176 * kept[0].sold);
	assert.equal(kept[1], 3 - kept[0].sold);
	assert.equal(kept[2], 200 + kept[0].profit);
	await p.getByRole("button", { name: "Phone · P" }).click();
	await p.getByRole("button", { name: "My shops" }).click();
	await p.getByText(/1 sold · earned ₹176/).waitFor();
	if (process.env.SHOTS)
		await p.screenshot({ path: `${process.env.SHOTS}/shops.png` });
	await click("Close");
	await click("Exit");
	console.log("Local seller, shop, demo shipment and stock persistence passed");
} finally {
	await browser?.close();
	await server.close();
}
