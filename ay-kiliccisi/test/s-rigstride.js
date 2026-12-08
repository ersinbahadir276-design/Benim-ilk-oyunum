// node test/harness.js test/s-rigstride.js  -> speed-matched stride gait for humanoid rigs: planted feet don't skate
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; for (let r = 5; r < 900; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
    for (let d = -14; d <= 14 && ok; d += 2) for (let e = -2; e <= 2 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .02 || g.depthAt(x + d, z + e) > 0) ok = false; if (ok) return { x, z }; } return null; });
  log('düz zemin bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // walk one agent in a straight line through the real draw path; the phase advances exactly as in the game
  // (RGAIT.on: strideStep by distance; off: the old spd*dt*k rule). Measure planted-ankle slide per metre walked.
  const run = (kind, v, on) => G(([kind, v, on, fx, fz]) => {
    const g = __G, dt = 1 / 60; g.RGAIT.on = on; g.GT.paused = true;
    let a, draw, def, oldK, run = 0;
    if (kind === 'veyra') { a = g.VEYRA; Object.assign(a, { on: true, st: 'follow', down: false, act: null, hidden: false, forcePose: null }); draw = () => g.drawVeyra(g.GT.time); oldK = 4.6; run = Math.max(0, Math.min(1, (v - 3) / 3)); }
    else if (kind === 'villager' || kind === 'guard') { a = g.NPCS.find((n) => n.kind === kind); a.st = 'walk'; draw = () => g.drawNpcs(g.GT.time); oldK = 4.4; }
    else { a = g.GOBS.find((o) => kind === 'skel' ? o.skel && !o.archer : kind === 'big' ? o.big : !o.big && !o.skel && !o.archer);
      Object.assign(a, { st: 'chase', dead: 0, buried: 0, deadT: 0, held: null }); draw = () => g.drawGobs(g.GT.time); oldK = a.big ? 2.2 : 4.2; run = a.big ? 0 : Math.max(0, Math.min(1, (v - 2) / 3)); }
    if (!a) return null; def = a.R.def;
    g.tp(fx - 6, fz + 4); a.x = fx - 8; a.z = fz; a.yaw = Math.PI / 2; a.ph = 0; a.spd = v; a.y = g.hAt(a.x, a.z);
    const prev = [null, null]; let slide = 0, dist = 0, peak = 0, nan = false, rest = null, contact = 0, samples = 0, minUp = 9;
    // rest ankle height standing still
    a.spd = 0; draw(); rest = [11, 14].map((f) => def.WP[f][1] - g.hAt(def.WP[f][0], def.WP[f][2])); a.spd = v;
    for (let f = 0; f < 240; f++) { g.GT.time += dt; const ox = a.x, oz = a.z; a.x += v * dt; a.y = g.hAt(a.x, a.z);
      if (on) g.strideStep(a, ox, oz, dt, g.strideRate(def, a.sc || 1, run)); else a.ph += v * dt * oldK;
      draw(); if (f < 40) continue; samples++;
      [11, 14].forEach((ft, i) => { const p = def.WP[ft]; if (!p.every(isFinite)) nan = true; const up = p[1] - g.hAt(p[0], p[2]) - rest[i]; minUp = Math.min(minUp, up);
        if (up < .006) { contact++; if (prev[i]) { const d = Math.hypot(p[0] - prev[i][0], p[2] - prev[i][2]); slide += d; peak = Math.max(peak, d / dt); } prev[i] = p.slice(); } else prev[i] = null; });
      dist += v * dt; }
    g.RGAIT.on = 1;
    return { slide: +(slide / 2 / dist).toFixed(3), peak: +peak.toFixed(2), duty: +(contact / 2 / samples).toFixed(2), sink: +minUp.toFixed(3), nan };
  }, [kind, v, on, flat.x, flat.z]);
  const cases = [['köylü yürüyüş', 'villager', 1.25], ['muhafız yürüyüş', 'guard', 1.6], ['goblin yürüyüş', 'gob', 1.8], ['goblin koşu', 'gob', 5], ['iskelet koşu', 'skel', 4.2], ['büyük goblin', 'big', 2.4], ['Veyra yürüyüş', 'veyra', 2.5], ['Veyra koşu', 'veyra', 5.5]];
  for (const [name, kind, v] of cases) {
    const off = await run(kind, v, 0), on = await run(kind, v, 1);
    if (!off || !on) { log(name + ': karakter bulundu', false); continue; }
    log(`${name}: basan ayak kaymıyor (< 0,06 m/m)`, on.slide < .06 && on.slide < off.slide * .4 && !on.nan, `eski ${off.slide} (tepe ${off.peak} m/s) → yeni ${on.slide} (tepe ${on.peak} m/s), yerde ${on.duty}`);
    log(`${name}: ayak zemine gömülmüyor`, on.sink > -.02, `en alçak ${on.sink}`);
  }
  // standing still: pose identical to the old standing pose (no stride, no bob)
  const st = await G(() => { const g = __G, n = g.NPCS[0], q1 = {}, q0 = {}; g.strideGait(q1, 1.3, 0, 0, n.R.def, n.sc); g.gaitPose(q0, 1.3, 0, 0);
    return { bob: q1.bob, hip: [q1.LhX, q1.RhX], knee: [q1.LkX, q1.RkX], oldKnee: [q0.LkX, q0.RkX] }; });
  log('dururken bacak düz, sallanma yok', Math.abs(st.bob) < .003 && Math.abs(st.hip[0]) < .12 && Math.abs(st.hip[0] - st.hip[1]) < 1e-6 && st.knee[0] < .2, JSON.stringify(st));
  // the game loop: a villager walking to a goal advances its phase from distance; no errors
  const live = await G((sp) => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); n.x = sp.x - 4; n.z = sp.z; n.st = 'walk'; n.t = 0; n.tx = sp.x + 30; n.tz = sp.z; g.tp(sp.x, sp.z + 5);
    const ph0 = n.ph, x0 = n.x; for (let i = 0; i < 60; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } return { dph: n.ph - ph0, dx: n.x - x0, rate: g.strideRate(n.R.def, n.sc, 0) }; }, flat);
  log('oyunda faz yürünen mesafeyle ilerliyor', live.dx > .5 && Math.abs(live.dph / live.dx - live.rate) / live.rate < .15, JSON.stringify(live));
  await G((sp) => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; }, flat);
  await shot('rigstride-villager', { wait: 400 });
};
module.exports.pauseAtStart = true;
