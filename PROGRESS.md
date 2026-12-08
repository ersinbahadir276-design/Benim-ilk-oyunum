# PROGRESS — scheduled development runs

The game that ships is **Ay Kılıççısı** (`ay-kiliccisi/`, built to `ay-kiliccisi/dist/ay-kiliccisi.html`, copied to root `index.html`).
The detailed design log, roadmap and test instructions live in `ay-kiliccisi/PROGRESS.md`; this file tracks the
scheduled-run feature list. The older prototype (`yaban.html`, `src/`) is kept but not developed.

## Feature list (status)

| # | Feature | Status | Notes |
| --- | --- | --- | --- |
| 1 | High-quality male protagonist (Kael, Kara Zırh) | **in progress** | SDF-sculpted 21k-tri model. Helm and chest redesigned (run 1). Still to do: pauldrons/arms/legs pass, fur mantle reads as spiky noise, cape. |
| 2 | Realistic 3D character animations | partial | Procedural poses + IK on the hero; no foot IK on slopes, no hit-direction reactions. |
| 3 | Integration of submitted GLB models | partial | Dragon, elf body (queen), hair GLB integrated; berserk/kawaiope/aldrich/gwyndolin used for skeleton proportions only. |
| 4 | Multiple animals and creatures | partial | Wolves, crocodile, dragon, goblins (3 kinds). Planned: skeleton, spider, golem, ghoul, White Wolf. |
| 5 | Creature taming and AI | partial | Vision cone + alert propagation, wolf feeding, Veyra companion AI. No full taming loop in Ay Kılıççısı yet. |
| 6 | Open world, combat, inventory, progression | mostly done | 2.8 km map, Tsushima-style combat, loot/rarity, levels, skills, smith, quests, save. World expansion pending. |
| 7 | Android performance and mobile controls | partial | Touch layout (PlayStation-style), outline LOD. Not tested on a real Android device. |

## Completed
- Run 1 (2026-12-08) — protagonist helm + chest redesign (see below).

## Run log

### Run 1 — 2026-12-08
Feature: **#1 High-quality male protagonist** (open user request: "kahraman zırhını yeniden tasarla").
- Great helm rebuilt in `ay-kiliccisi/tools/sculpt/models/hero.mjs`: the old blobby prow with a big glowing T-box, a
  floating brow knob and ragged through-hole vents is replaced by a separate keeled visor plate standing proud of
  the skull, two V-set glowing eye slits either side of a central ridge, a bronze brow band and visor rim that hug the
  surface, shallow breathing grooves (no more black gashes after decimation) and domed rivets instead of spikes.
- Chest: V-topped plackart plate with bronze edge over the belly and a bronze crescent-moon sigil (the "Ay" of the
  title) on the breastplate, so the torso reads as layered armour at play distance instead of one flat slab.
- Model re-sculpted (21k tris, same skeleton/weights, no engine change), `data/models.js`, dist and root `index.html` rebuilt.
- Sculpt cache is git-ignored; it was re-seeded from `data/models.js` so the other 14 models are byte-identical.
  (To rebuild one model in a fresh clone: decode `data/models.js` into `tools/sculpt/cache/*.bin` first — the
  `king` model cannot be regenerated from `models/`.)
- Tests: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-hero screenshots checked (front + helm close-up in game).

## Next priorities
1. Protagonist, continued: pauldrons (spikes + domes read as balls), gauntlets, fur mantle (spiky noise → layered
   pelt), cape hem; then mark #1 done.
2. Animations: foot IK on slopes, directional hit reactions, stance-specific attack poses (AŞAMA 1 kalan).
3. Creatures: first dungeon creature (skeleton warrior) on the humanoid rig.
4. Add a small script to seed the sculpt cache from `data/models.js` (done by hand this run).
