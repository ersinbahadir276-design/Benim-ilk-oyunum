// node test/harness.js test/s-rigstride.js  -> stride-matched gait + foot locking for humanoid rigs (villagers, guards,
// goblins, big goblins, skeletons, Veyra): a planted foot does not slide while the rig walks or runs.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 900 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -14; d <= 14 && ok; d += 2) for (let e = -14; e <= 14 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .2 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz yürüyüş alanı bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // walk one rig for 3 s along a path (straight, or turning at `turn` rad/s) the way the game does it
  // (phase advances with distance, gaitPose → humanPose → rigFootIK → FK), measure ankle slide during the stance half of
  // the gait cycle (left foot: cos(ph) < 0, the straight-knee half of the old sine gait too); the swing foot is not counted
  const walk = (kind, spd, gait, lock, turn = 0) => G(([p, kind, spd, gait, lock, turn]) => {
    const g = __G, V = g.VEYRA;
    const src = kind === 'gob' ? g.GOBS.find((o) => !o.big && !o.skel) : kind === 'skel' ? g.GOBS.find((o) => o.skel) : kind === 'big' ? g.GOBS.find((o) => o.big) : kind === 'veyra' ? V : g.NPCS.find((n) => n.kind === kind);
    if (!src || !src.R) return null;
    const def = src.R.def, sc = src.sc || 1, isG = ['gob', 'skel', 'big'].includes(kind);
    const K = kind === 'veyra' ? null : isG ? (kind === 'skel' ? g.SKM.K : kind === 'big' ? g.BIGM.K : g.GOBM.K) : g.NPCM[kind].K;
    const L = K ? (K.th + K.sh2) * sc : g.veyraProportions().legY - .04, hipH = K ? (K.th + K.sh2 + .06) * sc : g.veyraProportions().legY + .02;
    const rate = kind === 'big' ? 2.2 : kind === 'veyra' ? 4.6 : isG ? 4.2 : 4.4, amp = kind === 'big' ? 2.4 : isG ? 5 : kind === 'veyra' ? 4 : 1.4;
    const run = kind === 'big' ? 0 : isG ? Math.min(1, Math.max(0, (spd - 2) / 3)) : kind === 'veyra' ? Math.min(1, Math.max(0, (spd - 3) / 3)) : 0;
    g.RGAIT.on = gait; g.RLOCK.on = lock; const E = { spd };
    const tmp = new Float32Array(22 * 12), dt = 1 / 60; let x = p[0], z = p[1], yaw = 0, ph = 0, slide = 0, contactT = 0, dist = 0, maxV = 0, reach = 0, nan = false, sink = 0;
    const prev = [null, null], restC = (() => { g.rigFK(def, g.humanPose({}), [0, hipH, 0], 0, sc, tmp, null); return [def.WP[11][1], def.WP[14][1]]; })();
    const th = Math.hypot(...def[10].o), sh = Math.hypot(...def[11].o);
    for (let i = 0; i < 180; i++) {
      g.GT.dt = dt; yaw += turn * dt; const mv = spd * dt; x += Math.sin(yaw) * mv; z += Math.cos(yaw) * mv; ph += mv * rate;
      const q = { hdP: -.05 }; g.gaitPose(q, ph, Math.min(1, spd / amp), run, g.strideA(rate, L)); const rot = g.humanPose(q), gy = g.hAt(x, z);
      let y = gy + hipH + (q.bob || 0); y += g.rigFootIK(def, rot, x, y, z, yaw, sc, gy, null, E);
      g.rigFK(def, rot, [x, y, z], yaw, sc, tmp, null);
      if (i < 40) { prev[0] = prev[1] = null; continue; }
      dist += mv;
      [11, 14].forEach((f, k) => { const w = def.WP[f]; if (!w.every(isFinite)) nan = true; const gap = w[1] - g.hAt(w[0], w[2]) - restC[k];
        sink = Math.min(sink, gap); const cph = Math.cos(ph) * (k ? 1 : -1), c = cph > .31;// stance by gait phase (trim 10 % at each end)
        if (c && prev[k]) { const d = Math.hypot(w[0] - prev[k][0], w[2] - prev[k][2]); slide += d; contactT += dt; maxV = Math.max(maxV, d / dt); }
        prev[k] = c ? w.slice() : null; });
      for (const [t, f] of [[9, 11], [12, 14]]) reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((k) => def.WP[f][k] - def.WP[t][k])) / ((th + sh) * sc));
    }
    g.RGAIT.on = 1; g.RLOCK.on = 1; g.GT.dt = 0;
    return { slidePerM: +(slide / Math.max(dist, .01)).toFixed(3), maxV: +maxV.toFixed(2), contactT: +contactT.toFixed(2), reach: +reach.toFixed(3), sink: +sink.toFixed(3), nan };
  }, [flat, kind, spd, gait, lock, turn]);
  const cases = [['villager', 1.4], ['guard', 1.4], ['gob', 2], ['gob', 5], ['skel', 2], ['big', 2.4], ['veyra', 3], ['veyra', 5.5]];
  for (const [kind, spd] of cases) {
    const old = await walk(kind, spd, 0, 0), gait = await walk(kind, spd, 1, 0), on = await walk(kind, spd, 1, 1);
    if (!old || !on) { log(kind + ': model bulundu', false); continue; }
    log(`${kind} ${spd} m/s: basan ayak kayması < 0,08 m / m ve eskisinin ≤ %30'u`, on.slidePerM < .08 && on.slidePerM <= old.slidePerM * .3 && !on.nan,
      `eski ${old.slidePerM} (en hızlı ${old.maxV} m/s) → adım ${gait.slidePerM} → kilit ${on.slidePerM} (en hızlı ${on.maxV} m/s), temas ${on.contactT} sn`);
    log(`${kind} ${spd} m/s: bacak boyunu aşmıyor, ayak gömülmüyor`, on.reach <= 1.0005 && on.sink > -.03, `erişim ${on.reach}, en derin ${on.sink}`);
  }
  // turning while walking (1.2 rad/s): the lock lets go before the leg twists
  const tOld = await walk('villager', 1.4, 0, 0, 1.2), tOn = await walk('villager', 1.4, 1, 1, 1.2);
  log('dönerek yürürken de kayma azalıyor, bacak aşırı gerilmiyor', tOn.slidePerM < tOld.slidePerM * .4 && tOn.reach <= 1.0005 && !tOn.nan, `${tOld.slidePerM} → ${tOn.slidePerM}, erişim ${tOn.reach}`);
  // standing still: lock releases, pose identical to no-lock (flat ground → no IK change)
  const idle = await G((p) => { const g = __G, n = g.NPCS[0], E = { spd: 0, fl: { anc: [[p[0], 0, p[1]], [p[0], 0, p[1]]], held: [1, 1], w: [1, 1], pw: [null, null], v: [0, 0] } };
    g.GT.dt = 1 / 60; let d = 0; for (let i = 0; i < 30; i++) { const rot = g.humanPose({}); d = g.rigFootIK(n.R.def, rot, p[0] + 3, g.hAt(p[0] + 3, p[1]) + 1, p[1], 0, n.sc, g.hAt(p[0] + 3, p[1]), null, E); }
    g.GT.dt = 0; return { held: E.fl.held, w: E.fl.w.map((v) => +v.toFixed(3)), d }; }, flat);
  log('durunca kilit bırakılıyor', idle.held.every((v) => !v) && idle.w.every((v) => v === 0), JSON.stringify(idle));
  // in-game: walking villagers and goblins run the lock without errors
  // in-game: stand in the village and let the villagers walk about; walking ones get pinned feet, no errors
  await G(() => { const g = __G, n = g.NPCS[0]; g.tp(n.x + 2, n.z + 2); g.GT.paused = false; });
  let live = null;
  for (let k = 0; k < 16 && !(live && live.held); k++) { await page.waitForTimeout(500);
    live = await G(() => { const g = __G, all = g.NPCS.concat(g.GOBS).filter((n) => n.fl); return { rigs: all.length, walking: all.filter((n) => n.spd > .3).length, held: all.filter((n) => n.spd > .3 && n.fl.held.some((h) => h)).length, nan: all.some((n) => n.fl.anc.some((a) => a && !a.every(isFinite))) }; }); }
  log('oyunda yürüyen rig\'lerde ayak kilitleniyor', live && live.held > 0 && !live.nan, JSON.stringify(live));
  // side view of a villager at four points of the stride on open flat ground (AI frozen, the draw still runs)
  for (const [k, ph] of [[0, 1.6], [1, 2.4], [2, 3.2], [3, 4.0]]) {
    await G(([p, ph]) => { const g = __G, n = g.NPCS[0]; g.GT.paused = true; n.x = p[0]; n.z = p[1]; n.y = g.hAt(p[0], p[1]); n.yaw = 0; n.spd = 1.4; n.ph = ph; n.st = 'walk'; n.fl = null;
      g.tp(p[0] + 4, p[1] - 3); g.__lockCam = 1; g.CAM.yaw = Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .02; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .7; }, [flat, ph]);
    await shot('rigstride-villager-' + k, { wait: 300 });
  }
};
module.exports.pauseAtStart = true;
