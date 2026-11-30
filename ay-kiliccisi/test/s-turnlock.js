// node test/harness.js test/s-turnlock.js -> hero feet stay planted while turning in place, crouch-walking and block-strafing
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 600 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -12; d <= 12 && ok; d += 2) for (let e = -12; e <= 12 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .25 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz alan bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // mode: 'turn' (standing, yaw rate), 'crouch' (crouch-walk straight), 'strafe' (block, move sideways), 'walk' (plain walk)
  const run = (mode, lock, cg = 0) => G(([p, mode, lock, cg]) => {
    const g = __G; g.CRG.on = cg; g.GT.paused = true; window.__noAutoQ = 1; g.FIK.on = 1; g.FIK.lock = lock; g.PLANT.on = lock; g.tp(p[0], p[1]); g.P.yaw = 0; g.P.st = 'move'; g.P.crouch = mode === 'crouch';
    g.IN.mx = 0; g.IN.mz = 0; g.P.sprintHeld = false; g.P.vx = g.P.vz = 0; g.P.spd = 0;
    for (let i = 0; i < 40; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
    const B = g.PLD().bones, prev = {}; let slide = 0, dist = 0, turn = 0, nan = false, reach = 0, maxLift = 0, steps = 0, wasLift = {};
    let ox = g.P.x, oz = g.P.z, yaw0 = g.P.yaw;
    for (let i = 0; i < 240; i++) {
      if (mode === 'turn') { g.P.yaw += 1.6 / 60; turn += 1.6 / 60; }
      if (mode === 'crouch' || mode === 'walk') { g.IN.mz = 1; }
      if (mode === 'strafe') { g.P.st = 'block'; g.IN.blockHeld = true; g.P.guard = 100; g.IN.mx = 1; g.IN.mz = 0; g.P.yaw = 0; }
      g.GT.time += 1 / 60; g.step(1 / 60);
      if (mode === 'strafe') g.P.yaw = 0;
      if (i < 40) { ox = g.P.x; oz = g.P.z; turn = 0; for (const S of ['left', 'right']) prev[S] = null; continue; }
      for (const S of ['left', 'right']) { const f = g.HB[S + 'Foot'], w = g.mpt(g.PM, g.SK.GP[f]); if (!w.every(isFinite)) nan = true;
        const gap = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), c = gap < .03;
        maxLift = Math.max(maxLift, gap);
        if (!c && !wasLift[S]) steps++; wasLift[S] = !c;
        if (c && prev[S]) slide += Math.hypot(w[0] - prev[S][0], w[2] - prev[S][2]);
        prev[S] = c ? w : null; }
      for (const S of ['left', 'right']) { const hp = g.SK.GP[g.HB[S + 'UpperLeg']], ft = g.SK.GP[g.HB[S + 'Foot']]; reach = Math.max(reach, Math.hypot(ft[0] - hp[0], ft[1] - hp[1], ft[2] - hp[2]) / (g.SK.L1 + g.SK.L2)); }
    }
    dist = Math.hypot(g.P.x - ox, g.P.z - oz); g.IN.mz = 0; g.IN.mx = 0; g.IN.blockHeld = false; g.P.crouch = false; g.P.st = 'move';
    return { slide: +slide.toFixed(3), perM: +(slide / Math.max(dist, .01)).toFixed(3), perRad: +(slide / Math.max(turn, .01)).toFixed(3), dist: +dist.toFixed(2), turn: +turn.toFixed(2), steps, maxLift: +maxLift.toFixed(3), reach: +reach.toFixed(3), nan };
  }, [flat, mode, lock, cg]);
  const out = {};
  for (const m of ['turn', 'crouch', 'strafe', 'walk']) out[m] = [await run(m, 0), await run(m, 1)];
  const cOld = await run('crouch', 0, 1), cProc = await run('crouch', 1, 1);
  await G(() => { const g = __G; g.CRG.on = 0; g.PLANT.on = 1; g.FIK.lock = 1; });
  const T = out.turn, C = out.crouch, S = out.strafe, W = out.walk;
  log('yerinde dönüş: kilitsiz ayaklar gövdeyle kayıyor (karşılaştırma)', T[0].perRad > .2, T[0].perRad + ' m/rad');
  // the idle clip stands wider than the old procedural idle, so unlocked slide is larger (0.65 vs 0.28 m/rad); the residual
  // counted here is mostly the low ends of re-steps, so the check is relative (>= 88 % less) with an absolute cap
  log('yerinde dönüş: kilitle kayma ≥ %88 az (< 0,07 m/rad) ve ayak yeniden adım atıyor', T[1].perRad < .07 && T[1].perRad < T[0].perRad * .12 && T[1].steps >= 6, JSON.stringify(T[1]));
  log('çömelerek yürüme: klip kilitsiz kayıyor (karşılaştırma)', C[0].perM > .2, C[0].perM + ' m/m; prosedürel adım (CRG): ' + cOld.perM + ' → kilitli ' + cProc.perM);
  log('çömelerek yürüme: klip + temas kilidi kayma < 0,05 m/m, gerçek adımlar', C[1].perM < .05 && C[1].steps >= 6, C[0].perM + ' → ' + C[1].perM + ', ' + C[1].steps + ' adım');
  log('savunurken yan adım: kayma < 0,15 m/m', S[1].perM < .15 && S[0].perM > .5, S[0].perM + ' → ' + S[1].perM + ', ' + S[1].steps + ' adım');
  log('normal yürüyüş bozulmadı (< 0,1 m/m)', W[1].perM < .1, W[1].perM);
  log('hız değişmedi', Math.abs(C[0].dist - C[1].dist) < .05 && Math.abs(S[0].dist - S[1].dist) < .05 && Math.abs(W[0].dist - W[1].dist) < .05, [C[0].dist, C[1].dist, S[0].dist, S[1].dist].join(' '));
  log('bacak boyunu aşmıyor, NaN yok', Object.values(out).every((o) => o[1].reach <= 1.0005 && !o[1].nan), Object.values(out).map((o) => o[1].reach).join(' '));
  // a pinned foot keeps its world yaw while the body turns over it
  const fy = await G((p) => { const g = __G; g.tp(p[0], p[1]); g.P.yaw = 0; g.P.st = 'move'; g.IN.mz = 0; for (let i = 0; i < 40; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
    const f = g.HB.leftFoot, yw = () => { const R = g.SK.GR[f], v = [R[2], R[5], R[8]]; return Math.atan2(g.PM[0] * v[0] + g.PM[4] * v[1] + g.PM[8] * v[2], g.PM[2] * v[0] + g.PM[6] * v[1] + g.PM[10] * v[2]); };
    const y0 = yw(); for (let i = 0; i < 10; i++) { g.P.yaw += .02; g.GT.time += 1 / 60; g.step(1 / 60); } return +(yw() - y0).toFixed(3); }, flat);
  log('basan ayak dünyadaki yönünü koruyor (gövde 0,2 rad dönerken)', Math.abs(fy) < .03, fy);
  // switching states never makes a planted foot jump: idle -> walk -> idle -> crouch-walk -> block-strafe -> idle
  const pop = await G((p) => { const g = __G; g.tp(p[0], p[1]); g.P.yaw = 0; g.P.st = 'move'; const B = g.PLD().bones; let worst = 0; const prev = {};
    const seq = [[30, {}], [60, { mz: 1 }], [40, {}], [30, { yaw: 1 }], [60, { mz: 1, crouch: 1 }], [30, { crouch: 1 }], [60, { mx: 1, block: 1 }], [40, {}]];
    for (const [n, o] of seq) for (let i = 0; i < n; i++) { g.IN.mz = o.mz || 0; g.IN.mx = o.mx || 0; g.P.crouch = !!o.crouch; g.IN.blockHeld = !!o.block; if (o.block) { g.P.st = 'block'; g.P.guard = 100; } if (o.yaw) g.P.yaw += .03;
      g.GT.time += 1 / 60; g.step(1 / 60); if (o.block) g.P.yaw = 0;
      for (const S of ['left', 'right']) { const f = g.HB[S + 'Foot'], w = g.mpt(g.PM, g.SK.GP[f]), gap = w[1] - B[f].r[1] - g.hAt(w[0], w[2]);
        if (gap < .01 && prev[S]) worst = Math.max(worst, Math.hypot(w[0] - prev[S][0], w[2] - prev[S][2])); prev[S] = gap < .01 ? w : null; } }
    g.IN.blockHeld = false; g.P.crouch = false; g.P.st = 'move'; return +worst.toFixed(3); }, flat);
  log('durum geçişlerinde yerdeki ayak sıçramıyor (kare başına < 4 cm)', pop < .04, pop + ' m');
  await G((p) => { const g = __G; g.tp(p[0], p[1]); g.P.yaw = 0; g.P.st = 'move'; g.P.crouch = true; g.IN.mz = 1; for (let i = 0; i < 47; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } g.IN.mz = 0;
    g.CAM.yaw = g.P.yaw + Math.PI / 2; g.CAM.dist = 3.2; g.CAM.pitch = .05; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + .5; }, flat);
  await shot('crouch-stride', { wait: 400 });
};
module.exports.pauseAtStart = true;
