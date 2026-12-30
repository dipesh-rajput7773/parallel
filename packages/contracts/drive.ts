/** Car handling with tyres that can slide. Distances in metres, angles in radians. */
export type Motion = {
	/** Speed along the car and to its right. */
	speed: number;
	slide: number;
	/** Turning rate, and steering from -1 to 1. */
	spin: number;
	steer: number;
};
export type Controls = {
	throttle: number;
	turn: number;
	hand: boolean;
	boost: boolean;
};
export type Rating = { top: number; push: number; grip: number; rough: number };
export const parked = (): Motion => ({ speed: 0, slide: 0, spin: 0, steer: 0 });
const FRONT = 1.3,
	REAR = 1.4,
	TWIST = 1.75;
/** Tyre force as a share of grip: rises quickly, then falls once sliding. */
const tyre = (slip: number) => Math.sin(1.5 * Math.atan(8.5 * slip));
export const lock = (speed: number) => 0.6 / (1 + (speed * speed) / 210);
/** Advances the car and returns how far it turned and how much its tyres slip. */
export function roll(
	m: Motion,
	c: Controls,
	r: Rating,
	dt: number,
	rough = false,
	health = 1,
) {
	const steps = Math.max(1, Math.ceil(dt / 0.006)),
		h = dt / steps;
	let turned = 0;
	m.steer += (c.turn - m.steer) * (1 - Math.exp(-dt * (c.turn ? 5.5 : 9)));
	const top =
			r.top *
			(rough ? 1 - 0.5 * r.rough : 1) *
			(c.boost ? 1.32 : 1) *
			(0.35 + 0.65 * health),
		grip = 9.81 * 1.04 * r.grip * (rough ? 0.68 : 1);
	const braking = c.throttle * m.speed < 0;
	for (let i = 0; i < steps; i++) {
		const pace = Math.abs(m.speed);
		const drive = braking
			? Math.min(17, grip * 1.25)
			: 8.5 *
				r.push *
				(0.45 + 0.55 * health) *
				(c.boost ? 2.1 : 1) *
				Math.max(-1, 1 - pace / (c.throttle < 0 ? 9 : top));
		let ahead = c.throttle * drive;
		// Drag and rolling resistance, more with the engine off or handbrake on.
		ahead -= m.speed * (c.hand ? 0.55 : c.throttle ? 0.02 : 0.42);
		if (c.hand) ahead -= Math.sign(m.speed) * Math.min(6.5, pace * 3);
		const angle = m.steer * lock(m.speed);
		// Below walking pace the tyres simply roll where they point.
		const rolling = Math.max(0, Math.min(1, (pace - 2) / 4));
		const way = Math.sign(m.speed) || 1;
		const front =
				-(grip / 2) *
				tyre(Math.atan2(m.slide + FRONT * m.spin, pace + 0.5) - angle * way),
			// Power and the handbrake both use up grip at the back.
			spare = c.hand
				? 0.42
				: 1 -
					(braking ? 0.1 : 0.13 * Math.abs(c.throttle) * (c.boost ? 1.7 : 1)),
			back =
				-(grip / 2) *
				1.08 *
				spare *
				tyre(Math.atan2(m.slide - REAR * m.spin, pace + 0.5));
		const side = front * Math.cos(angle) + back - m.speed * m.spin,
			twist =
				(FRONT * front * Math.cos(angle) - REAR * back) / TWIST - m.spin * 0.9;
		const simple = (m.speed * Math.tan(angle)) / (FRONT + REAR);
		m.speed += (ahead + m.slide * m.spin * rolling) * h;
		m.slide += side * rolling * h;
		m.spin += twist * rolling * h;
		const settle = 1 - Math.exp(-h * 14 * (1 - rolling));
		m.slide -= m.slide * settle;
		m.spin += (simple - m.spin) * settle;
		m.spin = Math.max(-2.6, Math.min(2.6, m.spin));
		turned += m.spin * h;
	}
	if (!c.throttle && Math.abs(m.speed) < 0.12) m.speed = 0;
	m.speed = Math.max(-8, Math.min(80, m.speed));
	return {
		turned,
		/** Zero while gripping, one when fully sideways. */
		slip: Math.min(
			1,
			Math.max(0, Math.abs(m.slide) - 1.1) / 5 +
				(c.hand && Math.abs(m.speed) > 5 ? 0.25 : 0),
		),
	};
}
/** Condition runs from 1 for sound to 0 for wrecked or unconscious. */
export const crash = (condition: number, force: number) =>
	Math.max(0, condition - Math.max(0, force - 3.5) ** 1.25 * 0.011);
export const hurt = (condition: number, force: number) =>
	Math.max(0, condition - Math.max(0, force - 2.5) ** 1.2 * 0.022);
