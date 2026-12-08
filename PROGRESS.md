# PROGRESS — scheduled development runs

The game the site opens (`index.html`) is **Ay Kılıççısı: Kara Zırh** (`ay-kiliccisi/`). That folder's own
`ay-kiliccisi/PROGRESS.md` has the full session log, how to build, and test instructions. The older taming game
*Yaban Yoldaşları* is still in the repo as `yaban.html` with its source in the root `src/`.

Build: `python3 ay-kiliccisi/tools/build.py`, then copy `ay-kiliccisi/dist/ay-kiliccisi.html` to `index.html`.
Character models: `node --max-old-space-size=6000 ay-kiliccisi/tools/sculpt/build.mjs <name>`. Add `PREVIEW=0.008`
for a fast, rough preview. Only rebuild the model you are changing: the `cache/` folder is not in git. Before any
build, refill it from `data/models.js`; the steps are in the 2026-12-08 entry below.

## Feature checklist (scheduled task)

| Feature | Status |
| --- | --- |
| High-quality male protagonist character | **In progress.** Kael's sculpted armour has a new helm and chest (2026-12-08). Arms, legs and pauldrons still need the same detail pass. |
| Realistic 3D character animations | Not done. All movement is procedural poses and IK. There is no keyframe clip system yet (see ANALIZ.md §3). |
| Integration of submitted GLB models | Partly done. The dragon, the elf body for the Demon Queen and the hair GLB are in the game. Other submitted GLBs only provided skeleton proportions. |
| Multiple animals and creatures | Partly done. Wolves, alpha wolf, crocodile, dragon, goblins and big goblin are in. Planned: skeletons, spiders, golems, deer and birds. |
| Creature taming and AI | Partly done. There is vision-cone perception, group alerts and the Veyra companion AI. Full taming exists only in `yaban.html`. |
| Open world, combat, inventory, and progression systems | Mostly done. Combat with stances, parry and assassination, loot, smith, skills, quests and shrines all work. World expansion (regions, dungeons) is still open. |
| Android performance and mobile controls | Partly done. Touch layout and portrait/landscape work. It has not been tested on a real Android device; there is no HUD editor or graphics settings. |

## Completed

- 2026-12-08: Kael armour redesign, pass 1 (helm and chest). Details below.

## Run log

### 2026-12-08 — protagonist: Kael armour redesign, pass 1 (helm + chest)
- Helm: the round helm with a blocky T-slit was replaced. The new helm has a taller skull with flat sides and a
  wedge-shaped visor with a nose ridge. It has two slanted, glowing eye slits and a fine vertical breath slit. The
  brow is a thin plate ridge (the gold knob is gone). The breathing holes are angled, and the horns and rivets were
  moved to fit the narrower skull.
- Chest: the barrel-shaped breastplate was replaced with sculpted chest plates. They have a centre ridge, a
  V-shaped lower plate with rivets, and new etched lines. The three plates below the chest now flare out and overlap
  instead of looking like a stack of rings, and the lowest one has a thin bronze rim.
- `tools/sculpt/build.mjs`: added the `PREVIEW=<voxel>` option (about 35 s instead of 85 s per build).
- Model: 22,038 triangles, 10,370 vertices (was 20,996 / 9,849). The game file is now 8.18 MB.
- Tests: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-ui 7/7. The s-ui save test failed once (it reported
  `[0,0]`), then passed twice in a row. It also passes on the previous build, so it is a timing problem in the
  test, not a bug from this change. In-game screenshots (`s-hero.js`) show the model bending correctly when it
  runs and attacks.
- How to refill the cache (`tools/sculpt/cache` is gitignored): unzip every entry of `data/models.js` into
  `cache/<name>.bin`, or run the small node snippet that decodes the base64 and gunzips it. Then rebuild only the
  model you changed.

## Next priorities
1. Protagonist pass 2: pauldrons (smaller, layered and less bulbous), plates on the upper arms and thighs, knee and
   elbow plates, and less glow bleeding from the eye slits. Keep it under about 24k triangles.
2. Realistic animation groundwork: a keyframe clip system (pose keys, easing and blending with the existing
   procedural layer). Start with idle breathing, the light-attack swings and the dodge roll.
3. New creatures for the world (deer and birds as ambient wildlife, then skeleton/spider enemies).
4. Make the s-ui save test reliable by waiting for the save instead of a fixed 500 ms.
