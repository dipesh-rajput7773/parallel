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

Local serving has no network delay. Measure readiness again on a representative connection.

Build and serve apps/web/dist over HTTP with compression. Record device, RAM, OS, browser, GPU, quality, viewport, network and commit. Disable cache and record Network transferred bytes through first movement. Time navigation to movement with immediate guest entry. Record a 60 second Performance trace walking from spawn to shop and back at 1920 × 1080 on low and default quality. Report median FPS and dips. Repeat three times. Compare against 15 MB compressed, 10 seconds and 30 FPS. Headless automation is excluded.

Also test keyboard traversal, visible focus, zoom, camera comfort, reset, blocked storage and context failure. No public preview has been provisioned.
