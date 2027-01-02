---
name: sop-balance-pass
description: "SOP: Run a data-driven game balance and tuning pass backed by an executable simulation, parameter diff and regression checks."
---

# SOP: Balance pass

## Steps

1. Load `constitution`, `game-design`, `scout`, the single auto-detected `engine-*` skill, and `game-economy-and-loops` when tuning economies, loot or progression; inspect existing tuning tables, formulas and `docs/zstack/knowledge.md` without dumping unrelated files (Article 10, Article 11).
2. State the balance goal and failure symptoms clearly (for example target TTK range, `baseMaxHp` scaling invariance, softened affinity multipliers preserving `0x` immunities, co-op/multi-bracket parity across `1v1`, `2v1`, `2v2`, `2vPack`, and `1P vs 2P Boss`, `> 65%` 2v2 aggro split, hub supply-floor anti-starvation, contested-claim `100%` resource conservation, or economy sink/faucet ratios) using `plan` if scope or trade-offs are ambiguous (Article 3, Article 8).
3. Run a deterministic, seeded baseline simulation over the real gameplay formulas (building a small throwaway or reusable sim script if none exists; Article 6, Article 9) and record baseline percentiles (min, median, p95, degenerate edge cases, multi-bracket TTK parity, `baseMaxHp` scaling invariance, hub supply floors, and contested-action refund conservation).
4. Adjust only the externalized tuning data (or fix root formula bugs in code if data alone cannot fix the cause, such as arena HP leaking into percentage damage or saved units; Article 5), keeping every change minimal and reversible (Article 1).
5. Re-run the exact same seeded simulation plus project tests to prove the before/after metric shift and confirm no new soft-locks, negative values, guest supply starvation, duplicate contested claims, or dominant exploits were introduced (Article 4, Article 6).
6. Write a proof-backed Markdown summary artifact outside Git comparing baseline vs. tuned metrics and parameter diffs, without committing unless requested.

## Done when

- Baseline and tuned outputs were produced by executing the real gameplay formulas under identical seeds.
- Exact tuning parameter diff and before/after metric comparison are reported (covering applicable `baseMaxHp` invariance, softened affinity curves, multi-bracket TTK/aggro parity, hub supply floors, and `100%` contested-claim resource conservation).
- Automated tests pass (or unavailable test runners are disclosed honestly) and no magic constants were hardcoded into simulation loops.

## Reply

Return a concise reply linking the summary artifact, presenting a compact **Before vs. After** simulation table and parameter diff, citing any Constitution Articles that guided a trade-off (`Title (Article N)`), listing human feel checks under **Playtest & feel check**, and offering up to three **Next steps**.
