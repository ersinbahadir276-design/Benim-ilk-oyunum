# PROGRESS — scheduled development runs

The active game is **Ay Kılıççısı** (`ay-kiliccisi/`; the root `index.html` is a copy of
`ay-kiliccisi/dist/ay-kiliccisi.html`). The older prototype "Yaban Yoldaşları" is kept as `yaban.html` + `src/`.
The detailed design log lives in `ay-kiliccisi/PROGRESS.md`; this file tracks the scheduled feature list.

## How to work (read first)
- Build the game: `cd ay-kiliccisi && python3 tools/build.py`, then `cp ay-kiliccisi/dist/ay-kiliccisi.html index.html` (repo root).
- Tests: `cd ay-kiliccisi && mkdir -p test/out && NODE_PATH=$(npm root -g) node test/harness.js test/<s-mech|s-loop|s-stance|s-perf|s-hero>.js [outdir]`
- Sculpted models: `tools/sculpt/cache/` is gitignored, and `build.mjs` rebuilds `data/models.js` from **every** file in the cache.
  On a fresh clone, first unpack the cache from `data/models.js` (otherwise rebuilding one model drops all the others):
  ```
  cd ay-kiliccisi/tools/sculpt && npm install && mkdir -p cache && node -e "const fs=require('fs'),z=require('zlib');const s=fs.readFileSync('../../data/models.js','utf8');const re=/(\w+):\"([A-Za-z0-9+\/=]+)\"/g;let m;while((m=re.exec(s)))fs.writeFileSync('cache/'+m[1]+'.bin',z.gunzipSync(Buffer.from(m[2],'base64')))"
  cd ../.. && node --max-old-space-size=6000 tools/sculpt/build.mjs hero      # ~65 s
  NODE_PATH=$(npm root -g) node test/view.js hero /tmp/hero 0.4,0.1,3.4,1.05   # turntable render
  ```

## Feature status
| # | Feature | Status |
| --- | --- | --- |
| 1 | High-quality male protagonist (Kael, Kara Zırh) | **In progress**: SDF-sculpted armored knight (~21k tris, 58 bones). Run 1 improved the helm and armor. See "Next" below |
| 2 | Realistic 3D character animations | Not started this cycle: hero animation is procedural poses + IK (`31-hero.js`, `55-player.js`) |
| 3 | Integration of submitted GLB models | Partial: dragon, knight statue, hair and elf body are in. Other GLBs were used only for skeleton proportions |
| 4 | Multiple animals and creatures | Partial: wolves, alpha wolf, crocodile, dragon, goblins. Missing: deer/boar/bear/birds, night creatures |
| 5 | Creature taming and AI | Partial: perception cones, pack AI, Veyra companion AI, wolf feeding. No real taming or pet system in Ay Kılıççısı |
| 6 | Open world, combat, inventory, progression | Mostly done (2.8 km map, stances/parry/execution, loot, levels, skills, smith). World expansion still pending |
| 7 | Android performance and mobile controls | Mostly done (touch PS-style layout, portrait/landscape, perf test). Not verified on a real device |

## Completed
- Run 1 (2026-12-01), protagonist armor pass:
  - Helm: the T-visor reads cleanly now. The old slanted breath slots left jagged "teeth" under the slit; they are replaced by a 3×2 grid of round breathing holes on each cheek. The two capped brow cones left a bead over the slit; a single bronze brow ridge replaces them. A new raised keel runs from the brow over the skull into the fin crest.
  - Torso: a new gothic pointed **plackart** over the lower breastplate, with a bronze rim and rivets, adds a plate layer to the plain cuirass.
  - Waist: a new **crimson tabard** hangs between the tassets, with a bronze band, folds and a frayed hem. It is weighted Hips → both thighs so it follows the stride.
  - The triangle budget is unchanged: about 20.9k (simplification error raised from 0.0014 to 0.0016).
  - Tests: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-perf and s-hero ran with no errors.

## Next priorities
1. Protagonist (to finish feature 1): an unhelmeted face/head variant (a face is needed for story panels and character identity); a less boxy pauldron silhouette; reduce the fur-mantle spikiness; make the cape hem darker on the inside face; a distance LOD.
2. Animations (feature 2): smoother locomotion blending (walk→run→sprint stride matching), foot planting on slopes, hit reactions per direction, breathing/idle variation.
3. Creatures (feature 4): add at least deer and boar (ambient, flee/charge AI), sculpted with `tools/sculpt` on the wolf skeleton.
4. Taming (feature 5): turn wolf feeding into a real taming bond (trust meter, follow/stay, companion attacks), reusing Veyra's companion AI.
