---
name: parallel-world
description: Change plaza geometry, shop access, avatar movement or camera controls.
---
# P0-02

There is one map. Build places into apps/web/city.ts instead of adding scenes. For streets, cars and traffic use apps/web/city.ts, apps/web/Drive.tsx and packages/contracts/city.ts. Keep the road grid, minimap and checkpoint coordinates aligned. Exercise vehicle entry and exit, both mission types, the H and U home controls and the four optional showroom stops. Run npm run smoke after rebuilding.

Terrain height, houses, fort walls and woods outside town are defined in packages/contracts/land.ts and drawn by apps/web/country.ts. Both use the same grid, so change heights only in the contract.

Cars and parts are listed in packages/contracts/tuning.ts and drawn by apps/web/vehicles.ts. Residents and what they remember are in packages/contracts/people.ts, saved by apps/web/memory.ts. Falls, jumps and loose objects follow packages/contracts/physics.ts. Animals are in apps/web/wildlife.ts. At a doorway, E must open the shop or showroom even when a resident stands nearby. Run node tests/life.mjs after changing any of these.

Car handling, damage and injury rules are in packages/contracts/drive.ts, and play money in packages/contracts/earn.ts. Mall walls, shops and displays are in packages/contracts/mall.ts and drawn by apps/web/mall.ts. Street signs, shopfronts, lamps and signals are in apps/web/street.ts. Traffic only circles the four central blocks. Run node tests/streets.mjs after changing any of these. Free the CPU copy of large static meshes with clearCachedData, because the browser tab runs out of memory otherwise.

The canvas does not keep its picture: dispatch a `snap` event on it before reading it. Do not switch bloom on or off during play, because it can stall the game. Resolution steps and the graphics-card guess are in apps/web/detail.ts.

Use materials and builders from apps/web/realism.ts. Split static geometry by cell and keep draw calls low. Do not change a shadow map renderList per frame: Babylon then re-prepares every material. For the Bazaar use apps/web/bazaar.ts and packages/contracts/world.ts together. For café squares use apps/web/terrace.ts and the squares in packages/contracts/city.ts. Keep collision bounds aligned with rendered walls and allow avatar clearance at the opening. Test approaching from spawn, diagonal movement, closed facades and leaving the shop. Record new art in assets/LICENSES.md.
