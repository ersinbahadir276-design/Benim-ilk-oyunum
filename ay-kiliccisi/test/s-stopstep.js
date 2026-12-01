// node test/harness.js test/s-stopstep.js -> coming to a stop (run 25): the plant lock pins the foot's contact point
// (heel or toe) and re-steps with a lift-cross-set-down arc (PLANT.cp, PLANT.step in 32-footik.js). Compares against the
// old ankle pin + NPC re-step (PLANT.cp=0, PLANT.step.on=0) over 4 gait phases x walk/jog x relaxed/guard stance.
module.exports = async ({ page, G, log }) => {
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
    g.PLANT.cp = o.old ? 0 : 1; g.PLANT.step.on = o.old ? 0 : 1;
    const B = g.PLD().bones;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - p[0], f.z - p[1]) < 60) f.x += 200;
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - p[0], w.z - p[1]) < 60) w.x += 200;
    g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; P.t = 0; P.crouch = false; P.sprintHeld = false; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0; P.lock = null; g.CAM.yaw = 0;
    P.cbtAt = o.guard ? GT.clock + 1e3 : -1e9; if (!o.guard) P.cbt = 0;
    let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); if (o.guard) P.cbtAt = GT.clock + 1e3; for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } };
    for (let i = 0; i < 120; i++) st(); g.CGAIT.ph = o.ph0;
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]);
    const JB = ['hips', 'leftFoot', 'rightFoot', 'leftToes', 'rightToes', 'leftLowerLeg', 'rightLowerLeg'];
    IN.mz = o.mz; for (let i = 0; i < 180; i++) st(); IN.mz = 0;
    const rel = () => JB.map((b) => W(b).map((v, k) => v - [P.x, P.y, P.z][k]));
    let pj = rel(), jump = 0, slide = 0, minC = 9, settle = -1; const prev = {}, lifts = [], cur = [0, 0], up = [false, false];
    for (let i = 0; i < 90; i++) { st(); const J = rel(); let m = 0;
      for (let k = 0; k < J.length; k++) m = Math.max(m, Math.hypot(J[k][0] - pj[k][0], J[k][1] - pj[k][1], J[k][2] - pj[k][2])); jump = Math.max(jump, m); pj = J;
      if (m > .004) settle = i;
      ['left', 'right'].forEach((S, k) => { const f = HB[S + 'Foot'], t = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes');
        const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[t].r[1] - g.hAt(wt[0], wt[2]), ti = gt < ga, gap = Math.min(ga, gt), cp = ti ? wt : w, c = gap < .03;
        minC = Math.min(minC, gap);
        if (c && prev[S] && prev[S].ti === ti) slide += Math.hypot(cp[0] - prev[S].p[0], cp[2] - prev[S].p[2]);
        prev[S] = c ? { p: cp, ti } : null;
        // a re-step = the foot leaves the ground after the stop began; record its peak lift
        if (!c) { up[k] = true; cur[k] = Math.max(cur[k], gap); } else if (up[k]) { if (i > 3) lifts.push(cur[k]); up[k] = false; cur[k] = 0; } }); }
    const fin = ['left', 'right'].map((S) => { const f = HB[S + 'Foot'], t = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes');
      return { gap: Math.min(w[1] - B[f].r[1] - g.hAt(w[0], w[2]), wt[1] - B[t].r[1] - g.hAt(wt[0], wt[2])), d: Math.hypot(w[0] - P.x, w[2] - P.z) }; });
    g.PLANT.cp = 1; g.PLANT.step.on = 1;
    return { slide: +slide.toFixed(3), jump: +jump.toFixed(3), minC: +minC.toFixed(3), lifts: lifts.map((v) => +v.toFixed(3)), settle, fin, nan };
  }, [flat, o]);
  const cfg = { walk: { mz: .45 }, jog: { mz: 1 }, gwalk: { guard: 1, mz: .45 }, gjog: { guard: 1, mz: 1 } }, PH = [0, .25, .5, .75];
  const R = {}, O = {};
  for (const k in cfg) { R[k] = []; O[k] = []; for (const ph0 of PH) { R[k].push(await run({ ...cfg[k], ph0 })); O[k].push(await run({ ...cfg[k], ph0, old: 1 })); } }
  const mx = (a, f) => Math.max(...a.map(f)), cm = (v) => (v * 100).toFixed(1), K = Object.keys(R);
  for (const k of K) console.log(k, 'fin', JSON.stringify(R[k].map((r) => r.fin.map((f) => [+f.gap.toFixed(3), +f.d.toFixed(2)]))), JSON.stringify(O[k].map((r) => r.fin.map((f) => [+f.gap.toFixed(3), +f.d.toFixed(2)]))));
  for (const k of K) console.log(k, 'yeni', JSON.stringify(R[k].map((r) => [r.slide, r.jump, r.lifts, r.settle, r.minC])), '\n   eski', JSON.stringify(O[k].map((r) => [r.slide, r.jump, r.lifts, r.settle, r.minC])));
  log('duruşta yerdeki ayak kayması ≤ 4 cm (her faz, yürü/koş, rahat/savunma)', K.every((k) => mx(R[k], (r) => r.slide) <= .04), K.map((k) => k + ' ' + cm(mx(O[k], (r) => r.slide)) + ' → ' + cm(mx(R[k], (r) => r.slide)) + ' cm').join(', '));
  log('eski bileğe iğneli kilide göre en az %75 daha az kayma', K.every((k) => mx(R[k], (r) => r.slide) <= .25 * mx(O[k], (r) => r.slide)));
  const L = K.flatMap((k) => R[k].flatMap((r) => r.lifts)), LO = K.flatMap((k) => O[k].flatMap((r) => r.lifts));
  log('yeniden adımlar yerden kalkıyor: her kalkışta tepe yükseklik ≥ 6 cm', L.length > 0 && L.every((v) => v >= .06), 'yeni ' + L.length + ' adım, en düşük ' + cm(Math.min(...L)) + ' cm; eski en düşük ' + cm(Math.min(...LO)) + ' cm');
  log('duruşta kare başı eklem sıçraması eskisinden büyük değil', K.every((k) => mx(R[k], (r) => r.jump) <= mx(O[k], (r) => r.jump) + .005), K.map((k) => k + ' ' + cm(mx(O[k], (r) => r.jump)) + '→' + cm(mx(R[k], (r) => r.jump))).join(', ') + ' cm');
  log('1,2 sn içinde duruyor (ayaklar yerleşti)', K.every((k) => R[k].every((r) => r.settle < 72)), K.map((k) => k + ' ' + mx(R[k], (r) => r.settle)).join(', ') + ' kare');
  log('ayaklar gövdenin altında kalıyor (≤ 50 cm), yere gömülmüyor (≥ −2 cm), NaN yok', K.every((k) => R[k].every((r) => r.fin.every((f) => f.d < .5) && r.minC > -.02 && !r.nan)), 'en uzak ' + cm(Math.max(...K.flatMap((k) => R[k].flatMap((r) => r.fin.map((f) => f.d))))) + ' cm');
  // (guard stance: Sword_Idle's back foot is drawn ~6 cm above the ground in the old and the new build alike)
  log('durunca hiçbir ayak eskisinden yüksekte kalmıyor (≤ eski + 1 cm)', K.every((k) => R[k].every((r, i) => r.fin.every((f, j) => f.gap <= O[k][i].fin[j].gap + .01))), K.map((k) => k + ' ' + O[k].map((r) => r.fin.map((f) => cm(f.gap)).join('/')).join(' ') + ' → ' + R[k].map((r) => r.fin.map((f) => cm(f.gap)).join('/')).join(' ')).join('; '));
  const cost = await G(() => { const g = __G, P = g.P; P.st = 'move'; P.spd = 0; const t0 = performance.now(); for (let i = 0; i < 2000; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } const a = (performance.now() - t0) / 2000;
    g.PLANT.cp = 0; g.PLANT.step.on = 0; const t1 = performance.now(); for (let i = 0; i < 2000; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } const b = (performance.now() - t1) / 2000; g.PLANT.cp = 1; g.PLANT.step.on = 1; return [a, b]; });
  log('maliyet: durarken kare süresi eskisinden belirgin uzun değil (< +0,05 ms)', cost[0] - cost[1] < .05, cost.map((v) => v.toFixed(3)).join(' vs ') + ' ms/kare (tüm oyun adımı)');
};
