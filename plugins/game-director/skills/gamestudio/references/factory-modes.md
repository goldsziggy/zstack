# Game Studio Factory Modes & Swarm Protocol

Private `/gamestudio` reference for stage gates, autopilot queuing, and swarm arbitration.

## Mode Selection

- **Mode A (`staged`):** Greenfield pitch, blueprints, or greybox-to-polish slice; enter at current stage (Art. 11).
- **Mode B (`playtest-loop`):** Playable build audit, polish sprint, or UI/VFX/audio overhaul.
- **Mode C (`autopilot`):** One-shot roadmap (`sop-feature-factory`): queues `F1..FN`, builds/verifies/locks end-to-end without mid-run steering.

## Mode A: Full Staged Factory (`staged`)

1. **Stage 0 — Pillars & Cut-List:** Coordinator + `lead-designer` (+ `art-director`/`narrative-designer`). Lock 3–5 Pillars, fantasy, engine, diegetic hub, and Cut-List (Art. 1).
2. **Stage 1 — Blueprints:** Spawn needed seats; reconcile contracts (`tech-architect`); honor `planApproval: ask`.
3. **Stage 2 — Greybox (Environments-as-Code Base):** `tech-architect` + `level-designer` + `lead-designer`. Seeded code terrain/arena, spline trails, sky/lighting, fixed-step sim, tuning JSON, stride sync, hitboxes, reachability checks, clean `reset()`, green tests. **Zero paid spend pre-greybox; stop pre-Stage 3 only on greybox-slice asks, NEVER early on playable/polish.**
4. **Stage 3 — Environments-as-Code & Diegetic Polish:** `ux-vfx`, `art-director`, `modeler-3d`/`sprite-artist-2d`, `audio-designer`, `narrative-designer` (`tech-architect` guards budgets). Build 80–90% of worlds via **Environments-as-Code First** (shared world bus, eroded backdrops, sky/water/weather, GPU foliage/rocks, `Kit` structures, code-derived minimaps), dioramas/stations (or 9-slice with `1u`/per-pane `--u`—zero SaaS/telemetry), and **1-Pilot Gates** reserving Tripo Studio/Blender **strictly for rigged hero actors, mounts, and rare sculptures**, plus 2D sprites (PPU, POT `>= 2 px`) and ElevenLabs (`-14` to `-16 LUFS`, fallback).
5. **Stage 4 — Helium Playtest:** `playtester*` (**Gemini Helium**) audits live journey/transitions (never gym-only: focus, `[B]` exit, dialogue freeze, camera recovery, per-pane 2P), motion + **2x crops**, filing `P0`/`P1`/`P2`; fix root causes (Art. 5, 7); re-verify (3–5 cycles; never `"PASS WITH FOLLOW-UP"`).
6. **Stage 5 — Ship Gate:** All goals live, **zero unverified post-capture edits**, land `share` edits, unmasked checks, proofs (`file:///` + **JPEG base64 HTML `< 10 MB`**), restore state (Art. 4), `swarm(action: "kill")`, publish **Studio Milestone Artifact**.

## Mode B: Iterative Playtest Loop (`playtest-loop`)

1. **Baseline (Cycle 0):** Fresh build; bounded live journey + transition/viewport matrix (~10–15 min).
2. **Helium Sweep:** `playtester*` (**Gemini Helium**, `inherit`) drives real inputs (never gym-only), inspects frames/motion/**2x crops**, logs telemetry, files `P0`/`P1`/`P2`.
3. **Fix Wave:** Dispatch ticket-owning seats (`waiting`) on disjoint/`share` files; externalize tuning (Art. 5).
4. **Re-Playtest:** Rebuild & re-verify until `P0 == 0 && P1 == 0` and all goals pass live (3–5 cycles; else `ITERATE`/`BLOCKED`).

## Mode C: Autonomous Feature Factory (`autopilot`)

1. **Intake & Ledger:** Parse brief + `DECISIONS.md` once (`autonomy: full`, `planApproval: auto` unless `ask`). Order `F1..FN` in `update_steps` + `docs/zstack/knowledge.md` (`## Feature Factory Queue`).
2. **Regression Lever (Art. 9):** Grow one verification + capture command from `F1` across `Fi`.
3. **Loop (`F1..FN`):** Per `Fi`: open matching playbook -> build data-driven -> Helium QA + Fix (`P0==0 && P1==0`) -> **regression (`F1..Fi`)** -> `[x] SHIPPED` -> **auto-advance `Fi+1`** (`## Decided for you`).
4. **Hard-Stop & Rollup:** Pause ONLY on real blockers (`permission`, missing credits without fallback, 2-strike `repeated_failure`, Cycle-5 fail). Publish ONE **Studio Milestone Artifact** with the **Feature Queue Ledger**.

## Swarm Protocol & Arbitration

- **Roster & Carbon Split:** Open `0–2` `roles/*.md` directly (pass `roles/<seat>.md` to workers). Small (`<= 8` files): in-session (or `self` on **`Gemini Neon (XHigh)`** on **Carbon**) + **1 Gemini Helium `playtester`**. Large: `swarm(action: "title")` -> `models` -> `add` (`<= 20`; 2–5/wave; hook pins `playtester*` -> **Helium**, Carbon leads -> **`Gemini Neon (XHigh)`**). Keep `waiting`; `kill` at end, never reuse names.
- **Arbitration:** *Environments-as-Code vs. Clutter Packs:* seeded code builders beat downloaded/AI clutter assets; spend 3D gen strictly on rigged heroes & rare sculptures. *Diegetic vs. Convenience:* stations/artifacts beat SaaS modals. *UX/VFX vs. Perf:* 200ms clarity within budgets. *Intuition vs. Evidence:* Helium frames, motion, 2x crops & 1,000-seed sims win.
