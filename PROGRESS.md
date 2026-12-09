# PROGRESS — scheduled development runs

The active game is **Ay Kılıççısı** (`ay-kiliccisi/`, single-file WebGL game; the root `index.html` is a copy of
`ay-kiliccisi/dist/ay-kiliccisi.html`). The game's detailed design log lives in `ay-kiliccisi/PROGRESS.md`; this file
tracks the scheduled runs against the feature list below.

Build: `cd ay-kiliccisi && python3 tools/build.py && cp dist/ay-kiliccisi.html ../index.html`
Tests: `cd ay-kiliccisi && NODE_PATH=$(npm root -g) node test/harness.js test/<scenario>.js`

## Feature status

| # | Feature | Status |
|---|---|---|
| 1 | High-quality male protagonist character | **Mostly done.** Kael "Kara Zırh" sculpted model (~21k tris, 58 bones, PBR channels). Open: armor redesign requested by the user earlier; no face/unhelmeted variant. |
| 2 | Realistic 3D character animations | **In progress.** All motion is procedural (joint angles + IK). Run 1 added terrain foot IK and gait detail for the hero (see below). |
| 3 | Integration of submitted GLB models | Partial: dragon (own clips), elf body for the Demon Queen, hair GLB; others used for skeleton proportions only. |
| 4 | Multiple animals and creatures | Partial: wolves, goblins (3 kinds), crocodile, dragon. No deer/birds/dungeon creatures yet. |
| 5 | Creature taming and AI | Partial: wolves can be fed/tamed; Veyra companion AI; vision cones + alerting. No general taming system in this game. |
| 6 | Open world, combat, inventory, progression | Largely done (2.8 km map, stance combat, loot/rarity, smith, skills, quests). World expansion list is open. |
| 7 | Android performance and mobile controls | Partial: touch controls + PS-style layout, LOD for outlines; never measured on a real phone. |

## Completed

### Run 1 — 2026-12-09: hero locomotion realism (feature 2, protagonist animations)
- **Terrain foot IK** (`src/30-player-model.js`: `legIK`, `footPlant`): each foot samples the ground under it; the pelvis
  drops so the downhill foot can reach; two-bone leg IK with forward/outward knee pole; planted soles tilt to the slope
  normal, lifted feet keep their swing pose. Smoothed, and off in the air, on water, while lying or in takedowns.
  Measured on a 0.48 slope: without IK feet were +6 cm / −4 cm off the ground; with IK both within 0.6 cm.
- **Gait detail** (`src/55-player.js` `poseTarget`): pelvis yaw counter to the shoulders, hip drop on the swing side,
  heel strike (toe up) and toe-off (heel up, toes bend), double-dip vertical bob, head counter-rotation.
- **Lean**: the body leans into turns in proportion to speed × turn rate, and forward/back with acceleration.
- **Idle**: slow weight shift from foot to foot (pelvis roll, knee straighten/relax) and breathing in the shoulders.
- New test `ay-kiliccisi/test/s-anim.js` (10 checks). Fixed two stale checks in `test/s-ui.js` (charge auto-releases
  at 1.3 s; the save test now waits for the 6 s autosave instead of relying on timing).
- Regression: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-assn 5/5, s-ui 7/7, s-save 1/1, s-anim 10/10.

## Next priorities
1. Feature 2 continued: carry foot IK + gait to Veyra and the NPC humanoids (they share `makeHumanRig`); keyframe clip
   layer for attacks (anticipation/follow-through curves instead of linear `lp/sst` blends); hand IK onto the sword grip during the run cycle.
2. Feature 1: hero armor redesign pass (user request in `ay-kiliccisi/PROGRESS.md`), plus an optional unhelmeted head.
3. Feature 4/5: new creatures (deer, birds, dungeon skeleton/spider) with taming hooks generalised beyond wolves.
4. Feature 7: performance budget per quality level; validate on a real Android device.
