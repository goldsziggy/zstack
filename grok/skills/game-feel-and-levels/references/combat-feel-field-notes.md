# Combat Feel Field Notes (22 Techniques)

Progressive-disclosure reference for `game-feel-and-levels` and `/gamestudio` (`lead-designer`, `ux-vfx`, `audio-designer`). Open **only** when designing, implementing, or auditing action/melee/ranged combat feel, combos, parries, or enemy telegraphs. Externalize every numeric parameter into data-driven tuning files (Article 3) and prove every claim live in motion (Article 6).

## 1. Frame Anatomy, Anti-Mash Commitment & Physical Geometry

| # | Technique | How to Build It | Common Mistake to Prevent |
| --- | --- | --- | --- |
| 01 | **Anticipation (Pose-First)** | Establish a silhouette-readable wind-up pose pulling weapon/body back before swinging; scale duration by attack weight (snappy for quick jabs, coiled for heavy strikes). | Making *every* attack slow, or skipping wind-up poses and relying on giant red ground circles instead. |
| 02 | **Active Frames & Spatial Hit Geometry** | Split every move into **Wind-up -> Active -> Recovery** (e.g., 7f / 4f / 9f at 60 fps). Enable real weapon-arc hitboxes or physical travelling projectiles **only** during Active with per-swing target deduplication. | Timer-tick raycast damage ("huddling and playing 1 loop") or leaving hitboxes active during recovery. |
| 03 | **Follow-Through** | Carry weapon and body momentum past contact, then settle through a short recovery pose before returning to idle. | Snapping straight back to idle on impact (destroys perceived weight). |
| 04 | **Combat Input Buffer & Anti-Mash Cadence** | Queue intentional presses shortly before readiness (`70–150 ms`, purged on hitstun), or enforce rhythmic beat-window / stamina commitment where mistimed button-mashing misfires or enters recovery. | Allowing brainless 10 Hz button spam to fire infinite zero-commitment attacks. |
| 05 | **Cancel Timeline** | Whitelist exact legal transitions (e.g., late-recovery slash -> dodge/block) within a bounded frame range so attacks retain meaningful commitment outside it. | Unrestricted every-frame cancels that erase timing risk and turn combat weightless. |
| 06 | **Forgiving Hitboxes & Contextual Stances** | Match attack volumes tightly to visible weapon smears/reach; wire **contextual weapon/stance transitions** (e.g., archers slinging bows to draw a short-sword in close melee; armies spreading into individual engagements instead of 1 overlapping blob). | Archers stabbing point-blank with a wooden bow or phantom behind-shoulder hits. |

## 2. Impact Feedback, Deformation & VFX

| # | Technique | How to Build It | Common Mistake to Prevent |
| --- | --- | --- | --- |
| 07 | **Hitstop** | Trigger `2–5` frozen frames (`~33–83 ms` at 60 fps) on **confirmed contact** (not swing start); freeze attacker + target while keeping UI/HUD alive; scale duration with blow weight. | Pausing on misses or freezing so long that light combos feel unresponsive. |
| 08 | **Impact Flash & Luminance-Preserving Shader Tint Guardrails** | Flash the hit target with a high-contrast tint/rim for `1–3` frames strictly after damage resolves; restore palette cleanly without infinite stacking; support reduced-effects mode. For status/hit/attire tints, preserve shading contrast with luminance-preserving blending, mask **`faceProtect`**, **`eyeOval`**, and metallic/gold emblems, and short-circuit with an **identity early-out** when default colors are active. | Full-screen bright flashes on ordinary hits, or naive flat tint multiplication that muddies character faces, eyes, and gold insignia. |
| 09 | **Squash & Stretch** | Compress the **cosmetic** mesh/sprite along the impact vector, preserve volume on the perpendicular axis, and spring smoothly back to neutral. | Deforming the physics/collision box along with the visual rig. |
| 10 | **Hit Sparks** | Spawn a short, fast-fading particle burst at the **exact resolved contact point**, fanning outward along the strike vector; reserve denser bursts for heavy/crit hits. | Spawning sparks at the target's center pivot instead of contact. |
| 11 | **Attack Trails** | Sample weapon blade positions across the active arc, tapering width and alpha toward the tail so sparse animation frames still read smoothly; match trail geometry to the real hitbox arc. | Drawing a massive cosmetic arc over a tiny actual hitbox. |

## 3. Camera, Physics & Control Consequences

| # | Technique | How to Build It | Common Mistake to Prevent |
| --- | --- | --- | --- |
| 12 | **Screen Shake** | Fire a short, damped camera shake impulse scaled to strong/crit impacts (`~80–120 ms` decay); expose a reduced-motion / shake-strength setting (`0` under `reduceMotion`). | Shaking the screen on every light hit until combat blurs. |
| 13 | **Directional Camera Kick** | Nudge the camera locally along the normalized strike impact vector and spring smoothly back without overshoot, completely decoupled from aiming and collision. | Kicking far enough to lose visual tracking of the enemy. |
| 14 | **Knockback** | Push hit targets along the attack vector, resolving cleanly against walls/obstacles; reserve strong displacement for heavy strikes and finishers. | Knocking enemies out of combo range on every light jab. |
| 15 | **Hitstun & Stagger** | Interrupt enemy actions on meaningful hits with a distinct recoil/stagger state and animation; add recovery protection or stagger resistance/poise on tougher foes. | Allowing infinite light-hit stun-locks on every enemy. |

## 4. Audio, Multi-Pose Choreography, Defense & Climax

| # | Technique | How to Build It | Common Mistake to Prevent |
| --- | --- | --- | --- |
| 16 | **Layered Hit Audio** | Split into 3 distinct layers: (a) **Whoosh** on swing start, (b) **Contact transient** *only* when the strike lands, (c) **Low thud / material accent** scaled for heavy/crit hits (with pitch/gain jitter). | Playing impact transients on misses or piling on muddy bass. |
| 17 | **Chained Multi-Pose Combos & Quick vs. Heavy** | Author distinct choreography per beat (`Hit 1` forehand -> `Hit 2` backhand/reverse -> `Hit 3` overhead/thrust finisher) and differentiate **Quick** (fast startup, agile) vs. **Heavy** (coiled wind-up, higher damage/stagger/hitstop) per weapon class. | Playing the exact same 1 attack clip over and over on every press and weapon. |
| 18 | **Pose-First Enemy Telegraphs** | Communicate enemy attacks through recognizable animation frames, weapon glints, and audio cues scaled to target pacing; reserve subtle ground decals strictly for lingering AoE bounds. | Plastering bright red geometric circles over the floor instead of animating enemy wind-ups. |
| 19 | **Perfect Parry & Tracked-Threat Perfect Dodge** | Evaluate timed block/parry and directional dodge rolls strictly against incoming active frames or **tracked threat/projectile ETA in the final `0.5s`** before impact; reward precision with a sharp flash, crisp hitstop, deflection, and a bounded **single-move counter buff** (expiring on the next strike or short window). | Making parry/dodge windows so wide they blur with passive blocking, granting permanent stacking counter buffs, or shipping floaty zero-recovery rolls. |
| 20 | **Finisher Slow Motion** | Reserve brief time dilation (`0.15x–0.35x`) strictly for decisive kills or boss finishers; ease smoothly back to `1.0x` while keeping HUD and essential input timing legible. | Triggering slow-mo on every routine kill until it loses impact. |
| 21 | **Unmistakable Ability Identity, Matchup Chips & Shared Consumable Cooldowns** | Give every mapped combat action (`[B]` skill/relic, heal draught, stance swap) visible world feedback + clear HUD skill name, **inline move-card matchup/synergy badges** (`Super effective`, `Resisted`, combo-ready), radial cooldown sweeps, **shared consumable cooldowns** preventing potion spam, and deny feedback when on cooldown. | Mystery buttons where `"pressing B does something, but the player cannot tell what,"` blind matchup guessing, or unthrottled heal-item chugging. |
| 22 | **Party Scaling, `baseMaxHp`, Commander vs. Companion Damage & Dialogue Freeze** | Derive level/party HP multipliers from an **immutable `baseMaxHp`** (never compounding mutated `maxHp`), scale stagger thresholds and attack-token pacing across `1P..4P`, distinguish heavy **commander stagger breaks** from **companion chip damage (`~0.3x`)** that feeds a **dual synergy meter**, and **freeze 100% of combat actors, projectiles, and timers while blocking dialogue is open**. | Compounding HP drift across save/reload scaling, multi-hero instant boss melts, companion AI stealing stagger payoff, or monsters attacking behind open dialogue. |

## Quick Combat-Feel Audit Checklist

- [ ] Hitboxes/projectiles travel spatially during **Active** frames only; zero giant red-circle telegraph crutches or 1-clip mash-spam loops.
- [ ] Quick vs. Heavy and Hit 1 -> Hit 2 -> Hit 3 use distinct choreography; ranged units switch to melee sidearms in close quarters when appropriate.
- [ ] **Hitstop**, **Impact Flash** (with `faceProtect`/`eyeOval`/emblem tint masks & identity early-out), **Hit Sparks** (at contact point), and **Contact Audio** fire only on confirmed hits; tracked-threat last-`0.5s` Perfect Dodge awards a single-move counter buff.
- [ ] Every mapped combat button shows clear world + HUD identity, inline matchup/synergy chips, and shared consumable cooldowns; scaling derives from immutable `baseMaxHp`; blocking dialogue freezes 100% of background combat.
