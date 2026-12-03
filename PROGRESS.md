# PROGRESS: scheduled development routine

This file tracks the scheduled "continue developing" routine. The detailed design log for the main game
(Ay Kılıççısı, `ay-kiliccisi/`) is in `ay-kiliccisi/PROGRESS.md` (Turkish). The site entry point `index.html`
is a copy of `ay-kiliccisi/dist/ay-kiliccisi.html`. The older game `yaban.html` (Yaban Yoldaşları) is kept as is.

## Feature checklist (routine priority order)

A box is ticked only when the feature is actually finished.

- [ ] High-quality male protagonist character: **in progress**. Kael "Kara Zırh" is a sculpted (SDF) armoured knight,
      about 25k triangles and 58 bones. The armour redesign the user asked for is under way (see run 1).
- [ ] Realistic 3D character animations: procedural pose system (55-player.js). Not motion-captured or keyframed yet.
- [ ] Integration of submitted GLB models: partial. The dragon, knight statue, elf body (queen) and hair GLB are in the game.
      The other GLBs only supply skeleton proportions.
- [ ] Multiple animals and creatures: wolves, alpha wolf, crocodile, dragon, goblins (+ archers, chief) and Veyra.
      Still to add: dungeon and night creatures (skeleton, spider, golem…).
- [ ] Creature taming and AI: perception (vision cone, alerts), wolf feeding and the Veyra companion AI exist.
      There is no creature-companion system in Ay Kılıççısı yet (the old yaban.html has one).
- [ ] Open world, combat, inventory, and progression: combat, loot, inventory, levels, shrines and quests are done.
      The map expansion is still open (snow region, harbour, town, dungeons).
- [ ] Android performance and mobile controls: PlayStation-style touch layout, outline LOD at 30 m. Not tested on a real device.

## Completed (by run)

### Run 1 (2026-12-03): protagonist armour, pass 1
- Hero sculpt (`ay-kiliccisi/tools/sculpt/models/hero.mjs`):
  - crimson **tabard** hanging from the belt, with a raised bronze border and a crescent/star emblem. It is weighted
    to the hips and both thighs, so it sways when running without tearing, and it hides the boxy crotch.
  - **moon-sword crest** in raised bronze on the breastplate (a crescent with an upright blade and crossguard).
  - leather **belt pouches** with bronze clasps on both hips (side-back, clear of the tassets and cape).
- Sculpt pipeline (`tools/sculpt/mesh.mjs`): new opt-in `matWeight`. Each raw vertex's material colour now goes into
  meshoptimizer's `simplifyWithAttributes`, so trim, emblems, cuffs and greave bands keep sharp colour edges instead
  of being smeared across large triangles. Other models are unchanged until they opt in.
  Hero: 21.0k → 24.9k triangles.
- Test fix: `test/s-ui.js` held the attack button for 2.5 s, but the charge auto-releases at 1.3 s, so the test
  failed even before this change. It now holds for 1 s.
- Tests: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-ui 7/7, s-save 1/1, s-perf ran with no errors.
  s-hero screenshots checked (front, run, back).

## Next priorities
1. Protagonist pass 2: turn on `matWeight` for the other humanoids and Veyra (sharper trim everywhere), and make a
   lighter distant LOD for the hero (about 12k triangles) to pay back the extra triangles on phones.
   Consider an unhelmeted head for story panels.
2. Animations: add secondary motion (cape and tabard springs on CapeA/B/C), foot IK on slopes, and smoother
   blending between pose states.
3. Creatures: the first dungeon or night creature (skeleton warrior) with its own sculpt and AI.
