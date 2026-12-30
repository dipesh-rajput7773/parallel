import { goods, type Listing, listings } from "./market.ts";

/** Simulated shopkeeping. Every rupee here is play money with no value outside the game. */
export const FEE = 0.08;
/** Making or buying the item, as a share of its usual price. */
export const COST = 0.7;
export const GOLD = 500;
/** Seconds of play between chances of a sale. */
export const VISIT = 20;
export type Ledger = {
	sold: number;
	/** Rupees taken, the city's commission, and what was left after costs. */
	gross: number;
	fee: number;
	profit: number;
	gold: boolean;
};
export type Ledgers = Record<number, Ledger>;
const fresh = (): Ledger => ({
	sold: 0,
	gross: 0,
	fee: 0,
	profit: 0,
	gold: false,
});
export function validLedger(v: unknown): Ledger {
	const l = v as Partial<Ledger> | null,
		whole = (n: unknown, least = 0) =>
			Number.isSafeInteger(n) ? Math.max(least, n as number) : 0;
	if (!l || typeof l !== "object") return fresh();
	return {
		sold: whole(l.sold),
		gross: whole(l.gross),
		fee: whole(l.fee),
		profit: whole(l.profit, -9_999_999),
		gold: l.gold === true,
	};
}
/** What one sale brings in. A price below cost makes a loss. */
export function takings(p: Listing) {
	const gross = Math.round(p.paise / 100),
		fee = Math.round(gross * FEE),
		cost = Math.round(goods[p.unit][2] * COST);
	return { gross, fee, cost, profit: gross - fee - cost };
}
/** Chance that a visitor buys: likelier when cheap, never at 1.7 times the usual price. */
export function demand(p: Listing, gold = false) {
	if (p.stock < 1) return 0;
	const share = p.paise / 100 / goods[p.unit][2];
	return Math.max(0, Math.min(0.9, (1.7 - share) * 0.7 * (gold ? 1.25 : 1)));
}
/** One visitor looks in at one open shop. Rolls run from 0 up to 1. */
export function visitor(
	open: Listing[],
	books: Ledgers,
	pick: number,
	roll: number,
) {
	const stocked = open.filter((p) => p.stock > 0),
		p = stocked[Math.floor(pick * stocked.length)];
	if (!p) return;
	const old = validLedger(books[p.unit]);
	if (roll >= demand(p, old.gold)) return;
	const t = takings(p);
	return {
		listing: p,
		profit: t.profit,
		open: open.map((l) => (l === p ? { ...l, stock: l.stock - 1 } : l)),
		books: {
			...books,
			[p.unit]: {
				...old,
				sold: old.sold + 1,
				gross: old.gross + t.gross,
				fee: old.fee + t.fee,
				profit: old.profit + t.profit,
			},
		} as Ledgers,
	};
}
const key = "aangan-books-1";
export function ledgers(): Ledgers {
	const out: Ledgers = {};
	try {
		const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
		for (const [unit, l] of Object.entries(saved ?? {}))
			if (goods[Number(unit)]?.[0]) out[Number(unit)] = validLedger(l);
	} catch {}
	return out;
}
export function record(books: Ledgers) {
	localStorage.setItem(key, JSON.stringify(books));
}
/** Lets one visitor in and saves the result. Nothing changes if it cannot be saved. */
export function trade(pick = Math.random(), roll = Math.random()) {
	const before = listings();
	if (!before.length) return;
	const sale = visitor(before, ledgers(), pick, roll);
	if (!sale) return;
	try {
		localStorage.setItem("aangan-demo-1", JSON.stringify(sale.open));
		record(sale.books);
	} catch {
		return;
	}
	return sale;
}
