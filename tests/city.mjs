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
	const p = await browser.newPage({ viewport: { width: 1024, height: 640 } });
	p.on("pageerror", console.error);
	p.on("console", (m) => {
		if (m.type() === "error") console.error(m.text());
	});
	await p.goto(server.resolvedUrls.local[0]);
	await p.getByText(/Drive the city/).click();
	await p.getByText(/Exit car/).waitFor();
	await p.locator("canvas").screenshot({ path: "apps/web/dist/drive.jpg" });
	await p.keyboard.press("p");
	const click = (name) => p.getByRole("button", { name, exact: true }).click();
	await click("Pairs");
	await p.locator(".tiles button").first().click();
	await click("All apps");
	await click("Camera");
	await p.getByText("Save photo").waitFor();
	await click("All apps");
	await click("Garage");
	await p.locator(".paint").first().click();
	await p.keyboard.press("f");
	await p.getByText(/F · Drive/).waitFor();
	await p.keyboard.press("f");
	await p.keyboard.down("w");
	await p.getByText(/1\/6/).waitFor({ timeout: 60000 });
	await p.keyboard.up("w");
	await p.keyboard.press("m");
	await p.getByText(/Studio courier/).waitFor();
	await p.keyboard.press("m");
	await p.keyboard.press("5");
	await p.keyboard.press("h");
	await p.getByText(/floor 1/).waitFor();
	await p.keyboard.press("u");
	await p.getByText(/floor 2/).waitFor();
	await p.keyboard.press("h");
	for (const number of ["1", "2", "3", "4"]) {
		await p.keyboard.press(number);
		await p.keyboard.press("e");
		await p.getByText("Back to city").click();
	}
	await p.keyboard.press("p");
	await click("World Plaza");
	await click("Join public plaza");
	await p.getByText(/1 OF 12/).waitFor();
	await p.getByRole("combobox", { name: /Public plaza/ }).selectOption("2");
	await p.waitForURL(/#plaza-2/);
	await click("Sit for chai");
	await click("Stand up");
	console.log("Driving, checkpoint, car exit and mission switch passed");
} finally {
	await browser?.close();
	await server.close();
}
