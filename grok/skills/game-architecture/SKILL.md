---
name: game-architecture
description: "Real-time game engineering under zstack's Constitution - fixed timesteps, zero-GC hot loops, pooling, deterministic seeded RNG, resource disposal and performance budgets. Load when structuring systems, simulation loops or state."
---

# Game architecture

Build real-time systems that stay deterministic, leak-free and testable headless (Article 3, Article 4, Article 5, Article 6).

## Decoupled simulation & deterministic core

- **Separate simulation from presentation:** Keep rules, combat math, state machines, collision logic and economy transitions in pure modules independent of the renderer or scene tree so core mechanics run headless in milliseconds (Article 3, Article 6).
- **Fixed simulation step + clamped delta:** Step physics and gameplay timers at a fixed `dt` (e.g. `1/60s`), clamp raw frame `dt` (e.g. `<= 0.05s`) so tab switches or frame stalls never tunnel entities through walls, and interpolate visuals separately (Article 4, Article 5).
- **Seedable RNG & injectable clock:** Never scatter raw `Math.random()` / `Date.now()` across gameplay code—pass an explicit seeded PRNG and simulation clock so bug reproductions, balance sims and automated playtests replay deterministically (Article 4, Article 9).
- **Explicit state machines:** Encode entity and match lifecycles (`Boot -> Ready -> Playing -> Paused -> GameOver`) as explicit states with legal transitions and clean reset/idempotency—never a tangle of boolean flags (Article 3, Article 4).

## Hot-loop & resource hygiene

- **Zero churn in per-frame loops:** Avoid heap allocations, LINQ/closure captures, regexes, deep clones or string formatting inside `Update` / `FixedUpdate` / `Tick` / `_process` / `requestAnimationFrame` hot paths (Article 5).
- **Pre-allocate & pool:** Reuse scratch vectors/matrices/arrays and pool high-frequency spawns (projectiles, particles, hit markers, enemies) once spawn rate justifies it—do not build generic pools before the second real need (Article 1).
- **Symmetric teardown:** Every allocated GPU buffer, geometry, material, texture, audio node, event listener, timer or native handle must have an explicit, idempotent cleanup/dispose path verified on scene reload (Article 4, Article 5).
- **Movement-gated dual-camera scatter & analytic `groundAt` decks:** Update instanced world scatter LOD tiers only past camera movement/rotation thresholds (`min(dist(cam1), dist(cam2))`, dual-frustum sphere culling, `addUpdateRange`), and resolve static bridge/pier/balcony heights analytically via `groundAt(x, z)` rather than per-frame triangle raycasting (Article 5).
- **Promise-deduplicated lazy GLB streaming, `FALLBACK` clips & `probeGpu()`:** Lazy-stream non-immediate `meshopt` GLBs post-boot with promise deduplication and runtime `FALLBACK` clip alias chains (`run -> walk`, `battle -> idle`), and tier masked GPUs via a disposable offscreen `probeGpu()` fragment micro-benchmark (Article 4, Article 5).

## Multi-target encounters, portable saves & verification hooks

- **Threat-split multi-target AI & unified `onFoeRemoved`:** Score enemy targets from decaying damage threat, proximity, and an explicit target-split bonus when an ally already focuses hero A (`> 65%` 2v2 aggro split). Route faints, captures, and despawns through one `onFoeRemoved` transition handling `enemy2 -> enemy` slot promotion, reticle reset, and bounded reinforcements (Article 3, Article 4).
- **Leader-follower packs & atomic contested claims:** Organize `3–4` unit wandering herds around a scaled leader with leader-relative flank offsets, stuck-snap recovery, grass-suppressed alert chaining, and automatic leader promotion. Settle simultaneous multiplayer actions via a tick-sorted `eta` + `worldHostSlot` impact mutex with automatic consumable/cooldown refund to deflected contenders (Article 4).
- **Portable profile saves & rollback-safe trading:** Separate world state (`worldHostSlot: 1`) from portable player profiles with versioned `v1`/`v2` JSON vault export/import, FNV-1a/hash mirror sync for external edits, and atomic slot-1 rollback if a slot-2 cross-profile trade write fails (Article 4).
- **Non-destructive `?jump=<id>` deep-links, virtual-clock `seek(t)` & campaign bots:** Provision isolated `?jump=<id>` sandbox scenarios (ready loadouts, unlocks, weather) without touching player saves, support fixed `1/30s` `seek(t)` fast-forwarding (muted audio/stubbed flashes), and run grid A* campaign playthrough bots respecting progression seals and boss `goal()` / `danger(x, z)` queries through the real `step()` loop from fresh save to credits (Article 6, Article 9).

## Performance & asset budgets

Record concrete project budgets in `docs/zstack/knowledge.md` under `## Codebase map` (or confirm them with the user when absent) and check them on meaningful changes (Article 6, Article 9):

- Frame time target (e.g. `<= 16.6ms` for 60 FPS, `<= 8.3ms` for 120 FPS)
- Draw calls and triangle/vertex count ceiling per view
- Per-frame GC allocations (`0 B` target in hot gameplay loop) and GPU memory (`geometries`/`textures`/VRAM) stability across scene reloads
- Use `scout`'s `repomap.mjs` (`map` and `blast <file>`, supporting TS/JS, C#, C++, GDScript and shaders) before refactoring shared gameplay contracts, skipping engine cache directories (`Library/`, `Temp/`, `Intermediate/`, `Binaries/`, `DerivedDataCache/`, `Saved/`, `.godot/`).

> **Progressive discovery:** Load [Game Systems, Enemy AI & Autonomous QA Patterns](references/game-systems-and-ai-patterns.md) ONLY when architecting HFSM/Utility AI, Squad Attack Token Pools, threat-split multi-target AI, leader-follower packs, dual time-scale clocks, spatial hashes/analytic `groundAt` decks/movement-gated scatter, lazy GLB streaming/`probeGpu`, portable versioned saves, deterministic replays, `?jump=<id>` hooks, or full-campaign A* playthrough bots.
