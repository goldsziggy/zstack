---
name: engine-threejs
description: "Three.js, React Three Fiber, WebGL2 and WebGPU game engineering guardrails and visual proof harness. Load only when repository markers indicate a web 3D/canvas game."
---

# Three.js / WebGL / WebGPU

Fastest visual feedback loop: keep rendering leak-free, expose a deterministic dev debug bridge, and prove visual/runtime behavior in a real browser (Article 1, Article 5, Article 6, Article 9).

## Rendering & lifecycle guardrails

- **Strict GPU disposal (Article 4, Article 5):** Dispose every dynamically created `BufferGeometry`, `Material`, `Texture`, `RenderTarget` and `EffectComposer` pass on teardown or scene switch; verify `renderer.info.memory.geometries` and `.textures` do not climb across restarts.
- **Draw-call discipline:** Use `InstancedMesh` or merged static geometry for repeated props/tiles; avoid creating `new THREE.Vector3()`, `Quaternion`, `Matrix4` or `Color` inside `requestAnimationFrame` / `useFrame` loops.
- **Loop & context safety:** Clamp frame `dt` (`Math.min(rawDt, 0.05)`), pause cleanly on `visibilitychange`, handle `webglcontextlost` / `webglcontextrestored`, and cancel `requestAnimationFrame` + remove resize/input listeners on unmount.
- **Shaders & lighting:** Treat WebGL/WebGPU shader compile warnings and errors as blocking failures; set explicit `outputColorSpace` / tone mapping and pixel-ratio cap (`Math.min(devicePixelRatio, 2)`).

## Pre-flight capability gates & split-screen budgets

- **Pre-flight `file://` & leak-free WebGL2 capability gates:** Detect `location.protocol === 'file:'` upfront and show a clear local-server startup banner before ES-module or asset CORS failures fire. Probe WebGL2 support on a disposable offscreen canvas and immediately call `gl.getExtension('WEBGL_lose_context')?.loseContext()` before booting the main bundle so zero spare GL contexts leak. Gate cramped mobile viewports cleanly with an explicit `?force=1` override (Article 4, Article 8).
- **Split-screen single-pane `(pw, ph)` RenderTarget budgeting:** In side-by-side or stacked 2P split-screen, size HDR, SSAO, bloom, and reflection `WebGLRenderTarget`s to single-pane dimensions `(pw, ph)` so total shaded pixels equal 1P `W x H` rather than doubling fill cost. Clear scissor (`setScissorTest(false)`) before offscreen RT passes, blit each pane with explicit `setViewport` + `setScissor`, apply `+8–10 deg` FOV compensation for narrow side-by-side panes, and invoke an `onBeforeView(paneIdx)` hook for per-eye aiming-arc and reticle isolation (Article 5).

## Environments-as-Code first, foliage scatter & GLB runtime pipeline

- **Environments-as-Code First (Shared Bus `U`, Sky/IBL, Texel-Snapped Shadows, Water, Weather & Minimap):** Author 80–90% of worlds in deterministic seeded code (`< 1s` build) bound to one shared uniform bus `U` (`uTime`, `uWind`, `uWet`, `uNight`, sun/ambient, `HalfFloatType` `uHeight`, RGBA `uSplat`, `uBiome`, `uTLight`): interpolate procedural `Sky` keyframes with periodic `PMREMGenerator` IBL rebakes (disposing prior RT), **snap directional shadow camera frustums to light-space texel increments** (`round(pos / texel) * texel`) to kill shadow shimmer, render sparse `uHeight`-depth `Water` meshes with throttled oblique planar reflections (sky+shoreline Low fallback), wrap rain/snow/embers/petals/fireflies in zero-CPU **`mod(p - cameraPosition, BOX)` 3D GPU particle volumes** + vertex-flapping wildlife flocks, and draw the UI minimap canvas directly from `getHeight`/`splat`/`biome`. Reserve external GLBs strictly for rigged hero characters, creatures, mounts, and rare focal sculptures (Article 1, Article 5).
- **Toroidal GPU grass & alpha-tested leaf-card canopies:** Render short meadow grass as `2–3` concentric `InstancedBufferGeometry` rings wrapping toroidally around camera XZ in the vertex shader (`cell = uCenter + mod(cell - uCenter + uTile*0.5, uTile) - uTile*0.5`), sampling a `HalfFloatType` `uHeight` texture + `uSplat` path/arena exclusion mask, forcing upward view-space normals (`(0, 1, 0)`) with distance-widened taper (`1 + camD * k`) and `pow(dot(V, L), 4)` sun translucency, and sharing the exact `grassColor()` function with terrain for zero-seam outer-ring fade. On `alphaTest` core-blob + crown-spherized leaf-card trees, apply screen-space derivative mip-coverage alpha boost (`alpha *= 1.0 + mip * 0.28`), `< 4m` interleaved-gradient camera dither-fade (zero alpha-sort cost), and synced wind sway + per-card flutter in `customDepthMaterial` (Article 5).
- **Dual-camera split-screen `Scatter`, `Kit` landmarks, LOD skirts & `TerrainLight`:** Drive high/low `InstancedMesh` tiers via movement/rotation-gated updates using `min(dist(cam1), dist(cam2))`, dual-frustum sphere culling, and `addUpdateRange` so stationary frames avoid full buffer uploads. Merge static landmark/prop primitives per material bucket (`mergeGeometries`, `matrixAutoUpdate = false`) in a `Kit` builder with world-scale UVs and analytic walkable deck overlays (`groundAt(x, z)`). Close terrain chunk LOD seams with perimeter skirts and pack horizon AO, curvature, ~5 ms sun-marched far mountain shadows, and tree canopy cover into one `TerrainLight` `DataTexture` (Article 5).
- **Lazy `Meshopt` GLB streaming, idle-pose `Box3`, post-mixer bones & `probeGpu()`:** Lazy-stream non-immediate `gltf-transform`/`meshopt` + WebP GLBs post-boot via `GLTFLoader` + `MeshoptDecoder` with promise deduplication; clone rigged actors via `SkeletonUtils.clone`, compute `Box3` bounds after an `idle`-pose `0.01s` mixer tick (never T-pose) with randomized initial phase, and apply post-mixer world-space bone overlays (`aimBone` / `rotateBoneWorld`) for upper-body aiming/throws, seated mounts, turn lean, landing knee bend, and head-look. Pair renderer-string tiering with an offscreen `~12 ms` `probeGpu()` fragment micro-benchmark for masked GPUs (e.g., Safari), releasing the probe context via `WEBGL_lose_context.loseContext()` immediately (Article 4, Article 5).

## Deterministic Debug Bridge (`window.__GAME_DEBUG__`)

For runnable games, expose a small dev-only hook (stripped or disabled in production builds, Article 1, Article 9) so automated verification and browser proofs stay deterministic:

- `reset(seed)` — resets level/simulation deterministically to a clean state
- `step(ms)` / `seek(t)` — advances the fixed simulation clock deterministically (including virtual-clock `1/30s` `seek(t)` fast-forwarding with muted live audio and stubbed flash timers for jitter-free captures)
- `setCamera(preset)` — snaps camera to named proof angles (`overview`, `player`, `closeup`)
- `trigger(scenario)` & non-destructive `?jump=<id>` deep-links — boots isolated verification scenarios (ready loadouts, unlocks, weather, boss beats) without mutating player saves
- `getStats()` — returns `{ fps, frameMs, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, state }`

## Visual proof & `verify-<game>` loop (Article 6)

1. Start the local dev server (cleanly stopped in `Cleanup`).
2. Verify zero console errors, zero uncaught exceptions, zero shader errors, active WebGL/WebGPU canvas (`width > 0 && height > 0`), and `window.__GAME_DEBUG__` reachable.
3. Capture `before` screenshot(s) prior to visible edits, drive scripted states via `window.__GAME_DEBUG__`, `?jump=<id>` deep-links, or real input events, capture matching `after` screenshot(s) outside Git (artifact/temp dir), and record `getStats()` telemetry (`calls`, `triangles`, `geometries`, `textures`) in the summary artifact's `## Proof` section. For deterministic showcase/trailer captures, drive fixed `1/30s` `seek(t)` timelines and log triggered audio cues for offline stereo mixing with zero wall-clock jitter.
4. Keep pure simulation modules testable with `node --test` / Vitest without needing a DOM or GPU context.
