/** Small rigid bodies: a box with position, spin and orientation. */
export type Quat = [number, number, number, number];
export type Solid = {
	at: number[];
	speed: number[];
	/** Angular velocity in radians a second, world axes. */
	spin: number[];
	turn: Quat;
	half: number[];
	asleep: boolean;
};
export const GRAVITY = 9.81;
export const solid = (at: number[], half: number[], yaw = 0): Solid => ({
	at: [...at],
	speed: [0, 0, 0],
	spin: [0, 0, 0],
	turn: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)],
	half,
	asleep: true,
});
export function rotate([x, y, z, w]: Quat, [a, b, c]: number[]) {
	const p = 2 * (y * c - z * b),
		q = 2 * (z * a - x * c),
		r = 2 * (x * b - y * a);
	return [
		a + w * p + y * r - z * q,
		b + w * q + z * p - x * r,
		c + w * r + x * q - y * p,
	];
}
const corners = [-1, 1].flatMap((x) =>
	[-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z])),
);
const cross = (a: number[], b: number[]) => [
	a[1] * b[2] - a[2] * b[1],
	a[2] * b[0] - a[0] * b[2],
	a[0] * b[1] - a[1] * b[0],
];
function step(b: Solid, dt: number, floor: (x: number, z: number) => number) {
	const { at, speed, spin, half } = b;
	speed[1] -= GRAVITY * dt;
	for (let i = 0; i < 3; i++) at[i] += speed[i] * dt;
	const [x, y, z, w] = b.turn,
		[p, q, r] = spin;
	const next = [
		x + 0.5 * dt * (p * w + q * z - r * y),
		y + 0.5 * dt * (q * w + r * x - p * z),
		z + 0.5 * dt * (r * w + p * y - q * x),
		w - 0.5 * dt * (p * x + q * y + r * z),
	];
	const size = Math.hypot(...next);
	b.turn = next.map((v) => v / size) as Quat;
	const inertia = (half[0] ** 2 + half[1] ** 2 + half[2] ** 2) / 4.5;
	let deepest = 0;
	for (const c of corners) {
		const arm = rotate(
			b.turn,
			c.map((v, i) => v * half[i]),
		);
		const depth = floor(at[0] + arm[0], at[2] + arm[2]) - (at[1] + arm[1]);
		if (depth <= 0) continue;
		deepest = Math.max(deepest, depth);
		const slip = cross(spin, arm).map((v, i) => v + speed[i]);
		if (slip[1] >= 0) continue;
		// Bounce fades out at low speed so bodies can come to rest.
		const bounce = slip[1] < -1 ? 0.28 : 0;
		const up =
			(-(1 + bounce) * slip[1]) / (1 + (arm[0] ** 2 + arm[2] ** 2) / inertia);
		const slide = Math.hypot(slip[0], slip[2]),
			grip = Math.min(0.6 * up, slide / 2.5) / (slide || 1);
		const push = [-slip[0] * grip, up, -slip[2] * grip],
			twist = cross(arm, push);
		for (let i = 0; i < 3; i++) {
			speed[i] += push[i];
			spin[i] += twist[i] / inertia;
		}
	}
	at[1] += deepest;
	return deepest > 0;
}
/** Advances a body, letting it sleep once it has settled. */
export function tumble(
	b: Solid,
	dt: number,
	floor: (x: number, z: number) => number,
) {
	if (b.asleep) return;
	let resting = false;
	const steps = Math.max(1, Math.ceil(dt / 0.012));
	for (let i = 0; i < steps; i++)
		resting = step(b, dt / steps, floor) || resting;
	if (resting) {
		const drag = Math.exp(-1.6 * dt);
		for (let i = 0; i < 3; i++) {
			b.speed[i] *= drag;
			b.spin[i] *= drag;
		}
		if (Math.hypot(...b.speed) < 0.16 && Math.hypot(...b.spin) < 0.35)
			b.asleep = true;
	}
}
/** Strikes a body at its centre height with a velocity change and some spin. */
export function strike(b: Solid, push: number[]) {
	b.asleep = false;
	for (let i = 0; i < 3; i++) b.speed[i] += push[i];
	b.spin[0] += (push[2] * 0.9) / Math.max(0.3, b.half[1] * 2);
	b.spin[2] -= (push[0] * 0.9) / Math.max(0.3, b.half[1] * 2);
}
/** A person who can jump, be knocked over, slide and get up again. */
export type Stance = {
	/** Height above the ground and vertical speed. */
	lift: number;
	rise: number;
	/** Sideways speed while off balance. */
	push: number[];
	/** Seconds left on the ground, and how far over the body is from 0 to 1. */
	down: number;
	lean: number;
};
export const upright = (): Stance => ({
	lift: 0,
	rise: 0,
	push: [0, 0],
	down: 0,
	lean: 0,
});
export const grounded = (s: Stance) => s.lift <= 0 && s.rise <= 0;
export function jump(s: Stance) {
	if (grounded(s) && !s.down && s.lean < 0.2) s.rise = 4.3;
}
export function knock(s: Stance, x: number, z: number) {
	const force = Math.hypot(x, z);
	s.push = [x, z];
	s.rise = Math.min(5, 1 + force * 0.22);
	s.down = Math.min(3.2, 1.3 + force * 0.09);
}
/** Returns how far the body moved sideways. */
export function balance(s: Stance, dt: number) {
	const flying = !grounded(s);
	if (flying) {
		s.rise -= GRAVITY * dt;
		s.lift += s.rise * dt;
		if (s.lift <= 0) {
			s.lift = 0;
			s.rise = 0;
		}
	}
	const moved = [s.push[0] * dt, s.push[1] * dt];
	const speed = Math.hypot(...s.push);
	// Sliding friction only acts on the ground.
	const left = flying ? speed : Math.max(0, speed - 7.5 * dt);
	s.push = speed ? s.push.map((v) => (v * left) / speed) : [0, 0];
	if (s.down > 0) {
		s.lean = Math.min(1, s.lean + dt * 3.6);
		if (!flying && !left) s.down = Math.max(0, s.down - dt);
	} else s.lean = Math.max(0, s.lean - dt * 1.5);
	return moved;
}
