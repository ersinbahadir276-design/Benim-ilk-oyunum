# PROGRESS — scheduled development runs

Active game: **Ay Kılıççısı** (`ay-kiliccisi/`, built to `ay-kiliccisi/dist/ay-kiliccisi.html`, copied to the root `index.html`).
Detailed design notes and per-session history: `ay-kiliccisi/PROGRESS.md`. The old game (Yaban Yoldaşları) lives at `yaban.html` + `src/`.

How to build and test:
```
cd ay-kiliccisi
python3 tools/build.py                                   # -> dist/ay-kiliccisi.html
cp dist/ay-kiliccisi.html ../index.html                  # site copy
export NODE_PATH=$(npm root -g)
node test/harness.js test/s-mech.js                      # 47 mechanics tests
node test/harness.js test/s-loop.js                      # 71 gameplay-loop tests
node test/harness.js test/s-stance.js                    # 11 stance tests
```
Sculpted models: `cd tools/sculpt && npm install`, then `node --max-old-space-size=6000 tools/sculpt/build.mjs <name>`.
**Caution:** `tools/sculpt/cache/` is gitignored and `build.mjs` rebuilds `data/models.js` from whatever is in the cache.
In a fresh clone, first unpack the shipped models into the cache, or a one-model rebuild deletes every other model:
```
node -e 'const fs=require("fs"),z=require("zlib");const t=fs.readFileSync("data/models.js","utf8");const r=/(?:^|\{)(\w+):"([^"]+)",$/gm;let m;fs.mkdirSync("tools/sculpt/cache",{recursive:true});while((m=r.exec(t)))fs.writeFileSync("tools/sculpt/cache/"+m[1]+".bin",z.gunzipSync(Buffer.from(m[2],"base64")))'
```

## Feature status

| # | Feature | Status |
| --- | --- | --- |
| 1 | High-quality male protagonist character | **In progress.** Kael "Kara Zırh" is an SDF-sculpted model (58 bones, ~21k tris). Run 1 redesigned the breastplate. |
| 2 | Realistic 3D character animations | Not started in these runs. The hero is posed by code, with no mocap clips. |
| 3 | Integration of submitted GLB models | Partial. The dragon GLB, the hair GLB and the elf body are in the game; the other GLBs supply only skeleton proportions. |
| 4 | Multiple animals and creatures | Partial. Wolves, goblins (3 kinds), crocodile and dragon exist. Dungeon creatures (skeleton, spider, golem…) are missing. |
| 5 | Creature taming and AI | Partial. Perception/alert AI, the Veyra companion and wolf feeding exist. There is no taming system in Ay Kılıççısı (the old game had one). |
| 6 | Open world, combat, inventory, progression | Mostly there. 2.8 km map, Tsushima-style combat, loot/inventory, levels/skills. World expansion (towns, dungeons, guild) is still to do. |
| 7 | Android performance and mobile controls | Partial. Touch controls with a PlayStation layout and portrait/landscape modes are done. Not tested on a real Android device. |

## Completed
- [x] Run 1 (2026-12-02): protagonist breastplate redesign (feature 1, partial)

## Run log

### Run 1 — 2026-12-02 · Feature 1 (protagonist)
The hero's cuirass was a flat, featureless plate. Changes in `ay-kiliccisi/tools/sculpt/models/hero.mjs`:
- Gothic **plackart**: a second belly plate whose pointed top rises to the sternum. It follows the cuirass surface with a 14 mm offset.
- **Bronze rim** along the plackart's V edge, with 8 rivets placed on the surface. Their positions come from a bisection march onto the SDF.
- **Crescent-moon emblem** (the Moon Swordsman's sign), raised in bronze on the upper chest.
- Tried and dropped: bronze rims on the upper arms and thighs. Plain cylinders simplify into long triangles, so the trim colour bled over the whole limb.
- Rebuilt `data/models.js` (hero only; the other 15 models are byte-identical), `dist/` and the root `index.html`.
- Tests: s-mech 47/47, s-loop 71/71, s-stance 11/11, no page errors. In-game screenshots checked (s-hero).

## Next priorities
1. Feature 1, continued:
   - The orange glow of the helmet's T-slit bleeds onto nearby triangles, because colour is stored per vertex. Fix it with a small emissive texture, or with denser geometry around the slit.
   - Limb plates are plain. Add raised (protruding) trim or fluting so it does not bleed colour.
   - Add a distance LOD mesh.
2. Feature 2: a proper animation layer for Kael (keyframed clips with blend trees in place of pure code poses), plus foot IK on slopes.
3. Feature 4: the first dungeon creatures (skeleton warrior, giant spider), using the existing sculpt + rig pipeline.
