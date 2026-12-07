# PROGRESS: scheduled development runs

This file tracks the feature list for the scheduled task. The detailed game log, with design notes and per-session history,
is in `ay-kiliccisi/PROGRESS.md` (in Turkish). The active game is **Ay Kılıççısı** (`ay-kiliccisi/`, built into
`ay-kiliccisi/dist/ay-kiliccisi.html` and copied to the root `index.html`). The older taming game lives at `yaban.html` + `src/`.

## Feature status

| # | Feature | Status | Notes |
|---|---|---|---|
| 1 | High-quality male protagonist | In progress | Kael's sculpted plate-armour model (21k tris, 58 bones) has shipped. The armour redesign the user asked for (ay-kiliccisi/PROGRESS.md) is still open and needs the user's design direction. |
| 2 | Realistic 3D character animations | In progress | Run 1: keyframed locomotion system (see below). Combat moves, hit reactions and NPC/creature gaits are still procedural. |
| 3 | Integration of submitted GLB models | Partial | Dragon, elf body (queen), hair GLB and knight statue are in. Hero GLBs in `assets/models/` are used only by the old game. |
| 4 | Multiple animals and creatures | Partial | Ay Kılıççısı: wolves, goblins, crocodile, dragon. The old game has 14 species, which have not been ported. |
| 5 | Creature taming and AI | Partial | Perception cones and alerts, Veyra companion AI. Taming exists in the old game only. |
| 6 | Open world, combat, inventory, progression | Mostly done | 2.8 km map, Tsushima-style combat, loot, 7-tab system window, levels and skills. The world expansion directive is still pending. |
| 7 | Android performance and mobile controls | Partial | Touch layout in PlayStation style. Not tested on a real device. |

## Completed

- **Run 1 (2026-12-07): realistic locomotion animation for the hero** (`ay-kiliccisi/src/32-anim.js`)
  - Keyframed gait clips for walk, jog, sprint and crouched sneak, written from human gait phases (heel strike → loading → mid-stance → toe-off → swing). They are sampled with cyclic Catmull-Rom splines and blended by speed on a shared phase.
  - Stride length now depends on speed, so cadence is realistic. At 3.7 m/s the jog runs at 1.37 cycles/s (~165 steps/min); before it was 2.5 cycles/s, which looked like frantic shuffling. Sprint: 1.83 cycles/s.
  - Added pelvis rotation and roll, counter-rotation in the chest, heel-strike and toe-off foot roll, head stabilisation, and a flight phase for jog and sprint.
  - Idle: breathing, weight shift between the legs, a relaxed knee, looking around.
  - The body leans into turns, and acceleration tilts the torso.
  - Foot IK: two-bone leg IK puts each foot on its own ground on slopes, and the feet pitch to match the slope. Measured on a slope: foot error went from 7–10 cm to 1 cm.
  - The state blend rate rises after a transition, so fast curves are not flattened by smoothing.
  - New test `ay-kiliccisi/test/s-anim.js`: 9/9 passed (cadence, no foot sinking, swing clearance, idle, slope IK, turn lean, curve continuity). The other suites still pass: mechanics 47/47, loop 71/71, stance 11/11, bow 4/4, save 1/1.

## Known issues

- `test/s-ui.js` has 1 failing test ("hold SALDIR = charge, release = heavy"). It fails the same way on the previous commit. The test is out of date since the session-7 PlayStation layout moved heavy attack to △, so the test needs updating.

## Next priorities

1. Animation, part 2: keyframed combat clips (anticipation → strike → follow-through → recovery) for the light combo, heavy attack and running attack. Upper/lower body layering, so the legs keep their gait while the upper body attacks or blocks.
2. Animation, part 3: hit reactions by direction, a real dodge roll instead of spinning the model matrix, start/stop and pivot transitions.
3. Use the same gait clip system for goblins, villagers and Veyra (they still share the old sine `gaitPose`).
4. Fix the stale `s-ui` heavy-attack test.
5. Protagonist armour redesign once the user gives direction.
