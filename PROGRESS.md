# PROGRESS — scheduled development runs

The main game is **Ay Kılıççısı** (`ay-kiliccisi/`, shipped as root `index.html`). Its detailed design log and
roadmap is `ay-kiliccisi/PROGRESS.md`. The older taming game "Yaban Yoldaşları" lives in `src/` + `yaban.html`.
This file tracks the scheduled task's feature list. A feature is only ticked when it is actually finished.

## Feature list (priority order)
- [ ] High-quality male protagonist character (Kael, Kara Zırh) — sculpted 21k-tri armored model exists; in progress
- [ ] Realistic 3D character animations — all poses procedural (joint angles + IK); no keyframe clip system yet
- [ ] Integration of submitted GLB models — elf body, hair, dragon in use; `assets/models/hero*.glb` only in the old game
- [ ] Multiple animals and creatures — wolves, croc, dragon, goblins (Ay Kılıççısı); 14 species in the old game
- [ ] Creature taming and AI — perception/AI done for enemies; taming exists only in the old game
- [ ] Open world, combat, inventory, and progression systems — largely implemented (see ay-kiliccisi/PROGRESS.md), world expansion open
- [ ] Android performance and mobile controls — touch layout done; not measured on a real device

## Completed
- Run 2026-12-10 (protagonist): cape and new front tabard now have secondary motion
  - `heroCloth()` (`ay-kiliccisi/src/31-hero.js`): damped springs on the 3 cape bones (CapeA/B/C were never
    animated before, so the cape was rigid) and 2 new tabard bones (TabA/TabB). Gravity keeps cloth hanging
    straight in the world, running/falling/acceleration flare it, turning sways it sideways, and hard limits
    keep the cape behind the back thigh and the tabard in front of the forward thigh. Sub-stepped and clamped
    so frame hitches cannot blow it up.
  - Sculpt (`tools/sculpt/models/hero.mjs`): crimson pleated front tabard with ragged hem and a raised bronze
    crescent + stitched diamond (Ay Kılıççısı emblem); a leather pouch with a bronze clasp on each hip.
    Model rebuilt: 21,070 tris (budget 21k), skeleton 58 → 60 bones.
  - Tests: new `ay-kiliccisi/test/s-cloth.js` 9/9; regression s-mech 47/47, s-loop 71/71, s-stance 11/11.

## Next priorities
1. Protagonist: hands/gauntlet detail at close range, LOD for distant view, and confirm with the user whether the
   armour redesign they asked for is satisfied (then tick the feature).
2. Animations: keyframe clip system for the hero (idle breathing/weight shift, run cycle with hip sway and
   arm counter-swing, landing recovery) blended over the procedural poses.
3. Cape collision with the sword during big swings (currently it can pass through).

## Notes for the next run
- Rebuilding sculpted models needs `tools/sculpt/cache/*.bin` for every model, because `build.mjs` reassembles
  `data/models.js` from the cache. The cache is git-ignored: first extract all entries from `data/models.js`
  (gunzip each base64 value; note the first entry sits on the `const MODELS={` line).
- `test/s-skel.js` regenerates `skeletons.json`; only take the `hero` part if other kinds come out different.
