// node test/harness.js test/s-creep.js -> run 57: creeping (0.16-0.3 m/s) uses the stride lock (CREEP, 32-footik.js).
// Below 0.3 m/s the plant lock held both feet as if standing while the walk clip was already stepping; every drifted
// foot was re-stepped with its toe 1-1.5 cm off the ground: 0.10 m of contact slide per metre, up to 1.9 cm per frame.
// Old = CREEP.on=0. Contact slide = travel of the lower of heel/toe while it is within 3 cm of the ground (as s-slowcad).
// Swing lift = highest point of the lower of heel/toe between two touchdowns.
module.exports = async ({ page, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 600 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -14; d <= 14 && ok; d += 2) for (let e = -14; e <= 14 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .3 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz alan bulundu', !!flat);
  if (!flat) return;
  // o.mz: stick; o.stop: release the stick at frame 150; o.up: push to o.up at frame 150; o.crouch; o.old
  const run = (o) => G(([p, o]) => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT, B = g.PLD().bones; GT.paused = true; window.__noAutoQ = 1;
    g.CREEP.on = o.old ? 0 : 1;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - p[0], f.z - p[1]) < 60) f.x += 200;
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - p[0], w.z - p[1]) < 60) w.x += 200;
    g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.t = 0; P.lock = null; P.crouch = !!o.crouch; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0;
    let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } };
    for (let i = 0; i < 60; i++) st(); g.CGAIT.ph = 0;
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]);
    let slide = 0, worst = 0, minC = 9, jump = 0, pj = null, stride = 0, steps = [], tail = 0; const prev = {}, sw = { left: null, right: null }, ox = P.x, oz = P.z;
    const N = o.stop || o.up ? 260 : 240; IN.mz = o.mz;
    for (let i = 0; i < N; i++) { if (i === 150 && o.stop) IN.mz = 0; if (i === 150 && o.up) IN.mz = o.up; st();
      if (o.stop && i >= 150 && IN.mz === 0 && P.spd > .01) tail = i - 150;
      const J = ['hips', 'leftFoot', 'rightFoot'].map((b) => W(b).map((x, k) => x - [P.x, P.y, P.z][k]));
      if (pj && i >= 60) for (let k = 0; k < J.length; k++) jump = Math.max(jump, Math.hypot(J[k][0] - pj[k][0], J[k][1] - pj[k][1], J[k][2] - pj[k][2])); pj = J;
      if (i < 60) { prev.left = prev.right = null; continue; }
      if (i >= 60 && !(o.stop && i >= 150)) stride = g.FIK.held[0] || g.FIK.held[1] ? stride + 1 : stride;
      for (const S of ['left', 'right']) { const f = HB[S + 'Foot'], tt = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes');
        const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[tt].r[1] - g.hAt(wt[0], wt[2]), ti = gt < ga, gp = Math.min(ga, gt), cp = ti ? wt : w, c = gp < .03; minC = Math.min(minC, gp);
        if (c && prev[S] && prev[S].ti === ti) { const m = Math.hypot(cp[0] - prev[S].p[0], cp[2] - prev[S].p[2]); slide += m; worst = Math.max(worst, m); }
        prev[S] = c ? { p: cp, ti } : null;
        // swing: from leaving 1 cm to coming back below 1 cm; record its peak and how far it travelled
        const air = gp > .01; if (air) { if (!sw[S]) sw[S] = { pk: 0, p0: cp }; sw[S].pk = Math.max(sw[S].pk, gp); sw[S].p1 = cp; }
        else if (sw[S]) { const d = Math.hypot(sw[S].p1[0] - sw[S].p0[0], sw[S].p1[2] - sw[S].p0[2]); if (d > .05) steps.push([+sw[S].pk.toFixed(3), +d.toFixed(2)]); sw[S] = null; } } }
    const dist = Math.hypot(P.x - ox, P.z - oz);
    IN.mz = 0; g.CREEP.on = 1; P.crouch = false;
    return { nan, slidePerM: slide / Math.max(dist, .01), slide, worst, minC, jump, dist, spd: dist / (N / 60), steps, minLift: steps.length ? Math.min(...steps.map((s) => s[0])) : 0, strideShare: stride / (o.stop || o.up ? 90 : 180), tail };
  }, [flat, o]);
  const R = {};
  for (const [k, o] of [['v20', { mz: .057 }], ['v25', { mz: .07 }], ['v29', { mz: .082 }], ['stop', { mz: .07, stop: 1 }], ['up', { mz: .07, up: .3 }], ['crouch', { mz: .3, crouch: 1 }]]) {
    R[k] = await run(o); R[k + 'O'] = await run({ ...o, old: 1 }); }
  for (const k in R) console.log(k, JSON.stringify(R[k], (kk, v) => (typeof v === 'number' ? +v.toFixed(4) : v)));
  if (process.env.PROBE) return;
  const C = ['v20', 'v25', 'v29'];
  log('önce: sürünmede yerdeki ayak kayıyordu (≥ 0,05 m/m)', C.some((k) => R[k + 'O'].slidePerM >= .05), C.map((k) => R[k + 'O'].slidePerM.toFixed(3)).join(' / ') + ' m/m');
  // (0.29 m/s already crossed 0.3 m/s in the old build often enough to sit on the stride lock: only the creeps that slid are compared)
  log('sürünmede kayma ≤ 0,02 m/m; eskiden kayanlarda en az %75 az', C.every((k) => R[k].slidePerM <= .02 && (R[k + 'O'].slidePerM < .05 || R[k].slidePerM <= R[k + 'O'].slidePerM * .25)),
    C.map((k) => R[k].slidePerM.toFixed(3) + '(' + R[k + 'O'].slidePerM.toFixed(3) + ')').join(' / ') + ' m/m');
  log('tek karede yerde kayma ≤ 0,5 cm', C.every((k) => R[k].worst <= .005), C.map((k) => (R[k].worst * 100).toFixed(2) + '(' + (R[k + 'O'].worst * 100).toFixed(2) + ')').join(' / ') + ' cm');
  log('adım kilidi sürünmeyi taşıyor (karelerin ≥ %80’inde bir ayak iğneli)', C.every((k) => R[k].strideShare >= .8), C.map((k) => Math.round(R[k].strideShare * 100) + '%').join(' / '));
  log('her adımda ayak yerden kalkıyor (tepe ≥ 3 cm)', C.every((k) => R[k].steps.length >= 2 && R[k].minLift >= .03),
    C.map((k) => R[k].steps.length + ' adım, en düşük ' + (R[k].minLift * 100).toFixed(1) + ' cm').join(' / '));
  // per-frame joint jump: the creep now takes the walk clip's own 0.6 m steps (the old plant re-steps were 0.15-0.4 m, so their
  // swing was slower: 3.5 cm/frame). Judged against the stride-locked gait just above (0.29 m/s, same lock in old and new).
  log('hız değişmez, ayak gömülmez (≥ −2 cm), kare başı sıçrama 0,29 m/sn yürüyüşünü aşmaz', C.every((k) => Math.abs(R[k].spd - R[k + 'O'].spd) < .03 && R[k].minC > -.02 && R[k].jump <= R.v29O.jump * 1.1),
    C.map((k) => (R[k].jump * 100).toFixed(1) + '(' + (R[k + 'O'].jump * 100).toFixed(1) + ') cm').join(', '));
  log('sürünmeden duruş: kayma artmaz, aynı sürede durur', R.stop.slidePerM <= R.stopO.slidePerM * 1.2 + .005 && R.stop.worst <= Math.max(R.stopO.worst, .005) && R.stop.tail <= R.stopO.tail + 3,
    R.stop.slidePerM.toFixed(3) + '(' + R.stopO.slidePerM.toFixed(3) + ') m/m, en kötü ' + (R.stop.worst * 100).toFixed(2) + '(' + (R.stopO.worst * 100).toFixed(2) + ') cm, ' + R.stop.tail + '(' + R.stopO.tail + ') kare');
  log('sürünmeden hızlanma: kayma ve sıçrama artmaz', R.up.slidePerM <= R.upO.slidePerM * 1.2 + .005 && R.up.jump <= Math.max(R.upO.jump, .04) * 1.15,
    R.up.slidePerM.toFixed(3) + '(' + R.upO.slidePerM.toFixed(3) + ') m/m, sıçrama ' + (R.up.jump * 100).toFixed(1) + '(' + (R.upO.jump * 100).toFixed(1) + ') cm');
  // (CREEP skips crouching; the same crouch run repeats at 0.040-0.045 m of slide with state left by the previous run)
  log('çömelerek yürüyüş değişmez (çalıştırma gürültüsü içinde)', Math.abs(R.crouch.slide - R.crouchO.slide) < .008 && Math.abs(R.crouch.worst - R.crouchO.worst) < .002 && Math.abs(R.crouch.dist - R.crouchO.dist) < 1e-3,
    R.crouch.slide.toFixed(4) + ' / ' + R.crouchO.slide.toFixed(4) + ' m');
  log('NaN yok', Object.values(R).every((r) => !r.nan));
};
