import * as B from "babylonjs";
import "babylonjs-loaders";
import { outfits } from "../../packages/contracts/avatars.ts";
const pools = new WeakMap<B.Scene, Map<number, Promise<B.AssetContainer>>>();
let faces: Promise<HTMLImageElement> | undefined;
function atlas() {
	if (!faces)
		faces = new Promise((resolve, reject) => {
			const img = new Image();
			img.onload = () => resolve(img);
			img.onerror = reject;
			img.src = "/people/portraits.png";
		});
	return faces;
}
async function source(scene: B.Scene, id: number) {
	const pack = await B.LoadAssetContainerAsync(
		`/people/${outfits[id]}.glb`,
		scene,
	);
	if (scene.isDisposed) return pack;
	const skin = pack.materials.find((m) => m.name.startsWith("Skin_"));
	const face = pack.materials.find((m) => m.name.startsWith("Face_"));
	if (face instanceof B.PBRMaterial && skin instanceof B.PBRMaterial) {
		try {
			const image = await atlas();
			if (scene.isDisposed) return pack;
			const tex = new B.DynamicTexture(
				"face",
				{ width: 1024, height: 512 },
				scene,
				true,
				B.Texture.TRILINEAR_SAMPLINGMODE,
			);
			const ctx = tex.getContext() as CanvasRenderingContext2D;
			const tile = image.width / 3;
			const x = (id % 3) * tile,
				y = (Math.floor(id / 3) * image.height) / 4;
			// Sample a cheek so the ears, neck and face share the same complexion.
			ctx.drawImage(
				image,
				x + tile * 0.08,
				y + tile * 0.44,
				16,
				16,
				0,
				0,
				1,
				1,
			);
			const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
			const base = B.Color3.FromInts(r, g, b);
			skin.albedoColor = base.toLinearSpace();
			skin.roughness = 0.86;
			const tone = base.toHexString();
			ctx.fillStyle = tone;
			ctx.fillRect(0, 0, 1024, 512);
			// Keep the pupils and lip line aligned with the pack's cylindrical UV layout.
			// Extend the skin beyond the front UV patch before feathering into the neck.
			ctx.save();
			ctx.translate(512, 315);
			ctx.scale(131, 119);
			// Clamp to the outer skin pixels so features never repeat on the forehead or jaw.
			ctx.drawImage(image, x + 2, y + 2, tile - 4, tile - 4, -1, -1, 2, 2);
			ctx.drawImage(image, x + 2, y + 2, tile - 4, 2, -1, -1.36, 2, 0.36);
			ctx.drawImage(image, x + 2, y + tile - 4, tile - 4, 2, -1, 1, 2, 0.36);
			ctx.drawImage(image, x + 2, y + 2, 2, tile - 4, -1.36, -1, 0.36, 2);
			ctx.drawImage(image, x + tile - 4, y + 2, 2, tile - 4, 1, -1, 0.36, 2);
			ctx.scale(1.32, 1.34);
			const fade = ctx.createRadialGradient(0, 0, 0.6, 0, 0, 1);
			fade.addColorStop(0, `${tone}00`);
			fade.addColorStop(1, tone);
			ctx.fillStyle = fade;
			ctx.fillRect(-3, -3, 6, 6);
			ctx.restore();
			tex.update(false);
			face.albedoTexture = tex;
			face.roughness = 0.87;
			for (const mesh of pack.meshes) {
				if (mesh.material === skin || mesh.material?.name.startsWith("Hair_")) {
					const vertices = mesh.getVerticesData("position")?.slice();
					if (!vertices) continue;
					let top = 0;
					for (let i = 1; i < vertices.length; i += 3)
						top = Math.max(top, vertices[i]);
					for (let i = 0; i < vertices.length; i += 3) {
						const depth = top - vertices[i + 1];
						if (mesh.material === skin) {
							if (depth > 0.09 && depth < 0.22 && Math.abs(vertices[i]) < 0.08)
								vertices[i] *= 0.86;
						} else if (depth < 0.12 && id !== 2) {
							const volume = Math.max(0, 1 - depth / 0.12);
							vertices[i + 1] +=
								(0.024 + 0.009 * Math.sin(vertices[i] * 48 + id)) * volume;
							vertices[i] += 0.014 * volume;
							vertices[i + 2] *= 1 + volume * 0.14;
						}
					}
					mesh.setVerticesData("position", vertices);
					continue;
				}
				if (mesh.material !== face) continue;
				const pos = mesh.getVerticesData("position")?.slice();
				const uv = mesh.getVerticesData("uv");
				const indices = mesh.getIndices();
				if (!pos || !uv || !indices) continue;
				for (let j = 0; j < pos.length / 3; j++) {
					const u = Math.abs(uv[2 * j] - 0.5),
						v = uv[2 * j + 1];
					const profile = (a: number, b: number, w: number, h: number) =>
						Math.exp(-(((u - a) / w) ** 2 + ((v - b) / h) ** 2));
					pos[3 * j] *= 1 + 0.18 * profile(0.14, 0.84, 0.17, 0.14);
					pos[3 * j + 1] += 0.012 * profile(0, 1, 0.8, 0.108);
					pos[3 * j + 2] +=
						0.012 * profile(0, 0.64, 0.027, 0.07) -
						0.006 * profile(0.065, 0.49, 0.04, 0.038) +
						0.007 * profile(0.104, 0.6, 0.056, 0.09) +
						0.014 * profile(0, 0.88, 0.12, 0.09);
				}
				const normals: number[] = [];
				B.VertexData.ComputeNormals(pos, indices, normals, {
					useRightHandedSystem: true,
				});
				mesh.setVerticesData("position", pos);
				mesh.setVerticesData("normal", normals);
			}
		} catch {
			console.warn("Using the original face material");
		}
	}
	return pack;
}
export async function rig(scene: B.Scene, parent: B.TransformNode, id: number) {
	let pool = pools.get(scene);
	if (!pool) {
		pool = new Map();
		pools.set(scene, pool);
	}
	let task = pool.get(id);
	if (!task) {
		task = source(scene, id);
		pool.set(id, task);
	}
	const pack = await task;
	if (scene.isDisposed || parent.isDisposed()) return;
	const instance = pack.instantiateModelsToScene((n) => n, false, {
		doNotInstantiate: true,
	});
	for (const root of instance.rootNodes) root.parent = parent;
	const nodes = new Map(
		instance.rootNodes
			.flatMap((n) => n.getDescendants())
			.map((n) => [n.name, n]),
	);
	let seated = false,
		wave = false,
		active = "";
	function play(walk: boolean, sit = false, hello = false, run = false) {
		if (seated && !sit) {
			bend("LowerLeg_L", 0);
			bend("LowerLeg_R", 0);
		}
		seated = sit;
		wave = hello;
		const name = walk && !sit ? (run ? "Run" : "Walk") : "Idle";
		if (active === name) return;
		active = name;
		for (const clip of instance.animationGroups) {
			if (clip.name === name) clip.start(true);
			else clip.stop();
		}
	}
	play(false);
	function bend(name: string, x: number, z = 0) {
		const joint = nodes.get(name);
		if (joint instanceof B.TransformNode)
			joint.rotationQuaternion = B.Quaternion.FromEulerAngles(x, 0, z);
	}
	const neck = nodes.get("Neck");
	if (neck instanceof B.TransformNode) neck.position.y -= 0.032;
	const obs = scene.onAfterAnimationsObservable.add(() => {
		if (seated) {
			const hips = nodes.get("Hips");
			if (hips instanceof B.TransformNode) hips.position.y = 0.54;
			for (const side of ["L", "R"]) {
				bend(`UpperLeg_${side}`, -1.52);
				bend(`LowerLeg_${side}`, 1.54);
				bend(`UpperArm_${side}`, -0.42, side === "L" ? -0.57 : 0.57);
				bend(`LowerArm_${side}`, -0.86);
			}
		}
		if (wave) {
			bend("UpperArm_L", 0, 1.62);
			bend("LowerArm_L", 0, 0.83 + Math.sin(performance.now() / 125) * 0.27);
		}
	});
	return {
		play,
		dispose: () => {
			scene.onAfterAnimationsObservable.remove(obs);
			instance.dispose();
		},
	};
}
