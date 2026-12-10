// node test/harness.js test/s-npcstride.js  -> stride-matched gait + stride lock for humanoid rigs (villagers, guards,
// goblins, skeletons, Veyra): a planted ankle does not slide while the agent walks, runs or turns
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 30; r < 700 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -12; d <= 12 && ok; d += 2) for (let e = -12; e <= 12 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .2 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz alan bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // walk one agent for 3 s at speed v (turning at w rad/s) and measure how far each ankle slides while it is on the ground
  const run = (kind, v, w, gaitOn, lockOn) => G(([p, kind, v, w, gaitOn, lockOn]) => {
    const g = __G; g.GT.paused = true; g.RGAIT.on = gaitOn; g.RGAIT.lock = lockOn; g.tp(p[0] + 6, p[1] + 6);
    let a, k, sc, draw;
    if (kind === 'veyra') { a = g.VEYRA; if (!a) return null; a.forceShow = 1; a.on = 1; a.st = 'follow'; a.act = null; a.down = 0; a.hidden = 0; k = 4.6; sc = 1; draw = () => g.drawVeyra(g.GT.time); }
    else if (kind === 'gob' || kind === 'skel' || kind === 'big') { a = g.GOBS.find((o) => kind === 'gob' ? !o.big && !o.skel && !o.archer : kind === 'skel' ? o.skel && !o.archer : o.big); if (!a) return null;
      a.st = 'chase'; a.dead = 0; sc = a.sc; k = g.rigRate(a.R.def, sc, a.big ? 2.2 : 4.2, a.big ? 0 : Math.min(1, Math.max(0, (v - 2) / 3))); draw = () => g.drawGob(a, g.GT.time); }
    else { a = g.NPCS.find((n) => n.kind === kind); if (!a) return null; a.st = 'walk'; k = 4.4; sc = a.sc; draw = () => g.drawNpc(a, g.GT.time); }
    a.fl = null; a.x = p[0] - 6; a.z = p[1]; a.yaw = Math.PI / 2; a.ph = 0; a.spd = v; a.y = g.hAt(a.x, a.z);
    const def = a.R.def, gy0 = () => g.hAt(a.x, a.z);
    // rest ankle height above the ground (standing pose)
    const tmp = new Float32Array(32 * 12), lh = (Math.hypot(...def[10].o) + Math.hypot(...def[11].o) + .06) * sc;
    let slide = 0, contactT = 0, dist = 0, maxV = 0, nan = false, reach = 0; const prev = [null, null]; let rest = null;
    for (let i = 0; i < 180; i++) { const dt = 1 / 60; g.GT.dt = dt; g.GT.time += dt;
      a.yaw += w * dt; const ox = a.x, oz = a.z; a.x += Math.sin(a.yaw) * v * dt; a.z += Math.cos(a.yaw) * v * dt; a.y = gy0(); a.spd = v; a.ph += v * dt * k; if (i >= 30) dist += Math.hypot(a.x - ox, a.z - oz);
      draw();
      const A = [def.WP[11], def.WP[14]].map((q) => q.slice());
      if (A.some((q) => !q.every(isFinite))) nan = true;
      if (rest === null) rest = Math.min(...A.map((q) => q[1] - g.hAt(q[0], q[2])));
      rest = Math.min(rest, ...A.map((q) => q[1] - g.hAt(q[0], q[2])));
      for (const [t, f] of [[9, 11], [12, 14]]) reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((j) => def.WP[f][j] - def.WP[t][j])) / ((Math.hypot(...def[10].o) + Math.hypot(...def[11].o)) * sc));
      if (i < 30) continue;
      A.forEach((q, j) => { const gap = q[1] - g.hAt(q[0], q[2]) - rest, c = gap < .03 * g.rigLeg(def) * sc;
        if (c && prev[j]) { const d = Math.hypot(q[0] - prev[j][0], q[2] - prev[j][2]); slide += d; contactT += dt; maxV = Math.max(maxV, d / dt); }
        prev[j] = c ? q : null; });
    }
    a.spd = 0; if (kind === 'veyra') { a.forceShow = 0; }
    g.RGAIT.on = 1; g.RGAIT.lock = 1;
    return { k: +k.toFixed(2), Lg: +(g.rigLeg(def) * sc).toFixed(3), slidePerM: +(slide / Math.max(dist, .01)).toFixed(3), maxV: +maxV.toFixed(2), contactT: +contactT.toFixed(2), dist: +dist.toFixed(2), reach: +reach.toFixed(3), nan };
  }, [flat, kind, v, w, gaitOn, lockOn]);
  const cases = [['villager', 1.25], ['guard', 1.6], ['gob', 1.5], ['gob', 5], ['skel', 2.5], ['big', 2.2], ['veyra', 2.2], ['veyra', 6.5]];
  for (const [kind, v] of cases) {
    const old = await run(kind, v, 0, 0, 0), gait = await run(kind, v, 0, 1, 0), lock = await run(kind, v, 0, 1, 1);
    if (!old || !lock) { log(kind + ' bulundu', false); continue; }
    log(`${kind} ${v} m/s: kilitle kayma < 0,08 m/m (eski sinüs ${old.slidePerM})`, lock.slidePerM < .08 && lock.slidePerM < old.slidePerM * .4 && !lock.nan && lock.contactT > .5,
      `eski ${old.slidePerM} → adım ${gait.slidePerM} → kilit ${lock.slidePerM}; en hızlı ${old.maxV} → ${lock.maxV} m/s; temas ${lock.contactT} sn; erim ${lock.reach}`);
  }
  // turning while walking: the pinned foot is reached by rolling the thigh, and stays planted
  const tOld = await run('villager', 1.25, 1.2, 0, 0), tOn = await run('villager', 1.25, 1.2, 1, 1);
  log('dönerek yürürken kayma < 0,1 m/m', tOn.slidePerM < .1 && !tOn.nan && tOn.slidePerM < tOld.slidePerM * .4, tOld.slidePerM + ' → ' + tOn.slidePerM);
  log('bacak boyunu aşmıyor (≤ 1,0)', tOn.reach <= 1.0005, tOn.reach);
  // standing still: the lock lets go; no stuck pins after the agent stops
  const rel = await G((p) => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); n.fl = null; n.x = p[0]; n.z = p[1]; n.yaw = 0; n.spd = 1.25; n.st = 'walk';
    for (let i = 0; i < 40; i++) { g.GT.dt = 1 / 60; n.z += 1.25 / 60; n.ph += 1.25 / 60 * 4.4; g.drawNpc(n, 0); } const walking = n.fl.lk.filter(Boolean).length;
    n.spd = 0; n.st = 'idle'; for (let i = 0; i < 30; i++) { g.GT.dt = 1 / 60; g.drawNpc(n, 0); }
    return { walking, idle: n.fl.lk.filter(Boolean).length, off: Math.max(...n.fl.off.map((o) => Math.hypot(o[0], o[1]))) }; }, flat);
  log('yürürken kilit var, durunca bırakılıyor', rel.walking >= 1 && rel.idle === 0 && rel.off < .01, JSON.stringify(rel));
  // a goblin in an attack pose is never pinned
  const atk = await G((p) => { const g = __G, o = g.GOBS.find((q) => !q.big && !q.skel); o.fl = null; o.x = p[0]; o.z = p[1]; o.st = 'windup'; o.t = .2; o.spd = 2; for (let i = 0; i < 10; i++) { g.GT.dt = 1 / 60; g.drawGob(o, 0); } const r = o.fl.lk.filter(Boolean).length; o.st = 'idle'; o.spd = 0; return r; }, flat);
  log('saldırı pozunda ayak kilitlenmiyor', atk === 0, atk);
  // live: the game runs with the new gait and no errors; screenshot a walking villager
  await G((p) => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); n.x = p[0]; n.z = p[1]; n.st = 'walk'; n.tx = p[0]; n.tz = p[1] + 40; n.t = 0; g.tp(p[0] + 3, p[1] + 2); g.GT.paused = false; }, flat);
  await page.waitForTimeout(1500);
  await G(() => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.6; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; g.GT.paused = true; });
  await shot('npcstride-villager', { wait: 400 });
};
module.exports.pauseAtStart = true;
