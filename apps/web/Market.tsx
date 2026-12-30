import { useState } from "react";
import { units } from "../../packages/contracts/mall.ts";
import {
	goods,
	type Listing,
	listings,
	prefixes,
	quote,
	storeName,
	title,
	validListing,
} from "../../packages/contracts/market.ts";
import { money } from "../../packages/contracts/shop.ts";
import {
	demand,
	FEE,
	GOLD,
	ledgers,
	record,
	takings,
	validLedger,
} from "../../packages/contracts/trade.ts";
import { cash, earn } from "./memory";
import "./market.css";
export function Market({
	initial,
	back,
}: {
	initial: number;
	back: () => void;
}) {
	const [all, setAll] = useState(listings);
	function at(unit: number): Listing {
		return (
			all.find((p) => p.unit === unit) ?? {
				unit,
				brand: 0,
				stock: 5,
				paise: goods[unit][2] * 100,
			}
		);
	}
	const [p, set] = useState(() => at(initial)),
		[edit, editing] = useState(false),
		[n, count] = useState(1),
		[step, stage] = useState(0),
		[warning, warn] = useState(""),
		[books, rebook] = useState(ledgers);
	const book = validLedger(books[p.unit]),
		each = takings(p),
		rupees = (v: number) =>
			`${v < 0 ? "−" : ""}₹${Math.abs(v).toLocaleString("en-IN")}`;
	function gild() {
		if (cash() < GOLD) {
			warn(`A gold sign costs ₹${GOLD} of play money. You have ₹${cash()}.`);
			return;
		}
		const next = { ...books, [p.unit]: { ...book, gold: true } };
		try {
			record(next);
		} catch {
			warn("Storage unavailable. This demo needs local browser storage.");
			return;
		}
		earn(-GOLD);
		rebook(next);
		warn("Gold sign fitted. Look for it in the mall.");
	}
	const [item, variant, , icon] = goods[p.unit],
		active = all.some((l) => l.unit === p.unit),
		bill = quote(p, n);
	function persist(next: Listing[]) {
		try {
			localStorage.setItem("aangan-demo-1", JSON.stringify(next));
			setAll(next);
			warn("");
			return true;
		} catch {
			warn("Storage unavailable. This demo needs local browser storage.");
			return false;
		}
	}
	const seller = active || edit ? title(p) : units[p.unit].name;
	const steps = [
		"Checkout preview",
		"Simulated request",
		"Seller packed",
		"Courier collected",
		"Home delivery simulated",
	];
	return (
		<main className="market">
			<small>AANGAN MALL　 /　 LOCAL DEMO</small>
			<h2>City shops</h2>
			<p>
				Fictional sellers and products. No payment, order or delivery. Changes
				stay in this browser.
			</p>
			<div className="merch">
				<section>
					<label>
						Shop location
						<select
							disabled={step > 0}
							value={p.unit}
							onChange={(e) => {
								set(at(Number(e.target.value)));
								count(1);
								warn("");
							}}
						>
							{units.map(
								(u, i) =>
									goods[i][0] && (
										<option key={u.kind} value={i}>
											Unit {i + 1} · {storeName(i)}
										</option>
									),
							)}
						</select>
					</label>
					{!step && (
						<button
							type="button"
							onClick={() => {
								editing(!edit);
								set(at(p.unit));
								count(1);
								warn("");
							}}
						>
							{edit
								? "Cancel changes"
								: active
									? "Manage demo shop"
									: "Open a demo shop"}
						</button>
					)}
					{edit && (
						<form
							onSubmit={(e) => {
								e.preventDefault();
								if (!validListing(p)) {
									warn("Check the price and stock.");
									return;
								}
								if (persist([...all.filter((l) => l.unit !== p.unit), p])) {
									editing(false);
									warn("Shop open. Residents may buy while you play.");
								}
							}}
						>
							<label>
								Shop name
								<select
									value={p.brand}
									onChange={(e) => set({ ...p, brand: Number(e.target.value) })}
								>
									{prefixes.map((name, i) => (
										<option key={name} value={i}>
											{title({ ...p, brand: i })}
										</option>
									))}
								</select>
							</label>
							<label>
								Price in ₹
								<input
									type="number"
									min={1}
									max={100000}
									step={1}
									required
									value={p.paise / 100 || ""}
									onChange={(e) =>
										set({ ...p, paise: Number(e.target.value) * 100 })
									}
								/>
							</label>
							<label>
								Stock
								<input
									type="number"
									required
									min={0}
									max={999}
									value={Number.isFinite(p.stock) ? p.stock : ""}
									onChange={(e) => set({ ...p, stock: e.target.valueAsNumber })}
								/>
							</label>
							{validListing(p) && (
								<p>
									About {rupees(each.profit)} play money per sale after{" "}
									{FEE * 100}% commission and {rupees(each.cost)} cost.{" "}
									{demand({ ...p, stock: 1 }, book.gold)
										? `${Math.round(demand({ ...p, stock: 1 }, book.gold) * 100)}% of visitors buy at this price.`
										: "Nobody will buy at this price."}
								</p>
							)}
							<button type="submit">Publish locally</button>
						</form>
					)}
					{active && !edit && !step && (
						<div className="ledger">
							<h3>Your shop so far</h3>
							<p>
								{book.sold} sold · {rupees(book.gross)} sales
								<br />
								{FEE * 100}% commission {rupees(book.fee)}
								<br />
								<strong>You earned {rupees(book.profit)}</strong> of play money
							</p>
							{book.gold ? (
								<p>Gold sign fitted · more visitors buy</p>
							) : (
								<button type="button" onClick={gild}>
									Fit a gold sign · ₹{GOLD} play money
								</button>
							)}
						</div>
					)}
					<p role="status">{warning}</p>
					{step > 0 && (
						<>
							<h3>{steps[step]}</h3>
							<p>Demo destination · Sample Home, Jaipur</p>
							<ol>
								{steps.slice(1).map((s, i) => (
									<li key={s}>
										{step > i ? "✓ " : ""}
										{s}
									</li>
								))}
							</ol>
							{step < 4 ? (
								<button
									type="button"
									onClick={() => {
										if (step === 1) {
											const fresh = listings();
											const record = fresh.find((l) => l.unit === p.unit);
											if (
												(active && !record) ||
												(!active && record) ||
												(record &&
													(record.brand !== p.brand ||
														record.paise !== p.paise ||
														record.stock !== p.stock)) ||
												!bill
											) {
												warn(
													"Listing changed. Return to the shop and review it.",
												);
												return;
											}
											if (
												record &&
												!persist(
													fresh.map((l) =>
														l.unit === p.unit
															? { ...l, stock: l.stock - n }
															: l,
													),
												)
											)
												return;
										}
										stage(step + 1);
									}}
								>
									{
										[
											"",
											"Simulate packing",
											"Simulate pickup",
											"Simulate delivery",
										][step]
									}
								</button>
							) : (
								<p>Demo complete · No parcel will be sent.</p>
							)}
							<button
								type="button"
								onClick={() => {
									setAll(listings());
									set(
										listings().find((l) => l.unit === p.unit) ?? {
											unit: p.unit,
											brand: 0,
											stock: 5,
											paise: goods[p.unit][2] * 100,
										},
									);
									count(1);
									stage(0);
									warn("");
								}}
							>
								Return to shop
							</button>
						</>
					)}
				</section>
				<article>
					<small>
						{edit
							? "SELLER PREVIEW"
							: active
								? "LOCAL LISTING"
								: "SAMPLE LISTING"}{" "}
						· PHYSICAL
					</small>
					<h3>{seller}</h3>
					<div className="itemIcon">{icon}</div>
					<strong>{item}</strong>
					<p>
						{variant} · {money(p.paise)} each
					</p>
					{!edit && (
						<>
							<p>{p.stock} available in demo</p>
							{!step && p.stock > 0 && (
								<label>
									Quantity
									<input
										type="number"
										min={1}
										max={p.stock}
										value={n || ""}
										onChange={(e) => count(Number(e.target.value))}
									/>
								</label>
							)}
							{bill && (
								<>
									<p>
										Items {money(bill.subtotal)} · Shipping{" "}
										{money(bill.delivery)}
									</p>
									<h3>Total {money(bill.total)}</h3>
								</>
							)}
							{!step && (
								<button
									type="button"
									disabled={!bill}
									onClick={() => {
										warn("");
										stage(1);
									}}
								>
									{!p.stock ? "Out of stock" : "Preview home delivery"}
								</button>
							)}
						</>
					)}
				</article>
			</div>
			<button type="button" onClick={back}>
				Go back
			</button>
		</main>
	);
}
