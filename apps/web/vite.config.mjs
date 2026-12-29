import { install } from "../game-server/rooms.mjs";
export default {
	plugins: [
		{
			name: "private-cafes",
			configureServer: install,
			configurePreviewServer: install,
		},
	],
};
