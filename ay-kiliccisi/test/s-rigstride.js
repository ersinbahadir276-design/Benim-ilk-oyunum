// node test/harness.js test/s-rigstride.js  -> stride-matched gait + stride foot locking for humanoid rigs
// (villager, guard, goblin walk and run, big goblin, Veyra): planted feet do not skate over the ground.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 600 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -12; d <= 12 && ok; d += 2) for (let e = -12; e <= 12 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .2 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz yürüyüş alanı bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // walk one rig for 3 s at speed spd (turn = yaw rate rad/s) by hand and measure the ankle slide while in contact
  const run = (kind, spd, lin, lock, turn = 0) => G(([p, kind, spd, lin, lock, turn]) => {
    const g = __G; g.GT.paused = true; g.RGAIT.lin = lin; g.RGAIT.lock = lock; g.tp(p[0] + 6, p[1] + 6);
    let e, draw, rate;
    if (kind === 'villager' || kind === 'guard') { e = g.NPCS.find((n) => n.kind === kind); e.st = 'test'; draw = () => g.drawNpcs(g.GT.time); rate = () => g.rigRate(e.R.def, e.sc, 0, 4.4); }
    else if (kind === 'veyra') { e = g.VEYRA; e.forceShow = 1; e.st = 'follow'; e.down = false; e.act = null; e.hidden = false; draw = () => g.drawVeyra(g.GT.time); rate = () => g.rigRate(e.R.def, 1, Math.min(1, Math.max(0, (e.spd - 3) / 3)), 4.6); }
    else { e = g.GOBS.find((o) => !o.skel && !o.dead && !o.archer && !!o.big === (kind === 'big')); e.st = 'wander'; e.t = 0; draw = () => g.drawGobs(g.GT.time); rate = () => g.rigRate(e.R.def, e.sc, g.gobRun(e), e.big ? 2.2 : 4.2); }
    const saved = { x: e.x, z: e.z, yaw: e.yaw, st: e.st, spd: e.spd };
    e.x = p[0]; e.z = p[1]; e.yaw = Math.PI / 2; e.spd = spd; e.ph = 0; e.fanc = null;
    const def = e.R.def, rec = [[], []]; let nan = false, reach = 0; const [A, B] = g.rigRate && [Math.hypot(...def[10].o), Math.hypot(...def[11].o)];
    for (let i = 0; i < 180; i++) { const dt = 1 / 60; g.GT.time += dt; e.yaw += turn * dt; e.x += Math.sin(e.yaw) * spd * dt; e.z += Math.cos(e.yaw) * spd * dt; e.y = g.hAt(e.x, e.z);
      e.ph += spd * dt * (lin ? rate() : (kind === 'veyra' ? 4.6 : kind === 'big' ? 2.2 : kind === 'gob' ? 4.2 : 4.4)); draw();
      [11, 14].forEach((f, j) => { const w = def.WP[f]; if (!w.every(isFinite)) nan = true; rec[j].push([w[0], w[1] - g.hAt(w[0], w[2]), w[2]]);
        const h = def.WP[f - 2]; reach = Math.max(reach, Math.hypot(w[0] - h[0], w[1] - h[1], w[2] - h[2]) / ((A + B) * (e.sc || 1))); }); }
    // contact = within 1.2 cm of the lowest ankle height seen; skip the first 0.5 s
    let slide = 0, maxV = 0, low = 0; const dist = spd * 2.5;
    for (const r of rec) { const mn = Math.min(...r.map((v) => v[1])); low = Math.min(low, mn);
      for (let i = 31; i < r.length; i++) if (r[i][1] < mn + .012 && r[i - 1][1] < mn + .012) { const d = Math.hypot(r[i][0] - r[i - 1][0], r[i][2] - r[i - 1][2]); slide += d; maxV = Math.max(maxV, d * 60); } }
    Object.assign(e, saved); e.forceShow = 0; g.RGAIT.lin = 1; g.RGAIT.lock = 1;
    return { slidePerM: +(slide / 2 / dist).toFixed(3), maxV: +maxV.toFixed(2), reach: +reach.toFixed(3), nan, low: +low.toFixed(3) };
  }, [flat, kind, spd, lin, lock, turn]);
  const cases = [['villager', 1.25], ['guard', 1.6], ['gob', 1.5], ['gob', 5], ['big', 2.4], ['veyra', 2.5], ['veyra', 5.5]];
  for (const [kind, spd] of cases) {
    const old = await run(kind, spd, 0, 0), lin = await run(kind, spd, 1, 0), on = await run(kind, spd, 1, 1);
    const tag = kind + ' ' + spd + ' m/s';
    log(tag + ': kayma < 0,08 m / m (eski sinüs ≥ 3× fazla)', on.slidePerM < .08 && old.slidePerM > on.slidePerM * 3 && !on.nan, `eski ${old.slidePerM} → hıza eşli ${lin.slidePerM} → kilitli ${on.slidePerM}, en hızlı ${old.maxV} → ${on.maxV} m/s`);
    log(tag + ': bacak boyunu aşmıyor', on.reach <= 1.0005, on.reach);
  }
  const tOld = await run('villager', 1.25, 0, 0, .8), tOn = await run('villager', 1.25, 1, 1, .8);
  log('köylü dönerek yürürken (0,8 rad/s) kayma < 0,1 m / m', tOn.slidePerM < .1 && !tOn.nan, tOld.slidePerM + ' → ' + tOn.slidePerM);
  // live: villagers walking in the village through the normal update keep working, no NaN, lock anchors appear
  const live = await G(() => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); g.tp(n.x + 3, n.z + 2); n.st = 'walk'; n.t = 0; n.tx = n.x + 20; n.tz = n.z; g.GT.paused = false; return n.kind; });
  await page.waitForTimeout(1500);
  const lv = await G(() => { const n = __G.NPCS.find((o) => o.kind === 'villager'); return { spd: +n.spd.toFixed(2), anc: !!(n.fanc && (n.fanc[0] || n.fanc[1])), ok: n.R.def.WP.every((p) => p.every(isFinite)) }; });
  log('oyunda yürüyen köylü: kilit noktası var, NaN yok', lv.ok && (lv.spd < .3 || lv.anc), JSON.stringify(lv));
  // side view of a villager mid-stride (planted front foot, rear heel lifted)
  await G((p) => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); n.x = p[0]; n.z = p[1]; n.y = g.hAt(p[0], p[1]); n.yaw = 0; n.st = 'test'; n.spd = 1.25; n.ph = 2.6;
    g.tp(p[0] + 3, p[1] - 1); g.GT.paused = false; g.__lockCam = 1; g.CAM.yaw = Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; g.GT.paused = true; }, flat);
  await shot('rigstride-villager', { wait: 400 });
};
module.exports.pauseAtStart = true;
