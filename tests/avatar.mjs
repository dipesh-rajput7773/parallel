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
	await click("Make my avatar");
	const ready = async () => {
		await p.getByRole("status").waitFor({ state: "hidden", timeout: 30000 });
		await p.waitForTimeout(350);
	};
	await ready();
	await p.locator(".portrait canvas").screenshot({ path: "apps/web/dist/avatar.jpg" });
	await click("woman in denim jacket");
	await ready();
	await p.locator(".portrait canvas").screenshot({ path: "apps/web/dist/avatar2.jpg" });
	await click("Walk");
	await p.waitForTimeout(450);
	await p.locator(".portrait canvas").screenshot({ path: "apps/web/dist/walk.jpg" });
	await click("Use this avatar");
	await p.reload();
	await click("Make my avatar");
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
			.locator(".portrait canvas")
			.screenshot({ path: `apps/web/dist/look-${i}.jpg` });
	}
	// A stand-in photo: one of our own portraits with a forehead and auburn hair.
	const file = await p.evaluate(async () => {
		const face = new Image();
		face.src = "/people/portraits.webp";
		await face.decode();
		const c = document.createElement("canvas");
		c.width = 800;
		c.height = 1000;
		const x = c.getContext("2d");
		x.fillStyle = "#b9c4c9";
		x.fillRect(0, 0, 800, 1000);
		x.fillStyle = "#7a2c18";
		x.beginPath();
		x.ellipse(400, 420, 235, 300, 0, 0, 7);
		x.fill();
		x.fillStyle = "#b9805c";
		x.beginPath();
		x.ellipse(400, 480, 182, 235, 0, 0, 7);
		x.fill();
		const w = face.width / 3,
			h = face.height / 4;
		x.drawImage(face, 4, h + 4, w - 8, h - 8, 230, 370, 340, 340);
		return c.toDataURL("image/jpeg", 0.92).split(",")[1];
	});
	await p.locator('input[type="file"]').setInputFiles({
		name: "me.jpg",
		mimeType: "image/jpeg",
		buffer: Buffer.from(file, "base64"),
	});
	await p.getByText(/That’s you/).waitFor({ timeout: 30000 });
	await ready();
	await p.locator(".portrait canvas").screenshot({
		path: "apps/web/dist/photo.jpg",
	});
	await p.screenshot({ path: "apps/web/dist/photo-page.jpg" });
	await p.getByRole("button", { name: "Hair #2f4f9e" }).click();
	await ready();
	await p.locator(".portrait canvas").screenshot({
		path: "apps/web/dist/photo-hair.jpg",
	});
	await click("Use this avatar");
	assert.deepEqual(errors, []);
	console.log("Avatar previews, walking and restored choice and photo avatar passed");
} finally {
	await browser?.close();
	await server.close();
}
