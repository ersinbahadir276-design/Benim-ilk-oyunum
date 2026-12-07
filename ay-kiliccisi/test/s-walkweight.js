// node test/harness.js test/s-walkweight.js -> run 54: per-step weight transfer in the free walk.
// Run 53 gave the lock-on strafe gait a pelvis shift over the stance foot and a swing-side hip drop. The free walk
// (no lock, 0.5-1.4 m/s on the walk clip) is measured here: before this run the pelvis stayed near the midline and level.
// Old = STRAFE.ww=0. Same metrics as s-sideweight (single-support frames):
//  shift = (pelvis - feet midpoint) across the travel direction, signed towards the stance foot (cm)
//  drop  = stance-side hip joint height - swing-side hip joint height (cm)
// Run 56 (WSTR): at 0.55 m/s the walk clip now has 63 % of the pose instead of 35 %, so its own pelvis sway (old, ww=0)
// peaks at 2.8 cm instead of ~1.5; the peak bound is old + 1.8 cm (was + 1). The mean shift bound is unchanged.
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
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT, B = g.PLD().bones; GT.paused = true; window.__noAutoQ = 1; g.STRAFE.ws = 1; g.STRAFE.ww = o.old ? 0 : 1; P.crouch = !!o.crouch;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - p[0], f.z - p[1]) < 60) f.x += 200;
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - p[0], w.z - p[1]) < 60) w.x += 200;
    g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.t = 0; P.sprintHeld = false; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0; P.sf = null; g.SST.s = null;
    const tg = g.GOBS.find((f) => !f.dead && !f.boss); const pin = () => { tg.x = P.x; tg.z = P.z + 6; tg.y = g.hAt(tg.x, tg.z); tg.st = 'idle'; tg.vx = tg.vz = 0; };
    if (!o.free) { pin(); P.lock = tg; P.cbtAt = GT.clock + 1e3; } else P.lock = null;
    let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); if (!o.free) { pin(); P.lock = tg; } for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } };
    for (let i = 0; i < 60; i++) st();
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]);
    // standing in the guard: the weight transfer must stay off (its weight is P.ps.sfW, applied only above 0.01)
    if (o.idle) { let mx = 0; for (let i = 0; i < 60; i++) { st(); mx = Math.max(mx, P.ps.wkW || 0); } P.lock = null; return { nan, sfW: mx }; }
    IN.mx = o.mx || 0; IN.mz = o.mz || 0; for (let i = 0; i < 90; i++) st();
    const rows = []; let wk = 0, slide = 0, minC = 9, reach = 0, jump = 0, pj = null, dist = 0, hdLat = [], chLat = []; const prev = {}, ox = P.x, oz = P.z;
    for (let i = 0; i < 150; i++) { st(); wk = Math.max(wk, P.ps.wkW || 0); const v = Math.hypot(P.vx, P.vz) || 1, t = [P.vx / v, P.vz / v], n = [-t[1], t[0]];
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
    IN.mx = IN.mz = 0; P.lock = null; g.STRAFE.ww = 1; P.crouch = false;
    return { nan, n: nn, shift: sh / Math.max(nn, 1), shMx, drop: dr / Math.max(nn, 1), slidePerM: slide / Math.max(dist, .01), minC, reach, jump, spd: dist / 2.5, hd: sd(hdLat), ch: sd(chLat), sfW: P.ps.sfW || 0, wkW: wk };
  }, [flat, o]);
  const R = {};
  const M = [['w15', { mz: .15, free: 1 }], ['w3', { mz: .3, free: 1 }], ['w45', { mz: .45, free: 1 }], ['w6', { mz: .6, free: 1 }], ['jog', { mz: 1, free: 1 }], ['crouch', { mz: .6, free: 1, crouch: 1 }], ['lock', { mx: 1 }]];
  for (const [k, o] of M) { R[k] = await run(o); R[k + 'O'] = await run({ ...o, old: 1 }); }
  R.idle = await run({ idle: 1, free: 1 });
  const f = (v) => (v * 100).toFixed(2);
  for (const k in R) console.log(k, JSON.stringify(R[k], (kk, v) => (typeof v === 'number' ? +v.toFixed(4) : v)));
  if (process.env.PROBE) return;
  const walk = ['w15', 'w3', 'w45'];
  log('yürüyüş hızları 0,4–1,8 m/sn', walk.every((k) => R[k].spd > .4 && R[k].spd < 1.8), walk.map((k) => R[k].spd.toFixed(2)).join(' / ') + ' m/sn (koşu ' + R.jog.spd.toFixed(2) + ')');
  log('önce: serbest yürüyüşte ağırlık aktarımı az (kayma < 0,6 cm)', walk.every((k) => R[k + 'O'].shift < .006), walk.map((k) => f(R[k + 'O'].shift) + '/' + f(R[k + 'O'].drop)).join(', ') + ' cm');
  log('leğen basan ayağın üstüne kayar: 0,8–2,5 cm, eskisinden ≥ 0,5 cm fazla, tepe ≤ 4 cm (ya da eskisi + 1,8)', walk.every((k) => R[k].shift > .008 && R[k].shift < .025 && R[k].shift - R[k + 'O'].shift > .005 && R[k].shMx < Math.max(.04, R[k + 'O'].shMx + .018)), walk.map((k) => f(R[k].shift) + '(' + f(R[k + 'O'].shift) + ')').join(' / ') + ' cm');
  log('sallanan bacak tarafında kalça düşer: 0,6–2,5 cm', walk.every((k) => R[k].drop > .006 && R[k].drop < .025), walk.map((k) => f(R[k].drop) + '(' + f(R[k + 'O'].drop) + ')').join(' / ') + ' cm');
  log('basan ayak kaymaz, gömülmez, bacak gerilmez (eskisi kadar)', walk.every((k) => R[k].slidePerM <= R[k + 'O'].slidePerM * 1.3 + .01 && R[k].minC > -.02 && R[k].reach <= Math.max(.995, R[k + 'O'].reach + .002)), walk.map((k) => R[k].slidePerM.toFixed(3) + '(' + R[k + 'O'].slidePerM.toFixed(3) + ')').join(' ') + ' m/m, en alçak ' + f(Math.min(...walk.map((k) => R[k].minC))) + ' cm, uzanma ' + Math.max(...walk.map((k) => R[k].reach)).toFixed(3));
  log('göğüs ve baş sakin: yanal salınım artışı ≤ 1 cm', walk.every((k) => R[k].hd - R[k + 'O'].hd < .01 && R[k].ch - R[k + 'O'].ch < .01), walk.map((k) => f(R[k].hd) + '(' + f(R[k + 'O'].hd) + ')').join(' ') + ' cm baş std');
  log('hız değişmez, kare başı sıçrama artmaz', walk.every((k) => Math.abs(R[k].spd - R[k + 'O'].spd) < .05 && R[k].jump <= Math.max(R[k + 'O'].jump, .06) * 1.15), walk.map((k) => Math.round(R[k].jump * 100) + '(' + Math.round(R[k + 'O'].jump * 100) + ')').join(' ') + ' cm');
  log('yürüyüşten koşuya geçişte azalır (2,2 m/sn: kayma ≤ yürüyüşün, koşuda yok)', R.w6.wkW < .9 && R.w6.wkW > .1 && R.w6.shift <= Math.max(...walk.map((k) => R[k].shift)) + .001, 'ağırlık ' + R.w6.wkW.toFixed(2) + ', kayma ' + f(R.w6.shift) + '(' + f(R.w6O.shift) + ') cm, düşme ' + f(R.w6.drop) + '(' + f(R.w6O.drop) + ')');
  log('koşu, çömelme ve kilitli yürüyüşte kapalı, dururken kapalı', ['jog', 'crouch', 'lock'].every((k) => R[k].wkW < .01) && Math.abs(R.jog.shift - R.jogO.shift) < 1e-4 && R.idle.sfW < .01,
    ['jog', 'crouch', 'lock'].map((k) => k + ' ' + R[k].wkW.toFixed(3)).join(', ') + ', koşu kayması ' + f(R.jog.shift) + '=' + f(R.jogO.shift) + ' cm, dururken ' + R.idle.sfW.toFixed(3));
  log('NaN yok', Object.values(R).every((r) => !r.nan));
};
