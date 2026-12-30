# Parallel World · one city

Local desktop prototype based on [PRD v0.1](Parallel_World_PRD_v0.1.md). Everything happens on a single map: four districts with traffic, showrooms, your home, Rose Bazaar and four café squares where guests meet, surrounded by open country you can drive through. Use Node 24 and npm from the repository root.

```sh
npm ci
npm run dev
```

## Character studio

Open **Make my avatar**. Upload one clear, front-facing photo and the avatar takes your face, skin tone and hair colour. You can change the hair colour and pick from 12 bodies and outfits. The photo is read in the browser, is never uploaded, is seen only by you and is gone after a refresh. Without a photo, just pick one of the 12 looks. Drag to rotate, switch between Face, Full body and Walk, then select **Use this avatar**. Your choice stays on this device until you reset progress. The same look appears everywhere in the city, including shared rooms. Guests without a selection get a default model. The game loads models as needed and falls back to simple shapes if an asset fails. See [character credits](assets/LICENSES.md).

## The city

Choose **Enter the world**. You start in the red Comet GT. Your last position stays on this device until you select Reset progress. Follow the mint circles for the circuit, or ignore them and explore. Five more cars are parked around the map: a hatchback, a saloon, a 4x4, a pickup and an auto-rickshaw.

| Input | Action |
| --- | --- |
| WASD or arrows | Drive or walk |
| Space | Handbrake for slides, or jump on foot |
| Shift | Nitro, or run on foot |
| Click, then mouse | Look around. Esc frees the pointer |
| V | Near, far or bonnet camera |
| F | Enter or leave a car, or take one from traffic |
| N or minimap | Open the full map and set a destination |
| T | Move the clock forward |
| E | Talk to someone, eat at the food court, modify a car at the garage, browse the Bazaar, meet people in a square or inspect a showroom |
| H, U | Enter or leave the home, switch between lounge and bedroom |
| P or Phone | Pause and open Map, Money, Routes, Garage, Camera, Home, World Plaza or Pairs |
| M, R | Switch between the six-gate circuit and five-stop courier run, restart |
| 1–4, 5, 6, 7, 8, 9, 0, G | Before a run, jump to a showroom, home, the Bazaar, the Jaipur square, the fort, the garage, the forest or the mall |

On the map, B is the Bazaar, H is home and the cups are café squares. Traffic keeps right, slows for corners and waits behind anything in its lane. Pedestrians stop for a nearby car. City runs and personal bests last until you leave the world. Paint and fitted parts stay on this device until you reset progress. Brand names identify independent concept displays only. No brand participation or sales are implied.

**Aangan Mall** stands at the north-east edge of town. Walk in through the sliding doors to a skylit hall with ten furnished shops. The pottery shop opens the catalog and the food court sells a meal. The nine retail shops open demo listings. All shop names are fictional.

**Your shop.** Open City shops, choose a unit and set a price and stock. Residents buy while you play, about once every 20 seconds of play at most. Each sale pays play money after an 8% commission and the item's cost, and the phone's My shops app shows the totals. A gold sign costs ₹500 of play money and brings more buyers. The rules are in packages/contracts/trade.ts. Nothing here is a real sale.

**Speed.** The game lowers its own resolution when frames run slow and starts without shadows and glow on older built-in graphics. The front page has a Shadows and glow choice to turn them on. The rules are in apps/web/detail.ts.

**Driving and damage.** Tyres slip, so cars slide under the handbrake and grip less off the road. Crashes dent the car, make it smoke and slow it down. A hard crash also hurts you. Health comes back with time or a meal, and if it runs out you wake up at home with a doctor's fee. Bashir's garage repairs the car. Taking a car from traffic throws its driver out, and that resident remembers it. There are no police.

**Play money.** Missions, long slides and close passes pay rupees that only exist in this game. They pay for meals, repairs and fines. They cannot be bought, withdrawn or spent in the catalog. The rules are in [earn.ts](packages/contracts/earn.ts).

**Day and night.** A full day takes 20 minutes and a visit starts at sunset. Street lamps, signs, windows and headlights come on after dark.

**Open country** starts where the streets end. Four highways lead past villages to the hills, about 1.6 kilometres from edge to edge. A square ring road joins the highways. A sandstone fort stands on a rise to the north-west. Cars follow the slope and lose speed off the road. The minimap zooms out once you leave town and marks the fort, forest, lake, airstrip and garage.

**Bashir's garage** is just north of town. Stop on the forecourt and press E to fit an engine, nitro, tyres, ride height, rear wing, paint, rims and underglow. Every part is free and changes how the car drives. Nitro refills while you drive, and faster while you slide.

**Residents.** 30 named people live here. They remember your name, a note you ask them to keep, the car you came in, chai, apologies, near misses and being hit, and some of them tell a friend. Replies are written lines chosen by rules in [people.ts](packages/contracts/people.ts). No AI service is used and nothing leaves this device. Reset progress erases it.

**Physics.** Crates, barrels and cones tumble when hit. People fall, slide and get up, and so do you if you step out of a moving car. This is a simplified fall of the whole body, not a jointed ragdoll. The rules are in [physics.ts](packages/contracts/physics.ts).

**Wildlife.** Deer, stags, foxes and wolves live in the forest. Cows, a bull and horses graze in the open. They wander, and run when you come too close.

**Rose Bazaar** is in the Jaipur district. Walk to the green awning and choose Enter shop. The catalog also works without 3D. The bag lasts for this page session. All listings and checkout actions are fictional.

## Meeting people

Each district has a café square with its landmark behind it: Hawa Mahal in Jaipur, India Gate in Delhi, Burj Khalifa in Dubai and Empire State in New York. Walk into one and press E.

- **Join World Plaza** meets other guests on this server. There are 20 numbered plazas with 12 slots each. These are configuration limits, not measured capacity.
- **Private table**, or **Meet friends** on the home page, opens a room for up to four. Choose **Invite friends** and share the link. Anyone with the link can join, so keep it private.

Guests in the same room and square see each other. You are not visible to others while driving or walking elsewhere in the city. Travel moves you between squares. Sit for chai, wave, send a free virtual gift, plant a flower or save a postcard. The missions have no deadlines, rankings, streaks or rewards. Hide stops a guest from seeing or gifting you for this visit. It is not an account ban. There is no chat, voice, location sharing or payment.

The default loopback server only works on this machine. For a private test on authorized devices on the same trusted Wi-Fi, build with `npm run build`, then run `npm run preview -- --host <your-private-LAN-IP>`. Open the printed network URL on the host before copying an invite. Avoid public networks or port forwarding. Stop the preview with Ctrl+C.

The Vite plugin runs the room service in development and preview. Static hosting alone cannot run it. Guest and garden data stay in memory. Inactivity expires a slot after about 20 seconds and an empty room resets. Before public use, review transport security, abuse controls, moderation, capacity and privacy.

## Graphics and sound

The sky, walls, roads, ground, bark, leaves and grass use CC0 photo scans from Poly Haven, stored in apps/web/public/scans. [realism.ts](apps/web/realism.ts) handles materials, light and foliage, and [country.ts](apps/web/country.ts) builds the terrain. Rendering resolution drops automatically if the frame rate stays below 38 FPS. **Low graphics** on the home page turns off shadows, lens effects and ground cover, thins the woods and halves the traffic. The camera follows the system's reduced motion setting. Engine, footsteps and ambience are synthesised in the browser. Use **Sound on** in the header to mute them.

Run `npm run check` for TypeScript, lint, unit tests and a static build in apps/web/dist. Run `npm run smoke` after building with Microsoft Edge installed. Each browser test starts and closes its own preview server. The game needs about 1.3 GB of free memory in the browser, so close other heavy tabs on a small computer.

The client lives in apps/web. Shared catalog, movement and guest contracts live in packages/contracts. The experimental room server is in apps/game-server. See [agent tasks](AGENTS.md), [art inventory](assets/LICENSES.md) and [performance checks](docs/benchmark.md).

Open work includes testing on the founder devices, accessibility review, touch driving controls and hosting. Product illustrations are stylized previews.
