// node test/harness.js test/s-npcstride.js  -> stride foot locking for humanoid rigs (villagers, guards, goblins, skeletons, Veyra)
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 600 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -12; d <= 12 && ok; d += 2) for (let e = -2; e <= 2 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .25 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz yürüyüş alanı bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // drive one entity in a straight line (or a turning arc) at speed v for 2 s, drawing it every frame, and measure
  // how far each ankle slides horizontally while it is on the ground (within 1.5 cm of its lowest point in the run)
  const run = (kind, v, lin, lock, turn = 0) => G(([p, kind, v, lin, lock, turn]) => {
    const g = __G, def0 = (o) => o.R.def; g.GT.paused = true; g.RGAIT.lin = lin; g.RFIK.lock = lock;
    let e, k, draw;
    if (kind === 'villager' || kind === 'guard') { e = g.NPCS.find((n) => n.kind === kind); e.st = 'walk'; k = lin ? g.gaitK(g.rigLegLen(e.R.def, e.sc), 0) : 4.4; draw = g.drawNpcs; }
    else if (kind === 'veyra') { e = g.VEYRA; if (!e) return null; e.forceShow = 1; e.st = 'follow'; e.down = false; e.hidden = false; k = g.gaitK(g.rigLegLen(e.R.def, 1), g.RGAIT.lin ? Math.min(1, Math.max(0, (v - 3) / 3)) : 0, 4.6); if (!lin) k = 4.6; draw = g.drawVeyra; }
    else { e = g.GOBS.find((o) => (kind === 'skel' ? o.skel && !o.archer : kind === 'big' ? o.big : !o.big && !o.skel && !o.archer) && (kind === 'skel' || !o.dead)); e.dead = 0; e.buried = 0; e.deadT = 0; e.st = 'chase'; e.t = 0; e.hp = e.max || 50; k = lin ? g.gaitK(g.rigLegLen(def0(e), e.sc), e.big ? 0 : Math.min(1, Math.max(0, (v - 2) / 3))) : e.big ? 2.2 : 4.2; draw = g.drawGobs; }
    const def = e.R.def, sc = e.sc || 1, x0 = p[0] - 6, z0 = p[1]; e.x = x0; e.z = z0; e.yaw = Math.PI / 2; e.spd = v; e.fl = null; g.tp(p[0], p[1] + 4);
    const S = []; let nan = false, reach = 0; const L = g.rigLegLen(def, sc);
    for (let i = 0; i < 120; i++) { const dt = 1 / 60; g.GT.time += dt; e.yaw += turn * dt; e.x += Math.sin(e.yaw) * v * dt; e.z += Math.cos(e.yaw) * v * dt; e.y = g.hAt(e.x, e.z); e.ph += v * dt * k; draw(g.GT.time);
      const f = [11, 14].map((j) => def.WP[j].slice()); if (f.some((w) => !w.every(isFinite))) nan = true;
      for (const [h, a] of [[9, 11], [12, 14]]) reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((c) => def.WP[a][c] - def.WP[h][c])) / L);
      S.push({ f, gnd: f.map((w) => w[1] - g.hAt(w[0], w[2])) }); }
    let slide = 0, dist = 0, maxV = 0;
    for (const j of [0, 1]) { const lo = Math.min(...S.slice(20).map((s) => s.gnd[j]));
      for (let i = 21; i < S.length; i++) if (S[i].gnd[j] < lo + .015 && S[i - 1].gnd[j] < lo + .015) { const d = Math.hypot(S[i].f[j][0] - S[i - 1].f[j][0], S[i].f[j][2] - S[i - 1].f[j][2]); slide += d; maxV = Math.max(maxV, d * 60); } }
    dist = v * 99 / 60 * 2; g.RGAIT.lin = 1; g.RFIK.lock = 1; if (kind === 'veyra') e.forceShow = 0;
    return { slidePerM: +(slide / dist).toFixed(3), maxV: +maxV.toFixed(2), reach: +reach.toFixed(3), nan };
  }, [flat, kind, v, lin, lock, turn]);
  for (const [kind, v] of [['villager', 1.25], ['guard', 1.6], ['gob', 2.0], ['gob', 4.6], ['skel', 2.0], ['big', 2.2], ['veyra', 3.5]]) {
    const old = await run(kind, v, 0, 0), gait = await run(kind, v, 1, 0), on = await run(kind, v, 1, 1);
    if (!old) { log(kind + ': model yok', kind === 'veyra'); continue; }
    log(`${kind} ${v} m/s: basan ayak kayması < 0,1 m/m (eski sinüs ${old.slidePerM})`, on.slidePerM < .1 && on.slidePerM < old.slidePerM * .4 && !on.nan, `sinüs ${old.slidePerM} → adım ${gait.slidePerM} → kilit ${on.slidePerM}; en hızlı ${old.maxV} → ${on.maxV} m/s`);
    log(`${kind} ${v} m/s: bacak boyunu aşmıyor`, on.reach <= 1.0005, on.reach);
  }
  const tOld = await run('villager', 1.25, 0, 0, 1.2), tOn = await run('villager', 1.25, 1, 1, 1.2);
  log('köylü dönerek yürürken kayma azalıyor', tOn.slidePerM < .15 && tOn.slidePerM < tOld.slidePerM * .5 && !tOn.nan, tOld.slidePerM + ' → ' + tOn.slidePerM);
  // a goblin that stops to attack lets go of its locks (pose overrides the gait legs)
  const atk = await G(() => { const g = __G, e = g.GOBS.find((o) => !o.big && !o.skel && !o.dead); e.st = 'windup'; e.t = .2; e.spd = 0; const r = g.humanPose ? null : null; g.drawGobs(g.GT.time); return { fl: e.fl, plant: g.RFIK.last && g.RFIK.last.locked }; });
  log('saldırı pozunda kilit yok', !atk.fl, JSON.stringify(atk));
  // old call signature (no leg length) keeps the sine gait: no plant flags
  const legacy = await G(() => { const q = __G.gaitPose({}, 1, 1, 0); return { plant: !!q.plant }; });
  log('eski çağrı (bacak boyu yok) sinüs adımı korur', !legacy.plant, JSON.stringify(legacy));
  await G((p) => { const g = __G, n = g.NPCS.find((n) => n.kind === 'villager'); n.x = p[0]; n.z = p[1]; n.yaw = Math.PI / 2; n.spd = 1.25; n.y = g.hAt(p[0], p[1]); g.tp(p[0] + 1, p[1] + 5);
    for (let i = 0; i < 20; i++) { g.GT.time += 1 / 60; n.x += 1.25 / 60; n.ph += 1.25 / 60 * 4.4; g.drawNpcs(g.GT.time); }
    g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; }, flat);
  await shot('npcstride-villager', { wait: 400 });
};
module.exports.pauseAtStart = true;
