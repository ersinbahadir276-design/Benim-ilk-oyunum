// node test/harness.js test/s-crossstep.js -> lock-on cross-over step (run 39): between the slow shuffle and the full-speed
// side-run (stick asking 1.3-2.0 m/s) the trailing foot crosses in front of the lead foot, hips open towards the travel.
// Old = SSTX.on=0 (yawed walk/jog). SHOTS=1 writes look-dev frames (crossstep-new / crossstep-old) to test/out.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const spots = await G(() => { const g = __G; let flat = null, slope = null;
    const grad = (x, z) => Math.hypot(g.hAt(x + .5, z) - g.hAt(x - .5, z), g.hAt(x, z + .5) - g.hAt(x, z - .5));
    for (let r = 5; r < 700 && !(flat && slope); r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; if (g.depthAt(x, z) > 0) continue;
      if (!flat) { let ok = true; for (let d = -10; d <= 10 && ok; d += 2) for (let e = -10; e <= 10 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .25 || g.depthAt(x + d, z + e) > 0) ok = false; if (ok) flat = [x, z]; }
      if (!slope) { let ok = true; for (let d = -4; d <= 4 && ok; d += 2) for (let e = -4; e <= 4 && ok; e += 2) { const q = grad(x + d, z + e); if (q < .15 || q > .35 || g.depthAt(x + d, z + e) > 0) ok = false; } if (ok) slope = [x, z]; } }
    return { flat, slope }; });
  log('düz ve eğimli alan bulundu', !!spots.flat && !!spots.slope, JSON.stringify(spots));
  if (!spots.flat) return;
  const run = (o) => G(([p, o]) => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT; GT.paused = true; window.__noAutoQ = 1; g.SST.on = o.on === undefined ? 1 : o.on; g.SSTX.on = o.x === undefined ? 1 : o.x; g.SST.shift = o.shift === undefined ? .3 : o.shift;
    const B = g.PLD().bones;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - p[0], f.z - p[1]) < 60) f.x += 200;
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - p[0], w.z - p[1]) < 60) w.x += 200;
    g.tp(p[0], p[1]); P.yaw = o.yaw || 0; P.st = 'move'; P.t = 0; P.crouch = false; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0; P.sf = null; g.SST.s = null;
    const tg = g.GOBS.find((f) => !f.dead && !f.boss), fy = o.yaw || 0;
    const pin = () => { tg.x = P.x + Math.sin(fy) * 6; tg.z = P.z + Math.cos(fy) * 6; tg.y = g.hAt(tg.x, tg.z); tg.st = 'idle'; tg.vx = tg.vz = 0; };
    pin(); P.lock = tg; P.cbtAt = GT.clock + 1e3; g.CAM.yaw = fy;
    let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); pin(); P.lock = tg; g.CAM.yaw = fy; for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } };
    for (let i = 0; i < 90; i++) st();// stand in the guard first (the dodge learns the stance's foot spots here)
    IN.mx = o.mx || 0; IN.mz = o.mz || 0; let kI = '', jI = '', xs = 0, crossN = 0, crossFront = 0, ankD = 9, kneeD = 9, ly = 0;
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]), fw = (b) => { const m = g.PM, R = SK.GR[HB[b]], v = [R[2], R[5], R[8]]; return Math.atan2(m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]); };
    const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const prev = {}; let slide = 0, contactT = 0, n = 0, knee = 0, hip = 0, sp = 0, moveA = 0, minSep = 9, minC = 9, reach = 0, jump = 0, pj = null, ox = 0, oz = 0, both = 0, steps = 0, wasUp = [0, 0], sstOn = 0, shS = 0, shN = 0, shMx = 0, hdS = 0;
    const N = Math.round((o.sec || 3) * 60), rel = o.rel ? Math.round(o.rel * 60) : N + 1;
    let settle = -1, endD = 0; let stAI = '', stSlN = 0, stSlI = '', stAnk = 9, stKnee = 9, stSteps = 0, stSlide = 0; const stSw = [g.SST.s && g.SST.s.feet[0].sw, g.SST.s && g.SST.s.feet[1].sw], stPrev = {};
    for (let i = 0; i < N; i++) { st(); if (i === rel) { IN.mx = 0; IN.mz = 0; }
      const J = ['hips', 'head', 'leftFoot', 'rightFoot', 'leftLowerLeg', 'rightLowerLeg', 'leftHand'].map((b) => W(b).map((v, k) => v - [P.x, P.y, P.z][k]));
      if (pj && i >= 20) for (let k = 0; k < J.length; k++) { const d = Math.hypot(J[k][0] - pj[k][0], J[k][1] - pj[k][1], J[k][2] - pj[k][2]); if (d > jump) { jump = d; jI = k + '@' + i + (g.SST.s ? ':' + g.SST.s.feet.map((f) => f.sw ? (f.sw.cx || 0) + '/' + f.sw.t.toFixed(2) : '-').join(',') : ''); } } pj = J;
      if (o.mx2 !== undefined && i === Math.round(o.t2 * 60)) IN.mx = o.mx2;
      if (i >= rel) { if (settle < 0 && !g.SST.s && i > rel + 2) settle = (i - rel) / 60;
        // stop phase (run 40): closing steps, legs never pass through each other, planted feet don't slide
        if (settle < 0 || i < rel + 1 + Math.round((settle + .6) * 60)) { const la = W('leftFoot'), ra = W('rightFoot'), lk = W('leftLowerLeg'), rk = W('rightLowerLeg'); { const ad = Math.hypot(la[0] - ra[0], la[2] - ra[2]); if (ad < stAnk) { stAnk = ad; stAI = (i - rel) + (g.SST.s ? ':w' + g.SST.s.w.toFixed(2) + (g.SST.s.on ? 'on' : 'off') + ':' + g.SST.s.feet.map((f) => f.sw ? (f.sw.cx || 0) + '/' + (f.sw.t / f.sw.T).toFixed(2) : '-').join(',') : ':none') + ':' + P.st; } } stKnee = Math.min(stKnee, Math.hypot(lk[0] - rk[0], lk[1] - rk[1], lk[2] - rk[2]));
          // closing steps = swings the side-step starts after the release (a swing already in the air at the release is not one)
          if (g.SST.s) g.SST.s.feet.forEach((F, k) => { if (F.sw && F.sw !== stSw[k]) { if (i > rel) stSteps++; } stSw[k] = F.sw; });
          // slide: the heel or toe contact point of a foot on the ground (same contact rule as above), per frame
          for (const S of ['left', 'right']) { const f = HB[S + 'Foot'], t = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes');
            const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[t].r[1] - g.hAt(wt[0], wt[2]), ti = gt < ga, cp = ti ? wt : w, c = Math.min(ga, gt) < .03;
            if (c && stPrev[S] && stPrev[S].ti === ti) { const d = Math.hypot(cp[0] - stPrev[S].p[0], cp[2] - stPrev[S].p[2]); if (d > .003) stSlN++; if (d > stSlide) { stSlide = d; stSlI = S[0] + (i - rel) + (ti ? 't' : 'h') + (g.SST.s ? ':w' + g.SST.s.w.toFixed(2) + (g.SST.s.on ? 'on' : 'off') : ':none') + ':' + P.st; } } stPrev[S] = c ? { p: cp, ti } : null; } }
        continue; }
      if (i < 30) { ox = P.x; oz = P.z; for (const S of ['left', 'right']) prev[S] = null; continue; }
      n++; sstOn += g.SST.s ? g.SST.s.w : 0; xs += g.sstX(); ly += Math.abs(P.sf ? P.sf.ly : 0); sp += P.spd; moveA += ang(Math.atan2(P.vx, P.vz) - P.yaw);
      for (const S of ['left', 'right']) { const hp = SK.GP[HB[S + 'UpperLeg']], kn = SK.GP[HB[S + 'LowerLeg']], ak = SK.GP[HB[S + 'Foot']]; knee += Math.abs(Math.atan2(kn[0] - (hp[0] + ak[0]) / 2, kn[2] - (hp[2] + ak[2]) / 2)) / 2; }// knee direction in the body frame (model +z = facing)
      hip += Math.abs(ang(fw('hips') - P.yaw));
      const lf = [Math.cos(P.yaw), -Math.sin(P.yaw)], la = W('leftFoot'), ra = W('rightFoot');
      const sep = (la[0] - ra[0]) * lf[0] + (la[2] - ra[2]) * lf[1]; minSep = Math.min(minSep, sep);
      if (sep < 0) { crossN++; const mv = (P.vx * lf[0] + P.vz * lf[1]) > 0 ? 1 : 0, tr = mv ? ra : la, ld = mv ? la : ra, fw0 = [Math.sin(P.yaw), Math.cos(P.yaw)], sv = Math.hypot(P.vx, P.vz) || 1, uu = [P.vx / sv, P.vz / sv], dd = fw0[0] * uu[0] + fw0[1] * uu[1], nn = [fw0[0] - dd * uu[0], fw0[1] - dd * uu[1]], nl = Math.hypot(nn[0], nn[1]) || 1, fwv = [nn[0] / nl, nn[1] / nl]; if (((tr[0] - ld[0]) * fwv[0] + (tr[2] - ld[2]) * fwv[1]) > .04) crossFront++; }
      { const lk = W('leftLowerLeg'), rk = W('rightLowerLeg'); ankD = Math.min(ankD, Math.hypot(la[0] - ra[0], la[2] - ra[2])); { const kd = Math.hypot(lk[0] - rk[0], lk[1] - rk[1], lk[2] - rk[2]); if (kd < kneeD) { kneeD = kd; kI = i + (g.SST.s ? ':' + g.SST.s.feet.map((f) => f.sw ? (f.sw.cx || 0) + '/' + (f.sw.t / f.sw.T).toFixed(2) : '-').join(',') : ''); } } }
      let up = 0;
      for (const [k, S] of [[0, 'left'], [1, 'right']]) { const f = HB[S + 'Foot'], t = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes'), hp = SK.GP[HB[S + 'UpperLeg']], ak = SK.GP[f];
        const L = Math.hypot(...[0, 1, 2].map((j) => B[HB[S + 'LowerLeg']].r[j] - B[HB[S + 'UpperLeg']].r[j])) + Math.hypot(...[0, 1, 2].map((j) => B[f].r[j] - B[HB[S + 'LowerLeg']].r[j]));
        reach = Math.max(reach, Math.hypot(ak[0] - hp[0], ak[1] - hp[1], ak[2] - hp[2]) / L);
        const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[t].r[1] - g.hAt(wt[0], wt[2]), ti = gt < ga, gap = Math.min(ga, gt), cp = ti ? wt : w, c = gap < .03;
        minC = Math.min(minC, gap); if (!c) up++; if (!c && !wasUp[k]) steps++; wasUp[k] = !c;
        if (c && prev[S] && prev[S].ti === ti) { slide += Math.hypot(cp[0] - prev[S].p[0], cp[2] - prev[S].p[2]); contactT += 1 / 60; }
        prev[S] = c ? { p: cp, ti } : null; }
      if (up === 2) both++;
      if (up === 1) { const sup = wasUp[0] ? 1 : 0, hp = W('hips'), hd = W('head'), mid = [(la[0] + ra[0]) / 2, (la[2] + ra[2]) / 2], sg = sup === 0 ? 1 : -1;
        const d = ((hp[0] - mid[0]) * lf[0] + (hp[2] - mid[1]) * lf[1]) * sg; shS += d; shN++; shMx = Math.max(shMx, d);
        hdS += ((hd[0] - mid[0]) * lf[0] + (hd[2] - mid[1]) * lf[1]) * sg; } }
    const dist = Math.hypot(P.x - ox, P.z - oz);
    if (o.rel) { const S = g.SST; endD = 0; }
    const r = { sst: +(sstOn / Math.max(n, 1)).toFixed(2), spd: +(sp / Math.max(n, 1)).toFixed(2), moveA: +(moveA / Math.max(n, 1)).toFixed(2), knee: +(knee / Math.max(n, 1)).toFixed(2), hip: +(hip / Math.max(n, 1)).toFixed(2),
      slidePerM: +(slide / Math.max(dist, .01)).toFixed(3), contactT: +contactT.toFixed(2), dist: +dist.toFixed(2), minSep: +minSep.toFixed(3), minC: +minC.toFixed(3), reach: +reach.toFixed(3), jump: +jump.toFixed(3), both, steps, settle, nan, shift: +(shS / Math.max(shN, 1)).toFixed(3), shMx: +shMx.toFixed(3), head: +(hdS / Math.max(shN, 1)).toFixed(3), ly: P.sf ? +P.sf.ly.toFixed(2) : 0, xs: +(xs / Math.max(n, 1)).toFixed(2), lyAvg: +(ly / Math.max(n, 1)).toFixed(2), cross: +(crossN / Math.max(n, 1)).toFixed(2), crossFront: +(crossFront / Math.max(crossN, 1)).toFixed(2), ankD: +ankD.toFixed(3), kneeD: +kneeD.toFixed(3), jI, kI, stAnk: +stAnk.toFixed(3), stKnee: +stKnee.toFixed(3), stSteps, stSlide: +stSlide.toFixed(4), stSlI, stSlN, stAI };
    IN.mx = 0; IN.mz = 0; P.lock = null; g.SST.on = 1; g.SSTX.on = 1; g.SST.shift = .3; return r;
  }, [o.p || spots.flat, o]);
  const mid = .75, hi = .88;
  const R = {
    newR: await run({ mx: mid }), newL: await run({ mx: -mid }), oldR: await run({ mx: mid, x: 0 }), oldL: await run({ mx: -mid, x: 0 }),
    hiR: await run({ mx: hi }), hiOld: await run({ mx: hi, x: 0 }), stand: await run({ sec: 1.5 }), slowR: await run({ mx: .45 }),
    full: await run({ mx: 1, sec: 2 }), fullOld: await run({ mx: 1, sec: 2, x: 0 }), diag: await run({ mx: mid, mz: -mid * .3, sec: 2.5 }),
    up: await run({ mx: .45, mx2: mid, t2: 1.5, sec: 3.5 }), down: await run({ mx: mid, mx2: .45, t2: 1.5, sec: 3.5 }), stop: await run({ mx: mid, sec: 4, rel: 2 }), stopL: await run({ mx: -mid, sec: 4, rel: 2 }), stopHi: await run({ mx: hi, sec: 4, rel: 2 }),
  };
  if (spots.slope) { R.slopeA = await run({ mx: mid, p: spots.slope }); R.slopeB = await run({ mx: -mid, p: spots.slope, yaw: 1.57 }); }
  for (const k in R) console.log(k, JSON.stringify(R[k]));
  const deg = (v) => Math.round(v * 57.3), cm = (v) => Math.round(v * 100);
  const NEW = [R.newR, R.newL, R.hiR, R.diag, R.slopeA, R.slopeB].filter(Boolean);
  log('çapraz adım devrede (1,3–2,0 m/s: sağ/sol/hızlı/çapraz/eğim)', NEW.every((r) => r.xs > .85), NEW.map((r) => r.xs).join('/'));
  log('gidiş yönü ve hız değişmedi', [[R.newR, R.oldR], [R.newL, R.oldL], [R.hiR, R.hiOld]].every(([a, b]) => Math.abs(a.spd - b.spd) < .05 && Math.abs(a.moveA - b.moveA) < .05), R.newR.spd + ' / eski ' + R.oldR.spd + ', ' + R.hiR.spd + ' / eski ' + R.hiOld.spd + ' m/s');
  log('kalça gidiş yönüne yarı açık (yana koşudaki 90° yerine ~22°)', NEW.every((r) => r.lyAvg > .3 && r.lyAvg < .45) && R.oldR.lyAvg > 1.3, NEW.map((r) => deg(r.lyAvg)).join('/') + '° (eski ' + deg(R.oldR.lyAvg) + '°)');
  log('dizler eskisinden öne bakıyor (≥ 10° daha az yana)', [[R.newR, R.oldR], [R.newL, R.oldL], [R.hiR, R.hiOld]].every(([a, b]) => a.knee < b.knee - .17), [[R.newR, R.oldR], [R.newL, R.oldL], [R.hiR, R.hiOld]].map(([a, b]) => deg(a.knee) + '° (eski ' + deg(b.knee) + '°)').join(', '));
  log('arka ayak öne çaprazlanıyor (adım zamanının ≥ %20\'si çapraz, çaprazken arka ayak gidişe dik yönde ≥ 4 cm önde)', NEW.every((r) => r.cross > .2 && r.crossFront > .9), NEW.map((r) => Math.round(r.cross * 100) + '% / önde ' + Math.round(r.crossFront * 100) + '%').join('; '));
  log('bacaklar birbirinin içinden geçmiyor (bilekler ≥ 8 cm, diz merkezleri ≥ 8 cm)', NEW.every((r) => r.ankD > .08 && r.kneeD > .08), NEW.map((r) => cm(r.ankD) + '/' + cm(r.kneeD)).join('; ') + ' cm (eski ' + cm(R.oldR.ankD) + '/' + cm(R.oldR.kneeD) + ')');
  log('basan ayak kaymıyor (düzde ≤ 0,02, eğimde ≤ 0,045 m/m)', NEW.every((r, k) => r.slidePerM <= (k >= 4 ? .045 : .02) && r.contactT > 1), NEW.map((r) => r.slidePerM).join('/') + ' m/m (eski ' + R.oldR.slidePerM + '/' + R.oldL.slidePerM + ')');
  log('adım atıyor, uçuş yok (iki ayak havada ≤ 2 kare)', NEW.every((r) => r.steps >= 6 && r.both <= 2), NEW.map((r) => r.steps + ' adım/' + r.both).join('; '));
  log('ayak gömülmüyor (≥ −2 cm), bacak gerilmiyor (≤ 0,995)', NEW.every((r) => r.minC > -.02 && r.reach <= .995), NEW.map((r) => cm(r.minC) + ' cm/' + r.reach).join('; '));
  log('sarsıntı: kare başı eklem kayması eski yana koşudan büyük değil', [[R.newR, R.oldR], [R.newL, R.oldL], [R.hiR, R.hiOld]].every(([a, b]) => a.jump <= Math.max(b.jump, .06) * 1.1), [[R.newR, R.oldR], [R.newL, R.oldL], [R.hiR, R.hiOld]].map(([a, b]) => cm(a.jump) + ' (eski ' + cm(b.jump) + ')').join(', ') + ' cm');
  log('yavaşta kapalı-adım (çapraz yok), tam hızda yana koşu eskisi gibi', R.slowR.xs === 0 && R.slowR.minSep > .12 && R.full.sst === 0 && Math.abs(R.full.ly - R.fullOld.ly) < .05, 'yavaş xs ' + R.slowR.xs + ', tam hız sst ' + R.full.sst + ' bacak ' + deg(R.full.ly) + '°');
  log('hızlanma / yavaşlama: sarsıntı iki sabit yürüyüşün kötüsünden büyük değil, ayak kaymıyor', [R.up, R.down].every((r) => r.jump <= Math.max(R.oldR.jump, R.slowR.jump, .06) * 1.1 && r.slidePerM <= .02 && r.both <= 2), [R.up, R.down].map((r) => cm(r.jump) + ' cm, ' + r.slidePerM + ' m/m').join('; ') + ' (yavaş kapalı-adım ' + cm(R.slowR.jump) + ', eski yana koşu ' + cm(R.oldR.jump) + ' cm)');
  const STOPS = [R.stop, R.stopL, R.stopHi];
  log('durunca ≤ 1,3 sn içinde (yavaşlama dahil) savunma duruşuna döner (39. turda 1,77 sn)', STOPS.every((r) => r.settle > 0 && r.settle <= 1.3), STOPS.map((r) => r.settle.toFixed(2)).join(' / ') + ' sn');
  log('duruşta en çok 2 kapanış adımı (çapraz ayak önce yerine)', STOPS.every((r) => r.stSteps <= 2), STOPS.map((r) => r.stSteps).join(' / ') + ' adım');
  // (stop phase measured until 0.6 s after the side-step has handed the feet back to the guard's plant lock; 39. tur: 52-141 mm in one frame, 12-13 frames over 3 mm)
  log('duruş ve savunmaya devirde bacaklar iç içe geçmiyor (bilek ≥ 10 cm, 49. tur, diz ≥ 8 cm), basan ayak kaymıyor (kare başı ≤ 8 mm, 3 mm üstü ≤ 2 kare)', STOPS.every((r) => r.stAnk > .1 && r.stKnee > .08 && r.stSlide <= .008 && r.stSlN <= 2), STOPS.map((r) => Math.round(r.stAnk * 100) + '/' + Math.round(r.stKnee * 100) + ' cm, ' + (r.stSlide * 1000).toFixed(1) + ' mm, ' + r.stSlN + ' kare').join('; '));
  log('NaN yok', Object.values(R).every((r) => !r.nan));
  if (process.env.SHOTS) for (const [nm, on] of [['crossstep-new', 1], ['crossstep-old', 0]]) for (const fr of [38, 46, 54]) {
    await G(([p, on, fr]) => { const g = __G, P = g.P; g.SSTX.on = on; g.GT.paused = true; g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.vx = P.vz = 0; P.sf = null; g.SST.s = null; const tg = g.GOBS.find((f) => !f.dead && !f.boss);
      const pin = () => { tg.x = P.x; tg.z = P.z + 5; tg.y = g.hAt(tg.x, tg.z); tg.st = 'idle'; }; pin(); P.lock = tg; P.cbtAt = g.GT.clock + 1e3; g.CAM.yaw = 0;
      for (let i = 0; i < 90; i++) { g.GT.time += 1 / 60; g.step(1 / 60); pin(); P.lock = tg; g.CAM.yaw = 0; }
      g.IN.mx = .75; for (let i = 0; i < fr; i++) { g.GT.time += 1 / 60; g.step(1 / 60); pin(); P.lock = tg; g.CAM.yaw = 0; }
      g.__lockCam = true; const C = g.CAM; C.tx = P.x; C.tz = P.z; C.ty = P.y + .9; C.yaw = P.yaw + 2.6; C.pitch = .1; C.dist = 3.6; g.IN.mx = 0; }, [spots.flat, on, fr]);
    await shot(nm + '-' + fr, { wait: 400 });
  }
  await G(() => { __G.__lockCam = false; __G.P.lock = null; __G.SSTX.on = 1; });
};
