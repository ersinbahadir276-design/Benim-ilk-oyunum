# PROGRESS — scheduled development runs

This file tracks the automated (scheduled) development runs. The main game is **Ay Kılıççısı**
(`ay-kiliccisi/`, built to `ay-kiliccisi/dist/ay-kiliccisi.html`, copied to the root `index.html`).
The game's own detailed roadmap and session log is in `ay-kiliccisi/PROGRESS.md`; read both.

## Feature list (in priority order)

| # | Feature | Status |
| --- | --- | --- |
| 1 | High-quality male protagonist character | In progress: Kael "Kara Zırh" SDF-sculpted model is in the game; armor redesign pass 1 done (run 1). Not finished |
| 2 | Realistic 3D character animations | Partial: procedural pose animation (`src/55-player.js`), no keyframed/mocap clips in Ay Kılıççısı |
| 3 | Integration of submitted GLB models | Partial: dragon GLB, hair GLB and elf body are in; other submitted GLBs are used only for skeleton proportions |
| 4 | Multiple animals and creatures | Partial: wolves, alpha wolf, crocodiles, dragon, goblins (14 species exist only in the older `yaban.html` game) |
| 5 | Creature taming and AI | Partial: wolf feeding and perception AI; full taming exists only in `yaban.html` |
| 6 | Open world, combat, inventory, progression | Mostly done (combat, loot, 4 slots, levels, quests, altars); the world expansion list in `ay-kiliccisi/PROGRESS.md` is still open |
| 7 | Android performance and mobile controls | Partial: touch controls in a PlayStation-style layout and software-WebGL perf tests; not tested on a real Android device |

## Completed
- (none of the 7 features is fully complete yet)

## Run log

### Run 1 — 2026-12-10 (feature 1: male protagonist)
- No root PROGRESS.md existed, so this file was created. The working tree was clean, and there was no open-issue tracking in the repository.
- Hero armor redesign, pass 1 (`ay-kiliccisi/tools/sculpt/models/hero.mjs`, rebuilt into `data/models.js`):
  - A glowing pale-blue **crescent-moon emblem** in a raised bronze rim on the breastplate, the "Moon Swordsman" sign, readable from game-camera distance.
  - A central keel ridge under the emblem.
  - A **crimson tabard** with a bronze V hem hanging from the belt between the tassets. It is skinned to the hips and both thighs, so it follows the legs when running.
  - **Cape clasps** (bronze discs with moon-stone gems) joined by a sagging chain across the fur mantle.
  - A leather belt pouch with a clasp on the right hip.
  - The hero triangle budget went from 21k to 24k (the emblem was lost to simplification at 21k).
  - I tried a diagonal baldric across the chest and removed it. It rendered jagged at this triangle budget and covered the emblem.
- Fixes:
  - The game also saves on `beforeunload` (`src/60-game.js`). Before this, progress made in the last few seconds before a reload could be lost, because `pagehide` alone did not fire in that case.
  - `test/s-ui.js` was updated for the PlayStation button layout (△ = heavy charge, □ = light). It was still testing the old "hold SALDIR" behaviour.
- Tests: s-mech 47/47, s-loop 71/71, s-ui 8/8 (was 5/7), s-stance 11/11, s-assn 5/5, s-save 1/1. In-game screenshots (s-hero) checked visually.
- The sculpt cache was rebuilt by decoding the existing `data/models.js`, because `tools/sculpt/cache/` is gitignored. That kept the king model, whose source elf GLB is not in the repo.

## Next priorities
1. Protagonist pass 2: a reworked helm silhouette (the T-slit glow is oversized), better gauntlets and knuckle plates, and sword-belt asymmetry made to work at the triangle budget. Consider a far LOD.
2. Animations (feature 2): add a keyframe or clip layer for idle breathing, hit reactions and a cape/tabard secondary-motion spring.
3. Creatures (feature 4): bring at least one new creature into Ay Kılıççısı (skeleton/undead or spider, per the user's dungeon wish list).
