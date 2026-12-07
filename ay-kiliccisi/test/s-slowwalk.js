// node test/harness.js test/s-slowwalk.js -> run 55: planted feet in a very slow walk (idle/walk blend).
// Run 54 found the planted feet sliding 0.10 m per metre at 0.55 m/s, ~8x the normal walk. Two causes:
//  1. the unplanted part of the cycle (double support) ran at rate x walk share (35 % at 0.55 m/s): the clip stalled while
//     the body moved on and the pin's drift grew (WNORM normalises it by the moving share);
//  2. a start-ramp swing foot was released on the ground and its clearance came one frame later: the first 23 % of its
//     pin offset unwound with the sole on the ground (FLOCK.rclr decides the clearance after the release).
// Old = WNORM.on=0 + FLOCK.rclr=0 (+ WSTR.on=0, run 56: the slow-walk stride share). Contact slide = travel of the lower of heel/toe while it is within 3 cm of the ground.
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
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT, B = g.PLD().bones; GT.paused = true; window.__noAutoQ = 1;
    g.WNORM.on = o.old ? 0 : 1; g.WSTR.on = o.old ? 0 : 1; g.FIK && (g.FIK.lock = 1); const FL = o.old ? 0 : 1;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - p[0], f.z - p[1]) < 60) f.x += 200;
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - p[0], w.z - p[1]) < 60) w.x += 200;
    g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.t = 0; P.lock = null; P.crouch = false; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0;
    let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } };
    g.FLOCK.rclr = FL;
    for (let i = 0; i < 60; i++) st();
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]);
    let slide = 0, worst = 0, minC = 9, jump = 0, pj = null, dist = 0, ph0 = g.CGAIT.ph, cyc = 0, lp = g.CGAIT.ph; const prev = {}, ox = P.x, oz = P.z;
    const N = o.stop ? 240 : 210; IN.mz = o.mz;
    for (let i = 0; i < N; i++) { if (o.stop && i === 150) IN.mz = 0; st();
      const ph = g.CGAIT.ph; let d = ph - lp; if (d < -.5) d += 1; if (i >= 60) cyc += Math.max(0, d); lp = ph;
      const J = ['hips', 'leftFoot', 'rightFoot'].map((b) => W(b).map((x, k) => x - [P.x, P.y, P.z][k]));
      if (pj) for (let k = 0; k < J.length; k++) jump = Math.max(jump, Math.hypot(J[k][0] - pj[k][0], J[k][1] - pj[k][1], J[k][2] - pj[k][2])); pj = J;
      if (i < 60) { prev.left = prev.right = null; continue; }
      for (const S of ['left', 'right']) { const f = HB[S + 'Foot'], tt = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes');
        const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[tt].r[1] - g.hAt(wt[0], wt[2]), ti = gt < ga, gp = Math.min(ga, gt), cp = ti ? wt : w, c = gp < .03; minC = Math.min(minC, gp);
        if (c && prev[S] && prev[S].ti === ti) { const m = Math.hypot(cp[0] - prev[S].p[0], cp[2] - prev[S].p[2]); slide += m; worst = Math.max(worst, m); } prev[S] = c ? { p: cp, ti } : null; } }
    dist = Math.hypot(P.x - ox, P.z - oz);
    IN.mz = 0; g.WNORM.on = 1; g.WSTR.on = 1; g.FLOCK.rclr = 1;
    return { nan, slidePerM: slide / Math.max(dist, .01), slide, worst, minC, jump, spd: dist / (N / 60), cyc: cyc / ((N - 60) / 60) };
  }, [flat, o]);
  const R = {}, S = [['v35', .1], ['v55', .15], ['v75', .2], ['v110', .3], ['v165', .45]];
  for (const [k, mz] of S) { R[k] = await run({ mz }); R[k + 'O'] = await run({ mz, old: 1 }); }
  R.stop = await run({ mz: .15, stop: 1 }); R.stopO = await run({ mz: .15, stop: 1, old: 1 });
  for (const k in R) console.log(k, JSON.stringify(R[k], (kk, v) => (typeof v === 'number' ? +v.toFixed(4) : v)));
  if (process.env.PROBE) return;
  const slow = ['v55', 'v75'], all = S.map((s) => s[0]);
  log('önce: çok yavaş yürüyüşte basan ayak kayıyor (≥ 0,05 m/m)', R.v55O.slidePerM > .05, slow.map((k) => R[k + 'O'].slidePerM.toFixed(3)).join(' / ') + ' m/m');
  log('çok yavaş yürüyüşte (0,55–0,75 m/sn) kayma ≤ 0,02 m/m ve en az %75 az', slow.every((k) => R[k].slidePerM <= .02 && R[k].slidePerM <= R[k + 'O'].slidePerM * .25),
    slow.map((k) => R[k].slidePerM.toFixed(3) + '(' + R[k + 'O'].slidePerM.toFixed(3) + ')').join(' / ') + ' m/m');
  log('tek karede yerde kayma ≤ 1 cm (önce 2–4 cm)', slow.every((k) => R[k].worst <= .01), slow.map((k) => (R[k].worst * 100).toFixed(2) + '(' + (R[k + 'O'].worst * 100).toFixed(2) + ')').join(' / ') + ' cm');
  log('hiçbir yürüyüş hızında kayma artmaz (≤ eskisi × 1,2 + 0,005)', all.every((k) => R[k].slidePerM <= R[k + 'O'].slidePerM * 1.2 + .005), all.map((k) => k + ' ' + R[k].slidePerM.toFixed(3) + '(' + R[k + 'O'].slidePerM.toFixed(3) + ')').join(', '));
  log('hız değişmez, ayak gömülmez, kare başı sıçrama artmaz', all.every((k) => Math.abs(R[k].spd - R[k + 'O'].spd) < .05 && R[k].minC > -.02 && R[k].jump <= Math.max(R[k + 'O'].jump, .06) * 1.15),
    all.map((k) => R[k].spd.toFixed(2) + ' m/sn ' + Math.round(R[k].jump * 100) + '(' + Math.round(R[k + 'O'].jump * 100) + ') cm').join(', '));
  log('adım temposu makul (0,2–1,4 döngü/sn, eskisinin en çok × 1,25 katı)', all.every((k) => R[k].cyc > .2 && R[k].cyc < 1.4 && R[k].cyc <= R[k + 'O'].cyc * 1.25 + .02), all.map((k) => R[k].cyc.toFixed(2) + '(' + R[k + 'O'].cyc.toFixed(2) + ')').join(' '));
  log('yavaş yürüyüşten duruşta kayma artmaz', R.stop.slidePerM <= R.stopO.slidePerM * 1.2 + .005, R.stop.slidePerM.toFixed(3) + '(' + R.stopO.slidePerM.toFixed(3) + ') m/m, en kötü kare ' + (R.stop.worst * 100).toFixed(2) + '(' + (R.stopO.worst * 100).toFixed(2) + ') cm');
  log('NaN yok', Object.values(R).every((r) => !r.nan));
};
