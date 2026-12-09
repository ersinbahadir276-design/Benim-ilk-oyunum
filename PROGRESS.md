# PROGRESS — scheduled development runs

The active game is **Ay Kılıççısı** (`ay-kiliccisi/`, built into `ay-kiliccisi/dist/ay-kiliccisi.html`, copied to the root `index.html`).
The older taming game lives on as `yaban.html` (`src/`). Detailed per-session history for the game itself: `ay-kiliccisi/PROGRESS.md`.

Build: `cd ay-kiliccisi && python3 tools/build.py && cp dist/ay-kiliccisi.html ../index.html`
Tests: `cd ay-kiliccisi && NODE_PATH=$(npm root -g) node test/harness.js test/<s-mech|s-loop|s-stance|s-hero>.js`
Character models: `cd ay-kiliccisi/tools/sculpt && npm install` once, then `node --max-old-space-size=6000 tools/sculpt/build.mjs <model>` from `ay-kiliccisi/`.

## Feature status (priority order)

| # | Feature | Status |
|---|---|---|
| 1 | High-quality male protagonist character | **In progress.** Kael (black plate armour, sculpted SDF model, 58 bones) exists. Run 1 added more detail to the armour. |
| 2 | Realistic 3D character animations | Not started. All motion is procedural poses plus IK; there is no keyframe clip system. |
| 3 | Integration of submitted GLB models | Partial. The dragon, elf body (queen) and hair GLB are used. The other GLBs give only skeleton proportions. |
| 4 | Multiple animals and creatures | Partial. Ay Kılıççısı has wolves, goblins (3 kinds), crocodile and dragon. yaban.html has 14 species. |
| 5 | Creature taming and AI | Partial. Vision cones, alerts and the Veyra companion AI work. Full taming exists only in yaban.html. |
| 6 | Open world, combat, inventory, progression | Mostly done: 2.8 km map, stance combat, loot, levels, smith, quests. Not yet done: dungeons, larger regions. |
| 7 | Android performance and mobile controls | Partial. The touch layout works. Not tested on a real Android device, only measured with software WebGL. |

No feature is marked complete yet.

## Completed

### Run 1 — 2026-12-09 (feature 1: protagonist)
- New armour details on Kael's sculpted model (`ay-kiliccisi/tools/sculpt/models/hero.mjs`):
  - a raised bronze crescent-moon crest with a glowing pale **moonstone** (new `gem` emissive material) on the breastplate, for the "Moon Swordsman" identity;
  - the chest engraving now actually cuts into the plate. The groove paths sat ~2.5 cm in front of the surface, so they never showed. They are now projected onto it with `onSurf`;
  - a crimson **front tabard** with a frayed hem and a bronze band, weighted to hips and thighs so it follows the legs;
  - a bronze **frame around the burning T-slit** of the helm, so the face reads at a distance.
  - The model grew from 21.0k to 22.4k triangles.
- Tool fix: `tools/sculpt/build.mjs` now refills the uncommitted `cache/` from `data/models.js` first. Before, rebuilding one model on a fresh clone removed every other model from the game.
- Tests: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-hero screenshots with no errors.
- Tried and dropped: raised bronze filigree lines. At this triangle budget the thin lines smeared the bronze colour over the whole breastplate.

## Next priorities
1. Protagonist (continue): make the cape and tabard swing on their own (spring bones, CapeA/B/C exist), add an unhelmeted head with hair for cutscenes and the menu, and add a cheaper second model for far-away views.
2. Realistic animations: a keyframe clip system for the hero (idle breathing, sword draw, attack swings) blended with the current IK.
3. Use more of the submitted GLBs as real meshes, not just skeletons, where the licence allows it.
