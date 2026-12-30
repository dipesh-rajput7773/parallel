# Art inventory

## Licensed character assets

[Casual People by vinish.dev](https://vinish.dev/free-3d-models/casual-people/) is used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The 12 original GLB files, preview thumbnails and author notices are in apps/web/public/people. See [individual credits](../apps/web/public/people/CREDITS.txt). The game applies custom face textures, skin shading, facial geometry adjustments, neck placement and sitting and waving poses at runtime. The original files are unchanged. No endorsement is implied.

The fictional skin atlas in apps/web/public/people/portraits.png was created for this project with OpenAI image generation. The game loads portraits.webp, a compressed copy.

## Licensed car

apps/web/public/cars/concept.glb is adapted from [Car Concept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) by Eric Chadwick, © Darmstadt Graphics Group GmbH, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changes: simplified geometry, merged parts, replaced materials, and removed logos and the licence plate. No endorsement is implied.

## Animals

The files in apps/web/public/animals are from the Ultimate Animated Animal Pack by [Quaternius](https://quaternius.com), released under CC0 1.0 and downloaded from Poly Pizza: [deer](https://poly.pizza/m/T6Cs7tmMHJ), [stag](https://poly.pizza/m/tQdzbZ1Cmw), [cow](https://poly.pizza/m/26zM1outCr), [bull](https://poly.pizza/m/a8PIIYwF7r), [fox](https://poly.pizza/m/Bc97C66HKi), [wolf](https://poly.pizza/m/P1gU3Qkr9r) and [horse](https://poly.pizza/m/qvTrSG9pZF). Changes: kept four animations, merged materials into vertex colours and smoothed the shading.

## Photo scans

All files in apps/web/public/scans come from [Poly Haven](https://polyhaven.com) under [CC0](https://polyhaven.com/license). They were resized to WebP, with colours divided by their average so the game can tint them. Shading maps were baked into the colour. Files ending in -n are normal maps.

| File | Poly Haven asset |
| --- | --- |
| plaster | concrete_wall_003 |
| asphalt | asphalt_02 |
| paving | rectangular_paving |
| stone | large_sandstone_blocks_01 |
| brick | brick_wall_006 |
| concrete | grey_plaster_02 |
| planks | brown_planks_03 |
| bark | bark_brown_02 |
| field | aerial_grass_rock |
| rock | aerial_rocks_02 |
| dirt | dirt_floor |
| leaves | island_tree_02, leaves rearranged into a cluster |
| tuft | grass_medium_01, blades rearranged into a clump |
| sky | kloofendal_48d_partly_cloudy_puresky, upper half |

## Project art

- apps/web/public/bazaar.svg — vector tab icon.
- apps/web/public/title.webp — landing picture, a screenshot of this game.
- apps/web/street.ts and mall.ts — original shopfronts, fictional shop names, signs, posters, traffic signals, wires and Aangan Mall.
- apps/web/effects.ts — procedural smoke and tyre marks.
- apps/web/bazaar.ts — procedural Rose Bazaar architecture and pottery.
- apps/web/realism.ts — light, foliage shapes and procedural wood, fabric and paint. Other surfaces use the photo scans above.
- apps/web/country.ts and packages/contracts/land.ts — original terrain, highways, village houses, fort and woods, textured with the photo scans above.
- apps/web/sound.ts — synthesised engine, footsteps, ambience, birds and horn. No recordings.
- apps/web/style.css — CSS pottery previews and system fonts.
- apps/web/terrace.ts — procedural café squares, plants and original stylized landmark views. The guests use the licensed character assets above.
- apps/web/models.ts — original procedural human figures, and pedestrian animation. No real-person likenesses.
- apps/web/vehicles.ts — original hatchback, saloon, 4x4, pickup and auto-rickshaw, plus loading of the licensed concept car above. Names are fictional and no manufacturer meshes or badges are used.
- apps/web/workshop.ts, clutter.ts and wildlife.ts — original garage, crates, barrels, cones and birds.
- apps/web/city.ts and Drive.tsx — original procedural vehicles, street geometry, furniture, avatar, signs and generic vector category illustrations. Third-party names appear as plain text in unofficial local concepts. No logos, licensed product designs or sponsorships are included. Review brand use before public release.

Package licenses remain with their respective authors. Review notices before distributing the build.
