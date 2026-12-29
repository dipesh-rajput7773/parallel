# Parallel World — Product Requirements Document
Version 0.1 · 29 December 2026 · Founder: Dipesh Singh
Status: proposed implementation scope; not yet built or funded.


## 1. Product vision and decision
Build an original, calm, socially enjoyable 3D world where people can explore with friends, discover businesses, customize spaces, and eventually buy products that are delivered in real life. The product should offer value without demanding constant attention, purchases or grinding.

Decision: launch a browser-based vertical slice before building a full-scale game. The first milestone is a beautiful, playable shopping street and a credible demo checkout. A downloadable Unreal Engine edition is a future option, not a requirement.


### Goals and non-goals
- Demonstrate genuine 3D navigation and product interaction with a small original environment; make the experience useful even without buying anything.
- Allow friends to enter the same world using a link, then validate seller and buyer interest before spending money.
- Maintain a zero additional spend target for development and a free-hosted demo; use existing devices, existing subscriptions, open-source dependencies and cleared assets.
- Do not attempt GTA-scale graphics, a huge seamless map, worldwide shipping, real payouts, combat, elaborate NPCs or live payments in the initial release.

### Primary audiences
| Audience | Need |
| --- | --- |
| Explorer / friend | Relax, roam and spend time together without pressure. |
| Buyer | Discover and assess a product; use normal web shopping if preferred. |
| Merchant | Create a low-effort virtual shop and receive genuine orders later. |
| Creator / brand (later) | Publish designs or showcase authorized products; earn through real value. |

Success means a reproducible browser demo, evidence of user enjoyment, and merchant willingness to pilot; it does not mean guaranteed funding or income.


## 2. Release scope and priorities
P0 = required for the first playable demo; P1 = next zero-budget multiplayer prototype when P0 passes; P2 = funded or approved pilot. All items are proposed, not shipped.

| ID / priority | Requirement | Acceptance criteria |
| --- | --- | --- |
| W-01 / P0 | Original compact plaza, one street, three storefront shells; one accessible shop interior. | Walk from spawn to each storefront; no obvious broken geometry or copied brand assets. |
| W-02 / P0 | Avatar (simple original/cleared rig), third-person camera, keyboard movement, collision. | WASD/arrow controls; cannot walk through walls; reset if stuck; mouse camera works. |
| W-03 / P0 | Interactive shop, product cards and normal catalog page. | Open 3 sample product records; clear physical/virtual labels, INR demo prices; browse without game. |
| W-04 / P0 | Loading, graphics settings, help, exit and fallback. | Display progress/error; low quality mode; users can exit; unsupported browser sees catalog fallback. |
| W-05 / P0 | Guest local progress, optional reset. | Preferences and last safe position persist locally; reload restores; reset clears them. |
| W-06 / P1 | Invite-only 2–4 player shared room. | Players join same room, see movement and leave/rejoin; server validates updates. |
| W-07 / P1 | One original vehicle and one instanced home with simple decoration. | Enter/exit vehicle; change color; place/remove a prop and save configuration. |
| W-08 / P2 | Additional districts, custom shops, paid digital goods and real commerce. | Each feature passes security, financial, moderation and legal launch gates. |


### Core gameplay loop
Open website → Play as guest → Walk around → Meet a friend or browse a shop → Inspect product → Optionally add to demo cart → Return to world or leave. No mission, purchase, login streak or reward required to play.


## 3. Commerce and merchant requirements
| ID / priority | Requirement | Acceptance criteria |
| --- | --- | --- |
| C-01 / P0 | Seeded catalog with 3–6 fictional products, photos or original models, category, variant and demo price. | Product cards label simulated listings; no misleading real brand or availability. |
| C-02 / P0 | Demo cart with quantity, item totals and mock checkout. | Client recalculates display; server validates on later live flow; explicit no charge / no order delivered. |
| C-03 / P1 | Merchant demo dashboard: create/edit shop, product and stock; preview template. | Changes appear in correct shop; invalid inputs rejected; tenant boundaries tested. |
| C-04 / P1 | Shop generator using reusable templates and validated JSON manifest. | Choose style and SKU placement; preview, approve, publish version; invalid asset/placement rejected. |
| C-05 / P2 | Real seller onboarding and rights checks. | Seller identity, tax/payout eligibility, terms, prohibited categories and listing moderation approved. |
| C-06 / P2 | Hosted payments, inventory reservation, orders and receipts. | Verified webhook; idempotent order creation; true total server-side; no client-controlled pricing. |
| C-07 / P2 | Physical shipping, delivery tracking, cancellation and returns. | Merchant accepts, packs, dispatches; customer sees tracking/refund; reconciliation succeeds. |
| C-08 / P2 | Digital entitlements for furniture, cosmetics or other approved assets. | Verified purchase grants once; rights recorded; no cashable or tradable tokens. |


### Commerce lifecycle (future live pilot)
Cart → stock reservation → payment pending → verified paid → accepted → packed → shipped → delivered. Separate failed payment, canceled, return requested and refunded states. The platform never claims demo transactions are actual orders.

Initial merchant category: Jaipur-inspired crafts, home decor and accessories (assumption to validate). No regulated or age-restricted products in the first pilot.


## 4. Technical architecture and design
| Layer | Proposed implementation |
| --- | --- |
| Game client | Babylon.js, TypeScript, browser WebGL; optional WebGPU only after compatibility testing. React UI. |
| Website | React + Vite for demo; static landing/catalog pages and public metadata. Next.js is an optional future SEO-oriented framework. |
| Assets | Blender, original or permitted commercially usable glTF/GLB assets; optimize textures, meshes and draw calls; record licenses. |
| Multiplayer | Node.js + Colyseus candidate; ephemeral invite room; authoritative movement/interactions, capped rates and validated player input. |
| Commerce | Node.js modular API when needed; PostgreSQL later; local demo JSON and localStorage only for non-sensitive guest data. |
| Hosting | Free static host candidate (Cloudflare Pages); local server for early multiplayer tests; quota-limited free hosting only if suitable. No GPU streaming. |
| AI tools | Existing ChatGPT/Codex access for code and review. Rule-based shop manifest first; optional AI generation after budget approval. |


### Contracts and persistence
Entities: guest/player, room, shop, shop manifest, product/SKU, cart, order, shipment, entitlement, report. P0 uses seeded catalog; P1 introduces app-level roles and per-player state. P2 introduces secure server-side order/payment records. Money is stored in integer minor units with explicit currency.

Keep game state separate from commerce state. Game client cannot grant purchases, authorize payment, access private seller records or change financial data. APIs should be versioned; all payment integrations stay in test mode until approved.


### Repo and workflow
apps/web, apps/game-server, packages/contracts, assets, docs, tests. Use a private repository, dependency lockfile, asset license inventory, README, AGENTS.md and CI build/tests. Work from Mac M4 and an authorized office machine; company permission and IP rules must be respected.


## 5. Experience quality, safety and operating cost
| ID / stage | Requirement and measurable gate |
| --- | --- |
| N-01 / P0 | Desktop-first: benchmark on actual Mac M4 and office PC. Target 30 FPS at low/medium 1080p on recorded hardware; log measured results, not promises. |
| N-02 / P0 | Initial compressed download target ≤15 MB; lazy-load additional assets. Target interactive within 10 seconds on recorded representative network; no universal speed guarantee. |
| N-03 / P0 | Keyboard navigation for menus, readable text, reduced camera motion, separate sound controls, browser catalog fallback. |
| N-04 / P1 | 2–4 players for 20 minutes, no crash; test disconnect/rejoin, invalid movement and room limits. |
| N-05 / P1 | Invite-only, pseudonymous users; mute/block/report if chat enabled; prefer emotes initially. No public free-text or voice until moderation is ready. |
| N-06 / P2 | TLS, auth, role checks, rate limits, audit logs, backups, signed webhooks, reconciliation and restore test before accepting payment. |


### Ethical gameplay and earning
- No loot boxes, wagering, paid entry to cash competitions, manipulation of scarcity, daily streaks, loss of progress for absence, pay-to-win or mandatory ads.
- No withdrawable currency, token sale or cash rewards in the demo. Future income must come from genuine product/creator sales or approved contracts, not repetitive gameplay or recruitment.
- Before any real transaction or reward launch, obtain merchant, gateway, tax, consumer protection, privacy and gaming-law review. No claim of legal clearance.

### Zero additional spend policy
Use existing hardware, subscriptions, free asset licenses and local development. Free provider quotas can change or suspend service; stop or degrade gracefully if a limit is reached. Do not enter a paid plan, payment card, paid API, domain purchase, cloud GPU or paid asset without explicit founder approval. No personal borrowing for this prototype.


## 6. Phased delivery and funding gates
| Phase (indicative) | Work and exit gate |
| --- | --- |
| Week 1–2 / P0 | Initialize repo, build original street, character controls, interactive shop, seeded catalog; local demo passes build and browser tests. |
| Week 3–4 / P0 | Optimize materials/loading, browser fallback, static free deployment, mock checkout and visual walkthrough; public link works where feasible. |
| Week 5–8 / P1 | Invite multiplayer, optional persistent home and vehicle, merchant template prototype; test 2–4 concurrent players locally or free service. |
| Validation | Interview 10 merchants and 20 potential users; target 3 written pilot interests, 10 successful demo sessions, 5 merchant task completions without assistance. Targets, not existing traction. |
| Funding preparation | Pitch deck, honest playable footage, documented test metrics, merchant feedback, cost plan and grant eligibility check. Funding is uncertain. |
| After funding / P2 | Approve budget and team, security/legal/payment review, actual domestic seller onboarding, limited real checkout and shipment; expand only after delivery/reconciliation gates. |


### Proposed business model (hypotheses)
Free exploration and ordinary browsing. Later test merchant subscription, commission on completed real or virtual sales, authorized brand showrooms and disclosed sponsorship. Keep virtual goods and physical orders separate; measure merchant margins and buyer willingness before pricing.


### Metrics and go/no-go
Track demo load time, frame rate, completed sessions, product-card interactions, mock checkout completion, optional satisfaction, merchant interest and operator effort. Do not optimize for time spent or compulsive return. Continue only if stable performance and meaningful demand emerge; otherwise shrink or pivot.


## 7. Codex implementation brief
Repository instructions: build one tested vertical slice at a time. Do not introduce paid dependencies, billing, secrets, real PII, copyrighted game assets or fake live users/orders. Keep all mock data clearly labeled.


### First sprint tasks
- P0-01: Create TypeScript + React/Vite workspace, Babylon.js canvas, error/loading states, keyboard help and responsive landing page.
- P0-02: Construct original street using procedural geometry or cleared assets; add collision, simple avatar and follow camera.
- P0-03: Add product fixtures, interactable shop door, 3–6 product cards, demo cart and no-charge checkout confirmation.
- P0-04: Add local progress/settings, quality toggle, fallback catalog, tests for cart and world interaction, README and asset licenses.
- P0-05: Build and run on founder hardware, capture FPS/download measurements, then deploy static preview only on a verified free plan.

### Definition of done
A feature is complete only after code is committed, build/lint/type checks run, acceptance tests pass or blockers are documented, assets have clearance, accessibility and performance are checked, and a working demo or reproducible run instructions exist. Never label untested or simulated features as live.


### Open founder decisions
Visual art direction, exact Mac RAM/storage and office PC specs, first product category, privacy policy, host availability, and initial project name clearance. This PRD assumes an original Rajasthan-inspired district, desktop browser first and guest-first demo.


### Related source and status
This PRD supersedes the earlier Unreal-first scope in the existing Parallel World Game Design and Startup Blueprint (v1.0, 29 December 2026), while preserving the long-term commerce vision. All estimates, vendor selections, performance and user-count targets are untested proposals. No funds, merchants, hosting accounts or partnerships are confirmed.
