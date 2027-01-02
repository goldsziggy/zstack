---
name: sop-playtest
description: "SOP: Run a headed or agentic playtest (including split-screen co-op, state transitions, and gameplay video capture), triage robotic UI/HUD and systems root causes, verify fixes, and restore clean state."
---

# SOP: Headed & agentic playtest

## Steps

1. Load `constitution`, `game-feel-and-levels`, `development`, and the single auto-detected `engine-*` skill. Discover repository playtest, gamepad, and verification skills first (`headed-playtest`, `playtest-gate`, `agent-gamepad`, `verify-*`) and confirm a fresh build is running or launchable before capturing evidence (Article 6, Article 11).
2. Define a **bounded** playtest matrix and capture budget upfront covering the **real end-to-end player-goal journey and live state transitions** (boot/title diorama -> creator/loadout -> core loop movement, locomotion sync, combat/capture/stations -> menus/back-stack/dialogue freeze -> save/reload) plus target viewports and multiplayer layouts (1P, 2P side-by-side/stacked, 4P split-screen: per-pane menu isolation, HUD clipping, independent camera follow, and gamepad focus). Use non-destructive `?jump=<id>` deep-links for fast targeted scenario sweeps paired with **full-journey / campaign A* input-bot progression checks** (fresh save to credits honoring progression seals and boss spatial queries). Gyms and `?jump=<id>` work for targeted sweeps and macro shots, **NEVER alone for `PASS`**—always exercise the live game loop (~10–15 min cap; 1 clean pass per scenario).
3. Drive the live build through real user inputs (keyboard/mouse/virtual gamepad or deterministic playtest harness) without modifying gameplay code during baseline capture. Verify **interactive transitions and motion**, not just static screen jumps:
   - *Gamepad & Station Ergonomics:* visible focus reticle on every interactive element, clean `[B]`/`[Esc]` Back unwinding across every layer without stuck states or accidental exit attacks/dashes, and **deterministic camera-follow recovery (`followDelta > 0`)** after exiting creators/stations.
   - *Dialogue Freeze & Per-Pane Split-Screen:* **100% world/battle/timer freeze (`delta == 0`)** behind blocking story dialogue, 2P/4P menus/prompts staying strictly inside the owning player's pane, **per-pane `.in-battle` HUD state isolation** when one co-op player fights while the partner free-roams (non-blocking Rally Join), and **shared pause `P1 <-> P2` profile ownership switching** without clobbering world-host progression or cross-contaminating inventories.
   - *Physical Combat & World Life:* short motion bursts or `.mp4` contact sheets proving stride-matched locomotion (zero ice-skating), pose-first telegraphs (no giant red-circle crutches), real projectile/hitbox contact, clear per-button skill/cooldown feedback, and solid nav/collision boundaries (no walking through trees/water).
   For broad multi-system or split-screen audits, optionally separate driver, visual/UX auditor, and systems auditor concerns via `orchestrate` (within the 3-subagent cap).
4. Visually inspect captured frames, motion contact sheets, and **2x zoomed crops** of interactive controls (idle vs. focused/pressed) directly via multimodal file reading—never infer visual quality from FPS or logs alone (Article 6). Auto-fail (`P0`/`P1`) **robotic SaaS/spreadsheet modals** (detached launchers, single-screen giant forms, search/filter bars on small rosters, 20-box database grids, `[x]` ASCII chrome), **leaked dev telemetry** (`TRIS:`, bone counts, `[F7]`, raw `TAG_ID`s), T/A-pose menu mannequins, boxy dev chrome, overlapping text, invisible/uncaptured HUDs, pinched 9-slice scaling, trapped menus, unfrozen dialogue battles, or ice-skating. Rank findings (`P0` blocker, `P1` major, `P2` polish) with exact evidence paths and `file:line` root causes; **never emit a soft pass** while any `P0`/`P1` or requested goal remains unproved live.
5. If fixes are in scope, implement minimal root-cause fixes one system at a time (`development`, Article 1, Article 7), rebuild, and **persistently re-run** matching scenarios (3 cycles default, up to 5 while defects drop) to capture verifiable `after` screenshots/videos and telemetry deltas. **Zero unverified post-capture edits:** re-capture and re-inspect after every final visual, camera, shader, or UI fix.
6. Perform strict post-run cleanup: neutralize virtual inputs/gamepads, stop only processes you started, restore modified saves or quality presets (Article 4), copy key `before`/`after` screenshots, 2x crops, contact sheets, and `.mp4` links into the artifact directory outside Git (using forward-slash `file:///` Markdown links plus a **JPEG-compressed remote-safe base64 HTML gallery `< 10 MB`**), and write the proof-backed Markdown summary artifact (`## Changes`, `## Proof`, `## Playtest & feel check`, `## Decided for you`, `## Gaps & uncertainty`, `## Next steps`).

## Done when

- Real player inputs exercised target flows and live transitions on a verified fresh build (or exact launch/tool blockers disclosed honestly under **Gaps & uncertainty**).
- Captured screenshots, motion contact sheets, 2x control crops, and telemetry were directly inspected and copied outside Git.
- Findings are ranked with exact root causes (and matching `after` proof if fixes were implemented).
- Virtual inputs, spawned processes, quality settings, and persistent saves are cleanly restored with zero stray files in Git.

## Reply

Return a concise reply linking the summary artifact, stating the playtest verdict (`PASS` / `Fix` / `BLOCKED`), summarizing top ranked findings or before/after verified fixes with telemetry and media paths, citing decisive Constitution Articles (`Title (Article N)`), listing human feel checks under **Playtest & feel check**, and offering up to three concrete **Next steps**.
