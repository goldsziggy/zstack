# Game Studio Craft Lexicon & AI Asset Standards

Private studio vocabulary for `/gamestudio`. Every term maps to an observable bar.

## 1. Design, Systems, AI & Economy (`lead-designer`, `tech-architect`, `economy-designer`)

- **Core Loop & MDA:** *Micro/Meso/Macro*, *Mechanics* -> *Dynamics* -> *Aesthetics*.
- **3Cs & Locomotion:** *Gravity Asymmetry*, *Jump Cut*, *Apex Hang-Time*, *Coyote Time* (`80–130ms`), *Input Buffering* (`70–150ms`), *Slope Adhesion*, *Zero Ice-Skating*, *Radial Deadzones*, *Damped Follow*, *LOS Grass Squash*, *Mounts*, *Single-Pane `(pw, ph)` Split-Screen RTs* (`camera-and-3cs-field-notes.md`).
- **Combat & Systems:** *Startup* (pose-first—no red circles) -> *Active* (spatial arcs) -> *Recovery*, *Anti-Mash*, *Combos*, *Sidearms*, *Cancel/I-Frames/Hyper-Armor*, *Hitstop*, *Directional Kick*, *Stagger*, *Perfect Parry/Dodge*, immutable *`baseMaxHp`*, *Commander Stagger vs. Companion Chip*, *Rally Join & Claim Refund*, *`onFoeRemoved`*, *Portable Profiles vs. World Host*, *`?jump`/`seek(t)`*, *Dialogue Freeze*, *Attack Tokens* (`combat-feel-field-notes.md`, `game-systems-and-ai-patterns.md`).
- **Economy & Retention:** *Faucets*, *Sinks*, *Velocity*, *TTK* & *EHP*, *Trade-Lock-Free Curves*, *Hub Supply Floors*, *Pity Timer/PRD*, *Synergy*, *Flow Channel*, *Silent FTUE*, *1,000-Seed Sims* (`progression-and-ftue-field-notes.md`).

## 2. Diegetic UX, VFX, 3D & 2D (`ux-vfx`, `art-director`, `modeler-3d`, `sprite-artist-2d`)

- **200ms Hierarchy & Squint Test:** (1) player, (2) threat, (3) objective, (4) HUD; *Silhouette* & *Figure-Ground*. **60-30-10:** 60% floor, 30% mid, 10% foreground/hazards.
- **Diegesis Ladder, `1u` & 9-Slice:** *Diegetic* (dioramas, camera-gliding stations, **frustum-offset** creators, 0-frame HUD cut, **3D portraits**) -> *Spatial* -> *Tactile Artifact* -> sculpted **9-Slice UI** last; **`1u`/per-pane `--u`**, *Typography Triad + SVG*, *Matchup Chips*, **`.pane.in-battle > .hud`**, **`P1<->P2` Pause Owner**, *Fitts's & Hick's Laws*, *Brand Glyphs*, *Drain Ghosting*, **2x Control-Zoom QA** (`game-ui-and-polish-field-notes.md`).
- **3-Beat VFX & Shaders:** *Anticipation* -> *Active Peak* (`1–3f` flash with **`faceProtect`/`eyeOval`/emblem masks** + identity early-out, *Hit-Stop* `30–80ms`, *Squash & Stretch*, *Hit Sparks*, clamped *Shake*) -> *Follow-Through*. Guard *Overdraw*, use *Fresnel / Rim*, honor `reduceMotion`.
- **3D, Environments-as-Code & Hero-Only Tripo Studio / Blender (`modeler-3d`, `tripo`):** *3-Loop Joints*, *Manifold*, *MikkTSpace*, *`+Y`/`-Y` Normals*, *ORM*, *Texel Density*, *Trim Sheets*, *Feet-at-Origin*, *T-Pose*, `<= 4` weights, *LOD0–LOD3*, *Toroidal GPU Grass*, *Crown-Normal Leaf Cards + Mip Boost*, *Plane-Sliced Triplanar Rocks*, *`Kit` Landmarks*, *`Meshopt` Diet + Post-Mixer Bones*, *Release Strips*; reserve **1-Pilot Asset Gate** (`tripo_image_to_model`, `smart_low_poly_model`, `rig_model`, `export_model` GLB/FBX, **Blender MCP**) **strictly for rigged hero actors, mounts, and rare sculptures** (`3d-modeling-and-rigging-field-notes.md`).
- **2D Sprites (`sprite-artist-2d`):** *Uniform PPU (Anti-Mixels)*, *Hue Shifting*, *Sel-Out*, ban *Pillow Shading*, *Smear Frames*, *Foot Pivots*, *HD-2D*, *POT Atlases* (`>= 2 px` *Extrusion*), *Point* vs. *PMA*, *Wang/Blob*, **1-Pilot Style Lock** (`2d-sprite-and-atlas-field-notes.md`).

## 3. Level, Audio & Narrative (`level-designer`, `audio-designer`, `narrative-designer`)

- **Level Grammar & Environments-as-Code First:** *Shared World Uniform/Data-Texture Bus*, *Analytical Erosion & Code-Derived Minimaps*, *Spline-Graded Trails/Auto-Bridges*, *Texel-Snapped Shadows + Live IBL*, *Heightfield-Depth Water*, *Camera-Wrapped `mod(..., BOX)` Weather*, *Greybox*, *Metrics Gym*, *Kishotenketsu*, *Golden Path*, *Leading Lines*, *Vista / Weenie*, *Breadcrumbing*, *Valves & Loopbacks*, *Combat Chess*, *Attack Tokens*, *360-Deg Boss Backdrop + `expose()`/`goal()`/`danger()`*, *Leader+Follower Herds*, *Triangle/Flood-Fill Solvers* (`level-and-encounter-field-notes.md`).
- **Audio & ElevenLabs:** *Whoosh* + *Contact* + *Foley*; *Anti-Machine-Gun* jitter + round-robin; *Sidechain Ducking* (`-4` to `-6 dB`), `-14` to `-16 LUFS`, *Vertical Remix*; **ElevenLabs SFX** & **TTS/Voice** (1-pilot + confirm, `flow_id`, fallback).
- **Narrative (10 Laws):** *In Medias Res*, *But/Therefore*, *Chekhov*, *Hitchcock*, *Iceberg*, *Stakes*, *Rule of Three*, *Pixar 2+2*, *Conservation*, *Peak-End* (`storytelling-laws.md`), *Env Storytelling*, cooldown *Barks*, *Microcopy*.

## 4. Anti-Slop & Anti-Robotic Laws

1. **Zero SaaS UI:** Reject flat launchers, giant forms, search bars on small (`<= 12`) rosters, spreadsheets, `[x]` chrome, leaked `TRIS`/`TAG_ID`, T/A-poses, and 2P pane hijacks.
2. **Zero Shortcuts:** Reject red-circle crutches, mash-spam, ice-skating, unfrozen dialogue battles, and dead retro worlds; externalize tuning.
3. **Environments-as-Code First & Zero Pre-Greybox Spend:** Build 80–90% of worlds in seeded code; honor auth, verify 1 pilot first, and reserve Tripo Studio / Blender MCP strictly for rigged hero actors, mounts, and rare sculptures—never generic foliage/rocks/clutter.
4. **Zero Soft `"PASS WITH FOLLOW-UP"`:** require live independent playtest full-frame + motion + **2x crops**, regression locks, base64 galleries, and human feel handoff.
