// node test/harness.js test/s-sidetwist.js -> run 48: anatomical twist split in the lock-on side-run.
// The full-stick side-run yaws the legs ~93° towards the travel direction while the chest stays on the target. Before,
// the pelvis took 37° and each thigh twisted 56° in its socket (a hip rotates ~35-45°), and one lumbar joint carried the
// whole 37° counter-turn. Now the pelvis takes max(40 % of the yaw, yaw - 40°) and the counter-turn is spread over
// spine / chest / upper chest. Measured per joint from the drawn skeleton (bone forward axes, model yaw).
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
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT; GT.paused = true; window.__noAutoQ = 1;
    const S0 = { thMax: g.STRAFE.thMax, spr: g.STRAFE.spr }; if (o.old) { g.STRAFE.thMax = 9; g.STRAFE.spr = [1, 0, 0]; }
    const B = g.PLD().bones;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - p[0], f.z - p[1]) < 60) f.x += 200;
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - p[0], w.z - p[1]) < 60) w.x += 200;
    g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.t = 0; P.crouch = false; P.sprintHeld = false; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0; P.sf = null;
    const tg = g.GOBS.find((f) => !f.dead && !f.boss); const pin = () => { tg.x = p[0]; tg.z = p[1] + 6; tg.y = g.hAt(tg.x, tg.z); tg.st = 'idle'; tg.vx = tg.vz = 0; };
    pin(); P.lock = tg; P.cbtAt = GT.clock + 1e3; g.CAM.yaw = 0;
    let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); pin(); P.lock = tg; for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } };
    for (let i = 0; i < 40; i++) st();
    IN.mx = o.mx || 0; IN.mz = o.mz || 0;
    const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const fw = (b) => { const m = g.PM, R = SK.GR[HB[b]], v = [R[2], R[5], R[8]]; return Math.atan2(m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]); };
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]);
    const acc = { hip: 0, th: 0, j1: 0, j2: 0, j3: 0, mj: 0, chest: 0, head: 0, hand: 0, ly: 0, n: 0, thMx: 0 }; const prev = {}; let slide = 0, ox = 0, oz = 0, minC = 9;
    for (let i = 0; i < 180; i++) { st(); if (i < 60) { ox = P.x; oz = P.z; prev.left = prev.right = null; continue; }
      const toT = Math.atan2(tg.x - P.x, tg.z - P.z), y = P.yaw, h = fw('hips'), s1 = fw('spine'), s2 = fw('chest'), s3 = fw('upperChest'), ly = P.sf ? P.sf.ly : 0;
      // thigh twist in the socket: the lower-body yaw the legs need minus what the pelvis already turned
      const th = Math.abs(ang(y + ly - h));
      const d = [ang(s1 - h), ang(s2 - s1), ang(s3 - s2)].map(Math.abs);
      acc.hip += ang(h - y); acc.th += th; acc.thMx = Math.max(acc.thMx, th); acc.j1 += d[0]; acc.j2 += d[1]; acc.j3 += d[2]; acc.mj = Math.max(acc.mj, ...d); acc.m1 = Math.max(acc.m1 || 0, d[0]); acc.m2 = Math.max(acc.m2 || 0, d[1]); acc.m3 = Math.max(acc.m3 || 0, d[2]);
      acc.chest += ang(s3 - toT); acc.head += ang(fw('head') - toT); acc.ly += ly; acc.n++;
      const hl = W('leftHand'), hr = W('rightHand'); acc.hand += Math.atan2((hl[0] + hr[0]) / 2 - P.x, (hl[2] + hr[2]) / 2 - P.z) - y;
      for (const S of ['left', 'right']) { const f = HB[S + 'Foot'], t = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes');
        const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[t].r[1] - g.hAt(wt[0], wt[2]), ti = gt < ga, gap = Math.min(ga, gt), cp = ti ? wt : w, c = gap < .03; minC = Math.min(minC, gap);
        if (c && prev[S] && prev[S].ti === ti) slide += Math.hypot(cp[0] - prev[S].p[0], cp[2] - prev[S].p[2]); prev[S] = c ? { p: cp, ti } : null; } }
    const n = acc.n, dist = Math.hypot(P.x - ox, P.z - oz), r = { nan, spd: +(dist / 2).toFixed(2), slidePerM: +(slide / Math.max(dist, .01)).toFixed(3), minC: +minC.toFixed(3), thMx: +acc.thMx.toFixed(3), mj: +acc.mj.toFixed(3), m: [acc.m1, acc.m2, acc.m3].map((v) => +v.toFixed(3)) };
    for (const k of ['hip', 'th', 'j1', 'j2', 'j3', 'chest', 'head', 'hand', 'ly']) r[k] = +(acc[k] / n).toFixed(3);
    IN.mx = IN.mz = 0; P.lock = null; g.STRAFE.thMax = S0.thMax; g.STRAFE.spr = S0.spr; return r;
  }, [flat, o]);
  const R = { side: await run({ mx: 1 }), sideL: await run({ mx: -1 }), old: await run({ mx: 1, old: 1 }), oldL: await run({ mx: -1, old: 1 }), diag: await run({ mx: 1, mz: 1 }), diagO: await run({ mx: 1, mz: 1, old: 1 }), back: await run({ mz: -1 }) };
  for (const k in R) console.log(k, JSON.stringify(R[k]));
  const { side, sideL, old, oldL, diag, diagO, back } = R, deg = (v) => Math.round(v * 57.3), cm = (v) => Math.round(v * 100);
  log('önce: uyluk yuvasında 50°+ burulur, tek bel eklemi 30°+ taşır', old.th > .87 && old.j1 > .52, 'uyluk ' + deg(old.th) + '°, bel ' + deg(old.j1) + '° / göğüs ' + deg(old.j2) + '° / üst göğüs ' + deg(old.j3) + '°');
  log('yana koşu: uyluk burulması ≤ 42° (ortalama) / ≤ 45° (en çok), iki yöne de', side.th < .74 && sideL.th < .74 && side.thMx < .79 && sideL.thMx < .79, deg(side.th) + '° / ' + deg(sideL.th) + '° (en çok ' + deg(side.thMx) + '° / ' + deg(sideL.thMx) + '°; önce ' + deg(old.th) + '° / ' + deg(oldL.th) + '°)');
  log('yana koşu: kalça gidiş yönüne 48–60° döner', Math.abs(side.hip) > .84 && Math.abs(side.hip) < 1.05 && Math.abs(sideL.hip) > .84 && Math.abs(sideL.hip) < 1.05 && Math.sign(side.hip) === Math.sign(side.ly), deg(side.hip) + '° / ' + deg(sideL.hip) + '° (önce ' + deg(old.hip) + '°)');
  log('karşı burulma üç omurga eklemine dağılır: hiçbiri ortalamada 22°\'yi, anlık 28°\'yi geçmez (önceki tek eklem tepesinden ≥ 8° az)', [side, sideL].every((r) => Math.max(r.j1, r.j2, r.j3) < .384 && r.mj < .489 && r.mj < old.mj - .14), [side, sideL].map((r) => deg(r.j1) + '/' + deg(r.j2) + '/' + deg(r.j3) + '° (en çok ' + deg(r.mj) + '°)').join(', ') + '; önce ' + deg(old.j1) + '/' + deg(old.j2) + '/' + deg(old.j3) + '°');
  log('üst göğüs, baş ve eller eskisi gibi hedefe dönük (fark ≤ 3°)', [[side, old], [sideL, oldL]].every(([a, b]) => Math.abs(a.chest - b.chest) < .052 && Math.abs(a.head - b.head) < .052 && Math.abs(a.hand - b.hand) < .052), 'göğüs ' + deg(side.chest) + '° (önce ' + deg(old.chest) + '°), baş ' + deg(side.head) + '° (' + deg(old.head) + '°), eller ' + deg(side.hand) + '° (' + deg(old.hand) + '°)');
  log('basan ayak kaymaz, gömülmez (eskisi kadar)', [side, sideL].every((r) => r.slidePerM < Math.max(old.slidePerM, oldL.slidePerM) * 1.3 + .01 && r.minC > -.02), side.slidePerM + '/' + sideL.slidePerM + ' m/m (önce ' + old.slidePerM + '/' + oldL.slidePerM + '), en alçak ' + cm(Math.min(side.minC, sideL.minC)) + ' cm');
  log('hız değişmez', Math.abs(side.spd - old.spd) < .05, side.spd + ' m/s (önce ' + old.spd + ')');
  log('çapraz (45°) kalça payı değişmez (eşiğin altında)', Math.abs(diag.hip - diagO.hip) < .035 && Math.abs(diag.th - diagO.th) < .035, 'kalça ' + deg(diag.hip) + '° (önce ' + deg(diagO.hip) + '°), uyluk ' + deg(diag.th) + '°');
  log('geri adımda alt gövde dönmez', Math.abs(back.ly) < .05 && Math.abs(back.hip) < .1, 'bacak ' + deg(back.ly) + '°, kalça ' + deg(back.hip) + '°');
  log('NaN yok', Object.values(R).every((r) => !r.nan));
  const cost = await G(() => { const g = __G; const t0 = performance.now(); for (let i = 0; i < 4000; i++) g.strafeTwist(1.6); return (performance.now() - t0) / 4000; });
  log('maliyet < 0,02 ms/kare', cost < .02, cost.toFixed(4) + ' ms');
  for (const [nm, old] of [['sidetwist-new', 0], ['sidetwist-old', 1]]) {
    await G(([p, old]) => { const g = __G, P = g.P; g.GT.paused = true; if (old) { g.STRAFE.thMax = 9; g.STRAFE.spr = [1, 0, 0]; } g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.vx = P.vz = 0; const tg = g.GOBS.find((f) => !f.dead && !f.boss);
      const pin = () => { tg.x = p[0]; tg.z = p[1] + 4; tg.y = g.hAt(tg.x, tg.z); tg.st = 'idle'; }; pin(); P.lock = tg; P.cbtAt = g.GT.clock + 1e3; g.IN.mx = 1; g.IN.mz = 0;
      for (let i = 0; i < 100; i++) { g.GT.time += 1 / 60; g.step(1 / 60); pin(); P.lock = tg; }
      g.__lockCam = true; const C = g.CAM; C.tx = P.x; C.tz = P.z; C.ty = P.y + 1; C.yaw = P.yaw + 2.6; C.pitch = .35; C.dist = 3.6; g.IN.mx = g.IN.mz = 0; }, [flat, old]);
    await shot(nm, { wait: 400 });
    await G(() => { const g = __G; g.STRAFE.thMax = .7; g.STRAFE.spr = [.38, .4, .22]; });
  }
  await G(() => { __G.__lockCam = false; __G.P.lock = null; });
};
