// node test/harness.js test/s-sideweight.js -> run 53: per-step weight transfer in the lock-on strafe gait.
// Before, the strafe gait (forward / diagonal / side / back strafing at 1.5-2.2 m/s on yawed walk/jog legs) kept the
// pelvis on the midline between the feet and level: 0 cm towards the stance foot, 0 cm hip drop. A free forward jog
// has ~1.2 cm / ~1.6 cm. Now the pelvis moves over the stance foot and the swing-side hip drops. Old = STRAFE.ws=0.
// Metrics (single-support frames: exactly one foot within 3 cm of the lowest contact height):
//  shift = (pelvis - feet midpoint) across the travel direction, signed towards the stance foot (cm)
//  drop  = stance-side hip joint height - swing-side hip joint height (cm)
module.exports = async ({ page, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 600 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -14; d <= 14 && ok; d += 2) for (let e = -14; e <= 14 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .3 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz alan bulundu', !!flat);
  if (!flat) return;
  const run = (o) => G(([p, o]) => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT, B = g.PLD().bones; GT.paused = true; window.__noAutoQ = 1; g.STRAFE.ws = o.old ? 0 : 1;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - p[0], f.z - p[1]) < 60) f.x += 200;
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - p[0], w.z - p[1]) < 60) w.x += 200;
    g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.t = 0; P.crouch = false; P.sprintHeld = false; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0; P.sf = null; g.SST.s = null;
    const tg = g.GOBS.find((f) => !f.dead && !f.boss); const pin = () => { tg.x = P.x; tg.z = P.z + 6; tg.y = g.hAt(tg.x, tg.z); tg.st = 'idle'; tg.vx = tg.vz = 0; };
    if (!o.free) { pin(); P.lock = tg; P.cbtAt = GT.clock + 1e3; } else P.lock = null;
    let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); if (!o.free) { pin(); P.lock = tg; } for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } };
    for (let i = 0; i < 60; i++) st();
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]);
    // standing in the guard: the weight transfer must stay off (its weight is P.ps.sfW, applied only above 0.01)
    if (o.idle) { let mx = 0; for (let i = 0; i < 60; i++) { st(); mx = Math.max(mx, P.ps.sfW || 0); } P.lock = null; return { nan, sfW: mx }; }
    IN.mx = o.mx || 0; IN.mz = o.mz || 0; for (let i = 0; i < 90; i++) st();
    const rows = []; let slide = 0, minC = 9, reach = 0, jump = 0, pj = null, dist = 0, hdLat = [], chLat = []; const prev = {}, ox = P.x, oz = P.z;
    for (let i = 0; i < 150; i++) { st(); const v = Math.hypot(P.vx, P.vz) || 1, t = [P.vx / v, P.vz / v], n = [-t[1], t[0]];
      const lat = (q) => (q[0] - P.x) * n[0] + (q[2] - P.z) * n[1];
      const h = W('hips'), l = W('leftFoot'), r = W('rightFoot'), lu = W('leftUpperLeg'), ru = W('rightUpperLeg');
      const gap = (S) => { const a = W(S + 'Foot'), b = W(S + 'Toes'); return Math.min(a[1] - B[HB[S + 'Foot']].r[1] - g.hAt(a[0], a[2]), b[1] - B[HB[S + 'Toes']].r[1] - g.hAt(b[0], b[2])); };
      rows.push([lat(h), lat(l), lat(r), gap('left'), gap('right'), lu[1] - ru[1]]); hdLat.push(lat(W('head'))); chLat.push(lat(W('upperChest')));
      const J = ['hips', 'head', 'leftFoot', 'rightFoot', 'rightHand'].map((b) => W(b).map((x, k) => x - [P.x, P.y, P.z][k]));
      if (pj) for (let k = 0; k < J.length; k++) jump = Math.max(jump, Math.hypot(J[k][0] - pj[k][0], J[k][1] - pj[k][1], J[k][2] - pj[k][2])); pj = J;
      for (const S of ['left', 'right']) { const f = HB[S + 'Foot'], tt = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes'), up = SK.GP[HB[S + 'UpperLeg']], ak = SK.GP[f];
        const L = Math.hypot(...[0, 1, 2].map((j) => B[HB[S + 'LowerLeg']].r[j] - B[HB[S + 'UpperLeg']].r[j])) + Math.hypot(...[0, 1, 2].map((j) => B[f].r[j] - B[HB[S + 'LowerLeg']].r[j]));
        reach = Math.max(reach, Math.hypot(ak[0] - up[0], ak[1] - up[1], ak[2] - up[2]) / L);
        const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[tt].r[1] - g.hAt(wt[0], wt[2]), ti = gt < ga, gp = Math.min(ga, gt), cp = ti ? wt : w, c = gp < .03; minC = Math.min(minC, gp);
        if (c && prev[S] && prev[S].ti === ti) slide += Math.hypot(cp[0] - prev[S].p[0], cp[2] - prev[S].p[2]); prev[S] = c ? { p: cp, ti } : null; }
      dist = Math.hypot(P.x - ox, P.z - oz); }
    const mn = Math.min(...rows.map((r) => Math.min(r[3], r[4]))); let sh = 0, dr = 0, nn = 0, shMx = 0;
    for (const r of rows) { const lp = r[3] < mn + .03, rp = r[4] < mn + .03; if (lp === rp) continue; const mid = (r[1] + r[2]) / 2, s = lp ? r[1] : r[2], v = (r[0] - mid) * Math.sign(s - mid);
      sh += v; shMx = Math.max(shMx, Math.abs(v)); dr += lp ? r[5] : -r[5]; nn++; }
    const sd = (a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / a.length); };
    IN.mx = IN.mz = 0; P.lock = null; g.STRAFE.ws = 1;
    return { nan, n: nn, shift: sh / Math.max(nn, 1), shMx, drop: dr / Math.max(nn, 1), slidePerM: slide / Math.max(dist, .01), minC, reach, jump, spd: dist / 2.5, hd: sd(hdLat), ch: sd(chLat), sfW: P.ps.sfW || 0 };
  }, [flat, o]);
  const R = {};
  for (const [k, o] of [['side', { mx: 1 }], ['sideL', { mx: -1 }], ['fwd', { mz: 1 }], ['diag', { mx: .7, mz: .7 }], ['back', { mz: -1 }], ['free', { mz: 1, free: 1 }]]) { R[k] = await run(o); R[k + 'O'] = await run({ ...o, old: 1 }); }
  R.cross = await run({ mx: .75 }); R.crossO = await run({ mx: .75, old: 1 }); R.idle = await run({ idle: 1 });
  const f = (v) => (v * 100).toFixed(2);
  for (const k in R) console.log(k, JSON.stringify(R[k], (kk, v) => (typeof v === 'number' ? +v.toFixed(4) : v)));
  const gait = ['side', 'sideL', 'fwd', 'diag', 'back'];
  log('önce: kilitli yürüyüşte ağırlık aktarımı yok denecek kadar az (kayma < 1 cm, kalça düşmesi < 0,2 cm)', gait.every((k) => Math.abs(R[k + 'O'].shift) < .01 && Math.abs(R[k + 'O'].drop) < .002), gait.map((k) => f(R[k + 'O'].shift) + '/' + f(R[k + 'O'].drop)).join(', ') + ' cm');
  log('leğen basan ayağın üstüne kayar: 0,8–2,5 cm, eskisinden ≥ 0,6 cm fazla (yan, ileri, çapraz)', ['side', 'sideL', 'fwd', 'diag'].every((k) => R[k].shift > .008 && R[k].shift < .025 && R[k].shift - R[k + 'O'].shift > .006 && R[k].shMx < .04), ['side', 'sideL', 'fwd', 'diag'].map((k) => f(R[k].shift) + '(' + f(R[k + 'O'].shift) + ')').join(' / ') + ' cm (serbest koşu ' + f(R.free.shift) + ')');
  log('sallanan bacak tarafında kalça düşer: 0,8–2,5 cm', ['side', 'sideL', 'fwd', 'diag'].every((k) => R[k].drop > .008 && R[k].drop < .025), ['side', 'sideL', 'fwd', 'diag'].map((k) => f(R[k].drop)).join(' / ') + ' cm (serbest koşu ' + f(R.free.drop) + ')');
  log('geri adımda ters yönde değil (kayma ≥ 0, düşme ≥ 0)', R.back.shift > -.002 && R.back.drop > -.002, f(R.back.shift) + ' / ' + f(R.back.drop) + ' cm');
  log('basan ayak kaymaz, gömülmez, bacak gerilmez (eskisi kadar)', gait.every((k) => R[k].slidePerM <= R[k + 'O'].slidePerM * 1.3 + .01 && R[k].minC > -.02 && R[k].reach <= Math.max(.995, R[k + 'O'].reach + .002)), gait.map((k) => R[k].slidePerM.toFixed(3) + '(' + R[k + 'O'].slidePerM.toFixed(3) + ')').join(' ') + ' m/m, en alçak ' + f(Math.min(...gait.map((k) => R[k].minC))) + ' cm, uzanma ' + Math.max(...gait.map((k) => R[k].reach)).toFixed(3));
  log('göğüs ve baş sakin: yanal salınım artışı ≤ 1 cm', gait.every((k) => R[k].hd - R[k + 'O'].hd < .01 && R[k].ch - R[k + 'O'].ch < .01), gait.map((k) => f(R[k].hd) + '(' + f(R[k + 'O'].hd) + ')').join(' ') + ' cm baş std');
  log('hız değişmez, kare başı sıçrama artmaz', gait.every((k) => Math.abs(R[k].spd - R[k + 'O'].spd) < .05 && R[k].jump <= Math.max(R[k + 'O'].jump, .06) * 1.15), gait.map((k) => Math.round(R[k].jump * 100) + '(' + Math.round(R[k + 'O'].jump * 100) + ')').join(' ') + ' cm');
  log('serbest koşu ve çapraz adım değişmez, korumada dururken kapalı', Math.abs(R.free.shift - R.freeO.shift) < 1e-4 && Math.abs(R.free.drop - R.freeO.drop) < 1e-4 && Math.abs(R.cross.shift - R.crossO.shift) < 1e-4 && R.idle.sfW < .01,
    'serbest ' + f(R.free.shift) + '=' + f(R.freeO.shift) + ', çapraz ' + f(R.cross.shift) + '=' + f(R.crossO.shift) + ' cm, dururken ağırlık ' + R.idle.sfW.toFixed(3));
  log('NaN yok', Object.values(R).every((r) => !r.nan));
  const cost = await G(() => { const g = __G, P = g.P; P.sf = P.sf || { w: 1, a: 1.57 }; const a0 = P.sf.a; P.sf.a = 1.57; const t0 = performance.now(); for (let i = 0; i < 4000; i++) g.strafeWeight(1); P.sf.a = a0; return (performance.now() - t0) / 4000; });
  log('maliyet < 0,02 ms/kare', cost < .02, cost.toFixed(4) + ' ms');
};
