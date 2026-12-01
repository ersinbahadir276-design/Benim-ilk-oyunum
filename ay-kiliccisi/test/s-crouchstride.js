// node test/harness.js test/s-crouchstride.js  -> crouch-walk gait: planted feet do not slide, the crouch stays low
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 600 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -12; d <= 12 && ok; d += 2) for (let e = -2; e <= 2 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .25 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz alan bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // crouch-walk straight (or with a turn) and measure horizontal slide of each ankle while in ground contact
  const run = (o) => G(([p, o]) => {
    const g = __G; g.GT.paused = true; window.__noAutoQ = 1; g.FIK.on = 1; g.FIK.lock = o.lock; g.GAIT.lin = o.lin; g.tp(p[0] - 6, p[1]); g.P.yaw = Math.PI / 2; g.P.st = 'move';
    g.P.crouch = true; g.P.sprintHeld = false; g.IN.mx = 0; g.IN.mz = 1;
    const B = g.PLD().bones, prev = {}; let slide = 0, contactT = 0, nan = false, maxV = 0, ox = g.P.x, oz = g.P.z, reach = 0, pelMin = 9, pelMax = -9, air = 0, n = 0;
    for (let i = 0; i < 210; i++) { g.GT.time += 1 / 60; if (o.turn) { const a = (i / 60) * o.turn; g.IN.mx = Math.sin(a); g.IN.mz = Math.cos(a); } g.step(1 / 60);
      if (i < 40) { ox = g.P.x; oz = g.P.z; for (const S of ['left', 'right']) prev[S] = null; continue; }
      let anyC = false;
      for (const S of ['left', 'right']) { const f = g.HB[S + 'Foot'], w = g.mpt(g.PM, g.SK.GP[f]); if (!w.every(isFinite)) nan = true;
        const gap = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), c = gap < .03; if (c) anyC = true;
        if (c && prev[S]) { const d = Math.hypot(w[0] - prev[S][0], w[2] - prev[S][2]); slide += d; contactT += 1 / 60; maxV = Math.max(maxV, d * 60); }
        prev[S] = c ? w : null;
        const hp = g.SK.GP[g.HB[S + 'UpperLeg']], ft = g.SK.GP[f]; reach = Math.max(reach, Math.hypot(ft[0] - hp[0], ft[1] - hp[1], ft[2] - hp[2]) / (g.SK.L1 + g.SK.L2)); }
      if (!anyC) air++; n++;
      const hip = g.mpt(g.PM, g.SK.GP[g.HB.hips]); const ph = hip[1] - g.hAt(hip[0], hip[2]); pelMin = Math.min(pelMin, ph); pelMax = Math.max(pelMax, ph);
    }
    const dist = Math.hypot(g.P.x - ox, g.P.z - oz); g.IN.mz = 0; g.IN.mx = 0; g.P.crouch = false;
    return { slidePerM: +(slide / Math.max(dist, .01)).toFixed(3), maxV: +maxV.toFixed(2), dist: +dist.toFixed(2), reach: +reach.toFixed(3), nan, hip: [+pelMin.toFixed(3), +pelMax.toFixed(3)], noContact: +(air / n).toFixed(2), contactT: +contactT.toFixed(2) };
  }, [flat, o]);
  const old = await run({ lock: 0, lin: 0 }), off = await run({ lock: 0, lin: 1 }), on = await run({ lock: 1, lin: 1 }), turn = await run({ lock: 1, lin: 1, turn: 1.1 }), turnOld = await run({ lock: 0, lin: 0, turn: 1.1 });
  log('eski çömelme adımı: basan ayak kayıyor (karşılaştırma)', old.slidePerM > .3, JSON.stringify(old));
  log('çömelme adımı + kilit: kayma < 0,1 m / yürünen m', on.slidePerM < .1 && !on.nan, JSON.stringify({ off, on }));
  log('çömelme: en hızlı kayma < 1,2 m/s', on.maxV < 1.2, old.maxV + ' → ' + on.maxV);
  log('dönerek çömelme: kayma < 0,15 m / m', turn.slidePerM < .15 && !turn.nan, turnOld.slidePerM + ' → ' + turn.slidePerM);
  log('her an en az bir ayak yerde (çömelme sürünmez, sıçramaz)', on.noContact < .05, on.noContact);
  log('bacak boyunu aşmıyor', on.reach <= 1.0005 && turn.reach <= 1.0005, on.reach + ' / ' + turn.reach);
  log('kalça alçakta kalıyor (gizlilik boyu değişmiyor)', Math.abs(on.hip[0] - old.hip[0]) < .06 && on.hip[1] < old.hip[1] + .06, JSON.stringify({ old: old.hip, on: on.hip }));
  log('çömelme hızı değişmiyor', Math.abs(on.dist - old.dist) < .05, old.dist + ' / ' + on.dist);
  await G((p) => { const g = __G; g.FIK.lock = 1; g.GAIT.lin = 1; g.tp(p[0], p[1]); g.P.st = 'move'; g.P.crouch = true; g.IN.mz = 1; for (let i = 0; i < 52; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } g.IN.mz = 0;
    g.CAM.yaw = g.P.yaw + Math.PI / 2; g.CAM.dist = 3.0; g.CAM.pitch = .05; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + .5; g.__lockCam = 1; }, flat);
  await shot('crouch-stride', { wait: 400 });
};
module.exports.pauseAtStart = true;
