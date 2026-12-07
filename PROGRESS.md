# PROGRESS — scheduled development runs

The active game is **Ay Kılıççısı** (`ay-kiliccisi/`, built to `ay-kiliccisi/dist/ay-kiliccisi.html`, copied to root `index.html`).
The older taming prototype lives in `yaban.html` + `src/`. Detailed design log: `ay-kiliccisi/PROGRESS.md`.

## Feature status

| # | Feature | Status |
| - | --- | --- |
| 1 | High-quality male protagonist (Kael, "Kara Zırh") | **In progress** — SDF-sculpted model (~21k tris, 58 bones) in game; helm face redesigned (run 1). Remaining: hip lames/tasset banding, thigh–knee gap, faceted fur at close range, pauldron spikes |
| 2 | Realistic 3D character animations | Not complete — procedural pose system; no clip-based locomotion/attack set for Kael yet |
| 3 | Integration of submitted GLB models | Partial — dragon (own clips), queen hair GLB, elf body; others used only for skeleton proportions |
| 4 | Multiple animals and creatures | Partial — wolves, goblins (+archers, chief), crocodile, dragon, Alpha wolf; no skeletons/spiders/golems yet |
| 5 | Creature taming and AI | Partial — vision-cone perception + group alerts, Veyra utility AI companion, wolf feeding; full taming only in old `yaban.html` prototype |
| 6 | Open world, combat, inventory, progression | Mostly done — 2.8 km map, Tsushima-style combat, loot/rarity, levels, skills, smith, quests; world expansion (dungeons, towns) pending |
| 7 | Android performance and mobile controls | Partial — touch layout (PS-style), portrait/landscape, perf test with software GL; no real-device test |

## Completed
- Run 1 (2026-12-07): **Protagonist helm redesign.** The old 2.6-voxel T-slit became an orange smear after mesh
  simplification. Replaced with a recessed dark eye band, a bronze nasal bar, two separate slanted ember-eye
  parts (glow stays sharp), wider rounded breath grooves, new `void` material; fur displacement calmed
  (less spiky). Model rebuilt (20.7k tris), game rebuilt, root `index.html` synced.
  Also: cache-safe rebuild — `tools/sculpt/cache` is gitignored, so it was restored from `data/models.js` first
  (rebuilding without it would drop every other model).

## Tests (run 1)
- s-mech 47/47, s-stance 11/11, s-loop 70–71/71 (Kırık Diş boss tests are random/flaky; different check fails per run, also passes 71/71)
- s-ui 6/7 — "SALDIR hold = heavy" fails **on the unchanged baseline too** (pre-existing)

## Next priorities
1. Protagonist: rework tassets/hip lames and close the thigh–knee gap; smoother fur; re-render review.
2. Fix pre-existing s-ui heavy-attack touch test failure.
3. Make Kırık Diş tests deterministic (seeded attack choice).
4. Then feature 2: dedicated Kael animation set (idle breathing, run cycle, heavy swing).

## Notes for next run
- Restore sculpt cache before any `build.mjs` call: decode `ay-kiliccisi/data/models.js` (gzip+base64 per model) into `tools/sculpt/cache/*.bin`.
- `cd ay-kiliccisi/tools/sculpt && npm install` once; hero rebuild ≈ 50 s.
- Views: `NODE_PATH=$(npm root -g) node test/view.js hero <out> '0.2,0.0,1.1,1.85'` (helm close-up).
