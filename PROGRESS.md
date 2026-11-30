# PROGRESS — scheduled development runs

The game being developed is **Ay Kılıççısı** (`ay-kiliccisi/`, single-file build `ay-kiliccisi/dist/ay-kiliccisi.html`,
mirrored to the site root `index.html`). Detailed design log and roadmap: `ay-kiliccisi/PROGRESS.md`.
The older prototype (`yaban.html`, `src/`) is kept but no longer developed.

## Feature list (in priority order)

| # | Feature | Status |
|---|---------|--------|
| 1 | High-quality male protagonist character | **In progress** — Kael "Kara Zırh" is a sculpted 21k-triangle, 58-bone model. Helm and breastplate redesigned (run 1). Still to do: pauldrons/gauntlets, cape cloth motion, LOD. |
| 2 | Realistic 3D character animations | Not started by scheduled runs (all motion is procedural poses + IK; no keyframe clip system yet) |
| 3 | Integration of submitted GLB models | Partly done earlier (dragon, elf body for the Demon Queen, user's hair GLB) |
| 4 | Multiple animals and creatures | Partly done earlier (wolves, goblins, croc, dragon) |
| 5 | Creature taming and AI | Partly done earlier (Veyra companion AI, perception system) |
| 6 | Open world, combat, inventory, progression | Largely done earlier; dungeons, guild and bigger map are open items |
| 7 | Android performance and mobile controls | Touch controls done; real-device testing not possible here |

## Completed
- (none of the features above is fully finished yet)

## Run log
### Run 1 — 2026-11-30 (feature 1: protagonist)
- **Helm redesign:** the glowing T-slit was a per-vertex paint decal that smeared orange over the whole visor at 21k
  triangles. Replaced with two angled eye slits cut into a beaked visor with a brow ledge. The glow is now a real
  emissive core inside the helm, so the edges stay crisp. Round breathing holes replace the old slots, and the flat
  "hat brim" brow band was removed.
- **Breastplate:** raised, angular pectoral plates with a centre groove, plus a bronze crescent-moon crest (the Moon
  Swordsman's emblem) at the sternum. Before this the chest was a blank slab.
- **Fur mantle:** larger clumps, with a combed strand pattern replacing the fine noise that read as shards.
- The triangle budget is unchanged (~20.7k).
- Other models' meshes were restored into the sculpt cache from `data/models.js` before rebuilding. The cache is not
  in git, and a hero-only build would otherwise have dropped them.
- Tests: s-mech 47/47, s-loop 71/71, s-ui 7/7, s-stance 11/11, s-perf without errors; in-game screenshots checked.

## Next priorities
1. Protagonist, continued: sharper pauldron design (layered lames with a raised edge), gauntlet fingers, cape secondary
   motion, a lower-triangle LOD for distance.
2. Then feature 2: a keyframe clip system for the hero (idle breathing, attack wind-ups, stance-specific poses) blended
   with the existing IK.
