// node test/harness.js test/s-deertame.js  -> berry bushes (pick, chunk rebuilt without berries, regrow, carry cap), deer taming
// (crouch + hold out a berry, the deer comes in steps and eats from the hand, 3 berries -> tamed), spooking (standing up,
// sword swing resets trust), the companion (follows walk + sprint, grazes when Kael stands still, keeps away from a fight,
// wolves don't hunt it, Kael's sword skips it), the ETKİLEŞ prompts and the saved deer rejoining Kael after a reload.
// SHOTS=1 adds look-dev shots (deertame-eat, deertame-follow).
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  await G(() => { __G.GT.paused = true; });

  // ---------- berries
  const bush = await G(() => {
    const g = __G, P = g.P, all = g.TREES.filter((t) => t.berry);
    // a berry bush whose chunk is streamed in near Kael
    const t = all.find((t) => g.depthAt(t.x + 1.2, t.z) <= 0 && Math.abs(t.x) > 150 && Math.abs(t.z) > 150);
    g.tp(t.x + 1.2, t.z); const k = g.tchKey(t.x, t.z), o0 = g.TREEGEO.get(k), n0 = o0 && o0.geo.n;
    P.st = 'move'; P.crouch = false; g.SYS.berries = 0;
    const near = g.berryNear() === t, prompt = g.deerTamePrompt();
    const r = g.berryInteract(), st = P.st; if (P.useFx) { const fx = P.useFx; P.useFx = null; fx(); } P.st = 'move';
    const o1 = g.TREEGEO.get(k), n1 = o1 && o1.geo.n;
    const again = g.berryNear(); P.st = 'move';
    return { bushes: all.length, near, prompt, r, st, berries: g.SYS.berries, picked: !!t.picked, n0, n1, swapped: o0 !== o1, again: again === t, x: t.x, z: t.z, k };
  });
  log('~12 % of the scenery bushes carry berries (≥ 300)', bush.bushes >= 300, bush.bushes);
  log('ETKİLEŞ next to a berry bush: prompt, kneel, +3 berries', bush.near && /böğürtlen topla/.test(bush.prompt) && bush.r === true && bush.st === 'use' && bush.berries === 3, JSON.stringify(bush));
  log('the picked bush loses its berries (chunk rebuilt, fewer vertices) and cannot be picked again', bush.picked && bush.swapped && bush.n1 < bush.n0 && !bush.again, bush.n0 + ' → ' + bush.n1);
  const regrow = await G((b) => {
    const g = __G, t = g.TREES.find((q) => q.x === b.x && q.z === b.z); g.GT.clock += g.DTAME.regrow + 1; g.DTAME.rT = 0; g.updateDeer(1 / 60);
    const n2 = g.TREEGEO.get(b.k).geo.n; return { picked: t.picked, n2, near: g.berryNear() === t };
  }, bush);
  log('berries grow back after DTAME.regrow s', !regrow.picked && regrow.n2 === bush.n0 && regrow.near, JSON.stringify(regrow));
  const cap = await G(() => { const g = __G, P = g.P; g.SYS.berries = g.DTAME.carry; P.st = 'move'; const r = g.berryInteract(); const st = P.st; P.st = 'move'; g.SYS.berries = 0; return { r, st }; });
  log('a full pouch (20) does not pick', cap.r === true && cap.st === 'move', JSON.stringify(cap));

  // ---------- taming: put Kael 9 m from doe D, crouched, still
  await G(() => {
    const g = __G, DE = g.DEER;
    window.__flat = () => { for (let r = 0; r < 900; r += 7) for (let a = 0; a < 6.28; a += .4) { const x = 300 + Math.cos(a) * r, z = -200 + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0 || g.zoneAt(x, z) !== 'forest') continue; let ok = true; for (let k = -14; k <= 14 && ok; k += 3.5) for (let j = -14; j <= 14 && ok; j += 3.5) if (Math.abs(g.hAt(x + k, z + j) - g.hAt(x, z)) > .5 || g.depthAt(x + k, z + j) > 0) ok = false; if (ok) return [x, z]; } return null; };
    window.__setup = (d, dist) => { const f = __flat(), P = g.P; for (const m of d.herd.m) if (m !== d) { m.x = f[0] + 200; m.z = f[1] + 200; m.y = g.hAt(m.x, m.z); m.st = 'graze'; m.t = 0; m.dur = 999; }
      Object.assign(d, { x: f[0], z: f[1], y: g.hAt(f[0], f[1]), v: 0, yaw: Math.PI / 2, st: 'graze', t: 0, dur: 999, nk: DE.graze, hp: DE.gHead, thr: null, trust: d.trust || 0, legs: [{}, {}, {}, {}], lk: null });
      P.x = d.x + dist; P.z = d.z; P.y = g.hAt(P.x, P.z); P.yaw = -Math.PI / 2; P.crouch = true; P.spd = 0; P.st = 'move'; P.atk = 0; P.heavy = 0; g.CAM.tx = P.x; g.CAM.tz = P.z; };
    window.__runUse = () => { const P = g.P; if (P.useFx) { const fx = P.useFx; P.useFx = null; fx(); } P.st = 'move'; };
  });
  const pr = await G(() => {
    const g = __G, P = g.P, d = g.DHERDS[1].m[1]; __setup(d, 9); g.SYS.berries = 5;
    P.crouch = false; const r1 = g.deerInteract(), st1 = P.st, off1 = !!g.DTAME.offer; P.st = 'move';
    P.crouch = true; const pTxt = g.promptText(); g.SYS.berries = 0; const r0 = g.deerInteract(), st0 = P.st; P.st = 'move'; g.SYS.berries = 5;
    const r2 = g.deerInteract(), st2 = P.st; __runUse();
    return { r1, st1, off1, pTxt, r0, st0, r2, st2, offer: g.DTAME.offer && g.DTAME.offer.d === d, dst: d.st, crouch: P.crouch, id: d.id };
  });
  log('standing: ETKİLEŞ only tells Kael to crouch; no berries: no offer', pr.r1 && pr.st1 === 'move' && !pr.off1 && pr.r0 && pr.st0 === 'move', JSON.stringify(pr));
  log('crouched with berries: prompt, kneel, offer starts, Kael stays crouched', /geyiğe böğürtlen/.test(pr.pTxt) && pr.r2 && pr.st2 === 'use' && pr.offer && pr.dst === 'offer' && pr.crouch, pr.pTxt);

  const eat1 = await G((id) => {
    const g = __G, P = g.P, d = g.DEERS[id], st = new Set(); let steps = 0, pauses = 0, prevMv = false, minNk = 9, n = 0, minD = 99;
    for (; n < 60 * 30; n++) { g.updateDeer(1 / 60); st.add(d.st); const mv = d.v > .05; if (mv && !prevMv) steps++; if (!mv && prevMv) pauses++; prevMv = mv; const k = Math.hypot(d.x - P.x, d.z - P.z); minD = Math.min(minD, k);
      if (d.st === 'eatH' && d.t > 1.2 && !window.__tip) { const pp = g.deerPose(d, 0); window.__tip = g.mpt(pp[2], [0, -.05, .3]); } if (d.trust >= 34 && d.st === 'tlook') break; }
    const tip = window.__tip || [0, 0, 0]; window.__tip = null;
    return { st: [...st], trust: d.trust, berries: g.SYS.berries, steps, pauses, sec: +(n / 60).toFixed(1), minD: +minD.toFixed(2), vmax: d.v, muzzleToKael: +Math.hypot(tip[0] - P.x, tip[2] - P.z).toFixed(2), muzzleH: +(tip[1] - g.hAt(tip[0], tip[2])).toFixed(2), nkEat: +minNk.toFixed(2) };
  }, pr.id);
  log('the deer hesitates, comes in steps (stop-go), eats from the hand: trust 34, 1 berry used', eat1.st.includes('offer') && eat1.st.includes('eatH') && eat1.steps >= 2 && eat1.trust === 34 && eat1.berries === 4, JSON.stringify(eat1));
  log('it stops at arm\'s length (body 1.9–2.3 m from Kael), muzzle at a crouched man\'s hand (0.5–1.0 m out, 0.35–0.9 m up)', eat1.minD > 1.9 && eat1.minD < 2.3 && eat1.muzzleToKael > .5 && eat1.muzzleToKael < 1.0 && eat1.muzzleH > .35 && eat1.muzzleH < .9, eat1.minD + ' m, muzzle ' + eat1.muzzleToKael + ' m out, ' + eat1.muzzleH + ' m up');

  // stand up during the second approach -> it spooks (normal AI: alert/flee), trust kept
  const spook = await G((id) => {
    const g = __G, P = g.P, d = g.DEERS[id]; __setup(d, 9); g.deerInteract(); __runUse(); for (let i = 0; i < 60 * 2.5; i++) g.updateDeer(1 / 60);
    const was = d.st; P.crouch = false; P.spd = 1.4; for (let i = 0; i < 60; i++) g.updateDeer(1 / 60); const st = d.st, off = !!g.DTAME.offer; P.spd = 0; P.crouch = true;
    return { was, st, off, trust: d.trust };
  }, pr.id);
  log('standing up mid-approach: the deer bolts (wild AI), offer ends, trust kept', spook.was === 'offer' && (spook.st === 'flee' || spook.st === 'alert') && !spook.off && spook.trust === 34, JSON.stringify(spook));

  // sword swing at a wild deer resets its trust
  const sw = await G((id) => { const g = __G, P = g.P, d = g.DEERS[id]; __setup(d, 1.6); P.yaw = -Math.PI / 2; const n = g.deerSwing(2.2, 1); const out = { n, st: d.st, trust: d.trust }; d.trust = 34; return out; }, pr.id);
  log('a sword swing scares a wild deer and resets its trust', sw.n === 1 && sw.st === 'flee' && sw.trust === 0, JSON.stringify(sw));

  // berries 2 and 3 -> tamed
  const tame = await G((id) => {
    const g = __G, P = g.P, d = g.DEERS[id], herd = d.herd; let n = 0;
    for (let b = 0; b < 2; b++) { __setup(d, 8); g.deerInteract(); __runUse(); for (let i = 0; i < 60 * 30 && !(d.st === 'tlook' || d.tame); i++, n++) g.updateDeer(1 / 60); if (d.tame) break; }
    return { tame: d.tame, st: d.st, trust: d.trust, saved: g.SYS.deer.slice(), inHerd: herd.m.includes(d), berries: g.SYS.berries, n: g.deerTameN(), sec: +(n / 60).toFixed(1) };
  }, pr.id);
  log('two more berries: the deer is tamed, leaves its herd, saved in SYS.deer', tame.tame === 1 && tame.st === 'pet' && tame.saved.includes(pr.id) && !tame.inHerd && tame.n === 1, JSON.stringify(tame));
  const two = await G(() => { const g = __G, P = g.P, d2 = g.DHERDS[2].m[1]; __setup(d2, 8); const r = g.deerInteract(); const st = P.st; P.st = 'move'; return { r, st, offer: !!g.DTAME.offer }; });
  log('only one deer companion at a time', two.r && two.st === 'move' && !two.offer, JSON.stringify(two));

  if (process.env.SHOTS) { await G((id) => { const g = __G, d = g.DEERS[id], P = g.P; P.x = d.x + g.DTAME.stopD; P.z = d.z; P.y = g.hAt(P.x, P.z); P.yaw = -Math.PI / 2; P.crouch = true; P.spd = 0; P.st = 'move';
    // stage a hand-feeding moment for the camera, then put the companion back
    d.tame = 0; d.yaw = Math.PI / 2; d.st = 'eatH'; d.t = 0; g.DTAME.offer = { d, t: 0 }; g.SYS.berries++; g.CAM.tx = P.x; g.CAM.tz = P.z; g.foxGrass(0); g.GT.paused = false; }, pr.id);
    await page.waitForTimeout(1300); await shot('deertame-eat');
    await G((id) => { const g = __G, d = g.DEERS[id]; g.GT.paused = true; d.tame = 1; d.st = 'pet'; d.trust = 100; g.DTAME.offer = null; }, pr.id); }

  // follow: walk 30 m at 1.6 m/s, then sprint 30 m at 6 m/s; then stand still -> grazes
  const fol = await G((id) => {
    const g = __G, P = g.P, d = g.DEERS[id], f = __flat(); P.x = f[0]; P.z = f[1]; P.crouch = false; P.yaw = .4; P.st = 'move'; d.x = P.x - 3; d.z = P.z - 2; d.y = g.hAt(d.x, d.z); d.legs = [{}, {}, {}, {}]; d.lk = null;
    let worst = 0, nan = 0, gaits = new Set(), minK = 99;
    // start in front of Kael: it has to get round him to its slot behind
    d.x = P.x + Math.sin(P.yaw) * 2.5; d.z = P.z + Math.cos(P.yaw) * 2.5;
    const run = (v, sec) => { for (let i = 0; i < sec * 60; i++) { P.spd = v; P.x += Math.sin(P.yaw) * v / 60; P.z += Math.cos(P.yaw) * v / 60; g.updateDeer(1 / 60); g.deerPose(d, i / 60, 1 / 60); gaits.add(d.gait); if (!isFinite(d.x + d.yaw)) nan++; if (i > 120) worst = Math.max(worst, Math.hypot(d.x - P.x, d.z - P.z)); minK = Math.min(minK, Math.hypot(d.x - P.x, d.z - P.z)); } };
    for (let i = 0; i < 60; i++) { P.spd = 0; g.updateDeer(1 / 60); }
    run(1.6, 15); const walkWorst = worst; worst = 0; run(6, 5); const runWorst = worst; P.spd = 0; const st = new Set();
    for (let i = 0; i < 60 * 8; i++) { g.updateDeer(1 / 60); st.add(d.st); }
    return { walkWorst: +walkWorst.toFixed(1), runWorst: +runWorst.toFixed(1), endD: +Math.hypot(d.x - P.x, d.z - P.z).toFixed(1), st: [...st], gaits: [...gaits], nan, minK: +minK.toFixed(2), nk: +d.nk.toFixed(2), graze: +g.DEER.graze.toFixed(2) };
  }, pr.id);
  log('the companion keeps up: ≤ 5 m walking, ≤ 10 m sprinting, gallops to catch up, never walks through Kael (> 1.4 m)', fol.walkWorst <= 5 && fol.runWorst <= 10 && fol.gaits.includes('gallop') && fol.nan === 0 && fol.minK > 1.4, JSON.stringify(fol));
  log('Kael stands still: it settles within 4.5 m and grazes beside him', fol.endD < 4.5 && fol.st.includes('pgraze'), JSON.stringify(fol));

  // fights: an awake goblin near Kael -> the deer moves away to the far side; wolves don't pick it; Kael's swing skips it
  const fight = await G((id) => {
    const g = __G, P = g.P, d = g.DEERS[id], gob = g.GOBS.find((o) => !o.dead && !o.big); const sv = { x: gob.x, z: gob.z, st: gob.st };
    gob.x = P.x + 6; gob.z = P.z; gob.st = 'chase'; gob.aware = 1; d.x = P.x + 4; d.z = P.z + 1; d.st = 'pet'; d.legs = [{}, {}, {}, {}]; d.lk = null;
    const st = new Set(); for (let i = 0; i < 60 * 4; i++) { g.updateDeer(1 / 60); st.add(d.st); }
    const dg = Math.hypot(d.x - gob.x, d.z - gob.z), side = (d.x - P.x) * (gob.x - P.x) < 0;
    Object.assign(gob, sv); for (let i = 0; i < 60 * 5; i++) g.updateDeer(1 / 60);
    const back = d.st;
    const w = g.wolves.find((w) => !w.dead && !w.tame); const wsv = [w.x, w.z]; w.x = d.x + 6; w.z = d.z; const pick = g.huntPick ? g.huntPick(w) : null; w.x = wsv[0]; w.z = wsv[1];
    P.yaw = Math.atan2(d.x - P.x, d.z - P.z); const dx = d.x - P.x, dz = d.z - P.z, k = Math.hypot(dx, dz); P.x = d.x - dx / k * 1.5; P.z = d.z - dz / k * 1.5;
    const swing = g.deerSwing(2.2, 1), slash = g.deerSlash ? g.deerSlash(2.2, 1) : 0, bow = g.deerBowTarget ? g.deerBowTarget() : null;
    return { st: [...st], dg: +dg.toFixed(1), side, back, pick: pick === d, swing, slash, bowIsIt: bow === d, hp: d.hp, tame: d.tame };
  }, pr.id);
  log('an awake foe near Kael: the deer runs to the far side (≥ 10 m from the foe), comes back after', fight.st.includes('phide') && fight.dg >= 10 && fight.side && fight.back === 'pet', JSON.stringify(fight));
  log('wolves never pick the tamed deer; Kael\'s sword and bow skip it', !fight.pick && fight.swing === 0 && !fight.slash && !fight.bowIsIt && fight.tame === 1, JSON.stringify(fight));

  if (process.env.SHOTS) { await G((id) => { const g = __G, d = g.DEERS[id], P = g.P; d.x = P.x - 2.5; d.z = P.z - 2; d.st = 'pet'; g.CAM.tx = P.x; g.CAM.tz = P.z; g.foxGrass(0); g.GT.paused = false; }, pr.id); await page.waitForTimeout(1500); await shot('deertame-follow'); await G(() => { __G.GT.paused = true; }); }

  // save -> reload: the tamed deer rejoins Kael; the berries are kept
  await G(() => { __G.SYS.berries = 7; __G.save(__G.P); });
  await page.reload();
  await page.waitForFunction('window.__G', { timeout: 120000, polling: 500 });
  await page.waitForTimeout(1500);
  const rl = await G((id) => { const g = __G, d = g.DEERS[id]; g.updateDeer(1 / 60); return { tame: d.tame, st: d.st, d: +Math.hypot(d.x - g.P.x, d.z - g.P.z).toFixed(1), saved: g.SYS.deer, berries: g.SYS.berries, hud: document.getElementById('meat').textContent }; }, pr.id);
  log('after a reload the deer is back at Kael\'s side, berries kept and shown on the HUD', rl.tame === 1 && rl.d < 8 && rl.berries === 7 && /Böğürtlen 7/.test(rl.hud), JSON.stringify(rl));
};
