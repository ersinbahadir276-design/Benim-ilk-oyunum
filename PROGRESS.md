# PROGRESS — scheduled development runs

The active game is **Ay Kılıççısı: Kara Zırh** (`ay-kiliccisi/`, published as root `index.html`).
Detailed history and design notes: `ay-kiliccisi/PROGRESS.md`. The old game is `yaban.html`.

## Feature list (priority order) and status

| # | Feature | Status |
|---|---|---|
| 1 | High-quality male protagonist character (Kael, Kara Zırh) | **In progress**: sculpted SDF model (~21k tris, 58 bones) exists; helm/horns reworked (run 1). Still to do: armour polish (pauldrons, gauntlets/hands, fur mantle), visor faceting |
| 2 | Realistic 3D character animations | Not started this series (poses are procedural: joint angles + IK; no keyframe clips) |
| 3 | Integration of submitted GLB models | Partly done earlier (dragon, elf body for the queen, hair GLB) |
| 4 | Multiple animals and creatures | Partly done earlier (wolves, goblins, croc, dragon) |
| 5 | Creature taming and AI | Partly done earlier (Veyra companion AI; taming lives in old game `yaban.html`) |
| 6 | Open world, combat, inventory, progression | Largely done earlier (see `ay-kiliccisi/PROGRESS.md`) |
| 7 | Android performance and mobile controls | Partly done earlier (PlayStation-style touch layout, perf test) |

## Completed

- [x] Run 1 (2026-12-01): hero helm rev. 2 — see log below.

## Run log

### Run 1 — 2026-12-01
- **Hero helm and horns redesigned** (`ay-kiliccisi/tools/sculpt/models/hero.mjs`):
  - Separate keeled "sparrow-beak" visor that stands proud of the dome (a visible step at its edge) and juts forward toward the chin.
  - Angled, frowning eye slits (V shape) replace the flat T-slit; the glow decal follows them.
  - The tall fin crest is replaced by a bronze roped ridge with studs; the bronze brow follows the visor's V.
  - Horns: smooth ram sweep that curls forward at the tip, with fine growth rings (the old lumpy sine ripple is gone), seated in bronze collars.
  - Floating rivets removed. Triangle count is unchanged (20.9k), so CPU skinning cost on phones is the same.
- **Tooling:** the sculpt cache (`tools/sculpt/cache/`, gitignored) was missing, so building one model would have dropped the others from `data/models.js`. The cache was seeded by decoding the current `data/models.js` (round trip checked byte-identical), then only `hero` was rebuilt. Next run: do the same before any `build.mjs <name>`; the `king` model cannot be regenerated without the elf GLB.
- **Test fix:** `s-ui` "hold ATTACK = charge, release = heavy" was failing before this run because it was timing-dependent: a full charge auto-fires the heavy at 1.3 s, and the heavy ends ~0.75 s later. The test now holds for 0.7 s and samples 0.12 s after release.
- **Tests:** s-mech 47/47, s-loop 71/71, s-stance 11/11, s-ui 7/7, s-save 1/1. The save/restore check inside s-ui is intermittently flaky (failed once in 3 runs, passes on rerun).

## Next priorities
1. Hero (feature 1), continued: gauntlets/hands (currently thin mitten points), cleaner pauldron spikes, fur mantle less spiky, reduce visor faceting (maybe give the head more of the triangle budget).
2. Then feature 2: a keyframe clip system for the hero (idle breathing, walk/run cycles with foot locking) blended with the existing procedural poses.
3. Look into the flaky s-ui save/restore check.
