/** Play money. It has no value outside the game and cannot be bought or withdrawn. */
export const START = 200;
export const prices = { meal: 40, repair: 150 };
export const rewards = { circuit: 300, courier: 500, near: 15 };
export const validCash = (v: unknown) =>
	typeof v === "number" && Number.isFinite(v)
		? Math.max(0, Math.min(9_999_999, Math.floor(v)))
		: START;
/** What a finished slide pays, from the seconds it lasted and how far over it was. */
export const slidePay = (seconds: number, depth: number) =>
	seconds < 0.8 ? 0 : Math.min(200, Math.round((seconds * 22 * depth) / 5) * 5);
/** A repair is never refused for lack of money. */
export const bill = (cash: number, price: number) => Math.min(cash, price);
