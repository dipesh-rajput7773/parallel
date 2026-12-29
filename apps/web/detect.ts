/// <reference types="vite/client" />
import { FaceDetector } from "@mediapipe/tasks-vision";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";

export async function detect(input: HTMLCanvasElement) {
	const detector = await FaceDetector.createFromOptions(
		{ wasmLoaderPath, wasmBinaryPath },
		{
			baseOptions: { modelAssetPath: "/people/blaze_face_short_range.tflite" },
			minDetectionConfidence: 0.6,
		},
	);
	try {
		const { detections } = detector.detect(input);
		if (detections.length !== 1) return [];
		const points = detections[0].keypoints;
		return [...points.slice(0, 2).sort((a, b) => a.x - b.x), points[3]].map(
			(p) => ({ x: p.x, y: p.y }),
		);
	} finally {
		detector.close();
	}
}
