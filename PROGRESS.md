# PROGRESS — scheduled development runs

Active game: **Ay Kılıççısı: Kara Zırh** (`ay-kiliccisi/`, built to `ay-kiliccisi/dist/ay-kiliccisi.html`, also copied to the root `index.html`).
The detailed design log, roadmap and session history is `ay-kiliccisi/PROGRESS.md`; this file tracks the scheduled-task feature list.
The older game *Yaban Yoldaşları* (`src/`, `yaban.html`) is not being developed further.

## Feature list status

| # | Feature | Status | Notes |
|---|---|---|---|
| 1 | High-quality male protagonist character | **Partly done** | Kael (Kara Zırh): sculpted SDF model, 58 bones, ~21k tris, PBR channels. Still open: the armor redesign the user asked for (no design brief yet). |
| 2 | Realistic 3D character animations | **In progress** | All motion is procedural (joint angles + IK). Run 1 added leg IK on terrain, heel-toe roll, pelvis twist and roll, and idle weight shift. |
| 3 | Integration of submitted GLB models | Partly done | Dragon (own clips), elf body (queen), hair GLB, skeleton proportions from berserk_armor, kawaiope, aldrich and gwyndolin. Gwyndolin is for a phase-3 boss. |
| 4 | Multiple animals and creatures | Partly done | Wolves, goblins (melee, archer, chief), crocodile, dragon. Missing: deer, birds, skeletons, spiders, golems and other dungeon creatures. |
| 5 | Creature taming and AI | Partly done | Wolf taming and companion AI, Veyra companion AI, sight cones with alerting. No taming for other species. |
| 6 | Open world, combat, inventory, progression | Mostly done | 2.8 km map, Tsushima-style combat, loot, smith, skills and stances. Open: larger map, dungeons, guild. |
| 7 | Android performance and mobile controls | Partly done | Touch layout (PlayStation style), portrait/landscape, far outline culling. Not tested on a real device. No HUD editor or graphics settings. |

## Completed
- (Before the scheduled runs) See `ay-kiliccisi/PROGRESS.md`, sessions 2–7.

## Run log
### Run 1 — 2026-12-07 · Feature 2 (animations)
- `src/32-footik.js` (new): hero leg IK. Each leg is re-solved as a two-bone chain so both feet plant on sloped terrain. The pelvis sinks for the lower foot, the feet pitch to the slope, and abduction is included when sampling the ground. It fades out in the air, while wading, in rolls, ragdoll and finishers.
- Walk/run cycle: heel-toe foot roll, pelvis twist toward the forward leg (the spine cancels it so shoulder counter-swing is kept), pelvis drop on the swing side. Idle now has a slow weight shift.
- `applyPose`: pelvis yaw/roll and per-foot pitch channels. The root height can be pinned (`rootE`) so IK changes don't lift the body.
- Test `test/s-footik.js` (6 checks): on a 0.32 slope the foot height difference drops from 9.8 cm (IK off) to 1.1 cm (IK on). No foot sinks while walking up and down the slope.
- Regressions: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-save 1/1 (it failed once on timing and passed on 2 reruns). s-ui is 6/7, and that one failure already happens on the previous build: the test still expects the old "hold ATTACK = heavy" touch behaviour from before the session-7 PlayStation layout.

## Next priorities
0. Update `test/s-ui.js` to the session-7 button layout (the heavy attack is now △).
1. Feature 2: keyframed clip layer for the hero (attack anticipation, follow-through, hit reactions); turn-in-place steps; IK for NPCs and goblins (`gaitPose`) on slopes.
2. Feature 1: armor redesign for Kael — needs a design direction from the user.
3. Feature 4: first dungeon creatures (skeleton, spider) using the sculpt pipeline.
4. Feature 7: graphics quality setting and FPS cap; HUD editor.
