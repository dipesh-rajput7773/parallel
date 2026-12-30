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
	await p.getByText(/Enter the world/).click();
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
	await p.keyboard.press("r");
	await p.keyboard.press("8");
	await p.getByText("Open country").waitFor();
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
	// Two games at once can run out of memory on a small computer.
	await p.close();
	// The road runs from the last street straight into open country.
	const trip = await browser.newPage({
		viewport: { width: 1024, height: 640 },
	});
	trip.on("pageerror", (e) => {
		console.error(e);
		process.exitCode = 1;
	});
	await trip.addInitScript(() =>
		localStorage.setItem(
			"world-v2",
			JSON.stringify({
				low: true,
				spot: { x: 2.2, z: -72, yaw: Math.PI, driving: true },
			}),
		),
	);
	await trip.goto(server.resolvedUrls.local[0]);
	await trip.getByText(/Enter the world/).click();
	await trip.getByText(/Exit car/).waitFor();
	await trip.keyboard.down("w");
	await trip.getByText("Open country").waitFor({ timeout: 40000 });
	await trip.keyboard.up("w");
} finally {
	await browser?.close();
	await server.close();
}
