// node test/harness.js test/s-startwalk.js -> starting to walk from a standstill (relaxed idle and guard stance):
// per-frame joint jumps at the start vs. a steady walk, foot slide in the first steps (run 24, SSTART in 32-anim.js).
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 600 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -14; d <= 14 && ok; d += 2) for (let e = -14; e <= 14 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .3 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz alan bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  const run = (o) => G(([p, o]) => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT; GT.paused = true; window.__noAutoQ = 1;
    if (o.ss !== undefined && g.SSTART) g.SSTART.on = o.ss;
    const B = g.PLD().bones;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - p[0], f.z - p[1]) < 60) f.x += 200;
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - p[0], w.z - p[1]) < 60) w.x += 200;
    g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.t = 0; P.crouch = false; P.sprintHeld = false; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0; P.sf = null; P.lock = null; g.CAM.yaw = 0;
    P.cbtAt = o.guard ? GT.clock + 1e3 : -1e9; if (!o.guard) P.cbt = 0;
    let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); if (o.guard) P.cbtAt = GT.clock + 1e3; for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } };
    for (let i = 0; i < 120; i++) st(); if (o.ph0 !== undefined) g.CGAIT.ph = o.ph0;
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]);
    const JB = ['hips', 'leftFoot', 'rightFoot', 'leftToes', 'rightToes', 'leftLowerLeg', 'rightLowerLeg'];
    let pj = null, jStart = 0, jSteady = 0, jAt = -1, slide = 0, sl0 = 0, prev = {}, minC = 9, ox = P.x, oz = P.z, d0 = 0; const trace = [], slT = [];
    IN.mz = o.mz || 1;
    const N = 180, NS = o.stop ? 90 : 0; let jStop = 0, slStop = 0;
    for (let i = 0; i < N; i++) { st();
      const J = JB.map((b) => W(b).map((v, k) => v - [P.x, P.y, P.z][k]));
      if (pj) { let m = 0; for (let k = 0; k < J.length; k++) m = Math.max(m, Math.hypot(J[k][0] - pj[k][0], J[k][1] - pj[k][1], J[k][2] - pj[k][2]));
        if (i < 45) { if (m > jStart) { jStart = m; jAt = i; } } else if (i > 90) jSteady = Math.max(jSteady, m);
        if (i < 30) trace.push(Math.round(m * 1000)); }
      pj = J;
      for (const S of ['left', 'right']) { const f = HB[S + 'Foot'], t = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes');
        const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[t].r[1] - g.hAt(wt[0], wt[2]), ti = gt < ga, gap = Math.min(ga, gt), cp = ti ? wt : w, c = gap < .03;
        minC = Math.min(minC, gap);
        if (c && prev[S] && prev[S].ti === ti) { const d = Math.hypot(cp[0] - prev[S].p[0], cp[2] - prev[S].p[2]); if (i < 45) { sl0 += d; if (d > .004) slT.push(i + S[0] + Math.round(d * 1000)); } else slide += d; }
        prev[S] = c ? { p: cp, ti } : null; }
      if (i === 44) d0 = Math.hypot(P.x - ox, P.z - oz); }
    if (NS) { IN.mz = 0; for (let i = 0; i < NS; i++) { st(); const J = JB.map((b) => W(b).map((v, k) => v - [P.x, P.y, P.z][k])); let m = 0; for (let k = 0; k < J.length; k++) m = Math.max(m, Math.hypot(J[k][0] - pj[k][0], J[k][1] - pj[k][1], J[k][2] - pj[k][2])); jStop = Math.max(jStop, m); pj = J;
      for (const S of ['left', 'right']) { const f = HB[S + 'Foot'], t = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes');
        const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[t].r[1] - g.hAt(wt[0], wt[2]), ti = gt < ga, gap = Math.min(ga, gt), cp = ti ? wt : w, c = gap < .03;
        if (c && prev[S] && prev[S].ti === ti) slStop += Math.hypot(cp[0] - prev[S].p[0], cp[2] - prev[S].p[2]); prev[S] = c ? { p: cp, ti } : null; } } }
    const dist = Math.hypot(P.x - ox, P.z - oz);
    IN.mz = 0; if (g.SSTART) g.SSTART.on = 1;
    return { jStop: +jStop.toFixed(3), slStop: +slStop.toFixed(3), jStart: +jStart.toFixed(3), jAt, jSteady: +jSteady.toFixed(3), slideStartPerM: +(sl0 / Math.max(d0, .01)).toFixed(3), d0: +d0.toFixed(2), slidePerM: +(slide / Math.max(dist - d0, .01)).toFixed(3), minC: +minC.toFixed(3), spd: +P.spd.toFixed(2), nan, trace: trace.join(' '), slT: slT.join(' ') };
  }, [flat, o]);
  const cfg = { walk: { mz: .45 }, jog: { mz: 1 }, gwalk: { guard: 1, mz: .45 }, gjog: { guard: 1, mz: 1 } }, PH = [0, .25, .5, .75];
  const R = {}, O = {};
  // run 56: one discarded run first. The first run inherited real-time state from before the clock was paused (the page
  // runs unpaused while it loads), so its start slide flipped between 0.018 and 0.093 m/m from one launch to the next.
  await run({ ...cfg.walk, ph0: 0, stop: 1 });
  for (const k in cfg) { R[k] = []; O[k] = []; for (const ph0 of PH) { R[k].push(await run({ ...cfg[k], ph0, stop: 1 })); O[k].push(await run({ ...cfg[k], ph0, ss: 0, stop: 1 })); } }
  const mx = (a, f) => Math.max(...a.map(f)), cm = (v) => (v * 100).toFixed(1);
  for (const k in R) console.log(k, 'yeni', JSON.stringify(R[k].map((r) => [r.jStart, r.jAt, r.jSteady, r.slideStartPerM, r.jStop, r.slStop])), '\n   eski', JSON.stringify(O[k].map((r) => [r.jStart, r.jAt, r.jSteady, r.slideStartPerM, r.jStop, r.slStop])));
  const ok1 = Object.keys(R).every((k) => R[k].every((r) => r.jStart <= r.jSteady * 1.12 + .005));
  log('kalkış: ilk 0,75 sn\'de kare başı eklem sıçraması sabit yürüyüşün en büyüğünü aşmaz (4 faz × yürü/koş × rahat/savunma)', ok1, Object.keys(R).map((k) => k + ' ' + cm(mx(R[k], (r) => r.jStart)) + '/' + cm(mx(R[k], (r) => r.jSteady)) + ' cm').join(', '));
  log('kalkış: eski anlık karışımdan belirgin daha yumuşak (en kötü sıçrama)', Object.keys(R).every((k) => mx(R[k], (r) => r.jStart) < mx(O[k], (r) => r.jStart)), Object.keys(R).map((k) => k + ' ' + cm(mx(O[k], (r) => r.jStart)) + ' → ' + cm(mx(R[k], (r) => r.jStart)) + ' cm').join(', '));
  log('kalkış: ilk adımlarda basan ayak kaymaz (≤ 0,07 m/m)', Object.keys(R).every((k) => R[k].every((r) => r.slideStartPerM <= .07)), Object.keys(R).map((k) => k + ' ' + mx(O[k], (r) => r.slideStartPerM) + '→' + mx(R[k], (r) => r.slideStartPerM)).join(', '));
  log('duruş: en kötü kare sıçraması ve ayak kayması eskisinden küçük (her durumda)', Object.keys(R).every((k) => mx(R[k], (r) => r.jStop) < mx(O[k], (r) => r.jStop) && mx(R[k], (r) => r.slStop) < mx(O[k], (r) => r.slStop)), Object.keys(R).map((k) => k + ' ' + cm(mx(O[k], (r) => r.jStop)) + '→' + cm(mx(R[k], (r) => r.jStop)) + ' cm/kare, kayma ' + cm(mx(O[k], (r) => r.slStop)) + '→' + cm(mx(R[k], (r) => r.slStop)) + ' cm').join('; '));
  log('sabit yürüyüşte kayma değişmedi (≤ eski + 0,01 m/m)', Object.keys(R).every((k) => mx(R[k], (r) => r.slidePerM) <= mx(O[k], (r) => r.slidePerM) + .01), Object.keys(R).map((k) => k + ' ' + mx(O[k], (r) => r.slidePerM) + '→' + mx(R[k], (r) => r.slidePerM)).join(', '));
  log('ayak yere gömülmez (≥ −2 cm), NaN yok', Object.values(R).every((a) => a.every((r) => r.minC > -.02 && !r.nan)));
  const cost = await G(() => { const g = __G; const t0 = performance.now(); for (let i = 0; i < 20000; i++) { g.startSwing(i & 1); g.startRamp(); } return (performance.now() - t0) / 10000; });
  log('maliyet < 0,005 ms/kare', cost < .005, cost.toFixed(5) + ' ms');
};
