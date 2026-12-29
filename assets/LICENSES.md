# Art inventory

## Licensed character assets

[Casual People by vinish.dev](https://vinish.dev/free-3d-models/casual-people/) is used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The 12 original GLB files, preview thumbnails and author notices are in apps/web/public/people. See [individual credits](../apps/web/public/people/CREDITS.txt). The game applies custom face textures, skin shading, facial geometry adjustments, neck placement and sitting and waving poses at runtime. The original files are unchanged. No endorsement is implied.

The fictional skin atlas in apps/web/public/people/portraits.png was created for this project with OpenAI image generation. The game loads portraits.webp, a compressed copy.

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

- apps/web/public/bazaar.svg — vector landing illustration.
- apps/web/bazaar.ts — procedural Rose Bazaar architecture and pottery.
- apps/web/realism.ts — light, foliage shapes and procedural wood, fabric and paint. Other surfaces use the photo scans above.
- apps/web/country.ts and packages/contracts/land.ts — original terrain, highways, village houses, fort and woods, textured with the photo scans above.
- apps/web/sound.ts — synthesised engine, footsteps, ambience, birds and horn. No recordings.
- apps/web/style.css — CSS pottery previews and system fonts.
- apps/web/terrace.ts — procedural café squares, plants and original stylized landmark views. The guests use the licensed character assets above.
- apps/web/models.ts — original procedural human figures, pedestrian animation and vehicle body profiles, wheels and trim. No real-person likenesses or manufacturer meshes.
- apps/web/city.ts and Drive.tsx — original procedural vehicles, street geometry, furniture, avatar, signs and generic vector category illustrations. Third-party names appear as plain text in unofficial local concepts. No logos, licensed product designs or sponsorships are included. Review brand use before public release.

Package licenses remain with their respective authors. Review notices before distributing the build.
