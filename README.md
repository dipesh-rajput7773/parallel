# Parallel World · City Drive and Rose Bazaar

Local desktop prototype based on [PRD v0.1](Parallel_World_PRD_v0.1.md). Use Node 24 and npm from the repository root.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Choose **Drive the city** for the experimental single-player mode. The fictional city combines four themed districts. Start in the red coupe and follow the mint circles. The blue car is across the starting line and the gold car is on the eastern road.

| Input | Action |
| --- | --- |
| WASD or arrows, Space | Drive or walk, brake |
| Mouse drag, F | Look around, enter or leave a car |
| M, R | Switch between the six-gate circuit and five-stop courier run, restart |
| 1–4, 5 | Jump to a showroom or home on foot before moving or after restarting |
| E | Inspect the nearby unofficial brand concept |
| H, U | Enter or leave the home, switch between lounge and bedroom |

The courier route visits the four numbered stores in order and finishes at H. Approach each marker to register a visit. Fast travel is disabled during a run. City runs and personal bests last until you leave the scene. Brand names identify independent concept displays only. No brand participation or sales are implied.

Select **Play as guest · Bazaar** for the separate shopping demo. Hold W toward the central teal awning. Walk through the opening or select Enter shop near it. Exit returns home where you can reset the Bazaar position and graphics preferences. The catalog works without 3D. The bag lasts for this page session. All listings and checkout actions are fictional.

Run `npm run check` for TypeScript, lint, unit tests and a static build in apps/web/dist. Run `npm run smoke` after building with Microsoft Edge installed. The browser test starts and closes its own preview server.

The client lives in apps/web. Shared catalog and movement rules live in packages/contracts. A server is deferred until P1. See [agent tasks](AGENTS.md), [art inventory](assets/LICENSES.md) and [performance checks](docs/benchmark.md).

Open work includes hardware testing, accessibility review, reduced camera motion options and hosting. This version is silent. The guest avatar is procedural and the product illustrations are stylized previews.
