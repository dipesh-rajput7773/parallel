# Parallel World · Rose Bazaar

Local desktop prototype based on [PRD v0.1](Parallel_World_PRD_v0.1.md). Use Node 24 and npm from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Select Play as guest and hold W toward the central teal awning. Use WASD or arrows to move and drag to turn. Walk through the opening or select Enter shop near it. Exit returns home where you can reset position and graphics preferences. The catalog works without 3D. The bag lasts for this page session. All listings and checkout actions are fictional.

Run `npm run check` for TypeScript, lint, unit tests and a static build in apps/web/dist. Run `npm run smoke` after building with Microsoft Edge installed. The browser test starts and closes its own preview server.

The client lives in apps/web. Shared catalog and movement rules live in packages/contracts. A server is deferred until P1. See [agent tasks](AGENTS.md), [art inventory](assets/LICENSES.md) and [performance checks](docs/benchmark.md).

Open work includes hardware testing, accessibility review, reduced camera motion options and hosting. This version is silent. The guest avatar is procedural and the product illustrations are stylized previews.
