# Parallel World
Read Parallel_World_PRD_v0.1.md sections 2 and 7. Keep P0 local, guest-only and free. No real orders, secrets, personal data or unlicensed assets. Keep scene state separate from cart data.

Use the relevant task guide under .agents/skills.

- P0-01 [parallel-web](.agents/skills/parallel-web/SKILL.md) Build the Parallel World React shell, guest entry and Babylon loading flow.
- P0-02 [parallel-world](.agents/skills/parallel-world/SKILL.md) Change plaza geometry, shop access, avatar movement or camera controls.
- P0-03 [parallel-shop](.agents/skills/parallel-shop/SKILL.md) Implement fictional listings, product inspection and demo checkout.
- P0-04 [parallel-quality](.agents/skills/parallel-quality/SKILL.md) Test guest saves, graphics preferences, fallback and P0 regression behavior.
- P0-05 [parallel-preview](.agents/skills/parallel-preview/SKILL.md) Benchmark P0 on founder devices and prepare a free static preview.

Run npm run check and verify changed flows in a browser. Document untested gates.
