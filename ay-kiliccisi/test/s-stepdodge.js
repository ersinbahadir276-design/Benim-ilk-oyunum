// node test/harness.js test/s-stepdodge.js -> side and back dodges as a planned leap (run 36, src/32f-stepdodge.js).
// Compares SDG.on=1 with the old slide / barrel roll (SDG.on=0) for back/left/right, on flat ground and on a slope
// (facing uphill and across), from standing and from a jog: planted-foot slide, head height, flight, leg reach,
// distance/timing (gameplay unchanged), per-frame joint jumps through the dodge and the hand-over back to moving.
module.exports = async ({ page, G, log, shot }) => {
  await page.waitForTimeout(800);
  const spots = await G(() => { const g = __G; let flat = null, hill = null;
    for (let r = 5; r < 900 && !(flat && hill); r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; if (g.depthAt(x, z) > 0) continue;
      if (!flat) { let ok = true; for (let d = -8; d <= 8 && ok; d += 2) for (let e = -8; e <= 8 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .2 || g.depthAt(x + d, z + e) > 0) ok = false; if (ok) flat = [x, z]; }
      if (!hill) { const gx = (g.hAt(x + .5, z) - g.hAt(x - .5, z)), gz = (g.hAt(x, z + .5) - g.hAt(x, z - .5)), s = Math.hypot(gx, gz);
        if (s > .2 && s < .32) { let ok = true; for (let d = -4; d <= 4 && ok; d += 2) for (let e = -4; e <= 4 && ok; e += 2) if (g.depthAt(x + d, z + e) > 0) ok = false; if (ok) hill = [x, z, Math.atan2(gx, gz)]; } } }
    return { flat, hill }; });
  log('düz alan ve yokuş bulundu', !!(spots.flat && spots.hill), JSON.stringify(spots));
  if (!spots.flat || !spots.hill) return;
  const run = (o) => G((o) => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, GT = g.GT; GT.paused = true; window.__noAutoQ = 1; g.SDG.on = o.old ? 0 : 1;
    const B = g.PLD().bones;
    for (const f of g.GOBS) if (!f.dead && Math.hypot(f.x - o.p[0], f.z - o.p[1]) < 60) f.x += 200;
    for (const w of g.wolves) if (!w.dead && Math.hypot(w.x - o.p[0], w.z - o.p[1]) < 60) w.x += 200;
    g.tp(o.p[0], o.p[1]); P.yaw = o.yaw; g.CAM.yaw = o.yaw; P.st = 'move'; P.t = 0; P.crouch = false; P.sprintHeld = false; IN.mx = 0; IN.mz = 0; P.vx = P.vz = 0; P.lock = null; P.sta = 999;
    P.cbtAt = GT.clock + 1e3; let nan = false; const st = () => { GT.time += 1 / 60; g.step(1 / 60); P.cbtAt = GT.clock + 1e3; for (const v of g.SK.A) if (!isFinite(v)) { nan = true; break; } };
    for (let i = 0; i < 90; i++) st();
    if (o.jog) { IN.mz = 1; for (let i = 0; i < 50; i++) st(); IN.mz = 0; }
    const yaw = P.yaw, kind = o.kind; const a = kind === 'back' ? null : kind === 'left' ? yaw + Math.PI / 2 : kind === 'right' ? yaw - Math.PI / 2 : yaw;
    const x0 = P.x, z0 = P.z; IN.wx = a === null ? 0 : Math.sin(a); IN.wz = a === null ? 0 : Math.cos(a);
    g.startDodge(); IN.wx = IN.wz = 0; const inv = P.inv, got = P.dodgeKind;
    const W = (b) => g.mpt(g.PM, SK.GP[HB[b]]), JB = ['hips', 'head', 'leftFoot', 'rightFoot', 'leftToes', 'rightToes', 'leftLowerLeg', 'rightLowerLeg', 'leftHand', 'rightHand'];
    const rel = () => JB.map((b) => W(b));
    let pj = rel(), pv = null, jj = '', jump = 0, jumpEnd = 0, slide = 0, minHead = 9, minGap = 9, air = 0, hop = 0, reach = 0, frames = 0; const prev = {};
    for (let i = 0; i < 70; i++) { const dodging = P.st === 'dodge'; st(); if (dodging) frames++;
      const J = rel(), V = J.map((j, k) => [0, 1, 2].map((c) => j[c] - pj[k][c])); let m = 0, mj = ''; if (pv) for (let k = 0; k < J.length; k++) { const q = Math.hypot(V[k][0] - pv[k][0], V[k][1] - pv[k][1], V[k][2] - pv[k][2]); if (q > m) { m = q; mj = JB[k] + '@' + i; } } pj = J; pv = V;
      if (dodging && m > jump) { jump = m; jj = mj; } else if (frames && i < frames + 25) jumpEnd = Math.max(jumpEnd, m);
      if (!dodging && i > frames + 25) break;
      const hd = W('head'); minHead = Math.min(minHead, hd[1] - g.hAt(hd[0], hd[2]));
      let up = 0;
      ['left', 'right'].forEach((S) => { const f = HB[S + 'Foot'], t = HB[S + 'Toes'], w = W(S + 'Foot'), wt = W(S + 'Toes');
        const ga = w[1] - B[f].r[1] - g.hAt(w[0], w[2]), gt = wt[1] - B[t].r[1] - g.hAt(wt[0], wt[2]), ti = gt < ga, gap = Math.min(ga, gt), cp = ti ? wt : w, c = gap < .03;
        if (dodging) { minGap = Math.min(minGap, gap); if (!c) up++;
          const hp = W(S + 'UpperLeg'), kn = W(S + 'LowerLeg'), len = Math.hypot(...[0, 1, 2].map((k) => kn[k] - hp[k])) + Math.hypot(...[0, 1, 2].map((k) => w[k] - kn[k]));
          reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((k) => w[k] - hp[k])) / len);
          if (c && prev[S] && prev[S].ti === ti) slide += Math.hypot(cp[0] - prev[S].p[0], cp[2] - prev[S].p[2]); }
        prev[S] = c ? { p: cp, ti } : null; });
      if (dodging && up === 2) { air++; const hp = W('hips'); hop = Math.max(hop, hp[1] - g.hAt(hp[0], hp[2])); } }
    const dist = Math.hypot(P.x - x0, P.z - z0);
    g.SDG.on = 1;
    return { got, inv: +inv.toFixed(3), frames, dist: +dist.toFixed(3), slide: +slide.toFixed(3), spm: +(slide / Math.max(dist, .01)).toFixed(3), minHead: +minHead.toFixed(2), minGap: +minGap.toFixed(3), air, reach: +reach.toFixed(3), jump: +jump.toFixed(3), jj, jumpEnd: +jumpEnd.toFixed(3), nan };
  }, o);
  const K = ['back', 'left', 'right'], C = [];
  for (const kind of K) for (const [where, p, yaw] of [['düz', spots.flat, 0], ['yokuş↑', spots.hill, spots.hill[2]], ['yokuş↔', spots.hill, spots.hill[2] + Math.PI / 2]]) for (const jog of [0, 1]) {
    const o = { kind, p: [p[0], p[1]], yaw, jog }; const n = await run(o), d = await run({ ...o, old: 1 }); C.push({ kind, where, jog, n, d });
    console.log('#', kind, where, jog ? 'koşu' : 'dur', n.jump, n.jj, n.jumpEnd, '|', d.jump, d.jj, d.jumpEnd, '\n  yeni', JSON.stringify(n), '\n  eski', JSON.stringify(d)); }
  const all = (f) => C.every(f), mx = (f) => Math.max(...C.map(f)), cm = (v) => (v * 100).toFixed(1);
  log('doğru kaçınma türü, süre, mesafe ve dokunulmazlık değişmedi (±2 cm)', all((c) => c.n.got === c.kind && c.n.frames === c.d.frames && Math.abs(c.n.dist - c.d.dist) < .02 && c.n.inv === c.d.inv),
    C.filter((c) => !c.jog && c.where === 'düz').map((c) => c.kind + ' ' + c.n.frames + ' kare ' + c.n.dist + ' m').join(', '));
  log('yerdeki ayak kayması metre başına ≤ 0,06 m (her durum)', all((c) => c.n.spm <= .06), 'eski en çok ' + mx((c) => c.d.spm) + ' → yeni en çok ' + mx((c) => c.n.spm) + ' m/m');
  log('yan kaçınmada gövde dik kalıyor: baş yerden ≥ 1,2 m (eskiden takla)', all((c) => c.n.minHead >= 1.2), K.map((k) => k + ' ' + Math.min(...C.filter((c) => c.kind === k).map((c) => c.d.minHead)) + ' → ' + Math.min(...C.filter((c) => c.kind === k).map((c) => c.n.minHead)) + ' m').join(', '));
  log('her kaçınmada iki ayağın da havada olduğu bir sıçrama anı var', all((c) => c.n.air >= 2), C.map((c) => c.n.air).join('/') + ' kare');
  log('ayak yere gömülmüyor (≥ −2 cm), bacak boyunu aşmıyor (≤ 1,0), NaN yok', all((c) => c.n.minGap > -.02 && c.n.reach <= 1.001 && !c.n.nan), 'en düşük ' + cm(Math.min(...C.map((c) => c.n.minGap))) + ' cm, uzanma ' + mx((c) => c.n.reach));
  log('kaçınma boyunca eklem sarsıntısı (dünyada kare başı hız değişimi) ≤ 20 cm ve her durumda eskisinin ≤ %60’ı', all((c) => c.n.jump <= .2 && c.n.jump <= .6 * c.d.jump), 'eski ' + cm(mx((c) => c.d.jump)) + ' → yeni ' + cm(mx((c) => c.n.jump)) + ' cm');
  log('bitişte (25 kare) eklem sarsıntısı ≤ 16 cm ve her durumda eskisinden küçük', all((c) => c.n.jumpEnd <= .16 && c.n.jumpEnd < c.d.jumpEnd), 'eski ' + cm(mx((c) => c.d.jumpEnd)) + ' → yeni ' + cm(mx((c) => c.n.jumpEnd)) + ' cm');
  const fwd = await run({ kind: 'fwd', p: spots.flat, yaw: 0, jog: 0 }), fwdO = await run({ kind: 'fwd', p: spots.flat, yaw: 0, jog: 0, old: 1 });
  log('ileri kaçınma (takla klibi) değişmedi', fwd.got === 'fwd' && fwd.frames === fwdO.frames && Math.abs(fwd.dist - fwdO.dist) < .01 && Math.abs(fwd.minHead - fwdO.minHead) < .01, JSON.stringify([fwd.dist, fwd.minHead]));
  const cost = await G((p) => { const g = __G, P = g.P, IN = g.IN, GT = g.GT; GT.paused = true; const t = (on) => { g.SDG.on = on; g.tp(p[0], p[1]); P.st = 'move'; IN.mx = IN.mz = 0; let n = 0, ms = 0;
      for (let k = 0; k < 40; k++) { const a = k % 3 === 0 ? null : (k % 3 === 1 ? 1 : -1) * Math.PI / 2 + P.yaw; IN.wx = a === null ? 0 : Math.sin(a); IN.wz = a === null ? 0 : Math.cos(a); P.sta = 999; g.startDodge(); IN.wx = IN.wz = 0;
        while (P.st === 'dodge') { const t0 = performance.now(); GT.time += 1 / 60; g.step(1 / 60); ms += performance.now() - t0; n++; } for (let i = 0; i < 20; i++) { GT.time += 1 / 60; g.step(1 / 60); } }
      return ms / n; }; const a = t(1), b = t(0); g.SDG.on = 1; return [a, b]; }, spots.flat);
  log('maliyet: kaçınırken oyun adımı eskisinden ≤ 0,1 ms uzun', cost[0] - cost[1] < .1, cost.map((v) => v.toFixed(3)).join(' vs ') + ' ms/kare (tüm oyun adımı)');
  // look-dev: mid-leap side and back dodge
  if (process.env.SHOTS) for (const kind of K) for (const fr of [5, 10, 15, 22]) {
    await G(([p, kind, fr]) => { const g = __G, P = g.P, IN = g.IN, GT = g.GT; GT.paused = true; g.tp(p[0], p[1]); P.yaw = 0; P.st = 'move'; IN.mx = IN.mz = 0; P.vx = P.vz = 0; for (let i = 0; i < 60; i++) { GT.time += 1 / 60; g.step(1 / 60); }
      const a = kind === 'back' ? null : kind === 'left' ? Math.PI / 2 : -Math.PI / 2; IN.wx = a === null ? 0 : Math.sin(a); IN.wz = a === null ? 0 : Math.cos(a); g.startDodge(); IN.wx = IN.wz = 0;
      for (let i = 0; i < fr; i++) { GT.time += 1 / 60; g.step(1 / 60); } g.__lockCam = 1; g.CAM.yaw = kind === 'back' ? Math.PI - 1.3 : Math.PI - .45; g.CAM.dist = 4.2; g.CAM.pitch = .12; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + .9; }, [spots.flat, kind, fr]);
    await shot('sdg-' + kind + '-' + fr); }
  await G(() => { __G.__lockCam = 0; });
};
