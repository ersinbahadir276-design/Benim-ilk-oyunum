// node test/harness.js test/s-guardfoot.js -> ground snap (run 26, GSNAP in 32-footik.js): feet the plant lock marks as
// planted while the hero stands are lowered onto the ground by their contact gap. Sword_Idle (the combat guard stance)
// raises the back foot ~6 cm off the ground. Compares GSNAP.on=1 against GSNAP.on=0 on flat ground, on a slope (4 facings),
// in block, while turning in place and when walking off from the guard.
module.exports = async ({ page, G, log }) => {
  await page.waitForTimeout(800);
  const spots = await G(() => { const g = __G; let flat = null, slope = null;
    for (let r = 5; r < 600 && !flat; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -14; d <= 14 && ok; d += 2) for (let e = -14; e <= 14 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .3 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { flat = [x, z]; break; } }
    for (let r = 20; r < 1900 && !slope; r += 8) for (let a = 0; a < 6.28; a += 8 / r) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = .6; if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
      const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(hx, hz);
      if (s > .3 && s < .45 && g.depthAt(x, z) <= 0 && g.zoneAt(x, z) !== 'lake') { slope = [x, z, Math.atan2(hx, hz)]; break; } }
    return { flat, slope }; });
  log('düz ve eğimli alan bulundu', !!(spots.flat && spots.slope), JSON.stringify(spots));
  if (!spots.flat || !spots.slope) return;
  // o: {p:[x,z], yaw, guard, crouch, block, turn (rad/s), walk (frames of walking after settling), old}
  const run = (o) => G((o) => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT, p = o.p; GT.paused = true; window.__noAutoQ = 1; g.GSNAP.on = o.old ? 0 : 1;
    const B = g.PLD().bones;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - p[0], f.z - p[1]) < 60) f.x += 200;
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - p[0], w.z - p[1]) < 60) w.x += 200;
    g.tp(p[0], p[1]); P.yaw = o.yaw || 0; P.st = 'move'; P.t = 0; P.crouch = !!o.crouch; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0; P.lock = null; IN.blockHeld = false; P.guard = 100; g.CAM.yaw = P.yaw;
    P.cbtAt = o.guard ? GT.clock + 1e3 : -1e9; if (!o.guard) P.cbt = 0;
    let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); if (o.guard) P.cbtAt = GT.clock + 1e3; if (o.block) { IN.blockHeld = true; P.guard = 100; } for (const v of SK.A) if (!isFinite(v)) { nan = true; break; } };
    if (o.block) IN.blockHeld = true;
    for (let i = 0; i < 150; i++) st();
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]);
    const feet = () => ['left', 'right'].map((S) => { const f = HB[S + 'Foot'], t = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes');
      const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[t].r[1] - g.hAt(wt[0], wt[2]);
      return { gap: Math.min(ga, gt), ga, gt, dir: [wt[0] - w[0], wt[1] - w[1], wt[2] - w[2]] }; });
    const res = { gs: g.GSNAP.g.slice(), ge: g.GSNAP.e.slice(), st: P.st, feet: feet(), pd: g.GSNAP.pd, err: (g.FIK.dbg || []).map((L) => Math.abs(L.err || 0)), hipY: W('hips')[1] - P.y };
    if (o.turn) { // turn in place in the guard for 1.5 s: worst contact gap of any foot over the turn
      let worst = 0, sink = 0; for (let i = 0; i < 90; i++) { P.yaw += o.turn / 60; st(); for (const f of feet()) { if (f.gap > worst) worst = f.gap; if (f.gap < sink) sink = f.gap; } }
      for (let i = 0; i < 60; i++) st(); const F = feet(); res.turnWorstSettled = Math.max(...F.map((f) => f.gap)); res.turnSink = sink; res.turnWorst = worst; }
    if (o.walk) { // walk off: worst per-frame joint jump in the first o.walk frames
      const JB = ['hips', 'leftFoot', 'rightFoot', 'leftToes', 'rightToes', 'leftLowerLeg', 'rightLowerLeg'], rel = () => JB.map((b) => W(b).map((v, k) => v - [P.x, P.y, P.z][k]));
      let pj = rel(), jump = 0; IN.mz = o.mz || 1; for (let i = 0; i < o.walk; i++) { st(); const J = rel(); for (let k = 0; k < J.length; k++) { const d = Math.hypot(J[k][0] - pj[k][0], J[k][1] - pj[k][1], J[k][2] - pj[k][2]); if (d > jump) { jump = d; res.jat = [i, JB[k], +(J[k][1]-pj[k][1]).toFixed(3)]; } } pj = J; }
      IN.mz = 0; res.jump = jump;
      // and stop again into the guard: the back foot is lowered again
      for (let i = 0; i < 150; i++) st(); res.stopFeet = feet(); }
    res.nan = nan; IN.blockHeld = false; g.GSNAP.on = 1; return res;
  }, o);
  const cm = (v) => (v * 100).toFixed(1), F = spots.flat, S = spots.slope;
  const pair = async (o) => [await run(o), await run({ ...o, old: 1 })];
  // 1) flat ground, guard stance
  const [gN, gO] = await pair({ p: F, guard: 1 });
  const mxGap = (r) => Math.max(...r.feet.map((f) => f.gap)), mnGap = (r) => Math.min(...r.feet.map((f) => f.gap));
  log('eski: savunma duruşunda arka ayak havada (≥ 4 cm)', mxGap(gO) >= .04, cm(mxGap(gO)) + ' cm');
  log('savunma duruşunda iki ayak da yerde (temas boşluğu ≤ 1 cm, gömülme ≥ −1 cm)', mxGap(gN) <= .01 && mnGap(gN) >= -.01, gN.feet.map((f) => cm(f.gap)).join(' / ') + ' cm (eski ' + gO.feet.map((f) => cm(f.gap)).join(' / ') + ')');
  const ang = (a, b) => Math.acos(Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / Math.hypot(...a) / Math.hypot(...b)));
  const da = Math.max(...gN.feet.map((f, i) => ang(f.dir, gO.feet[i].dir)));
  log('taban yönü klipteki gibi (topuk–parmak doğrultusu ≤ 0,05 rad fark): arka ayak parmak ucunda', da <= .05 && gN.feet.some((f) => f.ga - f.gt > .02), da.toFixed(3) + ' rad; bilek ' + gN.feet.map((f) => cm(f.ga)).join('/') + ' cm, parmak ' + gN.feet.map((f) => cm(f.gt)).join('/') + ' cm');
  log('bacak IK hedefe ulaşıyor (≤ 0,5 cm hata), kalça en çok 5 cm iniyor', Math.max(...gN.err) <= .005 && gN.pd <= .05 + 1e-6, 'hata ' + gN.err.map((v) => cm(v)).join('/') + ' cm, kalça inişi ' + cm(gN.pd) + ' cm, kalça yüksekliği ' + cm(gO.hipY) + ' → ' + cm(gN.hipY) + ' cm');
  // 2) unchanged where the feet were already down: relaxed idle, crouch
  const [iN, iO] = await pair({ p: F }), [cN, cO] = await pair({ p: F, crouch: 1 });
  const dd = (a, b) => Math.max(...a.feet.map((f, i) => Math.max(Math.abs(f.ga - b.feet[i].ga), Math.abs(f.gt - b.feet[i].gt))));
  log('rahat duruş ve çömelme: en çok 1 cm değişiyor, ayaklar yerde (temas ±1 cm)', dd(iN, iO) <= .01 && dd(cN, cO) <= .01 && [iN, cN].every((r) => mxGap(r) <= .01 && mnGap(r) >= -.01),
    'fark rahat ' + cm(dd(iN, iO)) + ', çömelme ' + cm(dd(cN, cO)) + ' cm; temas rahat ' + iO.feet.map((f) => cm(f.gap)).join('/') + '→' + iN.feet.map((f) => cm(f.gap)).join('/') + ', çömelme ' + cO.feet.map((f) => cm(f.gap)).join('/') + '→' + cN.feet.map((f) => cm(f.gap)).join('/') + ' cm');
  // 3) block
  const [bN, bO] = await pair({ p: F, guard: 1, block: 1 });
  log('blok (L1) tutarken ayaklar yerde (≤ 1 cm) ve eskisinden yüksekte değil', bN.st === 'block' && bN.pd <= .1 + 1e-6 && mxGap(bN) <= .01 && mnGap(bN) >= -.01, bN.st + ' ' + bN.feet.map((f) => cm(f.gap)).join('/') + ' cm (eski ' + bO.feet.map((f) => cm(f.gap)).join('/') + '); kalça ' + cm(bO.hipY) + ' → ' + cm(bN.hipY) + ' cm (inişi ' + cm(bN.pd) + ', en çok 10)');
  // 4) slope, guard stance, 4 facings
  const sl = []; for (let k = 0; k < 4; k++) { const yaw = S[2] + k * Math.PI / 2; sl.push(await pair({ p: [S[0], S[1]], yaw, guard: 1 })); }
  log('eğimde (4 yön) savunma duruşunda ayaklar yerde (≤ 1,5 cm, gömülme ≥ −1,5 cm), NaN yok', sl.every(([n]) => mxGap(n) <= .015 && mnGap(n) >= -.015 && !n.nan),
    sl.map(([n, o]) => cm(mnGap(o)) + '..' + cm(mxGap(o)) + '→' + cm(mnGap(n)) + '..' + cm(mxGap(n))).join(', ') + ' cm; IK hatası en çok ' + cm(Math.max(...sl.flatMap(([n]) => n.err))) + ' cm, kalça inişi en çok ' + cm(Math.max(...sl.map(([n]) => n.pd))) + ' cm');
  // 5) turning in place in the guard
  const [tN, tO] = await pair({ p: F, guard: 1, turn: 1.2 });
  log('savunmada yerinde dönerken ayaklar yerde kalıyor (dönüş sonu ≤ 1 cm, gömülme ≥ −1 cm)', tN.turnWorstSettled <= .01 && tN.turnSink >= -.01,
    'dönüş sırası en yüksek ' + cm(tO.turnWorst) + ' → ' + cm(tN.turnWorst) + ' cm (yeniden adım dahil), dönüş sonu ' + cm(tO.turnWorstSettled) + ' → ' + cm(tN.turnWorstSettled) + ' cm');
  // 6) walking off from the guard and stopping again
  const [wN, wO] = await pair({ p: F, guard: 1, walk: 40, mz: .45 }), [jN, jO] = await pair({ p: F, guard: 1, walk: 40, mz: 1 });
  // (the back foot now leaves from the ground, 6 cm lower than before, so its first swing frames cover a little more)
  log('savunmadan yürümeye geçişte kare başı eklem sıçraması eskisinden en çok 1 cm büyük', wN.jump <= wO.jump + .01 && jN.jump <= jO.jump + .01, 'yürü ' + cm(wO.jump) + '→' + cm(wN.jump) + ', koş ' + cm(jO.jump) + '→' + cm(jN.jump) + ' cm (en büyük: ' + JSON.stringify(jN.jat) + ')');
  log('yürüyüp yeniden savunmada durunca arka ayak yine yerde (≤ 1 cm)', [wN, jN].every((r) => Math.max(...r.stopFeet.map((f) => f.gap)) <= .01 && Math.min(...r.stopFeet.map((f) => f.gap)) >= -.01),
    [wN, jN].map((r, i) => Math.max(...[wO, jO][i].stopFeet.map((f) => f.gap)).toFixed(3) + '→' + Math.max(...r.stopFeet.map((f) => f.gap)).toFixed(3)).join(', ') + ' m');
  // 7) cost
  const cost = await G(() => { const g = __G, P = g.P; P.st = 'move'; P.spd = 0; P.cbtAt = g.GT.clock + 1e3; const T = (on) => { g.GSNAP.on = on; const t0 = performance.now(); for (let i = 0; i < 1500; i++) { g.GT.time += 1 / 60; g.step(1 / 60); P.cbtAt = g.GT.clock + 1e3; } return (performance.now() - t0) / 1500; };
    T(1); const a = T(1), b = T(0); g.GSNAP.on = 1; return [a, b]; });
  log('maliyet: kare süresi belirgin uzun değil (< +0,03 ms)', cost[0] - cost[1] < .03, cost.map((v) => v.toFixed(3)).join(' vs ') + ' ms/kare (tüm oyun adımı)');
};
