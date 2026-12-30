import * as B from "babylonjs";

const MARKS = 420;
/** Tyre marks, tyre smoke and engine smoke for the car being driven. */
export function effects(scene: B.Scene, low: boolean) {
	const puff = new B.DynamicTexture("puff", 64, scene, true),
		c = puff.getContext() as CanvasRenderingContext2D,
		g = c.createRadialGradient(32, 32, 0, 32, 32, 31);
	g.addColorStop(0, "rgba(255,255,255,.75)");
	g.addColorStop(0.5, "rgba(255,255,255,.28)");
	g.addColorStop(1, "rgba(255,255,255,0)");
	c.fillStyle = g;
	c.fillRect(0, 0, 64, 64);
	puff.update();
	puff.hasAlpha = true;
	const cloud = (count: number, tone: number, life: number, size: number) => {
		const s = new B.ParticleSystem("smoke", low ? count / 2 : count, scene);
		s.particleTexture = puff;
		s.emitter = new B.Vector3();
		s.blendMode = B.ParticleSystem.BLENDMODE_STANDARD;
		s.color1 = new B.Color4(tone, tone, tone, 0.34);
		s.color2 = new B.Color4(tone * 0.8, tone * 0.8, tone * 0.8, 0.2);
		s.colorDead = new B.Color4(tone, tone, tone, 0);
		s.minLifeTime = life * 0.6;
		s.maxLifeTime = life;
		s.minSize = size * 0.5;
		s.maxSize = size;
		s.addSizeGradient(0, size * 0.4);
		s.addSizeGradient(1, size * 2.6);
		s.minEmitPower = 0.3;
		s.maxEmitPower = 1;
		s.direction1 = new B.Vector3(-0.5, 0.6, -0.5);
		s.direction2 = new B.Vector3(0.5, 1.6, 0.5);
		s.gravity = new B.Vector3(0.3, 0.5, 0);
		s.updateSpeed = 1 / 60;
		s.emitRate = 0;
		return s;
	};
	const tyre = cloud(160, 0.82, 1.3, 0.75),
		engine = cloud(90, 0.12, 1.9, 0.6);
	tyre.minEmitBox = new B.Vector3(-0.9, 0, -0.2);
	tyre.maxEmitBox = new B.Vector3(0.9, 0.1, 0.2);
	const at = new Float32Array(MARKS * 12),
		shade = new Float32Array(MARKS * 16),
		index: number[] = [];
	for (let k = 0; k < MARKS; k++) {
		const v = k * 4;
		index.push(v, v + 1, v + 2, v, v + 2, v + 3);
	}
	const marks = new B.Mesh("no-shadow tyre marks", scene),
		data = new B.VertexData();
	data.positions = at;
	data.colors = shade;
	data.normals = new Float32Array(MARKS * 12)
		.fill(0)
		.map((_, i) => (i % 3 === 1 ? 1 : 0));
	data.indices = index;
	data.applyToMesh(marks, true);
	const rubber = new B.StandardMaterial("tyre marks", scene);
	rubber.diffuseColor = rubber.specularColor = B.Color3.Black();
	rubber.disableLighting = true;
	rubber.zOffset = -1;
	rubber.backFaceCulling = false;
	marks.material = rubber;
	marks.hasVertexAlpha = true;
	marks.isPickable = false;
	marks.alwaysSelectAsActiveMesh = true;
	marks.setEnabled(false);
	let used = 0;
	const last: (number[] | undefined)[] = [undefined, undefined];
	return {
		update(
			root: B.TransformNode | undefined,
			slip: number,
			health: number,
			hard: boolean,
		) {
			const skid = root && hard ? slip : 0;
			tyre.emitRate = skid > 0.18 ? 25 + 110 * skid : 0;
			engine.emitRate = root && health < 0.45 ? 12 + 45 * (0.45 - health) : 0;
			if (tyre.emitRate && !tyre.isStarted()) tyre.start();
			if (engine.emitRate && !engine.isStarted()) engine.start();
			if (!root) {
				last[0] = last[1] = undefined;
				return;
			}
			const s = Math.sin(root.rotation.y),
				q = Math.cos(root.rotation.y),
				{ x, y, z } = root.position;
			(tyre.emitter as B.Vector3).set(x - s * 1.4, y + 0.12, z - q * 1.4);
			(engine.emitter as B.Vector3).set(x + s * 1.5, y + 0.95, z + q * 1.5);
			for (const k of [0, 1]) {
				const e = k ? 0.78 : -0.78,
					p = [x - s * 1.35 + q * e, y + 0.035, z - q * 1.35 - s * e],
					from = last[k];
				if (skid < 0.12) {
					last[k] = undefined;
					continue;
				}
				if (!from) {
					last[k] = p;
					continue;
				}
				const dx = p[0] - from[0],
					dz = p[2] - from[2],
					l = Math.hypot(dx, dz);
				if (l < 0.3) continue;
				last[k] = p;
				if (l > 4) continue;
				const nx = (dz / l) * 0.1,
					nz = (-dx / l) * 0.1,
					v = used * 12;
				at.set(
					[
						from[0] - nx,
						from[1],
						from[2] - nz,
						from[0] + nx,
						from[1],
						from[2] + nz,
						p[0] + nx,
						p[1],
						p[2] + nz,
						p[0] - nx,
						p[1],
						p[2] - nz,
					],
					v,
				);
				for (let j = 0; j < 4; j++)
					shade[used * 16 + j * 4 + 3] = Math.min(0.6, 0.18 + skid * 0.5);
				used = (used + 1) % MARKS;
				marks.setEnabled(true);
				marks.updateVerticesData("position", at);
				marks.updateVerticesData("color", shade);
			}
		},
	};
}
