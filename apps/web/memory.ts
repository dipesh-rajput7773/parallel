import {
	type Book,
	type Happening,
	validBook,
	witness,
} from "../../packages/contracts/people.ts";
import {
	fleet,
	type Mods,
	validMods,
} from "../../packages/contracts/tuning.ts";
const people = "people-v1",
	garage = "garage-v1";
function read(key: string): unknown {
	try {
		return JSON.parse(localStorage.getItem(key) ?? "null");
	} catch {
		return null;
	}
}
function write(key: string, value: unknown) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {}
}
let book: Book | undefined, mods: Mods[] | undefined;
/** What residents remember. Kept on this device only. */
export function memories() {
	book ??= validBook(read(people));
	return book;
}
export function remember(next: Book) {
	book = next;
	write(people, book);
}
export const happened = (who: string, kind: Happening["kind"], car: string) =>
	remember(witness(memories(), who, kind, Date.now(), car));
export function fittings() {
	if (!mods) {
		const saved = read(garage);
		mods = fleet.map((_, i) =>
			validMods(Array.isArray(saved) ? saved[i] : null, i),
		);
	}
	return mods;
}
export function fitted(car: number, next: Mods) {
	mods = fittings().map((m, i) => (i === car ? next : m));
	write(garage, mods);
}
export function forget() {
	book = mods = undefined;
	try {
		localStorage.removeItem(people);
		localStorage.removeItem(garage);
	} catch {}
}
