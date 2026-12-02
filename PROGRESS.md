# PROGRESS — scheduled development runs

The live game is **Ay Kılıççısı** (`ay-kiliccisi/`, shipped as `ay-kiliccisi/dist/ay-kiliccisi.html` and copied to the
root `index.html`). The detailed design log for that game is `ay-kiliccisi/PROGRESS.md`. This file tracks the
scheduled-run feature list. The older game, Yaban Yoldaşları, lives at `yaban.html` + `src/`.

How to build and test (see `ay-kiliccisi/PROGRESS.md` for more):
- Model: `cd ay-kiliccisi/tools/sculpt && npm install`, then `node --max-old-space-size=6000 tools/sculpt/build.mjs hero` (run from `ay-kiliccisi/`).
  **`tools/sculpt/cache/` is not in git.** In a fresh checkout, run `node tools/sculpt/unpack-cache.mjs` first.
  If you skip this step, `data/models.js` loses every other model.
- Game: `python3 tools/build.py`, then `cp dist/ay-kiliccisi.html ../index.html`.
- Tests: `NODE_PATH=$(npm root -g) node test/harness.js test/s-mech.js` (also `s-loop.js` and `s-stance.js`).

## Feature status

| # | Feature | Status |
|---|---|---|
| 1 | High-quality male protagonist character | **In progress.** Kael has a sculpted 21k-triangle armoured model with metal and gloss channels. Still open: the armour redesign the user asked for (breastplate, pauldrons and legs read as bulky), and the face and hair under the helm (never shown) |
| 2 | Realistic 3D character animations | Not started as a separate system. Every move is procedural (joint angles + IK). Needs keyframe clips + blending (see ANALIZ.md §3) |
| 3 | Integration of submitted GLB models | Partial: dragon, the elf body (queen) and the hair GLB are in the game. The other submitted GLBs are used only for skeleton proportions |
| 4 | Multiple animals and creatures | Partial: wolves, alpha wolf, goblins (3 kinds), crocodile, dragon. Planned but missing: skeleton, spider, golem, deer and birds |
| 5 | Creature taming and AI | Partial: vision cone + alert AI, Veyra companion AI, wolf feeding. No general taming system yet in Ay Kılıççısı (Yaban had one) |
| 6 | Open world, combat, inventory, progression | Mostly done: 2.8 km map, Tsushima-style combat, 4 stances, loot/rarity, levels, skills, blacksmith. Still open: dungeons and a larger map |
| 7 | Android performance and mobile controls | Partial: touch layout (PlayStation style), outline LOD at 30 m, portrait mode. Not yet tested on a real device, no HUD editor |

## Completed
- (run 1) Protagonist helm and gauntlets: armour detail pass (see below). This is not the whole feature 1.

## Run log

### Run 1 — 2026-12-02 (feature 1: protagonist)
- Read the project state: no root PROGRESS.md existed, so this file was created. No uncommitted changes. Open PRs #4 and #5 were left alone.
- **Great helm reshaped** (`tools/sculpt/models/hero.mjs`): flatter sides (half-width 0.114 → 0.106) and a sharper beak (30° → 37° faces).
  The old brow was two loose cones that showed up as stray gold sticks. It is now a gold band that follows the helm surface.
  New parts: cheek plates and a keel on the chin. The T-slit still glows.
- **Gauntlets**: new knuckle plate with a gold rim and four knuckle spikes (gadlings) on each hand.
- Rebuilt the hero mesh (21,000 triangles, same budget as before) and checked that the other 15 models in `data/models.js` are byte-identical.
  New `tools/sculpt/unpack-cache.mjs` refills the untracked sculpt cache from `data/models.js`. Without it, a model rebuild in a fresh clone would wipe the other models.
- Rebuilt `dist/` and the root `index.html`.
- Tests: s-mech 47/47, s-loop 71/71, s-stance 11/11, no page errors. In-game screenshots checked with s-hero.js.

## Next priorities
1. Feature 1: redesign the breastplate and pauldrons so they are less round, with sharper plate edges. Slim the thigh and cuisse volume.
   Make the sabatons longer and pointed.
2. Feature 2: a keyframe clip player for the hero (idle, walk, run, light-attack chain), blended with the existing procedural IK.
3. Feature 4/5: the first new creature (deer or skeleton) built with the sculpt pipeline, using the existing perception AI.
