const key = "sound-v1";
let on = true;
try {
	on = localStorage.getItem(key) !== "off";
} catch {}
let audio: AudioContext | undefined, master: GainNode | undefined;
export const audible = () => on;
export function setAudible(value: boolean) {
	on = value;
	try {
		localStorage.setItem(key, value ? "on" : "off");
	} catch {}
	if (audio && master)
		master.gain.setTargetAtTime(value ? 0.55 : 0, audio.currentTime, 0.05);
}
function open() {
	if (!audio) {
		audio = new AudioContext();
		master = audio.createGain();
		master.gain.value = on ? 0.55 : 0;
		master.connect(audio.destination);
		document.addEventListener("visibilitychange", () => {
			if (document.hidden) audio?.suspend();
			else audio?.resume();
		});
	}
	audio.resume().catch(() => {});
	return { audio, master: master as GainNode };
}
export type Place = "city" | "bazaar" | "terrace";
export type Motion = {
	speed?: number;
	throttle?: number;
	slip?: number;
	driving?: boolean;
	stride?: number;
	inside?: boolean;
	nitro?: number;
};
/** Synthesised ambience, engine and footsteps. No recordings are used. */
export function soundscape(place: Place) {
	const silent = {
		update: (_: Motion) => {},
		bump: (_: number) => {},
		horn() {},
		stop() {},
	};
	if (typeof AudioContext === "undefined") return silent;
	const { audio, master } = open();
	const out = audio.createGain();
	out.gain.value = 0;
	out.gain.setTargetAtTime(1, audio.currentTime, 0.8);
	out.connect(master);
	const hiss = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate),
		data = hiss.getChannelData(0);
	for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
	const running: AudioScheduledSourceNode[] = [];
	function wash(type: BiquadFilterType, hz: number, q: number, volume: number) {
		const source = audio.createBufferSource(),
			filter = audio.createBiquadFilter(),
			gain = audio.createGain();
		source.buffer = hiss;
		source.loop = true;
		filter.type = type;
		filter.frequency.value = hz;
		filter.Q.value = q;
		gain.gain.value = volume;
		source.connect(filter).connect(gain).connect(out);
		source.start();
		running.push(source);
		return { filter, gain };
	}
	const air = wash("lowpass", place === "city" ? 210 : 340, 0.3, 0.16),
		airLevel = air.gain.gain.value;
	if (place === "terrace") {
		const waves = wash("bandpass", 620, 0.5, 0.035),
			swell = audio.createOscillator(),
			depth = audio.createGain();
		swell.frequency.value = 0.13;
		depth.gain.value = 0.02;
		swell.connect(depth).connect(waves.gain.gain);
		swell.start();
		running.push(swell);
	}
	const tyres = wash("bandpass", 900, 0.6, 0),
		skid = wash("bandpass", 1900, 5, 0),
		jet = wash("bandpass", 1250, 0.7, 0);
	const tone = audio.createBiquadFilter(),
		motor = audio.createGain();
	tone.type = "lowpass";
	tone.frequency.value = 300;
	motor.gain.value = 0;
	tone.connect(motor).connect(out);
	const cylinders = [1, 0.5, 1.5].map((ratio, i) => {
		const o = audio.createOscillator(),
			g = audio.createGain();
		o.type = i ? "triangle" : "sawtooth";
		o.frequency.value = 45 * ratio;
		g.gain.value = [0.35, 0.7, 0.2][i];
		o.connect(g).connect(tone);
		o.start();
		running.push(o);
		return { o, ratio };
	});
	function burst(hz: number, volume: number, length: number) {
		const source = audio.createBufferSource(),
			filter = audio.createBiquadFilter(),
			gain = audio.createGain(),
			now = audio.currentTime;
		source.buffer = hiss;
		filter.type = "lowpass";
		filter.frequency.value = hz;
		gain.gain.setValueAtTime(volume, now);
		gain.gain.exponentialRampToValueAtTime(0.001, now + length);
		source.connect(filter).connect(gain).connect(out);
		source.start(now, Math.random() * 2, length);
	}
	function bird() {
		if (audio.state !== "running") return;
		const pitch = 2500 + Math.random() * 1500,
			pan = audio.createStereoPanner();
		pan.pan.value = Math.random() * 1.6 - 0.8;
		pan.connect(out);
		for (let i = 0; i < 2 + Math.random() * 4; i++) {
			const t = audio.currentTime + i * 0.13,
				o = audio.createOscillator(),
				g = audio.createGain();
			o.frequency.setValueAtTime(pitch, t);
			o.frequency.exponentialRampToValueAtTime(pitch * 1.35, t + 0.05);
			o.frequency.exponentialRampToValueAtTime(pitch * 0.9, t + 0.1);
			g.gain.setValueAtTime(0, t);
			g.gain.linearRampToValueAtTime(0.018, t + 0.02);
			g.gain.linearRampToValueAtTime(0, t + 0.1);
			o.connect(g).connect(pan);
			o.start(t);
			o.stop(t + 0.12);
		}
	}
	let inside = false;
	const birds = setInterval(
		() => {
			if (!inside && Math.random() < 0.6) bird();
		},
		place === "city" ? 6500 : 3200,
	);
	let steps = 0;
	return {
		update(m: Motion) {
			const now = audio.currentTime,
				speed = Math.abs(m.speed ?? 0),
				throttle = Math.abs(m.throttle ?? 0);
			inside = !!m.inside;
			air.gain.gain.setTargetAtTime(inside ? 0.04 : airLevel, now, 0.3);
			// Four ratios give the rise and drop of a gearbox.
			const gear = [7, 13, 20, 30, 43].filter((v) => speed >= v).length,
				low = [0, 7, 13, 20, 30, 43][gear],
				span = [7, 6, 7, 10, 13, 20][gear];
			const revs = 44 + (gear ? 26 : 0) + ((speed - low) / span) * 62;
			for (const { o, ratio } of cylinders)
				o.frequency.setTargetAtTime(revs * ratio, now, 0.07);
			tone.frequency.setTargetAtTime(
				210 + throttle * 420 + speed * 14,
				now,
				0.1,
			);
			motor.gain.setTargetAtTime(
				m.driving ? 0.07 + throttle * 0.07 : 0,
				now,
				0.12,
			);
			tyres.gain.gain.setTargetAtTime(
				m.driving ? Math.min(0.07, speed * 0.0028) : 0,
				now,
				0.15,
			);
			skid.gain.gain.setTargetAtTime(
				m.driving ? Math.min(0.09, m.slip ?? 0) : 0,
				now,
				0.05,
			);
			jet.gain.gain.setTargetAtTime(m.nitro ? 0.2 : 0, now, 0.06);
			jet.filter.frequency.setTargetAtTime(m.nitro ? 1900 : 700, now, 0.35);
			const stride = m.stride ?? 0;
			if (Math.floor(stride) !== steps) {
				steps = Math.floor(stride);
				if (stride) burst(place === "terrace" ? 520 : 900, 0.12, 0.09);
			}
		},
		bump: (force: number) => burst(260, Math.min(0.7, force * 0.07), 0.28),
		horn() {
			const now = audio.currentTime;
			for (const hz of [392, 494]) {
				const o = audio.createOscillator(),
					g = audio.createGain();
				o.type = "square";
				o.frequency.value = hz;
				g.gain.setValueAtTime(0.012, now);
				g.gain.setTargetAtTime(0, now + 0.22, 0.03);
				o.connect(g).connect(out);
				o.start(now);
				o.stop(now + 0.45);
			}
		},
		stop() {
			clearInterval(birds);
			out.gain.setTargetAtTime(0, audio.currentTime, 0.08);
			setTimeout(() => {
				for (const node of running) node.stop();
				out.disconnect();
			}, 500);
		},
	};
}
