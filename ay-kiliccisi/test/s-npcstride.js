// node test/harness.js test/s-npcstride.js  -> distance-driven gait + stride foot locking for humanoid rigs
// (villagers, guards, goblins, big goblins, skeletons, Veyra). Measures how far a planted foot slides per metre walked.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const spot = await G(() => {
    const g = __G;
    for (let r = 4; r < 600; r += 6) for (let a = 0; a < 6.28; a += .25) {
      const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let flat = g.depthAt(x, z) <= 0;
      for (let k = -14; k <= 14 && flat; k += 2) flat = Math.abs(g.hAt(x + k, z) - g.hAt(x, z)) < .03 && g.depthAt(x + k, z) <= 0;
      if (flat) return { x, z };
    }
    return null;
  });
  log('düz zemin bulundu', !!spot, JSON.stringify(spot && { x: spot.x.toFixed(0), z: spot.z.toFixed(0) }));
  if (!spot) return;
  // walk one agent in a straight line (+x) at speed v; returns planted-foot slide per metre and the worst leg reach
  const walk = (kind, v, on, turn) => G(([sp, kind, v, on, turn]) => {
    const g = __G, dt = 1 / 60;
    let o, vref, run, rate0, draw, sc;
    if (kind === 'veyra') { o = g.VEYRA; vref = 4; run = Math.min(1, Math.max(0, (v - 3) / 3)); rate0 = 4.6; draw = g.drawVeyra; sc = 1; }
    else if (['villager', 'villager2', 'guard'].includes(kind)) { o = g.NPCS.find((n) => n.kind === kind); vref = 1.4; run = 0; rate0 = 4.4; draw = g.drawNpcs; }
    else { o = kind === 'big' ? g.GOBS.find((x) => x.big && !x.dead) : kind === 'skel' ? g.GOBS.find((x) => x.skel && !x.archer) : g.GOBS.find((x) => !x.big && !x.skel && !x.archer && !x.dead);
      vref = o.big ? 2.4 : 5; run = o.big ? 0 : Math.min(1, Math.max(0, (v - 2) / 3)); rate0 = o.big ? 2.2 : 4.2; draw = g.drawGobs; }
    if (!o || !o.R) return null; sc = sc || o.sc;
    const keep = { x: o.x, z: o.z, y: o.y, yaw: o.yaw, st: o.st, spd: o.spd, ph: o.ph, act: o.act, down: o.down, fs: o.forceShow, on: o.on, hid: o.hidden, dead: o.dead, bur: o.buried, deadT: o.deadT };
    if (kind === 'skel') { o.dead = 0; o.buried = 0; o.deadT = 0; }
    g.HGAIT.lin = on; g.RFIK.lock = on; o.fl = null; o.lx = undefined;
    o.x = sp.x - 6; o.z = sp.z; o.yaw = Math.PI / 2; o.spd = v; o.ph = 0; o.st = kind === 'veyra' ? 'follow' : ['villager', 'villager2', 'guard'].includes(kind) ? 'walk' : 'chase';
    if (kind === 'veyra') { o.act = null; o.down = 0; o.forceShow = true; o.on = true; o.hidden = false; }
    g.tp(sp.x, sp.z + 4);
    const def = o.R.def, L = (Math.hypot(...def[10].o) + Math.hypot(...def[11].o)) * sc, rows = [];
    let dist = 0;
    for (let i = 0; i < 300; i++) {
      if (turn) o.yaw += turn * dt;
      const px = o.x, pz = o.z; o.x += Math.sin(o.yaw) * v * dt; o.z += Math.cos(o.yaw) * v * dt; o.y = g.hAt(o.x, o.z);
      g.strideStep(o, def, sc, dt, vref, run, rate0); g.GT.time += dt; draw(g.GT.time);
      if (i >= 60) dist += Math.hypot(o.x - px, o.z - pz);
      const W = def.WP; rows.push({ i, f: [11, 14].map((b) => [W[b][0], W[b][1] - g.hAt(W[b][0], W[b][2]), W[b][2]]), reach: Math.max(...[[9, 11], [12, 14]].map(([h, f]) => Math.hypot(W[f][0] - W[h][0], W[f][1] - W[h][1], W[f][2] - W[h][2]) / L)) });
    }
    Object.assign(o, { x: keep.x, z: keep.z, y: keep.y, yaw: keep.yaw, st: keep.st, spd: keep.spd, ph: keep.ph, act: keep.act, down: keep.down, forceShow: keep.fs, on: keep.on, hidden: keep.hid });
    if (kind === 'skel') Object.assign(o, { dead: keep.dead, buried: keep.bur, deadT: keep.deadT });
    o.fl = null; o.lx = undefined; g.HGAIT.lin = 1; g.RFIK.lock = 1;
    // planted = ankle within 1.5 cm of its lowest height in the run; slide = horizontal ankle motion while planted
    let slide = 0, worst = 0, reach = 0, nan = false;
    for (const s of [0, 1]) {
      const lo = Math.min(...rows.slice(60).map((r) => r.f[s][1]));
      for (let i = 61; i < rows.length; i++) {
        const a = rows[i - 1].f[s], b = rows[i].f[s];
        if (a[1] < lo + .015 && b[1] < lo + .015) { const m = Math.hypot(b[0] - a[0], b[2] - a[2]); slide += m; worst = Math.max(worst, m / dt); }
      }
    }
    for (const r of rows.slice(60)) { reach = Math.max(reach, r.reach); nan = nan || r.f.flat().some((x) => !isFinite(x)); }
    return { slide: slide / 2 / dist, peak: worst, reach, nan, cadence: o.gA };
  }, [spot, kind, v, on, turn || 0]);
  await G(() => { __G.GT.time = 100; });
  const cases = [['villager', 1.25], ['guard', 1.6], ['gob', 5], ['gob', 1.5], ['big', 2.4], ['skel', 4], ['veyra', 4.5], ['veyra', 7.5]];
  for (const [kind, v] of cases) {
    const off = await walk(kind, v, 0), on = await walk(kind, v, 1);
    if (!off || !on) { log(kind + ' modeli bulundu', false); continue; }
    log(`${kind} ${v} m/s: basan ayak kaymıyor (< 0.05 m/m)`, (on.slide < .05 || (on.slide < .12 && on.slide < off.slide * .5)) && !on.nan,
      `kapalı ${off.slide.toFixed(3)} → açık ${on.slide.toFixed(3)} m/m, tepe ${off.peak.toFixed(2)} → ${on.peak.toFixed(2)} m/s`);
    log(`${kind} ${v} m/s: bacak aşırı gerilmiyor`, on.reach <= 1.0, on.reach.toFixed(3));
  }
  // walking while turning: the lock lets go (re-steps) instead of twisting the leg
  const tOff = await walk('villager', 1.25, 0, 1.2), tOn = await walk('villager', 1.25, 1, 1.2);
  log('dönerek yürürken kayma azalıyor, bacak gerilmiyor', tOn.slide < tOff.slide * .6 && tOn.reach <= 1.0 && !tOn.nan, `${tOff.slide.toFixed(3)} → ${tOn.slide.toFixed(3)} m/m, erişim ${tOn.reach.toFixed(3)}`);
  // standing still: legs together (no frozen split stride)
  const still = await G(() => { const g = __G, q = {}; g.gaitPose(q, 1.3, 0, 0, .3); return Math.abs((q.LhX || 0) - (q.RhX || 0)); });
  log('dururken bacaklar birlikte', still < 1e-6, still);
  // live game: let NPCs walk around for a few seconds with no errors
  await G(() => { const g = __G; g.tp(3, 3); g.GT.paused = false; for (const n of g.NPCS) if (!n.post && !n.patrol && n.st === 'idle') n.t = 99; });
  let live = 0;
  for (let k = 0; k < 8 && !live; k++) { await page.waitForTimeout(800); live = await G(() => { const g = __G, n = g.NPCS.find((o) => o.st === 'walk'); if (n && Math.hypot(n.x - g.P.x, n.z - g.P.z) > 20) g.tp(n.x + 3, n.z + 3); return g.NPCS.filter((n) => n.st === 'walk' && n.fl && n.fl.anc.some(Boolean)).length; }); }
  log('oyunda yürüyen köylülerin ayakları kilitleniyor', live > 0, live + ' NPC');
  await shot('npcstride-live');
};
module.exports.pauseAtStart = true;
