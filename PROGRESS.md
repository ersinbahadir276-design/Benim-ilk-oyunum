# PROGRESS — Benim İlk Oyunum (scheduled development runs)

Each scheduled run reads this file first. The active game is **Ay Kılıççısı: Kara Zırh** (`ay-kiliccisi/`, built into the root `index.html`).
The old three.js taming game "Yaban Yoldaşları" lives at `yaban.html` + `src/`.
Detailed design notes, the roadmap and the per-session game log are in `ay-kiliccisi/PROGRESS.md`.

Build: `cd ay-kiliccisi && python3 tools/build.py && cp dist/ay-kiliccisi.html ../index.html`
Tests: `cd ay-kiliccisi && NODE_PATH=$(npm root -g) node test/harness.js test/<scenario>.js`
(s-shrug 9, s-bowhip 16 (+ `SHOTS=1` bowhip-stand / walk / grab / lift / hold / stow, side + back), s-sheathe 20 (+ `SHOTS=1` shea-raise / over / turn / push / pull / rise / round / swing, back + side), s-scabbard 21 (+ `SHOTS=1` scab-back / scab-side / scab-front / scab-always), s-bowdraw 13 (+ s-bowdrawshots look-dev, `NOQ=1` without the quiver), s-gear 21 (+ `SHOTS=1` gear-a…e look-dev), s-gallopfloor 15, s-foxfloor 12, s-hidecraft 12, s-savefull 6, s-hero = look-dev shots incl. pauldron + grip close-up, s-herolod 11, s-mech 47, s-loop 71, s-stance 11, s-assn 5, s-anim 50, s-footik 9, s-stride 9, s-turnlock 11, s-rigfik 14, s-npcstride 17,
s-npclock 21, s-npcweight 28, s-npcyaw 18, s-hitreact 12, s-wolfreact 11, s-crocreact 13, s-dragonreact 13, s-veyrareact 10, s-veyracloth 17 (+ vcloth-* look-dev), s-wolfik 11, s-wolfstride 10, s-crocik 14, s-crocstride 13, s-dragonstride 12, s-dragonik 12, s-undead 16, s-cape 11, s-capewind 16, s-use 25, s-cbt 17 (+ s-cbtshots look-dev), s-strafe 18 (+ strafe-side/back shots), s-startwalk 8, s-stopstep 9, s-guardfoot 12, s-blockshots (look-dev: block pose, GSNAP on/off), s-ui 7, s-gfx 8, s-bladeclr 44 (+ s-bladeshots look-dev), s-bladeimp 19 (+ s-bladeimpshots), s-airstrike 36 (+ s-airstrikeshots look-dev), s-bossreact 21, s-moonspin 8 (+ s-moonshots look-dev), s-stepdodge 10 (+ `SHOTS=1` look-dev), s-sidestep 17 (+ `SHOTS=1` look-dev), s-crossstep 17 (+ `SHOTS=1` look-dev), s-foxes 11 (+ fox look-dev shots), s-foxtame 11 (+ foxtame-sniff / foxtame-follow shots), s-foxscout 12 (+ `SHOTS=1` foxscout-warn), s-deer 17 (+ `SHOTS=1` deer-graze / deer-alert / deer-flee), s-hunt 17 (+ `SHOTS=1` hunt-stalk / hunt-feed), s-deerhunt 18 (+ `SHOTS=1` deerhunt-trail), s-deerreact 15 (+ `SHOTS=1` deerreact-kick), s-sidetwist 12 (+ sidetwist-new/old shots), s-sidelean 11 (+ `SHOTS=1` sidelean-new/old), s-sideweight 11, s-walkweight 11, s-slowwalk 9, s-slowcad 14, s-creep 14, s-foxik 12 (+ `SHOTS=1` foxik-new/old), s-foxstride 21, s-deerstride 12, s-deertame 18 (+ `SHOTS=1` deertame-eat / deertame-follow), s-offer 7 (+ `SHOTS=1` offer-hold / offer-close / offer-eat / offer-old), s-deersense 10 (+ `SHOTS=1` deersense-stamp), s-perf)

> **Branch warning — still the biggest problem.** Every run gets its own `ccr-70a30f22-*` branch, nothing has been merged into
> `main` since PR #3, and most runs restart from `main` (≈160 branches; the armor pass alone was redone ~20 times).
> **Run 69 fast-forwarded `-5558jx` (run 68) into `ccr-70a30f22-mbaxd5`.** Start the next run from `-mbaxd5`. This run's branch had again started at `main` (PR #3) with no root PROGRESS.md. Newer branches than `-5558jx` at the start of run 69: none (`-erfs3p`, the yaban.html restart, still left out).
> **Run 68 fast-forwarded `-4u21si` (run 67) into `ccr-70a30f22-5558jx`.** Start the next run from `-5558jx`. This run's branch had again started at `main` (PR #3) with no root PROGRESS.md. Newer branch than `-4u21si` at the start of run 68, left out: `-erfs3p` (11:30, a restart from `main` that worked on the old `yaban.html` hero: foot IK, head look, VRM spring bones, with its own 1-run PROGRESS.md).
> **Run 67 fast-forwarded `-wbeb4m` (run 66) into `ccr-70a30f22-4u21si`.** Start the next run from `-4u21si`. This run's branch had again started at `main` (PR #3) with no root PROGRESS.md. Newer branches than `-wbeb4m` at the start of run 67: none (`-i9a32f`, the armour restart, still left out).
> **Run 66 fast-forwarded `-hygxy6` (run 65) into `ccr-70a30f22-wbeb4m`.** Start the next run from `-wbeb4m`. This run's branch had again started at `main` with no root PROGRESS.md. Newer branches than `-hygxy6` at the start of run 66: none (`-i9a32f`, the armour restart, still left out).
> **Run 65 fast-forwarded `-4sbxk1` (run 64) into `ccr-70a30f22-hygxy6`.** Start the next run from `-hygxy6`. This run's branch had again started at `main` with no root PROGRESS.md. Newer branches than `-4sbxk1` at the start of run 65: none (`-i9a32f`, the armour restart, still left out).
> **Run 64 fast-forwarded `-wjvzyu` (run 63) into `ccr-70a30f22-4sbxk1`.** Start the next run from `-4sbxk1`. This run's branch had again started at `main` with no root PROGRESS.md. Newer branches than `-wjvzyu` at the start of run 64: none (`-i9a32f`, the armour restart, still left out).
> **Run 63 fast-forwarded `-y47lar` (run 62) into `ccr-70a30f22-wjvzyu`.** Start the next run from `-wjvzyu`. This run's branch had again started at `main` with no root PROGRESS.md. Newer branches than `-y47lar` at the start of run 63: none (`-i9a32f`, the armour restart, still left out).
> **Run 62 fast-forwarded `-7izudn` (run 61) into `ccr-70a30f22-y47lar`.** Start the next run from `-y47lar`. This run's branch had again started at `main` with no root PROGRESS.md (only runs 1–7 of the old line visible until the fast-forward). Newer branches than `-7izudn` at the start of run 62: none (`-i9a32f`, an armour restart from `main`, still left out).
> **Run 61 fast-forwarded `-6higms` (run 60) into `ccr-70a30f22-7izudn`.** Start the next run from `-7izudn`. Newer branches than `-6higms` at the start of run 61, left out: `-i9a32f` (12-08, one more single-commit armour restart from `main`; the armour waits on sign-off). This run's branch had again started at `main`, and the tree had only runs 1–7 until the fast-forward.
> **Run 60 fast-forwarded `-8hv2lx` (run 59) into `ccr-70a30f22-6higms`.** Start the next run from `-6higms`. Newer branches than `-8hv2lx` at the start of run 60: none (`-c2a8nh`, `-3mvqh9`, `-cq0dgj`, `-7p8ruf`, `-77k9dz` are the restarts/side lines already listed under run 59, left out).
> **Run 59 fast-forwarded `-guqsqn` (run 58) into `ccr-70a30f22-8hv2lx`.** Start the next run from `-8hv2lx`. Newer branches than `-guqsqn` at the start of run 59, all left out: `-c2a8nh` (12-08 00:30) and `-yvk769` (22:30), two more single-commit armour restarts from `main` (the armour waits on sign-off); `-gyazbc` (21:28), another hero foot-IK/gait restart from `main`; `-3mvqh9` (23:32), a side line off run 56 that redid run 57's creep work and logged a 66-scenario regression pass (same work as `-uek8x2`, which is already here).
> **Run 58 fast-forwarded `-uek8x2` (run 57) into `ccr-70a30f22-guqsqn`.** Start the next run from `-guqsqn`. Newer branches than `-uek8x2` at the start of run 58, all single-commit restarts from `main` and left out: `-cq0dgj` (19:31, hero keyframe clip system + stance hits), `-g1zptt` (17:32, hero keyframed gait clips + foot IK), `-fw0603` (16:29, hero slope foot IK / heel-toe), `-f9nm8o` (15:30, hero keyframe clips) — this line already has real motion clips, foot IK and stride locking for the hero; `-v0q884` (14:29, NPC stride lock on run 7's old line, already here since run 8).
> **Run 57 fast-forwarded `-9r81jg` (run 56) into `ccr-70a30f22-uek8x2`.** Start the next run from `-uek8x2`. No newer progress branch than `-9r81jg` at the start of run 57. Before finding this file, run 57 had also started an armour pass (crescent sigil + neck flange) on a `main` checkout: discarded unpublished, since `-7p8ruf`/`-r5ch4i` already did it and the armour waits on sign-off.
> **Run 56 fast-forwarded `-g3b1g9` (run 55) into `ccr-70a30f22-9r81jg`.** Start the next run from `-9r81jg`. No newer branch than `-g3b1g9` existed at the start of run 56 (`-77k9dz`, `-7p8ruf` still left out, see run 55).
> **Run 55 fast-forwarded `-ud5366` (run 54) into `ccr-70a30f22-g3b1g9`.** Start the next run from `-g3b1g9`. Newer branch than `-ud5366` at the start of run 55, left out: `-77k9dz` (10:29, NPC stride lock restarted from run 7's old line; already here since run 8) and `-7p8ruf` (11:30, another armour restart from `main`; the armour waits on sign-off).
> **Run 54 fast-forwarded `-wbfilt` (run 53) into `ccr-70a30f22-ud5366`.** Start the next run from `-ud5366`. No newer branch than `-wbfilt` existed at the start of run 54 (`-btvyvz`, a restart from `main`, is still left out).
> **Run 53 fast-forwarded `-dm1pch` (run 52) into `ccr-70a30f22-wbfilt`.** Start the next run from `-wbfilt`. No newer branch than `-dm1pch` existed at the start of run 53 (`-btvyvz`, a restart from `main`, is still left out).
> **Run 52 fast-forwarded `-55q6p9` (run 51) into `ccr-70a30f22-dm1pch`.** Start the next run from `-dm1pch`. Newer branch than `-55q6p9` at the start of run 52, left out: `-btvyvz` (06:31, stance-specific procedural attack poses restarted from `main`; this line already drives the light combo from the sword clips, run 4 of the clip line).
> **Run 51 reset `ccr-70a30f22-55q6p9` to run 50 (`-vb2l92`, a fast-forward from `main`) and continued there.** Start the next run from `-55q6p9`. Newer branch than `-vb2l92` at the start of run 51, left out: `-2gcajo` (04:32, village-NPC stride lock restarted from run 7's old line with its own 8-run root PROGRESS.md; that work is already here since run 8).
> **Run 50 merged `-tznh65` (run 49) into `ccr-70a30f22-vb2l92`.** Start the next run from `-vb2l92`. The branch first got PR #5 merged by mistake (the same slip as run 48); that merge is harmless (PR #5 is already inside run 49's line). Newer branches than `-tznh65` at the start of run 50: none.
> **Run 49 fast-forwarded `-uijfam` (run 48) into `ccr-70a30f22-tznh65`.** Start the next run from `-tznh65`. Newer branches than `-uijfam` at the start of run 49: none (`-mjp4wt`, `-jlh134` are old-line restarts, left out).
> **Run 48 reset `ccr-70a30f22-uijfam` to run 47 (`-d8ud7z`) and continued there.** Start the next run from `-uijfam`. Newer branch seen at the start of run 48 and left out: `-mjp4wt` (12-07 00:35, NPC stride lock restarted from run 7's old line; already here since run 8).
> **Run 47 fast-forwarded `-ouho10` (run 46) into `ccr-70a30f22-d8ud7z`.** Start the next run from `-d8ud7z`. There was a 3-day gap (no runs 12-03 → 12-06). Newer branches than `-ouho10` seen at the start of run 47, all left out: `-aa5zpy`, `-14qpyt`, `-v8cnb5`, `-jlh134` (restarts of the old run-7 line: NPC stride gait, directional hit reactions for hero/goblins/skeletons/Veyra/wolves — all already here since runs 8–16).
> **Run 46 fast-forwarded `-7xmymd` (run 45) into `ccr-70a30f22-ouho10`.** Start the next run from `-ouho10`. No newer progress branch than `-7xmymd` at the start of run 46; `-0mdru8` (03:35, another armour restart from `main`) was left out — the armour waits on sign-off.
> **Run 45 fast-forwarded `-mmuv6h` (run 44) into `ccr-70a30f22-7xmymd`.** Start the next run from `-7xmymd`. No newer progress branch than `-mmuv6h` at the start of run 45 (`-hdh0zo` is the old-line NPC stride restart, left out).
> **Run 44 fast-forwarded `-0ryfqw` (run 43) into `ccr-70a30f22-mmuv6h`.** Start the next run from `-mmuv6h`. Newer branch seen at the start of run 44 and left out: `-hdh0zo` (2026-12-03 00:31, NPC distance-matched stride restarted from run 7's old line, with its own 8-run PROGRESS.md; that work is already here since run 8 of this line).
> **Run 43 fast-forwarded `-cgrdxm` (run 42) into `ccr-70a30f22-0ryfqw`.** Start the next run from `-0ryfqw`. No newer branch than `-cgrdxm` existed at the start of run 43 except `-5lpiu4` (armour restart, already listed below, left out).
> **Run 42 fast-forwarded `-kdvdp3` (run 41) into `ccr-70a30f22-cgrdxm`.** Start the next run from `-cgrdxm`. Newer restart from `main` seen at the start of run 42 and left out: `-5lpiu4` (helm redesign again: V brow band, slanted eye slits — the armour pass, waits on sign-off).
> **Run 41 fast-forwarded `-2n1qnz` (run 40) into `ccr-70a30f22-kdvdp3`.** Start the next run from `-kdvdp3`. Newer single-commit restarts from `main` seen at the start of run 41 and left out: `-r5ch4i` (armour: crescent crest, strap, pouch, dagger — the armour pass again), `-aadnbg` (hero animation layer, duplicate), `-ohc2of`, `-vxr4rb`, `-oskd7y`, `-inyxx9`, `-mtbceq` (armour/gait restarts).
> **Run 40 fast-forwarded `-42w0lk` (run 39) into `ccr-70a30f22-2n1qnz`.** Start the next run from `-2n1qnz`. No newer branch than `-42w0lk` existed at the start of run 40 except `-ohc2of` (already listed below, left out).
> **Run 39 fast-forwarded `-urgllw` (run 38) into `ccr-70a30f22-42w0lk`.** Start the next run from `-42w0lk`. Newer branch than `-urgllw` at the start of run 39: `-ohc2of` (15:28, a restart from `main` that redid the hero's terrain foot IK, already here since run 1) — left out. The other newer single-commit restarts listed under run 38 are still left out.
> **Run 38 fast-forwarded `-h5pcm3` (run 37) into `ccr-70a30f22-urgllw`.** Start the next run from `-urgllw`. Newer branches than `-h5pcm3` at the start of run 38, all left out: `-inyxx9`, `-oskd7y` (armour/helm restarts from `main`), `-skj6tn` (11-commit side line from run 7's old line: NPC/croc/dragon/wolf stride work that is already here), `-vxr4rb` (13:40, a restart from `main` that rebuilt the hero gait with a fresh 1-run root PROGRESS.md; the stride lock + clip gait here supersede it).
> **Run 37 fast-forwarded `-wwcpum` (run 36) into `ccr-70a30f22-h5pcm3`.** Start the next run from `-h5pcm3`. Newer branch than `-wwcpum` at the start of run 37: `-inyxx9` (09:31, one more armour restart from `main`) — left out: the armour waits on the user's sign-off.
> **Run 36 fast-forwarded `-d9s7g6` (run 35) into `ccr-70a30f22-wwcpum`.** Start the next run from `-wwcpum`. Newer branch than `-d9s7g6` at the start of run 36: `-mtbceq` (07:30, another armour restart from `main` with a fresh 1-run PROGRESS.md) — left out: the armour waits on the user's sign-off. PRs #4/#5 (runs 4 and 7 of the old line) are still open and fully contained here.
> **Run 35 fast-forwarded `-epltpw` (run 34) into `ccr-70a30f22-d9s7g6`.** Start the next run from `-d9s7g6`. Newer branches than `-epltpw` at the start of run 35: `-u5ifdn` (05:32, NPC stride lock restarted from run 7's old line; that work is already here since run 8) — left out.
> **Run 34 fast-forwarded `-v894vn` (run 33) into `ccr-70a30f22-epltpw`.** Start the next run from `-epltpw`. Newer branches than `-v894vn` at the start of run 34: `-elxo5b` (a duplicate of run 32 on top of run 31) and three armour/helm restarts from `main` (`-bi8mt1`, `-aqyslx`, `-7hi8k2`, each with a fresh 1-run PROGRESS.md). All left out: the armour waits on the user's sign-off.
> **Run 33 fast-forwarded `-mz9k9q` (run 32) into `ccr-70a30f22-v894vn`.** Start the next run from `-v894vn`. The newer `-n4lvvt` (crouch-walk restart from `main`) is still left out.
> **Run 32 fast-forwarded `-09soxg` (run 31) into `ccr-70a30f22-mz9k9q`.** Start the next run from `-mz9k9q`. The only newer branch, `-n4lvvt` (21:28, crouch-walk IK restarted from `main`, 11 commits), was left out: crouch-walk plant lock is already here (run 11).
> **Run 31 fast-forwarded `-wra1pi` (run 30) into `ccr-70a30f22-09soxg`.** Start the next run from `-09soxg`. No newer branch than `-wra1pi` existed at the start of run 31.
> **Run 30 continued from `-c9n4f6` (run 29) in `ccr-70a30f22-wra1pi`.** Start the next run from `-wra1pi`.
> `-1y2vcf` (2026-12-01 18:32, NPC stride gait restarted from run 7's old line) was left out; that work is already here.
> **Run 29 merged `-97xgs5` (run 28) into `ccr-70a30f22-c9n4f6`.** Start the next run from `-c9n4f6`. No newer branch than `-97xgs5` existed at the start of run 29.
> **Run 28 merged `-f83c74` (run 27) into `ccr-70a30f22-97xgs5`.**
> Newer branches than `-f83c74` existed at the start of run 28: `-tiwlcj` (13:31, "armour v2 step 1") and `-l3wd62` (12:32, another armour pass + a fresh root PROGRESS.md), both restarts from `main`. They were left out: the armour waits on the user's sign-off.
> **Run 27 fast-forwarded `-fgej3u` (run 26) into `ccr-70a30f22-f83c74`.** 
> `-lb5ex4` (2026-12-01 10:30, another restart from `main` that redid the armour pass: V torso, greaves, bronze trim) was left out: armour waits on the user's sign-off.
> **Run 26 fast-forwarded `-uawp16` (run 25) into `ccr-70a30f22-fgej3u`.**
> No newer branches than `-uawp16` existed at the start of run 26.
> **Run 25 fast-forwarded `-idl20g` (run 24) into `ccr-70a30f22-uawp16`.**
> No newer branches than `-idl20g` existed at the start of run 25.
> **Run 24 fast-forwarded `-rxr8xw` (run 23) into `ccr-70a30f22-idl20g`.**
> `-ho48th` (2026-12-01 06:30, NPC stride-planned gait restarted from `main` again, its own "run 8") was left out; humanoid stride gait + world-space lock are already here.
> **Run 23 fast-forwarded `-ymht3t` (run 22) into `ccr-70a30f22-rxr8xw`.**
> `-3i0lpu` (2026-12-01 04:33, a restart from `main` that redid the tabard/emblem/greave armour pass and created a fresh root PROGRESS.md) was left out: armour work waits on the user's sign-off, and its PROGRESS.md didn't know about runs 1–22.
> **Run 22 fast-forwarded `-d3g24l` (run 21) into `ccr-70a30f22-ymht3t`.**
> **Run 21 fast-forwarded `-hj42k7` (run 20) into `ccr-70a30f22-d3g24l`.**
> **Run 20 fast-forwarded `-17wflg` (run 19) into `ccr-70a30f22-hj42k7`.** Start the next run from `-hj42k7`.
> `-9wfytk` (2026-12-01 00:33, NPC stride lock restarted from `main` again) was left out; that work is already here.
> **Run 19 fast-forwarded `-9uzk6c` (run 18) into `ccr-70a30f22-17wflg`.**
> `-axnkbd` (22:32, a restart from `main`: hero cape springs + hero foot IK) was not merged as a branch; its cape code was ported here (foot IK already existed).
> **Run 18 fast-forwarded `-s2esfx` (run 17) into `ccr-70a30f22-9uzk6c`.**
> Two stale line-A restarts from today (`-ei08mu`, `-wjlewh`: NPC stride gait again) were left out; that work is already here.
> **Run 17 fast-forwarded `-xt7rsa` (run 16) into `ccr-70a30f22-s2esfx`.**
> **Run 16 fast-forwarded `-khyde0` (run 15) into `ccr-70a30f22-xt7rsa`.**
> **Run 15 fast-forwarded `-ina96r` (run 14) into `ccr-70a30f22-khyde0`.**
> **Run 14 fast-forwarded `-bhs3pc` (run 13) into `ccr-70a30f22-ina96r`.** `-22f3e5` (a stale line-A run, NPC stride gait) was left out:
> the same work is already here from `-1gmszg`.
> **Run 12 continued on `-ygwg42`'s line (fast-forward) into `ccr-70a30f22-tfmuxi`** and folded two armor branches into it.
> **Run 11 joined the two live lines** — the IK/foot-lock line (runs 1–10, `-7jixlx`) and the motion-clip line (`-l05675` → `-kw7h5m`)
> — into **`ccr-70a30f22-ygwg42`**. Next run: start from this branch, or better, have someone merge it into `main`.

## Completed features

_None of the seven routine features is finished yet._

## Feature status

| # | Feature | Status | What's still open |
|---|---|---|---|
| 1 | High-quality male protagonist | **Nearly done. Everything is built; it waits only on the user's sign-off on the look.** Kael is a sculpted SDF model (~21k tris, 58 bones, PBR material channels, cape bones, greatsword). Runs 12–13 redesigned the armour: helm with glowing eye slits, V-taper breastplate, crest, tabard, fur mantle, rerebraces, vambraces, cuisses, articulated gauntlet fingers, layered pauldrons. **Run 14 added a 7.9k-triangle LOD (`heroLod`), used past 14 m and on quality tiers 2–3. Only the drawn mesh is CPU-skinned. Run 19: the cape now moves (spring-driven cape bones with leg collision; it was rigid before). Run 27: the cape blows in the world wind and no longer lets the greatsword cut through it. Run 64: Lena's crafted hunting gear is now drawn on him: a deer-hide hip quiver with fletched arrows (pendulum swing, thigh collision) and a belt pouch. Run 66: a back scabbard — while the bow is out the greatsword is stowed in a leather scabbard across his back (hilt behind the left shoulder) instead of vanishing.** | User sign-off on the look. Knuckle bosses and talons are mostly lost to decimation at the 21k budget. |
| 2 | Realistic 3D character animations | **In progress (largest line).** **Run 69: fixed a stuck right shoulder — after the first sword sheathe the right collarbone stayed raised 27° for the rest of the game (the sheathe shrug was never undone); it is now undone every frame and the reach was retuned so the hand still meets its targets.** **Run 68: the bow no longer appears from nowhere — it hangs on Kael's left hip while the sword is in his hand; during the first shot's sheathe lead-in his left hand comes down outside the hip, takes it by the riser and brings it up to a low-ready; it stays in his fist (sword on the back) between shots, the aim frame blends in and out about the riser; when the sword is drawn again the left hand puts the bow back on the hip.** **Run 67: the greatsword is sheathed and drawn by the arm — the first shot starts with Kael raising the sword beside his right shoulder, carrying it over his head, swinging the blade down behind his back and pushing it into the back scabbard; after the last shot (1.4 s, or at once when an awake foe is within 6 m) he reaches over his head, pulls it out, swings it up behind the back and forward into his hand. Quick follow-up shots keep it on the back.** **Run 66: the greatsword no longer vanishes during the bow draw — it sits in a back scabbard that turns with the side-on torso, and the cape collides with the sheathed blade.** **Run 65: the bow shot is a real draw cycle — reach into the hip quiver (or over the shoulder), pull an arrow, nock, draw to the cheek with the torso side-on, release from the drawn arrow's tip, follow-through; dynamic bowstring.** **Run 64: wolves and deer measured with run 63's 'lowest paw vs contact height' check: no sinking at any gait (wolf ≤ 4.3 mm, deer ≤ 0.4 mm, flat and slopes) — no fix needed, guarded by `s-gallopfloor`.** **Run 63: fox paws no longer sink into the ground in the gallop (per-paw contact floor in the terrain fit; was up to 2.1 cm under).** **Run 58: NPC rigs (villagers, guards, merchants, goblins, skeletons, Veyra) now shift their weight over the planted foot and drop the swing-side hip, as Kael does.** Real CC0 motion clips (Quaternius) for idle/walk/jog/sprint/**crouch-walk**, jump/land/hit, forward roll, light combo, sprint attack, death, **interactions (kneel at chests/altars/wolves, reach-out greeting; run 20); chest lid and wolf feeding happen on the hand-contact frame (run 21)**; **combat-ready stance (run 22): near awake foes / on lock-on / after fighting, Kael drops into Sword_Idle's bent-knee stance and raises the greatsword into a two-handed middle guard**; lock-on strafe (run 23): with a target locked Kael faces it and side-steps / backs off / circles with the guard up (forward clips with a yawed lower body, reversed for back-steps); **starting and stopping (run 24): walks start from the walk loop's passing pose with a smoothed idle/guard → walk blend, so the legs no longer jump out of the stance in one frame (worst per-frame jump 31–36 → 15–19 cm on a jog start, now never above steady walking), and stopping hands the feet from the stride lock to the plant lock where they are drawn**; **stopping without sliding (run 25): the plant lock pins the heel/toe contact point instead of the ankle, and re-steps lift, cross and set down — stop slide 14–22 cm → ≤ 2 cm**; **cape in the wind + cape vs greatsword collision (run 27)**; **feet on the ground while standing (run 26): the guard stance's back foot (6 cm up) and the block's back foot (10 cm up) now stand on their toes on the ground, also on slopes**; stride-matched clip cadence. Hero: terrain foot IK, heel/toe-aware stride lock, plant lock for turning in place / guarding / crouching (feet keep world yaw). All humanoid rigs: terrain IK, stride gait, world-space foot lock. Wolves: terrain fit + paw gait lock. Crocodile and dragon: terrain fit. **Directional hit reactions (run 15): hero, goblins, skeletons, wolves, crocodiles. Run 16: the dragon (spring-driven neck/tail/wing recoil on top of its GLB clips) and Veyra (stagger slide, recoil, foot re-step).** **Run 29: Veyra's hair, skirt flaps and tail are damped pendulums (body acceleration, turns, world wind; the front flap drapes over a raised thigh instead of cutting into it).** **Run 50: foxes (submitted GLB) fit the terrain: body pitch + roll + sink, two-bone IK on all four legs of the GLB skeleton; the head-down dip pivots on the hind paws with the forelegs folding.** **Run 51: fox stride lock: planted paws are pinned in the world on top of the submitted clips (walk slide 0.12 → 0.002 m per metre, run 0.057 → 0.001, walking in a curve 0.16 → 0.005, turning on the spot 0.94 → 0.10 m with lifted re-steps).** **Run 52: deer hoof lock: planted hooves are pinned in the world (hip abduction for the sideways part), so walking in a curve no longer slides (0.24 → 0.005 m per metre), a deer turning on the spot steps round on lifted hooves instead of skating (1.74 → 0.06 m per hoof in 2 s), and a stopping deer keeps its hooves still and closes its stance with a step.** **Run 47: deer hit reactions + limp (flinch roll pivoting on the hooves, neck lag, head toss, mule kick; a surviving deer limps on the hit side with a head nod or hip hike, walks slower and heals).** **Run 30: the greatsword no longer cuts into the ground (wrist lift, chest lean-back on steep hills; heavy slams touch but don't sink in).** **Run 57: creeping walk (0.2–0.3 m/s) — feet are released by the clip foot's motion and get a minimum swing clearance, planted-foot slide 0.106 → 0.016–0.028 m/m; stopping no longer drops the WSTR walk share in one frame (closes over 0.12 s on a stop).** | Heavy / jump attacks are procedural. ~~Side/back dodges slide or barrel-roll~~ **run 36: the back and side dodges are a planned leap with pinned feet (push-off on the toes, ballistic hop, landing on the planned stance spots); planted-foot slide 1.16 → 0.011 m per metre, no more barrel roll.** **Run 17: crocodile sprawl gait + world-space foot lock (planted-foot slide −95%).** **Run 18: dragon stride lock (walk cadence follows ground speed, planted feet/hands pinned in world space, stand + re-step when turning in place; planted slide −98 %).** **Run 37: slow lock-on side-steps are a step-close shuffle (knees forward, hips square, feet never cross) instead of the yawed walk.** **Run 38: the shuffle now shifts the weight: the pelvis moves over the planted foot during each swing, the chest counter-leans.** **Run 39: partial-stick side-strafes (1.3–2.0 m/s) are a cross-over step (hips open 22° instead of 90°, the trailing foot crosses in front, no foot slide); full-stick 2.2 m/s is still the yawed side-run.** **Run 48: the full-stick side-run's twist is split anatomically: pelvis 37° → 53°, thigh twist in the hip socket 56° → 40°, the chest counter-turn spread over 3 spine joints (peak 37° on one joint → 26–27°).** **Run 56: slow walks take fewer, longer steps (walk share of the idle/walk blend rises as √t in a settled walk): 0.36 m/s 1.30 → 0.52 cycles/s (cycle 0.28 → 0.70 m), 0.55 m/s 1.03 → 0.61 (0.53 → 0.90 m), 0.73 m/s 0.92 → 0.69; ≥ 1.1 m/s, starts and stops unchanged.** **Run 55: a very slow walk (0.35–0.75 m/s, idle/walk blend) no longer slides its planted feet: 0.06–0.09 → 0.003–0.012 m per metre, worst single-frame slide 3.7 → 0.12 cm.** **Run 54: the same weight transfer in the free walk (0.5–1.7 m/s, no lock): pelvis over the stance foot 0.2 → 1.8–2.1 cm, swing-side hip drop 0.1–0.2 → 1.1–1.7 cm, fading out across the walk → jog blend; support comes from the stride lock's hold weights.** **Run 53: per-step weight transfer in the lock-on strafe gait (forward / diagonal / side / back): the pelvis moves over the stance foot (0.3 → 1.0–1.3 cm) and the swing-side hip drops (0 → 1.1–1.5 cm), as in the free jog; stride lock, speed and the chest are unchanged.** **Run 49: the full-stick side-run leans into the travel (+3.6° on the chest over the jog clip's own posture, up to ~9° on the push-off of a start, −3° back against the travel when braking; head kept level within 1.5°), and closing steps out of a cross-over bow round the planted ankle (8 → 13 cm).** **Run 40: stopping out of a side-step: 2 closing steps in ≤ 1.3 s (was up to 4 steps / 1.77 s), and the hand-back to the guard no longer slides the feet (was 5–14 cm in one frame).** No directional hit reaction yet for villagers/guards or the queen (villagers/guards can't be hit at all yet, so this waits on NPC combat). ~~NPC pinned feet don't keep world yaw~~ **fixed in run 35.** **Run 34: the Moon stance's spinning heavy is a real spin slash (blade low behind in the wind-up, level and out to the side in the spin, pivot foot turns in place, each foe is hit when the blade reaches it).** **Run 33: super-armoured foes (big goblins, Kırık Diş) flinch on light hits without stopping their action; Kül Yele keeps howling when hit (it used to be cancelled); boss reactions are now tested (s-bossreact 21/21).** ~~Sword tip can graze the ground in clip B/C/sprint attack~~ **fixed in run 30** (blade ground clearance). **Run 31: the heavy slam's swing stops where the blade meets the ground (rebound, dust, thud); the 2 m tip step on steep hills is gone.** **Run 32: the jump attack and the Yer Yaran slam swing down in time with the landing (largest per-frame tip step 1.2 → 0.43 m and 2.6 → 0.68 m), the blade meets the ground with the feet, rebounds and rises into a guard.** |
| 3 | Integration of submitted GLB models | **In progress.** Dragon (own clips), elf body (queen), hair GLB, Quaternius clip GLBs (`hero_anims1/2.glb`), skeleton proportions from berserk_armor/kawaiope/aldrich. **Run 41: `fox.glb` is now in Ay Kılıççısı with its own skeleton and its three clips (`tools/fox/export.mjs` → `data/fox.js`).** | gwyndolin (Snake Priestess) unused; `hero.glb` (VRoid) only in `yaban.html`. NC/ND files can't be used. |
| 4 | Multiple animals and creatures | **In progress.** **Run 59: deer can be tamed and kept as a companion (see feature 5); the berry bushes in the world can now be picked.** Wolves, goblins (melee/archer/chief), crocodile, dragon, Veyra, skeleton warriors + archers. **Run 41: 9 wild foxes in the forest (wander, look around, flee from Kael; first non-hostile wildlife).** **Run 42: foxes react to sword swings (yelp, bolt, lose trust; no damage, no loot).** **Run 44: red deer — 5 herds (21 deer, one stag each) in open forest glades; new sculpted stag + doe models (12 bones), graze / look / walk, herd alarm and gallop flight, distance-matched walk/trot/gallop gaits, hooves on the ground on slopes.** **Run 45: wolves hunt deer — a food chain in the world (stalk → charge → kill → carcass → feeding; deer flee from wolves as well as from Kael; carcasses respawn).** **Run 46: Kael hunts deer (bow and sword; stealth ×3, head ×1.5; wounded deer bleed out at the end of their flight and leave a blood trail; carcass gives meat + hide).** | Spider, golem, wraith; birds; White Wolf; port more species from `yaban.html`. |
| 5 | Creature taming and AI | **In progress.** **Run 64: the crafted gear is visible — Geyik Derisi Sadak hangs on Kael's right hip (swings, never cuts into the thigh), Av Torbası sits on his left hip; the cloak still has no model.** **Run 62: Lena's hide craft — deer hides become hunting gear: Av Torbası (2 hides: +1 meat per carcass, berry pouch 30), Avcı Pelerini (3: deer/foxes notice Kael ×0.7 as far, crouched foes see ×0.85), Geyik Derisi Sadak (4: bow 0.5 s / 7 stamina).** **Run 61: the deer companion is a living alarm: it scents and hears foes by the world wind (upwind ~59 m, crosswind ~36 m, downwind ~17 m; moving foes heard further, sleeping ones less), stops dead, faces the foe with its head up and tail flagged, snorts, stamps a fore hoof, tells Kael the kind/side/distance and marks the foe with a pale "!"; one alarm bark if the foe keeps closing in.** **Run 60: Kael holds his hand out while taming a deer — left-arm IK to the deer, palm up, fingers opened, a berry in the palm; while it eats he leans in and the deer's lips reach his palm.** **Run 59: deer taming + a deer companion. Crouch, hold out a berry (ETKİLEŞ); the deer hesitates, comes in stop-and-go steps and eats from Kael's hand; 3 berries → tamed. Standing up or moving ends it, and a sword swing also resets the deer's trust. The companion leaves its herd, follows at walk/trot/gallop, steers round Kael, grazes beside him when he stands still, runs to the far side of a fight, is never hunted by wolves or hit by Kael, and is saved. Berries: ETKİLEŞ on any red-berried bush (526 in the world) gives 3 (pouch max 20); they grow back after 4 min.** Vision cones, group alerts, hearing, utility-AI companion (Veyra), wolf feeding/taming. **Run 43: the fox companion scouts: it growls and points at an unaware foe within 32 m (40 m while sneaking), names it and its side, and marks it with a gold "!" until it notices Kael; during fights it hides ~8 m behind Kael on the far side, bolts from awake foes within 7 m, and comes back 3 s after the fight.** **Run 42: fox taming in Ay Kılıççısı (crouch, drop meat with ETKİLEŞ, back off 7 m; the fox creeps in, eats with its head down, 2 baits → tamed) and a fox companion (follows at Kael's side, catches up at a run, sniffs out the nearest unopened chest within 45 m when Kael stands still, saved and restored on load; max 2).** **Run 45: predator–prey AI: hungry wolf packs pick a deer by sight (40 m), stalk crouched on separate flanks, charge together (accelerating sprint, lead pursuit), catch a deer that reacted late or give up tired after 12 s; the pack feeds round the carcass for 45 s (sees Kael at 55 % range) and then goes home sated; Kael can kneel at the carcass for 2 raw meat once the wolves have gone.** | Deer mount (riding); ~~the deer companion has no use~~ (run 61: danger alarm); carrying loot; more than 1 deer; ~~Kael's arm isn't held out while offering~~ (run 60). Pet upgrade tree; tamed wolves don't join hunts; companion foxes don't fight (they now hide) and can't be hurt; feeding a tamed fox/hunger (as in `yaban.html`) not ported. |
| 6 | Open world, combat, inventory, progression | **Combat/inventory/progression built.** **Run 62: saves now really restore progression — before, `load()` only copied keys that exist in `SYS`'s defaults, so inventory, equipment, main-quest step, side quests, flasks, shards, lit altars, opened chests etc. were all lost on every reload. Hides now have a crafting use (Lena, see feature 5).** 4 stances, parry, perfect dodge, assassination, posture/execution, loot, smith, skills, quests, saves, 2.8 km map. **Run 46: hunting as a resource loop — deer hides (new saved resource `SYS.hides`, shown on the HUD) sold to the merchant for 8 gold; deer kills give XP and are counted (`SYS.dkills`).** | Map expansion (snow region, harbour, town), dungeons/towers, Adventurers' Guild. Hides have no crafting use yet (only sold). |
| 7 | Android performance and mobile controls | **Partial.** PlayStation-style touch layout, landscape/portrait, outlines culled past 30 m, auto quality step-down, perf test. **Run 28: graphics settings in the Ayar tab: quality tier (Auto / High / Medium / Low / Very low), 30 FPS battery cap, FPS readout; all saved.** | No real-device test, no HUD editor, no per-option toggles (shadows/grass/draw distance separately). |

## Run log
### Run 69 — 2026-12-08 — the right shoulder no longer stays shrugged after a sheathe (feature 2 bug fix; follows run 68)
- **Repo review:** clean tree; this run's branch (`-mbaxd5`) started at `main` (PR #3) with no root PROGRESS.md. Listed all 263 remote branches by commit date: the newest progress branch was `-5558jx` (run 68), fast-forwarded here. Open PRs #4/#5 (old runs, contained here). No open issues.
- **Why this:** feature 1 still waits on the user's sign-off; run 68's next priorities asked to check run 67's right-collarbone shrug for the frame-to-frame compounding bug that run 68 found in the left arm.
- **The bug (confirmed):** `sheaArm` (`ay-kiliccisi/src/49o-sheathe.js`) writes the shrug straight into `SK.R` of the right collarbone, and `applyPose` never rewrites that bone (no clip drives it). So the shrug compounded during the sheathe up to `SHEA.shrugMax` and then **stayed there for good**: after the first bow shot, Kael's right collarbone sat 26.8° off its rest pose through every later idle, walk and fight (measured over 4 shot cycles: 26.83° each time).
- **Fix:** the shrug is now stored as a delta (`SHEA.cb`) and undone at the start of the next frame, as `BOWH` does for the left collarbone. Without the compounding the hand fell 1.2 cm short of its IK targets and the forearm grazed the helm by 0.9 cm in the draw (s-sheathe 17/20), because run 67 had been tuned on the stuck shrug. New `SHEA.shrugK = 1.7` (the collarbone moves the shoulder on an arc, so the lift asks for 1.7× the straight-line excess, the same factor `BOWH` uses): s-sheathe back to 20/20.
- **Measured** (new `ay-kiliccisi/test/s-shrug.js`, **9/9**): the shrug still happens over the head (28.65° = the cap, never above it); after each of 4 shot cycles the right collarbone is back at rest (0.000°) and the shoulder joint in the chest frame is within 0.2 cm; the left collarbone isn't left dropped (≤ 1.9°; it sways ~1° on its own from an upper-body clip); sword hand IK error 0.00 cm; a shot cut mid-sheathe leaves no shrug behind; `SHEA.on=0` leaves the collarbone alone.
- **Regressions (final build, 4 parallel browsers):** s-shrug 9/9, s-sheathe 20/20, s-bowhip 16/16, s-bowdraw 13/13, s-scabbard 21/21, s-bow 4/4, s-gear 21/21, s-cape 11/11, s-capewind 16/16, s-mech 47/47, s-loop 71/71, s-anim 50/50, s-stance 11/11, s-cbt 17/17, s-ui 7/7, s-perf ran with no errors.
- **s-assn is flaky, not broken:** its archer hit-rate check ("duran", ≥ 35 %) failed twice under parallel load (9/37 arrows), then on the same build gave 9/10, 9/15 and 10/28 in three runs. The number of aims the archer starts in the 70 s window varies with load, so the ratio swings; the code it tests wasn't touched (no sheathe in that test). Run 68 saw the same. Worth making it count shots fired instead of aim starts, or seeding it.
- **Not checked by eye:** no screenshot this run; the change only removes a stuck pose, but the arm's look during the sheathe/draw is slightly different (shrug ramps per frame instead of carrying over).
- **Next priorities:** feature 1 sign-off from the user; make `s-assn`'s archer check deterministic; feature 2: the bow still has no draw-from-hip motion when `SHEA.on=0`; a scan for other passes that write into bones `applyPose` doesn't rewrite (the same class of bug); feature 4/5: more species (spider, golem, wraith, birds, White Wolf); feature 7: per-option graphics toggles and a HUD editor. The biggest process problem remains that nothing is merged into `main`.
### Run 68 — 2026-12-08 — the bow on the hip: the left hand takes it and puts it back (feature 2; follows run 67)
- **Repo review:** clean tree; this run's branch (`-5558jx`) started at `main` (PR #3) with no root PROGRESS.md. Listed all remote branches by commit date: the newest progress branch was `-4u21si` (run 67), fast-forwarded here; `-erfs3p` (newer, a `main` restart on the old yaban.html game) left out. Open PRs #4/#5 (old runs, contained here). No open issues.
- **Why this:** feature 1 still waits on the user's sign-off; run 67's known limits listed "the bow still appears in the left hand from nowhere".
- **New `ay-kiliccisi/src/49p-bowhip.js` (`BOWH`, `bowhArm(PM,dt)` in `60-game.js` after `bowDraw` and before `sheaArm`; `drawBowDraw` now also draws the carried bow):**
  - **On the hip** (sword in the hand): the bow hangs on the left hip just behind the belt pouch, flat against the side, limbs forward-up ~53° and tilted in at the bottom so the lower limb stays under the cape; rigid on the hips bone. Grip point/angle tuned by measurement (`s-bowhip`): standing ≥ 3.1 cm from body/legs/cape.
  - **Take** (first shot): during the sword-sheathe lead-in, once the left hand is off the hilt and out at his side (the combat stance's two-handed guard; at most 0.3 s), the hand comes down outside the hip (approach point), closes on the riser (0.13 s), and brings the bow up into a low-ready in front of the left hip (0.3 s). Done before the bow draw starts.
  - **In the fist** (sword on the back): low-ready IK hold; the shot's aim frame (run 65) blends in and out by its arm weight, mixed about the riser so it stays in the fist on every frame (≤ 1 mm).
  - **Stow** (sword draw after `SHEA.linger`): from the low-ready down onto the hip (0.14 s), let go at 0.17 s, arm back to the clip by 0.36 s. An attack/guard with the bow in hand puts it back on the hip at once (same frame); a shot cut before the grab leaves it on the hip.
  - Hand-offs are exact: wrist target = grip − R·(grip − wrist), hand rotation = the bow frame in the bow draw's fist convention. When the hip riser is out of reach (the combat crouch lowers the hips ~13 cm) the left collarbone drops a little and the chest leans towards the hip (≤ 0.3 rad).
  - `BOWH.on=0` = run 67 (bow only during the shot).
- **Bugs found and fixed on the way:** (1) the collarbone isn't rewritten by `applyPose`, so a per-frame collarbone change compounds frame after frame — `bowhArm` now applies its drop as a delta and removes it next frame. **Run 67's `sheaArm` shrug on the right collarbone has the same pattern and was not changed** (its tests pass; worth checking). (2) The chest lean has to run before `sheaArm`, or the sword hand misses its target (`s-sheathe` failed 3 checks until the call order was swapped).
- **Measured** (new `ay-kiliccisi/test/s-bowhip.js`, **16/16**): bow on the hip when idle; standing clearance 3.1 cm; walk/run/sprint/crouch: no leg contact, cape hem side ≤ 2.0 cm on ≤ 7 vertices (known limit); take starts 0.117 s into the shot; IK reach error 0.1 mm; hip↔hand seams 0 mm / 0 rad both ways; riser in the fist ≤ 1 mm on all 277 in-hand frames; on the hip exactly in place; left forearm ≥ +0.2 cm from the body (cape cloth over the hip −1.5 cm); bow in hand while walking ≥ 1.8 cm clear; no take on quick follow-ups; stow ends on the hip with the sword in hand; snap; cut early; `BOWH.on=0`; 0.017 ms/frame. Look-dev shots checked by eye (left side + front three-quarter): reads as a bow slung on the hip, taken by the riser and carried low.
- **Test updates:** `s-bowdraw` "after the shot the bow is put away" now accepts the carried bow (in the fist / on the hip, BOWH).
- **Tried and dropped:** making the cape treat the bow's lower limb as an obstacle (like the legs) — the cape model only pitches as a whole, so it pushed the standing hem 13 cm back (`s-cape` idle check failed); the cape is unchanged and the ~2 cm graze stays a known limit. Carrying the bow in the fist hanging at the side put a limb into the cape or the forearm, hence the low-ready.
- **Regressions (all pass, final build, 4 parallel browsers):** s-bowhip 16/16, s-bowdraw 13/13, s-sheathe 20/20, s-scabbard 21/21, s-bow 4/4, s-gear 21/21, s-cape 11/11, s-capewind 16/16, s-mech 47/47, s-loop 71/71, s-anim 50/50, s-stance 11/11, s-cbt 17/17, s-ui 7/7, s-bladeclr 44/44, s-offer 7/7, s-savefull 6/6, s-assn 5/5 (its archer hit-rate check read 34 % vs ≥ 35 % once on an earlier build, passed on the final), s-hunt 17/17, s-deerhunt 18/18, s-strafe 18/18, s-hidecraft 12/12, s-footik 9/9, s-use 25/25, s-perf ran with no errors.
- **Next priorities:** feature 1 sign-off from the user (nothing else open there); feature 2: check run 67's right-collarbone shrug for the same compounding as above; the bow still has no draw-from-hip motion when `SHEA.on=0`; feature 4/5: more species (spider, golem, wraith, birds, White Wolf); feature 7: per-option graphics toggles and a HUD editor. The biggest process problem remains that nothing is merged into `main` (every run starts from PR #3).
- **Known limits:** the cape's side hem can graze the lower limb tip by ~2 cm while walking/running; the bow is always visible on the hip now (part of Kael's look; `BOWH.on=0` hides it outside shots); the take waits up to 0.3 s for the left hand to leave the hilt; the chest lean in the crouch is not watched on a phone.
### Run 67 — 2026-12-08 — sheathing and drawing the greatsword: the arm puts it on the back and takes it back (feature 2; follows run 66)
- **Repo review:** clean tree; this run's branch (`-4u21si`) started at `main` (PR #3) with no root PROGRESS.md. Listed all remote branches by commit date: the newest was `-wbeb4m` (run 66), which contains every earlier run of this line, so it was fast-forwarded here. Open PRs #4/#5 (old runs, contained here). No open issues.
- **Why this:** feature 1 still waits on the user's sign-off; run 66's first known limit was "the swap is instant (no draw/sheathe motion of the arm)" — the sword jumped between hand and back on the first and last frame of every shot.
- **New `ay-kiliccisi/src/49o-sheathe.js` (`SHEA`, `sheaArm(PM,dt)` after `bowDraw` in `60-game.js`, `drawSheath()` in the draw list before `drawScabbard`):**
  - **Sheathe** (first shot with the sword in the hand; the shot waits `SHEA.tSh` = 0.63 s for it via `P.shOff`, read by `updateShoot` and `bowDraw`): the blade is raised upright beside the right shoulder (`Rv`, built from the clip's own hand rotation so it turns in its own plane, never across the neck) → carried over the head, blade up behind the back (`Ru`) → swung down onto the scabbard line with the grip 14 cm above the throat → pushed home → the arm lets go and the bow draw starts.
  - **Draw** (after `SHEA.linger` = 1.4 s without shooting, or at once when an awake foe is within 6 m; a locked target alone doesn't, the bow shoots at it): reach over the head to the hilt → pull 14 cm along the scabbard → blade up behind the back → round beside the right shoulder → forward into the hand's pose (0.64 s). Quick follow-up shots keep the sword on the back (no lead-in).
  - Keyframed grip point + sword rotation + arm weight. The sword stays skinned to the hand: the wrist IK target is grip − R·(grip − wrist), and the hand bone gets rotation R, so the hand-off to and from the scabbard (`scabStow`) is exact. The sword now lies turned 180° about its blade in the scabbard (`SCAB.roll`): with that the hilt is in reach over the head (wrist 0.51 m from the shoulder; 0.66 m without, past the 0.54 m arm). A collarbone shrug lifts the shoulder up to 9 cm when a target is out of reach; the head ducks forward and away while the arm is over it.
  - An attack, guard, parry, skill, execution or assassination with the sword on the back brings it to the hand at once (snap). A shot cut before the push leaves the sword in the hand, after the push on the back. The combat stance's two-handed guard waits for the sword (`sheaGuardK`, fades in as the sword comes forward). The cape's blade collision uses the sheathed blade whenever it is in the scabbard. `SHEA.on=0` (or `SCAB.on=0` / `BOWD.on=0`) = run 66's instant swap.
- **Measured** (new `ay-kiliccisi/test/s-sheathe.js`, **20/20**): first shot released at 0.63 + 0.42 s; wrist reaches its target within 0.8 mm (sheathe) / 0 (draw) at full weight, grip on target within 0.8 mm; hand-off jump 0 mm both ways, blade axis identical; right forearm (75th-percentile radius 8.3 cm) never inside the head/helm (closest +1.2 mm sheathe, +1.9 cm draw); blade (guard → tip) never within 1.2 cm of the body/cape (closest 6.6 / 5.3 cm, both along the scabbard line); grip ≤ 18.8 cm/frame, hand ≤ 18.8 cm/frame; sword on the back with the scabbard after the shot; a second shot 0.3 s later has no lead-in (release 0.43 s) and never takes the sword out; the draw starts 1.38 s after the last shot and ends with the sword in the hand and the scabbard hidden; attack → snap; cut early/late; lock alone keeps it on the back, a foe at 4 m draws it; `SHEA.on=0` = run 66; 0.02 ms/frame. Look-dev shots (`SHOTS=1`, 8 phases, back + side) checked by eye: reads as a greatsword put away over the shoulder and drawn back.
- **Test updates:** `s-bowdraw` starts its shots with the sword already on the back (follow-up shot; the lead-in has its own test); `s-scabbard` checks the scabbard placement on the frames with the sword in it, the drawing hand vs hilt after the lead-in, and that the sword stays on the back after a shot and returns to the hand after `linger + tDr`.
- **Regressions (all pass):** s-scabbard 21/21, s-bowdraw 13/13, s-bow 4/4, s-deerhunt 18/18, s-hidecraft 12/12, s-cape 11/11 (its cost check failed once at 0.128 ms with 4 parallel browsers, passed alone), s-capewind 16/16, s-gear 21/21, s-mech 47/47, s-loop 71/71 (its Gölge Adımı distance check failed once under 4 parallel browsers, passed alone, and also passes on run 66's build), s-anim 50/50, s-stance 11/11, s-cbt 17/17, s-hunt 17/17, s-ui 7/7, s-assn 5/5, s-bladeclr 44/44, s-offer 7/7, s-savefull 6/6, s-strafe 18/18, s-perf ran with no errors.
- **Known limits:** when the blade turns into/out of line with the scabbard it passes through the scabbard's leather side for ~0.1 s (a real greatsword can't be pulled 1.4 m out over the shoulder); the first shot is 0.63 s slower; the bow still appears in the left hand from nowhere; the forearm passes within ~1 mm of the helm's back at one frame (by the 75th-percentile forearm radius); not watched in motion on a phone.
### Run 66 — 2026-12-08 — the back scabbard: the greatsword is stowed on Kael's back while he shoots (features 1 + 2; follows run 65)
- **Repo review:** clean tree; this run's branch (`-wbeb4m`) started at `main` (PR #3) with no root PROGRESS.md. Listed all 260 remote branches by commit date: the newest was `-hygxy6` (run 65), which contains every earlier run of this line, so it was fast-forwarded here. Open PRs #4/#5 (old runs 4 and 7, contained here). No open issues.
- **Why this:** feature 1 still waits on the user's sign-off; run 65's known limits put "the sword just disappears/reappears (needs a back scabbard)" first. It was the most visible flaw left in the bow shot.
- **New `ay-kiliccisi/src/49n-scabbard.js` (`SCAB`, `scabStow()` called from `drawBowDraw` instead of hiding the sword, `drawScabbard()` in the draw list after it):**
  - A leather scabbard drawn diagonally across the back, over the cape: hilt up behind the **left** shoulder (the right shoulder is where the over-the-shoulder arrows come from), blade down towards the right, tip at calf height. Flattened tapering body with hide-noise colour, iron throat and chape, two dark bands with brass studs and two strap tongues into the back harness. Length and width follow the equipped blade (rebuilt when the weapon look changes).
  - The throat rides the upper chest; the tip follows 30 % of the way to the hips (`SCAB.tipK`). Fully on the hips, the leaning back plates and the cape cut into it (46–57 vertices); fully rigid on the chest, the tip stood ~45 cm off the legs in the draw pose. So it turns with the side-on draw, ragdoll tilt and the foot-IK pelvis drop.
  - The sword itself is put in it without re-skinning: its object matrix becomes PM · scabbard frame · inverse bind grip frame · inverse hand skin matrix on top of the hand skinning, so the grip lands exactly in the throat. The glow strip of glowing blades follows.
  - **Cape:** `bladePts` (33-cape.js) feeds the cape's existing blade collision with points along the sheathed blade while it is stowed, and forgets the old blade side on the frame the sword is stowed or drawn. The cloth stays under the scabbard. Before this, capeB swung through it at the start of the shot.
  - `SCAB.always=1` also shows the empty scabbard while the sword is in the hand. It's off by default because the armour look waits on sign-off. `SCAB.on=0` restores run 65 (sword hidden).
- **Measured** (new `ay-kiliccisi/test/s-scabbard.js`, **21/21**):
  - Placement and drawing: no scabbard and the sword in the hand before the shot. The sword and the scabbard are visible on every frame of both shot variants (41 frames), with grip/tip in the throat/tip within 0 mm. Standing, the grip is behind and 33 cm above the left shoulder and the tip is behind the right leg at 0.51 m height. After the shot the sword is back in the hand and the scabbard is hidden.
  - Clearance: no hero-mesh vertex (body, armour, cape) comes within the sheath's half-thickness during either shot (closest 3.1 / 3.4 cm from the axis). The drawing hand stays ≥ 46 cm from the hilt. The tip stays ≥ 0.51 m above the ground.
  - Optional `always` mode while sprinting: the cape tucks up to 1.4 cm into the scabbard's edge (5 vertices).
  - Cost 0.008 ms/frame. `SHOTS=1` look-dev checked by eye from back, side and front: it reads as a greatsword sheathed across the back.
- **Regressions (all pass):** s-bowdraw 13/13, s-cape 11/11, s-capewind 16/16, s-gear 21/21, s-mech 47/47, s-loop 71/71, s-anim 50/50, s-bladeclr 44/44, s-bow 4/4, s-hunt 17/17, s-ui 7/7, s-stance 11/11, s-offer 7/7, s-savefull 6/6, s-assn 5/5, s-perf ran with no errors (run in 4 batches of 4 parallel browsers).
- **Known limits:** the swap is instant (no draw/sheathe motion of the arm); the scabbard is only shown while the sword is in it; with the draw pose's forward lean the tip still stands ~40 cm off the back of the legs; the empty-scabbard mode lets the cape graze its edge when sprinting; not watched in motion on a phone.
### Run 65 — 2026-12-08 — the bow draw: Kael takes an arrow from the quiver, nocks and draws to the face (feature 2; uses run 64's quiver, feature 5)
- **Repo review:** clean tree; this run's branch (`-hygxy6`) started at `main` (PR #3). Fast-forwarded onto run 64 (`-4sbxk1`, the newest branch). Open PRs #4/#5 (old runs, contained here). No open issues.
- **Why this:** feature 1 still waits on sign-off; next-priority item 3 listed "Kael drawing arrows from the quiver when shooting". Probing the old shot showed it was worse than that: one static pose with the bow arm ~70° off to his left, the draw hand beside the head, no arrow in his hands, a rigid string, and the flying arrow spawned at a fixed point 0.5 m in front of the chest.
- **New `ay-kiliccisi/src/49m-bowdraw.js` (`BOWD`, `bowDraw(PM,dt)` after `offerArm` in `60-game.js`, `drawBowDraw()` in the draw list):**
  - Keyed right-hand IK path (eased per leg so the hand settles at each key): reach → grab → pull out along the quiver axis → nock at the string → draw to the anchor under the right cheek → release → follow-through → settle. With Geyik Derisi Sadak the hand goes into the swinging hip quiver (reads GEAR's pendulum frame); without it, over the right shoulder to the back (own shorter reach / longer nock timing).
  - Torso turns side-on (spine + chest yaw, shoulder line ~55° off square), neck + head turn back to the target. Bow arm by `limbIK` so the bow hand sits on the line from the anchor to the target point (pitch included, clamped), fist rotated round the riser.
  - Own bow mesh (limbs, grip wrap, string nocks) and a two-segment string whose middle is the nock while drawn, back to straight at the release. An arrow (shared `arrowGeo`) is in the hand from the grab to the release: tip into the quiver while pulled, swinging onto the aim line at the nock.
  - `updateShoot` launches the arrow from the drawn arrow's tip (`BOWD.tip`), target point shared via new `heroBowTo(t)`.
  - Timing: release 0.32 → 0.42 s, shot 0.6 → 0.68 s (the old timing forced 0.6–0.9 m hand moves per frame). Cooldown/stamina unchanged.
  - After the shot or when interrupted (hit), the IK blend runs out linearly over 0.22 s with the last targets held (the old shot ended in a 20 cm/frame snap).
  - The greatsword is skinned to the drawing hand and there is no sheath: it is hidden while the bow is out (`BOWD.hideSword`). `BOWD.on=0` = the run-64 shot.
- **Measured** (new `test/s-bowdraw.js`, **13/13**): hand reaches the quiver grab point within 0.3 cm (over-shoulder 0 cm at y 1.79 m); arrow shown only while held; full draw 0.50 m with the string exactly at the nock; arrow · aim 0.994, bow hand 1.2 cm from the shaft; shoulders 54.8° side-on, head forward 0.93; launched 0.3 cm from the drawn tip at t 0.43; hand ≤ 17 cm/frame (quiver) / 22 cm (over the shoulder) after the first 3 frames; interrupted draw ≤ 9.6 cm/frame; blend 0 and bow hidden after; `BOWD.on=0` launches at the old point; wolf hit at 15 m; 0.03 ms/frame. Look-dev `test/s-bowdrawshots.js` (+ `NOQ=1`) checked by eye from side and front at 5 phases.
- **Regressions:** s-bow 4/4, s-hunt 17/17, s-deerhunt 18/18, s-mech 47/47, s-loop 71/71, s-anim 50/50, s-gear 21/21, s-ui 7/7, s-stance 11/11, s-hidecraft 12/12, s-assn 5/5, s-offer 7/7, s-savefull 6/6, s-bladeclr 44/44, s-cape 11/11, s-deer 17/17 (its herd-flight check failed once under 5 parallel browsers and passed alone; s-cape's cost check likewise), s-perf ran with no errors.
- **Known limits:** the sword just disappears/reappears (needs a back scabbard); one arrow isn't taken out of the quiver mesh; bow limbs don't flex; the over-shoulder flick peaks ~13 m/s hand speed; not watched in motion on a real phone.
### Run 64 — 2026-12-08 — Lena's gear on Kael's model (features 5 + 1); wolf/deer gallop ground check (feature 2)
- **Repo review:** clean tree; this run's branch (`-4sbxk1`) started at `main` (PR #3) with no root PROGRESS.md. Fast-forwarded onto run 63 (`-wjvzyu`, the newest branch). Open PRs: #4, #5 (old runs 4 and 7, fully contained here). No open issues.
- **Why this:** feature 1 still waits on the user's sign-off. Next-priority item 4 asked to run the fox's "lowest paw vs contact height" check on wolves and deer; item 3 asked to show Lena's crafted pieces on Kael ("the effects are numbers only").
- **Gallop ground check (feature 2), measured, no fix needed** (new `ay-kiliccisi/test/s-gallopfloor.js`, **15/15**): wolves at 2 / 4.5 / 6.6 / 9 m/s on flat ground dip at most 3.5 mm below their standing sole height; the 6.6 m/s gallop on a 0.2–0.4 slope uphill / downhill / across at most 4.3 mm. Deer walk / trot / gallop on flat ground: 0–0.1 mm; gallop on a slope: ≤ 0.4 mm. Both rigs already aim every paw/hoof at the ground by IK, unlike the fox's sampled GLB clip. The test now guards it (5 mm limit).
- **Crafted gear drawn on Kael** (new `ay-kiliccisi/src/49l-gear.js`, `GEAR`; `gearSim(PM,dt)` after `capeSim` in `60-game.js` and in the story frame in `58-story.js`, `drawGear()` in the draw list):
  - **Geyik Derisi Sadak** (once crafted): a deer-hide hip quiver (tapered flattened tube, dark rim and band, bottom cap, belt strap) with six fletched arrows (two cream, one red fletch pattern), hung from the belt on the right hip, mouth forward, bottom back and out. It swings as a world-space pendulum on its strap: gravity, a spring to its rest tilt, damping against the hook's motion, a strap limit of 0.75 rad. It's pushed out of the right thigh (capsule 0.15 m + quiver 0.052 m, three sample points, two passes) and loses its velocity into the leg. Teleports (> 1.5 m hook jump) restart it at rest. A story frame (dt = 0) only carries the current hang to the new hook, so it doesn't drift.
  - **Av Torbası** (once crafted): a rounded hide pouch with a flap, a horn toggle and belt loops on the left hip, rigid on the hips bone.
  - Both follow the hips bone through the full player matrix (ragdoll tilt, dodges and the foot-IK pelvis drop carry them). They are hidden while the hero mesh and its LOD are hidden; `GEAR.on=0` = run 63 look. The cloak (Avcı Pelerini) still has no model (the cape is part of the sculpted mesh).
- **Measured** (new `ay-kiliccisi/test/s-gear.js`, **21/21**): nothing shown before crafting, the pouch only with the bag, both with the quiver. Placement: hook at x −0.30 (right hip), 10 cm under the hips bone; hang (−0.02, −0.44, −0.13) m; pouch at x +0.28. Thigh clearance (≥ −1 cm allowed) worst: walk +1.6 cm, sprint +2.4, crouch-walk +7.0, side-step +1.1, back-step +1.5, sharp turns +11.7 cm. Swing: sprint 0.50 rad, walk 0.62 rad (the swinging thigh pushes it), settles to 0.12 rad when standing. No NaN through jumps, dodges, teleports. Cost 0.007 ms per frame.
- **Regressions:** `s-mech` 47/47, `s-loop` 71/71, `s-cape` 11/11, `s-capewind` 16/16, `s-savefull` 6/6, `s-hidecraft` 12/12, `s-offer` 7/7, `s-ui` 7/7, `s-anim` 50/50, `s-perf` ran with no errors (village draw prep 1.72 ms; the gear isn't crafted in that scene).
- **Checked by eye** (`SHOTS=1`, five close-ups round the hips): the quiver reads as a hide hip quiver with visible fletching, hanging back at an angle outside the right cuisse; the pouch sits on the left hip below the belt. Not watched in motion.
### Run 63 — 2026-12-08 — fox paw contact floor: the gallop no longer sinks into the ground (feature 2; the submitted fox GLB, feature 3)
- **Repo review:** clean tree; this run's branch (`-wjvzyu`) started at `main` (PR #3) with no root PROGRESS.md. Fast-forwarded onto run 62 (`-y47lar`, the newest branch). Open PRs: #4, #5 (old runs 4 and 7, fully contained here). No open issues.
- **Why this:** feature 1 still waits on the user's sign-off. Feature 2 is the highest-priority open item; next-priority 4 listed "Fox: a fox-specific cadence (front/back paw sweep mismatch) and a fix for the gallop clip's 1.8 cm ground dip".
- **Cadence, measured first (no change needed):** per paw over its stance phase, the walk clip's four paws sweep back at 0.74–0.79 m/s (rate 1), so they agree; the "0.5 vs 1.0 m/s" note from run 51 was wrong, and the existing auto-calibration (`FOXA.nat`, walk 0.787 / run 1.073 m/s) already matches them. The gallop's paws disagree (0.76–2.7 m/s), but its stance phases are short (11–30 %) and the stride lock holds them (slide 0.0009 m per m). The stale header comment in `49b-foxes.js` was corrected.
- **Ground dip fix** (`ay-kiliccisi/src/49b-foxes.js`, `foxFloor`, `FFIK.floor`): `foxGaitCal` now also stores each paw's lowest height per clip. A paw's contact floor = its lowest height in the survey and walk clips (hind ≈ 0.0–0.3 cm, fore ≈ 3.9–4.0 cm, since the fore paw's end bone sits above the sole). The terrain fit's target height for each paw is now `max(clip height, floor)`, so the leg IK lifts only paws that would go lower than they ever do standing or walking. `FFIK.floor=0` = old behaviour.
- **Measured** (new `ay-kiliccisi/test/s-foxfloor.js`, **12/12**): gallop 4.6 m/s on flat ground, lowest paw vs its floor −2.09 cm → 0.0 cm (per paw −2.1 / −1.2 / 0.0 / −2.0 → 0 / 0 / 0 / 0); same on a 0.26 slope uphill, downhill and across (−2.09 → 0); a 2.6 m/s turning gallop −2.08 → −0.01 cm; leg reach unchanged (≤ the clip's own), planted-paw slide unchanged (0.0009 m/m); walk and standing poses differ by ≤ 0.1 mm with the floor on vs off; live fleeing fox drawn near the camera, no NaN.
- **Test fix:** `s-foxik`'s slope-cycle check compared slope paws (fit on) against the raw clip on flat ground, which itself had the sunk paws, so it failed (0.016) once the floor lifted them. It now compares against the fitted flat pose for the fit-on run: **12/12**, worst error 0.016 → 0.002 m.
- **Regressions:** `s-foxstride` 21/21, `s-foxik` 12/12, `s-foxes` 11/11, `s-foxtame` 11/11, `s-foxscout` 12/12, `s-mech` 47/47, `s-loop` 71/71, `s-ui` 7/7, `s-perf` ran with no errors (forest logic 0.37 ms, draw prep 0.94 ms).
- Not checked by eye: no screenshot this run; the fix is 1–2 cm and measured only.
### Run 62 — 2026-12-08 — saves restore all progress; Lena's hide craft (features 6 + 5)
- **Repo review:** clean tree; this run's branch (`-y47lar`) started at `main` (PR #3). Fast-forwarded onto run 61 (`-7izudn`). Open PRs: #4, #5 (old runs 4 and 7, fully contained here). No open issues.
- **Why this:** feature 1 still waits on the user's sign-off. Next-priority item 3 listed "a use for hides (Lena crafts a hunter's cloak/quiver upgrade from deer hides)". While wiring the crafted pieces into the save, a much bigger bug showed up and was fixed first.
- **Save bug (feature 6), `ay-kiliccisi/src/50-system.js`:** `load()` only restored keys that already exist in the `SYS` default object. Inventory (`inv`/`eq`), `main`, `q_pelts`/`pelts`, `q_legacy`/`seals`, `flaskMax`/`flasks`, `shards`, `metSmith`, `altars`, `chests`, `bag`, `stances`, `skills`, `veyraFate`… are created lazily, so **every reload wiped the inventory and all quest progress** (the old `s-save` test only checked `gold`/`takedowns`, which are defaults). `load()` now restores every saved key. New test `ay-kiliccisi/test/s-savefull.js` **6/6** (was 1/6 before the fix): inventory + equipped weapon, main step, Lena/Mira side quests, flasks/shards/smith, crafts, and item ids above the restored ones.
- **Lena's hide craft (features 5 + 6)** (new `ay-kiliccisi/src/49k-hidecraft.js`, `HCRAFT`; hooks in `58-story.js`, `49h-deertame.js`, `49d-hunt.js`, `49c-deer.js`, `49b-foxes.js`, `25-perception.js`, `59-arrows.js`, `49e-deerhunt.js`, `50-system.js`):
  - Three permanent pieces, one per visit, cheapest first, saved in `SYS.craft`: **Av Torbası** (2 hides: +1 raw meat from every carcass Kael butchers; berry pouch 20 → 30), **Avcı Pelerini** (3: deer and foxes notice Kael from ×0.7 as far; while crouched, foes see ×0.85 as far), **Geyik Derisi Sadak** (4: bow 0.75 → 0.5 s between shots, 12 → 7 stamina per shot). Each gives 60 XP.
  - Lena talks about it only after Kael has killed a deer or carries a hide; she names the next piece and the count. Quest marker on Lena when a piece is affordable; quest-tab line "Avcı Lena: <piece> — geyik postu n/N (yapıldı: …)", ✔ when all three are made.
  - The merchant keeps back the hides Lena's next piece needs (once Lena has mentioned it) and says so; after the last piece it buys all hides again.
  - `HCRAFT.on=0` = run 61 behaviour.
- **Measured** (new `ay-kiliccisi/test/s-hidecraft.js`, **12/12**): no craft talk before any deer hunt; 1 hide → "Av Torbası 1/2", no marker; 2 hides → marker, bag crafted; pouch 20 → 30; carcass 3 → 4 meat; merchant with 5 hides sells 2 (16 gold), keeps 3; cloak: deer walk range 24 → 16.8 m, fox 11 → 7.7 m, a foe 9 m away sees a crouched Kael without the cloak and not with it, standing unaffected; quiver: 0.75 → 0.5 s, 12 → 7 stamina; all done → ✔ line, no marker, merchant buys all 6 hides (48 gold).
- **Regressions:** `s-save` 1/1, `s-mech` 47/47, `s-loop` 71/71, `s-deertame` 18/18, `s-hunt` 17/17, `s-deerhunt` 18/18, `s-foxtame` 11/11, `s-ui` 7/7, `s-deer` 17/17, `s-offer` 7/7, `s-deersense` 10/10, `s-perf` ran with no errors (village draw prep 2.46 ms).
- Not checked by eye: the crafted pieces have no visible model on Kael yet (the effects are numbers only).
### Run 61 — 2026-12-08 — the deer companion as a living alarm, and a real hoof stamp (features 5 + 2)
- **Repo review:** clean tree; this run's branch (`-7izudn`) started at `main` (PR #3). Fast-forwarded onto run 60 (`-6higms`). Open PRs: #4, #5 (old runs 4 and 7, fully contained here). No open issues. One newer branch, `-i9a32f` (an armour restart from `main`), left out.
- **Why this:** feature 1 still waits on the user's sign-off. Next-priority item 3 asked for a use for the deer companion ("it raises its head and stamps when a foe is near, like a living alarm"). This is AI (feature 5) plus a new motion (feature 2).
- **Change** (new `ay-kiliccisi/src/49j-deersense.js`, `DSENSE`; called from `deerPetStep` in `49h-deertame.js`; stamp + jolt in `deerPose`, `49c-deer.js`):
  - **Scent/hearing range** per foe: `38 m × (1 + 0.55·cos(wind, foe→deer)·wind strength) × 1.25 if the foe is moving / 0.7 if asleep`, using the world wind from `33-cape.js`. Measured: upwind 58.8 m, crosswind 36.4 m, downwind 17.1 m (the fox warns at 32 m, 40 m while sneaking, regardless of wind). Foes already fighting near Kael are left to the existing `phide` flight.
  - **Alarm (`psense`):** every 0.4 s a calm companion (following or grazing) checks the foes; the nearest one relative to its range makes it stop, turn its body to the foe, raise its neck (−0.2) and turn its head, flag its tail (−0.95), snort (two filtered-noise puffs), and stamp a fore hoof every 0.9 s (first stamp at 0.45 s). Kael gets a note such as “[Geyik] Başını kaldırdı, toynağını yere vuruyor: sağında bir goblin kokusu aldı (43 m) (rüzgâr oradan esiyor).” The foe gets a pale green “!” for 8 s (`.dmg.scent`, separate from the fox's gold mark). A foe that keeps closing in to half of the range gets one alarm bark. After 3.4 s the deer follows again. Each foe is pointed out once per 75 s.
  - **Stamp animation (`deerStamp`), also used by wild deer on alert:** the old stamp was a symmetric 10 cm sine lift, smoothed by the idle-leg low-pass so it never actually struck. Now, over 1/3 s, the fore leg folds up and 7 cm forward to 13 cm, holds, then is driven down with an accelerating drop (peak 4.3 body-units/s). It hits the ground with a body jolt (1.4 cm dip) and a dull low-passed thud. The stamping leg skips the low-pass. Wild alert deer only start a new stamp when the last one is done (the old trigger restarted it for several frames in a row).
  - `DSENSE.on=0` = run 60 behaviour.
- **Measured** (new `ay-kiliccisi/test/s-deersense.js`, **10/10**): sensed upwind at 45 and 52 m within 1 frame; not at 30 m downwind, sensed at 15 m; crosswind 35 m sensed. During the alarm: speed 0, facing error 0 rad, neck −0.2, tail −0.95, no NaN. 3 stamps in 3 s, lift 0.13, strike 4.33/s, 3 jolts. Note text, wind remark, mark, one bark, back to `pet` after the hold, the same goblin not pointed out again. A wild alert deer stamps with the same strike (one hit). An awake goblin near Kael still gives `phide` with no `psense` frame. `DSENSE.on=0` never stops.
  - First try: an awake goblin 6 m from Kael flashed `psense` for one frame before `phide` (the fight test only refreshes every 0.25 s), so fight foes are now excluded from sensing.
- **Regressions:** `s-deertame` 18/18, `s-offer` 7/7, `s-deer` 17/17, `s-deerreact` 15/15, `s-deerstride` 12/12, `s-deerhunt` 18/18, `s-foxtame` 11/11, `s-foxscout` 12/12, `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-ui` 7/7, `s-perf` ran with no errors.
  - `s-hunt` went 16/17 once: one feeding wolf was facing away from the carcass. It then passed 17/17 twice with this change and 2/2 on the old build. That check is about wolves, which this change doesn't touch, so it looks like a flake.
- **Checked by eye** (`SHOTS=1` deersense-stamp): the deer stands side-on next to Kael with its head up, facing out, and one fore leg raised. The note stack is readable but long; three alarm notes in a row fill the top-centre.
### Run 60 — 2026-12-08 — offering arm: Kael holds the berry out to the deer (features 2 + 5)
- **Repo review:** clean tree; this run's branch (`-6higms`) started at `main` (PR #3) again. Fast-forwarded onto run 59 (`-8hv2lx`); no newer progress branch. Open PRs: #4, #5 (old runs 4 and 7, fully contained here). No open issues.
- **Why this:** feature 1 still waits on the user's sign-off on the look. Feature 2 is the top open feature, and the first item on the next-priority list was the deer offering pose: in run 59 Kael just crouched with his sword while the deer ate from an empty spot in front of him.
- **Change** (new `ay-kiliccisi/src/49i-offer.js`, `OFFER`; wired in `60-game.js` after `bladeClear`, plus `drawOfferBerry` in the draw list):
  - While `DTAME.offer` runs (deer in `offer` / `eatH`), a living, crouched, grounded Kael raises his free **left arm** with the existing two-bone `limbIK`. The hand goes to a point in front of the shoulder (0.36 m towards the deer, 0.27 m down, 0.11 m outward, with a slow 1.2 cm coaxing bob). The elbow bends down and out.
  - The hand is turned **palm up** (slerp from the IK hand rotation to a frame with the fingers along a forearm/forward blend). The fingers open from the default half-fist (0.55 of full curl) into a shallow cup (0.22). A small red **berry** (8×6 sphere, outlined) sits in the palm.
  - **Eating:** the target moves under the deer's lips, using the muzzle point of the deer's last drawn head matrix (`d.parts[2]`, the same point `s-deertame` measures). Kael leans in from the waist when the muzzle is past 90 % of his reach (spine + chest pitch up to 0.34 rad, with the head counter-pitched). The deer now stops `OFFER.armIn` = 0.18 m closer (`deerStopD()`: 2.15 → 1.97 m, used by the `offer` approach in `49h-deertame.js`), because at 2.15 m the muzzle was 0.74 m from his shoulder and his arm is 0.543 m long.
  - **Smoothing:** the target goes through two chained low-passes (0.1 s each), so state changes (coming → eating → eaten) ease in instead of jumping. The pose weight fades in over 0.35 s and out over 0.14 s. When it is fully faded out, the fingers go back to the half-fist. `OFFER.on=0` = the old behaviour, and the deer stops at 2.15 m again.
- **First tries and what was wrong:** the first hold point straightened the arm (reach 0.528 of 0.543, hand 0.81 m out). Without the lean and the closer stop, the palm stayed 15–29 cm short of the lips. A single low-pass on the target let the hand jump 9.6 cm in one frame when eating began (32 cm with no smoothing, when the deer finished eating).
- **Measured** (new `ay-kiliccisi/test/s-offer.js`, **7/7**):
  - Holding: weight 0.97 after 1.2 s, pointing 17° off the deer direction, hand 0.72 m out and 0.74 m up, arm reach 0.46 m, palm normal · up 0.99, finger curl 0.22, berry drawn.
  - Eating: berry 2.9–10 cm from the lips (5.4 cm at 1.5 s; the deer nibbles), palm · up 0.97, reach ≤ 0.53.
  - Largest hand move in one frame over the whole 15 s taming moment: 3.5 cm.
  - After eating: arm down within 1 s, berry hidden, fingers back to the fist. Standing up: arm down in 0.55 s. `OFFER.on=0`: the arm never rises.
- **Regressions** (final build unless noted): `s-deertame` 18/18 (deer now stops at 1.92 m, muzzle 0.69 m from Kael), `s-foxtame` 11/11, `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-ui` 7/7, and `s-perf` ran with no errors (forest logic 0.53 ms, draw prep 1.56 ms per frame).
  - **`s-deer` is flaky:** with this change it went 16/17, 16/17, then 17/17 three times. The failing check is "the whole herd flees", and one run passed while its herd states were being printed. The old build passed once. This change only touches the taming offer, which `s-deer` never starts, so this looks like the random deer AI. It still needs a seeded look.
- **Checked by eye** (`SHOTS=1`: offer-hold, offer-close, offer-eat, offer-old):
  - The close shot from his left shows the gauntlet held out under the deer's muzzle, which touches it, with Kael leaning in.
  - In the hold shot the dark gauntlet is hard to pick out against the armour, and the berry is too small to see at normal camera distance.
### Run 59 — 2026-12-08 — deer taming, berry picking, a deer companion (features 5 + 4)
- **Repo review:** clean tree; this run's branch (`-8hv2lx`) started at `main` (PR #3) again. Fast-forwarded onto run 58 (`-guqsqn`); newer branches were restarts from `main` or a duplicate side line (listed above), left out. Open PRs: #4, #5 (old runs 4 and 7, fully contained here). No open issues.
- **Why this:** feature 1 waits on the user's sign-off on the look. Feature 2 has had 58 runs of foot-contact work and its remaining items are small polish. "Deer taming from `yaban.html` (crouch + 3 berries; needs a berry item) and a deer companion" was the first open item under taming/creatures, and it is a whole player-facing system that was missing.
- **Berries** (`ay-kiliccisi/src/49h-deertame.js`): about 12 % of the 5,200 scenery bushes already had red berries baked into the forest chunks (`t.berry`, 526 bushes) but did nothing. ETKİLEŞ next to one: Kael kneels and gets 3 berries (`SYS.berries`, saved, max 20, shown on the HUD as "Böğürtlen n"). The bush's chunk is rebuilt without its berries (new geometry first, then swap, so nothing blinks), and they grow back after 240 s. Prompt: "ETKİLEŞ: böğürtlen topla".
- **Taming:** crouched within 12 m of a wild deer that isn't fleeing, ETKİLEŞ holds out a berry ("ETKİLEŞ: geyiğe böğürtlen uzat"). While Kael stays crouched and still, that deer leaves the wild state machine: it hesitates 0.8–1.6 s with its head up, then comes in stop-and-go steps (1.4 s walking at 0.95 m/s, 0.7 s pause with head up and ears turning), stops 2.15 m away and eats from his hand (neck lowered so the muzzle is ~0.9 m out and ~0.6 m up, nibbling, soft crunch). Each berry = 34 trust; 3 berries → tamed (+60 XP, quest "tame" event, as with foxes). Between berries it lingers near a crouched Kael, curious, for 25 s. Standing up or moving hands it back to the normal deer AI (it bolts if he's close; its trust is kept). A sword swing also resets its trust. A herd mate's alarm still takes it away with the herd. Standing: the button only tells Kael to crouch; no berries: it tells him where to find them. One deer companion at a time.
- **Companion:** the tamed deer leaves its herd (own one-deer herd, so herd alarms don't reach it). It follows behind Kael, matched to his speed (walk → trot → gallop to catch up) and steers round him rather than through him. When he has stood still for 4 s it grazes beside him (graze / look up cycle). In a fight (the fox companion's threat test) it runs to 12 m on the far side of Kael and bolts from awake foes within 9 m, coming back 3 s after. Wolves never pick it as prey; Kael's sword, bow auto-aim and arrows skip it. It teleports back if more than 80 m away. Saved as `SYS.deer` and it rejoins Kael on load.
- **Wiring:** `updateDeer` (`49c-deer.js`) calls `deerTameTick` and, per deer, `deerTameStep`, which replaces the wild state machine for the taming/companion states and supplies neck/head/tail targets; the movement, gait, hoof lock and terrain fit are shared. Wild-only filters added in `49d-hunt.js` (`huntPick`) and `49e-deerhunt.js` (`deerBowTarget`, `deerHitAt`, `deerSlash`). `20-world.js` skips the berries of a picked bush. `60-game.js`: ETKİLEŞ order is berries → deer → fox, and the prompt line falls back to `deerTamePrompt`. `DTAME.on=0` turns taming off.
- **Measured** (new `ay-kiliccisi/test/s-deertame.js`, **18/18**): 526 berry bushes; picking gives 3 and the chunk loses 48 vertices (7221 → 7173), back to 7221 after regrowth; first berry: 7 steps, 17 s from offer to eaten, deer stops 2.12 m from Kael, muzzle 0.89 m out and 0.58 m up; standing up mid-approach → flee with trust kept; swing → trust 0; tamed after the 3rd berry and removed from its herd; companion keeps within 5 m walking and 9 m sprinting (uses all three gaits), never closer than 1.59 m to Kael's centre while getting round him, grazes 4 m away when he stops; with an awake goblin 6 m from Kael it ends 16.3 m from the goblin on Kael's far side and returns to heel afterwards; reload restores it 3.6 m from Kael with the berries.
- **First tries and what was wrong:** the first approach took 26.6 s (steps too slow → 0.95 m/s, shorter pauses). A staged screenshot showed the companion walking through Kael to its slot behind him (added steering; the test now starts it in front of him). The first hand-feeding pose put the deer's head in Kael's chest (stopped 1.7 m away with its head high → 2.15 m and a lower neck).
- **Regressions** (each alone): `s-deer` 17/17, `s-hunt` 17/17, `s-deerhunt` 18/18, `s-deerreact` 15/15, `s-deerstride` 12/12, `s-foxtame` 11/11, `s-foxscout` 12/12, `s-mech` 47/47, `s-loop` 71/71, `s-ui` 7/7, `s-perf` OK (forest logic 0.29 ms, village draw prep 1.79 ms per frame). Some of these ran on the build from before the final stop-distance and steering tweaks, which change only the taming/companion code; `s-deertame` ran on the final build.
- **Checked by eye:** two shots (`SHOTS=1`): the deer grazing beside Kael, and a staged hand-feeding moment (the deer reaches its muzzle down to a crouched Kael). Kael doesn't hold his hand out; he just crouches with the sword.
### Run 58 — 2026-12-07 — weight transfer for NPC rigs: villagers, guards, merchants, goblins, skeletons, Veyra (feature 2)
- **Repo review:** clean tree; this run's branch (`-guqsqn`) started at `main` (PR #3) again. Fast-forwarded onto run 57 (`-uek8x2`); newer branches were restarts from `main` (listed above), left out. Open PRs: #4, #5 (old runs 4 and 7, fully contained here). No open issues.
- **Why this:** feature 1 waits on the user's sign-off; feature 2's next-priority list had "the pelvis shift/drop for NPC rigs". Kael has had it since runs 53/54; every other humanoid walked with a level, centred pelvis (shift 0 cm, hip drop 0 cm while walking).
- **Change** (`ay-kiliccisi/src/45-rig.js`, `strideGait` + new `rigSway`; `RGAIT.wt/ws/wr/wRun/wChest`): over each stance the pelvis slides sideways over the planted foot (0.22 × hip half-width, a cosine that peaks at mid-stance and passes smoothly through double support), the swing-side hip drops (pelvis roll 0.065 rad), and the chest counter-rolls 75 % of it so the head stays steady. Running gets 55 % of it. Each thigh's roll is solved exactly (3 fixed-point steps on the hips-roll × thigh-pitch × thigh-roll chain), so the ankle keeps its track. The sagittal leg is then re-solved for the roll's vertical and reach change. The stance hip's rise from the roll goes into the pelvis drop, so planted feet stay on the ground. The sideways shift is returned as `q.sx` and applied to the drawn root by the callers: `drawNpcs` (`47-npcs.js`), `gobPose`/`gobFK`/`drawGobs` (`46-goblins.js`: goblins, archers, big goblins, Kırık Diş, skeletons), `drawVeyra` (`57-veyra.js`); not while lying, tilted or downed. `RGAIT.wt=0` = the old pelvis. `rigSway` exported on `__G`.
- **First try and what was wrong:** a plain counter-roll of the thighs (−roll − asin(shift/L)) ignored that the hip roll acts on a pitched thigh, so the planted feet slid 1.3–1.8 cm per metre (was 0.000). With the exact solve it's 0.002 m/m.
- **Measured** (new `ay-kiliccisi/test/s-npcweight.js`, **28/28**, rig walking on a yawed heading; old → new): pelvis shift towards the stance foot / swing-side hip drop — villager 0 → 1.76 / 1.04 cm, guard 0 → 2.01 / 1.19, merchant 0 → 1.90 / 1.12, goblin walk 0 → 1.43 / 0.84, goblin run 0 → 0.59 / 0.35, skeleton 0 → 1.54 / 0.91, big goblin 0 → 4.57 / 2.70 (a heavy waddle; head sway 2.5 cm), Veyra walk 0 → 1.52 / 0.89, Veyra run 0 → 0.69 / 0.41. Planted-foot slide 0.000 → 0.002 m/m on the walks (runs unchanged within 0.001), lowest foot ±0.03 cm, leg reach ≤ 0.999, head side-sway 0.5–0.9 cm on the walks, worst per-frame joint jump unchanged or lower. In game a walking villager's drawn root swings ±2.1 cm.
- **Test fix:** `s-npcstride` simulated the rig without the new root sway, so the sway read as foot slide (goblin 0.083, big goblin 0.097 m/m). It now draws the root as the game does: **17/17** (0.002 m/m on every walk).
- **Regressions** (each alone): `s-npclock` 21/21, `s-npcyaw` 18/18, `s-rigfik` 14/14, `s-undead` 16/16, `s-hitreact` 12/12, `s-veyrareact` 10/10, `s-veyracloth` 17/17, `s-mech` 47/47, `s-perf` OK (village draw prep 1.71 ms per frame). `s-loop`: 70/71, 70/71, 71/71 over three runs; each failure was a different, already-known flaky check (Kırık Diş stomp jump, Gölge Adımı dash distance, both listed as load flakes since run 2).
- **Not checked by eye:** one front-view screenshot attempt didn't frame the walking guard (camera behind, another NPC in the way). The result is measured only.
### Run 57 — 2026-12-07 — creeping walk: no more skimming feet; `s-bossreact` fixed (feature 2)
- **Repo review:** clean tree; this run's branch (`-uek8x2`) started at `main` (PR #3) again. Fast-forwarded onto run 56 (`-9r81jg`); no newer progress branch. Open PRs: #4, #5 (old runs 4 and 7, fully contained here). No open issues.
- **Why this:** feature 1 waits on the user's sign-off; feature 2's next-priority list had two concrete items: `s-bossreact` crashing, and the creep-speed swing foot skimming the ground.
- **`s-bossreact` fix:** run 34 (`9221fa4`) rewrote the `__G` debug export and dropped `GFLINCH`, so the test crashed on `g.GFLINCH.on`. Re-exported (`60-game.js`). The game itself was fine. Now **21/21**.
- **Creep — cause (probed frame by frame):** below 0.3 m/s `plantState` returned `[1,1]` (both feet pinned) and the plant lock moved the feet with its own drift re-steps, while the walk clip (WSTR: 40–45 % share at 0.26 m/s) kept swinging the legs. The re-steps ran on their own timer, so one often ended while the clip foot was still sweeping forward at ~1 m/s: the foot set down 1–2 cm off the ground still moving, then froze mid-glide. At this blend the clip lifts its swing foot only ~4 cm, so height can't tell swing from stance (a first try planting by contact height made it worse: 0.059 → 0.184 m/m).
- **Change** (`32-footik.js`, `CREEP`): while the stick is held at 0.08–0.3 m/s with a walk share > 0.2, each foot is planted while its clip contact point is near-still in the world (< 0.15 m/s, < 3 cm up) and released once it moves faster than 0.35 m/s. A released, moving foot gets a minimum clearance (`CREEP.lift` 6 cm, fading in with its speed and out near the ground; it tops up the plant lock's own re-step lift instead of stacking on it — stacked they reached 14 cm). A foot already in its swing keeps CREEP's plant state until it lands, even if the stick is let go (`latch` ≤ 0.6 s). Standing still, lock-on and decelerating stops keep `[1,1]`. `CREEP.on=0` = old.
- **Found and fixed on the way (run 56 regression):** `WSTR`'s gate closed in one frame when a stop began; at a creep it had raised the walk share 9 → 43 %, so the stop frame dropped a third of the pose at once (a 6 cm joint pop with both feet pinned; 18 cm on a foot mid-swing with CREEP). On a stop (stick released) it now closes over `WSTR.tauC` = 0.12 s (`32-anim.js`; 0 = run 56's instant close); elsewhere it still closes at once — a smooth close everywhere made `s-strafe`'s lock-on side → back transition jump 12 cm/frame (bound 10). Worst stop-frame jump in the probe 18 → 3.9 cm; in `s-creep` the creep stop frame is 8.3 cm (CREEP off: 10.3).
- **Measured** (new `ay-kiliccisi/test/s-creep.js`, old = `CREEP.on=0`): planted-foot slide 0.22 m/s 0.106 → 0.028, 0.26 m/s 0.105 → 0.016 m/m; ground skim (travel at 0.3–3 cm) 0.050 → 0.009, 0.061 → 0.006 m/m; every creep step lifts 4.1–10.8 cm (lowest step was 3.8 cm with a 5 cm clearance, hence 6 cm); worst one-frame ground slide 1.6–1.8 → 0.6–0.7 cm; per-frame joint jump 3.7 → 2.1 cm; speed identical; 0.29 m/s 0.049 → 0.022; creep → stop slide 0.110 → 0.022 m/m. ≥ 0.55 m/s: CREEP off, slide not worse. Idle unchanged.
- **Test fixes:** `s-creep` has one discarded warm-up run (its first run after page load read 0.031 instead of 0.016 once, the same page-load effect run 56 found in `s-startwalk`). `s-slowcad`'s creep note updated.
- **Regressions:** on the final build, each alone: `s-creep` 14/14, `s-slowcad` 14/14, `s-stopstep` 9/9, `s-strafe` 18/18, `s-slowwalk` 9/9, `s-startwalk` 8/8, `s-stride` 9/9, `s-anim` 50/50, `s-footik` 9/9, `s-walkweight` 11/11, `s-turnlock` 11/11, `s-guardfoot` 12/12, `s-stepdodge` 10/10, `s-sidestep` 17/17, `s-crossstep` 17/17, `s-sideweight` 11/11, `s-sidelean` 11/11, `s-sidetwist` 12/12, `s-hitreact` 12/12, `s-cbt` 17/17, `s-use` 25/25, `s-mech` 47/47, `s-loop` 71/71. On the build just before the last two tweaks (CREEP.lift 5→6 cm, stop-only smooth close): `s-bossreact` 21/21, `s-ui` 7/7, `s-stance` 11/11, `s-assn` 5/5, `s-cape` 11/11, `s-capewind` 16/16, `s-gfx` 8/8, `s-herolod` 11/11, `s-save` 1/1, `s-perf` ran. Note `s-creep`'s lowest step (4.1 cm) is close to its 4 cm bound.
- **Not checked by eye:** measured only, no screenshot or video.
### Run 56 — 2026-12-07 — slow walks take fewer, longer steps (feature 2)
- **Repo review:** clean tree; this run's branch (`-9r81jg`) started at `main` (PR #3). Fast-forwarded onto run 55 (`-g3b1g9`); no newer progress branch. `gh` porcelain is unavailable, so issues/PRs weren't re-checked.
- **Why this:** feature 1 still waits on the user's sign-off; feature 2 is the highest-priority open item, and run 55 listed the slow-walk cadence as its follow-up: below ~0.75 m/s Kael took short, quick shuffle steps (0.36 m/s: 0.28 m cycles at 1.30 cycles/s — faster than his 1.1 m/s walk).
- **Cause:** the idle → walk blend used a smoothstep of speed, so at 0.36 m/s the walk clip had only 9 % of the pose (0.55 m/s: 35 %). The stride of a blended walk is ~ the walk share × the walk clip's stride, and the planted-phase cadence is speed ÷ stride, so the slower the walk, the faster the steps.
- **Change** (`32-anim.js`): `WSTR` / `idleWalkW` — in a settled walk the walk share rises as t^0.5 (t = position between idle speed and `GAIT_REF.walk`), which gives a cycle length of roughly speed^0.6, as in human walking. Gate `wstrGate` (`CGAIT.wg`): only when the blend speed has caught up with the real speed and the real speed is above idle; it opens smoothly (τ 0.4 s — switching it in one frame made a 27 cm joint jump at the end of a side dodge) and closes at once (a lingering gate changed the stop ramp). `CGAIT.wsd` (the walk share WSTR added) scales down `walkWeight`'s pelvis shift, because the walk clip's own sway now does that part (otherwise the 0.55 m/s pelvis peaked 4.8 cm over the stance foot). `WSTR.on=0` restores the old curve; `WSTR`, `idleWalkW`, `wstrGate` are on `__G`.
- **Measured** (new `ay-kiliccisi/test/s-slowcad.js`, **14/14**, old = `WSTR.on=0`): cadence 0.36 m/s 1.30 → 0.52, 0.55 m/s 1.03 → 0.61, 0.73 m/s 0.92 → 0.69, 1.09 m/s 0.856 → 0.856, 1.63 m/s unchanged; cycle length 0.28 → 0.70 m and 0.53 → 0.90 m; cadence and cycle length now rise steadily with speed. Planted-foot slide unchanged or lower (0.003–0.016 m/m), worst single frame ≤ 0.16 cm at walking speeds, start-from-rest and stop joint jumps unchanged. Walk share at 0.55 m/s 35 % → 63 %.
- **Test fixes:** `s-startwalk`'s first run inherited real-time state from page load (its start slide flipped 0.018 ↔ 0.093 m/m between launches, with or without this change): one discarded warm-up run added. `s-walkweight`'s peak-shift bound is old + 1.8 cm (was + 1): its old mode now includes the walk clip's larger own sway (2.8 cm peak); the new peak is 4.0 cm, the mean shift 1.5 cm (was 2.1). `s-slowwalk`'s old mode also turns WSTR off.
- **Regressions** (each alone): `s-slowwalk` 9/9, `s-walkweight` 11/11, `s-stopstep` 9/9, `s-startwalk` 8/8 (×3), `s-stepdodge` 10/10, `s-stride` 9/9, `s-turnlock` 11/11, `s-anim` 50/50, `s-footik` 9/9, `s-sideweight` 11/11, `s-strafe` 18/18, `s-guardfoot` 12/12, `s-mech` 47/47, `s-loop` 71/71, `s-cbt` 17/17, `s-crossstep` 17/17, `s-sidestep` 17/17, `s-sidelean` 11/11, `s-sidetwist` 12/12, `s-hitreact` 12/12, `s-cape` 11/11, `s-capewind` 16/16, `s-use` 25/25, `s-stance` 11/11, `s-assn` 5/5, `s-ui` 7/7, `s-gfx` 8/8, `s-bladeclr` 44/44, `s-bladeimp` 19/19, `s-airstrike` 36/36, `s-moonspin` 8/8, `s-herolod` 11/11, `s-foxtame` 11/11, `s-deerhunt` 18/18, `s-save` 1/1, `s-perf` ran.
- **Found, not fixed:** `s-bossreact` crashes before its first check (`TypeError: Cannot set properties of undefined (setting 'on')`) — also without this run's change, so it broke in an earlier run. At a 0.25 m/s creep the swing foot lifts < 3 cm, and the contact metric counts its travel as slide (0.10 m/m, old and new alike); reported by `s-slowcad`, not judged.
- **Not checked by eye:** no screenshot or video this run; the result is measured only.
### Run 55 — 2026-12-07 — planted feet in a very slow walk (feature 2)
- **Repo review:** clean tree; this run's branch (`-g3b1g9`) started at `main` (PR #3). Fast-forwarded onto run 54 (`-ud5366`). Newer branches `-77k9dz` and `-7p8ruf` are old-line/armour restarts from `main` and were left out. `gh` porcelain is unavailable, so issues/PRs weren't re-checked.
- **Why this:** feature 1 still waits on the user's sign-off. Feature 2 is the highest-priority open item. Run 54 had found that at 0.55 m/s the planted feet slide 0.10 m per metre, ~8× the normal walk.
- **Root causes (probed frame by frame):** (1) In `gaitUpdate` (`32-anim.js`) the part of the cycle with no sweeping foot (double support) advanced at the natural cadence × the walk share of the blend; at 0.55 m/s that is 35 % walk + 65 % idle, so the clip stalled for ~12 frames per step while the body moved on, and the pinned foot's drift grew. (2) In `footIK` (`32-footik.js`) a start-ramp swing foot (`startSwing`; it also fires in a steady slow walk, whose walk share stays < 98 %) was released while its sole was on the ground, and the clearance lift was computed *before* the release: the first 23 % of its pin offset unwound on the ground that frame — a 1.4–3.7 cm skid per step.
- **Changes:** new `WNORM` (`32-anim.js`): the unplanted phases run at the moving clips' own cadence (rate ÷ moving share), faded in only once the smoothed speed has caught up with the real speed (|Δv| 0.15 → 0.04 m/s), so the start/stop ramps are unchanged. `FLOCK.rclr` (`32-footik.js`): the clearance is decided after the release, so a foot let go on the ground is lifted on that same frame. `WNORM.on=0` / `FLOCK.rclr=0` restore the old behaviour; both exposed on `__G`.
- **Measured** (new `ay-kiliccisi/test/s-slowwalk.js`, **9/9**; old → new planted-foot slide in m per metre): 0.36 m/s 0.092 → 0.012, 0.54 m/s 0.060 → 0.004, 0.73 m/s 0.026 → 0.003, 1.09 m/s 0.009 → 0.004, 1.63 m/s 0.010 → 0.010 (unchanged). Worst single-frame ground slide 3.68 → 0.12 cm. Slow walk → stop 0.057 → 0.005 m/m. Speed, lowest contact and per-frame joint jump unchanged. `s-walkweight` now reads 0.008 m/m at 0.55 m/s (was 0.101).
- **Side effect:** the step cadence of the slowest walk rises a little (0.36 m/s: 1.10 → 1.30 cycles/s; 0.54 m/s 0.89 → 1.03; ≥ 0.73 m/s unchanged). Both old and new are short, quick shuffle steps, because the 35 %-blended stride is short. Listed below.
- **Regressions** (each alone): `s-walkweight` 11/11, `s-stride` 9/9, `s-startwalk` 8/8, `s-stopstep` 9/9, `s-turnlock` 11/11, `s-anim` 50/50, `s-footik` 9/9, `s-sideweight` 11/11, `s-strafe` 18/18, `s-guardfoot` 12/12, `s-mech` 47/47, `s-loop` 71/71, `s-cbt` 17/17, `s-crossstep` 17/17, `s-sidestep` 17/17, `s-sidelean` 11/11, `s-sidetwist` 12/12, `s-hitreact` 12/12, `s-cape` 11/11, `s-use` 25/25.
- **Not checked by eye:** no screenshot or video this run; the result is measured only.
### Run 54 — 2026-12-07 — weight transfer in the free walk (feature 2)
- **Repo review:** clean tree; this run's branch (`-ud5366`) started at `main` (PR #3). The root `PROGRESS.md` isn't on `main`; found the main line's last run (run 53, `-wbfilt`) among ~237 remote branches and fast-forwarded onto it. No newer branch. `gh` porcelain is unavailable, so issues/PRs weren't re-checked.
- **Why this:** feature 1 still waits on the user's sign-off on Kael's look. Feature 2 is the highest-priority open item; next-priority 4 listed "the same stance-driven pelvis shift/drop for the free walk (≤ 1.4 m/s, unmeasured so far)".
- **Measured first** (new `ay-kiliccisi/test/s-walkweight.js`): free walking at 0.55 / 1.11 / 1.66 m/s, the pelvis sat −0.70 / 0.20 / 0.32 cm towards the stance foot (the slowest walk even leaned *away* from it) and the swing-side hip dropped only 0.08 / 0.23 / 0.07 cm. The free jog (3.7 m/s) already has ~1 cm from its clip.
- **Change in `ay-kiliccisi/src/32-anim.js`:** run 53's `strafeWeight` body is now a shared `weightShift(k, travelAngle, shiftFraction, roll, liftThreshold, support)`. `strafeWeight` calls it as before (bit-identical). New `walkWeight` calls it along Kael's own forward axis (shift fraction `STRAFE.wwK` = 0.22, roll `STRAFE.wwRoll` = 0.085; `STRAFE.ww=0` turns it off). Wired through `q.wkW` (`30-player-model.js`, `55-player.js`): walk share of the moving clips (walk / (walk + jog + sprint)) × a 0.15–0.45 m/s ramp, × (1 − strafe weight); off while crouching.
- **What went wrong first:** using the FK foot heights for support (as the strafe gait does) did nothing at 0.55 m/s. The pelvis moved 3 cm in model space, but towards a foot that was already in the air: below ~1 m/s the walk clip is blended 35/65 with idle, the FK feet barely lift, and the stride lock lifts the drawn swing foot on its own timing. Now the free walk reads support from the stride lock's own hold weights (`FIK.lockW`, last frame) whenever the lock runs, and falls back to heights otherwise.
- **Measured** (`s-walkweight` **11/11**, deterministic across repeats), old → new at 0.55 / 1.11 / 1.66 m/s: shift −0.70 → 1.79, 0.20 → 2.07, 0.32 → 1.79 cm; hip drop 0.08 → 1.44, 0.23 → 1.70, 0.07 → 1.13 cm. At 2.2 m/s (walk/jog blend, weight 0.64) 0.27 → 1.09 cm. Planted-foot slide unchanged except 0.012 → 0.023 m/m at 1.66 m/s (within the test's 1.3× + 1 cm/m allowance), lowest contact 0.00 cm, leg reach ≤ 0.998, per-frame joint jump unchanged, head sway +0.0–0.4 cm std. Jog, crouch-walk and lock-on strafing get weight 0 (jog bit-identical); standing still 0.
- **Regressions** (each alone): `s-sideweight` 11/11, `s-stride` 9/9, `s-startwalk` 8/8, `s-stopstep` 9/9, `s-turnlock` 11/11, `s-anim` 50/50, `s-strafe` 18/18, `s-guardfoot` 12/12, `s-footik` 9/9, `s-mech` 47/47, `s-loop` 71/71, `s-cbt` 17/17, `s-crossstep` 17/17, `s-sidestep` 17/17, `s-sidelean` 11/11, `s-sidetwist` 12/12, `s-cape` 11/11, `s-hitreact` 12/12.
- **Found, not fixed:** at 0.55 m/s (idle/walk blend) the planted feet slide 0.10 m per metre, ~8× the 1.1 m/s walk (0.013) — the same with and without this change. The stride lock holds, but the pins slip. Listed below.
- **Not checked by eye:** no screenshot or video this run; the result is measured only.
### Run 53 — 2026-12-07 — weight transfer in the lock-on strafe gait (feature 2)
- **Repo review:** clean tree; this run's branch (`-wbfilt`) started at `main` (PR #3). The root `PROGRESS.md` doesn't exist on `main`; found the main line's last run (run 52, `-dm1pch`) among ~232 remote branches and fast-forwarded onto it. No newer branch. Open PRs #4/#5 are old-line runs already contained here; no open issues.
- **Why this:** feature 1 still waits on the user's sign-off on Kael's look. Feature 2 is the highest-priority open item, and next-priority 4 listed "per-step lateral weight transfer in the side-run".
- **Measured first** (new `ay-kiliccisi/test/s-sideweight.js`): at the strafe speed (2.2 m/s, a walk/jog blend) the pelvis stayed on the midline between the feet (≈0.3 cm towards the stance foot) and level (−0.06 cm hip drop) — sideways, forwards and diagonally alike. A free forward jog (3.7 m/s, no lock) shifts ~1 cm and drops the swing hip. So the gap wasn't only the side-run: the whole lock-on strafe gait had no weight transfer.
- **New `strafeWeight` in `ay-kiliccisi/src/32-anim.js`** (called from `applyPose` after the twist and the clip ground pass, before the lean; weight `q.sfW` from `55-player.js` = strafe weight × (1 − shuffle/cross-over share) × moving-clip share):
  - Each foot's support share comes from its contact height above rest (lower of ankle / toe): 1 on the ground, 0 from 7 cm up. Single support d = left − right.
  - Shift: the root moves towards the stance foot by 28 % of that foot's offset across the travel axis (taken from the unfiltered `P.sf.a`, so back-strafing at ±π doesn't swing it through 0), at most 3 cm.
  - Drop: the pelvis rolls about the travel axis (0.085 rad at full single support) so the swing-side hip drops. The thighs keep their model-space orientation — the first version let the hanging swing leg swing in under the body with the roll, which cancelled the shift (measured −1.6 cm). The lumbar joint takes 80 % of the roll back, so the chest, arms and sword hardly move.
  - Off while standing in the guard, in the shuffle / cross-over (they own the feet and have their own shift) and outside lock-on. `STRAFE.ws=0` restores the old pose.
- **Measured** (`s-sideweight` **11/11**), old → new: towards the stance foot side 0.26 → 1.02 cm, side-left 0.29 → 1.00, forward 0.27 → 1.32, diagonal 0.28 → 1.23, back 0.86 → 2.08; swing-hip drop −0.06 → 1.10–1.46 cm (back 1.71). Planted-foot slide unchanged (0.023–0.026 m/m both), lowest contact −0.05 cm, leg reach ≤ 0.998 (as before), speed and per-frame joint jump unchanged, head sway +0.1–0.7 cm std. Free running and the cross-over are bit-identical; standing in the guard keeps the weight at 0.
- **Regressions** (each run alone): `s-sidelean` 11/11, `s-sidetwist` 12/12, `s-strafe` 18/18, `s-crossstep` 17/17, `s-sidestep` 17/17, `s-stopstep` 9/9, `s-startwalk` 8/8, `s-guardfoot` 12/12, `s-stride` 9/9, `s-anim` 50/50, `s-cbt` 17/17, `s-mech` 47/47, `s-loop` 71/71; `s-perf` ran without errors. Running 12 suites at once made the cost checks in `s-guardfoot`/`s-sidestep` and one slide check in `s-startwalk` fail from CPU load; they pass alone, before and after this change.
- **Not checked by eye:** no screenshot or video this run; the result is measured only.
- **Limits:** the shift/drop follows contact height, so it is only as good as the clip's foot timing; the free walk below 1.4 m/s and the NPC rigs don't have it yet.
### Run 52 — 2026-12-07 — deer hoof lock (feature 2)
- **Repo review:** clean tree; this run's branch (`-dm1pch`) started at `main` (PR #3). Found the main line's last run (run 51, `-55q6p9`) among ~235 remote branches and fast-forwarded onto it. One newer branch, `-btvyvz` (a restart from `main`), left out. Open PRs #4/#5 are old-line runs already contained here. No `PROGRESS.md` was missing.
- **Why this:** feature 1 still waits on the user's sign-off on Kael's look. Feature 2 is the highest-priority open item, and the open animation list named "deer stride lock check". Measured first: the deer's distance-matched gait (run 44) keeps planted hooves still on a straight line (0.003 m slide per metre), but its hoof sweep runs along the body axis, so any turn carries the planted hooves round with the body: walking in a curve 0.24 m/m, trotting in a curve 0.055, turning on the spot 1.74 m per hoof in 2 s (all four hooves skate), stopping from a trot 0.073 m/m.
- **New `ay-kiliccisi/src/49g-deerlock.js` (`DRLOCK`, `deerLockBegin`, `deerLock`, `deerCanStep`), wired into `deerPose` in `49c-deer.js`:**
  - A hoof that touches down (gait lift ≈ 0) is pinned at its world spot. `deerPose` solves each leg to its hoof spot. The forward part goes into the existing two-bone sagittal solve. The sideways part is a hip abduction (roll about the body axis), so the legs splay instead of sliding. The body-dip pass also counts the sideways reach. A body roll (the hit flinch's sideways shove, the limp's hip hike) already leans the legs sideways and was designed to pivot on the hooves; the lock measures that lean and only adds abduction beyond it (the first version corrected it twice and broke 2 `s-deerreact` checks: the flinching deer's front hooves slid 6 cm, now 0).
  - At lift-off the pin lets go, and the hoof blends from where it stood back onto the gait over 0.2 s of its swing.
  - A pin more than 0.2 (local units) from where the gait wants the hoof, or one that would stretch the leg 3 % beyond the gait's own reach, makes a lifted re-step (8 cm). When the deer is standing, only one hoof or one diagonal pair steps at a time (a hard limit of 0.36 overrides that). So a deer turning on the spot walks round, and a stopping deer closes its stance.
  - A teleport (> 1 m in a frame) or a yaw jump (> 0.8 rad) drops every pin. A dead deer clears its lock. `drawDeer` passes the real frame time, so the blends freeze while the game is paused. `DRLOCK.on=0` restores the old pose. The name is `DRLOCK` because the dragon already uses `DLOCK`.
- **Measured** (new `ay-kiliccisi/test/s-deerstride.js`, **12/12**), planted-hoof slide off → on:
  - Straight walk: 0.003 → 0.002 m/m, 0 re-steps. Walking in a 1.2 rad/s curve: 0.237 → 0.005 (13 re-steps in 3 s). Trotting in a curve: 0.055 → 0.001. Galloping in a curve: 0.006 → 0.000.
  - Turning on the spot at 2.5 rad/s: 1.74 → 0.06 m per hoof in 2 s, with 18 lifted re-steps. Stopping from a trot: 0.073 → 0.019 m/m, 1 closing step.
  - On a 0.15–0.45 slope (uphill / downhill / curving across): ≤ 0.012 m/m (across in a curve: 0.157 → 0.012).
  - Hooves never more than 1 mm below the ground. The worst leg reach stays at the gait's own 0.995 clamp. No NaN. Standing still, the hooves are within 0.5 mm of the unlocked pose. After a teleport the hooves are under the deer at once. Cost: 12 deer posed in 0.12 ms per frame.
- **Regressions:** `s-deer` 17/17, `s-deerreact` 15/15, `s-deerhunt` 18/18, `s-hunt` 17/17, `s-foxstride` 21/21, `s-dragonstride` 12/12, `s-mech` 47/47, `s-loop` 71/71. `s-perf` ran without errors (forest draw prep 1.21 ms per frame).
- **Not checked by eye:** no screenshot or video this run; the result is measured only.
- **Limits:** the re-step is a straight lift-and-place (no hoof roll). Wolves, crocodiles and the dragon have their own locks; the deer lock isn't shared with them.
### Run 51 — 2026-12-07 — fox stride lock (feature 2; the submitted fox GLB, feature 3)
- **Repo review:** clean tree; this run's branch (`-55q6p9`) started at `main` (PR #3). Found the main line's last run (run 50, `-vb2l92`) among ~230 remote branches and reset onto it (a fast-forward from `main`). `-2gcajo` (newer, 04:32) is an old-line restart of run 8, left out. No `PROGRESS.md` was missing. `gh` porcelain is unavailable, so GitHub issues/PRs weren't checked.
- **Why this:** feature 1 still waits on the user's sign-off on Kael's look. Feature 2 is the highest-priority open item, and "fox stride lock" was the open animation item left by run 50: the submitted walk clip's front and back paws sweep back at different speeds (≈0.5 vs 1.0 m/s at rate 1), so no single clip rate can stop both sliding; turning also slid every planted paw sideways.
- **New `foxLock` in `ay-kiliccisi/src/49b-foxes.js` (`FXLOCK`, `foxGaitCal`, `foxStance`):**
  - `foxGaitCal` measures each clip's stance phases per paw once (64 samples): the paw is within 2 cm of its lowest point and not moving forward. Walk: 41–50 % stance per paw, gallop 11–30 %, survey: all four planted.
  - After the terrain fit (`foxFit`), a paw that touches down is pinned at its world spot. Each frame the leg's two-bone IK (the dragon's `dLimbIK`) pulls it back onto the pin, keeping the height above the local ground that the fit gave it. At lift-off the leftover offset blends out over the swing (0.16 s).
  - Reach guard: the pull is scaled down (bisection) so the leg is never stretched past 98.5 %, or past the clip's own extension where the submitted clip already straightens the leg. Up to 1.5 cm short in total per pin just slips; beyond that, or more than 16 cm from the pin, the paw lets go and makes a short lifted re-step (4.5 cm lift).
  - In the survey clip every paw is planted, so a fox turning on the spot (tame fox following Kael, a fox turning to bait) steps round instead of skating.
  - Only where the terrain fit runs (≤ 40 m from the camera). A teleport (> 1 m in a frame) or a yaw jump (> 0.8 rad) drops every pin; resetting the fit also resets the lock. Variable is `FXLOCK` because the hero's foot lock already uses `FLOCK`. `FXLOCK.on=0` restores the old behaviour.
- **Measured** (new `ay-kiliccisi/test/s-foxstride.js`, **21/21**): planted-paw slide per metre, off → on:
  - Walk 0.95 m/s: 0.124 → 0.002. Slow walk 0.45 m/s: 0.135 → 0.006. Gallop 4.6 m/s: 0.057 → 0.001 (peak slide speed 8.9 → 0.7 m/s).
  - Walking in a 1.2 rad/s curve: 0.158 → 0.005. Turning on the spot at 2 rad/s: 0.94 m → 0.10 m in 3 s, with 24 lifted re-steps.
  - On a 0.26 slope (uphill / downhill / side): 0.13 → 0.001–0.003.
  - Legs never stretch more than the clip itself does (+0.5 %), and no paw sinks deeper than without the lock. Note: the gallop clip itself puts one paw 1.8 cm below the ground on flat ground; that's in the asset and unchanged.
  - Re-steps per paw per metre: ≤ 0.5 when walking straight, ≤ 1.3 in the curve. Standing still is bit-identical. Cost 0.007–0.009 ms per fox per frame.
- **Regressions:** `s-foxik` 12/12, `s-foxes` 11/11, `s-foxtame` 11/11, `s-foxscout` 12/12, `s-dragonik` 12/12, `s-dragonstride` 12/12, `s-mech` 47/47, `s-loop` 71/71. `s-perf` ran without errors (forest draw prep 0.88 ms per frame).
- **Not checked by eye:** no screenshot or video this run; the result is measured only.
- **Limits:** the clip cadence still uses the median paw sweep, so front paws reach the end of their pin earlier than hind paws and occasionally re-step (that's what the re-step count measures). The gallop clip's 1.8 cm ground dip stays.
### Run 50 — 2026-12-07 — foxes fit the terrain (feature 2; the submitted fox GLB, feature 3)
- **Repo review:** clean tree. This run's branch (`-vb2l92`) was at `main` (PR #3). Merged `-ul9yx5` (PR #5) first, then found the main line (run 49, `-tznh65`) among ~230 remote branches and merged it on top (a reset was refused, so the branch has two merge commits; the content equals run 49 + this run). No newer branch than `-tznh65`. No GitHub issues; PRs #4/#5 still open and superseded.
- **Why this:** feature 1 still waits on the user's sign-off. Feature 2 is the highest-priority open item; next-priority 3 listed "fox paw terrain IK". The fox was the last quadruped without a terrain fit: it only pitched with the slope (no roll, no leg IK), and its eating/growling head-dip tipped the whole body about its belly, pushing the front paws into the ground.
- **New `foxFit` in `ay-kiliccisi/src/49b-foxes.js` (`FFIK`, `foxLimbs`, `foxR`, `foxFitM`):**
  - Runs after the clip is sampled, only from `drawFoxes` within 40 m of the camera (`foxSample(f,dt,fit)`; tests and init calls are unchanged).
  - Ground heights under the four paws give a pitch (≤ 0.5 rad) and roll (≤ 0.4 rad); the body sinks (≤ 12 cm) if a paw would still have to reach down; smoothing is frame-rate independent.
  - Each leg gets the dragon's two-bone `dLimbIK` on the fox's own bones: thigh → shank → hock (metatarsus + paw carried rigidly), upper arm → forearm → paw. Each paw keeps its animated height above the ground under it.
  - The dip now pivots on the hind paws; the forelegs fold to keep the front paws down.
  - `FFIK.on=0` (or > 40 m) restores the old rigid slope pitch exactly.
- **Measured** (new `ay-kiliccisi/test/s-foxik.js`, **12/12**; 0.43 slope; worst paw-height error vs flat ground):
  - Standing (survey clip): uphill 0.5 → 0.0 cm, downhill 0.5 → 0.1 cm, side slope 2.1 → 0.1 cm, diagonal 1.6 → 0.1 cm. Body roll 0.40 rad on the side slope (was 0).
  - Walk + run cycles in four directions, per frame against the same frame on flat ground: 3.5 → 0.2 cm.
  - Head-down dip 0.3 rad: front-paw error 6.3 → 0.0 cm; head goes 16 cm down (was 9 cm, with the paws in the ground).
  - Leg reach ≤ 0.96. Flat ground unchanged (≤ 0.1 cm). Cost 0.01 ms per fox per frame.
- **Regressions:** `s-foxes` 11/11, `s-foxtame` 11/11, `s-foxscout` 12/12, `s-mech` 47/47, `s-loop` 71/71, `s-dragonik` 12/12 (shares `dLimbIK`). `s-perf` ran without errors (forest draw prep 1.02 ms per frame).
- **Checked by eye:** one `foxik-new` / `foxik-old` pair. The camera framing didn't hold, so the fox is small in frame; the new one visibly rolls with the side slope, the old one stands upright. Motion not watched.
- **Limits:** no stride lock for the fox (the submitted walk clip's own ~0.18 m/m paw slide stays, see `s-foxes`); the sink limit is 12 cm, so on very steep ground the downhill legs would stretch.
### Run 49 — 2026-12-07 — lean into the side-run; closing steps clear the planted ankle (feature 2)
- **Repo review:** clean tree, branch `-tznh65` was at `main` (PR #3). Fast-forwarded it to run 48 (`-uijfam`, runs 1–48). Newer branches `-mjp4wt`, `-jlh134` are old-line restarts (NPC stride lock, directional hit reactions — already here) and were left out. No GitHub issues; PRs #4/#5 still open and superseded.
- **Why this:** feature 1 still waits on the user's sign-off. Next-priority 4 listed "side-run lean + lateral weight shift" and the unexplained `s-crossstep` 16/17 from run 48.
- **`s-crossstep` hand-back failure — found and fixed** (`ay-kiliccisi/src/32g-sidestep.js`):
  - New `stAI` field in the test records where the minimum ankle gap happens. It was 17 frames after the stick release, mid-way (u = 0.49) through the left-stop's first closing step out of a cross-over: the uncrossing foot's straight path brushed the planted ankle at 7.9–8.1 cm (varying run to run, which is why it sat on the 8 cm bound).
  - Fix: `sstClear` — a shuffle or closing step whose straight path passes the other, planted ankle closer than `SST.clr` (13 cm) bows sideways around it (sine over the swing, sized so the peak covers the shortfall at the closest point). Cross-over swings keep their own bulge.
  - Measured: stop-left ankle gap 8 → 13 cm; stop-right 25 cm and stop-fast 37 cm unchanged; closing steps (2), settle times (1.02–1.20 s) and planted-foot slide (≤ 5.5 mm/frame) unchanged. The test bound was raised from 8 to 10 cm. `SST.clr=0` restores the old path.
- **Lean into the full-stick side-run** (`strafeLeanUpd` / `strafeLean` in `ay-kiliccisi/src/32-anim.js`, hooked into `strafeGait` and `applyPose` via `q.sfL`):
  - Only while the legs carry the yawed side-run (not the shuffle, cross-over, back-step or forward walk).
  - Steady part `STRAFE.ln0` (0.09 rad at 2.2 m/s, scaled with the sideways speed) + acceleration part `STRAFE.lnA` (0.04 rad per m/s², filtered), clamped to ±0.22 rad. The spine and chest tilt into the travel (50 % / 20 % of the lean); the head rolls 80 % of that back.
  - The side-run share falls slowly (`STRAFE.lnOut` 2.5/s) after the legs turn back, so the braking lean outlives the legs turning square again.
  - Tried and dropped: a sideways pelvis shift. In the steady run the stride lock simply lands the feet under the shifted hips, so hips-vs-feet offset stayed at 9 cm either way.
  - `STRAFE.ln=0` restores the old upright side-run.
- **Measured** (new `ay-kiliccisi/test/s-sidelean.js`, **11/11**; upper-chest up-axis vs vertical in the sideways direction, + = towards the travel):
  - Old: the jog clip's own tilt is +1.7° / −1.7° (right / left).
  - Steady side-run: +3.6° more than old on both sides (totals 5.3° / 1.9°).
  - Start (first 0.5 s): peaks 8.8° / 5.7°.
  - Braking: −3.2° against the travel (old: +0.8°, i.e. still leaning into it), back to 0° within 1 s.
  - Head roll ≤ 0.9° on average, ≤ 1.5° peak. Speed (2.2 m/s), planted-foot slide (0.019 m/m), foot height (0 cm), leg reach (0.976) unchanged. Cost 0.013 ms per strafing frame.
  - Shuffle, cross-over, back-step and forward walk: lean exactly 0.
- **Regressions:** `s-sidetwist` 12/12 (its chest-joint average went 21° → 22°, on the bound; moving most of the lean to the spine joint kept it passing), `s-crossstep` 17/17, `s-sidestep` 17/17, `s-strafe` 18/18, `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-cbt` 17/17, `s-stride` 9/9. `s-perf` runs without errors (numbers were taken with 5 test browsers at once, so they're higher than run 48's and not comparable).
- **Test noise found:** with 9 test browsers running at once, `s-sidestep` once gave 15/17 (jitter 9 vs 8 cm, weight shift +1 cm on one side) — also at baseline with both new features off; run alone or in a smaller batch it is 17/17. Its weight-shift numbers vary between runs (+6/+4/+3 vs +1/+4/+3 cm). Run heavy scenarios in small batches.
- **Checked by eye:** one `sidelean-new` / `sidelean-old` pair, 0.23 s into a start, from behind: the new one visibly leans into the run, the old one is upright. Different gait phases; motion not watched.
- **Limits:** the lean is a spine tilt over a level pelvis. There is still no per-step lateral weight transfer in the side-run (the jog clip's own pelvis sway runs along the yawed legs). The constants are hand-picked, not fitted to reference footage.
### Run 48 — 2026-12-07 — anatomical twist split in the full-stick side-run (feature 2)
- **Repo review:** clean tree. This run's branch (`-uijfam`) was at `main` (PR #3); first merged `-ul9yx5` (PR #5) by mistake, then saw ~228 remote branches, found the main line (`-d8ud7z`, run 47, contains PR #4/#5) and reset onto it. Newer `-mjp4wt` (old-line restart) left out. Open PRs #4/#5 are still superseded; no GitHub issues.
- **Why this:** feature 1 still waits on the user's sign-off. Next-priority 4 listed the full-stick 2.2 m/s side-run as "still the yawed jog". That is what every keyboard player sees when strafing a locked foe.
- **Diagnosis** (new `ay-kiliccisi/test/s-sidetwist.js`, measured on the drawn skeleton): with a target locked and the stick fully sideways, the legs yaw 93° to the travel direction but the pelvis took only 40 % (37°). Each thigh was turned **56° in its hip socket** (a hip rotates about 35–45°; one leg inwards, the other outwards). The whole 37° counter-turn sat on **one lumbar joint**, while chest and upper chest stayed nearly straight (3° / 9°).
- **Fix** (`strafeHip` + `strafeTwist` in `ay-kiliccisi/src/32-anim.js`):
  - The pelvis share is now `max(40 % of the yaw, yaw − STRAFE.thMax)` with `thMax` = 0.7 rad (40°). Only yaws above ~67° change, so diagonals (45°), the cross-over (22°) and back-steps are unchanged.
  - The counter-turn that keeps the chest on the target is applied about the model vertical at each spine joint in turn (`STRAFE.spr`: lumbar 38 %, chest 40 %, upper chest 22 %). The upper chest already carries the jog clip's own ±15° shoulder swing, so it gets the smallest share.
  - The upper chest ends at the same world yaw as before, so the arms, greatsword and head don't move.
  - `STRAFE.thMax=9` + `STRAFE.spr=[1,0,0]` restore the run-23 split.
- **Measured** (full-stick side-run, right / left, 2 s):
  - Pelvis: 37° → 53°.
  - Thigh twist in the socket: 56° → 40° on average, 57° → 41° at peak.
  - Spine joints: 37 / 3 / 9° on average → 20 / 21 / 12°. The highest single joint at any moment went from 37° to 26–27°.
  - Unchanged: upper-chest direction (−3°), head (−2°), the hands' direction (within 2–3°), speed (2.15 m/s), planted-foot slide (0.018 / 0.023 m/m) and feet above ground (0 cm). The 45° diagonal and the back-step are unchanged too.
  - Cost: 0.0007 ms per call.
- **Tests:**
  - New `s-sidetwist` **12/12**.
  - `s-strafe` **18/18**. Its pelvis check was updated from "pelvis ≤ 46°" to the new rule: pelvis 46–63° and thigh twist ≤ 42°.
  - Regressions: `s-sidestep` 17/17, `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-stride` 9/9, `s-cbt` 17/17. `s-perf` ran without errors (forest draw prep 0.92 ms, village 1.61 ms per frame).
  - **`s-crossstep` 16/17.** The failing check is "legs don't interleave when handing back to the guard": the ankle gap is 8 cm, against a bound of more than 8 cm. The numbers are identical with the old split switched back on, so this run didn't cause it. It was 17/17 in run 40, so a change between runs 41 and 47 brought it to the edge. Not investigated.
- **Checked by eye:** one side-on screenshot pair (new / old). The pelvis and loincloth now point more into the run while the chest and sword stay on the target. The two frames are at different gait phases, and the motion wasn't watched.
- **Limits:**
  - The split is pure yaw. The side-run is still built from the forward jog clip, so there is no lateral weight shift and no lean into the travel direction.
  - The thresholds (40° socket twist, the 38 / 40 / 22 split) are textbook ranges and hand-picked, not tuned against reference footage.
### Run 47 — 2026-12-06 — deer hit reactions and limp (feature 2, on top of run 46's hunting)
- **Repo review:** clean tree. This run's branch (`-d8ud7z`) was at `main` (PR #3). Fast-forwarded it to run 46 (`-ouho10`, runs 1–46). The four newer branches are old-line restarts and were left out (see the branch note above). Open PRs #4/#5 are unchanged and superseded by this line. There are no GitHub issues.
- **Why this:** feature 1 still waits on the user's sign-off. Feature 2 is the highest-priority open item. Next-priority #4 listed "deer hit flinch / limp", and until now a hit deer just switched to its gallop in the same frame.
- **New `ay-kiliccisi/src/49f-deerreact.js` (`DERX`).** It is called from `deerHurt` (`deerReact`), `updateDeer` (`deerReactTick`, `deerLameWant`) and `deerPose` (`deerReactPose`).
  - **Flinch** on every non-lethal hit. A critically damped impulse (peaks at 0.11 s, gone by 0.8 s) drives four things:
    - The sideways part of the blow is a roll about the ground under the deer, so the back tips along the blow and the hooves stay where they are.
    - The lengthwise part moves the body and is taken out of each leg's stride offset, so the hooves stay put here too.
    - The body buckles 7 cm.
    - The neck lags behind on a slower spring. A head hit tosses the head up.
  - **Mule kick** on body hits: the rump comes up and both hind legs fire back and up for 0.35 s while the deer turns to bolt.
  - **Limp:** the lame leg is on the side the blow came from. It is a front leg for head hits and blows from ahead, and a hind leg for blows from behind.
    - Lameness = 2·(1 − life/max). A front-lame deer nods its head up while the lame leg is planted and down on the sound one. A hind-lame deer hikes the hip on the lame side.
    - The lame leg swings higher, walking is up to 35 % slower and flight up to 20 % slower. A badly lame deer walks to a far spot instead of trotting.
    - The deer heals 0.12 HP/s once it stops bleeding, so the limp fades. It is cleared at full health.
  - `DERX.on=0` restores the old behaviour. The dragon's `DREACT` name was already taken, hence `DERX`.
- **Tests:** new `ay-kiliccisi/test/s-deerreact.js`, **15/15**:
  - Side blow: the back tips 9.2 cm along the blow at 0.12 s, and the head lags at 5.3 cm. The front hooves slide 0.6 cm and don't sink. The hind kick lifts 13.7 cm. The flinch has fully died out at 0.95 s.
  - Head hit: the muzzle rises 19.8 cm, with no kick.
  - The lame-leg side and front/hind choice are correct for all four blow directions.
  - Walking at 40 % health, front-lame: the head is 9.7 cm higher on the lame leg (healthy deer: −0.1 cm).
  - Walking at 40 % health, hind-lame: the hip hikes 2.7 cm (healthy deer: 0).
  - Lame speed is 1.49 m/s at a walk, against 2.8 m/s at a trot when healthy. Planted-hoof slide doesn't rise (≤ 0.005 m/m) and no hoof sinks.
  - Healing: after 1 minute the deer is less lame, and the limp is cleared at full health.
  - `DERX.on=0` changes nothing. `deerReactPose` costs 0.0008 ms.
- **Regressions:** `s-deer` 17/17, `s-deerhunt` 18/18, `s-hunt` 17/17, `s-mech` 47/47, `s-loop` 71/71, `s-dragonreact` 13/13. `s-perf` runs: forest 0.78 ms and village 1.41 ms draw prep per frame.
- **Checked by eye:** one `deerreact-kick` screenshot from mid-distance. The rump is up and the hind legs are out behind. The limp wasn't watched in motion.
- **Limits:**
  - The hip-hike roll pivots on the ground, so a hind-lame deer also sways about 7 cm sideways.
  - The deer has no limp while galloping beyond 40 % of the walk effect.
  - Wolves don't target lame deer yet. This would be a natural next step, because predators pick the weak one.
  - Deer health and lameness aren't saved.
### Run 46 — 2026-12-03 — Kael hunts deer: bow and sword on wild game, blood trail, meat + hide (features 4 + 5 + 6)
- **Repo review:** clean tree. This run's branch (`-ouho10`) was at `main` (PR #3); fast-forwarded it to run 45 (`-7xmymd`, runs 1–45). Newer branch `-0mdru8` (armour restart from `main`) left out. Open PRs #4/#5 unchanged (superseded by this line); no GitHub issues.
- **Why this:** feature 1 waits on sign-off; next-priority #3 listed "Kael hunting deer with the bow (meat + hide, uses the run-45 carcass)". Until now deer couldn't be hurt at all (a swing only scared them).
- **New `ay-kiliccisi/src/49e-deerhunt.js` (`DHUNT`, `DHLOG`):**
  - Health: doe 30, stag 50 (× scale) in `d.life` (`d.hp` was already the deer's head pitch).
  - Hit zones: a body capsule (rump → chest) and a neck/head capsule from yaw, scale and grazing state, head tested first. Head hit ×1.5. A deer that hasn't noticed Kael (graze/look/walk) takes ×3 ("GİZLİ").
  - Bow: with no foe in front, YAY (`useBow`) now targets the nearest visible deer in front within 40 m, aims at its body centre and leads a running deer. Hero arrows that miss every foe are tested against deer, sampled 4× along the last step so they can't tunnel through.
  - Sword: `doHit` → `deerSlash` hits deer inside the swing's reach and arc. Deer just outside reach are only scared, as before (`deerSwing`).
  - Wounded deer: the deer and its herd bolt. It runs at 80 % speed and bleeds 2.5 HP/s for 8 s, dropping a blood splat every 0.25 s. The 40 nearest splats within 45 m are drawn and fade over 2 minutes, so a wounded stag can be tracked to where it falls.
  - Kill by Kael (`deerKill` with killer = P → `deerKilledByKael`): XP (doe 20, stag 35), `SYS.dkills`, and the carcass holds meat (doe 2, stag 3) and 1 hide. ETKİLEŞ (kneel) takes both. Wolf kills still give meat only. Wolves stalking a deer Kael kills switch to feeding on it.
  - Hides: new saved resource `SYS.hides`, shown on the HUD as "Post n". The merchant buys all hides for 8 gold each; that talk doesn't also sell meat.
  - `DHUNT.on=0` restores the old behaviour.
- **Tests:** new `ay-kiliccisi/test/s-deerhunt.js` **18/18** (main loop paused; drives `useBow`/`updateShoot`/`updateArrows`/`updateDeer` directly):
  - Bow: picks a grazing doe 22 m away. The real arrow does 39 (sneak ×3) and kills the 28-HP doe; killer is Kael, carcass has 2 meat + 1 hide. Kneeling gives +2 meat / +1 hide; the merchant pays 8 gold.
  - Wounded stag: a 36-damage quiet hit on a 53-HP stag → the stag and its mate flee; top speed is 7.14 m/s (= the 80 % cap). It bleeds out after 6.8 s, 44 m away, leaving 26 drops (largest gap 1.9 m); all 26 are drawn up close and hidden when far.
  - Hit zones: body and head hit; 1 m above the back and 0.7 m to the side miss. An aware deer takes 10 from 10, a head hit 15. A real arrow at the head of an unaware deer does 45; one passing over the back flies on.
  - Sword: hits the deer in reach (sneak); one just outside only flees.
  - Other: wolf kill → no hide; `DHUNT.on=0` → no damage; revive resets health/wound; hides and kills survive save/load.
- **Regressions:** `s-hunt` 17/17, `s-mech` 47/47, `s-loop` 71/71, `s-bow` 4/4, `s-ui` 7/7, `s-foxes` 11/11, `s-foxtame` 11/11, `s-foxscout` 12/12, `s-stance` 11/11.
  - `s-deer`: 16/17 once when 6 suites ran in parallel (the "whole herd flees" check), then 17/17 twice when run alone. Probably load-related.
  - `s-perf` alone: forest 1.62 ms, village 2.20 ms draw prep per frame (run 45: 1.02 / 1.90; this machine's numbers vary ±0.5 ms between runs).
- **Checked by eye:** `deerhunt-trail`: the bled-out stag lies on its side with dark-red drops behind it, and the HUD shows "Post 1". Hunting wasn't watched in motion.
- **Limits:**
  - Deer have no hit reaction or limp beyond the slower gallop.
  - Wolves don't follow a blood trail or come to a Kael kill on their own.
  - Hides can only be sold, not crafted.
  - The bow has no manual aim (it auto-targets).
### Run 45 — 2026-12-03 — wolves hunt deer: predator–prey AI and carcasses (features 5 + 4)
- **Repo review:** clean tree. This run's branch (`-7xmymd`) was at `main` (PR #3); fast-forwarded it to run 44 (`-mmuv6h`, runs 1–44). No newer progress branch. Open PRs #4/#5 unchanged (superseded); no GitHub issues.
- **Why this:** feature 1 waits on sign-off; feature 2 has had 40 runs. Next-priority #3 listed "wolves hunting deer (prey AI)" — it is the first interaction between two AI species, and it uses the deer from run 44 and the existing wolves without new assets.
- **Hunting** (new `ay-kiliccisi/src/49d-hunt.js`, `WHUNT`, hooked into `updateWolf` before its state machine via `wolfHunt`): a hungry wild wolf that is idle/wandering scans every 1.2 s for the nearest non-fleeing deer within 40 m in line of sight; calm, hungry packmates within 22 m join with their own flank angles (±0.8 rad).
  - `stalk`: crouched (0.42), head low, 1.4 m/s toward a spot on its flank. Deer only notice a stalking wolf within 13 m. The pack charges together at 16 m, when the prey is alert/fleeing, or after 40 s.
  - `hchase`: sprint accelerating at 7 m/s² to 8.8–9.8 m/s, aiming 0.35 s ahead of the deer; turning costs speed (existing `wolfMove`). Within 1.5 m → kill. After 12 s or 60 m behind → gives up tired (no hunt for 70 s).
  - `feed`: the hunters ring the carcass at their flank angles, crouch, heads down with tearing tugs and a chewing jaw, for 45 s, then go home sated (no hunt for 5 min). A feeding wolf sees Kael at 55 % range (`wolfSees`). A wolf that notices Kael (awareness > 0.3) drops the hunt and runs the normal wolf AI.
- **Deer side** (`49c-deer.js`): each deer now watches the nearest threat relative to its alert radius — Kael or any wolf (`deerThreat`, radii from `wolfDeerR`: stalking 13 m, charging 45 m, feeding 14 m, other 10 m) — and keeps fleeing from the threat that started its flight. A grazing deer surprised by a charge startles for 0.6 s (head down) before it bolts; a deer that keeps a wolf in view for 1.5 s moves off. Killed deer fall onto their side over 0.6 s (`deerDeadPose`: legs out, neck limp, sinks a little as it is eaten) and respawn at their herd's home after 5 min when Kael is > 120 m away (`deerRevive`).
- **Kael:** ETKİLEŞ at a carcass (`carcassInteract`, before the wolf/fox interactions) kneels and cuts 2 raw meat, once; refused while wolves feed within 7 m. That meat feeds the fox/wolf taming loops. A note "Kurtlar bir geyik avladı." appears when a kill happens within 70 m.
- **Tuning found by measurement:** at first the deer saw a charge at once and outran it every time (gap closed only ~1.5 m/s, chase timed out at 10 s). With the startle and a 12 s chase, a charge from 16 m on a grazing doe catches it after ~6 s; a 34 m charge on an already-running deer fails with a 28 m gap.
- **Tests:** new `ay-kiliccisi/test/s-hunt.js` **17/17** (runs paused, drives `updateWolf` + `updateDeer` directly with Kael 150 m off): pack of 3 forms with 3 flank angles; stalk crouch 0.42, 1.4 m/s, the doe keeps grazing at 27 m; pack charges together, deer flees, wolves reach 9.8 m/s; kill after 5.8 s of chase, all 3 wolves feed, carcass holds 2 meat; wolves 0.8–1.5 m from the carcass, facing it, crouched 0.62, heads down 0.65–0.78, ≥ 1.1 m apart; carcass body 0.23 m above the ground, hooves not below it; a deer 12 m away moves off from the feeding wolves, one of another herd 30 m away keeps grazing; feeding wolf doesn't see Kael at 20 m (an idle one does); meat refused while they feed; after 45 s they go home with 294 s sated and start no new hunt; Kael then gets +2 meat once; long chase fails at 12 s, deer alive, 70 s no hunt; noticing Kael mid-stalk → `alert`, prey dropped; `WHUNT.on=0` → no hunt; respawn at the herd 7 m from home; deer update incl. threat scan 0.01 ms/frame. Regressions: `s-deer` 17/17, `s-mech` 47/47, `s-loop` 71/71, `s-foxes` 11/11, `s-foxtame` 11/11, `s-foxscout` 12/12, `s-ui` 7/7, `s-wolfstride` 10/10, `s-wolfik` 11/11, `s-wolfreact` 11/11, `s-perf` runs (forest 1.02 ms, village 1.90 ms draw prep — no rise).
- **Checked by eye:** `hunt-feed` shows the doe lying on its side with two wolves crouched at it, heads down. `hunt-stalk` is badly framed (wolves small in the distance) so the stalk crouch wasn't really judged by eye; the chase wasn't watched in motion.
- **Limits:** hunts only run within 170 m of Kael (wolves aren't simulated further out); wolves ignore the fox companion and tamed wolves don't hunt; Kael can't kill deer himself yet; the deer carcass has no blood/wound decal; feeding wolves can stand on the carcass edge on steep ground (no paw IK special case).
### Run 44 — 2026-12-03 — red deer herds: a second wild species with its own sculpted model and gaits (feature 4)
- **Repo review:** clean tree. This run's branch (`-mmuv6h`) was at `main` (PR #3); fast-forwarded it to run 43 (`-0ryfqw`, runs 1–43). `-hdh0zo` (newer, a stale restart of the old line) left out. Open PRs #4/#5 unchanged (superseded); no GitHub issues.
- **Why this:** feature 1 waits on sign-off, feature 2 has had 40 runs, features 4/5 got the fox in runs 41–43. Next-priority #3 asked for a second wild species from `yaban.html`; the deer is the first non-hostile animal that is fully ours (no GLB exists for it), so it needed a model, a rig, gaits and AI.
- **Model** (`ay-kiliccisi/tools/sculpt/models/deer.mjs` + `doe.mjs`, SDF sculpt pipeline): red deer stag (deep chest, slim waist, long neck, throat mane, narrow head, big ears, 4-tine antlers on pedicles, white rump patch, short tail, slender legs, split hooves) and a hind without antlers/mane. ~7k triangles each, 12 bones (body, neck, head, tail, 4 upper + 4 lower legs), 140 KB each in `data/models.js` (other models byte-identical). Build: `node tools/sculpt/unpack_cache.mjs` then `node --max-old-space-size=6000 tools/sculpt/build.mjs deer doe` (~5 s each). The neck was lengthened once after the first test showed the muzzle couldn't reach the grass (0.21 m short).
- **Game** (`ay-kiliccisi/src/49c-deer.js`, `DEER`): 5 herds of 3–5 (one stag, stag scale 1.0–1.08, does 0.88–0.96) spawned in open forest glades (≤ 2 trunks within 9 m, gentle slope, dry), 180–740 m from the kingdom. 12 render slots (nearest within 110 m, less on low quality tiers), GPU-skinned like the wolves, blob shadow.
  - Behaviour: GRAZE (neck down; the body dips forward 0.14 rad so the front legs give; muzzle on the grass) ↔ LOOK (head up, scans) → WALK to a new spot near the herd's home (trots if far). ALERT when Kael is inside the alert radius (crouched 9 m, walking 24 m, attacking 30 m, sprinting 34 m): turns to him, head up, tail raised (white rump), stamps a fore hoof. If he comes inside 60 % of the radius or keeps approaching for 2.5 s: bark (stag lower) and the whole herd FLEES (each mate reacts 0.1–0.45 s later), galloping away together (herd heading + cohesion), swerving round water/map edge, settling 70 m away (the herd's home moves there). Backing off for 4 s calms an alert deer. A sword swing scares a deer and its herd (`deerSwing`, hooked into `doHit`; no damage, no loot).
  - Legs: phase advances with distance; three gaits by speed with a 0.25 s cross-fade: walk (lateral sequence, duty 0.62), trot (diagonal pairs, 0.42), gallop (rotary, 0.25, flight phase, body rock ±0.1 rad and bob). Each planted hoof sweeps back by exactly the distance travelled; quick lift-off (√sin profile) so swinging hooves don't scrape. Hooves are placed on the ground under themselves with an analytic two-bone solve; the body pitches with the slope (≤ 0.45 rad) and dips per frame wherever a leg would over-stretch (stride extremes, steps down — an inverted-pendulum bob), so legs never exceed 99.5 % reach.
- **Tests:** new `ay-kiliccisi/test/s-deer.js` **17/17**: 5 herds / 21 deer / one stag each, all in forest and dry; standing hooves on flat ground 0 cm, leg reach 0.97; grazing muzzle −1 cm from the ground with hooves still on it; head height 1.37 m; planted-hoof slide per metre — walk 1.1 m/s **0.003**, trot 2.6 m/s **0.001**, gallop 8.5 m/s **0.001**, reach ≤ 0.995, no hoof sinks; on a 0.42 slope (up/down/side) worst hoof error 0 cm, pitch −0.40 facing uphill; walking Kael at 15 m → alert, faces him within 1.25 s, tail up, herd stays; at 11 m → whole herd gallops off (8.9 m/s), nearest 55–61 m away after 6.7 s, herd spread ≤ 9 m; they settle ≥ 65 m away; crouched at 12 m → herd keeps grazing; alert then Kael backs off → calm after 4.0 s, nobody flees; sword swing → deer and herd flee; update of all deer + 12 poses 0.13–0.16 ms per frame. Regressions: `s-mech` 47/47, `s-loop` 71/71, `s-foxes` 11/11, `s-foxtame` 11/11, `s-ui` 7/7, `s-perf` runs (forest 1.16 ms, village 1.85 ms draw prep per frame — no rise vs run 41–42).
- **Checked by eye:** `deer-graze` (stag and does grazing with heads in the grass), `deer-alert` (stag head up toward Kael, a doe with its white tail raised), `deer-flee` (herd turning away; small in frame). The gallop was not watched in motion.
- **Limits:** no world-space hoof lock while turning (straight-line slide is ~0, but feet can slip a little on sharp turns); deer ignore wolves and the fox companion; no hunting (meat/hide) or taming yet; the bark is a synthesised tone.
### Run 43 — 2026-12-02 — the fox companion scouts and keeps out of fights (feature 5)
- **Repo review:** clean tree. This run's branch (`-0ryfqw`) was at `main` (PR #3); fast-forwarded it to run 42 (`-cgrdxm`, runs 1–42). No newer progress branch; `-5lpiu4` (armour restart) still left out. Open PRs #4/#5 unchanged.
- **Why this:** next-priority #3 from run 42 ("let the fox companion bark at nearby hidden foes and keep out of fights"). Feature 1 still waits on sign-off; feature 2 has had 40 runs.
- **Scouting** (`ay-kiliccisi/src/49b-foxes.js`, `FWARN`, `foxScout`): while calm at heel, every 0.5 s a tamed fox looks for the nearest foe that hasn't noticed Kael (calm state, awareness < 0.5) within 32 m of him (40 m while he sneaks; skeletons still buried and the dragon are skipped). It stops, turns to it, lowers its head (dip 0.12 rad) and growls (quiet low tone, doesn't raise the foe's awareness), and a note names the kind and side ("[Tilki] Hırlıyor: önünde bir goblin var (20 m)." — kurt / goblin / büyük goblin / goblin okçu / iskelet / timsah; önünde / solunda / sağında / arkanda). The foe gets a gold "!" mark every 1.2 s for 9 s or until it notices Kael (`foxMarks`). Each foe is pointed out once per 90 s, and two foxes never point at the same foe. The warning ends after 2.6 s or as soon as the foe notices Kael.
- **Keeping out of fights** (`foxThreat`, `hide` state): any awake foe within 16 m of Kael or 7 m of the fox → the fox runs to a spot 8 m from Kael on the side away from that foe and faces the fight; if an awake foe is within 7 m of the fox it runs straight away (sum of repulsions). No chest sniffing and no warnings while hiding. It comes back to heel 3 s after the last awake foe is gone. A note ("Kavgadan uzak duruyor") at most every 20 s. `FWARN.on=0` = run 42 behaviour.
- **Bug found by the test and fixed:** the warning first only ended when the foe's *state* left calm; a foe that noticed Kael while still idle kept the fox pointing. It now also ends on awareness ≥ 0.5.
- **Tests:** new `s-foxscout` **12/12**: calm goblin 20 m away → warn, faces it (error 0 rad), stands still, head dipped, marked, goblin awareness stays 0; back to heel after 2.6 s and no repeat; at 38 m no warning standing, warning when crouched; mark and warning end when the goblin notices Kael; chasing goblin 10 m away → hide within 0.5 s, fox 7.3 m behind Kael on the far side (17.3 m from the goblin); goblin 3 m from the fox → bolts to 6.2 m in 1 s (4.4 m/s); no sniffing during the fight; back 3.0 s after the goblin dies; `FWARN.on=0` → no warning. Regressions: `s-foxtame` 11/11, `s-foxes` 11/11, `s-mech` 47/47, `s-loop` 71/71, `s-ui` 7/7.
- **Checked by eye:** `foxscout-warn` shows the warning note in the HUD with the correct side; the fox itself was behind the camera in that frame, so the pointing pose and the hide run weren't watched.
- **Limits:** the fox can't be hurt and foes ignore it; it doesn't warn about foes in calm states that are already hunting by sound; no fox paw IK on slopes yet.

### Run 42 — 2026-12-02 — fox taming and a fox companion that finds chests (features 4 + 5)
- **Repo review:** clean tree. This run's branch (`-cgrdxm`) was at `main` (PR #3); fast-forwarded it to run 41 (`-kdvdp3`, runs 1–41). Open PRs #4/#5 are still superseded (runs 4 and 7 of the old line, fully contained here); no GitHub issues. `-5lpiu4` (newer armour/helm restart from `main`) left out.
- **Why this:** feature 1 still waits on the user's sign-off; feature 2 has had 40 runs. Next-priority #3 from run 41 was the fox taming loop, which advances features 4 and 5 together and gives the submitted fox GLB a gameplay role.
- **Taming** (`ay-kiliccisi/src/49b-foxes.js`, `FTAME`): with a wild fox within 20 m, crouched and holding raw meat, ETKİLEŞ makes Kael kneel and drop a bait (visible meat chunk; −1 meat). He stays crouched after kneeling (the kneel used to stand him up, which scared the fox at once). Once Kael is ≥ 7 m from the bait, a calm fox within 24 m creeps in at 0.75 m/s (`approach`), stops and watches while he is closer than 7 m (gives up after 40 s), then eats for 3.2 s with its body dipped nose-down and a chewing bob (`eat`, `f.dip`). Each bait = +50 trust; trust shrinks the fox's alert radius (up to −45 %), so a half-tame fox lets Kael closer. Two baits → tamed (+40 XP, counts for the "Yoldaş" quest). Standing/walking too close mid-approach makes it bolt but keeps its trust. Prompts explain each failure (not crouched, no meat, bait already here, 2-fox cap).
- **Hit reaction:** `doHit` now also sweeps wild foxes in the swing arc (`foxSwing`): yelp sfx, `!`, flee at full speed, trust reset. No damage or loot; tamed foxes are never hit.
- **Companion** (`foxPet`): follows in a side slot (110° from Kael's facing, one side per fox), trots up to 2 m/s when > 1.5 m off, runs (Kael's speed + 3 m/s, ≤ 6.9 m/s) when > 5 m off, teleports back if > 70 m (fast travel). Clip playback cap raised 4.5× → 6.5× so the sprinting companion's gallop keeps up. **Chest sniffing:** after Kael stands still 2.5 s, the fox picks the nearest unopened chest within 45 m (each chest once), says "[Tilki] Bir şey kokladı…", runs there, yips every 4 s facing Kael, and returns once the chest is opened or Kael walks off. Saved as `SYS.foxes` (fox ids); on load the foxes rejoin at Kael's side.
- **Tests:** new `s-foxtame` **11/11**: standing ETKİLEŞ drops no bait; crouched drops one (−1 meat, stays crouched); fox won't come while Kael is at the bait; after backing off 9 m it approaches, eats (dip 0.34 rad) and gains 50 trust; standing up mid-approach → flee with trust kept; second bait → tamed in 6.9 s and saved; follow worst gap 3.5 m walking (1.6 m/s), 6.9 m sprinting (6 m/s), 2.9 m after stopping; sniff reaches the chest (1.18 m) and returns when it's opened; a swing makes a wild fox flee with trust 0 and skips the tamed fox; after save + reload the tamed fox is 2.3 m from Kael. Regressions: `s-foxes` 11/11, `s-mech` 47/47, `s-ui` 7/7, `s-perf` runs (forest 1.25 ms, village 1.99 ms draw prep), `s-loop` 71/71 in 2 of 3 runs — the third failed only the Kırık Diş "three attacks seen" check (random attack pick; the same flake logged in run 2), unrelated to foxes.
- **Checked by eye:** `foxtame-sniff` shows the fox waiting beside a chest with Kael nearby; `foxtame-follow` shows it trotting at Kael's side. The eating dip and the follow trot weren't watched in motion.
- **Limits:** the companion doesn't fight, flee from enemies or take damage; no feeding/hunger for tamed foxes; tall grass hides a 0.5 m fox.

### Run 41 — 2026-12-02 — the submitted fox GLB joins the world as wildlife (features 3 + 4)
- **Repo review:** clean tree. This run's branch (`-kdvdp3`) was at `main` (PR #3) again; fast-forwarded it to run 40 (`-2n1qnz`, runs 1–40). Open PRs #4/#5 are still superseded; no GitHub issues. Newer restarts from `main` left out (see the branch note).
- **Why this:** feature 1 still waits on the user's sign-off (and the armour has been redone on ~20 restart branches). Feature 2 has had 40 runs of polish. The submitted `assets/models/fox.glb` was only used by the old game, so it was the cheapest real gain for feature 3, and it gives feature 4 its first non-hostile animal.
- **Importer** `ay-kiliccisi/tools/fox/export.mjs` (Node, no dependencies; parses the GLB itself): 24-bone skin, inverse bind matrices, 1728 vertices, smooth normals rebuilt by welding positions (the file has none), 4 weights per vertex, the embedded 26 KB PNG texture, and the Survey / Walk / Run clips resampled at 30 fps (slerp; int16 quaternions + the one translated bone, the hip). Output `data/fox.js`, 158 KB. Re-run: `node tools/fox/export.mjs`.
- **Game** `ay-kiliccisi/src/49b-foxes.js`: 9 foxes spawn on dry, gentle forest ground 170–650 m from the kingdom. CPU skinning like the dragon, cross-faded clips, body pitched with the slope, 75 m draw distance (shorter on low quality tiers), far foxes animate at 20 Hz.
  - Behaviour: idle (Survey clip: looks around) → wander around its den (Walk) → **flee** (Run) when Kael comes within 11 m walking, 17 m sprinting, 15 m attacking, 4.5 m crouched; turns away from water and the map edge; calms down 34 m away.
  - Clip speed matched to ground speed: each clip's natural stride speed is measured once from the planted paws (`FOXA.nat`: walk 0.79 m/s, run 1.07 m/s at the 0.0068 scale). The submitted run clip is authored slowly, so fleeing plays it at up to 4.5× (≈0.26 s gallop cycle). In the walk clip the front paws stride at ~0.5 m/s and the back paws at ~1.0 m/s, so ~0.18 m of slide per metre is in the asset itself.
  - Hooks: loader texture job, `foxInit` in `boot`, `updateFoxes` in the update loop, `drawFoxes` in the draw list. Credits added in the Ayar tab and `CREDITS.md`.
- **Measured** (`s-foxes`): size 0.51 m tall × 1.01 m long; planted-paw slide per metre at 4.6 m/s **0.046** (0.085 with the clip at its own rate), at 0.45 m/s **0.197** (0.413 unmatched); walking Kael at 8 m → the fox runs and is 19.9 m away 3 s later; crouched Kael at 8 m → it stays calm; uphill pitch −0.26 rad on a 0.26 slope; 0.15 ms per fox per frame for sample + skin on this CPU.
- **Tests:** new `s-foxes` **11/11** (+ look-dev shots `fox-walk`, `fox-side-nograss`, `fox-run-nograss` with the grass hidden, because tall grass covers a 0.5 m fox). Regressions: `s-mech` 47/47, `s-loop` 71/71, `s-ui` 7/7, `s-perf` runs (no change: forest 1.40 ms, village 2.52 ms draw prep per frame).
- **Checked by eye:** the screenshots show a textured, correctly oriented fox in its pose next to Kael. The gait wasn't watched in motion.
- **Limits:** foxes can't be hit, fed or tamed yet; no paw IK or paw locking on slopes (the body only pitches); in tall grass the fox is mostly hidden.

### Run 40 — 2026-12-02 — stopping out of a side-step: fewer closing steps, no slide at the hand-back (feature 2)
- **Repo review:** clean tree. This run's branch (`-2n1qnz`) was at `main` (PR #3) again; fast-forwarded it to run 39 (`-42w0lk`, runs 1–39). No newer branches except `-ohc2of` (left out, see the branch note). Open PRs #4/#5 are still superseded; no GitHub issues.
- **Why this:** feature 1 still waits on the user's sign-off on the look. Run 39 listed "cross-over → stop takes up to 1.8 s of closing steps" as open in feature 2. The cross-over only shows with a partly pushed touch stick, so it is the phone players who see this stop.
- **Before** (measured with the run-39 build, stick at 75 % / 88 % to the right and left, then released):
  - Settling back into the guard took 1.02–1.77 s with 2–4 closing steps.
  - On the hand-back to the guard, one planted foot slid 5–14 cm in a single frame. 12–13 frames moved a planted foot by more than 3 mm.
- **Four causes, four fixes:**
  1. *Feedback loop* (`sdgLearn`, `32f-stepdodge.js`): the step dodge learns the guard's foot spots while Kael stands still. It also learned them while the side-step owned the feet, so the closing steps' own homes drifted under them, and the feet kept re-stepping after drifting homes. It no longer learns while `SST.s` is active.
  2. *Overshoot and gap push* (`32g-sidestep.js`): once the stick is released (`P.sfv < 0.1`), closing steps don't overshoot their home. The "no nearer than 17 cm across the body" rule now measures distance over the ground: out of a cross-over the feet are staggered front and back, and pushing the foot sideways off its home cost a third step. If only one foot can land on its home right now, that foot steps first. `SSTX.stop=0` turns this off.
  3. *Stale plant lock* (`sstHandBack`): the plant lock under the side-step kept its own anchors, up to 17 cm from where the closing steps put the feet, and the fade-out slid the feet towards them. On the hand-back frame each anchor is moved to the heel or toe contact point where the side-step drew it, and the foot keeps its world yaw. For 0.32 s the plant lock does no drift re-step (`e.holdT` in `rigLockOffsets`, `45-rig.js`). Before this, the pose blend dragged such a re-step along the ground. A foot left far from the guard's spot re-steps cleanly after the hold. `SSTX.hand=0` turns this off.
  4. *Sole yaw* (`sstFootYaw`): a planted side-step foot keeps its world yaw from touchdown. Before, it turned about the ankle while the cross-over's hip opening faded, which swept the toe 3–6 mm per frame. A swinging foot eases from its lift-off yaw to the current one. `SSTX.yawPin=0` turns this off.
- **Measured** (`s-crossstep`, 3 stops: right 1.65 m/s, left 1.65 m/s, right 1.94 m/s): settle **1.20 / 1.20 / 1.02–1.28 s** (was 1.48 / 1.77 / 1.02 s), **2 / 2 / 2** closing steps (was 3 / 4 / 2). Largest planted-foot slide in one frame, counted until 0.6 s after the hand-back: **5.3–5.5 mm**, in **1 frame** above 3 mm (was 52–141 mm, 12–13 frames). Ankles stay ≥ 14 cm apart and knees ≥ 18 cm apart during the stop.
- **Tests:** `s-crossstep` **17/17** (2 new checks; the settle check is now ≤ 1.3 s instead of ≤ 2 s; the stop is measured both ways and at 1.94 m/s). Regressions: `s-sidestep` 17/17, `s-strafe` 18/18, `s-stepdodge` 10/10, `s-guardfoot` 12/12, `s-stopstep` 9/9, `s-mech` 47/47, `s-loop` 71/71 when run alone (70/71 with 3 suites in parallel: the known Gölge Adımı dash flake), `s-stance` 11/11, `s-cbt` 17/17, `s-anim` 50/50, `s-footik` 9/9, `s-stride` 9/9, `s-turnlock` 11/11, `s-ui` 7/7, `s-hitreact` 12/12, `s-npclock` 21/21, `s-npcyaw` 18/18, `s-npcstride` 17/17, `s-rigfik` 14/14, `s-assn` 5/5, `s-startwalk` 8/8, `s-undead` 16/16, `s-perf` runs (village draw prep 1.75 ms per frame).
- **Not checked by eye:** no screenshots this run, and the stop wasn't watched in motion.
- **Limits:** in the 1.94 m/s stop, the settle time varied between 1.02 and 1.28 s across runs, depending on the state left by earlier scenarios. A foot that is still turned out from the cross-over when the stick is released, but already on its home, stays turned (up to 22°) until its next step. The one remaining 5 mm frame is the first frame of the fade-out (sole orientation blend).

### Run 39 — 2026-12-02 — lock-on cross-over step for faster side-strafes (feature 2)
- **Repo review:** clean tree. This run's branch (`-42w0lk`) was at `main` (PR #3) again; fast-forwarded it to run 38 (`-urgllw`, runs 1–38). `-ohc2of` (hero foot IK restart from `main`) left out. Open PRs #4/#5 are still superseded; no GitHub issues.
- **Why this:** feature 1 still waits on the user's sign-off on the look. Run 38's next-priority item 3 asked for a cross-over step for side-strafes between the slow shuffle and the full-speed side-run.
- **Before** (measured, `SSTX.on=0`), lock-on with the stick pushed 75 % / 88 % to the side (1.65 / 1.94 m/s): the yawed walk/jog. Thighs and lower body turned 90° away from a chest that faces the foe. Knees 52–54° out from the facing, planted-foot slide 0.014–0.016 m/m, and the knees came within 5.7 cm of each other at 1.94 m/s.
- **New** (`ay-kiliccisi/src/32g-sidestep.js`, `SSTX`, `sstxWant`, `sstX`; the hip opening is in `strafeGait` in `32-anim.js`):
  - The step-close module now covers stick-requested speeds up to 2.0 m/s. Above 1.25 m/s (exit 1.1, hysteresis) it switches to a cross-over. The hips open 0.38 rad (22°) towards the travel side instead of 90°, with the chest still square to the target. Knee poles and soles follow the opened hips, and both knees point a little towards the travel side.
  - Steps strictly alternate after a 35 ms double support (no flight phase). The first step from a standstill or from the shuffle is the foot furthest behind, so out of the guard the trailing foot crosses first while Kael pivots on the lead foot. Each foot lands half its planted sweep past the body centre. The crossing foot lands 14 cm in front and the uncrossing foot 6 cm behind, measured across the travel direction and relative to the planted foot. The swings bulge forward or back by 8 cm, so the legs pass each other instead of through each other.
  - Cadence comes from the speed the stick asks for (0.22–0.36 s per step). A swing whose body-relative distance would be longer than 2.6 m/s × T takes longer (≤ 0.4 s) instead of whipping the leg across (first steps, mode changes). Each swing keeps the mode it started in.
  - Only for mostly sideways travel: 60°–120° from the facing, checked on both the actual and the stick-requested direction (`P.sfa`, new in `moveLock`). Without this, `s-strafe` caught two regressions. A full-stick back-diagonal is slowed into this speed band by `strafeSpd` and became a cross-over, and a side→back stick flip triggered it for a moment mid-turn (14 cm/frame jolt). Both stay the yawed jog now.
  - Fixed on the way: on back-diagonals the strafe code flips into its walking-backwards frame, which would have opened the hips away from the travel.
  - `SSTX.on=0` restores the yawed jog above 1.3 m/s.
- **Measured** (new `ay-kiliccisi/test/s-crossstep.js`, **15/15**; right, left, 1.94 m/s, back-diagonal and two directions on a 0.15–0.35 slope):
  - Hip opening 22° (old 90°). Knees 29–30° from the facing (old 52–54°).
  - The feet are crossed 37–45 % of the time, and when crossed the trailing foot is always in front.
  - Ankles stay ≥ 20 cm apart (≥ 27 cm on flat ground). Knee centres stay ≥ 11 cm apart on flat ground and on the diagonal, but only 9 cm when standing crossed on the side slope.
  - Planted-foot slide 0–0.008 m/m (old 0.014–0.016). Never both feet in the air, leg reach ≤ 0.985, feet never below the ground.
  - Largest per-frame joint jump 7–8 cm (old 8–10). Speed and direction are identical to the old gait.
  - Speeding up from the shuffle and slowing back down: 8–9 cm per-frame jumps, the same as the slow shuffle's own steps.
  - Stopping from 1.65 m/s settles in 1.77 s, including the slow-down.
- **Tests:** new `s-crossstep.js` 15/15. Regressions (final code): `s-sidestep` 17/17, `s-strafe` 18/18, `s-mech` 47/47, `s-loop` 71/71, `s-stance` 11/11, `s-cbt` 17/17, `s-stopstep` 9/9, `s-stepdodge` 10/10, `s-guardfoot` 12/12, `s-anim` 50/50, `s-footik` 9/9, `s-stride` 9/9, `s-turnlock` 11/11, `s-ui` 7/7, `s-hitreact` 12/12, `s-assn` 5/5, `s-startwalk` 8/8, `s-perf` runs (village draw prep 1.72 ms per frame).
- **Checked by eye:** `SHOTS=1` frames from the front three-quarter (`crossstep-new/old-38/46/54`). New: compact crossed stance, knees forward, guard up. Old: one knee kicked out sideways. Not watched in motion.
- **Limits:** travel 43°–60° / 120°–137° from the facing between 1.3 and 2.0 m/s is still the yawed walk/jog. The full-stick side-run (2.2 m/s) is still the yawed jog, so on a keyboard (always full stick) the cross-over shows only with a partial touch-stick push. Stopping from a cross-over takes up to 1.8 s of closing steps. The step timing values are hand-picked, not tuned against reference footage.

### Run 38 — 2026-12-02 — hip weight shift in the slow side-step (feature 2)
- **Repo review:** clean tree. This run's branch (`-urgllw`) was cut from `main` again; fast-forwarded it to run 37 (`-h5pcm3`, runs 1–37). Newer branches left out (see the branch note). Open PRs #4/#5 still superseded; no GitHub issues.
- **Why this:** feature 1 still waits on the user's sign-off; run 37 listed the hip weight shift as the next step for the step-close shuffle.
- **Before:** during the shuffle the pelvis glided at a constant side offset; measured hips-over-support-foot offset while one foot is in the air was −2 / +1 cm (i.e. no weight transfer, sometimes leaning onto the swinging foot).
- **New** (`ay-kiliccisi/src/32g-sidestep.js`, `SST.shift/shMax/shk/lean`):
  - While a foot swings, the pelvis moves sideways towards the planted foot by 30 % of the hip-to-support distance (max 5 cm), with a sin^0.7 envelope over the swing, low-pass filtered (k = 18/s) so chained steps don't pop. Applied before the pelvis-drop reach check, so leg reach is still respected.
  - The spine counter-rolls about the body's forward axis (`SST.lean` 0.6 of the shift angle), so the head travels less than the hips.
  - `SST.shift=0` turns it off.
- **Measured** (`s-sidestep` **17/17**, 2 new checks): hips over the support foot +6 / +3 / +3 cm vs. off (right / left / crawl); head moves less than hips (5 vs 6 cm, 1 vs 3 cm). Slide, foot separation, knees, reach, jolt (8/9 cm, same as before) and settle time (0.92 s) unchanged. Cost 0.025 ms/frame.
- **Tests:** regressions `s-strafe` 18/18, `s-mech` 47/47, `s-loop` 71/71, `s-stance` 11/11, `s-cbt` 17/17, `s-stopstep` 9/9, `s-anim` 50/50, `s-footik` 9/9, `s-ui` 7/7, `s-stepdodge` 10/10 and `s-guardfoot` 12/12 (both missed a cost/jolt threshold when 11 suites ran in parallel; pass when run alone).
- **Not checked by eye** (no screenshot this run). Left/right shift is asymmetric (+6 vs +3 cm) because the guard stance itself is asymmetric.

### Run 37 — 2026-12-02 — slow lock-on side-steps become step-close footwork (feature 2)
- **Repo review:** clean tree. This run's branch (`-h5pcm3`) was still at `main` (PR #3); fast-forwarded it to run 36 (`-wwcpum`, contains runs 1–36). `-inyxx9` (armour restart from `main`) left out. Open PRs #4/#5 are still superseded; no GitHub issues.
- **Why this:** feature 1 still waits on the user's sign-off. Next-priority item 3 listed a better side-step for slow strafing. Measured before changing anything (`s-sidestep`, old = `SST.on=0`), lock-on, stick pushed ~45 % to the side (0.99 m/s):
  - The gait was the forward walk with the lower body yawed 90° towards the travel direction. The knees pointed 42–45° out from the facing (the guard stance itself has 28°), the hips were twisted 38°, and the feet crossed over each other (left ankle up to 54 cm to the *right* of the right ankle across the body).
- **New: `ay-kiliccisi/src/32g-sidestep.js`** (`SST`, `sstWant`, `sideStep`; runs after `stepDodge` in `step()`):
  - Active when locked on, moving mostly sideways (43°–137° from the facing) and the stick asks for less than 1.3 m/s (leaves above 1.55). The decision uses the speed the stick asks for (`P.sfv`, set in `moveLock`), so a full-speed strafe never starts a shuffle while it accelerates. Full-speed strafing (2.2 m/s), forward/back strafing and free movement are unchanged.
  - The clip layer plays the guard stance's legs (Sword_Idle) instead of the walk, and the strafe's lower-body yaw goes to 0 (`gaitUpdate` / `strafeGait` in `32-anim.js`).
  - Each foot has a home spot under the body (the guard stance's foot spots learned by the step dodge, else ±15 cm) and stays pinned in the world while it is within 16 cm of it. The foot furthest behind steps next, the lead foot first; only one foot is in the air at a time. It lands 0.55 × 16 cm past its home on a target that follows the body. The trailing foot closes no nearer than 17 cm across the body to the other foot.
  - Swing 0.26–0.36 s (shorter when faster), lift 7.5 cm. The foot rises before it travels and is set down before it stops. Soles level on the slope, facing the body's heading; knees pointed ahead with a small outward splay; the pelvis drops only as much as the legs need.
  - Start: the feet are taken over where they are drawn, at once (no slide); only the sole and knee blend in. Stop: closing steps until both feet are home, then a short hand-back to the guard. Leaving for anything else fades the IK out (~0.3 s).
  - `SST.on=0` restores the old yawed walk at every speed.
- **Measured** (`ay-kiliccisi/test/s-sidestep.js` **15/15**; right / left at 0.99 m/s, crawl 0.44 m/s, back-diagonal, and two directions on a 0.15–0.35 slope):
  - Knees: 42–45° → **13–14°** from the facing (guard stance 28°). Hips: twist 38° → **13°**, the same as standing in the guard.
  - Feet never cross: the left ankle stays **17–19 cm** left of the right one (old: −34 / −54 cm).
  - Planted-foot slide **0–0.003 m/m** (old 0.010–0.017). Feet don't sink (≥ 0 cm), leg reach ≤ 0.985, never both feet in the air, 6–8 steps per 2.5 s.
  - Largest per-frame joint jump 7–8 cm (old 8 cm). Travel speed and direction are identical. Stopping settles in 0.92 s, deceleration included.
  - Cost ≈ 0.02–0.03 ms per frame while it runs.
- **Tests:** new `s-sidestep.js` 15/15. Regressions: `s-strafe` 18/18 (it caught a first version that shuffled while a full-speed strafe accelerated; fixed with `P.sfv`), `s-mech` 47/47, `s-loop` 71/71, `s-stance` 11/11, `s-cbt` 17/17, `s-stepdodge` 10/10, `s-stopstep` 9/9, `s-guardfoot` 12/12, `s-anim` 50/50, `s-footik` 9/9, `s-stride` 9/9, `s-turnlock` 11/11, `s-assn` 5/5 (one earlier run missed the archer hit-rate band by 1 %; it is random and passed on the rerun), `s-hitreact` 12/12, `s-ui` 7/7, `s-perf` runs.
- **Checked by eye:** `SHOTS=1` frames from the front three-quarter mid-step. New: a wide guard stance with the knees forward. Old: one knee raised out to the side. Not watched in motion.
- **Limits:** above 1.3 m/s the side-strafe is still the yawed walk/jog (a shuffle that fast looks wrong; a cross-over step would be next). Slow diagonal strafes outside 43°–137° still use the yawed walk. The hips have no side-to-side weight shift yet. Swing timing values are hand-picked, not tuned against reference footage.

### Run 36 — 2026-12-02 — side and back dodges become a real leap (feature 2)
- **Repo review:** clean tree. This run's branch (`-wwcpum`) was cut from `main` again; fast-forwarded it to run 35 (`-d9s7g6`, contains runs 1–35). `-mtbceq` (armour restart from `main`) left out. Open issues: only PRs #4 and #5 (old routine branches, already contained here). No GitHub issues.
- **Why this:** feature 1 still waits on the user's sign-off, so the highest open item is feature 2. Its table row listed the side/back dodges as procedural. Measured before changing anything (`s-stepdodge`, old = `SDG.on=0`):
  - Back dodge: one static pose slid 1.9 m over the ground. Both feet skated the whole way: 0.88–0.95 m of planted-foot slide per metre travelled.
  - Side dodges: a full 360° barrel roll about a point 42 cm up. The head went down to 0.26–0.40 m, the armour went upside down, and the feet slid 0.93–1.16 m per metre.
- **New: `ay-kiliccisi/src/32f-stepdodge.js`** (`SDG`, `sdgStart`, `sdgFoot`, `sdgPose`, `stepDodge`). It runs after `footIK` in `step()`. Timing, speed curve, distance, i-frames and dodge direction rules are unchanged, so gameplay is the same.
  - **Plan (at the press):** each foot starts where it is drawn. Its end spot is the predicted end of the dodge (the same speed curve as the `dodge` state) plus a stance offset. The offset is the combat stance's own foot spots, learned while Kael stands in the guard (`sdgLearn`). Before that it is the start spots, squared up.
  - **Contacts:** a foot stays pinned in the world while the hip can still reach it (`SDG.R` 0.5 m), then swings and lands on its end spot as soon as the hip can reach that. The foot that leaves last is the push-off foot. It rolls up onto its toes first: the ankle pivots about the toe joint, so the toe stays put.
  - **Flight:** between the last lift-off and the first touchdown both feet are off the ground. The body follows a ballistic hop with g = 9.8 (side ≈ 7–10 cm over 0.25–0.3 s, back ≈ 1–4 cm). While feet are planted, the pelvis drops at once just enough for the legs to reach, then rises smoothly.
  - **Swing:** the foot's horizontal progress follows the body's progress (the body is fastest right after the push-off) and is eased at both ends. It rises quickly so it doesn't skim the ground. A swinging foot the hip has outrun folds up behind instead of being dragged. A foot that was mid-stride when the dodge started (from a jog) carries on in the old direction for a moment through a Bézier control point, instead of reversing on the spot.
  - **Soles:** level on the ground under them, tilted with the slope. In the swing the toes point a little. The sole orientation and the knee pole ease in over the first 0.1 s, because the stride's foot pitch and the pose's knee snapped otherwise. The knee pole is straight ahead with a small outward splay.
  - **Pose:** the combat guard (`CBT_GUARD`, two-handed, point forward) stays up through the leap. Side dodges lean into the leap with the eyes kept on the foe; the back dodge leans forward against it. The barrel roll (`P.roll`) is off.
  - **End:** standing, each foot re-steps onto the stance's own spot (lift, cross, set down; the farther foot first; 0.3 s) instead of sliding there. Walking or attacking straight out of the dodge uses a quick 0.12 s blend instead.
  - **Edge cases:** an end spot the body never reaches (a wall stops the dodge) is re-planned from where the body really is. The forward dodge keeps its Roll clip. `SDG.on=0` restores the old slide and barrel roll.
- **Measured** (18 cases: back/left/right × flat, facing uphill on a 0.27 slope, across that slope × from standing in guard and from a jog):
  - Planted-foot slide: at most 1.16 → **0.011 m per metre**.
  - Head height during side dodges: 0.26 m → **≥ 1.50 m** (upright).
  - Both feet are in the air for 6–15 frames in every case.
  - Lowest foot: −0.9 cm (no sinking). Leg reach ≤ 0.985. No NaN.
  - Per-frame joint jolt (change of world velocity per frame): at most 69.9 → **19.8 cm**, and at most 60 % of the old value in every case.
  - The 25 frames after the dodge: 38 → 15 cm.
  - Frames, distance (1.98 / 2.73 m) and i-frames are identical. The forward dodge is unchanged.
  - Cost: whole game step during a dodge 0.091 → 0.119 ms on this CPU.
- **Tests:** new `s-stepdodge.js` 10/10. Regressions: `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-stance` 11/11, `s-assn` 5/5, `s-cbt` 17/17, `s-cape` 11/11, `s-hitreact` 12/12, `s-footik` 9/9, `s-stride` 9/9, `s-stopstep` 9/9, `s-turnlock` 11/11, `s-strafe` 18/18. `s-perf` runs (village draw prep 1.52 ms per frame).
- **Checked by eye:** front three-quarter shots mid-leap (`SHOTS=1`): upright, guard up, legs apart in the air. Tall grass hides the feet in the shots, so ground contact is checked by the numbers only. Not watched in motion.
- **Limits:** the end stance is learned only once Kael has stood still in the guard. Before that, the dodge ends in a squared-up version of the start stance. The forward roll still slides a little (that is the Roll clip's own motion). Pose values are hand-picked, not tuned against reference footage.

### Run 35 — 2026-12-02 — NPC planted feet keep their world yaw (feature 2)
- **Repo review:** clean tree. This run's branch (`-d9s7g6`) was cut from `main` again (PR #3 only); fast-forwarded it to run 34 (`-epltpw`, contains runs 1–34). `-u5ifdn` left out (duplicate, see the branch note). Open PRs #4/#5 are still superseded; no open issues.
- **Why this:** feature 1 still waits on the user's sign-off. Feature 2's open list had "NPC pinned feet don't keep world yaw". The "directional hit reaction for villagers/guards" item was checked and dropped for now: villagers and guards can't be hit (no NPC damage code in `47-npcs.js`).
- **Before:** the world-space foot lock (RLOCK) pinned each planted ankle's *position*, but the foot's rotation was still taken from the hips. When a villager, guard, goblin, skeleton or Veyra turned on the spot or walked a curve, each planted foot swivelled on the ground with the body — exactly 1 rad of foot spin per radian the body turned.
- **Now** (`ay-kiliccisi/src/45-rig.js`, `RLOCK.yaw` / `RLOCK.maxYawFoot`):
  - `rigLockOffsets` returns, per foot, the twist between the heading the foot touched down with and the body's current heading (`out.fy`, clamped to 0.7 rad). During a re-step the twist eases out with the same smoothstep as the position offset, so the foot turns back to the body's heading while it is in the air.
  - `rigFootIK` turns the foot about the **world vertical** through the ankle (`Ws^T · rY(fy) · Ws · foot`, with Ws the shin's world rotation after the leg solve), so the sole stays level and the knee direction is unchanged.
  - The hero's plant lock already did this its own way (PLANT.yaw) and is unaffected (it ignores `out.fy`).
  - `RLOCK.yaw=0` restores the old foot that follows the hips.
- **Measured** (`ay-kiliccisi/test/s-npcyaw.js`, **18/18**), planted-foot heading change per radian the body turned, old → new:
  - Turning on the spot (1.6 rad/s): villager, guard, goblin, big goblin, skeleton, Veyra all 1.0 → 0.0033. The remainder is the 0.7 rad clamp being reached just before a re-step.
  - Walking a curve (0.9 rad/s): villager 1.05 → 0, skeleton 1.04 → 0.
  - Sole levelness (world-up of the foot) unchanged (0.996–0.997), no added slide, leg reach ≤ 0.999, re-steps still happen, no NaN. Straight walking is bit-for-bit the same (twist 0).
  - Cost: none measurable (village draw prep 1.72 ms with it, 1.75 ms without, same machine, run alone).
- **Regressions:** `s-npclock` 21/21, `s-npcstride` 17/17, `s-rigfik` 14/14, `s-turnlock` 11/11, `s-stopstep` 9/9, `s-footik` 9/9, `s-mech` 47/47, `s-loop` 71/71, `s-veyrareact` 10/10, `s-undead` 16/16, `s-ui` 7/7, `s-perf` OK.
- **Not checked by eye:** no screenshot was taken; the result is measured only. The 0.7 rad clamp means a foot can toe out by up to ~40° relative to the leg just before it re-steps.

### Run 34 — 2026-12-02 — the Moon stance's spinning heavy becomes a real spin slash (feature 2)
- **Repo review:** clean tree. This run's branch (`-epltpw`) was still at `main` (PR #3); fast-forwarded it to run 33 (`-v894vn`, contains runs 1–33). Newer branches were left out (see the branch note at the top). Open PRs #4/#5 are still superseded; no open issues.
- **Why this:** feature 1 still waits on the user's sign-off. Next-priority item 3 listed "the Ay stance's spinning heavy has no test". A probe showed it was the overhead slam with the whole body yawed through 360° on top.
- **Before (measured on flat ground, `MSPIN.on=0`):**
  - The blade tip stood 2.7 m up through the whole wind-up.
  - During the spin the tip came down in front of the feet: 0.02–1.8 m above the ground and only 0.75 m from the root, so the blade scraped the ground while the body turned.
  - The pivot foot slid 0.78 m and the outside foot 4.5 m over the ground during the turn.
  - All foes within 3.2 m were hit on the same frame (u = .5), including the ones behind Kael that the blade hadn't reached yet.
- **Now** (`ay-kiliccisi/src/32e-moonspin.js`, `MSPIN` / `moonSpinPose` / `moonSpinStep`; hooks in `55-player.js`):
  - **Wind-up:** Kael coils against the turn. Chest and spine twist back, and the greatsword is drawn back two-handed at hip height on the trailing side (tip 1.0 m up, behind). Knees bend.
  - **Spin** (same 2π yaw and timing as before): the torso unwinds ahead of the hips and the arms extend. The blade sweeps out to the side at waist height (tip 0.6–1.25 m up, at least 1.41 m from the root). The swinging leg lifts and is carried round.
  - **Pivot:** Kael turns on the left foot. Each frame the root is moved so that this foot stays where it was planted, using its body-frame offset from the last drawn frame. The slam's forward lunge is off.
  - **Follow-through:** the blade carries on across the front, then the pose filter hands over to the guard.
  - **Hits follow the blade:** each frame the drawn tip's azimuth is unwrapped, and a foe within reach is hit on the frame the sweep passes its bearing (once per spin). A foe the blade never reached by u = .88 (e.g. after a hit-stop) is hit then. `doHit(kind, {only, spin})` restricts a hit to the listed foes and skips the front-only arc test. Spin hits use the horizontal arc effect and don't throw ground sparks at the tip.
  - The ground-impact pass (BIMP) is skipped for the spin, since the blade never comes down to the ground.
  - Small fix: `startHeavy` stored the spin start yaw *before* aim assist turned Kael to the target. The first spin frame snapped back to the old facing. It is now stored after.
  - `MSPIN.on=0` restores the old behaviour.
- **Measured** (`ay-kiliccisi/test/s-moonspin.js`, **8/8**, old → new):
  - Wind-up tip height: 2.71 → 1.04 m.
  - Spin tip height: 0.02–1.82 → 0.62–1.25 m. Minimum tip distance from the root: 0.75 → 1.41 m.
  - Pivot foot slide during the turn: 0.78 → 0.009 m. Outside foot travel: 4.51 → 2.64 m (it now swings through the air).
  - Four goblins at 2 m (front/right/back/left): before, all four were hit at t = 0.433 s. Now each is hit on its own frame in sweep order (left 0.317, front 0.35, right 0.367, back 0.417 s). A goblin at 5 m is not hit.
  - The Stone stance heavy is unchanged: only the front goblin is hit, and the blade still bites the ground.
- **Regressions:** `s-mech` 47/47, `s-loop` 71/71, `s-stance` 11/11, `s-cbt` 17/17, `s-bladeimp` 19/19, `s-bladeclr` 44/44, `s-airstrike` 36/36, `s-anim` 50/50, `s-footik` 9/9, `s-ui` 7/7, `s-assn` 5/5, `s-cape` 11/11, `s-perf` OK (village draw prep 1.72 ms per frame).
- **Checked by eye:** `test/out/moonspin-{off,on}-{14,22,28,42}.jpg` (`s-moonshots.js`, fixed world camera). On: blade level at waist height, out to the side mid-spin, held across the front in the follow-through. Off: the blade points down at the ground mid-spin. Not watched in motion.
- **Known limits / gameplay:**
  - The wrist channels (RwY/RwZ) had no visible effect on the two-handed blade, so the blade isn't fully radial: it points about 65° off the facing, and the tip circle is ~1.45 m, not the 3.2 m hit reach.
  - The first spin hit can now land earlier than before (0.32 s vs 0.43 s), and each extra foe adds its own hit-stop (up to 0.12 s each), so a spin through a crowd lasts a little longer.
  - Pose values are untuned guesses from a parameter sweep.

### Run 33 — 2026-12-01 — boss and super-armour hit reactions (feature 2)
- **Repo review:** clean tree. This run's branch (`-v894vn`) was cut from `main` again (PR #3 only); fast-forwarded it to run 32 (`-mz9k9q`, the newest consolidated line, contains runs 1–32). `-n4lvvt` left out as in run 32. Open PRs #4/#5 are still superseded; no issues.
- **Why this:** feature 1 still waits on the user's sign-off. Next-priority item 3 listed "hit-reaction tests for the bosses (Kül Yele, Kırık Diş)". Writing that test showed two real gaps.
- **Gap 1 — no reaction at all:** big goblins and the boss Kırık Diş have super armour: light hits never put them into `hurt`, so a light hit only flashed them. The body didn't move (measured head displacement 0 m).
  - **Fix** (`ay-kiliccisi/src/46-goblins.js`, `GFLINCH` / `gobFlinch` / `gobFlinchAdd`): an additive flinch layer. The same directional curve as `gobHurtPose`, run over 0.32 s, scaled ×0.45 (×0.7 more mid-attack), and added on the torso/head channels only (spine pitch/roll/yaw, head, hip). Arms and legs keep the action, so the chase, the windup/strike and the horn call go on.
  - Bleed and fire ticks (no direction) don't flinch. `GFLINCH.on=0` restores the old behaviour.
- **Gap 2 — the boss howl could be cancelled:** a hit during Kül Yele's phase-2 howl put it into `hurt`, so the howl never finished and the pack was never called (the next howl came 18 s later). Now the howl is treated like a committed attack: knockback ×0.2, reaction ×0.35, and the howl continues (`ay-kiliccisi/src/40-wolves.js`).
- **Measured** (`ay-kiliccisi/test/s-bossreact.js`, **21/21**), head displacement along the push, front/back/left/right:
  - Kırık Diş while chasing: 0 → 11.7 / 12.1 / 8.7 / 8.7 cm. In windup: 8.2 / 8.6 / 6.0 / 6.0 cm. While blowing the horn: 11.4 / 12.8 / 6.6 / 6.6 cm.
  - Big goblin: 13.5 / 13.8 / 9.9 / 9.9 cm.
  - The state never changes to `hurt`, and the pose returns exactly to the unhit pose after 0.5 s. No NaN.
  - Kül Yele: nose moves 26.5 / 15.1 / 34.2 cm (front/back/left). Hit mid-howl: the howl continues with a 12.1 cm flinch, then it finishes and calls 3 wolves.
- **Regressions:** `s-hitreact` 12/12, `s-wolfreact` 11/11, `s-mech` 47/47, `s-loop` 71/71, `s-stance` 11/11, `s-ui` 7/7, `s-cbt` 17/17, `s-perf` OK (goblin camp draw prep 1.0 ms per frame).
- **Not checked by eye:** no screenshot was taken; the flinch amount (×0.45) is an untuned guess. Gameplay balance: hitting the howl no longer stops the pack call, which makes phase 2 slightly harder.

### Run 32 — 2026-12-01 — the jump attack and the Yer Yaran slam land with the blade (feature 2)
- **Repo review:** clean tree. This run's branch (`-mz9k9q`) was cut from `main` again and was fast-forwarded to run 31 (`-09soxg`, which contains runs 1–31). Only newer branch: `-n4lvvt` (21:28), a crouch-walk IK restart from `main`, left out (work already here). No open issues. PRs #4/#5 are still open and superseded.
- **Why this:** feature 1 still waits on the user's sign-off. Next-priority item 3 named extending the blade impact to the jump attack and the slam skill.
- **Before (probe, flat ground):**
  - Jump attack: the downswing ran on a fixed 0.25 s clock, so it finished half a metre up in the air. On touchdown the pose switched to the plain landing crouch, and the blade tip snapped **0.66 m and then 1.23 m** in two frames. It never touched the ground it was meant to strike.
  - Yer Yaran (slam skill): the sword stayed overhead for the whole jump and switched to the struck pose on the landing frame, so the tip jumped **2.57 m and then 1.68 m**. It snapped again (0.6 m) into the walk 0.13 s later.
- **Now** (`ay-kiliccisi/src/32d-airstrike.js`, `ASTR` / `airStrike` / `airStrikePose` / `airImpact` / `landIn`):
  - Both moves share a swing phase `P.asw` (0 = raised overhead, 1 = struck), driven by the predicted time to touchdown (`landIn`, a ballistic solve that includes the jump attack's extra pull).
  - The downswing starts 0.2 s before touchdown, aimed 0.05 s early to cover the pose filter's lag. The air part covers 85 % of the arc, and the rest runs on the ground. If the blade reaches the ground first, the swing stops there and holds the drawn (filtered) arm pose, so the blade doesn't sink in.
  - The whole arc never runs faster than 0.12 s.
  - On touchdown: a short rebound and dust at the contact point. Over the rest of the landing the arm rises into a raised guard instead of snapping. The slam's ground phase is now 0.42 s after impact (it was ~0.13 s), so it is 20 frames longer in total. The jump attack's length is unchanged.
  - The clearance pass uses the 3 cm "strike" floor for both moves.
  - The hits are unchanged: the jump attack still hits on the landing frame, and the slam on its first ground frame. `ASTR.on=0` restores the old poses.
  - The struck pose was found by a sweep (RaX/RwX/chX on the landing crouch). The heavy's end pose put the tip *behind* Kael in the crouch. The chosen pose (RaX .4, RwX −.4, chX .3) plants the tip 1.1–1.3 m in front.
  - Name clash found while debugging (all pose values went NaN): `lerpPose` already exists in `45-rig.js`. The new helper is `astrLerp`.
- **Measured** (`ay-kiliccisi/test/s-airstrike.js`, **36/36**, old → new):
  - Largest per-frame tip step: jump attack 1.23 → 0.43 m (flat), 1.61 → 0.43 m (0.42 slope). Slam 2.56 → 0.67 m, 2.63 → 0.68 m.
  - Blade height at touchdown (or the next frame): 2–3 cm on every case. On flat ground the slam's deep crouch starts the frame after touchdown, so the blade meets the ground 16 ms after the feet. The test allows that one frame.
  - Drawn blade never below 1.9 cm. Hit lands, move ends. Step out of the move into walking: jump 0.28 → 0.49 m, slam 0.63 → 0.44–0.47 m.
  - Late jump attack (pressed just before touchdown): finishes on the ground, largest step 0.88 m (the heavy's own swing peaks at ~1 m). A plain jump never enters the air-strike state. No NaN, including dt = 0.
- **Regressions:** `s-bladeimp` 19/19, `s-bladeclr` 44/44, `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-stance` 11/11, `s-cbt` 17/17, `s-ui` 7/7, `s-cape` 11/11, `s-assn` 5/5.
- **Checked by eye:** `test/out/airstrike-{jump,slam}-{off,on}.jpg` (`s-airstrikeshots.js`, side view 3 frames after touchdown). On: the slam plants the blade diagonally into the ground in front of a low lunge, with dust. The jump attack lands crouched with the tip on the ground. Not watched in motion. Rebound size and timing are untuned guesses.
- **Known limits:** the step from the jump attack's landing into walking went up (0.28 → 0.49 m), because the guard pose and the walk clip's arms differ. In the late case the blade usually touches only at the very end of the arc, so the stop-on-contact rarely triggers there.

### Run 31 — 2026-12-01 — the heavy slam bites into the ground and stops (feature 2)
- **Repo review:** clean tree. This run's branch (`-09soxg`) was cut from `main` again; fast-forwarded it to run 30 (`-wra1pi`, the newest of ~190 branches, which contains runs 1–30). No open issues. PRs #4/#5 are still open and superseded.
- **Why this:** feature 1 still waits on the user's sign-off. Next-priority item 3 led with "blade impact for the heavy slam", the known limit left by run 30.
- **Before:** the heavy attack is a procedural overhead slam that always swung its full arc. On flat ground the raw blade went 7–8 cm into the ground. Facing up a 0.4 slope it went 56 cm in, and the clearance pass had to pull it out with the wrist (0.75 rad) and chest. That left one impact frame where the tip jumped 1.7–2.0 m.
- **Now** (`ay-kiliccisi/src/32c-bladeimp.js`, `BIMP` / `bladeImpact` / `heavyImpactPose`):
  - Runs after the foot IK and before the clearance pass, so it measures the blade as drawn. (Measured first before the foot IK: on the hill the IK lowers the pelvis ~25 cm, so impacts were detected a frame late.)
  - The first downswing frame (u .36–.9) where the blade is within 3 cm of the ground is the impact. The pose is held at the crossing point, interpolated between the last two frames' pose parameters: arm, wrist, chest, spine, pelvis, hip drop and the lunging front leg. The pose filter is seeded with it, so the blade doesn't drift past.
  - Rebound: the arm kicks up 0.22 rad over 0.24 s, then settles back onto the ground. The forward lunge stops at impact.
  - Sparks + dust at the contact point, a small camera shake (0.3) and a thud.
  - The hit (`doHit` at u = .5), its damage and the attack length are unchanged. `BIMP.on=0` restores the full swing.
  - The impact frame itself is still drawn as swung (the clearance pass lifts it out); the hold starts on the next frame.
- **Measured** (`ay-kiliccisi/test/s-bladeimp.js`, **19/19**):
  - Flat: impact at u = .48. Lowest raw blade point after impact −0.075 → +0.016 m. Drawn ≥ 0.9 cm. Tip rebounds 0.25 m.
  - 0.4 uphill: impact at u = .45. Raw after impact −0.325 → −0.019 m. Drawn ≥ 1.8 cm. Tip rebounds 0.38 m.
  - Largest per-frame tip step: flat 0.99 → 0.86 m, **uphill 1.77 → 0.74 m** (the run-30 "2 m jump" is gone).
  - The hit still lands and the attack ends on the same frame (41 frames). Light attacks never set the impact state. A new heavy resets it. No NaN.
- **Regressions:** `s-bladeclr` 44/44, `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-stance` 11/11, `s-cape` 11/11, `s-cbt` 17/17, `s-ui` 7/7. `s-perf` ran OK, but in parallel with 3 other suites, so its ms numbers (village draw prep 7 ms) are not comparable to earlier runs.
- **Checked by eye:** `test/out/bladeimp-off.jpg` vs `bladeimp-on.jpg` (`s-bladeimpshots.js`, the frame where the old swing was deepest in the hill). Tall grass hides most of the blade, so the shots don't show much. Not watched in motion. Rebound size and timing are untuned guesses.
- **Not covered:** the Ay stance's spinning heavy (`hvArc`) uses the same pose, so it also stops on impact, but no test checks it. Jump attack and the slam skill don't use this yet.

### Run 30 — 2026-12-01 — the greatsword stops cutting into the ground (feature 2)
- **Repo review:** clean tree. This run's branch (`-wra1pi`) was cut from `main` again (it held only PR #3). Checked all 187 branches by commit date: the newest consolidated line was run 29 (`-c9n4f6`, which contains runs 1–29), so this branch was reset to it. The only newer branch, `-1y2vcf` (18:32), restarted NPC stride work from run 7's old line and was left out. No open issues. PRs #4/#5 are still open and superseded.
- **Why feature 2:** feature 1 still waits on the user's sign-off. The open animation list named "Sword tip can graze the ground in clip B/C/sprint attack", a visible flaw on every slope.
- **Diagnosis** (probe of blade tip and 3/4 point vs the terrain under each, every frame):
  - Flat ground: the sprint-attack tip came down to 6–7 cm, and the heavy slam sank **7–8 cm into the ground**. Light combo A/B/C stayed ≥ 20 cm.
  - Facing **up** a 0.4 slope (the earlier note guessed downhill, but downhill gives *more* room): combo A −1 cm, combo B **−57 cm**, combo C **−43 cm**, heavy slam **−55 cm**. The blade disappeared into the hillside.
- **Fix** (`ay-kiliccisi/src/32b-bladeclr.js`, `BCLR` / `bladeClear`, called right after the foot IK and before the cape sim, so the cape still collides with the final blade):
  - Measures the tip and the 3/4 point against `hAt` under each. If either is under 10 cm (3 cm for heavy/jump attacks, which are meant to strike the ground), a Newton solve turns the **wrist** about the horizontal axis across the blade (≤ 0.75 rad).
  - The wrist is the pivot, so the hand path, the cut and its hit frame are unchanged (measured hand drift 0 m). Only if the wrist limit isn't enough (steep hills) does the **chest** lean back (≤ 0.45 rad) for the rest.
  - The left hand re-grips the turned hilt for two-handed moves. No smoothing: the corrected tip is the clip's tip path clamped to the clearance, which stays continuous. (An ease-out first held the blade up while the heavy slam rebounded and caused a 2 m tip jump. A lag let fast cuts sink in.)
  - Off when dead/down/taken down/in deep water. `BCLR.on=0` restores the old behaviour.
  - Name clash found by the first test: `bladePts` already existed in `33-cape.js`; the new helpers are `bladeSeg`/`bladeGap`.
- **Measured** (`ay-kiliccisi/test/s-bladeclr.js`, **44/44**; lowest blade point before → after):
  - Flat: sprint attack 0.059 → 0.099 m; heavy −0.081 → 0.026 m.
  - 0.40 uphill: combo A −0.008 → 0.10; combo B −0.566 → 0.098 (wrist 0.51 rad); combo C −0.425 → 0.099 (wrist 0.38 rad); heavy −0.554 → 0.019 (wrist 0.75 + chest 0.23).
  - Moves that never came close (flat combo A/B/C, uphill sprint attack) are untouched (0 rad). Walking and idle: 0 rad. No NaN, including dt = 0.
  - Largest per-frame tip step equals the uncorrected one in every case except two: uphill combo B (1.65 → 1.73 m) and the uphill heavy slam.
- **Known limit:** a heavy slam into a steep hill (0.4 uphill) still has one impact frame where the tip moves ~2.0 m instead of ~1.0 m: the raw blade is 56 cm inside the hill on that frame. Leaning the chest first didn't help (tried, 1.9 m). The real fix is to stop the swing on impact (blade bounce).
- **Test fix:** `s-ui` failed "ZIPLA" (6/7) on the untouched run-29 build as well. The touch checks run in real time for ~8 s at the spawn, and a wolf from the nearby pack pinned Kael (`P.st='down'`, `pinBy` = wolf) before the jump check. The touch section now starts at the village spot (6, 60) that the other suites use: 7/7 twice.
- **Regressions:** `s-anim` 50/50, `s-mech` 47/47, `s-loop` 71/71, `s-cape` 11/11, `s-capewind` 16/16, `s-cbt` 17/17, `s-use` 25/25, `s-stance` 11/11, `s-assn` 5/5, `s-footik` 9/9, `s-stride` 9/9, `s-ui` 7/7, `s-perf` OK (logic 0.14–0.29 ms/frame, village draw prep 1.78 ms).
- **Checked by eye:** `test/out/bladeclr-off.jpg` vs `bladeclr-on.jpg` (`s-bladeshots.js`, combo B at its deepest frame facing up the slope). Off: the blade is gone inside the hillside. On: it lies along the slope surface. Tall grass hides most of Kael. Not watched in motion.

### Run 29 — 2026-12-01 — Veyra's hair, skirt and tail move with her body and the wind (feature 2)
- **Repo review:** clean tree. This run's branch (`-c9n4f6`) was cut from `main` again. Merged run 28 (`-97xgs5`, the newest of 184 branches, which already contains `main` and runs 1–28) into it; the tree is identical to `-97xgs5` plus this run. No open issues; PRs #4/#5 are still open and superseded.
- **Why feature 2:** feature 1 waits on the user's sign-off. The game has no fresh motion clips to import (both clip GLBs are fully used), and villagers/the queen can't be hit, so the open "hit reactions" item has nothing to react to. Next-priority item 4 named wind for Veyra's hair/skirt.
- **Before:** Veyra's secondary bones (hair, hair2, skirtF, skirtB, tail) followed fixed sine waves plus a speed term. Hair didn't react to stopping, turning or wind. The front skirt flap used `-(LhX+RhX)·0.4`, which pushed it *backwards* into a raised thigh (measured: flap tip 17 cm inside the thigh with the knee up).
- **Now** (`ay-kiliccisi/src/57b-veyracloth.js`, `VCLOTH` / `vCloth`): each bone is a damped pendulum in pitch and roll (ω² = s·g/L).
  - Driven by body acceleration measured from her position, including the centripetal part in turns.
  - Air = `windAt` (the same wind as the grass and Kael's cape) minus her velocity. Drag pushes the tip downstream.
  - Targets are in world space, so hair keeps hanging when she bows (the local angle stops at the neck limit).
  - hair2 springs toward the hair's current angle, so the tip whips and lags.
  - Skirt collision is analytic in the hips frame (`flapLim`): the front flap tip stays ≥ 6.5 cm in front of both thighs (after foot IK), the back flap the same distance behind.
  - It steps on **simulation time** (`VCLOTH.acc`, summed by `updateVeyra`). `GT.time` runs in real time through pause, hit-stop and slow motion; driving the cloth with it made a paused Veyra's hair swing as if she had stopped dead. Found while taking the screenshots.
  - `VCLOTH.on=0` restores the old sine motion.
- **Measured** (`ay-kiliccisi/test/s-veyracloth.js`, **17/17**):
  - Rest: matches the rest angles.
  - Running 7 m/s: hair +0.61 rad, hair tip 0.15 → 0.57 m behind the head, back flap +0.30.
  - Sudden stop: hair swings forward to the neck limit and is back within ±0.03 in 2.5 s. hair2 lags behind the hair.
  - Turning at 2 rad/s: hair rolls ∓0.55 outward, tail −0.41.
  - Cross wind 6 m/s while standing: hair roll +0.54. Head wind: hair +0.59.
  - Knee up: flap tip −0.167 m (inside the thigh) → +0.065 m (in front). Walking: never closer than 6.5 cm.
  - Bowing: hair drops ≥ 0.4 m.
  - dt=0 frames and pause (real time running, sim time stopped) keep the pose. A 300 m teleport moves the hair < 0.02 rad. No NaN.
  - Cost ≈ 0.01 ms per frame.
- **Regressions:** `s-veyrareact` 10/10, `s-rigfik` 14/14, `s-mech` 47/47, `s-perf` OK. `s-loop` was 70/71 with 4 suites in parallel (the known Kırık Diş timing flake), then 71/71 run alone.
- **Checked by eye:** `test/out/vcloth-run.jpg` vs `vcloth-run-old.jpg` (hair streams back), `vcloth-knee.jpg` vs `-old` (flap now lies over the thigh; before, the thigh came through it), `vcloth-stop.jpg`, `vcloth-wind.jpg`. Not watched in motion.
- **Caveat:** while running, the front flap is pushed well forward by the stepping thigh and reads a bit boxy, because the flap is one rigid bone. The flap has no side-to-side split per leg.

### Run 28 — 2026-12-01 — graphics settings for phones + flaky touch/save tests fixed (feature 7)
- **Repo review:** clean tree. This run's branch (`-97xgs5`) was cut from `main` again; merged run 27 (`-f83c74`) into it. Newer armour restarts `-tiwlcj` / `-l3wd62` were left out (see the branch warning). PRs #4/#5 are still open and superseded. No open issues.
- **Why feature 7:** feature 1 waits on the user's sign-off. Feature 2 has had 27 runs of polish, and the next items there need new clips. Next-priority item 3 (`s-ui` failing) was the first concrete bug. The `-fxpjiv` quality-preset branch only touches the old game (`yaban.html`), so it can't be merged for Ay Kılıççısı.
- **`s-ui` flakiness: two test-harness bugs, not game bugs.** The test failed about 1 run in 5, with a different symptom each time.
  - *Charge test:* the test held the attack button for 2.5 s, but the game fires a full charge on its own after 1.3 s of game time. When frames were fast, the hero was already in `heavy` while the button was still held. The test now releases as soon as `charge` is seen.
  - *Save test:* after a reload the intro screen came back and the gold was 0. Cause: Chromium sometimes resets `window.name` on reload (a browsing-context group swap). The harness's "clear storage only on the first load" guard then wiped the save. `harness.js` now also keeps a tab-scoped `sessionStorage` marker.
  - The game's own save is fine: `pagehide` saved correctly on 8 of 8 back-to-back reloads.
  - After the fix: `s-ui` 7/7 on 10 of 10 runs (it was 4/7–7/7).
  - The "hero ends up `down`" failure from run 27 didn't reproduce in 15 runs.
- **Graphics settings, Ayar tab** (`src/50-system.js`, `src/60-game.js`):
  - **Grafik kalitesi** cycles through Otomatik → Yüksek → Orta → Düşük → Çok düşük. Otomatik keeps the frame-time watchdog, and its label shows the tier it picked. The fixed tiers pin `QUAL.QL`, which sets render resolution, grass density, draw distance and the hero LOD from tier 2; the watchdog leaves a pinned tier alone. `QUAL.set(ql)` replaces the inline step-down code.
  - **Pil tasarrufu (30 FPS sınırı):** rAF ticks that arrive less than 31 ms after the last drawn frame are skipped (works on 60/90/120 Hz screens). With the cap on, the watchdog threshold is raised to 45 ms, so capped frames aren't mistaken for a slow device.
  - **FPS göster:** small readout under the radar: `NN FPS · tier · 30`.
  - All three are saved in `SYS` (`gfx`, `fps30`, `showFps`) and applied at boot.
- **New test `ay-kiliccisi/test/s-gfx.js`: 8/8.** Covers the default, the buttons, the tier cycle, resolution 412 → 330 px at Çok düşük (DPR 1), a pinned tier holding through slow frames, the cap, the FPS readout, and a reload restoring the settings (Düşük → tier 2 right at boot).
  - Caveat: SwiftShader only reaches ~11 FPS, so the 30 FPS cap was never actually hit in the test (0 skipped ticks). Only the logic and the readout were checked. Check on a real phone.
- **Regressions:** `s-ui` 7/7, `s-save` 1/1, `s-mech` 47/47, `s-loop` 71/71, `s-herolod` 11/11, `s-perf` OK (village draw prep 2.7 ms per frame).
- **Checked by eye:** settings screen and FPS readout (`test/out/gfx-settings.jpg`, `gfx-fps.jpg`), portrait.

### Run 27 — 2026-12-01 — the cape in the wind, and the greatsword no longer cuts through it (feature 2)
- **Repo review:** clean tree. This run's branch (`-f83c74`) was cut from `main` again; fast-forwarded it to run 26 (`-fgej3u`, the newest branch on the main line). One newer branch, `-lb5ex4` (10:30), restarted from `main` and redid the armour pass. It was left out. PRs #4/#5 are still open and superseded; no open issues.
- **Next-priority item 3 (look at the block pose by eye): done, no change needed.** New look-dev scenario `ay-kiliccisi/test/s-blockshots.js` (side + 3/4, GSNAP on/off). With the snap on, Kael braces with bent knees and both feet on the ground; with it off, the back foot floats. The 9 cm hip drop reads as a braced block.
- **Why this:** item 4 lists "cape vs. greatsword collision and wind". The other item-4 entries need new clips (the two submitted clip packs have no unused clips left; I listed both GLBs) or are only test coverage. Feature 1 still waits on the user's sign-off.
- **Diagnosis** (probe over every move: idle, guard, block, light combo, heavy, sprint attack, jump attack, dodge, 4 skills): only light combo swing B brings the blade to the cape. Its wind-up sweeps the blade behind the back at the cape's right edge (blade 12–29 cm right of the centre line). The blade cut through the cloth in 2 frames per swing (5 frames at three facings). Every other move keeps the blade ≥ 0.5 m from the cape. There was no wind at all; the cape only reacted to the body's own motion.
- **Code** (`ay-kiliccisi/src/33-cape.js`):
  - `WIND` / `windAt(x,z,t)`: a world wind along the grass sway axis (1, 0.6). Base 2.2 m/s with gusts ±45 % that follow the grass shader's own wave at that spot (`1.7 t + .33 x + .27 z`), so the cape and the grass gust together. The direction wobbles slowly (±0.28 rad). It's stronger up the mountain (up to +80 % between 60 and 160 m) and ×1.5 in the dragon's lair.
  - The cape now reacts to the air relative to the body (wind − body velocity) instead of body speed alone:
    - Head wind lifts it. Tail wind lays it forward, and the existing torso/leg collision stops it there.
    - Cross wind swings it sideways.
    - The lower segments flutter with the relative air speed (two incommensurate waves).
  - Blade collision (`capeBlade`, `capeSheet`, `BLADE`): 9 sample points along the greatsword (hand → tip) are tested against each cape segment as a 3D sheet. A sample collides when it is:
    - along the segment, plus 10 cm past its end (the hinge zone), and
    - within the cloth's half-width from the sculpt (`CAPE_W`: 17 cm at the collar, 34 cm at the hem) + 5 cm, and
    - within 5 cm of the sheet, or it crossed the sheet since the last frame.

    The side the blade belongs on is the side it was on last frame. Fixes, cheapest first, up to 4 passes per segment:
    1. Swing the cloth sideways until its edge clears the blade (≤ 0.55 rad).
    2. Pitch the cloth to the blade's side. Pushing back is unlimited. Pushing forward stops at the legs and the fold limit, and may sink at most 0.25 rad into the back plates.
    3. Otherwise the cloth goes behind the blade.
  - Two earlier designs failed and were dropped. An angle-only check in the side view missed a blade passing beside the back (still 2 cut frames). Letting the blade hold the cloth 0.4–0.7 rad into the back sank it 17.5 cm into the body and still left a cut.
  - `WIND.on=0` restores the run-19 cape exactly (the wind state is zeroed, not faded); `CAPE.blade=0` turns off the blade collision.
- **New test `ay-kiliccisi/test/s-capewind.js`: 16/16.**
  - Wind field: 1.22–3.18 m/s, within 0.28 rad of the grass axis. Lair 2.68 vs lowland 2.46 m/s at the same instant.
  - Standing, mean pitch of the three segments: calm 0.153 rad, head wind 0.264, tail wind 0.137. Cross wind swing: −0.129 / +0.127 (opposite signs for the two sides).
  - Hem flutter (std dev of the hem pitch): calm 0.010, head wind 0.063, cross wind 0.033.
  - Sprinting: calm 0.759, into the wind 0.771, with the wind 0.606.
  - Knees and feet stay in front of the cloth in every wind case.
  - Blade, frames where the blade cuts the cloth (13 moves × 3 facings, collision off → on): light combo 5 → 0, swing B alone 5 → 0, combo while walking 4 → 0, all other moves 0 → 0.
  - Leg clearance unchanged (worst 1.7 cm in front, with and without collision). Deepest push into the back plates 3.2 cm on one run, 0.0 cm on the other.
  - No NaN. Cost 0.015–0.018 ms per cape step (0.015 without wind).
  - Caveat: the cut count uses the same sheet model as the collision, plus a sign-flip check for tunnelling, so it isn't an independent mesh-level check.
- **Regressions:** `s-cape` 11/11, `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-cbt` 17/17, `s-use` 25/25, `s-herolod` 11/11, `s-hitreact` 12/12, `s-stance` 11/11, `s-assn` 5/5, `s-strafe` 18/18, `s-stopstep` 9/9, `s-guardfoot` 12/12, `s-perf` OK (village draw prep 2.0 ms per frame).
  - `s-ui` 4/7 (6/7 in one run). The **unmodified build fails the same three touch tests** (hold-attack heavy, block release, jump: the hero ends up `down`), 4/7 on two runs with this run's changes stashed. Pre-existing and timing-dependent, not caused by this run.
  - Not re-run (code untouched): wolf, crocodile, dragon, NPC and undead suites.
- **Checked by eye:** block pose (above). The wind screenshots (`capewind-head.jpg`, `capewind-cross.jpg`) came out at night (earlier test steps advance the clock), so the cape is hard to judge there. The swing-B fix hasn't been looked at in motion.


### Run 26 — 2026-12-01 — standing feet on the ground in the guard and block (feature 2)
- **Repo review:** clean tree. This run's branch (`-fgej3u`) was cut from `main` again; fast-forwarded it to run 25 (`-uawp16`, the newest branch on the main line). No newer branches. PRs #4/#5 are still open and superseded; no open issues.
- **Why this:** next-priority item 4 from run 25, first entry: "the guard stance's back foot floats ~6 cm". Feature 1 still waits on the user's sign-off.
- **Diagnosis** (probe): standing in the combat guard (Sword_Idle legs) the back foot's toe was 6.3 cm and its ankle 9.5 cm above the ground. The foot IK kept the clip's height. Holding block (L1) was worse: the back foot was 10.3 cm up. Relaxed idle and crouch were already within 0.6 cm.
- **Code** (`GSNAP` in `ay-kiliccisi/src/32-footik.js`):
  - Ground snap: a foot the plant lock holds while the hero stands (idle, guard, block, parry, charge) is lowered by its contact gap. The gap is measured in the world after last frame's IK, as the lower of heel and toe over the ground under each, so it also holds on slopes. A foot whose toe dips into a slope (sole tilt) is raised by up to 4 cm. The sole keeps the clip orientation, so the guard's back foot stands on its toes with the heel up.
  - The snap adapts only while the foot is pinned, not re-stepping and slow (< 0.25 m/s). A first version also adapted while stopping: it pulled travelling feet onto the ground mid-step, and `s-stopstep` measured 50 cm of slide, so that gate is required.
  - Walking off, the drop fades fast (rate 40/s) and never goes below the clip's own contact gap, so the back foot lifts before the walk moves it. A slower fade (8/s) made it drag on the ground: guard walk-off slide 0.045 → 0.123 m/m.
  - If the lowered leg can't reach, the pelvis drops just enough (≤ 10 cm). The guard needs none. The block's straight back leg needs 9 cm, so the block now sits 9 cm lower.
  - `GSNAP.on=0` restores the old behaviour.
- **New test `ay-kiliccisi/test/s-guardfoot.js`: 12/12** (GSNAP on vs off):
  - Guard stance on flat ground: back foot 6.3 → 0.2 cm, front foot unchanged. Sole direction unchanged (0.000 rad). IK error 0.0 cm, no pelvis drop.
  - Block: back foot 10.3 → 0.0 cm, hips 106.4 → 97.2 cm.
  - Slope (0.3–0.45 gradient), 4 facings in the guard: worst gap 4.5/5.2/8.8/6.9 → −0.2/0.3/0.5/−0.0 cm. The front-toe sink was down to −1.5 cm before; now −0.3 cm.
  - Turning in place in the guard: feet down at the end (6.4 → 0.1 cm). Peak during re-steps 15.7 → 9.0 cm.
  - Walking off from the guard: worst per-frame joint jump walk 9.7 → 9.8, jog 18.8 → 19.5 cm. It's the back toe's first swing frame, which now starts from the ground. Stopping again puts the back foot back down (6.7 → 0.0 cm).
  - Relaxed idle and crouch change by ≤ 0.6 cm (both now 0.0 cm contact). Cost: no measurable difference when run alone (0.160 vs 0.160 ms per game step). Under parallel load one run measured +0.065 ms; single reruns: −0.024 and 0.000.
- **Regressions:** `s-stopstep` 9/9 (stop slide walk 1.8, jog 1.8, guard walk 0.8, guard jog 1.7 cm), `s-startwalk` 8/8 (guard walk-off slide 0.05 m/m), `s-turnlock` 11/11, `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-cbt` 17/17, `s-strafe` 18/18, `s-stride` 9/9, `s-footik` 9/9, `s-use` 25/25, `s-stance` 11/11, `s-assn` 5/5, `s-cape` 11/11, `s-hitreact` 12/12, `s-herolod` 11/11, `s-npclock` 21/21, `s-rigfik` 14/14, `s-veyrareact` 10/10, `s-ui` 7/7, `s-perf` OK. Not re-run (code untouched): the wolf, crocodile and dragon suites, plus `s-npcstride` and `s-undead`.
- **Not checked by eye:** no screenshots; all numbers come from joint positions. The 9 cm block crouch is a visible change that hasn't been looked at.

### Run 25 — 2026-12-01 — coming to a stop without sliding feet (feature 2)
- **Repo review:** clean tree. This run's branch (`-uawp16`) was cut from `main` again; fast-forwarded it to run 24 (`-idl20g`, the newest branch on the main line). No newer branches. PRs #4/#5 are still open and superseded; no open issues.
- **Why this:** next-priority item 4 from run 24 ("a real stop step": a stop still slid the feet 14–22 cm). Feature 1 still waits on the user's sign-off.
- **Diagnosis** (probe that splits the stop slide by lock state, 8 stop cases): 70–85 % of the slide happened while a foot was *pinned*. The plant lock pinned the **ankle**, but coming out of a walk the foot is on its toes and the clip rolls it flat: rotating about a pinned ankle the toe swept 7–18 cm over the ground. Two more causes:
  1. On the stride → plant hand-over frame the stride anchor (heel or toe) and the plant point could belong to different points, so a foot popped by up to 6 cm.
  2. The re-step (shared with the NPC rigs) moved the foot across with a smoothstep over the whole step, so ~8 % of the distance was covered while the foot was still within 3 cm of the ground: 1–4 cm of visible slide per re-step.
- **Code** (`PLANT.cp`, `PLANT.step` in `ay-kiliccisi/src/32-footik.js`; `e._step` in `rigLockOffsets`, `src/45-rig.js`):
  - The plant lock now pins the contact point (ankle or toe, whichever is nearer its rest height — the same point the stride lock uses). A heel ↔ toe switch of a pinned foot moves the anchor by the same amount, so the drawn foot never jumps.
  - A toe contact of a foot that keeps its world yaw (turning on the spot) is taken where that yaw puts it; without this the ankle orbited the toe pin (turn-in-place slide went 0.123 m/rad until this was added; now 0.031).
  - On the hand-over frame, the stride pin offset is measured from the point the stride anchor belongs to.
  - Hero re-steps: the foot keeps its spot while it lifts, crosses only between 15 % and 85 % of the step (lift ≥ 45 % of 9 cm there) and sets down in place; 0.28 s per step. NPC rigs keep the old re-step (no `_step` passed).
  - `PLANT.cp=0` / `PLANT.step.on=0` restore the old behaviour.
  - Bug caught along the way: the first version read the option as `e.st`, but Veyra/goblin entities already have a `.st` state string, which broke Veyra's hit-reaction settle (`s-veyrareact` 9/10). Renamed to `e._step`; all rig suites pass again.
- **New test `ay-kiliccisi/test/s-stopstep.js`: 9/9** (4 gait phases × walk/jog × relaxed/guard, old vs new):
  - Stop slide of grounded feet: walk 22.2 → 1.8, jog 21.8 → 1.6, guard walk 17.4 → 0.6, guard jog 14.0 → 0.6 cm.
  - Worst per-frame joint jump while stopping, no worse than before: walk 11.8 → 10.7, jog 9.7 → 9.5, guard walk 7.1 → 6.8, guard jog 6.7 → 6.2 cm.
  - Every re-step leaves the ground by ≥ 6.7 cm. Feet settled within 31–49 frames (≤ 0.82 s; the old build settled in 27–42 frames, the slower 0.28 s step costs a little). Feet end ≤ 44 cm from the body centre, never sink below −0.1 cm, no NaN.
  - In two old jog-stop cases the right foot was left hanging 3.5–4 cm above the ground; it now stands on it.
  - Cost unchanged (0.127 vs 0.128 ms per whole game step).
- **Regressions:** `s-startwalk` 8/8 (stop slide now 32.6 → 2.1, 21.6 → 1.9, 28.8 → 0.8, 19.2 → 1.7 cm vs. the pre-run-24 build), `s-turnlock` 11/11 (turn in place 0.031 m/rad), `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-cbt` 17/17, `s-strafe` 18/18, `s-stride` 9/9, `s-footik` 9/9, `s-use` 25/25, `s-stance` 11/11, `s-assn` 5/5 (one run 4/5 on the random archer hit rate; passed on rerun), `s-cape` 11/11, `s-hitreact` 12/12, `s-herolod` 11/11, `s-npclock` 21/21, `s-npcstride` 17/17, `s-rigfik` 14/14, `s-undead` 16/16, `s-wolfik` 11/11, `s-wolfstride` 10/10, `s-crocstride` 13/13, `s-dragonstride` 12/12, `s-veyrareact` 10/10, `s-ui` 7/7 (both flaky touch tests passed this time), `s-perf` OK (village draw prep 1.76 ms per frame).
- **Not checked by eye:** no screenshots or motion review; all numbers come from joint positions.
  Known limits:
  - In the guard stance (Sword_Idle legs) the back foot is drawn ~6 cm above the ground, toe included, in the old and new build alike (the source clip raises that heel; the foot IK keeps the clip height).
  - The stop doesn't choose a stepping foot by gait phase; whichever pinned foot drifts furthest from the idle pose re-steps first.

### Run 24 — 2026-12-01 — starting and stopping without pops (feature 2)
- **Repo review:** clean tree. This run's branch (`-idl20g`) was cut from `main` again; fast-forwarded it to run 23 (`-rxr8xw`, the newest branch on the main line). One newer branch, `-ho48th` (06:30), restarted from `main` (NPC stride-planned gait, already covered here by runs 8–11) and was left out. PRs #4/#5 are still open and superseded; no open issues.
- **Why this:** next-priority item 4 from run 23: "moving off from a standstill pops the feet out of the guard stance in one frame (the same happens when starting a normal walk)". Feature 1 still waits on the user's sign-off.
- **Diagnosis** (new probe `test/s-startwalk.js`, 4 start phases × walk/jog × relaxed/guard): the hero's velocity reaches 0.74 m/s in the first frame (12/s velocity filter), and the clip weights were read straight off the speed, so half the walk loop landed on top of the idle / Sword_Idle stance in one frame, at whatever gait phase the last walk had left. Worst first-frame joint jump: walk 18, jog 31, guard walk 16, guard jog 36 cm (steady walking: 10 / 21 cm). After fixing that, three more problems showed up in turn:
  1. The stride lock pinned both feet as soon as the body moved. With little walk weight the swing foot only lifted a few cm, so it stayed pinned and tore loose at 34 cm.
  2. The stance foot fell behind the clip's own foot (the idle share holds it under the body), passed the 34 cm drift limit and slid 8 cm/frame on the ground when the ramp ended.
  3. While that foot was pinned, the FK knee swung 17 cm sideways, and the knee snapped back by 25 cm when the pin let go.
  Stopping had its own problem: when the speed fell under 0.3 m/s the stride lock handed the feet to the plant lock, which re-anchored them at the raw clip positions, so both feet slid back over ~10 frames (worst 18–33 cm per stop in the old build).
- **Code** (`SSTART`, `startRamp`, `startSwing` in `ay-kiliccisi/src/32-anim.js`; `fikPole`, `FIK.rh/rd/pinH` and the plant hand-over in `32-footik.js`):
  - The clip blend follows a smoothed speed `CGAIT.vs` (first order, 0.13 s, both ways). The phase rate still uses the true speed, so planted feet keep matching the ground. The combat-guard arm fade uses the same smoothed speed.
  - A walk that starts from rest begins at the walk loop's passing pose nearest the old phase (`CLIP.pass`, measured once in `clipStrides`: ankles closest front-to-back with one foot down).
  - During the start ramp (walk share < 98 %), the foot the walk loop has in swing (`CLIP.wsw`) isn't pinned and gets the swing clearance. The stance foot is pinned even if it's still moving a little, and may drift 1.8× further, keeping that allowance until it lifts (`FIK.rh`). Once released, its offset unwinds at ≤ 5 cm per frame (`FIK.rd`). Its knee pole loses the sideways part by lock weight.
  - Pinned feet now stand on the ground under the pin, not under where the clip would put them (`FIK.pinH`). On slopes this was a 2 cm toe sink when a foot was pinned far back.
  - Slowing below 0.5 m/s winds the gait cadence down with the speed.
  - Stride → plant hand-over: the plant lock anchors each foot where it is drawn (FK + the stride-lock offset) and takes over at full weight.
  - `SSTART.on=0` restores all of the old behaviour.
- **Results (`s-startwalk`, 8/8):**
  - Worst per-frame joint jump in the first 0.75 s (old → new): walk 17.9 → 11.0, jog 31.1 → 15.0, guard walk 15.5 → 10.2, guard jog 36.3 → 19.1 cm. Steady walking is 10.0 / 21.4 cm, so a start never moves a joint more per frame than walking does.
  - Start foot slide (m/m, first 0.75 s): walk 0.043 → 0.024, jog 0.019 → 0.020, guard walk 0.046 → 0.062 (worst of 4 phases), guard jog 0.027 → 0.020.
  - Stop: worst frame jump walk 17.6 → 12.0, jog 25.4 → 10.3, guard walk 21.5 → 7.1, guard jog 25.4 → 6.5 cm. Foot slide over a stop 30.0 → 22.3, 33.2 → 21.5, 29.5 → 17.1, 18.4 → 14.0 cm.
  - Steady-walk slide unchanged (≤ 0.014 m/m). No sinking (≥ −0.6 cm). Cost 0.00006 ms per frame.
- **Regressions:** `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-cbt` 17/17 (guard-walk toe sink −2.2 → −0.3 cm thanks to `pinH`), `s-stride` 9/9, `s-footik` 9/9, `s-turnlock` 11/11, `s-use` 25/25, `s-stance` 11/11, `s-assn` 5/5, `s-cape` 11/11, `s-hitreact` 12/12, `s-herolod` 11/11, `s-strafe` 18/18, `s-perf` OK (village draw prep 2.29 ms per frame). `s-ui` 5/7, the same two touch tests that fail on the unmodified build (hold ATTACK, JUMP; checked by stashing the changes and rerunning). One run also failed BLOK once; it passed on the rerun.
- **One test threshold changed:** `s-strafe`'s foot-slide limit got a floor of 0.045 m/m. Its limit is 1.6× the reference walks, and those now measure 0.006–0.013 depending only on which foot leads (starts now pick the passing pose). The back diagonal reads 0.032–0.038 from the same cause: it stays 0.038 even with the blend smoothing off (`SSTART.tau=.001`).
- **Not checked by eye:** no screenshots or motion review this run; all numbers come from joint positions.
  Known limits:
  - A stop still slides the feet 14–22 cm, because the plant lock re-steps a foot whose pin has drifted from the idle pose; the re-step lift is below 3 cm.
  - The guard walk's start slide is a little higher at one start phase (0.062 m/m).
  - The start uses the walk loop's passing pose even for a jog start.

### Run 23 — 2026-12-01 — lock-on strafe: side-steps and back-steps (feature 2)
- **Repo review:** clean tree. This run's branch (`-rxr8xw`) was cut from `main` again; fast-forwarded it to run 22 (`-ymht3t`, the newest branch on the main line). One newer branch, `-3i0lpu` (04:33), restarted from `main`: it redid the armour pass (tabard, emblem, greave) and wrote a fresh root PROGRESS.md that didn't know runs 1–22. It was left out: feature 1 waits on the user's sign-off. PRs #4/#5 are still open and superseded. No open issues.
- **Why this:** next-priority item 4 from run 22 ("guard strafe/backstep gait when locked on"). With a target locked, Kael still turned his back on it to walk anywhere. Holding the stick sideways spun him 90° and he jogged away with the guard dropping; backing off meant turning round. The submitted clip packs have no strafe or walk-back loops (I listed both GLBs: only forward Walk/Jog/Sprint/Crouch loops).
- **Code** (`STRAFE`, `strafing`, `strafeSpd`, `strafeGait`, `strafeTwist` in `ay-kiliccisi/src/32-anim.js`; hooks in `55-player.js`, `30-player-model.js`):
  - Movement: while a target is locked, within 22 m and alive, and Kael isn't sprinting or crouching, he turns to face it (10 /s) and moves along the stick at 2.2 m/s (front/side) easing to 1.5 m/s straight back. Sprinting while locked runs freely as before; the lock stays.
  - Lower body: the forward walk/jog blend still plays, but the lower body turns towards the direction of travel. The hips take 40 % of that turn and the thighs turn the rest about the vertical through each hip joint. The spine undoes the hip turn, so chest, head, arms and greatsword stay square to the target.
  - Back-steps: past 90° (±12.6° hysteresis) the gait phase runs backwards and the legs turn towards the back direction, so each planted foot slides forward under the body. The stride lock (32-footik.js) still pins planted feet in world space.
  - The lower-body turn eases at most 4.5 rad/s, so a side → back switch doesn't pop. The guard arms stay up at strafe speed (`cbtArmW` subtracts 1.2 m/s while strafing).
  - `STRAFE.on=0` restores the old free running.
- **Tuning I measured along the way:** turning the legs only 60° for a 90° side-step left the planted feet sliding 0.60 m per metre, so the legs now turn the whole way (≤ 95°). With the hips taking 60 % of the turn the ankles came within 6 cm of each other; 40 % keeps them ≥ 11 cm apart. Back-step slide depends on speed inside the walk/jog blend: 1.5 m/s → 0.007 m/m, 1.7 → 0.066, 1.9 → 0.021, so 1.5 m/s was picked. Plain locked forward walking at 2.2 m/s slides 0.028 m/m, so that blend region is a little soft anyway.
- **New test `ay-kiliccisi/test/s-strafe.js`: 18/18.**
  - Side-step: facing stays within 2° of the target. The chest averages 1–2° off the target, and its walking sway (max 22°) is within 2° of a locked forward walk at the same speed (20°). Travel 93° to the side at 2.20 m/s. Legs turn 93°, hips 37°. Guard up with both hands on the hilt.
  - Back-step: faces the target, 1.50 m/s, phase runs backwards. Diagonals: forward 45° (legs 49°), back 45° (legs 44°, reversed phase).
  - Planted-foot slide (m per metre walked): side 0.020/0.027, back 0.007, diagonals 0.027/0.032. Plain forward walk 0.009, slow walk 0.016, locked forward walk 0.028.
  - Ankles never closer than 11 cm. Feet sink at most 0.4 cm.
  - Sprint while locked, no lock, and `STRAFE.on=0` all give the old free run.
  - Side → back switch: largest per-frame joint move 10 cm, the same as the steady strafe gaits (8–10 cm).
  - Circling for 6 s drifts outwards by 0.99 m. No NaN. Cost 0.0005 ms per frame.
- **Regressions:** `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-cbt` 17/17, `s-stride` 9/9, `s-footik` 9/9, `s-turnlock` 11/11, `s-use` 25/25, `s-stance` 11/11, `s-assn` 5/5, `s-cape` 11/11, `s-hitreact` 12/12, `s-perf` OK (village draw prep 2.13 ms per frame).
- **Checked by eye:** `test/out/strafe-side.jpg`, `strafe-back.jpg` (side view, mid-step). The greatsword stays in the two-handed guard pointing at the goblin while the legs step sideways / back. The grass hides the feet. I haven't watched it in motion.
  Known limits: the side-step is a turned forward walk, not a true cross-over or shuffle step. Moving off from a standstill pops the feet out of the guard stance in one frame (the same happens when starting a normal walk; it's not new). The camera still auto-follows the lock, so the stick's "right" swings round with the target.


### Run 22 — 2026-12-01 — combat-ready stance (feature 2 + 3)
- **Repo review:** clean tree. This run's branch (`-ymht3t`) was cut from `main` again; fast-forwarded it to run 21 (`-d3g24l`, the newest branch). No newer runs to merge. PRs #4/#5 are still open and superseded; no open issues.
- **Why this:** feature 1 still waits on the user's sign-off. In feature 2, Kael stood in the same relaxed idle (one-handed sword pointing forward) whether a goblin was charging him or the field was empty. The submitted `hero_anims1.glb` had one unused clip, `Sword_Idle`.
- **Assets** (`tools/anim/import_clips.mjs`): imports `sidle` (Sword_Idle, 1.67 s loop). I checked that the other 18 clips in `data/anims.js` come out byte-identical.
- **Code** (`src/32-anim.js`, hooks in `src/55-player.js`):
  - `P.cbt` (0..1, `cbtUpdate`) is combat readiness. It goes to 1 while an awake foe is within 14 m (wolf/goblin/croc/dragon not idle, wandering, patrolling, returning or asleep), while a target is locked, and for 4 s after any fight action (attack, guard, parry, dodge, hurt, skill…). It rises in ~0.4 s, sinks over ~2 s once calm, and drops quickly when crouching (sneaking keeps the low crouch).
  - Legs: at rest, the idle share of the clip blend becomes `sidle` by `P.cbt`. Sword_Idle is a one-handed, side-on stance that twists the sword shoulder back, so no arm angle could bring both hands in front. New per-clip **lower-body mask** (`CLIP_UP`/`CLIP_UPB`, `clipFrame`): `sidle` gives legs and hip height only; pelvis, spine, head and the free arm keep Idle_Loop's square, breathing upper body.
  - Arms: `CBT_GUARD` blends the procedural sword arm into a two-handed middle guard (`two` = 1, so the left hand IKs onto the hilt). The values were fitted numerically (coordinate descent) to put the hands in front of the belly and the blade point at chest/throat height. The guard stays up while walking and fades from a jog (1.6–3.2 m/s). Attacks, blocks etc. take over through the normal pose filter.
  - `CBT.on=0` restores the old relaxed idle.
- **New test `ay-kiliccisi/test/s-cbt.js`: 17/17** (run twice).
  - Calm field: relaxed idle (cbt 0, no Sword_Idle, one hand). After a fight action, the guard is up in 0.40 s.
  - Stance: hips 106 → 98 cm. Hands 12 cm apart on the hilt, right hand 27 cm in front of the body. Blade tip 1.81 m ahead at 1.50 m height, 4 cm off the centre line. Feet on the ground (0 cm).
  - Fades out after the 4 s hold (hips back to 106 cm). Lock-on keeps it up (target 20 m away and idle). Crouching drops it. Only an awake foe within 14 m triggers it (an idle one, or one 30 m away, doesn't).
  - Walking in guard: arms up, feet sink ≤ 1.1 cm. Sprinting: guard off.
  - Guard → light attack is no harsher than relaxed → attack (largest joint move per frame 49 cm in both, which is the cut itself); blade tip ≥ 78 cm above the ground. Return to relaxed ≤ 3 cm per frame per joint.
  - `CBT.on=0` works. No NaN. Cost < 0.001 ms per frame.
- **Regressions:** `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50 (clip count 18 → 19 updated), `s-use` 25/25, `s-stance` 11/11, `s-assn` 5/5, `s-cape` 11/11, `s-footik` 9/9, `s-stride` 9/9, `s-turnlock` 11/11, `s-hitreact` 12/12, `s-herolod` 11/11, `s-rigfik` 14/14, `s-npclock` 21/21, `s-perf` OK (village draw prep 2.25 ms per frame when run alone; 3.79 ms when four suites ran at once).
- **Checked by eye:** `test/s-cbtshots.js` → `test/out/cbt-relaxed-side.jpg`, `cbt-guard-side.jpg`, `cbt-guard-front.jpg`, `cbt-guard-34.jpg`. From the front the blade is on the centre line pointing at the viewer, knees bent, feet apart. From the side the blade angles up and forward from belly-height hands. I haven't watched the transitions in motion.
  Known limits: the feet keep their idle spots (the world-space plant lock holds them), so the stance doesn't widen. The right ankle sits ~9 cm higher (heel raised, as in the source clip). No guard-specific turn-in-place or strafe gait.

### Run 21 — 2026-12-01 — the chest opens when the hands touch it (feature 2)
- **Repo review:** clean tree. This run's branch (`-d3g24l`) was cut from `main` again; fast-forwarded it to run 20 (`-hj42k7`, the newest branch). No newer runs to merge. PRs #4/#5 still open and superseded; no open issues.
- **Why this:** next-priority item 4 from run 20. The kneel clip played, but the chest lid flew open, the loot dropped and the meat was spent on the button press, 0.6 s before Kael's hands got there.
- **Code:**
  - `startUse(k, face, stand, fx)` (`src/55-player.js`) takes an optional effect. It runs on the clip's reach frame (`USE[k].u`, 42 % of the kneel, when the hands are at the lid). If dodge/guard/jump/a hit cuts the motion before that, the effect is dropped and the object stays as it was, so the player can try again. If the motion can't start (airborne, mid-attack), the effect runs at once as before. It returns whether the motion started.
  - `useBusy()`: a second ETKİLEŞ press while an effect is pending is ignored (it used to restart the kneel).
  - Chest (`src/60-game.js`): `openChest` is now the reach-frame effect, so the lid lifts and the loot drops as the hands touch the lid.
  - Wolf feeding: the wolf is calmed at the press, so it holds still, but the meat, the trust and taming now happen on the reach frame (`feedWolf`). A cut kneel keeps the meat. The effect re-checks that the wolf is still alive, untamed and calm.
  - Altar rest and NPC talk stay instant: the rest/travel menu and dialogue shouldn't wait.
- **Tests:** `s-use` 17 → **25/25**. New checks: the lid is shut on the press, opens at u = 0.42 with the hands 42 cm from the chest centre and 49 cm above the ground, and lifts only after that (0 → 1.9 rad). It opens once. A second press doesn't restart the kneel. A dodge-cut kneel leaves the chest shut, and it opens on retry. A refused motion runs the effect at once. Feeding: no meat or trust at the press, −1 meat / +34 trust at the reach; a cut feed keeps the meat.
  `s-loop`'s chest test now waits 1.0 s instead of 0.4 s for the reach frame.
- **Regressions:** `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-stance` 11/11, `s-assn` 5/5, `s-cape` 11/11, `s-perf` OK (village draw prep 1.96 ms per frame).
- **Checked by eye:** `test/out/use-kneel.jpg` (u = 0.45): one knee down, hands at the chest, lid starting to lift, "Sandık açıldı" shown. I haven't watched it in motion.

### Run 20 — 2026-12-01 — interaction animations: kneel and reach (feature 2 + 3)
- **Repo review:** clean tree. This run's branch (`-hj42k7`) was cut from `main` again; fast-forwarded it to run 19 (`-17wflg`).
  One newer branch, `-9wfytk`, restarted from `main` and redid NPC stride locking, which is already here, so it was left out. PRs #4 and #5 are still open, unmerged and superseded. No open issues.
- **Why this:** feature 1 is still waiting on the user's sign-off. In feature 2, every interaction played no body motion. `interact()` set `P.interactT=.6`, but nothing read it. Kael opened chests, rested at altars, fed wolves and talked to people while standing still. Two clips in the submitted `hero_anims1.glb` were unused: `PickUp_Kneeling` and `Interact`.
- **Assets** (`tools/anim/import_clips.mjs`): the importer now also retargets `kneel` (PickUp_Kneeling, 1.93 s) and `inter` (Interact, 2.0 s) into `data/anims.js`. Before the change I checked that the importer reproduces the old file byte for byte. With `PROFZ=1` it also prints hand height/forward profiles for these clips. Kneel: the hip drops 1.06 → 0.49 m and both hands reach down at 0.6–0.9 s. Interact: a left-hand reach up and forward at 0.5–1.1 s.
- **Code:**
  - New player state `use` (`startUse(k, face, stand)` in `src/55-player.js`). Kael turns to the target and steps in to a stand-off distance (chest 0.8 m, wolf 1.05 m, altar 1.5 m) at up to 1.8 m/s before the knee goes down, so the hands reach the object.
  - Dodge, jump and guard cancel the motion at any time. The stick cancels it after 55 % (stand-up part). The game effect still happens immediately, so loot, rest and taming logic are unchanged.
  - `src/32-anim.js`: `useClip`/`useTime` play the clip by normalised time, with the reach frame put at 42 % / 40 %.
    The kneel clip also drives the sword arm. The greeting is left-handed. For it, the sword arm lowers the blade (point down, behind the leg, `USE_ARM`); the first try aimed the greatsword horizontally at the villager's throat.
  - Wired in: chest → kneel, altar rest → kneel, wolf feeding (success path) → kneel, talking to an NPC → reach. The unused `interactT` was removed.
- **New test `ay-kiliccisi/test/s-use.js`: 17/17.** Kneel: hip 106 → 56 cm, hands down to 47 cm (chest-lid height) at u = 0.49, feet on the ground (lowest +3.5 cm), sword tip ≥ 80 cm above the ground, no NaN, back to standing at 107 cm.
  Greeting: left hand 109 → 151 cm and 58 cm forward. The blade tip stays 13 cm above the ground and 22 cm behind the body line.
  Chest: Kael steps from 1.4 m to 0.84 m, faces the chest exactly, and his hands come within 0.40 m of its centre. The chest opens once. Cancel rules are tested too.
- **Regressions:** `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50 (its clip count 16 → 18 updated), `s-footik` 9/9, `s-stride` 9/9, `s-turnlock` 11/11, `s-hitreact` 12/12, `s-cape` 11/11, `s-stance` 11/11, `s-perf` OK (village draw prep 1.55 ms per frame; 2.05 ms on the base build in the same session — noise).
  Not run: the other creature suites (wolf/croc/dragon/NPC IK and reactions); this change touches only the hero.
- **Checked by eye:** side view of the kneel at a chest (`test/out/use-kneel.jpg`): one knee down, hands at the lid, blade raised clear of the chest. Greeting from the side (`use-reach.jpg`): the left hand reaches toward the villager and the blade hangs by the leg. I haven't watched it in motion.
  Known limits: the kneel's sword is held up diagonally rather than set down. The chest lid opens on the press, not on the hand contact. Veyra's lift and the takedowns keep their own procedural motion.

### Run 19 — 2026-11-30 — Kael's cape moves (feature 1 + 2)
- **Repo review:** clean tree. This run's branch (`-17wflg`) was cut from `main` again; fast-forwarded it to run 18 (`-9uzk6c`).
  Newest branch `-axnkbd` (22:32) restarted from `main` again and rebuilt hero foot IK (already here) plus a cape spring sim (not here).
  Open PRs #4/#5 are still unmerged and superseded. No open issues.
- **Why this:** feature 1 still waits on the user's sign-off on the look, but one real flaw was left in the protagonist. The sculpted cape
  is skinned to `CapeA/B/C`, and `31-hero.js` says those bones are "driven procedurally", yet no code on the main line ever rotated them
  (`grep capeA` found nothing outside the rig builder). So the cape hung like a rigid board glued to the back, even when sprinting or falling.
- **Code** (new `ay-kiliccisi/src/33-cape.js`, ported from `-axnkbd` onto the main line; called after `footIK` in `step()` and with dt=0 in story frames):
  - Each cape bone is a damped spring (pitch + a shared sideways swing). It's driven by the body's measured forward speed, acceleration,
    fall speed, side-step and turn rate. The lower segments ripple when running, and the cape breathes slowly at idle.
  - Collision: no segment swings forward of where the torso (top) or hips (lower) carry it, nor into the thighs, knees, shins or heels.
    There's also a fold limit between segments.
  - Teleports (>14 m/s) and the first frame don't kick the cape. `CAPE.on=false` restores the rigid cape.
- **New test `ay-kiliccisi/test/s-cape.js`: 11/11.** Cape pitch: idle 0.39 → 1.07 rad when sprinting (hem 20 cm further back), back to 0.30 when stopped.
  0.71 rad while falling from a jump. Side-step swing 0.21 rad. Worst leg clearance during sprint, walk and crouch-walk is +8.4 cm (never inside the legs).
  No NaN through a dodge and a teleport. Cost 0.015 ms per frame.
- **Regressions:** `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-footik` 9/9, `s-stride` 9/9, `s-turnlock` 11/11, `s-hitreact` 12/12,
  `s-herolod` 11/11, `s-stance` 11/11, `s-perf` OK (village draw prep 1.44 ms per frame).
- **Checked by eye:** side-view screenshots of sprint and idle (`test/out/cape-sprint.jpg`, `cape-idle.jpg`). When sprinting, the cape streams
  back clear of the legs; at idle it hangs behind the hips. I haven't watched it in motion.
  Known limits: it doesn't collide with the greatsword when the sword is on the back; there's no wind and no cloth self-collision.

### Run 18 — 2026-11-30 — dragon stride lock (feature 2)
- **Repo review:** clean tree. This run's branch (`-9uzk6c`) was cut from `main` again; fast-forwarded it to the newest main line,
  `-s2esfx` (run 17). Newer branches `-ei08mu` (20:35) and `-wjlewh` (19:30) are stale line-A restarts (NPC stride gait, already
  here as `s-npcstride`/`s-npclock`) and were not merged. Open PRs #4/#5 are still unmerged and superseded. No open issues.
- **Why this:** feature 1 still waits on the user's sign-off; run 17 left "stride lock for the dragon" as the next animation item.
  Measured first: the walk clip (submitted Tarisland GLB) is authored in place and its planted limbs sweep back at ≈2.40 m per
  clip-second, but the game played it at a fixed 1.1× (2.6 m/s of sweep) under a 3.6 m/s body, so planted feet skated forward.
- **Code** (`DLOCK`, `dGaitCal`, `dStance`, `dLimbShift`, `dLock` in `ay-kiliccisi/src/49-dragon.js`, after `dFit`):
  - `dGaitCal` samples the walk clip once (96 steps) and marks each limb's stance phases (end within 12 cm of its lowest point and
    not moving forward): hind feet 52–53 %, hands 61–64 % of the cycle. It also measures the mean sweep speed.
  - Cadence: while the walk clip plays, its speed is the real ground speed ÷ sweep (clamped 0.5–1.9). At the approach speed
    that is 1.50× instead of 1.1×; the slower `return` walk now also gets a matching cadence.
  - Lock: at touchdown the limb end's world spot is pinned. Each frame the existing two-bone `dLimbIK` pulls it back onto the pin,
    keeping the height the terrain fit gave it above the local ground. It is let go at lift-off and the leftover offset blends out.
    If a pin gets more than 0.75 m away or the limb would pass 98.5 % reach, it is released into a short lifted re-step (0.32 s, 32 cm lift).
  - In the `stand` clip every limb counts as planted, so the dragon turning in place keeps its feet down and steps when twisted.
  - The approach state now stops and plays `stand` when it is close (it used to play `walk` on the spot), with hysteresis:
    stop at 7.5 m, start again past 8.3 m. Claw/stomp ranges are unchanged.
  - Off in the air (same ground weight as the fit), when dead, during attack/roar/landing clips, beyond `DFIK.dist`, and on a
    teleport. `DLOCK.on=0` restores the old behaviour.
- **New test `ay-kiliccisi/test/s-dragonstride.js`: 12/12.** Planted-limb slide per metre walked, lock off → on:
  flat 3.6 m/s 0.101 → 0.001; 2.2 m/s 0.130 → 0.006; walking while turning 1.1 rad/s 0.273 → 0.002; uphill on a 0.18 slope
  0.108 → 0.002; side slope 0.097 → 0.002. No limb sinks (lowest ankle 0.62 m, same as before). Reach ≤ 0.927.
  Turning in place for 3 s: limb slide while on the ground 29.7 m → 1.4 m (the feet now travel by lifted re-steps).
  Live path: the dragon stands when close (never walks on the spot) and still claws. Cost 0.014 ms/frame.
- **Regressions:** `s-dragonik` 12/12, `s-dragonreact` 13/13, `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-perf` OK
  (dragon area draw prep 1.72 ms).
- **Checked by eye:** one side-view screenshot of the walking dragon (`test/out/dragonstride.jpg`); the mesh holds together.
  Not watched in motion. Known limits: the claw/stomp/landing clips have no lock (they are mostly in place); the hands' stance
  ends with a small lift-off pop when the pin offset is largest (blended over 0.32 s).

### Run 17 — 2026-11-30 — crocodile stride gait and foot lock (feature 2)
- **Repo review:** clean tree. This run's branch (`-s2esfx`) was cut from `main` again. Fast-forwarded it to the newest line,
  `-xt7rsa` (run 16, 17:32 UTC). No newer routine branch. No open issues. PRs #4/#5 are still open and superseded.
- **Why feature 2:** feature 1 still waits on the user's sign-off. Run 16's list put "stride lock for the croc and the dragon" first
  among the animation items. The crocodile's feet skated badly: a sine leg swing at 2.6 rad/m moved the feet ~0.7 m per metre walked.
- **Gait** (`TGAIT`, `crocPaw`, `crocRate`, `crocCal`, `crocPose` in `ay-kiliccisi/src/48-croc.js`):
  - The phase advances with distance (walk 8.5 rad/m with 65 % duty, rush above 4 m/s at 4.4 rad/m with 30 % duty), diagonal pairs.
  - In stance each foot moves back along a straight line parallel to the body by exactly the distance the body covers. In swing it
    comes forward with a lift.
  - The sprawled leg can't change its reach by splaying (both the splay and the elbow move the foot up/down, the Jacobian is nearly
    singular). So the elbow now has a slight rest yaw (`B0`), and the reach is set by **elbow yaw**, the direction by **shoulder yaw**
    (a planar 2-bone leg in the horizontal plane). `crocCal` measures each leg's rest reach and reach-per-radian once.
  - While walking, the shoulders and hips sway less; the undulation moves into the head and tail. The idle sway is unchanged.
- **Foot lock** (`crocPin`, hooked into `crocFit`):
  - A planted foot is pinned in world space where it lands, after the height fit.
  - Each frame two rounds of elbow yaw (reach) + shoulder yaw (direction) put it back on the pin, then the height fit runs again.
  - When the yaw would pass its limits, or the reach can't be matched, the pin is released. The foot then makes a short lifted
    re-step and its correction blends out over the swing.
  - Standing still: pins hold while turning in place (alert/facing). A twisted leg makes one settle step at a time.
  - Off when floating, dead or far away (the same switch as `CFIK`). `TGAIT.lock=0` restores the old sine gait.
- **New test `test/s-crocstride.js`: 13/13** (planted-foot slide per metre travelled, lock off → on):
  - drift 0.8 m/s: 0.72 → 0.034; walk 2.5 m/s: 0.69 → 0.027; rush 7.4 m/s: 0.73 → 0.027; walk while turning 1.5 rad/s: 0.72 → 0.033.
  - Turning in place: 6.3 m → 0.53 m of foot travel. Feet never sink more than 1.3 cm.
  - After rush → stop, every leg settles (twist < 0.3 rad). A teleport leaves no foot behind. Draw cost 0.04 ms/frame for the croc set.
- **`s-crocik` changed:** the static slope samples now draw 60 frames instead of 30, and pins are reset on teleport. With the lock
  on, a croc dropped onto a 0.35 slope takes settle steps while its body pitch converges, and at frame 30 one foot was mid-step.
  The 60-frame version passes 14/14. The 30-frame version failed only on that transient.
- **Regressions:** `s-crocik` 14/14, `s-crocreact` 13/13 (it failed 11/13 until the idle sway was restored), `s-mech` 47/47, `s-loop` 71/71,
  `s-anim` 50/50, `s-perf` OK (bataklık draw prep 1.01 ms).
- **Checked by eye:** a side view and a top view of a walking croc (`test/out/crocstride*.jpg`, top view with `CROC_TOP=1`). The bent
  elbows read as a lizard sprawl and the mesh holds together. Not watched in motion.
- **Known limits:** at a rush about a third of the stances end in a forced re-step, because the reach range is small at that stride.
  The swamp (floating) has no lock. Dragon stride lock is still open.

### Run 16 — 2026-11-30 — hit reactions for the dragon and Veyra (feature 2)
- **Repo review:** clean tree. This run's branch (`-xt7rsa`) was cut from `main` again. Fast-forwarded it to the newest line,
  `-khyde0` (run 15, 16:28 UTC). No newer routine branch. No open issues. PRs #4/#5 are still open and superseded.
- **Why feature 2:** feature 1 still waits on the user's sign-off. Run 15's list put "hit reactions for NPC rigs/Veyra/bosses/dragon"
  next. The two characters the player fights beside or against most, the dragon and Veyra, had none: hitting the dragon only
  flashed it, and an enemy blow on Veyra only took HP.
- **Dragon** (`DREACT`, `dReactHit`, `dReact` in `ay-kiliccisi/src/49-dragon.js`):
  - `d.hurt` now feeds the push direction (in the body frame) into two damped springs. One drives the neck chain (Neck1 → Neck2 → Head),
    the other drives the tail (Bone001…008), which is slower and swings the opposite way. The springs run after the clip sample and
    the terrain fit, and they rotate bone world matrices directly, the same way `dLimbIK` does.
  - Result: a front hit throws the head up and back, a hit from behind dips it, and a side hit swings the neck away from the blade.
    The tail counter-swings and lifts (less for hits along the body), and both wings flare a little.
  - Impulse scales with damage, and the angles are capped (neck 0.34 rad, tail 0.42 rad).
  - Arms hang off Neck, not Neck1, and the thighs hang off Spine, so legs, arms and the terrain fit are untouched (0 mm change).
    Wings are found as the non-Bip children of Spine2 that have big subtrees.
  - `DREACT.on=0` restores the old behaviour.
- **Veyra** (`vHit`, `vReactStep`, `vHurtPose`, `VREACT` in `ay-kiliccisi/src/57-veyra.js`):
  - An enemy blow now pushes her along attacker → Veyra: a 17 cm stagger slide over 0.16 s, plus the goblins' recoil (`gobHurtPose`):
    torso and head bend toward the push, the lead leg takes a stagger step, the arms fly up.
  - While she is casting or slashing, only the torso part is added (×0.6), and her arms keep the action.
  - After the slide, both world-space foot locks are released into a quick RLOCK re-step. Without that, the planted feet stayed
    behind and the pose kept a 2 cm residue.
  - `HREACT.on=0` restores the old behaviour: damage, no movement.
- **New tests:**
  - `s-dragonreact` 13/13. Side hits: head 27.5 cm along the push, tail tip 1.18 m the other way. Front hit: head 26 cm up.
    Hit from behind: head 27 cm down. Tail lifts 59 cm and wing tips 53 cm on a ~7 m dragon. Settles within 1 s (< 5 mm).
    A 90-damage hit moves it 1.9× as much as a 5-damage hit.
  - `s-veyrareact` 10/10. Head 25–39 cm along the push relative to the body. Feet never sink. Stagger step lift ≤ 21 cm.
    Pose back to exact rest after 1.2 s. Casting: torso reacts at ×0.6.
- **Regressions:** `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-dragonik` 12/12, `s-hitreact` 12/12, `s-rigfik` 14/14,
  `s-npclock` 21/21, `s-undead` 16/16, `s-perf` OK when run alone (village draw prep 1.86 ms, dragon area 2.58 ms). The dragon
  reaction costs nothing while idle, because it only runs while a spring is live.
- **Checked by eye:** one screenshot of a side hit on the dragon (`test/out/dragonreact-side.jpg`). The mesh holds together, and the
  view from behind shows the wings flared. Not watched in motion. Veyra was not screenshotted.

### Run 15 — 2026-11-30 — directional hit reactions on the live line (feature 2)
- **Repo review:** clean tree. This run's branch (`-khyde0`) was cut from `main` again; fast-forwarded it to the newest line
  `-ina96r` (run 14, 15:31 UTC). No newer routine branch. No open issues; PRs #4/#5 are still open and superseded.
- **Why feature 2:** feature 1 waits only on the user's sign-off on the look. Run 14's list put porting the directional hit
  reactions next. They existed only on the stale branches `-em2gpp`/`-jmfw5r` (2026-11-23), cut before the motion-clip layer.
- **Ported as-is (applied cleanly):** wolves (`WREACT`: front hit → rears up; from behind → rump shoved; side → rolls and
  slides, head and tail swing), crocodiles (`CREACT`: head thrown up / tail lifted / C-bend), goblins and skeletons (`gobHurtPose`).
- **Hero, reworked for the clip layer** (`src/55-player.js`, `src/30-player-model.js`):
  - On the live line every hit played the Hit_Chest clip, which always recoils backwards, even for a hit from behind.
  - `hitReact` stores the push in the hero's frame. In `hurt` the Hit_Chest clip weight is now `sst(.55,.9,-f)`: full for a hit
    from the front, fading to 0 from the side or behind. The rest is a procedural recoil toward the push: torso bend/twist,
    hip roll (`pelZ`, new), a stagger step with the leg on the push side, and arms lagging.
  - When a hit doesn't interrupt (berserk, `knock:'none'`, mid-attack), an additive flinch (`fX/fY/fZ`) is applied *after* the clip
    layer in `applyPose`. A procedural offset alone would have been overwritten by the clips that own the torso.
  - `HREACT.on=0` restores the old behaviour.
- **Tests:** ported `s-hitreact` (11) + one new check (flinch during a clip-driven sword swing: head +5.2 cm toward the push, clip
  weight 1.00, attack continues) = **12/12**. Ported `s-wolfreact` 11/11 and `s-crocreact` 13/13.
  - Hero head travel along the push: front 15.2 cm, behind 25.9 cm (the old code moved −3.3 cm, i.e. the wrong way), left 8.6, right 9.3 cm.
  - Feet stay on the ground; no NaN.
- **Regressions:** `s-mech` 47/47, `s-anim` 50/50, `s-stance` 11/11, `s-wolfik` 11/11, `s-wolfstride` 10/10, `s-crocik` 14/14,
  `s-undead` 16/16, `s-footik` 9/9, `s-perf` OK (village draw prep 1.69 ms). `s-loop` 70/71 with 8 suites running in parallel
  (Gölge Adımı dash = 0 m, the known load flake from run 2), then 71/71 run alone.
- Checked by eye: one screenshot of a hit from the left (Kael leans and steps away from the hit). Not watched in motion.

### Run 14 — 2026-11-30 — hero distance / low-quality LOD (feature 1)
- **Repo review:** clean tree. This run's branch (`-ina96r`) was cut from `main` again. Fast-forwarded it to the newest main line
  `-bhs3pc` (run 13, 13:38 UTC). Also checked `-22f3e5` (14:32 UTC): it is the old line A (run 8, NPC stride gait), which is already
  here via `-1gmszg`, so it was not merged. No open issues. Open PRs #4 and #5 are earlier routine branches and are superseded by this line.
- **Why feature 1:** it is the top item, and run 13 named the LOD as its last technical piece.
- **LOD mesh** (`tools/sculpt/models/heroLod.mjs`): this re-sculpts `hero.mjs` with `tris: 8000, err: 0.004`. It does not decimate the
  finished mesh. Colours, gloss/metal/glow, normals and skin weights are baked per vertex after simplification, so nothing is smeared.
  Output: 7 854 triangles, 3 848 vertices (full: 20 950 / 10 044), 89 s to build, +155 KB in `data/models.js` (now 2252 KB), build 8.65 MB.
  The other 17 cached models are unchanged: the diff adds exactly one line.
- **Game** (`src/31-hero.js` `HLOD`/`heroLod`, `src/30-player-model.js`, `src/60-game.js`, `src/58-story.js`): `heroMesh` builds both
  skins. Each frame, `heroLod(eye, heroPos)` chooses one of them:
  - the LOD is used when the eye is more than 14 m from the hero (back to full below 12 m, a hysteresis band so it doesn't flicker), or
    when the quality tier is `QUAL.QL >= 2` (the auto step-down on slow phones).
  - It copies the matrix, colour, metal tint, glow and hit flash onto the LOD, hides the other mesh, and sets `skin.off` so `skinAll`
    skips CPU skinning of the hidden mesh.
  - `HLOD.force` (-1 auto / 0 full / 1 LOD) is there for testing. The manhwa story panels go through the same switch.
  - Gameplay camera: eye-to-hero is ~6 m (8 m in the dragon fight), so on QL 0–1 the full mesh is what players normally see.
- **New test `test/s-herolod.js`: 11/11.**
  - Checks the budget and the bone indices; every vertex's weights sum to 1.
  - Switching: full at 4.8 m, LOD at 20 m, still LOD at 13 m, full at 10 m, LOD at QL 2, full at QL 1.
  - Pose match: the same walking pose skinned with both meshes puts every LOD vertex on the full surface. Mean 0.27 cm, 99th percentile
    2.3 cm, max 7.1 cm. No NaN.
  - Frame prep (village, this CPU): full 1.80 → LOD 1.13 ms per frame.
- **Regressions:** `s-mech` 47/47, `s-anim` 50/50, `s-loop` 71/71, `s-stance` 11/11, `s-hero` (shots, no errors), `s-perf` OK (village
  draw prep 2.57 ms with all suites running in parallel). `s-ui`: 6/7 and 5/7 on two runs. The hold-ATTACK test also fails on the
  untouched base build in this container (checked side by side), and the JUMP test passed on the first run. These are the known
  wall-clock touch flakes from runs 12–13, not caused by this change.
- Checked by eye: close-up shots of the full mesh and the LOD in the same pose (`herolod-near-full/-lod.jpg`) look nearly the same;
  the LOD loses a little fur and gauntlet detail. The far shot at 16 m switches to the LOD automatically. Not watched in motion.
- Feature 1 is **not** marked complete: the look still needs the user's sign-off.

### Run 13 — 2026-11-30 — articulated gauntlets + new pauldrons (feature 1)
- **Repo review:** clean tree. This run's branch (`-bhs3pc`) was cut from `main` again; fast-forwarded it to the newest line
  `-tfmuxi` (run 12, 12:34 UTC today), which already contains `-ul9yx5`/PRs #4–#5. No issues; PRs #4 and #5 still open.
- **Why feature 1:** top item, and run 12 listed exactly these as its last pieces (pauldrons, mitten gauntlets, LOD).
- **Gauntlets** (`tools/sculpt/models/hero.mjs`): the four mitten slabs (one per segment, weights smeared across all four fingers
  by a Gaussian in z) are gone. Each finger segment (index, middle, ring, little, thumb × 3) is now its own rigid piece on its own
  bone: leather core that starts just behind the joint (the knuckle stays closed when it bends), a steel lame over the back,
  a knuckle boss on the proximal lame and a short talon past the fingertip. Lames are clipped to 80 % of the finger width.
  Measured with the SDF: the gap between neighbouring fingers went from fused (−0.7 mm, touching) to **+2.2 mm field = ≈4.4 mm gap**
  on all 9 neighbour pairs × 3 points. In-game the curled sword grip now bends per joint (`hr-grip` close-up).
- **Pauldrons:** smaller domed cop (front closed — the old one showed a hollow C from the front), raised medial ridge,
  three lames stepping down and out, each with a rolled bottom bead (the third one bronze), a low upright haute-piece on the
  neck side (weighted 75 % shoulder so it doesn't rise into the helm), rivets snapped onto the plates. The two big horn spikes
  became one small swept spike at the back (r 0.024 → 0.015).
  A first try that also cut the lames' front open looked broken from the front; it was reverted before commit.
- Mesh: 20 950 triangles, 10 044 vertices (budget 21 000 unchanged); `data/models.js` 2138 → 2135 KB; build 8.52 MB.
- `test/s-hero.js`: two new look-dev shots, `hr-pauldron` and `hr-grip` (camera on the right hand's world position).
- **Tests:** `s-mech` 47/47, `s-anim` 50/50, `s-loop` 71/71, `s-stance` 11/11, `s-perf` OK (logic 0.10–0.24 ms/frame, village draw
  prep 1.99 ms). `s-ui` 4/7 — the same three touch tests (hold ATTACK, hold BLOCK, JUMP) fail identically on the untouched base
  build in this container (checked side by side), so not caused by this change.
- Checked by eye: viewer close-ups (pauldron front/side/back, hand) and in-game `s-hero` shots. Small details (knuckle bosses,
  talons, medial ridge) are mostly lost to decimation at this budget; the finger separation and lame layering do survive.
  Not watched in motion.

### Run 12 — 2026-11-30 — armor redesign brought onto the live line + arm/leg plates (feature 1)
- **Repo review:** clean tree; the run's branch (`-tfmuxi`) was cut from `main` again. Fast-forwarded it to the newest combined
  line `-ygwg42` (run 11; contains PRs #4/#5, `-7jixlx`, `-1gmszg`, `-ul9yx5`). No issues; PRs #4 and #5 still open/unmerged.
- **Why feature 1:** it is the top item and has never landed — ~20 armor passes sit on separate branches cut from `main`, each a
  small `hero.mjs` edit plus a regenerated `data/models.js` blob, so none could be merged by git. This run took the two most
  complete passes and joined them in source, then rebuilt the mesh on the current line:
  - from `-rxd8oy`: wider V-taper breastplate, angular raised pectoral plates with bronze rims, bronze keel, riveted faulds that
    flare toward the hem, crimson tabard (weights blend hips → thighs), `tools/sculpt/unpack_cache.mjs` (refills the git-ignored
    sculpt cache from `data/models.js`; without it a one-model rebuild drops the other 16 models).
  - from `-3snd2k`: beaked visor with a brow ledge and two angled eye slits cut onto a real emissive core (no smeared paint
    decal), round breathing holes, combed fur mantle, crescent-moon crest (now raised so it stands on the keel).
- **New this run (the "pass 2" both branches listed as next):**
  - Rerebrace: two overlapping lames that flare at the lower edge, bronze rim, rivets on the outer/front faces (was one plain tube).
  - Vambrace: swells over the forearm and narrows at the wrist, raised spine, bronze band at the elbow end, hinge rivets.
  - Cuisse: bronze top rim, four rivets, an articulated lame above the knee (weights 75 % thigh / 25 % shin so it follows the bend).
  - Rivet check: a script measures how far every rivet/trim part sits from the plate under it. The merged pectoral rivets
    floated 3.6 cm off the chest; they are now snapped onto the plate by gradient steps on its distance field (0.5 cm = rivet radius).
    All other rivet/trim parts ≤ 1.2 cm.
- Mesh: 20 982 triangles, 10 073 vertices (budget 21 000 unchanged); `data/models.js` 2136 → 2138 KB; build 8.53 MB.
  Unpacking the cache and reassembling without rebuilding gives a byte-identical `models.js` (checked), so only `hero` changed.
- **Tests:** `s-mech` 47/47, `s-loop` 71/71, `s-anim` 50/50, `s-stance` 11/11, `s-stride` 9/9, `s-turnlock` 11/11, `s-footik` 9/9,
  `s-perf` OK (logic 0.09–0.19 ms/frame, village draw prep 1.57 ms). `s-ui` **4/7** — the same three touch tests (hold ATTACK,
  hold BLOCK, JUMP) also fail 4/7 on the untouched run-11 build in this container, so they are not caused by this change
  (run 11 had 7/7; wall-clock-dependent touch timing). Needs a look.
- Checked by eye: T-pose viewer renders (front, back, helm close-up, arm) and in-game `s-hero` shots (front, helm, heavy swing).
  Helm slits glow crisply, crest/keel/rims read at game distance, tabard doesn't tear in the heavy-attack pose. Not watched in motion.

### Run 11 — 2026-11-30 — joined the IK line and the motion-clip line; clip crouch-walk with plant lock (feature 2)
- **Repo review:** clean tree. Open PRs #4 and #5 (earlier routine runs, IK line) are unmerged; no issues. The run's own branch
  (`-ygwg42`) was cut from `main`. Two live lines existed and each lacked the other's work:
  line A = runs 1–10 (`-ul9yx5` → `-1gmszg` → `-7jixlx`: foot IK, NPC stride gait + world foot lock, hero plant lock),
  line B = motion clips (`-l05675` merge of clips onto run 7, then `-kw7h5m`: sprint-attack clip). Both are now merged here
  (fast-forward to `-7jixlx`, then `-l05675`, then `-kw7h5m`).
- **Conflicts resolved:**
  - `src/32-footik.js`: the clip line's heel/toe contact point (stride lock pins the ankle *or* toe, offset-based target) and run 10's
    plant lock (`PLANT`, world-yaw of pinned feet, `e.soft`) now run together. `plantState` takes the leg contacts.
  - Name clash: both lines declared a global `CGAIT` (clip gait state vs run 10's procedural crouch gait). The procedural crouch
    gait is now `CRG` (`src/55-player.js`, `test/s-turnlock.js`).
  - `src/32-anim.js` `clipStateW` (crouch rule + `runClip`), `src/60-game.js` test exports (union of both).
- **Decision — crouch-walk uses the real clip:** with the clips merged, crouch-walk could either play the Quaternius crouch-walk
  clip or run 10's procedural stride gait. The clip line had left crouch-walk unlocked (its contact is mostly double support, so the
  cadence matcher skips it). New: when the clip drives the crouch-walk, `plantState` marks a foot as planted while its contact point
  (heel or toe) is within 3 cm of its rest height, and the plant lock pins it; a drifting foot re-steps. Measured on flat ground,
  planted-foot slide per metre: clip unlocked 0.36 → **clip + contact lock 0.012** (10 real steps over ~6 m); procedural gait (run 10)
  0.21 → 0.07 locked. So `CRG.on=0` is the default; `CRG.on=1` brings back the procedural crouch.
- **Turn in place with the clip idle:** unlocked slide is 0.65 m/rad (the clip idle stands wider than the old procedural idle,
  0.28); locked 0.059 m/rad, 13 re-steps over 5.3 rad (91 % less; the old absolute limit 0.05 was set for the narrow procedural
  stance, so the test now asks for ≥ 88 % less and < 0.07). Guard side-step 0.995 → 0.09 m/m, walk 0.018 m/m, worst planted-foot
  jump across state changes 2.5 cm, leg reach ≤ 0.998, no NaN.
- **Tests:** `s-turnlock` 11/11 (updated for clips), `s-anim` 50/50, `s-stride` 9/9, `s-footik` 9/9, `s-npclock` 21/21,
  `s-npcstride` 17/17, `s-rigfik` 14/14, `s-mech` 47/47, `s-stance` 11/11, `s-assn` 5/5, `s-loop` 71/71 (on the first merge);
  after the second merge (`-kw7h5m`): `s-anim` 50/50, `s-turnlock` 11/11, `s-stride` 9/9, `s-mech` 47/47, `s-loop` 71/71, `s-stance` 11/11,
  `s-npclock` 21/21, `s-footik` 9/9, `s-ui` 7/7;
  `s-perf` OK (logic 0.11–0.30 ms/frame, village draw prep 1.99 ms).
- Checked by eye: one side-on screenshot of the clip crouch-walk mid-stride (`test/out/crouch-stride.jpg` from `s-turnlock`): low
  sneaking step, rear knee near the ground, sword trailing. Not watched in motion.
- Not merged: the armor branches, directional hit reactions (`-em2gpp`/`-jmfw5r`, line from `main`, touches the same pose code),
  quality presets (`-fxpjiv`), keyframe attack clips (`-hnszuv`). They all started from `main` and would need the same kind of merge.

### Clip line — 2026-11-25 (evening) — sprint attack = real lunge-cut clip (feature 2 + 3)
- **Repo review:** clean tree, no `PROGRESS.md` on this run's fresh branch (it was cut from `main`). Newest routine branch was
  `-l05675` (the merge run); fast-forwarded into `ccr-70a30f22-kw7h5m` and continued from there. No new branches since.
- **Clip import** (`tools/anim/import_clips.mjs`): `Sword_Attack` from `hero_anims1.glb` (Quaternius UAL 1, CC0) added as one-shot
  clip `swR` (46 frames, 1.53 s). Profile (`PROFZ=1`): wind-up, right foot lunges forward, hip 1.06 → 0.64 m, flat cut with the
  blade peaking at 0.40 s (37.5 m/s), small follow-through at ~0.85 s. The 15 existing clips are byte-identical (checked);
  `data/anims.js` 159 → 169 KB.
- **Game** (`src/32-anim.js`, `src/55-player.js`): the sprint attack (`runatk`, 0.6 s, hit at u 0.38) now plays `swR` over the
  whole body including the sword arm (`ARM_CLIPS`), with 0.1 s cross-fades in and out. `swordTime` takes the hit point as a
  parameter, so the clip's fastest blade frame lands on the run attack's own hit frame (measured u 0.36–0.39 vs hit 0.39).
  Damage, timing, speed and stamina are unchanged. `startRunAtk` exported for tests.
- **Tests:** `test/s-anim.js` 45 → 50 (clip owns body + arm at sprint speed 6.6 m/s; blade peak on the hit; feet not below the
  ground, hip drops to 0.68 m in the lunge; no NaN; back to the locomotion layer and procedural arm afterwards) — 50/50.
  New `test/s-runatkshots.js` (6 frames, `test/out/runatk-*.jpg`): checked by eye — sprint, lunge, low cut, recovery look right.
  Regressions: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-ui 7/7, s-stride 9/9, s-footik 9/9, s-perf OK (logic 0.17–0.32 ms/frame).
- Known flaw: like combo B/C, the greatsword's tip comes within a few cm of the ground at the end of the cut (one-handed source clip).

### Clip line — 2026-11-25 — merge of the two animation lines + clip foot-skate fix (feature 2)
- **Repo review:** clean tree; no open issues; open PRs #4 and #5 are earlier routine branches (IK line). Found ~120 `ccr-*` branches;
  the two longest chains were line A (IK + undead, `-ul9yx5`, 10 commits) and line B (motion clips, `-7zm4ho`, 5 commits).
  Both were merged here. Conflicts: `30-player-model.js` (heel-off root height + clip layer: both kept), `60-game.js` test exports,
  and a name clash — both lines declared a global `GAIT`; the clip layer's state is now `CGAIT` (`s-anim.js` updated).
  `-0ywtzy` (armor pass 2) was **not** merged; an attempt to reset onto line B was refused by the session's safety check, so this
  branch keeps line A's history plus line B merged on top.
- **Bug found by the merged tests:** with the clips driving the legs, the planted foot skated badly and the stride lock never engaged.
  - The Quaternius "Jog" and "Sprint" loops sweep the planted foot at ~7 and ~10 m/s on Kael's legs (they are a fast run and a
    full sprint), but the game plays them at 3.7 and 6.6 m/s at their natural cadence, so the feet slid backwards 3–7 m/s.
  - The clips plant on the heel and push off from the toes with the heel already up, but the lock only looked at the ankle, so it
    never saw a planted clip foot (its old 9/9 "pass" measured zero contact frames).
- **Fix 1 — stride-matched clip cadence** (`clipStrides`, `CLIP.sweep`, `gaitUpdate` in `src/32-anim.js`). Once at start-up each
  locomotion loop is posed every half frame on Kael's skeleton; for the lower foot's contact point (ankle or toe) the metres it
  travels back per unit of phase are stored. While a foot is on the ground, the phase now advances at `speed / sweep`, so the foot
  sweeps back exactly as fast as the body moves; in flight/swing the old cadence is kept. This gives a speed-dependent duty
  factor (at a slow jog the feet stay down longer, like a real run). Cadence: 3.7 m/s 2.14 → 1.75 steps/s, 6.6 m/s 3.0 → 3.29.
  `CLIP.match=0` restores the old behaviour.
- **Fix 2 — heel/toe-aware stride lock** (`src/32-footik.js`). Contact height = min(ankle, toe) above rest; the lock pins that
  contact point and shifts the ankle target by the pin offset (the sole keeps its orientation, so the toe stays put during
  heel-off). When contact moves from heel to toe, the anchor is handed over where the toe is drawn, so nothing jumps.
- **Measured** (flat ground, metres of contact-point slide per metre travelled): 3.7 m/s old cadence 0.82 → matched cadence 0.36
  → matched + lock **0.012**; 6.6 m/s 0.61 → 0.31 → **0.014**. Peak slide 6.9 → 1.6 m/s. Planted foot never below −1 mm.
- **Tests:** `s-stride.js` rewritten for contact-point measurement (old-vs-new cadence, lock, real contact time > 0.6 s / 0.3 s,
  no sinking) — 9/9. `s-footik.js`: the walk check now skips the first 12 frames (the preceding measurement leaves the IK off and
  it fades in over ~0.2 s; that transient was −10.7 cm with the clip idle) — 9/9. Regressions: s-anim 45/45, s-mech 47/47,
  s-loop 71/71, s-stance 11/11, s-rigfik 14/14, s-wolfik 11/11, s-wolfstride 10/10, s-crocik 14/14, s-dragonik 12/12,
  s-undead 16/16, s-ui 7/7 (6/7 on the first run: the known wall-clock "hold ATTACK" flake, passed on re-run), s-perf OK
  (logic 0.16–0.27 ms/frame). One stride screenshot checked: mid-stride pose fine, grass hides the feet.
- Not done: watched in motion by eye; crouch-walk (its contact is mostly double support) keeps the old cadence.

## Next priorities
1. **Housekeeping (needs the user):** merge `ccr-70a30f22-mbaxd5` (run 69; contains runs 1–69) into `main`, so runs stop restarting from old code. Close PRs #4/#5.
2. **Protagonist (needs the user):** sign-off on Kael's look; don't redo the armour on another branch.
3. Taming/creatures (features 4 + 5): ~~a use for hides~~ (run 62: Lena's bag/cloak/quiver; run 64: quiver + pouch drawn on Kael; open: a cloak look (hide hood or mantle over the cape), ~~Kael drawing arrows from the quiver when shooting~~ (run 65; ~~a back scabbard~~ run 66 — ~~an arm motion to sheathe/draw the sword~~ (run 67; open: the blade passes through the scabbard's side when it turns in/out (an open-sided scabbard or a longer pull would fix it), a sheathe/draw button, the bow appearing from nowhere), the scabbard worn all the time once the look is signed off (`SCAB.always`); take one arrow out of the quiver mesh, limb flex, hold-to-aim on touch), a 4th piece from wolf pelts + hides); ~~deer taming + berries + deer companion~~ (run 59); next for the deer: ~~an offering arm pose~~ (run 60; maybe a bigger/brighter berry or a look-down head turn so it reads at play distance), ~~a living alarm~~ (run 61; open: ear bones for the alarm pose (needs a resculpt), an on-screen direction arrow for scented foes off-screen, shorter notes), carrying hides/meat, then riding it as a mount; ~~Kael hunting deer~~ (run 46); wolf packs picking the lame deer of a herd (uses run 47's `deerLm`); a use for hides (Lena crafts a hunter's cloak/quiver upgrade from deer hides); wolves following blood trails / scavenging Kael's kills; tamed wolves joining hunts on command; deer taming from `yaban.html` (crouch + 3 berries; needs a berry item) and a deer companion/mount; feeding + hunger for tamed foxes; ~~fox paw terrain IK~~ (run 50); ~~fox stride lock~~ (run 51).
4. Animations: ~~deer hit flinch / limp~~ (run 47); ~~side-run twist split~~ (run 48); ~~side-run lean~~ + ~~`s-crossstep` hand-back ankle gap~~ (run 49); ~~per-step lateral weight transfer in the side-run~~ (run 53); ~~the same for the free walk~~ (run 54); ~~the pelvis shift/drop for NPC rigs~~ (run 58); NPC weight transfer on slopes/turns is unmeasured (`s-npcweight` walks straight on flat ground); a front-view look-dev shot of it; ~~very slow walk planted-foot slide~~ (run 55); ~~slow-walk cadence~~ (run 56); ~~fix `s-bossreact`~~ (run 57); ~~creep speed swing clearance~~ (run 57); creep: CREEP plants by clip-foot speed, so a creep on a slope or while turning is unmeasured; a guard against `__G` export drift (tests reading names that a later run dropped from the export); make `s-sidestep`'s weight-shift / jitter checks deterministic; seed `s-deer`'s herd-flight check (flaky in run 60); wind for Kael's fur mantle (needs mantle bones + resculpt). Fox: ~~cadence~~ (run 63: measured, the walk paws agree and the calibration matches) and ~~the gallop ground dip~~ (run 63: contact floor); ~~wolves/deer: the same 'lowest paw vs contact height' check in their gallops~~ (run 64: no sinking, `s-gallopfloor`); ~~deer stride lock~~ (run 52); deer: hoof roll on re-steps.
5. Android: real-phone FPS per quality tier; separate toggles for grass, shadows, draw distance; HUD editor; manual bow aim on touch.
6. GLB: Snake Priestess on the gwyndolin skeleton. Creatures: spider, golem.

## Earlier run logs (kept from the merged lines)

### Line A — IK / foot locking (`-6tptvk` … `-7jixlx`), runs 1–10, 2026-11-17 … 2026-11-30

#### Run 1 — 2026-11-17
- Created this file. The game's own detailed log stays in `ay-kiliccisi/PROGRESS.md`.
- **Feature 2 (animations): terrain foot IK for the hero** (`ay-kiliccisi/src/32-footik.js`).
  - Each ankle follows the ground height under it. The pelvis drops to the lower foot, and a two-bone leg IK bends the knee forward.
  - Planted soles tilt to the slope normal, clamped to 0.4 rad. A foot in its swing phase isn't tilted.
  - The IK fades out smoothly in the air, lying down, rolling, during takedowns, when pinned and when swimming.
  - `armIK` was generalised into a reusable `limbIK` (no change in arm behaviour).
  - Measured on a 0.45-gradient slope: with IK off, the feet are −6.8 cm (sunk) and +6.9 cm (floating), and soles are 0.42–0.50 rad off the slope. With IK on: +0.1 cm on both feet, 0.02–0.10 rad.
  - New test `ay-kiliccisi/test/s-footik.js`: 9/9 pass.
- Why feature 1 was skipped: the hero model already exists in the game, and the requested armor redesign has no brief, so it isn't a good fit for an unattended run.

#### Run 2 — 2026-11-17
- Earlier routine runs each branched from `main`, so their work never chained: terrain foot IK was built about four times on separate `ccr-*` branches. This run merged the latest one (`ccr-70a30f22-6tptvk`, run 1 above) into this branch and continued from there. **The `ccr-*` branches are not merged into `main`; someone needs to merge this branch for the work to accumulate.**
- **Feature 2 (animations): stride foot locking, so the hero's feet no longer skate.**
  - Diagnosis: the sine thigh swing plus a slow pose filter (lag of about 0.35 rad) put the foot on the ground while it was still moving forward at 10–16 m/s (33 m/s when sprinting).
  - Gait (`src/55-player.js`): in stance the thigh sweeps back linearly, and the stride length matches the distance-based phase rate, so the planted foot moves at body speed. The swing knee is solved analytically for the foot clearance it needs. The back foot rolls onto its toes (heel-off, `heelB` in `src/30-player-model.js`), so the swinging leg can pass through. Once the walk has settled, the pose filter is bypassed.
  - Lock (`src/32-footik.js`): a foot that touches down and has slowed down is pinned at its world spot. Leg IK holds it there until the heel lifts or the leg would overstretch. A foot still sweeping fast gets a few cm of clearance instead of scraping. Re-planting starts from where the foot is drawn, so it doesn't pop.
  - Measured on flat ground, as metres of foot slide per metre travelled: walk 0.93 → 0.074 (peak foot speed 16 → 2.3 m/s), sprint 0.90 → 0.032. Leg reach ≤ 0.998, and movement speed is unchanged.
  - New test `ay-kiliccisi/test/s-stride.js`: 9/9 pass. Regressions: `s-footik` 9/9, `s-mech` 47/47, `s-perf` OK.
  - `s-loop`: 4 of 6 runs passed 71/71. The other 2 each failed one different, unrelated test (Kırık Diş stomp jump, Gölge Adımı dash distance). The old build passed 3/3, so treat this as possible load-related flakiness and keep an eye on it.
  - Toggles for comparison: `GAIT.lin=0` restores the old sine gait, `FIK.lock=0` turns off locking.

#### Run 3 — 2026-11-17
- **Merged the two parallel routine lines into this branch**: the animation line (`-7ynivm`: foot IK + stride locking) and the undead line (`-soup7a` → `-7qxv18`: skeleton warriors + skeleton archers, bone-rattle sfx). Only the two PROGRESS files conflicted; the build was regenerated. Their run logs are kept in `ay-kiliccisi/PROGRESS.md` (sessions 8, 8b, 9). **Next runs should start from this branch (`ccr-70a30f22-d98vgz`), not from `main`.**
- **Feature 2 (animations): terrain foot IK for all humanoid rigs** (`rigFootIK` in `ay-kiliccisi/src/45-rig.js`).
  - One extra FK pass finds where each ankle lands. Each ankle is moved by the ground height under it (relative to the ground under the root), and the pelvis drops to the lower foot.
  - An analytic two-bone solve in the hip's sagittal plane re-bends the thigh and knee. Thigh and shin lengths come from the bone offsets, so it works for any `humanDef`-style rig, including Veyra's 20-bone rig. The foot keeps its pose pitch and tilts with the slope along the facing direction (≤0.35 rad), easing off as the foot lifts.
  - Wired into `drawGobs` (goblins, big goblins, goblin archers, skeletons), `drawNpcs` (villagers, merchants, guards) and `drawVeyra`. It only runs within 45 m (`RFIK.dist`). It's skipped while lying, dead, rising from the ground or reforming, and for Veyra when chained or downed. `RFIK.on=0` turns it off for comparison.
  - Measured side-on to a 0.42 slope, as the worst ankle error: villager 4.0 cm → 0.1 cm, guard 4.6 → 0.1, goblin 2.9 → 0.0, skeleton 3.7 → 0.1, big goblin 10.5 → 0.1. No foot sinks during a full walk cycle uphill or downhill. Flat ground is unchanged (bit-identical pose).
  - Cost: village draw prep 1.88 → 2.06 ms per frame on this CPU (`s-perf`).
  - New test `ay-kiliccisi/test/s-rigfik.js`: 14/14 pass. Regressions: `s-mech` 47/47, `s-loop` 71/71, `s-undead` 16/16, `s-footik` 9/9, `s-stride` 9/9, `s-perf` OK.
  - Caveat: the downhill leg reaches 99.9 % extension on steep slopes, so the knee looks straight there; the pelvis drop isn't limited by leg reach yet.

#### Run 4 — 2026-11-17
- Started from `ccr-70a30f22-d98vgz` (run 3), fast-forwarded into `ccr-70a30f22-ijomsl`. The parallel armor-redesign branches (`-kpnltt`, `-xztvch`, `-lsmbh1`, `-2ak8ow`, `-wx041a`) are still a separate line and were not merged.
- **Feature 2 (animations): wolves stand properly on slopes** (`wolfGround` + `WFIK` in `ay-kiliccisi/src/40-wolves.js`).
  - Before: the wolf body stayed level whatever the ground did, and each leg aimed at the ground under its hip. On a 0.42 slope the downhill paws hung up to 13 cm in the air (uphill facing) or 7 cm (downhill facing).
  - Now the body pitches to match the ground under the front and back paws (clamped to 0.55 rad, nose up uphill, nose down downhill). If a leg would still have to stretch past 96 % of its length, the body sinks (at most 22 cm). Each paw aims at the ground under the paw's own stride position, and leg angles take the body pitch into account. Everything is smoothed per wolf. It's off in the air, when dead, pinning the player or ridden. `WFIK.on=0` restores the old behaviour.
  - Measured on a 0.42 slope as the worst paw error compared with flat ground: facing uphill 13.0 cm → 0.5 cm, facing downhill 6.8 → 0.6 cm, side slope 0.3 → 0.5 cm (already fine before). No paw sinks while trotting across the slope (worst −0.5 cm). Flat ground is unchanged.
  - New test `ay-kiliccisi/test/s-wolfik.js`: 11/11 pass. Regressions: `s-mech` 47/47, `s-loop` 71/71, `s-rigfik` 14/14, `s-undead` 16/16, `s-perf` OK (village draw prep 2.24 ms per frame).
  - Not checked by eye: in the test screenshot, tall grass hides the paws.

#### Run 5 — 2026-11-17
- Started from `ccr-70a30f22-ijomsl` (run 4), fast-forwarded into `ccr-70a30f22-kbldj4`. No uncommitted changes; the armor-redesign branches are still a separate, unmerged line.
- **Feature 2 (animations): crocodiles fit the terrain** (`crocFit` + `CFIK` in `ay-kiliccisi/src/48-croc.js`).
  - Before: the 3.5 m croc body was a rigid level plank at the height of the ground under its centre. On a 0.33 slope facing uphill the head sank 7.5 cm into the bank while the tail hung 37–56 cm in the air; facing downhill the tail tip was 44 cm underground. Feet were off by up to 37 cm.
  - Now the root pitches and rolls with the ground under the shoulders/hips and both sides (≤0.5 / 0.4 rad). The neck and the three tail segments are then bent one at a time (≤0.45 rad each) so the next joint keeps its rest height above the ground. Each leg rotates its upper bone up/down (splay, ≤0.7 rad) with the lower bone counter-rotated, three Newton steps, until the foot is back at its flat-ground height above the ground under the foot. Everything is smoothed per croc.
  - Off when the croc floats in water, when dead (death roll), or beyond 60 m. `CFIK.on=0` restores the old rigid body.
  - Measured on a 0.33 slope, worst foot error vs flat ground: uphill 24.8 → 1.3 cm, downhill 31.5 → 1.1 cm, side slope 32.5 → 0.4 cm, diagonal 37.5 → 1.3 cm. Head/tail joints now stay 26–33 cm above the ground (rest is ~28–33 cm) in all four directions. No foot sinks while crawling (worst −0.3 cm). Cost ≈ 0.03 ms per frame for a nearby croc.
  - New test `ay-kiliccisi/test/s-crocik.js`: 14/14 pass. Regressions: `s-mech` 47/47 (crocodile tests included), `s-loop` 71/71, `s-rigfik` 14/14, `s-wolfik` 11/11, `s-perf` OK (swamp draw prep 0.87 ms per frame).
  - Not checked by eye: tall grass hides the feet in the test screenshots; the body roll on the side slope is visible.

#### Run 6 — 2026-11-17
- Started from `ccr-70a30f22-kbldj4` (run 5), fast-forwarded into `ccr-70a30f22-0ea3zi`. No uncommitted changes, no open issues checked beyond git (no `gh`). `main` is fully contained in this line. A separate non-routine branch `claude/player-character-animal-system-vahlxx` (V20 combat engine, stages 1–2) is ahead of `main` and was **not** merged.
- **Feature 2 (animations): wolf paw gait + stride locking** (`WGAIT`, `wolfPaw`, `wolfRate` in `ay-kiliccisi/src/40-wolves.js`).
  - Before: each paw swung on a sine (±0.14 walk / ±0.26 run) at a phase rate unrelated to the stride, so planted paws slid forward at 0.4–1× body speed. Circling wolves strafe sideways while the legs only swung front-to-back, so paws skated sideways at full speed.
  - Gait: phase advances with distance (walk 8.5 rad/m, run 3.6 rad/m, ×1.2 when side-stepping). Each paw is on the ground for a duty fraction (walk 0.6, run 0.25) and sweeps back linearly by exactly the distance the body covers (A = d·π / (r·scale)); swing is a smoothstep return with a sine lift. The stride follows the actual direction of travel (smoothed), so a circling wolf steps sideways; the lateral part is reached by rolling the leg at the hip (≤0.55 rad). Running wolves carry the body 4 cm lower and bob less, so the stride fits the leg length.
  - Lock: on touchdown the paw's world spot is pinned and held by the leg solve until the paw lifts. If the leg would over-stretch (turns) the paw is released with a short decaying offset and a small lift (a quick re-step instead of a pop). Teleports/respawns drop the lock outright.
  - Measured on flat ground, metres of planted-paw slide per metre travelled (per paw): walk 2 m/s 0.336 → 0.053, gallop 6.6 m/s 0.18 → 0.03, walking while turning 1.2 rad/s 0.369 → 0.056, side-stepping (circle) 0.573 → 0.049. Leg reach stays within its length. `WFIK.lock=0` restores the old sine gait.
  - New test `ay-kiliccisi/test/s-wolfstride.js`: 10/10 pass. Regressions: `s-wolfik` 11/11, `s-mech` 47/47, `s-loop` 71/71, `s-rigfik` 14/14, `s-perf` OK (village draw prep 2.15 ms per frame).
  - Checked one screenshot of a mid-stride wolf; the gait wasn't watched in motion by eye.

#### Run 7 — 2026-11-17
- Started from `ccr-70a30f22-0ea3zi` (run 6), fast-forwarded into `ccr-70a30f22-ul9yx5`. No uncommitted changes. Note: the later runs `-djto1n` (armor pass) and `-sinuc0` (hero foot IK, a duplicate of run 1) branched from `main` again and were **not** merged — the same restart problem as before.
- **Feature 2 (animations): the dragon stands properly on slopes** (`dFit`, `dLimbIK`, `DFIK` in `ay-kiliccisi/src/49-dragon.js`).
  - Before: the dragon (submitted Tarisland GLB, 150+ bones, its own clips) was drawn as a rigid level body at the ground height under its centre. On a 0.23 slope the limbs were off by 0.40–1.12 m (paws floating in the air or buried in the hillside).
  - Now, after the clip is sampled: the ground under the two hind feet and the two front hands gives a body pitch and roll (≤0.4 / 0.3 rad); the body sinks (≤0.7 m) if a limb would still have to reach down; then each limb gets an analytic two-bone IK applied straight to the bone world matrices (thigh → calf+horselink → foot, upper arm → forearm → hand), so each limb end keeps its animated height above the ground under it. Feet and hands keep their animated orientation. Skin matrices are now built after the fit (`dSkinMats`), so hit points, the mouth (fire breath) and the mesh all use the fitted pose.
  - The fit fades out as the pelvis rises (take-off, hover, breath, landing) and per limb when a limb is lifted high (claw swipe), and is off when dead or beyond 90 m. Smoothing is frame-rate independent. `DFIK.on=0` restores the old rigid body.
  - Measured on a 0.23 slope, worst limb-end error vs flat ground: facing uphill 0.44 → 0.008 m, downhill 1.12 → 0.008 m, side slope 0.78 → 0.008 m, diagonal 0.41 → 0.008 m. Limb reach ≤ 90 %. No limb sinks in the walk clip on the slope. Flat ground unchanged (±1 cm). Cost ≈ 0.02 ms per frame extra.
  - New test `ay-kiliccisi/test/s-dragonik.js`: 12/12 pass. Regressions: `s-mech` 47/47 (dragon pattern test included), `s-loop` 71/71, `s-wolfik` 11/11, `s-crocik` 14/14, `s-perf` OK (dragon area draw prep 1.88 ms per frame).
  - Checked by eye: one screenshot pair (fit on/off) — with the fit on, the downhill front claw reaches the ground; trees partly hide the body.

#### Run 8 — 2026-11-30
- Started from `ccr-70a30f22-ul9yx5` (run 7, open PR #5), fast-forwarded into `ccr-70a30f22-wwnslf`. No uncommitted changes. Open PRs #4 and #5 are earlier routine runs; #5 contains all of #4. Neither is merged into `main`.
- **Feature 2 (animations): stride gait for all humanoid rigs** (`RGAIT`, `strideGait`, `rigStep`, `strideCyc` in `ay-kiliccisi/src/45-rig.js`; wired into `47-npcs.js`, `46-goblins.js`, `57-veyra.js`).
  - Before: the shared `gaitPose` swung thighs on a sine at a fixed phase rate per entity (4.2–4.6 rad/s per m/s), unrelated to leg length or stride. Feet slid along the ground (0.16–0.90 m of slide per metre walked), and the lower foot floated up to 17 cm (big goblin) or 23 cm (Veyra running) above the ground.
  - Phase now advances with the distance actually moved (`rigStep`). The cycle length is 1.5× leg length when walking and 3.2× when running. Each foot is on the ground for a duty fraction (0.6 walking, 0.36 running) and sweeps back by exactly the distance the body covers. The swing is a smoothstep return with a sine lift. Thigh and knee come from an analytic two-bone solve. The foot stays level. The pelvis drops just enough for the stance foot to reach the ground, blending in and out at the ends of the swing so it never jumps. Arms and spine still come from `gaitPose`. Goblins now use this pelvis bob (it was computed but ignored before). Terrain foot IK (`rigFootIK`) runs on top as before.
  - Measured on flat ground in a straight line, planted-foot slide per metre (old → new): villager 0.23 → 0, guard 0.27 → 0, goblin walk 0.90 → 0, goblin run 0.14 → 0.02, skeleton 0.78 → 0, big goblin 0.16 → 0, Veyra walk 0.56 → 0, Veyra run 0.06 → 0.005. The lower foot stays within ±1 cm of the ground, and leg reach stays ≤ 0.999.
  - New test `ay-kiliccisi/test/s-npcstride.js`: 17/17 pass. One in-game screenshot of a guard mid-stride was checked by eye. Grass hides the feet, but the stride pose looks natural.
  - Limits: there's no world-space foot lock for NPCs yet (unlike the hero and wolves), so turning on the spot, speed changes and being pushed can still slide a little. Cadence follows from leg length, so goblins take quick, short steps (about 2.3 cycles/s at 1.5 m/s).
  - Regressions: `s-rigfik` 14/14, `s-undead` 16/16, `s-mech` 47/47, `s-loop` 71/71, `s-perf` OK (village draw prep 2.36 ms per frame, was 2.15–2.24 ms).

#### Run 9 — 2026-11-30
- Started from `ccr-70a30f22-wwnslf` (run 8), fast-forwarded into `ccr-70a30f22-1gmszg`. No uncommitted changes. Open PRs #4 and #5 are still unmerged. About 150 `ccr-*` branches exist; many of the ones started from `main` redo the same armor pass or the hero's foot IK (for example `-rxd8oy`, `-3snd2k`, `-nrze10`, `-pelwdk`, `-5n7dyf`, `-wkbmds`, `-b0v9dw`). None of them were merged.
- **Feature 2 (animations): world-space foot lock for humanoid rigs** (`RLOCK`, `rigLockOffsets` and the lateral leg solve in `rigFootIK`, all in `ay-kiliccisi/src/45-rig.js`).
  - Before: the stride gait only stopped sliding in a straight line. Turning on the spot rotated both feet around the body (0.13–0.21 m of slide per radian). Walking a curve slid 0.15–0.17 m per metre. Goblins circling the player and big goblins side-stepping slid 1.4–1.5 m per metre, because the legs only swing front to back. A shove dragged the feet with the body (0.28 m).
  - `strideGait` now marks each foot as planted or swinging (standing means both are planted), and `humanPose` passes this on as `rot.st`. When the entity is passed to `rigFootIK`, a planted ankle is pinned at the world spot where it touched down. The leg is then solved in 3D: the knee comes from the full hip-to-ankle distance, the hip roll from the sideways offset, and the hip pitch from the rest. The foot keeps its level and its slope tilt. If a pinned foot sits too far from the hip, the pelvis drops (at most 14 cm) so the leg still reaches it.
  - Release: drift is measured as distance from the posed spot divided by 0.2 m, or twist since touchdown divided by 0.5 rad (doubled while walking, since the stance ends by itself). When drift passes 1, the foot re-steps: the offset eases out over 0.22 s with an 8 cm lift. Only one foot re-steps at a time, unless drift passes 1.7 or the leg can't reach. Teleports and gaps longer than 0.3 s drop the locks.
  - Enabled for villagers, merchants and guards (all states), for goblins, big goblins, archers and skeletons in locomotion states only (`GOB_LOCK`: idle, alert, chase, circle, patrol, wander, return, aim), and for Veyra except during slash, burst and dodge or a forced pose. Attack and reaction poses keep their authored legs. `RLOCK.on=0` turns the lock off.
  - Measured as planted-foot slide outside re-steps, old → new. Turning in place at 1.6 rad/s: villager 0.184 → 0 m/rad, guard 0.211 → 0, goblin 0.129 → 0, Veyra 0.164 → 0, with about 18 re-steps (8–11 cm lift) over 4.8 rad. Curve walk at 0.9 rad/s: villager 0.165 → 0 m/m, skeleton 0.149 → 0, with no extra steps. Strafing: goblin 1.424 → 0 m/m (23 re-steps over 7.5 m), big goblin 1.504 → 0. A 13 cm shove: 0.28 → 0 m. Walking straight is unchanged: 0 slide, 0 extra steps. Leg reach stays at most 0.999 and no NaNs appear.
  - New test `ay-kiliccisi/test/s-npclock.js`: 21/21 pass. Regressions: `s-npcstride` 17/17, `s-rigfik` 14/14, `s-undead` 16/16, `s-mech` 47/47, `s-loop` 71/71, `s-footik` 9/9, `s-stride` 9/9, `s-wolfstride` 10/10. In `s-perf`, village draw prep was 2.19 ms per frame with the lock and 1.86 ms on the same machine without it.
  - Checked by eye: one screenshot of a villager mid-stride in the village. The turn-in-place re-steps weren't watched in motion.
  - Limits: a pinned foot doesn't rotate with the body (no hip yaw), so it keeps pointing the old way until it re-steps. The lock is horizontal only; heights still come from the terrain IK.

#### Run 10 — 2026-11-30
- Started from `ccr-70a30f22-1gmszg` (run 9), fast-forwarded into `ccr-70a30f22-7jixlx`. No uncommitted changes. PRs #4 and #5 are still open and unmerged, and `main` still lacks runs 1–9. More branches started from `main` since run 9 (about 160 `ccr-*` now), and most of them redo the same armor pass. None were merged.
- **Feature 2 (animations): the hero's feet stay planted outside the walk/run cycle** (`PLANT`, `plantState` in `ay-kiliccisi/src/32-footik.js`; `CGAIT`, `crouchLeg` in `ay-kiliccisi/src/55-player.js`; one small `e.soft` option in `rigLockOffsets`, `ay-kiliccisi/src/45-rig.js`).
  - Before: the run-2 stride lock only worked while walking or running. Turning in place swept both feet around the body (0.28 m of slide per radian). Guarding while side-stepping dragged the feet sideways (1.0 m per metre). Crouch-walk used a sine swing whose foot only covered 0.19 m per step while the body moved 0.60 m, so the feet skated (0.99 m per metre).
  - Plant lock: when the hero is standing, guarding, parrying, charging a heavy attack or crouching, each foot the pose marks as planted is pinned at its world spot. It reuses the NPC lock from run 9. If a pinned foot drifts more than 0.2 m from the posed spot, or the body has turned 0.5 rad over it, it re-steps one foot at a time, easing out over 0.22 s with an 8 cm lift. A pinned foot now also keeps its world yaw (clamped to ±0.7 rad) until it re-steps, so it no longer turns with the body. `e.soft` makes the release at the start of a swing ease out too instead of snapping (this is hero-only; NPC behaviour is unchanged). The walk/run lock steps aside while the plant lock is active, and the two cross-fade.
  - Crouch-walk gait: a two-bone leg IK in the pelvis plane. In stance the ankle moves back in a straight line by exactly the distance the body covers (π / rate = 0.60 m). In swing it returns on a smoothstep with a 9 cm sine lift. The foot range in body space went from 0.19 m to 0.604 m. Cadence is 1.6 cycles/s at 1.9 m/s. Crouch speed is unchanged. `CGAIT.on=0` restores the old sine crouch, `PLANT.on=0` turns the lock off.
  - Measured on flat ground, as planted-foot slide (contact = less than 3 cm above the ground, which includes the low ends of re-steps): turning in place at 1.6 rad/s 0.276 → 0.024 m/rad (13 re-steps over 5.3 rad); crouch-walk 0.986 (old sine) → 0.197 (new gait only) → 0.076 m/m (gait + lock); guard side-step 0.995 → 0.091 m/m (9 re-steps over 5 m); normal walk unchanged at 0.081. The foot's world yaw stays fixed (0.000 rad) while the body turns 0.2 rad over it. The worst planted-foot jump in one frame across idle → walk → idle → turn → crouch-walk → crouch-idle → guard-strafe → idle is 2.5 cm. Leg reach ≤ 0.998, no NaN, movement speed unchanged.
  - New test `ay-kiliccisi/test/s-turnlock.js`: 11/11 pass. Regressions: `s-stride` 9/9, `s-footik` 9/9, `s-npclock` 21/21, `s-rigfik` 14/14, `s-mech` 47/47, `s-stance` 11/11, `s-assn` 5/5, `s-loop` 71/71, `s-perf` OK (village draw prep 1.76 ms per frame). `s-ui` is flaky: it passed 7/7 once and failed 1–2 tests on other runs (charge→heavy timing, jump, save). It fails the same way on the build **without** this change (6/7 and 5/7), so it's a timing problem in the test, not a regression.
  - Checked by eye: one screenshot of a mid-stride crouch-walk (`test/out/crouch-stride.jpg`). The pose looks like a low sneaking lunge. The back knee comes close to the ground at the end of stance. Re-steps weren't watched in motion.
  - Limits: the hero's attack, dodge and heavy-attack poses still keep their authored legs (no lock). A re-step lands where the pose wants the foot; it doesn't predict ahead.


### Line B — motion clips (`-6z1mbm` … `-7zm4ho`), turlar 1–5, 2026-11-25

#### Tur 1 — 2026-11-25: gerçek hareket klipleri (özellik 2 + 3)
- `tools/anim/import_clips.mjs`: three.js olmadan GLB okuyucu; `assets/models/hero_anims1.glb` (Quaternius Universal Animation Library, CC0)
  içinden 6 döngüyü (Idle, Walk, Jog, Sprint, Crouch Idle, Crouch Walk) 30 fps örnekler, T-pozdan dünya-uzayı fark dönüşü
  olarak Kael'in 58 kemikli iskeletine aktarır (22 kemik eşlenir; kılıç tutan sağ kol hariç 18'i oyunda sürülür).
  Her döngü sol ayak öndeyken başlayacak şekilde hizalanır; zemindeki ayaktan doğal hızı ölçülür. Çıktı `data/anims.js` (73 KB, int16).
- `src/32-anim.js`: klip katmanı. Hıza göre bekle→yürü→koş→depar (ve çömel-bekle→çömel-yürü) harmanlama, ortak adım fazı
  (bacaklar harmanlamada çaprazlanmaz), her klip kendi temposunda oynar. Kılıç kolu (sağ kol) prosedürel kalır, IK bozulmaz.
  Kaynak iskelet farkı için en alttaki ayak her karede zemine oturtulur. Saldırı/kaçınma vb. durumlarda katman yumuşakça kapanır.
- `test/s-anim.js` (11 test): klipler yüklü, durum→klip eşleşmesi, adım uzunluğu, faz ilerlemesi, ayak zeminde, çömelme kalça
  yüksekliği, saldırıda katmanın kapanması, NaN yok — 11/11.
- Regresyon: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-ui 7/7 (s-ui'deki iki zamanlama testi değişiklik öncesi sürümde de
  ara sıra düşüyor: gerçek saat ile ölçüyorlar, yazılımsal WebGL'de kararsız). Performans değişmedi (s-perf, kare başı <0,3 ms mantık).
- Oyun içi lisans listesine Quaternius (CC0) eklendi.

#### Tur 2 — 2026-11-25: eylem klipleri — zıplama, iniş, darbe (özellik 2 + 3)
- **Dal sorunu bulundu:** önceki zamanlanmış turların her biri `main`'den ayrı bir `ccr-…` dalı açıp tek commit itti ve hiçbiri
  birleştirilmedi; bu yüzden ilerleme birikmedi (ör. ayak IK'sı 4 ayrı dalda, zırh yeniden tasarımı 6+ dalda tekrar yapıldı).
  Bu tur, tur 1'in dalını (`ccr-70a30f22-6z1mbm`) kendi dalına birleştirip onun üstüne kurdu. Kalıcı çözüm: turların dallarını `main`'e birleştirmek.
- `tools/anim/import_clips.mjs`: `hero_anims1.glb`'den 4 tek seferlik klip daha: `Jump_Start`, `Jump_Loop`, `Jump_Land`, `Hit_Chest`.
  Tek seferlik klipler faz hizalamasına sokulmuyor. İçe aktarım sırasında kalça/ayak yükseklik profili yazdırılıyor (klip adlarının
  gerçek içeriğini görmek için: `Jump_Start` = çömel→kalk→bacak topla, `Jump_Loop` = havada toplu duruş, `Jump_Land` = derin diz kırma).
  `data/anims.js` 73 → 111 KB.
- `src/32-anim.js`: normalize zamanla oynatılan eylem klipleri (`ACTION_CLIP`). Zıplama: ayakların yerden kesildiği kareden (0,1 sn)
  başlayan kalkış, 0,4–0,6 sn'de havada döngüye geçiş. İniş: `Jump_Land`'in ilk 0,45 sn'si kısa iniş durumuna sığdırılıyor
  (zıplayarak saldırı inişi prosedürel kalıyor). Darbe: `Hit_Chest` 0,38 sn sendeleme süresine yayılıyor. Kılıç kolu yine prosedürel.
  Eylem kliplerine giriş/çıkış ~0,1 sn çapraz geçişle (`gaitBlend`), artık kliplerden yürümeye geçişte ani sıçrama yok;
  yürüme/koşu harmanlaması eskisi gibi anlık.
- `test/s-anim.js`: 11 → 19 test (kalkış klibi, havada döngü, zıplarken ayak zemine gömülmüyor, inişte kalça alçalıyor,
  inişten/darbeden sonra yürüme katmanına dönüş, NaN yok) — 19/19. Ekran görüntüleriyle havadaki toplu duruş ve darbe geri
  çekilmesi gözle kontrol edildi.
- Regresyon: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-ui 7/7 (bir koşuda 6/7: bilinen gerçek-saat zamanlama testi
  «SALDIR basılı tut», yeniden koşuda geçti; değişiklikle ilgisi yok).

#### Tur 3 — 2026-11-25: ileri kaçınma = gerçek takla klibi (özellik 2 + 3)
- Bu dal (`ccr-70a30f22-18esij`) tur 2'nin dalını (`ccr-70a30f22-lafz5x`, tur 1+2) birleştirip üstüne kurdu.
- `tools/anim/import_clips.mjs`: `hero_anims1.glb`'den `Roll` (1,47 sn) tek seferlik klip olarak eklendi. Profil: 0,04 sn çömelme →
  dalış (kalça 1,37 m) → sırt üstü yuvarlanma (kalça 0,06 m) → ~1,1 sn'de ayakta. `data/anims.js` 111 → 121 KB.
- `src/32-anim.js`: ileri kaçınmada (`dodgeKind==='fwd'`) `Roll`'un 0,04–1,1 sn arası kaçınma süresine (0,56 sn) yumuşak zamanla sığdırılıyor.
  Gövdenin ters dönüşü artık klipteki kalça dönüşünden geliyor; eski model matrisi dönüşü (`P.spin`) klip yoksa yedek olarak kalıyor.
  Takla sırasında «en alttaki ayağı zemine oturt» düzeltmesi kapalı (ayaklar havada); gövdenin zemine gömülmemesini
  `playerMatrix`'in yatık durum açıklık kontrolü sağlıyor. Kılıç kolu yine prosedürel; girişte/çıkışta ~0,1 sn çapraz geçiş.
- `test/s-anim.js`: 19 → 25 test (takla klibi seçiliyor ve model dönüşü kapalı, kalça başın 61 cm üstüne çıkıyor = gerçek ters dönüş,
  kalça yere iniyor, baş/gövde zemine gömülmüyor, sonra ayakta yürüme katmanına dönüş, NaN yok) — 25/25.
  `test/s-rollshots.js`: taklanın 5 karelik ekran görüntüsü (`test/out/roll-*.jpg`); dalış, omuz üstü yuvarlanma, kalkış gözle kontrol edildi.
- Regresyon: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-perf değişmedi (mantık ≤0,44 ms/kare). s-ui 6/7: «SALDIR basılı tut»
  testi bu turda iki kez düştü; değişiklik geri alınmış sürümde de aynı şekilde düşüyor (gerçek saatle 2,5 sn basılı tutunca yükleme
  kendiliğinden ağır saldırıya dönüyor) → var olan, bu değişiklikle ilgisiz kararsız test.

#### Tur 4 — 2026-11-25: hafif kombo = gerçek kılıç klipleri (özellik 2 + 3)
- Bu dal (`ccr-70a30f22-j9phxd`) tur 3'ün dalını (`ccr-70a30f22-18esij`, tur 1+2+3) birleştirip üstüne kurdu.
- `tools/anim/import_clips.mjs` artık iki kaynak okuyor: `hero_anims1.glb` ve `hero_anims2.glb`. İkincisinden 3 tek seferlik klip alındı:
  - `Sword_Regular_A`: sağdan sola kesik, sol ayak geri atılıyor, derin hamle duruşu.
  - `Sword_Regular_B`: o hamleden ters kesik.
  - `Sword_Regular_C`: dönerek sıçrayıp tepeden indirilen bitiriş.
  Eski 11 klip bayt bayt aynı kaldı. `data/anims.js` 121 → 142 KB. `PROFZ=1` ile çalıştırınca kliplerin sağ el hızı, ayak/kalça yerleşimi ve kalça dönüşü yazdırılıyor; vuruş anları buradan ölçüldü (A 0,25 sn, B 0,27 sn, C 0,66 sn).
- `src/32-anim.js`: saldırı durumunda duruşun kombo pozu klibi seçiyor (poz 0 → A, 1 → B, 2 → C; yani her duruşun kendi sırası korunuyor).
  - Klip zamanı bükülüyor: klibin en hızlı kılıç karesi oyunun vuruş anına (u≈0,36–0,4) denk geliyor, ardından savuruşun devamı geliyor. Saldırı süreleri ve hasar zamanlaması değişmedi.
  - C'nin ilk 0,3 sn'si atlanıyor; dönüşün son kısmı ve tepeden vuruş oynuyor.
  - Bu kliplerde sağ kol (kılıç kolu) da klipten geliyor. Bunun için kol kemikleri ayrı harmanlanıyor: yalnızca kılıç kliplerinin payı kadar (`CLIP.armW`), geri kalanı yine prosedürel. Böylece yürüme, zıplama vb. kliplerde kılıç kolu eskisi gibi.
  - C'nin havadaki kısmında «en alttaki ayağı zemine oturt» düzeltmesi kapalı.
- `src/55-player.js`: saldırı pozu artık `clipW` veriyor. İlk denemede bu eksikti ve klip hiç görünmüyordu; test bunu yakaladı.
- `test/s-anim.js`: 25 → 38 test. Yeni testler:
  - saldırıda kılıç klibi gövdeyi ve kolu sürüyor;
  - her kombo pozu doğru klibi seçiyor;
  - elin en hızlı anı vuruş penceresinde (u 0,36; el 31–46 m/s);
  - ayaklar zemine gömülmüyor, kalça hamlede 0,67–0,73 m'ye iniyor (ayakta 1,07 m);
  - NaN yok;
  - saldırıdan sonra yürüme katmanına dönülüyor ve kol yine prosedürel.
  Sonuç 38/38. `test/s-swordshots.js` 3 vuruşun 4'er karesini çekiyor (`test/out/sword-*.jpg`); gözle kontrol edildi.
- Regresyon: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-ui 7/7. s-perf'te mantık kare başına 0,11–0,26 ms, öncekiyle aynı düzeyde.
- Bilinen kusurlar:
  - Klipler tek elli kılıç için yapılmış. Kael'in dev kılıcı B'nin derin hamlesinde ve C'nin sonunda bıçak ucuyla zemine çok yaklaşıyor, yer yer zemine giriyor.
  - A'nın savuruş devamında kılıç başın arkasında dik kalıyor.
  - Ağır saldırı ve iki elli tutuş hâlâ prosedürel.

#### Tur 5 — 2026-11-25: ölüm = gerçek düşme klibi (özellik 2 + 3)
- Bu dal (`ccr-70a30f22-7zm4ho`) tur 4'ün dalını (`ccr-70a30f22-j9phxd`, tur 1+2+3+4) hızlı ileri sararak aldı ve üstüne kurdu.
- `tools/anim/import_clips.mjs`: `hero_anims1.glb`'den `Death01` (2,4 sn) tek seferlik klip olarak eklendi. Profil: sendeleme →
  0,6 sn'de dizler çöküyor (kalça 0,59 m) → 0,93 sn'de sırt üstü yerde (kalça 6 cm) → bacaklar ~1,4 sn'de duruluyor.
  `PROFZ=1` teşhisi artık ölüm klibini de yazdırıyor. Eski 14 klip bayt bayt aynı. `data/anims.js` 142 → 159 KB.
  (`Sword_Attack` de incelendi: 0,40 sn'de 37 m/s yatay kesik + adım; ağır saldırı tepeden iki elli olduğu için şimdilik alınmadı.)
- `src/32-anim.js`: `dead` durumunda `Death01` gerçek zamanda (×1,1) oynuyor, 2,2 sn'den sonra son pozda duruyor. Ölüm klibi
  tüm gövdeyi, kılıç kolu dahil sürüyor (`ARM_CLIPS`); düşerken «en alttaki ayağı zemine oturt» kapalı (gövdeyi zemin üstünde
  `playerMatrix`'in yatık açıklık kontrolü tutuyor). `clipHas(k)` yardımcı fonksiyonu.
- `src/55-player.js`: `die()` ayaktayken artık `knockDown` ragdoll eğimini başlatmıyor (yoksa klipteki düşüşle model matrisi
  eğimi üst üste binip çift dönüş olurdu): `P.deathClip` işaretlenir, eğim 0, hafif geri kayma. Yere çarpma anında (0,93 sn)
  gümleme sesi ve küçük kamera sarsıntısı. Zaten yerde yatarken ölünürse eski prosedürel ragdoll sürüyor. `respawn()` işareti siliyor.
- `src/60-game.js`: test için `die`, `knockDown` dışa açık.
- `test/s-anim.js`: 38 → 45 test (klip tüm gövdeyi ve kolu sürüyor, ragdoll eğimi 0, kalça 1,06 → 0,11 m / baş 0,11 m / göğüs
  kalçanın 48 cm gerisinde = sırt üstü, baş/gövde zemine gömülmüyor, NaN yok, yeniden doğunca ayakta yürüme katmanında,
  yerdeyken ölümde prosedürel ragdoll kalıyor) — 45/45. `test/s-deathshots.js`: 6 karelik ekran görüntüsü (`test/out/death-*.jpg`);
  sendeleme, geriye devrilme ve yerde yatış gözle kontrol edildi.
- Regresyon: s-mech 47/47, s-loop 71/71 (3 ölüm/yeniden doğuş testi dahil), s-stance 11/11, s-ui 7/7; s-perf mantık 0,08–0,33 ms/kare (değişmedi).
- Bilinen kusur: yatarken pelerin gövdenin altında kalıp görünmüyor; düşerken kılıç gövdeyle birlikte savruluyor, elden bırakılmıyor.
