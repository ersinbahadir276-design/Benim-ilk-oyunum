// node test/harness.js test/s-sidestep.js -> slow lock-on side-step (run 37): step-close shuffle instead of the yawed walk.
// SHOTS=1 also writes look-dev frames (sidestep-new / sidestep-old) to test/out.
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
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT; GT.paused = true; window.__noAutoQ = 1; g.SST.on = o.on === undefined ? 1 : o.on; g.SST.shift = o.shift === undefined ? .3 : o.shift;
    const B = g.PLD().bones;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - p[0], f.z - p[1]) < 60) f.x += 200;
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - p[0], w.z - p[1]) < 60) w.x += 200;
    g.tp(p[0], p[1]); P.yaw = o.yaw || 0; P.st = 'move'; P.t = 0; P.crouch = false; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0; P.sf = null; g.SST.s = null;
    const tg = g.GOBS.find((f) => !f.dead && !f.boss), fy = o.yaw || 0;
    const pin = () => { tg.x = P.x + Math.sin(fy) * 6; tg.z = P.z + Math.cos(fy) * 6; tg.y = g.hAt(tg.x, tg.z); tg.st = 'idle'; tg.vx = tg.vz = 0; };
    pin(); P.lock = tg; P.cbtAt = GT.clock + 1e3; g.CAM.yaw = fy;
    let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); pin(); P.lock = tg; g.CAM.yaw = fy; for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } };
    for (let i = 0; i < 90; i++) st();// stand in the guard first (the dodge learns the stance's foot spots here)
    IN.mx = o.mx || 0; IN.mz = o.mz || 0;
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]), fw = (b) => { const m = g.PM, R = SK.GR[HB[b]], v = [R[2], R[5], R[8]]; return Math.atan2(m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]); };
    const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const prev = {}; let slide = 0, contactT = 0, n = 0, knee = 0, hip = 0, sp = 0, moveA = 0, minSep = 9, minC = 9, reach = 0, jump = 0, pj = null, ox = 0, oz = 0, both = 0, steps = 0, wasUp = [0, 0], sstOn = 0, shS = 0, shN = 0, shMx = 0, hdS = 0;
    const N = Math.round((o.sec || 3) * 60), rel = o.rel ? Math.round(o.rel * 60) : N + 1;
    let settle = -1, endD = 0;
    for (let i = 0; i < N; i++) { st(); if (i === rel) { IN.mx = 0; IN.mz = 0; }
      const J = ['hips', 'head', 'leftFoot', 'rightFoot', 'leftLowerLeg', 'rightLowerLeg', 'leftHand'].map((b) => W(b).map((v, k) => v - [P.x, P.y, P.z][k]));
      if (pj && i >= 20) for (let k = 0; k < J.length; k++) jump = Math.max(jump, Math.hypot(J[k][0] - pj[k][0], J[k][1] - pj[k][1], J[k][2] - pj[k][2])); pj = J;
      if (i >= rel) { if (settle < 0 && !g.SST.s && i > rel + 2) settle = (i - rel) / 60; continue; }
      if (i < 30) { ox = P.x; oz = P.z; for (const S of ['left', 'right']) prev[S] = null; continue; }
      n++; sstOn += g.SST.s ? g.SST.s.w : 0; sp += P.spd; moveA += ang(Math.atan2(P.vx, P.vz) - P.yaw);
      for (const S of ['left', 'right']) { const hp = SK.GP[HB[S + 'UpperLeg']], kn = SK.GP[HB[S + 'LowerLeg']], ak = SK.GP[HB[S + 'Foot']]; knee += Math.abs(Math.atan2(kn[0] - (hp[0] + ak[0]) / 2, kn[2] - (hp[2] + ak[2]) / 2)) / 2; }// knee direction in the body frame (model +z = facing)
      hip += Math.abs(ang(fw('hips') - P.yaw));
      const lf = [Math.cos(P.yaw), -Math.sin(P.yaw)], la = W('leftFoot'), ra = W('rightFoot');
      minSep = Math.min(minSep, (la[0] - ra[0]) * lf[0] + (la[2] - ra[2]) * lf[1]);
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
      slidePerM: +(slide / Math.max(dist, .01)).toFixed(3), contactT: +contactT.toFixed(2), dist: +dist.toFixed(2), minSep: +minSep.toFixed(3), minC: +minC.toFixed(3), reach: +reach.toFixed(3), jump: +jump.toFixed(3), both, steps, settle, nan, shift: +(shS / Math.max(shN, 1)).toFixed(3), shMx: +shMx.toFixed(3), head: +(hdS / Math.max(shN, 1)).toFixed(3), ly: P.sf ? +P.sf.ly.toFixed(2) : 0 };
    IN.mx = 0; IN.mz = 0; P.lock = null; g.SST.on = 1; g.SST.shift = .3; return r;
  }, [o.p || spots.flat, o]);
  const L = 1, slow = .45;
  const R = {
    newR: await run({ mx: slow }), newL: await run({ mx: -slow }), oldR: await run({ mx: slow, on: 0 }), oldL: await run({ mx: -slow, on: 0 }),
    stand: await run({ sec: 1.5 }), crawl: await run({ mx: .2 }), fast: await run({ mx: L, sec: 2 }), fastOld: await run({ mx: L, sec: 2, on: 0 }), fwd: await run({ mz: slow, sec: 2 }), diag: await run({ mx: slow, mz: -slow * .3, sec: 2.5 }),
    stop: await run({ mx: slow, sec: 4, rel: 2 }), noShR: await run({ mx: slow, shift: 0 }), noShL: await run({ mx: -slow, shift: 0 }), noShC: await run({ mx: .2, shift: 0 }),
  };
  if (spots.slope) { R.slopeA = await run({ mx: slow, p: spots.slope }); R.slopeB = await run({ mx: -slow, p: spots.slope, yaw: 1.57 }); }
  for (const k in R) console.log(k, JSON.stringify(R[k]));
  const cost = await G(() => { const g = __G, P = g.P; const t0 = performance.now(); for (let i = 0; i < 2000; i++) g.sideStep(g.PM, 0); return (performance.now() - t0) / 2000; });
  const deg = (v) => Math.round(v * 57.3), cm = (v) => Math.round(v * 100);
  const NEW = [R.newR, R.newL, R.crawl, R.diag, R.slopeA, R.slopeB].filter(Boolean);
  log('yavaş yana adım devrede (sağ/sol/çok yavaş/çapraz)', NEW.every((r) => r.sst > .9), NEW.map((r) => r.sst).join('/'));
  log('gidiş yönü ve hız değişmedi', Math.abs(R.newR.spd - R.oldR.spd) < .05 && Math.abs(R.newR.moveA - R.oldR.moveA) < .05 && Math.abs(R.newL.moveA - R.oldL.moveA) < .05, R.newR.spd + ' / eski ' + R.oldR.spd + ' m/s, ' + deg(R.newR.moveA) + '° / ' + deg(R.newL.moveA) + '°');
  log('dizler öne bakıyor: savunma duruşu kadar açık (eski: yana)', R.newR.knee < R.stand.knee + .1 && R.newL.knee < R.stand.knee + .1 && R.oldR.knee > R.newR.knee + .3 && R.oldL.knee > R.newL.knee + .3, 'diz ' + deg(R.newR.knee) + '°/' + deg(R.newL.knee) + '° (savunma duruşu ' + deg(R.stand.knee) + '°, eski ' + deg(R.oldR.knee) + '°/' + deg(R.oldL.knee) + '°)');
  log('kalça hedefe kare: savunma duruşundaki kadar (± 4°; eski ~37°)', Math.abs(R.newR.hip - R.stand.hip) < .07 && Math.abs(R.newL.hip - R.stand.hip) < .07, 'kalça ' + deg(R.newR.hip) + '°/' + deg(R.newL.hip) + '° (duruş ' + deg(R.stand.hip) + '°, eski ' + deg(R.oldR.hip) + '°)');
  log('ayaklar çaprazlanmıyor (sol ayak hep solda, ≥ 12 cm)', NEW.every((r) => r.minSep > .12), NEW.map((r) => cm(r.minSep)).join('/') + ' cm (eski ' + cm(R.oldR.minSep) + '/' + cm(R.oldL.minSep) + ')');
  log('basan ayak kaymıyor (düzde ≤ 0,02, eğimde ≤ 0,045 m/m — s-strafe sınırı)', NEW.every((r, k) => r.slidePerM <= (k >= 4 ? .045 : .02) && r.contactT > 1), NEW.map((r) => r.slidePerM).join('/') + ' m/m (eski ' + R.oldR.slidePerM + '/' + R.oldL.slidePerM + ')');
  log('gerçekten adım atıyor, hep bir ayak yerde', NEW.every((r) => r.steps >= 3 && r.both <= 2), NEW.map((r) => r.steps + ' adım, ' + r.both + ' kare iki ayak havada').join('; '));
  log('ayak gömülmüyor (≥ −2 cm), bacak gerilmiyor (≤ 0,995)', NEW.every((r) => r.minC > -.02 && r.reach <= .995), NEW.map((r) => cm(r.minC) + ' cm/' + r.reach).join('; '));
  log('sarsıntı: kare başı eklem kayması eskisinden büyük değil', R.newR.jump <= Math.max(R.oldR.jump, .06) * 1.1 && R.newL.jump <= Math.max(R.oldL.jump, .06) * 1.1, cm(R.newR.jump) + '/' + cm(R.newL.jump) + ' cm (eski ' + cm(R.oldR.jump) + '/' + cm(R.oldL.jump) + ')');
  log('tam hızda yana koşu eskisi gibi (yan adım kapalı, bacaklar döner)', R.fast.sst === 0 && Math.abs(R.fast.ly - R.fastOld.ly) < .05 && Math.abs(R.fast.knee - R.fastOld.knee) < .05, 'sst ' + R.fast.sst + ', bacak ' + deg(R.fast.ly) + '° (eski ' + deg(R.fastOld.ly) + '°)');
  log('ileri yürüyüş etkilenmiyor', R.fwd.sst === 0, 'sst ' + R.fwd.sst);
  log('durunca ayaklar toparlanıp ≤ 1,4 sn içinde (yavaşlama dahil) duruşa döner', R.stop.settle > 0 && R.stop.settle <= 1.4, R.stop.settle + ' sn');
  log('ağırlık aktarımı: tek ayakta kalça basan ayağa kayar (kapalıya göre ≥ +2 cm)', [R.newR, R.newL, R.crawl].every((r, k) => r.shift - [R.noShR, R.noShL, R.noShC][k].shift >= .02), [R.newR, R.newL, R.crawl].map((r, k) => '+' + cm(r.shift - [R.noShR, R.noShL, R.noShC][k].shift)).join('/') + ' cm (açık ' + [R.newR, R.newL, R.crawl].map((r) => cm(r.shift)).join('/') + ', kapalı ' + [R.noShR, R.noShL, R.noShC].map((r) => cm(r.shift)).join('/') + ')');
  log('baş kalçadan az kayar (göğüs karşı eğilir)', [R.newR, R.newL].every((r, k) => r.head - [R.noShR, R.noShL][k].head < r.shift - [R.noShR, R.noShL][k].shift), [R.newR, R.newL].map((r, k) => 'baş ' + cm(r.head - [R.noShR, R.noShL][k].head) + ' / kalça ' + cm(r.shift - [R.noShR, R.noShL][k].shift) + ' cm').join('; '));
  log('NaN yok', Object.values(R).every((r) => !r.nan));
  log('maliyet < 0,06 ms/kare (tam bacak IK geçişi; adım kaçınması ~0,03)', cost < .06, cost.toFixed(4) + ' ms');
  if (process.env.SHOTS) for (const [nm, on] of [['sidestep-new', 1], ['sidestep-old', 0]]) {
    await G(([p, on]) => { const g = __G, P = g.P; g.SST.on = on; g.GT.paused = true; g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.vx = P.vz = 0; P.sf = null; g.SST.s = null; const tg = g.GOBS.find((f) => !f.dead && !f.boss);
      const pin = () => { tg.x = P.x; tg.z = P.z + 5; tg.y = g.hAt(tg.x, tg.z); tg.st = 'idle'; }; pin(); P.lock = tg; P.cbtAt = g.GT.clock + 1e3; g.CAM.yaw = 0;
      for (let i = 0; i < 90; i++) { g.GT.time += 1 / 60; g.step(1 / 60); pin(); P.lock = tg; g.CAM.yaw = 0; }
      g.IN.mx = .45; for (let i = 0; i < 50; i++) { g.GT.time += 1 / 60; g.step(1 / 60); pin(); P.lock = tg; g.CAM.yaw = 0; }
      g.__lockCam = true; const C = g.CAM; C.tx = P.x; C.tz = P.z; C.ty = P.y + .9; C.yaw = P.yaw + 2.6; C.pitch = .1; C.dist = 3.6; g.IN.mx = 0; }, [spots.flat, on]);
    await shot(nm, { wait: 400 });
  }
  await G(() => { __G.__lockCam = false; __G.P.lock = null; __G.SST.on = 1; });
};
