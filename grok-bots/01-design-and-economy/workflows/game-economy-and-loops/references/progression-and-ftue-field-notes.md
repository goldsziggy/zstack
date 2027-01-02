# Progression, Loot Psychology & Silent FTUE Field Notes (18 Techniques)

Progressive-disclosure reference for `game-economy-and-loops` and `/gamestudio` (`economy-designer`, `lead-designer`, `narrative-designer`). Open **only** when designing onboarding/FTUE, upgrade trees, roguelite drafts, loot tables, currency economies, or meta-progression retention loops. Prove every claim with a deterministic **1,000-seed cohort simulation** importing the real formulas (Article 6, Article 9).

## 1. Silent Onboarding (FTUE) & First 60-Second Hook

| # | Technique | How to Build It | Common Mistake to Prevent |
| --- | --- | --- | --- |
| 01 | **First 60-Second Hook** | Drop the player into their signature core verb (movement, strike, build, cast) within seconds of pressing Start; defer menus, lore screens, and complex upgrade trees until after the first thrilling win. | Blocking gameplay behind 5 modal text boxes, account screens, or a 3-minute monologue. |
| 02 | **Safe-Room Rule of Three** | Introduce each core mechanic via a safe obstacle -> repeatable test -> risk/reward twist without stopping gameplay; reserve button prompts strictly for non-obvious controls (`1–3` words). | Explaining 10 controls in one giant overlay before the player moves one step. |
| 03 | **Clear Failure Attribution** | On defeat, highlight the exact decisive cause (*hit by telegraphed slam*, *out of mana*, *flanked*) and one actionable counter/upgrade beside an instant `< 1.5 s` Retry button. | Showing a bare `"Game Over"` box that leaves players blaming random unfairness. |

## 2. Economy Equilibrium, RNG & Synergy Design

| # | Technique | How to Build It | Common Mistake to Prevent |
| --- | --- | --- | --- |
| 04 | **Faucet / Sink Equilibrium** | Map every resource entry (**Faucet**), exit (**Sink**), converter, and hard/soft cap in external data; pair endgame wealth with meaningful late-game sinks (rerolls, prestige crafts, high-risk wagers). | Late-game gold exploding to millions with nothing worthwhile left to buy. |
| 05 | **Soft-Lock Floor Protection** | Guarantee a zero-cost recovery path (free starter gear, salvage refund, repeatable safe bounty) so a struggling player can never spend themselves into an unwinnable bankruptcy state. | Charging mandatory repair/entry fees that permanently strand broke players. |
| 06 | **PRD, Bag-Shuffle & Pity Caps** | Replace raw independent RNG on rare drops, crits, and deck/room shuffles with **Pseudo-Random Distribution (PRD)**, **Bag-Shuffle**, or an explicit **Hard Pity Timer** bounding worst-case dry streaks. | Pure independent `5%` drops producing brutal 60-run dry streaks that cause rage-quits. |
| 07 | **Synergy Multiplication** | Design upgrades/relics that *transform or combine mechanics* (`dash leaves burning trail` + `burning foes explode on crit`) rather than dull linear `+5% damage` stat sticks. | Flooding draft pools with 40 interchangeable flat percentage boosts that never change play style. |
| 08 | **Anti-Dominant Choice Triads** | Offer `3` distinct options per draft/upgrade (e.g., Offense / Defense / Utility or distinct archetypes) and verify via simulation that no single pick strictly dominates TTK or win rate (`<= 1.35x` band). | One accidentally broken weapon/perk making every other unlock dead weight. |
| 09 | **Push-Your-Luck Escalation** | Offer optional risk/reward stakes (cursed shrines, double-or-nothing extraction waves, combo streak multipliers) where greedy players trade safety for big payoffs. | Flat mandatory grind with zero player-controlled risk escalation. |

## 3. Reward Cadence, Flow & Multi-Cohort Proof

| # | Technique | How to Build It | Common Mistake to Prevent |
| --- | --- | --- | --- |
| 10 | **Juicy Reward Reveal Cadence** | Stage chest/loot reveals in 4 micro-beats: **anticipation glow -> rarity telegraph (color + shape + pitch) -> burst reveal -> crisp before/after stat diff** (fast-skippable on repeats). | Dumping loot silently into an inventory log without fanfare or instant equip compare. |
| 11 | **Verb-Expanding Meta-Unlocks** | Favor meta-progression unlocks that open **new builds, weapons, routes, and synergies** over infinite flat HP/ATK multipliers that trivialize early game and gatekeep skill. | Requiring 10 hours of mandatory stat grinding before skilled players can beat Act 1. |
| 12 | **Micro / Meso / Macro Alignment** | Tie **Micro** (`5–30 s` combat verb) -> **Meso** (`3–15 m` room/run draft payoff) -> **Macro** (multi-run mastery unlocks) so every defeated run still yields tangible forward discovery. | Disconnected meta-currencies that feel unrelated to moment-to-moment gameplay. |
| 13 | **Transparent Fair Relief** | Keep difficulty curves honest; if using subtle dynamic relief (slightly kinder health-orb spawn at critical HP or guaranteed shop heal after a streak), clamp bounds tightly and never fudge displayed dice/odds. | Secretly rigging hit chances or enemy HP in ways players notice as cheap manipulation. |
| 14 | **Respect Player Time** | Clamp late-game XP/cost curves against exponential grind walls, save cleanly between rooms/checkpoints, and allow quick respec/experimentation so players test bold builds freely. | Punishing build experimentation with irreversible lockouts or multi-hour farm walls. |
| 15 | **1,000-Seed Multi-Bracket & Conservation Sim** | Run a deterministic seeded script over `1,000+` runs across **4 cohorts** (new, average, skilled, unlucky `p5`) using the **real game formulas**, asserting zero soft-locks, bounded faucet/sink ratios, bounded dry streaks, multi-bracket TTK parity (`1v1`, `2v1`, `2v2`, `2vPack`, `1P vs 2P Boss`), `> 65%` 2v2 aggro split, and `100%` resource conservation (`0` duplicate claims) under simultaneous contested actions. | Balancing numbers by intuition, testing only 1v1 solo fights, or shipping co-op claim races that burn consumables or duplicate captures. |

## 4. Campaign Pacing, Co-Op Supply Parity & Tactical Odds

| # | Technique | How to Build It | Common Mistake to Prevent |
| --- | --- | --- | --- |
| 16 | **Campaign-Compressed & Trade-Lock-Free Progression** | Eliminate external trade or online-only walls so every evolution or tier line completes inside a single-player or couch-co-op campaign; pull late unlocks forward so final forms see real Act 2–3 play, and normalize XP tables in single-victory units. | Locking iconic final tiers behind external trades or level thresholds reached only after the final boss. |
| 17 | **Co-Op Hub Supply Floors & Guest Drop Parity** | Enforce guaranteed minimum capture, ammo, and healing supply floors for **both** host and visiting profiles at every camp or healer hub, award `~85%` guest drop share, and grant shared codex/bestiary unlocks plus assist XP so drop-in partners scale cleanly. | Letting guest co-op profiles run dry on consumables or fall levels behind because only the host receives world pickups and codex unlocks. |
| 18 | **Stealth/Skill-to-Odds Coupling & Near-Miss Escalation** | Couple stealth, cover grass, backstrike, and stagger setup directly to `~2x` capture, crit, or loot odds so positioning pays off mechanically; stage `0–3` wobble/reveal near-miss telegraphs with breakout rebound courtesy. | Making stealth purely cosmetic or resolving rare captures/drops as opaque pass/fail rolls with punishing breakout locks. |

## Quick Progression & FTUE Audit Checklist

- [ ] Core verb playable within seconds; onboarding uses safe-room Rule of Three instead of modal walls.
- [ ] Drop weights normalize to `1.0`, hard pity caps dry streaks, and zero soft-lock bankruptcy states exist.
- [ ] Every tier/evolution line completes inside the campaign with zero external trade locks; co-op hubs enforce supply floors for host and guest (`~85%` drop share + shared codex/assist XP) and stealth/skill setup lifts odds (`~2x`) with `0–3` near-miss telegraphs.
- [ ] Upgrades/weapons create real synergies with zero strictly-dominant picks, multi-bracket TTK (`1v1`, `2v1`, `2v2`, `2vPack`, `1P vs 2P Boss`) stays balanced with `> 65%` 2v2 aggro split, and contested actions conserve `100%` of resources (`0` duplicate claims) in a 1,000-seed sim.
- [ ] Death recap shows clear failure attribution beside an instant `< 1.5 s` Retry path.
