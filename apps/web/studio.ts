import type { Photo } from "./photo";
import * as B from "babylonjs";
import { rig } from "./actors";
export function studio(
	canvas: HTMLCanvasElement,
	id: number,
	done: (ok: boolean) => void,
	photo?: Photo,
) {
	const engine = new B.Engine(canvas, true, { preserveDrawingBuffer: true });
	const scene = new B.Scene(engine);
	scene.clearColor = new B.Color4(0.085, 0.16, 0.19, 1);
	const camera = new B.FreeCamera(
		"portrait",
		new B.Vector3(0, 1.55, 1.3),
		scene,
	);
	camera.minZ = 0.02;
	camera.fov = 0.57;
	const fill = new B.HemisphericLight("fill", new B.Vector3(0, 1, 1), scene);
	fill.intensity = 0.95;
	fill.groundColor = B.Color3.FromHexString("#9599a2");
	const key = new B.DirectionalLight(
		"key",
		new B.Vector3(0.74, -0.48, -1),
		scene,
	);
	key.intensity = 1.18;
	const rim = new B.DirectionalLight(
		"rim",
		new B.Vector3(-0.5, -0.25, 1),
		scene,
	);
	rim.diffuse = B.Color3.FromHexString("#ffdca6");
	rim.intensity = 1.25;
	const root = new B.TransformNode("actor", scene);
	root.rotation.y = 0.17;
	let walk = false,
		near = true;
	const height = [
		1.8, 1.65, 1.77, 1.69, 1.83, 1.67, 1.74, 1.73, 1.77, 1.64, 1.8, 1.71,
	][id];
	function frame() {
		const y = near ? height - 0.225 : height * 0.51;
		camera.position.set(0, y, near ? 0.88 : 4.1);
		camera.setTarget(new B.Vector3(0, y, 0));
	}
	frame();
	canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
	canvas.onpointermove = (e) => {
		if (e.buttons === 1) root.rotation.y -= e.movementX * 0.012;
	};
	const resize = () => engine.resize();
	window.addEventListener("resize", resize);
	rig(scene, root, id, photo)
		.then((actor) => {
			if (!actor) return;
			engine.runRenderLoop(() => {
				actor.play(walk);
				scene.render();
			});
			scene.executeWhenReady(() => {
				if (!scene.isDisposed) done(true);
			});
		})
		.catch((e) => {
			if (!scene.isDisposed) {
				console.error(e);
				done(false);
			}
		});
	return {
		mode: (close: boolean, moving: boolean) => {
			walk = moving;
			near = close;
			frame();
		},
		dispose: () => {
			window.removeEventListener("resize", resize);
			engine.dispose();
		},
	};
}
