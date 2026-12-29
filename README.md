# Parallel World · Sky Café, City Drive and Rose Bazaar

Local desktop prototype based on [PRD v0.1](Parallel_World_PRD_v0.1.md). Use Node 24 and npm from the repository root.

```sh
npm ci
npm run dev
```

## Character studio

Open **Choose avatar** to preview 12 looks. Drag to rotate, switch between Face, Full body and Walk, then select **Use this avatar**. Your choice stays on this device until you reset progress. The same look appears on foot in City Drive, in the Bazaar and in social rooms. Guests without a selection get a default model. The game loads models as needed and falls back to simple shapes if an asset fails. See [character credits](assets/LICENSES.md).

## World Plaza

Choose **Join World Plaza** to meet other guests on this server without an invite. Select the same numbered plaza and landmark to see each other. The prototype offers 20 plaza choices with 12 slots apiece. These are configuration limits, not measured capacity. The current preview is local. The trusted network instructions below also apply to plazas. Private Sky Café links still have four places.

Use Hide to stop seeing a guest and exchanging gifts with them for this visit. This hides a temporary slot in both directions. It is not an account ban. Names are assigned automatically. There is no public chat or voice. Public hosting, moderation, durable identity and load testing remain open. Single-player pedestrians do not appear in guest counts.

## Sky Café

Choose **Meet at Sky Café** and open **Invite friends**. Paste the private link into a second browser to try a two-person visit. Anyone with the link can join up to a total of four guests. Keep links private. The default loopback server only works on this machine.

For a private test on authorized devices on the same trusted Wi-Fi, build with `npm run build`, then run `npm run preview -- --host <your-private-LAN-IP>` using the host computer's private address. Open the printed network URL on the host before copying an invite. Avoid public networks or port forwarding. Stop the preview with Ctrl+C. This is an HTTP prototype and has no public deployment.

Use WASD, arrows or screen buttons to walk. Drag the view to look around. Choose **Sit for chai** with a friend, wave, send a free virtual gift or plant a flower. Travel separately or use Join to meet again. Postcards download to your device. All views are stylized interpretations. The three optional missions have no deadlines, rankings, streaks or rewards. No voice, location sharing, chat, payments or stranger matching.

The Vite plugin runs the local room service in development and preview. Static hosting alone cannot run it. The room service keeps guest and garden data in memory. Leaving clears the guest slot, inactivity expires it after about 20 seconds, and an empty room resets. Reopening a link can create a fresh session. Before public use, review transport security, abuse controls, moderation, capacity and privacy.

## City Drive

Choose **Drive the city** for the experimental single-player mode. The fictional city combines four themed districts. Start in the red coupe and follow the mint circles. The blue car is across the starting line and the gold car is on the eastern road.

| Input | Action |
| --- | --- |
| P or Phone | Pause and open Routes, Garage, Camera, Home, World Plaza or Pairs |
| WASD or arrows, Space | Drive or walk, brake |
| Mouse drag, F | Look around, enter or leave a car |
| M, R | Switch between the six-gate circuit and five-stop courier run, restart |
| 1–4, 5 | Jump to a showroom or home on foot before moving or after restarting |
| E | Inspect the nearby unofficial brand concept |
| H, U | Enter or leave the home, switch between lounge and bedroom |

The courier route visits the four numbered stores in order and finishes at H. Approach each marker to register a visit. Number shortcuts are disabled during a run. The phone's Home shortcut resets the route. Entering World Plaza ends the solo drive. City runs, paint and personal bests last until you leave the scene. The phone camera saves the rendered game view locally. Pairs is an untimed matching game. Brand names identify independent concept displays only. No brand participation or sales are implied.

Select **Play as guest · Bazaar** for the separate shopping demo. Hold W toward the central teal awning. Walk through the opening or select Enter shop near it. Exit returns home where you can reset the Bazaar position and graphics preferences. The catalog works without 3D. The bag lasts for this page session. All listings and checkout actions are fictional.

Run `npm run check` for TypeScript, lint, unit tests and a static build in apps/web/dist. Run `npm run smoke` after building with Microsoft Edge installed. The browser test starts and closes its own preview server.

The client lives in apps/web. Shared catalog, movement and guest contracts live in packages/contracts. The experimental room server is in apps/game-server. See [agent tasks](AGENTS.md), [art inventory](assets/LICENSES.md) and [performance checks](docs/benchmark.md).

Open work includes hardware testing, accessibility review, reduced camera motion options and hosting. This version is silent. The guest avatar is procedural and the product illustrations are stylized previews.
