---
name: game-feel-and-levels
description: "Greybox prototyping, player controls, camera and game feel, diegetic menus, level blockouts, visual/asset parity, trailer capture hygiene and playtest sign-off under zstack's Constitution. Load when building controllers, cameras, feedback juice, menus, level layouts, trailers or visual asset upgrades."
---

# Game feel and levels

Prove playability in greybox before spending time on art, shaders or polish (Article 1, Article 7, Article 8)—and when building menus, hubs, combat, or worlds, favor **physical, diegetic game craft over robotic web/shortcut patterns**.

## Greybox-first prototyping

- Start with primitive geometry, semantic color coding (floor, hazard, goal, interactable, cover), and a toggleable debug HUD (kept strictly out of player-facing menus).
- Defer custom models, complex materials, title dioramas, and audio polish until core movement and interaction are verified (Article 1, Article 7).

## Controls, camera, diegetic UX & feel primitives

Apply genre-fitting primitives driven by external tuning data (Article 3, Article 8):

- **Diegetic-First Menus & `1u` Scaling:** Climb the **Diegesis Ladder**—*(1)* in-world title dioramas & camera-gliding stations, *(2)* `3–4` beat creators with **frustum offset**, fill/rim light, **0-frame HUD cut**, and animated poses (no T/A-poses or web forms), *(3)* tactile artifacts + **3D dialogue portraits**, *(4)* sculpted 9-slice plates last. Author UI in **`1u` units** (`1280x720`) with **per-pane `--u`**, `.pane.in-battle > .hud`, matchup chips, and `P1 <-> P2` pause owner pills. Ban SaaS modals, search bars on small (`<= 12`) rosters, spreadsheets, `[x]` chrome, leaked `TRIS`/`TAG_ID`, and 2P pane hijacks.
- **Responsiveness, Stride Sync & Frame Anatomy:** Input buffering (`70–160ms`), coyote time (`80–130ms`), radial deadzone (`1.45` + stale-button latch), **stride-matched locomotion (`zero ice-skating`)**, terrain mounts, explicit **Wind-up -> Active -> Recovery** (spatial arcs active ONLY during Active with dedup), anti-mash stamina, varied combos, contextual sidearms, and clear skill cooldowns.
- **Impact Feedback ("juice"):** **Pose-first Telegraphs** (body/weapon wind-ups + audio—no red-circle crutches), **Anticipation & Follow-Through**, **Hitstop** (`2–5f`; HUD live), non-stacking **Impact Flash** (`1–3f`) with **`faceProtect`/`eyeOval`/emblem masks** (identity early-out), **Squash & Stretch**, **Hit Sparks**, hitbox-matched **Attack Trails**, **Knockback/Hitstun**, **Perfect Parry/Dodge**, rare **Finisher Slow-Mo**, **100% world/battle freeze behind blocking dialogue**, and **Layered Audio**.
- **Camera discipline:** `dt`-damped follow/lookahead, **camera-relative movement/dash**, **Directional Kick**, clamped **Screen Shake** (`0` under `reduceMotion`), occlusion pullback + **LOS grass flattening**, **deterministic follow recovery** on station exit, per-pane 2P/4P split-screen (`+8–10 deg` FOV, single-pane `(pw, ph)` RTs), and instant respawn snap.

> **Progressive discovery (open ONLY the playbook matching the active task):**
> - Melee/ranged action combat, anti-mash combos, pose-first telegraphs, hitstop, or parries -> [Combat Feel Field Notes](references/combat-feel-field-notes.md)
> - Movement, stride sync (anti-ice-skating), slopes, gamepad deadzones, or camera/split-screen follow -> [Camera, Movement & 3Cs Field Notes](references/camera-and-3cs-field-notes.md)
> - **Environments-as-Code First**, level blockouts, Kishotenketsu, Combat Chess, Attack Tokens, or bosses -> [Level & Encounter Field Notes](references/level-and-encounter-field-notes.md)
> - Diegetic menus/stations, staged creators, anti-SaaS UX, sculpted 9-slice, per-pane 2P, or 2x control-zoom QA -> [Game UI & Polish Field Notes](references/game-ui-and-polish-field-notes.md)
> - 3D topology, MikkTSpace/ORM, procedural foliage/rocks/`Kit` landmarks, `meshopt` GLB diet, post-mixer bones, or **hero-only Tripo Studio MCP / Blender** -> [3D Modeling & Rigging Field Notes](references/3d-modeling-and-rigging-field-notes.md)
> - 2D sprite gen, uniform PPU/anti-mixels, hue shifting, smear frames, POT atlases/extrusion, Point vs. PMA, or HD-2D -> [2D Sprite & Atlas Field Notes](references/2d-sprite-and-atlas-field-notes.md)
> - Drop-in `Kit`, `Scatter`, toroidal grass, `tube`/`card` tree & `animstrip` code templates -> [Environments-as-Code Templates](references/environments-as-code-templates.md)

## Environments-as-Code first, level blockout & spatial checks

- **Environments-as-Code First (Primary World Strategy):** Author 80–90% of playable worlds in deterministic seeded code (`< 1s` build, unified look, automatic LODs) rather than external environment packs: bind terrain, grass, trees, rocks, water, sky, landmarks, and actors to one **shared world uniform/data-texture bus** (`uTime`/`uWind`/`uWet`/`uNight`/sun/`uHeight`/`uSplat`/`uBiome`/`uTLight`), derive minimaps directly from `getHeight`/`splat`/`biome`, grade `CatmullRom` trails (`<= maxGrade`) with auto-bridges/causeways, pair procedural sky keyframes + live IBL + **texel-snapped directional shadows** with `uHeight`-depth water (throttled oblique reflections) and zero-CPU `mod(p - cameraPosition, BOX)` 3D weather volumes.
- Define **world scale metrics** in `docs/zstack/knowledge.md` (height/radius, jump/dash reach, doorway width, sightlines; Article 3). Treat retro/stylized eras as art direction, not dead worlds: combine **toroidal GPU grass** (shared `grassColor`), **crown-blended leaf-card trees** (mip alpha boost + `< 4m` camera dither), **plane-sliced triplanar rocks**, edge-stitched 360-deg eroded backdrops, and **`Kit`-merged architecture** (analytic `groundAt` decks), verified by **triangle spot solvers** and **grid flood-fill reachability/slope checks** plus clean save upgrades (Article 4, Article 6).

## Visual asset parity, hero-only AI 3D levers & trailer hygiene

- **Upstream reference & pilot-before-batch (Article 1, 5, 8, 10):** Inspect `DECISIONS.md` first; visually verify **1 pilot asset + contact sheet** before batching, then run automated orientation/scale/bounds sweeps. Prune rigged clips to shared role names, strip forward hip root-motion when gameplay drives speed, and lock release frames via **joint-velocity release strips** (`120`-frame sample + `10`-frame PNG).
- **Hero-Only Post-Greybox Tripo Studio MCP, Blender & ElevenLabs:** Never burn credits on generic trees, grass, rocks, or repetitive environment clutter—build those via **Environments-as-Code**. Only after greybox locks 3Cs/scale (with cost/credit confirmation), reserve **Tripo Studio MCP (`tripo` / `tripo-studio-mcp`)** (concept `t_pose` -> upload grant -> 1-pilot `tripo_image_to_model`/`tripo_multiview_to_model`, `tripo_texture_model`, `tripo_smart_low_poly_model`, `tripo_segment_model`/`tripo_complete_model`, `tripo_rig_model`/`tripo_retarget_model`, `tripo_export_model` GLB/FBX; Web fallback) and **Blender MCP (`blender`)** tweaks **strictly for organic rigged hero characters, creatures, mounts, and rare signature sculptures**, plus **ElevenLabs** for layered SFX (3–4 round-robin, `-14` to `-16 LUFS`) and voiced barks (1-pilot, ducking, WebAudio fallback).
- **Re-runnable trailer & showcase pipelines (Article 4, Article 9):** Script deterministic **virtual-clock (`1/30s`)** multi-beat capture and assembly with a beat contact-sheet PNG, codec/FPS/LUFS check, and outside-Git `.mp4` copies.

## Machine proof vs. human playtest sign-off (Article 6, Article 10)

Never claim a mechanic "feels great" or "is fun" from code or screenshots alone:

- **Prove automatically:** Clean build, zero runtime/shader errors, deterministic scenario & transition passes, frame/draw-call budget holds, and before/after shots/captures match layout and animation cues.
- **Hand off explicitly under `## Playtest & feel check`:** List 2–4 concrete, testable questions for the human designer with exact tuning file/keys.
