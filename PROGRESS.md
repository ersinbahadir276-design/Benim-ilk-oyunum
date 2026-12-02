# PROGRESS — scheduled development runs

This file tracks the automated (scheduled) development runs against the feature list below.
The game being developed is **Ay Kılıççısı** (`ay-kiliccisi/`, shipped as `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html`).
Detailed design notes, roadmap and session log for the game itself: `ay-kiliccisi/PROGRESS.md`.

Build: `cd ay-kiliccisi && python3 tools/build.py && cp dist/ay-kiliccisi.html ../index.html`
Tests: `cd ay-kiliccisi && NODE_PATH=$(npm root -g) node test/harness.js test/<s-mech|s-loop|s-ui|s-stance|s-perf>.js`
Hero model: `cd ay-kiliccisi/tools/sculpt && npm install && node --max-old-space-size=6000 build.mjs hero`
(the `cache/` folder is git-ignored; refill it from `data/models.js` first — see "Notes" below — or the build drops every other model).

## Feature list (priority order)

| # | Feature | Status |
|---|---------|--------|
| 1 | High-quality male protagonist character | **In progress** — sculpted Kael model exists; armour redesign started (run 1) |
| 2 | Realistic 3D character animations | Not done — every animation is procedural (joint angles + IK); no keyframed clip system |
| 3 | Integration of submitted GLB models | Partly done — dragon, elf body (queen), hair GLB integrated; others used only for skeleton proportions |
| 4 | Multiple animals and creatures | Partly done — wolves, alpha wolf, crocodile, dragon, goblins; no deer/birds/dungeon creatures |
| 5 | Creature taming and AI | Partly done — perception/vision AI, Veyra companion AI, wolf feeding; no general taming system in this game |
| 6 | Open world, combat, inventory, progression | Mostly done — 2.8 km world, Tsushima-style combat, loot/inventory, levels, smith, skills; dungeons/caves missing |
| 7 | Android performance and mobile controls | Partly done — touch layout, portrait/landscape; hero still CPU-skinned (58 bones), no real-device test |

## Completed

- (none of the 7 features is fully finished yet)

## Run log

### Run 1 — 2026-12-02 (feature 1: male protagonist)
- Created this file (did not exist).
- Kael's helm face fixed: the eye slit used to be a 10 cm-deep cut filled with orange glow that read as a flat orange "T"
  with see-through breathing holes below it. Now the slit is a shallow cut with a dark void floor and two burning eyes
  set inside it; breathing holes are shallow dark grooves, so you can no longer see into the empty helm.
- New leather baldric (sword strap) with a bronze buckle across the breastplate.
- Abdomen lames slimmed and tapered (waist ~6 % narrower) for a stronger V-shaped heroic silhouette.
- Re-sculpted `hero` (20,998 tris, same skeleton and bone weights → animations untouched) into `data/models.js`.
- Fixed a stale test: `s-ui.js` held SALDIR for 2.5 s, but the game auto-releases a charge at 1.3 s, so the test always
  saw `heavy → heavy` (it also failed on the previous build). It now samples at 0.7 s.
- Tests: s-mech 47/47, s-loop 71/71 (the "Gölge Adımı" test failed once, then passed on rerun: flaky), s-ui 7/7 (twice),
  s-stance 11/11, s-perf ran without errors. In-game hero screenshot checked.
- Known flaky: the `s-ui` save/reload test once returned `[0,0]` on the old build; `s-loop` Gölge Adımı once returned distance 0.

## Next priorities
1. Feature 1 (continue): helmet-off/face variant or cosmetic helm option; heavier, more layered pauldrons; fur mantle
   looks spiky up close — smoother clumps; move the hero to GPU skinning (also helps feature 7).
2. Feature 2: keyframed clip system for the hero (idle breathing, attack wind-up/follow-through curves) blended with the existing IK.
3. Feature 4: deer and birds in the open world (ambient wildlife).

## Notes
- Refill the sculpt cache before building a single model:
  `node -e 'const fs=require("fs"),z=require("zlib");const t=fs.readFileSync("../../data/models.js","utf8");for(const m of t.matchAll(/^(\w+):"([^"]+)",$/gm))fs.writeFileSync("cache/"+m[1]+".bin",z.gunzipSync(Buffer.from(m[2],"base64")))'`
  (run inside `ay-kiliccisi/tools/sculpt`, after `mkdir -p cache`).
