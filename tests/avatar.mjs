import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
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
	const p = await browser.newPage({ viewport: { width: 1100, height: 740 } });
	const errors = [];
	p.on("pageerror", (e) => {
		console.log(e.message);
		errors.push(e.message);
	});
	p.on("console", (m) => {
		if (["error", "warning"].includes(m.type()))
			console.log(m.text().slice(0, 360));
	});
	await p.goto(server.resolvedUrls.local[0]);
	const click = (name) => p.getByRole("button", { name, exact: true }).click();
	await click("Choose avatar");
	const ready = async () => {
		await p.getByRole("status").waitFor({ state: "hidden", timeout: 30000 });
		await p.waitForTimeout(350);
	};
	await ready();
	await p.locator("canvas").screenshot({ path: "apps/web/dist/avatar.jpg" });
	await click("woman in denim jacket");
	await ready();
	await p.locator("canvas").screenshot({ path: "apps/web/dist/avatar2.jpg" });
	await click("Walk");
	await p.waitForTimeout(450);
	await p.locator("canvas").screenshot({ path: "apps/web/dist/walk.jpg" });
	await click("Use this avatar");
	await p.reload();
	await click("Choose avatar");
	assert.equal(
		await p
			.getByRole("button", { name: "woman in denim jacket" })
			.getAttribute("aria-pressed"),
		"true",
	);
	await ready();
	for (let i = 0; i < 12; i++) {
		if (i === 0 || i === 3) continue;
		await p.locator(".looks button").nth(i).click();
		await ready();
		await p
			.locator("canvas")
			.screenshot({ path: `apps/web/dist/look-${i}.jpg` });
	}
	assert.deepEqual(errors, []);
	console.log("Avatar previews, walking and restored choice passed");
} finally {
	await browser?.close();
	await server.close();
}
