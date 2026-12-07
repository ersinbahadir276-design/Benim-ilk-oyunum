// node test/harness.js test/s-sidelean.js -> run 49: lean into the lock-on side-run.
// Before, the full-stick side-run (yawed jog) kept the body upright over the feet: starting, running and braking
// sideways all looked like a guard sliding on legs. Now the spine and chest tilt into the travel direction, more on the push-off of a start, back against it when braking, and the head rolls
// most of the tilt back. Old = STRAFE.ln=0. Lean is measured from the drawn skeleton: the upper chest's up axis
// against the world vertical, in the body's sideways direction (+ = towards the travel).
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 600 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -14; d <= 14 && ok; d += 2) for (let e = -14; e <= 14 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .3 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz alan bulundu', !!flat);
  if (!flat) return;
  const run = (o) => G(([p, o]) => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT; GT.paused = true; window.__noAutoQ = 1; g.STRAFE.ln = o.old ? 0 : 1;
    const B = g.PLD().bones;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - p[0], f.z - p[1]) < 60) f.x += 200;
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - p[0], w.z - p[1]) < 60) w.x += 200;
    g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.t = 0; P.crouch = false; P.sprintHeld = false; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0; P.sf = null; g.SST.s = null;
    const tg = g.GOBS.find((f) => !f.dead && !f.boss); const pin = () => { tg.x = P.x; tg.z = P.z + 6; tg.y = g.hAt(tg.x, tg.z); tg.st = 'idle'; tg.vx = tg.vz = 0; };
    pin(); P.lock = tg; P.cbtAt = GT.clock + 1e3; g.CAM.yaw = 0;
    let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); pin(); P.lock = tg; for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } };
    for (let i = 0; i < 60; i++) st();
    IN.mx = o.mx || 0; IN.mz = o.mz || 0;
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]);
    // world up axis of a bone (its local +y), as [sideways (+ = travel side), up]
    const tiltOf = (b, sg) => { const m = g.PM, R = SK.GR[HB[b]], v = [R[1], R[4], R[7]], wx = m[0] * v[0] + m[4] * v[1] + m[8] * v[2], wy = m[1] * v[0] + m[5] * v[1] + m[9] * v[2], wz = m[2] * v[0] + m[6] * v[1] + m[10] * v[2];
      const lf = [Math.cos(P.yaw), -Math.sin(P.yaw)]; return Math.atan2((wx * lf[0] + wz * lf[1]) * sg, wy); };
    const N = Math.round((o.sec || 2.5) * 60), rel = o.rel ? Math.round(o.rel * 60) : N + 1;
    let sg = 0, startMx = -9, steady = 0, stN = 0, stopMn = 9, stopMx = -9, head = 0, headMx = 0, slide = 0, minC = 9, reach = 0, dist = 0, ox = 0, oz = 0, jump = 0, pj = null, leanMx = 0; const prev = {};
    for (let i = 0; i < N; i++) { st(); if (i === rel) { IN.mx = 0; IN.mz = 0; }
      const lf = [Math.cos(P.yaw), -Math.sin(P.yaw)], vl = P.vx * lf[0] + P.vz * lf[1]; if (!sg && Math.abs(vl) > .2) sg = Math.sign(vl);
      const s = sg || 1, ch = tiltOf('upperChest', s), hd = tiltOf('head', s); leanMx = Math.max(leanMx, Math.abs(ch));
      const J = ['hips', 'head', 'leftFoot', 'rightFoot', 'leftHand'].map((b) => W(b).map((v, k) => v - [P.x, P.y, P.z][k]));
      if (pj) for (let k = 0; k < J.length; k++) jump = Math.max(jump, Math.hypot(J[k][0] - pj[k][0], J[k][1] - pj[k][1], J[k][2] - pj[k][2])); pj = J;
      if (i < 30) startMx = Math.max(startMx, ch);
      if (i >= rel) { stopMn = Math.min(stopMn, ch); stopMx = Math.max(stopMx, ch); continue; }
      if (i < 60) { ox = P.x; oz = P.z; prev.left = prev.right = null; continue; }
      steady += ch; head += hd; headMx = Math.max(headMx, Math.abs(hd)); stN++;
            for (const S of ['left', 'right']) { const f = HB[S + 'Foot'], t = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes'), up = SK.GP[HB[S + 'UpperLeg']], ak = SK.GP[f];
        const L = Math.hypot(...[0, 1, 2].map((j) => B[HB[S + 'LowerLeg']].r[j] - B[HB[S + 'UpperLeg']].r[j])) + Math.hypot(...[0, 1, 2].map((j) => B[f].r[j] - B[HB[S + 'LowerLeg']].r[j]));
        reach = Math.max(reach, Math.hypot(ak[0] - up[0], ak[1] - up[1], ak[2] - up[2]) / L);
        const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[t].r[1] - g.hAt(wt[0], wt[2]), ti = gt < ga, gap = Math.min(ga, gt), cp = ti ? wt : w, c = gap < .03; minC = Math.min(minC, gap);
        if (c && prev[S] && prev[S].ti === ti) slide += Math.hypot(cp[0] - prev[S].p[0], cp[2] - prev[S].p[2]); prev[S] = c ? { p: cp, ti } : null; }
      dist = Math.hypot(P.x - ox, P.z - oz); }
    const r = { nan, sg, start: +startMx.toFixed(3), steady: +(steady / Math.max(stN, 1)).toFixed(3), stopMn: +stopMn.toFixed(3), stopMx: +stopMx.toFixed(3), head: +(head / Math.max(stN, 1)).toFixed(3), headMx: +headMx.toFixed(3),
      slidePerM: +(slide / Math.max(dist, .01)).toFixed(3), minC: +minC.toFixed(3), reach: +reach.toFixed(3), spd: +(dist / Math.max((Math.min(N, rel) - 60) / 60, .01)).toFixed(2), jump: +jump.toFixed(3), leanMx: +leanMx.toFixed(3), lean: P.sf ? +(P.sf.lean || 0).toFixed(3) : 0 };
    IN.mx = IN.mz = 0; P.lock = null; g.STRAFE.ln = 1; return r;
  }, [flat, o]);
  const R = { side: await run({ mx: 1 }), sideL: await run({ mx: -1 }), old: await run({ mx: 1, old: 1 }), oldL: await run({ mx: -1, old: 1 }),
    stop: await run({ mx: 1, sec: 3.2, rel: 2.2 }), stopO: await run({ mx: 1, sec: 3.2, rel: 2.2, old: 1 }),
    shuffle: await run({ mx: .45, sec: 2 }), cross: await run({ mx: .75, sec: 2 }), back: await run({ mz: -1, sec: 2 }), fwd: await run({ mz: 1, sec: 2 }) };
  for (const k in R) console.log(k, JSON.stringify(R[k]));
  const { side, sideL, old, oldL, stop, stopO, shuffle, cross, back, fwd } = R, deg = (v) => (v * 57.3).toFixed(1), cm = (v) => Math.round(v * 100);
  log('önce: yana koşuda gövde dik (eğim ≤ 2°)', Math.abs(old.steady) < .035 && Math.abs(oldL.steady) < .035, deg(old.steady) + '° / ' + deg(oldL.steady) + '°');
  log('yana koşu: göğüs eskisine göre gidiş yönüne 2,5–8° daha çok eğilir, iki yöne de', [[side, old], [sideL, oldL]].every(([a, b]) => a.steady - b.steady > .044 && a.steady - b.steady < .14), deg(side.steady - old.steady) + '° / ' + deg(sideL.steady - oldL.steady) + '° (toplam ' + deg(side.steady) + '° / ' + deg(sideL.steady) + '°; koşu klibinin kendi eğimi ' + deg(old.steady) + '° / ' + deg(oldL.steady) + '°)');
  log('kalkışta itişle daha çok eğilir (ilk 0,5 sn tepesi sabit eğimden ≥ 2° fazla, ≤ 14°)', [side, sideL].every((r) => r.start > r.steady + .035 && r.start < .245), deg(side.start) + '° / ' + deg(sideL.start) + '° (sabit ' + deg(side.steady) + '° / ' + deg(sideL.steady) + '°)');
  log('frende gidişin tersine eğilir (≤ −2°), sonra dikleşir', stop.stopMn < -.035 && stopO.stopMn > -.035 && Math.abs(stop.lean) < .01, 'en çok ' + deg(stop.stopMn) + '° (önce ' + deg(stopO.stopMn) + '°), sonda ' + deg(stop.lean) + '°');
  log('baş dengede: yana yatma ≤ 3° (ortalama), ≤ 5° (en çok)', [side, sideL].every((r) => Math.abs(r.head) < .052 && r.headMx < .087), deg(side.head) + '° / ' + deg(sideL.head) + '°, en çok ' + deg(Math.max(side.headMx, sideL.headMx)) + '°');
  log('basan ayak kaymaz, gömülmez, bacak gerilmez (eskisi kadar)', [[side, old], [sideL, oldL]].every(([a, b]) => a.slidePerM <= b.slidePerM * 1.3 + .01 && a.minC > -.02 && a.reach <= .995), side.slidePerM + '/' + sideL.slidePerM + ' m/m (önce ' + old.slidePerM + '/' + oldL.slidePerM + '), en alçak ' + cm(Math.min(side.minC, sideL.minC)) + ' cm, uzanma ' + Math.max(side.reach, sideL.reach));
  log('hız değişmez, sarsıntı artmaz', Math.abs(side.spd - old.spd) < .05 && side.jump <= Math.max(old.jump, .06) * 1.15, side.spd + ' m/s (önce ' + old.spd + '), kare başı ' + cm(side.jump) + ' cm (önce ' + cm(old.jump) + ')');
  log('yavaş kapalı-adım, çapraz adım, geri ve ileri yürüyüşte eğim yok', [shuffle, cross, back, fwd].every((r) => Math.abs(r.lean) < .003), [shuffle, cross, back, fwd].map((r) => deg(r.lean)).join(' / ') + '°');
  log('NaN yok', Object.values(R).every((r) => !r.nan));
  const cost = await G(() => { const g = __G; const t0 = performance.now(); for (let i = 0; i < 4000; i++) g.strafeLean(.1); return (performance.now() - t0) / 4000; });
  log('maliyet < 0,02 ms/kare', cost < .02, cost.toFixed(4) + ' ms');
  if (process.env.SHOTS) for (const [nm, old] of [['sidelean-new', 0], ['sidelean-old', 1]]) {
    await G(([p, old]) => { const g = __G, P = g.P; g.GT.paused = true; g.STRAFE.ln = old ? 0 : 1; g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.vx = P.vz = 0; P.sf = null; const tg = g.GOBS.find((f) => !f.dead && !f.boss);
      const pin = () => { tg.x = P.x; tg.z = P.z + 4; tg.y = g.hAt(tg.x, tg.z); tg.st = 'idle'; }; pin(); P.lock = tg; P.cbtAt = g.GT.clock + 1e3; g.IN.mx = 1; g.IN.mz = 0;
      for (let i = 0; i < 14; i++) { g.GT.time += 1 / 60; g.step(1 / 60); pin(); P.lock = tg; }
      g.__lockCam = true; const C = g.CAM; C.tx = P.x; C.tz = P.z; C.ty = P.y + 1; C.yaw = P.yaw + Math.PI; C.pitch = .2; C.dist = 3.8; g.IN.mx = g.IN.mz = 0; }, [flat, old]);
    await shot(nm, { wait: 400 });
    await G(() => { __G.STRAFE.ln = 1; });
  }
  await G(() => { __G.__lockCam = false; __G.P.lock = null; });
};
