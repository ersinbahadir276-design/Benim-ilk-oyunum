// node test/harness.js test/s-creep.js -> run 57: creeping walk (< 0.3 m/s) plants by the clip foot's motion (CREEP, 32-footik.js).
// Before: below 0.3 m/s plantState pinned both feet and moved them with the plant lock's drift re-steps on their own timer.
// A re-step often ended while the walk clip's foot was still swinging (~1 m/s), so the foot set down 1-2 cm off the ground
// still moving and skimmed/froze there. Now a foot is released while its clip contact point moves and gets a minimum
// clearance until it slows to land. Old = CREEP.on=0. Contact slide = travel of the lower of heel/toe within 3 cm of the ground.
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
    g.CREEP.on = o.old ? 0 : 1;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - p[0], f.z - p[1]) < 60) f.x += 200;
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - p[0], w.z - p[1]) < 60) w.x += 200;
    g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.t = 0; P.lock = null; P.crouch = false; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0;
    let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } };
    for (let i = 0; i < 60; i++) st();
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]);
    const N = o.stop ? 330 : 300, prev = {}, cur = [0, 0], lifts = [], ox = P.x, oz = P.z; let slide = 0, worst = 0, minC = 9, jump = 0, pj = null, act = 0, dist = 0, sx = 0, sz = 0, skim = 0;
    IN.mz = o.mz;
    for (let i = 0; i < N; i++) { if (o.stop && i === 240) IN.mz = 0; st();
      const J = ['hips', 'leftFoot', 'rightFoot'].map((b) => W(b).map((x, k) => x - [P.x, P.y, P.z][k]));
      if (pj && i >= 60) for (let k = 0; k < J.length; k++) jump = Math.max(jump, Math.hypot(J[k][0] - pj[k][0], J[k][1] - pj[k][1], J[k][2] - pj[k][2])); pj = J;
      if (i < 90) { prev.left = prev.right = null; sx = P.x; sz = P.z; continue; }
      if (g.CREEP.act) act++;
      ['left', 'right'].forEach((S, k) => { const f = HB[S + 'Foot'], tt = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes');
        const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[tt].r[1] - g.hAt(wt[0], wt[2]), ti = gt < ga, gp = Math.min(ga, gt), cp = ti ? wt : w, c = gp < .03; minC = Math.min(minC, gp);
        if (c && prev[S] && prev[S].ti === ti) { const m = Math.hypot(cp[0] - prev[S].p[0], cp[2] - prev[S].p[2]); slide += m; worst = Math.max(worst, m); if (gp > .003 && m > .005) skim += m; }
        prev[S] = c ? { p: cp, ti } : null;
        if (gp > .03) cur[k] = Math.max(cur[k], gp); else if (cur[k]) { lifts.push(cur[k]); cur[k] = 0; } }); }
    dist = Math.hypot(P.x - sx, P.z - sz);
    IN.mz = 0; g.CREEP.on = 1;
    return { nan, act: act / (N - 90), slidePerM: slide / Math.max(dist, .01), skimPerM: skim / Math.max(dist, .01), worst, minC, jump, spd: Math.hypot(P.x - ox, P.z - oz) / (N / 60), steps: lifts.length,
      liftMin: lifts.length ? Math.min(...lifts) : 0, liftMax: lifts.length ? Math.max(...lifts) : 0 };
  }, [flat, o]);
  // (one discarded warm-up run: the first run after page load inherits real-time state, as in s-startwalk; it read 0.031 once vs 0.016)
  await run({ mz: .07 });
  const R = {}, S = [['v22', .06], ['v26', .07], ['v29', .08], ['v55', .15], ['v110', .3]];
  for (const [k, mz] of S) { R[k] = await run({ mz }); R[k + 'O'] = await run({ mz, old: 1 }); }
  R.idle = await run({ mz: 0 }); R.idleO = await run({ mz: 0, old: 1 });
  R.stop = await run({ mz: .07, stop: 1 }); R.stopO = await run({ mz: .07, stop: 1, old: 1 });
  for (const k in R) console.log(k, JSON.stringify(R[k], (kk, v) => (typeof v === 'number' ? +v.toFixed(4) : v)));
  const creep = ['v22', 'v26'], f3 = (v) => v.toFixed(3), cm = (v) => (v * 100).toFixed(1);
  log('sürünme hızında CREEP devrede (0,22–0,26 m/sn)', creep.every((k) => R[k].act > .9), creep.map((k) => Math.round(R[k].act * 100) + ' %').join(' / '));
  log('önce: basan ayak kayıyordu (≥ 0,04 m/m)', creep.every((k) => R[k + 'O'].slidePerM >= .04), creep.map((k) => f3(R[k + 'O'].slidePerM)).join(' / '));
  log('basan ayak kayması en az 2,5 kat az ve ≤ 0,03 m/m', creep.every((k) => R[k].slidePerM <= .03 && R[k].slidePerM * 2.5 <= R[k + 'O'].slidePerM), creep.map((k) => f3(R[k].slidePerM) + '(' + f3(R[k + 'O'].slidePerM) + ')').join(' / '));
  log('yere sürtünme (0,3–3 cm yükseklikte ilerleme) azaldı', creep.every((k) => R[k].skimPerM < R[k + 'O'].skimPerM), creep.map((k) => f3(R[k].skimPerM) + '(' + f3(R[k + 'O'].skimPerM) + ')').join(' / '));
  log('her adımda ayak ≥ 4 cm kalkar, ≤ 12 cm (aşırı yüksek adım yok)', creep.every((k) => R[k].steps >= 3 && R[k].liftMin >= .04 && R[k].liftMax <= .12),
    creep.map((k) => R[k].steps + ' adım ' + cm(R[k].liftMin) + '–' + cm(R[k].liftMax) + ' cm (' + cm(R[k + 'O'].liftMin) + '–' + cm(R[k + 'O'].liftMax) + ')').join(' / '));
  log('tek karede yerde kayma ≤ 1,5 cm', creep.every((k) => R[k].worst <= .015), creep.map((k) => cm(R[k].worst) + '(' + cm(R[k + 'O'].worst) + ')').join(' / ') + ' cm');
  log('hız aynı, NaN yok, ayak gömülmez (> −2 cm)', creep.every((k) => Math.abs(R[k].spd - R[k + 'O'].spd) < .03 && !R[k].nan && R[k].minC > -.02), creep.map((k) => R[k].spd.toFixed(3) + '(' + R[k + 'O'].spd.toFixed(3) + ') m/sn, en alt ' + cm(R[k].minC) + ' cm').join(' / '));
  log('kare başı eklem sıçraması artmaz (≤ eskisi × 1,15, en az 6 cm sınır)', creep.every((k) => R[k].jump <= Math.max(R[k + 'O'].jump, .06) * 1.15), creep.map((k) => cm(R[k].jump) + '(' + cm(R[k + 'O'].jump) + ')').join(' / ') + ' cm');
  // (the walk start accelerates through creep speeds, so CREEP runs for a moment there; after it the gait is the same)
  log('0,3 m/sn ve üstü: CREEP kapalı, hız aynı, kayma artmaz', ['v55', 'v110'].every((k) => R[k].act === 0 && R[k].slidePerM <= R[k + 'O'].slidePerM * 1.1 + .001 && Math.abs(R[k].spd - R[k + 'O'].spd) < 1e-3),
    ['v55', 'v110'].map((k) => f3(R[k].slidePerM) + '(' + f3(R[k + 'O'].slidePerM) + ')').join(' / '));
  log('dururken değişmez', R.idle.act === 0 && Math.abs(R.idle.jump - R.idleO.jump) < 1e-4 && Math.abs(R.idle.minC - R.idleO.minC) < 1e-4, cm(R.idle.jump) + '(' + cm(R.idleO.jump) + ') cm');
  log('sürünmeden duruşta kayma artmaz', R.stop.slidePerM <= R.stopO.slidePerM * 1.2 + .005 && R.stop.worst <= .015, f3(R.stop.slidePerM) + '(' + f3(R.stopO.slidePerM) + ') m/m, en kötü kare ' + cm(R.stop.worst) + ' cm');
  // the stop frame itself pops a foot 5-7 cm in one frame in the old gait too (speed 0.26 -> 0.15 m/s in one step); CREEP's
  // fading clearance adds up to ~2 cm to it. Bounded here, listed in PROGRESS.md as a follow-up.
  log('duruş karesi sıçraması ≤ eskisi + 2 cm', R.stop.jump <= R.stopO.jump + .02, cm(R.stop.jump) + '(' + cm(R.stopO.jump) + ') cm');
  log('bilgi: 0,29 m/sn (sınırda) kayma ' + f3(R.v29.slidePerM) + '(' + f3(R.v29O.slidePerM) + ') m/m, CREEP payı ' + Math.round(R.v29.act * 100) + ' %', true);
};
