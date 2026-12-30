import test from "node:test";
import assert from "node:assert/strict";
import {
	blankBook,
	confide,
	greet,
	introduce,
	reply,
	residents,
	validBook,
	witness,
} from "../packages/contracts/people.ts";
import {
	fleet,
	performance,
	stock,
	validMods,
} from "../packages/contracts/tuning.ts";
import { passable, walkable } from "../packages/contracts/city.ts";
import { outfits } from "../packages/contracts/avatars.ts";
const [meera] = residents,
	hour = 3600000;
const who = (name: string) => {
	const found = residents.find((r) => r.name === name);
	assert.ok(found, name);
	return found;
};
test("a resident remembers name, car, chai and a note after a reload", () => {
	let book = greet(blankBook(), meera, 1000, "Chiku").book;
	book = introduce(book, "Meera", "  Asha ");
	book = confide(book, "Meera", "I like\n blue");
	book = reply(book, meera, "chai", 2000).book;
	book = validBook(JSON.parse(JSON.stringify(book)));
	const { text, book: after } = greet(book, meera, 3 * hour, "Raja");
	for (const part of [
		"Asha",
		"Chiku",
		"Raja",
		"I like blue",
		"chai",
		"2 hours",
	])
		assert.ok(text.includes(part), `${part} in ${text}`);
	assert.equal(after.of.Meera.met, 2);
	assert.equal(greet(after, meera, 3 * hour + 5000).book.of.Meera.met, 2);
});
test("being hit is held against you until you apologise, and friends hear of it", () => {
	let book = greet(blankBook(), meera, 0).book;
	book = witness(book, "Meera", "hit", hour, "Comet GT");
	assert.match(greet(book, meera, 2 * hour).text, /knocked me down/);
	assert.match(reply(book, meera, "tip", 2 * hour).text, /apology/);
	const friend = residents.find((r) => r.friend === "Meera");
	assert.ok(friend);
	assert.match(greet(book, friend, 2 * hour).text, /Meera says you drive/);
	book = reply(book, meera, "sorry", 2 * hour).book;
	assert.doesNotMatch(greet(book, meera, 9 * hour).text, /knocked/);
	assert.equal(reply(book, meera, "tip", 0).text, meera.tip);
});
test("names travel between friends but not to strangers", () => {
	const book = introduce(blankBook(), "Meera", "Asha");
	assert.match(greet(book, who("Farah"), 0).text, /Asha.*Meera told me/);
	assert.doesNotMatch(greet(book, who("Arjun"), 0).text, /Asha/);
});
test("damaged saves are cleaned", () => {
	assert.deepEqual(validBook("x"), blankBook());
	const book = validBook({
		name: 4,
		of: { Meera: { met: "a", past: [null, 3] }, Nobody: {} },
	});
	assert.deepEqual(Object.keys(book.of), ["Meera"]);
	assert.equal(greet(book, meera, 5).book.of.Meera.met, 1);
	assert.deepEqual(validMods({ paint: "red", engine: 9, wing: 2 }, 1), {
		...stock(1),
		wing: 2,
	});
});
test("residents and cars stand where they can be reached", () => {
	assert.equal(new Set(residents.map((r) => r.name)).size, residents.length);
	for (const r of residents) {
		assert.ok(
			residents.some((o) => o.name === r.friend && o !== r),
			r.name,
		);
		assert.ok(outfits[r.look]);
		if (r.post)
			for (const s of [-0.5, 0, 0.5])
				assert.ok(walkable(r.post[0] + s * (r.beat ?? 0), r.post[1]), r.name);
	}
	for (const c of fleet) assert.ok(passable(c.spot[0], c.spot[1], 1.2), c.name);
});
test("parts change how a car drives", () => {
	const base = performance(2, stock(2)),
		race = performance(2, { ...stock(2), engine: 2, tyres: 1, nitro: 2 });
	assert.ok(race.top > base.top && race.push > base.push);
	assert.ok(race.grip > base.grip && race.tank > base.tank);
	assert.equal(performance(2, { ...stock(2), nitro: 0 }).tank, 0);
});
