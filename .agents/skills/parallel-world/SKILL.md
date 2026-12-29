---
name: parallel-world
description: Change plaza geometry, shop access, avatar movement or camera controls.
---
# P0-02

For City Drive use apps/web/city.ts, apps/web/Drive.tsx and packages/contracts/city.ts. Keep the road grid, minimap and checkpoint coordinates aligned. Exercise vehicle entry and exit, both mission types, the H and U home controls and the four optional showroom stops. Run npm run smoke after rebuilding.

Use apps/web/world.ts and packages/contracts/world.ts together. Keep collision bounds aligned with rendered walls and allow avatar clearance at the opening. Test approaching from spawn, diagonal movement, closed facades and leaving the shop. Record new art in assets/LICENSES.md.
