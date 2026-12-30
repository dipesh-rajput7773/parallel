# P0-05 measurement log

The initial Vite production build estimated 71.8 kB gzip for entry JavaScript and 2,025.33 kB for the deferred world JavaScript. These are build estimates. Browser transfer also includes HTML, styles and the landing illustration.

| Device | Browser and GPU | Cold transfer | Time to movement | FPS |
|---|---|---|---|---|
| Founder Mac M4 | Pending | — | — | — |
| Authorized office PC | Pending | — | — | — |

## Single city, automated development measurement

29 December 2026, Windows 10, Intel HD Graphics 530, headless Edge, local preview server. JavaScript, CSS and HTML are counted at gzip size. This does not replace the founder device runs above. The renderer lowers its internal resolution when it falls below 38 FPS, so the final width is listed.

| Viewport and quality | Controls ready | Transfer | Street, median FPS | Bazaar, median FPS | Rendered width |
|---|---|---|---|---|---|
| 1280 × 760, default | 9.2 to 10.6 s in a fresh browser | 13.4 MB | 42 | 41 | 1280 to 1066 |
| 1920 × 1080, default | 6.3 s | 13.4 MB | 35 | 40 | 1371 to 1066 |
| 1920 × 1080, low | 7.0 s | 9.9 MB | 61 | 49 | 1129 |

Driving on the highway at 1920 × 1080, default quality, on the development server: 39 to 40 median FPS, with single frames up to 216 ms. The two 1080p readiness times were taken before a later change that builds fewer shaders at start, in a browser that had already opened the game once. A fresh browser compiles every shader, and one of three such runs missed the 10 second target.

## Larger map, garage, residents and wildlife

29 December 2026, same computer and method as above.

| Viewport and quality | Controls ready | Transfer | Street, median FPS | Bazaar, median FPS | Rendered width |
|---|---|---|---|---|---|
| 1280 × 760, default | 10.1 to 12.2 s in a fresh browser | 14.1 MB | 39 to 43 | 20 and 52 | 1280 to 914 |
| 1920 × 1080, default | 7.0 to 7.5 s | 14.1 MB | 35 to 36 | 35 to 41 | 1371 to 1066 |
| 1920 × 1080, low | 6.9 to 7.5 s | 14.0 MB | 60 | 50 to 51 | 1129 |

All five fresh-browser runs missed the 10 second target. The lower Bazaar figure at 1280 × 760 was measured half a second after jumping there. Low quality now downloads almost as much as default because it loads the same six resident models. Animals add up to 1.5 MB when you first come near them.

On the development server at 1280 × 760, views of the herds and forest ran at 23 to 33 FPS on default quality. The lowest values were taken with two browsers running at once.

## Night streets, mall and damage

30 December 2026, same computer and method, with other programs open.

| Viewport and quality | Controls ready | Transfer | Street, median FPS | Bazaar, median FPS | Rendered width |
|---|---|---|---|---|---|
| 1280 × 760, default | 13.3 to 13.5 s in a fresh browser | 14.2 MB | 34 to 36 | 50 | 914 to 800 |
| 1920 × 1080, default | 9.1 s | 14.2 MB | 29 | 35 | 1371 to 1066 |
| 1920 × 1080, low | 9.6 s | 14.2 MB | 48 | 47 | 1129 |

The previous version measured alongside took 10.4 and 13.5 s, with 36 to 39 FPS on the street. The 10 second target is still missed in a fresh browser on this computer, and 1080p default was 1 FPS short of 30. The mall hall ran at 33 FPS on the development server at 1280 × 760.

One page used about 440 MB in the tab and 825 MB in the graphics process, against 410 and 790 MB before. Opening two at once can run out of memory on a computer with 3 GB free.

Do not change the number of enabled lights, the exposure or the environment texture through their public setters during play. Each one makes the engine re-check every material on every mesh, which paused the game for one to four seconds here.

## Lighter start on built-in graphics

30 December 2026, same computer at 1920 × 950 with about 1.5 GB of memory free and Chrome busy. Production build, frames counted over 3 second windows, one run each.

| Version | Controls ready | Street FPS | Rendered size |
|---|---|---|---|
| Before, development server | not measured | 10 to 20 | 1920 × 950 |
| Now, first visit | 10.8 s | 44 to 56 | 953 × 471 |
| Now, second visit | 6.9 s | 55 to 56 | 953 × 471 |

The before figures come from the development server with resolution held at full, so the gain is not a like-for-like measure. Shadows and glow are off here by default because this graphics chip starts on the lightest step. With them on, the same computer ran at 13 to 29 FPS during its first visit.

Local serving has no network delay. Measure readiness again on a representative connection.

Build and serve apps/web/dist over HTTP with compression. Record device, RAM, OS, browser, GPU, quality, viewport, network and commit. Disable cache and record Network transferred bytes through first movement. Time navigation to movement with immediate guest entry. Record a 60 second Performance trace walking from spawn to shop and back at 1920 × 1080 on low and default quality. Report median FPS and dips. Repeat three times. Compare against 15 MB compressed, 10 seconds and 30 FPS. Headless automation is excluded.

Also test keyboard traversal, visible focus, zoom, camera comfort, reset, blocked storage and context failure. No public preview has been provisioned.
