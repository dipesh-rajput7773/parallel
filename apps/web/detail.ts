/** Pixels drawn per frame at each step, from fullest to lightest. */
export const budgets = [1e6, 780e3, 620e3, 520e3, 450e3];
const memo = "pw-detail";
let weak: boolean | undefined;
/** Older built-in graphics, or no graphics card at all. */
export const modest = (name: string) =>
	/swiftshader|basic render|\b(u?hd|gma) graphics/i.test(name);
function modestCard() {
	if (weak === undefined) {
		const gl = document.createElement("canvas").getContext("webgl2"),
			info = gl?.getExtension("WEBGL_debug_renderer_info");
		weak = modest(
			gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "",
		);
		gl?.getExtension("WEBGL_lose_context")?.loseContext();
	}
	return weak;
}
/** The step from the last visit, or a first guess from the graphics card. */
export function settled() {
	try {
		const kept = localStorage.getItem(memo),
			n = Number(kept);
		if (kept !== null && Number.isInteger(n) && n >= 0 && n < budgets.length)
			return n;
	} catch {}
	return modestCard() ? budgets.length - 1 : 0;
}
export function remember(step: number) {
	try {
		localStorage.setItem(memo, String(step));
	} catch {}
}
/** Forgets what was learned about this computer's speed. */
export function forgetDetail() {
	try {
		localStorage.removeItem(memo);
	} catch {}
}
/** True when shadows and lens effects should be left out from the start. */
export const plain = (low: boolean) => low || settled() === budgets.length - 1;
