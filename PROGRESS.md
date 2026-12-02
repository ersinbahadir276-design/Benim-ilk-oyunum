# PROGRESS: scheduled development runs

The scheduled task reads this file at the start of each run. The main game is **Ay Kılıççısı**
(`ay-kiliccisi/`, published as the root `index.html`). The older three.js prototype
"Yaban Yoldaşları" lives in `src/` + `yaban.html`. The detailed design log of the main game is in
`ay-kiliccisi/PROGRESS.md` (in Turkish).

## Feature status

| # | Feature | Status |
|---|---------|--------|
| 1 | High-quality male protagonist | **Mostly done.** Kael "Kara Zırh" is a sculpted SDF model (~21k tris, 58 bones, gloss/metal/glow channels). Still open: the user asked for an armour redesign but did not say what should change, so this needs their art direction. |
| 2 | Realistic 3D character animations | **In progress.** The hero locomotion layer was added in run 1 (see below). Still open: attack clips, hit reactions, secondary motion, NPC/enemy gaits. |
| 3 | Integration of submitted GLB models | Partly done: dragon (with its own clips), elf body for the queen, the user's hair GLB, and the knight statue. The yaban prototype loads `hero.glb` plus the animation GLBs. Not every submitted GLB is used; see the model table in `ay-kiliccisi/PROGRESS.md`. |
| 4 | Multiple animals and creatures | Partly done: wolves, alpha wolf, crocodiles, goblins (3 kinds), dragon. The yaban prototype has 14 species. |
| 5 | Creature taming and AI | Partly done: perception cones, group alerts, the Veyra companion with utility AI, and wolf feeding. Full taming exists only in the yaban prototype. |
| 6 | Open world, combat, inventory, progression | Largely done: 2.8 km map, 4 stances, parry/dodge/posture/execution, loot with rarities, 7-tab system menu, levels, skills, blacksmith, quests. |
| 7 | Android performance and mobile controls | Partly done: PlayStation-style touch layout, portrait/landscape, 30 m outline cutoff. **Never tested on a real Android device.** |

## Completed

### Run 1 (2026-12-02): Feature 2, hero animation layer (`ay-kiliccisi/src/32-anim.js`)
- **Gait blending:** walking, jogging and sprinting now blend by speed. Before this run there was a single run cycle scaled by amplitude.
  - Walking has heel strike (toe up), a knee bend that absorbs the load just after contact, toe-off push, pelvis twist, hip drop, sideways weight transfer and counter-rotating shoulders.
  - Sprinting adds knee drive, arm pumping and a stronger forward lean.
- **Body dynamics:** the hero leans forward when speeding up and back when braking, banks into turns, and the head looks into the turn.
- **Idle:** breathing moves the chest and shoulders, weight slowly shifts from one leg to the other, and the head drifts slightly.
- **Terrain foot IK:** each foot is placed on the ground under it, measured at its current-frame position.
  - The pelvis drops to the lower foot and the higher leg bends (two-bone leg IK that keeps thigh twist).
  - Feet tilt to match the slope.
  - The gait's vertical bob no longer pushes the stance foot into the ground.
  - Active only while grounded and upright, not when airborne, rolling, ragdolled or in water.
- `applyPose` now supports pelvis yaw/roll, sideways root shift and ankle offsets. Story cutscenes are unaffected because the IK runs only on gameplay frames.
- New test `ay-kiliccisi/test/s-anim.js`, 10/10 passing. On a 45% side slope both feet stay within 1 cm of the ground. Before this run one foot sank about 6 cm into the slope and the other floated about 5 cm above it.
- Regression: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-assn 5/5, s-bow 4/4, s-save 1/1, s-anim 10/10. Hero logic cost is unchanged (about 0.1 ms per frame).
- Two checks in `s-ui` (heavy attack on touch hold, save after a 500 ms reload) depend on wall-clock timing and are flaky in the software renderer. The heavy-attack check also fails on the code from before this run, so it is not caused by this change. Left for a later run.

## Next priorities
1. **Feature 2, continued:**
   - Keyframed attack clips with anticipation, follow-through and recovery for the 3-hit combo and the heavy attack, plus weight shift into each swing.
   - Directional hit reactions (front, back, left, right).
   - Start and stop transitions (plant foot, skid) and turn-in-place steps.
   - Procedural secondary motion for the cape and fur mantle. This needs cape weights in the sculpted hero; the cape bones exist but are unused.
2. Apply the same gait and foot-IK approach to villagers and goblins (`gaitPose` in `45-rig.js`).
3. Make the two timing-dependent `s-ui` checks reliable (wait on game state instead of milliseconds).
4. Feature 1: armour redesign, once the user gives direction.
5. Features 3–7 as listed above.
