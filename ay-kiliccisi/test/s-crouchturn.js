// node test/harness.js test/s-crouchturn.js  -> hero crouch-walk and turn-in-place: planted feet do not skate
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 600 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -12; d <= 12 && ok; d += 2) for (let e = -2; e <= 2 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .25 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz alan bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // mode 'crouch': crouch-walk straight 2 s; mode 'turn': stand still and turn the body at `w` rad/s (as guard/charge facing does)
  const run = (mode, on, w = 3) => G(([p, mode, on, w]) => {
    const g = __G; g.GT.paused = true; window.__noAutoQ = 1; g.FIK.on = 1; g.FIK.lock = 1; g.GAIT.crouchLin = on; g.FIK.turn = on;
    g.tp(p[0] - 4, p[1]); g.P.yaw = Math.PI / 2; g.P.st = 'move'; g.P.vx = g.P.vz = 0; g.IN.mx = 0; g.IN.mz = 0; g.P.sprintHeld = false;
    g.P.crouch = mode === 'crouch'; if (mode === 'crouch') g.IN.mz = 1;
    for (let i = 0; i < 40; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
    const B = g.PLD().bones, prev = {}, prevT = {}, st0 = g.FIK.steps; let toe = 0; let slide = 0, contactT = 0, nan = false, maxV = 0, ox = g.P.x, oz = g.P.z, reach = 0, sink = 0, lifts = 0, lifted = {}, minDist = 9, turned = 0;
    for (let i = 0; i < 150; i++) {
      if (mode === 'turn') { g.P.yaw += w / 60; turned += w / 60; g.P.vx = g.P.vz = 0; }
      g.GT.time += 1 / 60; g.step(1 / 60);
      const fw = {};
      for (const S of ['left', 'right']) { const f = g.HB[S + 'Foot'], wp = g.mpt(g.PM, g.SK.GP[f]); fw[S] = wp; if (!wp.every(isFinite)) nan = true;
        const gap = wp[1] - B[f].r[1] - g.hAt(wp[0], wp[2]), c = gap < .02;
        sink = Math.min(sink, gap);
        if (c && prev[S]) { const d = Math.hypot(wp[0] - prev[S][0], wp[2] - prev[S][2]); slide += d; contactT += 1 / 60; maxV = Math.max(maxV, d * 60); }
        if (!c && !lifted[S]) { lifts++; } lifted[S] = !c;
        const tw = g.mpt(g.PM, g.SK.GP[g.HB[S + 'Toes']]); if (c && prev[S] && prevT[S]) toe += Math.hypot(tw[0] - prevT[S][0], tw[2] - prevT[S][2]); prevT[S] = c ? tw : null;
        prev[S] = c ? wp : null;
        const hp = g.SK.GP[g.HB[S + 'UpperLeg']], ft = g.SK.GP[f]; reach = Math.max(reach, Math.hypot(ft[0] - hp[0], ft[1] - hp[1], ft[2] - hp[2]) / (g.SK.L1 + g.SK.L2)); }
      minDist = Math.min(minDist, Math.hypot(fw.left[0] - fw.right[0], fw.left[2] - fw.right[2]));
    }
    const dist = Math.hypot(g.P.x - ox, g.P.z - oz); g.IN.mz = 0; g.P.crouch = false;
    return { toe: +toe.toFixed(3), steps: g.FIK.steps - st0, slide: +slide.toFixed(3), slidePerM: +(slide / Math.max(dist, .01)).toFixed(3), slidePerRad: +(slide / Math.max(turned, .01)).toFixed(3), maxV: +maxV.toFixed(2), contactT: +contactT.toFixed(2), dist: +dist.toFixed(2), reach: +reach.toFixed(3), sink: +sink.toFixed(3), lifts, minDist: +minDist.toFixed(3), nan };
  }, [flat, mode, on, w]);
  const c0 = await run('crouch', 0), c1 = await run('crouch', 1);
  log('çömelerek yürüme: eski sinüs adımda ayak kayıyor (karşılaştırma)', c0.slidePerM > .15, JSON.stringify(c0));
  log('çömelerek yürüme: kayma < 0,05 m / yürünen m, NaN yok', c1.slidePerM < .05 && !c1.nan, JSON.stringify(c1));
  log('çömelerek yürüme: hız aynı, bacak boyu aşılmıyor, gömülme yok', Math.abs(c1.dist - c0.dist) < .05 && c1.reach <= 1.0005 && c1.sink > -.01, [c0.dist, c1.dist, c1.reach, c1.sink].join(' '));
  const t0 = await run('turn', 0), t1 = await run('turn', 1);
  log('yerinde dönüş 3 rad/s: eskiden tabanlar daire çiziyor (karşılaştırma)', t0.slidePerRad > .2, JSON.stringify(t0));
  log('yerinde dönüş 3 rad/s: bilek < 0,02 m/rad, parmak ucu < 0,1 m toplam', t1.slidePerRad < .02 && t1.toe < .1 && !t1.nan, JSON.stringify(t1));
  log('yerinde dönüş 3 rad/s: adım atıyor, ayaklar çapraz geçmiyor (> 15 cm)', t1.steps >= 6 && t1.minDist > .15, t1.steps + ' adım, ' + t1.minDist);
  const s0 = await run('turn', 0, 1.2), s1 = await run('turn', 1, 1.2);
  log('yavaş dönüş 1,2 rad/s: bilek < 0,02 m/rad, parmak ucu < 0,05 m', s1.slidePerRad < .02 && s1.toe < .05, JSON.stringify({ off: s0, on: s1 }));
  const i1 = await run('turn', 1, 0);
  log('kıpırdamadan dururken adım atmıyor', i1.steps === 0 && i1.slide < .005, JSON.stringify(i1));
  // walk, stop: at most a settling step or two; then start walking again: the plant lets go without a pop
  const wsRun = (on) => G(([p, on]) => { const g = __G; g.FIK.turn = on; g.GAIT.crouchLin = 1; g.tp(p[0] - 6, p[1]); g.P.yaw = Math.PI / 2; g.P.st = 'move'; g.P.crouch = false;
    g.IN.mz = 1; for (let i = 0; i < 60; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } g.IN.mz = 0; const s0 = g.FIK.steps;
    for (let i = 0; i < 120; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } const settle = g.FIK.steps - s0, pinned = g.FIK.sa.filter(Boolean).length;
    let jump = 0, pw = null; g.IN.mz = 1;
    for (let i = 0; i < 30; i++) { g.GT.time += 1 / 60; g.step(1 / 60); const w = g.mpt(g.PM, g.SK.GP[g.HB.leftFoot]); if (pw) jump = Math.max(jump, Math.hypot(w[0] - pw[0], w[2] - pw[2])); pw = w; }
    g.IN.mz = 0; return { settle, pinned, jump: +jump.toFixed(3), rel: g.FIK.sa.filter(Boolean).length }; }, [flat, on]);
  const ws0 = await wsRun(0), ws = await wsRun(1); 
  log('yürüyüp durunca en çok 3 yerleşme adımı, iki ayak sabitleniyor', ws.settle <= 3 && ws.pinned === 2, JSON.stringify(ws));
  log('yeniden yürüyünce sabitleme bırakılıyor, ayak sıçramıyor (en hızlı kare ≤ sabitlemesiz)', ws.rel === 0 && ws.jump <= ws0.jump + .01, JSON.stringify({ off: ws0, on: ws }));
  // on a slope: turning in place keeps the planted feet on the ground
  const slope = await G(() => { const g = __G; for (let r = 20; r < 900; r += 7) for (let a = 0; a < 6.28; a += .3) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0) continue; const s = Math.hypot(g.hAt(x + .5, z) - g.hAt(x - .5, z), g.hAt(x, z + .5) - g.hAt(x, z - .5)); if (s > .25 && s < .45) return [x, z, +s.toFixed(2)]; } return null; });
  if (slope) { const sl = await G(([p]) => { const g = __G; g.FIK.turn = 1; g.tp(p[0], p[1]); g.P.st = 'move'; g.IN.mz = 0; for (let i = 0; i < 40; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
      const B = g.PLD().bones; let worst = 0, sink = 0;
      for (let i = 0; i < 150; i++) { g.P.yaw += 2 / 60; g.GT.time += 1 / 60; g.step(1 / 60); for (const S of ['left', 'right']) { const f = g.HB[S + 'Foot'], w = g.mpt(g.PM, g.SK.GP[f]), gap = w[1] - B[f].r[1] - g.hAt(w[0], w[2]); sink = Math.min(sink, gap); if (!g.FIK.step[S === 'left' ? 0 : 1]) worst = Math.max(worst, Math.abs(gap)); } }
      return { worst: +worst.toFixed(3), sink: +sink.toFixed(3) }; }, [slope]);
    log('eğimde (' + slope[2] + ') yerinde dönüş: basan ayak zeminde (± 3 cm)', sl.worst < .03 && sl.sink > -.03, JSON.stringify(sl)); }
  await G((p) => { const g = __G; g.grassGeo.n = 0; g.tp(p[0], p[1]); g.P.st = 'move'; g.P.crouch = true; g.__lockCam = 1; g.IN.mz = 1; for (let i = 0; i < 47; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } g.IN.mz = 0;
    g.CAM.yaw = g.P.yaw + Math.PI / 2; g.CAM.dist = 3.2; g.CAM.pitch = .05; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + .5; }, flat);
  await shot('crouch-walk', { wait: 400 });
  await G(() => { const g = __G; g.P.crouch = false; g.tp(g.P.x + 3, g.P.z); g.P.st = 'move'; for (let i = 0; i < 40; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
    for (let i = 0; i < 13; i++) { g.P.yaw += 3 / 60; g.GT.time += 1 / 60; g.step(1 / 60); }
    g.CAM.yaw = g.P.yaw + 2.4; g.CAM.dist = 3.0; g.CAM.pitch = .25; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + .5; });
  await shot('turn-step', { wait: 400 });
};
module.exports.pauseAtStart = true;
