// node test/harness.js test/s-strafe.js -> lock-on strafe (run 23): facing the locked target while side-stepping,
// backing off and circling; lower body turns to the travel direction, torso and guard stay square; feet don't skate.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 600 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -14; d <= 14 && ok; d += 2) for (let e = -14; e <= 14 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .3 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz alan bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // one run: lock (or not) a goblin 6 m ahead, hold the stick (mx, mz) for `sec` s, measure facing, travel, legs, feet
  const run = (o) => G(([p, o]) => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT; GT.paused = true; window.__noAutoQ = 1; g.STRAFE.on = o.on === undefined ? 1 : o.on; g.FIK.lock = o.fl === undefined ? 1 : o.fl; if (o.back !== undefined) g.STRAFE.back = o.back;
    const B = g.PLD().bones;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - p[0], f.z - p[1]) < 60) { f.x += 200; }
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - p[0], w.z - p[1]) < 60) { w.x += 200; }
    g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.t = 0; P.crouch = false; P.sprintHeld = !!o.sprint; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0; P.sf = null;
    const tg = g.GOBS.find((f) => !f.dead && !f.boss); const pin = () => { tg.x = o.tx === undefined ? p[0] : o.tx; tg.z = o.tz === undefined ? p[1] + 6 : o.tz; tg.y = g.hAt(tg.x, tg.z); tg.st = 'idle'; tg.vx = tg.vz = 0; };
    pin(); P.lock = o.lock === false ? null : tg; P.cbtAt = GT.clock + 1e3; g.CAM.yaw = 0;
    let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); pin(); if (o.lock !== false && !o.sprint) P.lock = tg; for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } };
    for (let i = 0; i < 40; i++) st();
    IN.mx = o.mx || 0; IN.mz = o.mz || 0;
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]), fw = (b) => { const m = g.PM, R = SK.GR[HB[b]], v = [R[2], R[5], R[8]]; return Math.atan2(m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]); };
    const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const prev = {}; let chestM = 0, slide = 0, contactT = 0, maxFace = 0, maxChest = 0, sumSp = 0, nSp = 0, minGap = 9, minC = 9, gW = 9, two = 9, ox = 0, oz = 0, ph0 = 0, phDir = 0, lyS = 0, hipYaw = 0, moveA = 0, dBeg = 0, jump = 0, pj = null;
    const N = Math.round((o.sec || 3) * 60);
    for (let i = 0; i < N; i++) { const ph = g.CGAIT.ph; st();
      if (o.flip && i === Math.round(N / 2)) { IN.mx = o.flip[0]; IN.mz = o.flip[1]; }
      const J = ['hips', 'head', 'leftHand', 'rightHand', 'leftFoot', 'rightFoot', 'leftLowerLeg', 'rightLowerLeg'].map((b) => W(b).map((v, k) => v - [P.x, P.y, P.z][k]));
      if (pj && i >= 45) for (let k = 0; k < J.length; k++) jump = Math.max(jump, Math.hypot(J[k][0] - pj[k][0], J[k][1] - pj[k][1], J[k][2] - pj[k][2])); pj = J;
      if (i < 45) { ox = P.x; oz = P.z; dBeg = Math.hypot(tg.x - P.x, tg.z - P.z); for (const S of ['left', 'right']) prev[S] = null; continue; }
      const toT = Math.atan2(tg.x - P.x, tg.z - P.z);
      maxFace = Math.max(maxFace, Math.abs(ang(P.yaw - toT))); maxChest = Math.max(maxChest, Math.abs(ang(fw('upperChest') - toT))); chestM += ang(fw('upperChest') - toT);
      hipYaw += ang(fw('hips') - P.yaw); sumSp += P.spd; nSp++; moveA += ang(Math.atan2(P.vx, P.vz) - P.yaw); lyS += P.sf ? P.sf.ly : 0;
      let d = g.CGAIT.ph - ph; if (d > .5) d -= 1; if (d < -.5) d += 1; phDir += d;
      gW = Math.min(gW, g.cbtArmW()); two = Math.min(two, P.ps.two);
      const la = W('leftFoot'), ra = W('rightFoot'); minGap = Math.min(minGap, Math.hypot(la[0] - ra[0], la[2] - ra[2]));
      for (const S of ['left', 'right']) { const f = HB[S + 'Foot'], t = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes');
        const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[t].r[1] - g.hAt(wt[0], wt[2]), ti = gt < ga, gap = Math.min(ga, gt), cp = ti ? wt : w, c = gap < .03;
        minC = Math.min(minC, gap);
        if (c && prev[S] && prev[S].ti === ti) { slide += Math.hypot(cp[0] - prev[S].p[0], cp[2] - prev[S].p[2]); contactT += 1 / 60; }
        prev[S] = c ? { p: cp, ti } : null; } }
    const n = Math.max(nSp, 1), dist = Math.hypot(P.x - ox, P.z - oz);
    const r = { yaw: +P.yaw.toFixed(3), face: +maxFace.toFixed(3), chest: +maxChest.toFixed(3), chestM: +(chestM / Math.max(nSp, 1)).toFixed(3), spd: +(sumSp / n).toFixed(2), moveA: +(moveA / n).toFixed(2), hipYaw: +(hipYaw / n).toFixed(2), ly: +(lyS / n).toFixed(2),
      back: P.sf ? P.sf.back : 0, sfw: P.sf ? +P.sf.w.toFixed(2) : 0, phDir: +phDir.toFixed(2), slidePerM: +(slide / Math.max(dist, .01)).toFixed(3), contactT: +contactT.toFixed(2), dist: +dist.toFixed(2),
      minGap: +minGap.toFixed(3), minC: +minC.toFixed(3), gW: +gW.toFixed(2), two: +two.toFixed(2), dTgt: +(Math.hypot(tg.x - P.x, tg.z - P.z) - dBeg).toFixed(2), jump: +jump.toFixed(3), nan };
    IN.mx = 0; IN.mz = 0; P.sprintHeld = false; P.lock = null; g.STRAFE.on = 1; g.FIK.lock = 1; g.STRAFE.back = 1.5; return r;
  }, [flat, o]);
  // IN.mx = +1 / -1: right / left of the camera (camera follows the locked target), IN.mz = -1: away from it
  const side = await run({ mx: 1, sec: 3 }), sideL = await run({ mx: -1, sec: 3 }), back = await run({ mz: -1, sec: 3 }), diag = await run({ mx: 1, mz: 1, sec: 2.5 }), dback = await run({ mx: -1, mz: -1, sec: 3 });
  const fwd = await run({ mz: 1, sec: 2.5, lock: false, tz: flat[1] + 60 });// reference: plain forward walk, no lock
  const fwdL = await run({ mz: .45, sec: 2.5, lock: false, tz: flat[1] + 60 });// slow reference walk (~1.7 m/s)
  const fwdK = await run({ mz: 1, sec: 2.5, tz: flat[1] + 15 });// locked walk straight at the target (2.2 m/s, guard up, no lower-body yaw)
  const sprint = await run({ mx: 1, sec: 2, sprint: true }), off = await run({ mx: 1, sec: 2, on: 0 }), free = await run({ mx: 1, sec: 2, lock: false });
  const flip = await run({ mx: 1, sec: 4, flip: [0, -1] }), circle = await run({ mx: 1, sec: 6 });
  const R = { fwdK, side, sideL, back, diag, dback, fwd, fwdL, sprint, off, free, flip, circle }; for (const k in R) console.log(k, JSON.stringify(R[k]));
  const cost = await G(() => { const g = __G; g.P.lock = null; const t0 = performance.now(); for (let i = 0; i < 4000; i++) { g.strafeGait(1 / 60, 2); g.strafeTwist(.4); } return (performance.now() - t0) / 4000; });
  const f2 = (v) => (+v).toFixed(2), cm = (v) => Math.round(v * 100), deg = (v) => Math.round(v * 57.3);
  log('yana adım: yüz hedefte kalır (≤ 6°); göğüs ortalamada hedefe dönük (≤ 8°), yürüyüş salınımı düz yürüyüşten büyük değil', side.face < .105 && sideL.face < .105 && Math.abs(side.chestM - fwdK.chestM) < .14 && Math.abs(sideL.chestM - fwdK.chestM) < .14 && side.chest < fwdK.chest + .1 && sideL.chest < fwdK.chest + .1, 'yüz ' + deg(side.face) + '°/' + deg(sideL.face) + '°, göğüs ort. ' + deg(side.chestM) + '°/' + deg(sideL.chestM) + '° (hedefe düz yürüyüş ' + deg(fwdK.chestM) + '°), en çok ' + deg(side.chest) + '°/' + deg(sideL.chest) + '° (düz ' + deg(fwdK.chest) + '°)');
  log('yana adım: gerçekten yana gidiyor (85–95°), 2,0–2,4 m/s', Math.abs(Math.abs(side.moveA) - 1.571) < .09 && Math.abs(Math.abs(sideL.moveA) - 1.571) < .09 && Math.sign(side.moveA) !== Math.sign(sideL.moveA) && side.spd > 2 && side.spd < 2.4, deg(side.moveA) + '° / ' + deg(sideL.moveA) + '°, ' + f2(side.spd) + ' m/s');
  // (run 48: the pelvis takes at least |ly| - STRAFE.thMax, so the full side-run has ~53° of pelvis and ≤ 40° thigh twist)
  log('yana adım: alt gövde gidiş yönüne döner, kalça payı strafeHip (uyluk burulması ≤ 42°)', Math.abs(side.ly - side.moveA) < .08 && Math.abs(sideL.ly - sideL.moveA) < .08 && Math.abs(side.hipYaw) > .8 && Math.abs(side.hipYaw) < 1.1 && Math.abs(side.ly - side.hipYaw) < .74 && Math.abs(sideL.ly - sideL.hipYaw) < .74, 'bacak ' + deg(side.ly) + '°, kalça ' + deg(side.hipYaw) + '°, uyluk ' + deg(side.ly - side.hipYaw) + '°/' + deg(sideL.ly - sideL.hipYaw) + '°');
  log('yana adım: savunma kolları kalkık, iki el kabzada', side.gW > .9 && side.two > .9, 'gW ' + side.gW + ', two ' + side.two);
  log('geri adım: hedefe bakarak geri çekilir, 1,35–1,65 m/s, adım döngüsü ters döner', back.back === 1 && back.phDir < -1 && back.face < .08 && Math.abs(Math.abs(back.moveA) - 3.14) < .1 && back.spd > 1.35 && back.spd < 1.65, 'faz ' + back.phDir + ', ' + f2(back.spd) + ' m/s, gidiş ' + deg(back.moveA) + '°');
  log('çapraz ileri: ileri döngü, bacaklar 45° döner', diag.back === 0 && diag.phDir > 1 && Math.abs(Math.abs(diag.ly) - .785) < .08, 'bacak ' + deg(diag.ly) + '°');
  log('çapraz geri: ters döngü, bacaklar geri yönün 45° yanına döner', dback.back === 1 && dback.phDir < -1 && Math.abs(Math.abs(dback.ly) - .785) < .1, 'bacak ' + deg(dback.ly) + '°');
  // (floor .045: since run 24 every walk starts from the walk loop's passing pose, so which foot leads depends on the old
  // phase; the reference walks then measure .006-.013 m/m and the back diagonal .032-.038 depending on that alone)
  const lim = Math.max(Math.max(fwd.slidePerM, fwdL.slidePerM, fwdK.slidePerM) * 1.6 + .01, .045);
  log('basan ayak kaymaz: yana/geri/çapraz kayma ≈ düz yürüyüş kadar', [side, sideL, back, diag, dback].every((r) => r.slidePerM < lim && r.contactT > .8), 'yana ' + side.slidePerM + '/' + sideL.slidePerM + ', geri ' + back.slidePerM + ', çapraz ' + diag.slidePerM + '/' + dback.slidePerM + ' m/m (düz yürüyüş ' + fwd.slidePerM + ' / yavaş ' + fwdL.slidePerM + ' / kilitli ' + fwdK.slidePerM + ', sınır ' + lim.toFixed(3) + ')');
  log('ayaklar birbirine girmiyor (bilekler arası ≥ 9 cm)', [side, sideL, back, diag, dback].every((r) => r.minGap > .09), [side, sideL, back, diag, dback].map((r) => cm(r.minGap)).join('/') + ' cm');
  log('ayaklar yere gömülmüyor (≥ −2 cm)', [side, sideL, back, diag, dback].every((r) => r.minC > -.02), [side, sideL, back, diag, dback].map((r) => cm(r.minC)).join('/') + ' cm');
  log('kilitliyken depar: serbest koşu (yüz gidiş yönüne döner, alt gövde düz)', sprint.sfw < .05 && Math.abs(sprint.moveA) < .2 && Math.abs(sprint.ly) < .05, JSON.stringify({ moveA: sprint.moveA, ly: sprint.ly, sfw: sprint.sfw }));
  log('kilit yokken eski davranış (gidiş yönüne döner)', free.sfw === 0 && Math.abs(free.moveA) < .2 && free.ly === 0, JSON.stringify({ moveA: free.moveA, sfw: free.sfw }));
  log('STRAFE.on=0 eski koşuyu geri getirir', off.sfw === 0 && Math.abs(off.moveA) < .2 && off.ly === 0, JSON.stringify({ moveA: off.moveA, sfw: off.sfw }));
  log('yandan geriye geçiş sarsıntısız (kare başı eklem kayması sabit kilitli yürüyüşlerden büyük değil)', flip.back === 1 && flip.jump <= Math.max(fwdK.jump, side.jump, sideL.jump, back.jump, diag.jump, dback.jump) * 1.05, 'geçiş ' + cm(flip.jump) + ' cm/kare (sabit yürüyüşler: kilitli ileri ' + cm(fwdK.jump) + ', yana ' + cm(side.jump) + '/' + cm(sideL.jump) + ', geri ' + cm(back.jump) + ', çapraz ' + cm(diag.jump) + '/' + cm(dback.jump) + '; serbest koşu ' + cm(fwd.jump) + ')');
  log('hedefin çevresinde dönme: mesafe 6 sn\'de ≤ 1,6 m açılır, yüz hedefte', circle.dTgt < 1.6 && circle.face < .12, '+' + f2(circle.dTgt) + ' m, yüz ' + deg(circle.face) + '°');
  log('NaN yok', Object.values(R).every((r) => !r.nan));
  log('maliyet < 0,02 ms/kare', cost < .02, cost.toFixed(4) + ' ms');
  // look-dev: mid side-step and back-step, seen from the side
  for (const [nm, o] of [['strafe-side', { mx: 1 }], ['strafe-back', { mz: -1 }]]) {
    await G(([p, o]) => { const g = __G, P = g.P; g.GT.paused = true; g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.vx = P.vz = 0; const tg = g.GOBS.find((f) => !f.dead && !f.boss);
      const pin = () => { tg.x = p[0]; tg.z = p[1] + 4; tg.y = g.hAt(tg.x, tg.z); tg.st = 'idle'; }; pin(); P.lock = tg; P.cbtAt = g.GT.clock + 1e3; g.IN.mx = o.mx || 0; g.IN.mz = o.mz || 0;
      for (let i = 0; i < 100; i++) { g.GT.time += 1 / 60; g.step(1 / 60); pin(); P.lock = tg; }
      g.__lockCam = true; const C = g.CAM; C.tx = P.x; C.tz = P.z; C.ty = P.y + 1; C.yaw = P.yaw + 1.2; C.pitch = .12; C.dist = 4.2; g.IN.mx = g.IN.mz = 0; }, [flat, o]);
    await shot(nm, { wait: 400 });
  }
  await G(() => { __G.__lockCam = false; __G.P.lock = null; });
};
