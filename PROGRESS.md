# PROGRESS — scheduled development runs

The active game is **Ay Kılıççısı** (`ay-kiliccisi/`, published as root `index.html`). Its detailed design log
and roadmap live in `ay-kiliccisi/PROGRESS.md`; this file tracks the scheduled task's feature list.
(`yaban.html` + `src/` is the older taming game, kept for reference.)

## Completed
- (none of the seven features below is fully finished yet)

## Feature status
| Feature | Status |
| --- | --- |
| High-quality male protagonist character | **In progress** — Kael sculpted (21k tris, PBR channels); helm redesigned (run 1). Armor body redesign still pending. |
| Realistic 3D character animations | Not started this series (procedural poses exist) |
| Integration of submitted GLB models | Partial (dragon, elf body, hair GLB in game) |
| Multiple animals and creatures | Partial (wolves, goblins, croc, dragon) |
| Creature taming and AI | Partial (Veyra companion AI, wolf feeding) |
| Open world, combat, inventory, progression | Mostly built; dungeon/region expansion pending |
| Android performance and mobile controls | Partial (touch layout, outline LOD); no real-device test |

## Run log
### Run 1 — 2026-12-09
Feature: high-quality male protagonist (`ay-kiliccisi/tools/sculpt/models/hero.mjs`).
- Replaced the large glowing T-slit with two narrow, scowling eye slits split by a raised visor keel.
- Replaced the messy angled breath holes with three clean horizontal vents per cheek.
- Added riveted cheek plates flaring over the jaw (kept clear of the visor so surfaces don't fight).
- Third tasset lame is now steel with a thin bronze edge instead of a thick gold band.
- Rebuilt `data/models.js` (other models unchanged; restored into `tools/sculpt/cache/` from the existing file first) and `dist/` + root `index.html`.
- Tests: s-mech 47/47, s-loop 71/71, s-stance 11/11.

## Next priorities
1. Protagonist: cuirass redesign (pectoral shaping, fauld detail), smoother fur mantle, thinner forearm/gauntlet silhouette; verify in-game close-up camera.
2. Protagonist: an unhelmeted head/face option (for story panels).
3. Then move to realistic animations (idle breathing, weight shift, foot IK on slopes).
