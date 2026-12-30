/**
 * Residents and what they remember about the guest. Everything is chosen by
 * rules from facts that happened in the city, and stays on this device.
 */
export type Resident = {
	name: string;
	role: string;
	/** Index into the avatar list. */
	look: number;
	manner: "warm" | "dry" | "lively";
	friend: string;
	about: string;
	tip: string;
	/** Fixed place as [x, z, heading]. Without one, the resident walks the pavements. */
	post?: [number, number, number];
	/** Strolls this far along x, centred on the post. */
	beat?: number;
};
const person = (
	name: string,
	role: string,
	look: number,
	manner: Resident["manner"],
	friend: string,
	about: string,
	tip: string,
	post?: Resident["post"],
	beat?: number,
): Resident => ({
	name,
	role,
	look,
	manner,
	friend,
	about,
	tip,
	post,
	beat,
});
export const residents: Resident[] = [
	person(
		"Meera",
		"block printer",
		1,
		"warm",
		"Kabir",
		"I print cloth the way my grandmother did, one wooden block at a time. The indigo never fully washes off my hands.",
		"Rose Bazaar has the best pottery in town. It is the red building in the west.",
	),
	person(
		"Arjun",
		"bus driver",
		10,
		"dry",
		"Dev",
		"Twenty years on the city loop. I could drive it asleep, though people prefer that I do not.",
		"Traffic here keeps right and gives way to nobody in a hurry. Leave a gap.",
	),
	person(
		"Farah",
		"photographer",
		3,
		"lively",
		"Meera",
		"I am shooting every doorway in the city. Three hundred so far!",
		"The lake catches the light in the south-east. Take the south road, then go east.",
	),
	person(
		"Kabir",
		"carpenter",
		4,
		"warm",
		"Farah",
		"The doors on the old houses are mine. Teak, no nails.",
		"Your home is the pale house with the lamps by its door, just north-west of the first crossing.",
	),
	person(
		"Zoya",
		"engineering student",
		9,
		"lively",
		"Imran",
		"My final project is a suspension system. I count every pothole.",
		"Fit all-terrain tyres before you try the forest track. Road tyres waste your speed.",
	),
	person(
		"Dev",
		"newspaper seller",
		6,
		"dry",
		"Arjun",
		"I read everything before I sell it. That is the only perk.",
		"The airstrip is on the east road, past the ring highway. Nobody lands there these days.",
	),
	person(
		"Tara",
		"runner",
		1,
		"lively",
		"Zoya",
		"Ten kilometres before breakfast. The ring road is my long run.",
		"The ring highway joins all four roads. A full lap is about two and a half kilometres.",
	),
	person(
		"Imran",
		"architect",
		10,
		"dry",
		"Kabir",
		"I drew that tower. They built it upside down from what I wanted, and it looks better.",
		"Try the café squares at the corners of the city. Each one faces a landmark.",
	),
	person(
		"Lila",
		"music teacher",
		3,
		"warm",
		"Tara",
		"Listen near the fort in the evening. The walls hold a note.",
		"The fort is in the north-west. Drive right in through the south gate.",
	),
	person(
		"Sam",
		"food writer",
		4,
		"lively",
		"Lila",
		"I have eaten at every stall here twice. For research.",
		"Sit in a café square and order chai. You can meet other guests there.",
	),
	person(
		"Anya",
		"botanist",
		9,
		"warm",
		"Vikram",
		"Half the street trees are neem. The other half think they are.",
		"The forest lies south-west. Go slowly and the deer will not run.",
	),
	person(
		"Rohan",
		"courier",
		6,
		"dry",
		"Sam",
		"Five stops, no thanks. That is the job.",
		"Press M to try the courier run. It is my route.",
	),
	person(
		"Nisha",
		"tailor",
		1,
		"warm",
		"Meera",
		"Bring me a torn sleeve and I will tell you where you have been.",
		"The showrooms around the first crossing change their windows often.",
	),
	person(
		"Omar",
		"night watchman",
		10,
		"dry",
		"Rohan",
		"I sleep in the day. This is me sleepwalking.",
		"Press Shift while driving to use nitro. Not near me, please.",
	),
	person(
		"Iris",
		"sign painter",
		3,
		"lively",
		"Imran",
		"Every hand-lettered board on this street is mine. The crooked one too.",
		"The garage on the north road paints a car in the time it takes to say it.",
	),
	person(
		"Joel",
		"chess player",
		4,
		"dry",
		"Omar",
		"I have been losing to the same man for nine years. I am close.",
		"Space makes you jump. It has not helped my chess.",
	),
	person(
		"Ustad Bashir",
		"garage owner",
		6,
		"warm",
		"Zoya",
		"I have rebuilt engines older than this road. Bring me anything with wheels.",
		"Stop your car on my forecourt and press E. Parts are free, and so is the advice.",
		[12.6, 121, -1.9],
	),
	person(
		"Pinky",
		"mechanic",
		9,
		"lively",
		"Ustad Bashir",
		"Twin bottles, race engine, sport tyres. Trust me on this one!",
		"Nitro refills by itself. It fills faster while you slide.",
		[13, 135, -1.4],
	),
	person(
		"Vikram",
		"forest ranger",
		8,
		"warm",
		"Anya",
		"I know most of the deer here by their ears. They know me by my boots.",
		"Follow the earth track south from the west road. It comes out on the ring highway.",
		[-188, -9, 0.4],
	),
	person(
		"Gauri",
		"lake keeper",
		7,
		"warm",
		"Farah",
		"The water is lowest now. In the rains it reaches the reeds behind you.",
		"Walk all the way around the lake. The hills are best from the far side.",
		[193, -106, 0.2],
	),
	person(
		"Captain Rao",
		"retired pilot",
		6,
		"dry",
		"Dev",
		"I landed here in fog, once. Once is enough.",
		"Four hundred metres of clear tarmac. If you have nitro, this is where it belongs.",
		[419, 24, 1.2],
	),
	person(
		"Kamla",
		"dairy farmer",
		7,
		"warm",
		"Hari",
		"The brown cow is Lakshmi. She is in charge.",
		"Cattle wander near the villages. Slow down and they will step aside.",
		[172, 13, 2.8],
	),
	person(
		"Hari",
		"potter",
		2,
		"lively",
		"Kamla",
		"Good clay comes from the lake bed. Do not tell Gauri I said so.",
		"My pots end up in Rose Bazaar. Buy one and pretend you did not know.",
		[-13, 186, 1.6],
	),
	person(
		"Rukmini",
		"fort guide",
		11,
		"lively",
		"Lila",
		"Four towers, one gate and not a single ghost. I have asked.",
		"Climbing the hill in a small car takes a run-up. Start from the west road.",
		[-222, 178, 3.1],
	),
	person(
		"Bahadur",
		"mall guard",
		8,
		"dry",
		"Pallavi",
		"Nine hours a day I watch those doors. They have never once surprised me.",
		"Leave the car outside. The posts at the entrance are there for a reason.",
		[94.6, 66.4, -1.2],
	),
	person(
		"Pallavi",
		"shop assistant",
		3,
		"lively",
		"Bahadur",
		"Everything in the window was folded by me. Twice, because of the draught.",
		"The food court is at the far end on the left. It puts you right after a bad fall.",
		[97, 78.7, 3.14],
	),
	person(
		"Salim",
		"electronics salesman",
		10,
		"lively",
		"Pallavi",
		"That screen has more colours than the sunset outside. I have compared.",
		"Watch the sky from the roof of your loft and press T if you are impatient.",
		[115, 78.7, 3.14],
	),
	person(
		"Ishita",
		"grocer",
		1,
		"warm",
		"Salim",
		"Mangoes from the village, twice a week, if the road is kind.",
		"The dairy on the east road sells the freshest milk. Ask for Kamla.",
		[133, 45.3, 0],
	),
	person(
		"Aarav",
		"student",
		4,
		"lively",
		"Simran",
		"I came for one notebook. That was three hours ago.",
		"The pottery shop has the same catalogue as Rose Bazaar.",
		[110, 65.7, 0],
		22,
	),
	person(
		"Simran",
		"runner",
		9,
		"warm",
		"Aarav",
		"I do laps in here when it is too hot outside. Nobody has complained yet.",
		"Hold Shift to run. It works on foot everywhere, even in here.",
		[122, 58.2, 0],
		22,
	),
];
export type Happening = {
	kind: "hit" | "scare" | "stole" | "chai" | "sorry";
	at: number;
};
export type Memory = {
	/** Separate conversations, and when the last one was. */
	met: number;
	last: number;
	/** How they feel about the guest, from -5 to 5. */
	trust: number;
	/** Last car they saw the guest arrive in. */
	car: string;
	/** Something the guest asked them to remember. */
	note: string;
	past: Happening[];
};
export type Book = {
	/** The guest's name, once they have told somebody. */
	name: string;
	/** Who has heard the name directly. */
	knows: string[];
	of: Record<string, Memory>;
};
export const blankMemory = (): Memory => ({
	met: 0,
	last: 0,
	trust: 0,
	car: "",
	note: "",
	past: [],
});
export const blankBook = (): Book => ({ name: "", knows: [], of: {} });
export const recall = (book: Book, who: string) =>
	book.of[who] ?? blankMemory();
const clamp = (v: number) => Math.max(-5, Math.min(5, v));
export const tidy = (text: string, most: number) =>
	text.replace(/\s+/g, " ").trim().slice(0, most);
function update(book: Book, who: string, change: Partial<Memory>): Book {
	return {
		...book,
		of: { ...book.of, [who]: { ...recall(book, who), ...change } },
	};
}
/** Something happened between the guest and a resident. */
export function witness(
	book: Book,
	who: string,
	kind: Happening["kind"],
	at: number,
	car = "",
): Book {
	const m = recall(book, who);
	const weight = { hit: -3, stole: -3, scare: -1, chai: 1, sorry: 0 }[kind];
	// An apology only mends what is broken.
	const trust = kind === "sorry" ? Math.max(m.trust, 0) : m.trust + weight;
	return update(book, who, {
		trust: clamp(trust),
		car: car || m.car,
		past: [...m.past, { kind, at }].slice(-8),
	});
}
export function introduce(book: Book, who: string, name: string): Book {
	const clean = tidy(name, 24);
	if (!clean) return book;
	return {
		...book,
		name: clean,
		knows: [...new Set([...(book.name === clean ? book.knows : []), who])],
	};
}
export const confide = (book: Book, who: string, note: string) =>
	update(book, who, { note: tidy(note, 100) });
export function ago(ms: number) {
	const minutes = ms / 60000;
	if (minutes < 2) return "a moment ago";
	if (minutes < 60) return `${Math.floor(minutes)} minutes ago`;
	if (minutes < 120) return "an hour ago";
	if (minutes < 1440) return `${Math.floor(minutes / 60)} hours ago`;
	if (minutes < 2880) return "yesterday";
	return `${Math.floor(minutes / 1440)} days ago`;
}
/** Whether a wrong is still open: nothing since it has made up for it. */
export function grudge(m: Memory) {
	for (const { kind } of [...m.past].reverse()) {
		if (kind === "sorry") return "";
		if (kind === "hit" || kind === "scare" || kind === "stole") return kind;
	}
	return "";
}
/** Opening line and the memory of having met. A return within two minutes is the same visit. */
export function greet(book: Book, who: Resident, now: number, car = "") {
	const m = recall(book, who.name),
		known = book.knows.includes(who.name),
		heard =
			!known && book.name !== "" && book.knows.includes(who.friend)
				? book.name
				: "",
		call = known ? `, ${book.name}` : heard ? `, ${heard}` : "";
	const same = m.met > 0 && now - m.last < 120000;
	const lines: string[] = [];
	const wrong = grudge(m);
	if (wrong === "hit")
		lines.push(
			`You${call}! You knocked me down with your car. My back still hurts.`,
		);
	else if (wrong === "stole")
		lines.push(
			`You${call}! You pulled me out of my own car and drove off with it.`,
		);
	else if (wrong === "scare")
		lines.push(
			`Careful${call}. You nearly ran me over ${ago(now - (m.past.at(-1)?.at ?? now))}.`,
		);
	else if (same) lines.push(`Yes${call}?`);
	else if (!m.met) {
		lines.push(
			{
				warm: `Namaste${call}. I am ${who.name}, the ${who.role} here.`,
				dry: `${who.name}. ${who.role[0].toUpperCase()}${who.role.slice(1)}. You are new${call}.`,
				lively: `Hello${call}! I'm ${who.name}, ${/^[aeiou]/.test(who.role) ? "an" : "a"} ${who.role}. Good to see a new face!`,
			}[who.manner],
		);
		if (heard) lines.push(`${who.friend} told me your name.`);
	} else {
		lines.push(
			{
				warm: `Good to see you again${call}.`,
				dry: `Back again${call}.`,
				lively: `You're back${call}!`,
			}[who.manner],
			m.met === 1
				? `We met ${ago(now - m.last)}.`
				: `We last spoke ${ago(now - m.last)}. That makes ${m.met + 1} visits.`,
		);
		if (m.past.at(-1)?.kind === "chai")
			lines.push("Thank you again for the chai.");
	}
	if (!wrong && !same) {
		if (car && m.car && car !== m.car)
			lines.push(`Last time it was the ${m.car}. Today the ${car}?`);
		else if (car && m.car === car)
			lines.push(`Still driving the ${car}, I see.`);
		if (m.note)
			lines.push(`I have not forgotten what you told me: “${m.note}”`);
		const other = recall(book, who.friend);
		if (grudge(other) === "stole")
			lines.push(`${who.friend} wants that car back, you know.`);
		else if (grudge(other) === "hit")
			lines.push(`${who.friend} says you drive like a storm.`);
		else if (other.past.some((p) => p.kind === "chai"))
			lines.push(`${who.friend} says you bought the chai.`);
	}
	return {
		text: lines.join(" "),
		book: update(book, who.name, {
			met: same ? m.met : m.met + 1,
			last: now,
			car: car || m.car,
		}),
	};
}
export type Topic = "about" | "tip" | "chai" | "sorry" | "memory";
export function reply(book: Book, who: Resident, topic: Topic, now: number) {
	const m = recall(book, who.name);
	if (topic === "sorry") {
		const wrong = grudge(m);
		return {
			text: wrong
				? {
						warm: "It is all right. Please watch the road, that is all I ask.",
						dry: "Noted. The brake is the wide pedal.",
						lively: "Apology accepted! But you owe me a chai.",
					}[who.manner]
				: "For what? You have done nothing to me.",
			book: wrong ? witness(book, who.name, "sorry", now) : book,
		};
	}
	if (grudge(m) === "hit" || grudge(m) === "stole")
		return { text: "I would like an apology first.", book };
	if (topic === "about") return { text: who.about, book };
	if (topic === "tip") return { text: who.tip, book };
	if (topic === "chai") {
		const last = [...m.past].reverse().find((p) => p.kind === "chai");
		if (last && now - last.at < 600000)
			return { text: "I am still holding the last one!", book };
		return {
			text: {
				warm: "How kind. Extra ginger, just how I like it.",
				dry: "Chai. You may stay.",
				lively: "Chai! You are officially my favourite.",
			}[who.manner],
			book: witness(book, who.name, "chai", now),
		};
	}
	const facts = [
		`We have spoken ${m.met === 1 ? "once" : `${m.met} times`}.`,
		book.knows.includes(who.name)
			? `Your name is ${book.name}.`
			: "You never told me your name.",
	];
	if (m.car) facts.push(`You drive the ${m.car}.`);
	const count = (kind: Happening["kind"]) =>
		m.past.filter((p) => p.kind === kind).length;
	if (count("hit")) facts.push("You ran into me, and you said sorry.");
	if (count("stole")) facts.push("You took my car. I got over it, slowly.");
	if (count("chai")) facts.push("You brought me chai.");
	if (m.note) facts.push(`You asked me to remember: “${m.note}”`);
	return { text: facts.join(" "), book };
}
/** Reads a stored book, dropping anything that does not fit. */
export function validBook(value: unknown): Book {
	const out = blankBook();
	if (!value || typeof value !== "object") return out;
	const v = value as Record<string, unknown>;
	const names = residents.map((r) => r.name);
	if (typeof v.name === "string") out.name = tidy(v.name, 24);
	if (Array.isArray(v.knows) && out.name)
		out.knows = names.filter((n) => (v.knows as unknown[]).includes(n));
	const of = (v.of ?? {}) as Record<string, Partial<Memory> | undefined>;
	for (const n of names) {
		const m = of[n];
		if (!m || typeof m !== "object") continue;
		const number = (x: unknown) =>
			typeof x === "number" && Number.isFinite(x) ? x : 0;
		out.of[n] = {
			met: Math.max(0, Math.floor(number(m.met))),
			last: number(m.last),
			trust: clamp(number(m.trust)),
			car: typeof m.car === "string" ? tidy(m.car, 24) : "",
			note: typeof m.note === "string" ? tidy(m.note, 100) : "",
			past: (Array.isArray(m.past) ? m.past : [])
				.filter(
					(p) =>
						p &&
						["hit", "scare", "stole", "chai", "sorry"].includes(p.kind) &&
						Number.isFinite(p.at),
				)
				.map(({ kind, at }) => ({ kind, at }))
				.slice(-8),
		};
	}
	return out;
}
