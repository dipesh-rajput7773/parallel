import { validLook } from "../../packages/contracts/avatars.ts";

let current: number | undefined;
try {
	const saved = JSON.parse(localStorage.getItem("pw-look") ?? "null");
	if (validLook(saved)) current = saved;
} catch {}
export function look() {
	return current;
}
export function chooseLook(id?: number) {
	current = id;
	try {
		if (id === undefined) localStorage.removeItem("pw-look");
		else localStorage.setItem("pw-look", String(id));
	} catch {}
}
