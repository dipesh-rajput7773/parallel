---
name: parallel-web
description: Build the Parallel World React shell, guest entry and Babylon loading flow.
---
# P0-01

Keep Babylon behind a dynamic import in apps/web. Render the catalog independently of WebGL. Dispose the scene and listeners on exit, including exits during loading. Verify keyboard focus, narrow screens and a failed context.
