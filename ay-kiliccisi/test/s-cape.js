// Kael's cape springs (src/33-cape.js): reacts to speed, falling and side-steps; never cuts into the legs
module.exports = async ({ G, log, shot }) => {
  await G(() => { const g = __G; g.GT.paused = true; window.__noAutoQ = 1; });
  const r = await G(() => {
    const g = __G, P = g.P, DT = 1 / 60, H = g.HB, SK = g.SK, o = {};
    const sim = (s, f) => { for (let i = 0; i < Math.round(s / DT); i++) { g.GT.time += DT; g.step(DT); if (f) f(); } };
    const calm = () => { for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - P.x, a.z - P.z) < 60) { a.x += 400; a.hx = a.x; } };
    const fresh = (x, z, yaw) => { g.tp(x, z); Object.assign(P, { st: 'move', t: 0, inv: 0, pinBy: null, alive: true, air: false, yaw, vx: 0, vz: 0, vy: 0 }); P.rag.ang = 0; g.IN.mx = 0; g.IN.mz = 0; P.sprintHeld = false; calm(); };
    const bad = () => SK.GP.some((p) => p.some((v) => !isFinite(v)));
    // hem bone (CapeC) position relative to the hips, model space
    const hem = () => { const c = SK.GP[H.capeC], h = SK.GP[H.hips]; return [c[0] - h[0], c[1] - h[1], c[2] - h[2]]; };
    // rigid reference: cape springs off
    g.CAPE.on = false; fresh(30, 420, 0); sim(.5); const rigid = hem(); g.CAPE.on = true; g.capeReset && g.capeReset();
    fresh(30, 420, 0); sim(1.5); o.capeIdle = +g.CAPE.th[0].toFixed(2); const idle = hem();
    o.idleVsRigid = +Math.hypot(idle[0] - rigid[0], idle[1] - rigid[1], idle[2] - rigid[2]).toFixed(3);
    // distance of leg point p in front of cape segment a->b (y/z plane); positive = clear of the cloth
    const seg = (a, b, p, rr) => { const dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dy, dz), t = ((p[1] - a[1]) * dy + (p[2] - a[2]) * dz) / (L * L);
      if (t < 0 || t > 1 || Math.abs(p[0] - a[0]) > .34) return 9; return ((p[2] - a[2]) * (-dy) + (p[1] - a[1]) * dz) / L - rr; };
    const clearNow = () => { let w = 9; const A = SK.GP[H.capeA], B = SK.GP[H.capeB], C = SK.GP[H.capeC];
      for (const S of ['left', 'right']) for (const [p, rr] of [[SK.GP[H[S + 'LowerLeg']], .085], [SK.GP[H[S + 'Foot']], .07]]) w = Math.min(w, seg(A, B, p, rr * .8), seg(B, C, p, rr * .8)); return w; };
    let worst = 9, maxTh = 0, hemBackRun = 0; g.IN.mz = 1; P.sprintHeld = true;
    sim(2, () => { maxTh = Math.max(maxTh, g.CAPE.th[0]); hemBackRun = Math.min(hemBackRun, hem()[2] - idle[2]); worst = Math.min(worst, clearNow()); if (bad()) o.nan = 1; });
    o.capeRun = +maxTh.toFixed(2); o.hemBack = +(-hemBackRun).toFixed(3);
    P.sprintHeld = false; g.IN.mz = 0; sim(2.5); o.capeSettle = +g.CAPE.th[0].toFixed(2);
    // walk + crouch + guard: still clear of the legs
    g.IN.mz = 1; sim(1.5, () => { worst = Math.min(worst, clearNow()); }); g.IN.mz = 0;
    P.crouch = true; g.IN.mz = 1; sim(1.5, () => { worst = Math.min(worst, clearNow()); if (bad()) o.nan = 1; }); g.IN.mz = 0; P.crouch = false; sim(.5);
    o.legClear = +worst.toFixed(3);
    // side-step: the cape swings sideways (opposite to the motion)
    fresh(30, 420, 0); sim(1); g.IN.mx = 1; let psMax = 0; sim(1.2, () => { psMax = Math.max(psMax, Math.abs(g.CAPE.ps)); }); g.IN.mx = 0; o.sideSwing = +psMax.toFixed(3); sim(1);
    // jump: cape rises while falling
    let fallTh = 0; P.st = 'move'; g.press('jump'); sim(1.4, () => { if (P.air && P.vy < -2) fallTh = Math.max(fallTh, g.CAPE.th[0]); if (bad()) o.nan = 1; }); o.capeFall = +fallTh.toFixed(2);
    // dodge roll + teleport: no blow-up
    fresh(30, 420, 0); sim(.5); g.startDodge && g.startDodge(0, 1); sim(1, () => { if (bad()) o.nan = 1; });
    g.tp(200, 300); sim(.2); o.afterTp = +Math.abs(g.CAPE.vf).toFixed(2); g.tp(30, 420); sim(.5);
    // story frame path (dt=0) is stable
    const th0 = g.CAPE.th.slice(); g.capeSim(0); g.capeSim(0); o.dt0Stable = g.CAPE.th.every((v, i) => v === th0[i]);
    // cost
    const t0 = performance.now(); for (let i = 0; i < 400; i++) g.capeSim(DT); o.ms = +((performance.now() - t0) / 400).toFixed(4);
    return o;
  });
  console.log(JSON.stringify(r));
  log('durunca pelerin kemiği hareket ediyor (yaylar bağlı)', r.idleVsRigid < .25, r.idleVsRigid);
  log('depar atınca pelerin geriye açılır (>0,3 rad)', r.capeRun > r.capeIdle + .3, r.capeIdle + ' → ' + r.capeRun);
  log('depar: etek ucu ≥15 cm geride', r.hemBack > .15, r.hemBack);
  log('durunca pelerin geri düşer', r.capeSettle < r.capeIdle + .1, r.capeSettle);
  log('pelerin bacakların içinden geçmez (depar, yürüyüş, çömelme)', r.legClear > -.01, r.legClear);
  log('yan adımda pelerin yana savrulur', r.sideSwing > .05, r.sideSwing);
  log('düşerken pelerin kalkar', r.capeFall > r.capeIdle + .15, r.capeFall);
  log('ışınlanma hızı pelerini savurmaz', r.afterTp < 1, r.afterTp);
  log('hikâye karesi (dt=0) durumu bozmaz', r.dt0Stable);
  log('NaN yok', !r.nan);
  log('maliyet < 0,1 ms/kare', r.ms < .1, r.ms + ' ms');
  await G(() => { const g = __G, P = g.P; g.tp(30, 420); P.yaw = 0; P.st = 'move'; g.IN.mz = 1; P.sprintHeld = true; for (let i = 0; i < 70; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
    g.__lockCam = 1; g.CAM.yaw = P.yaw + Math.PI - 1.45; g.CAM.dist = 3.8; g.CAM.pitch = .12; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + 1.1; });
  await shot('cape-sprint', { wait: 400 });
  await G(() => { const g = __G, P = g.P; g.IN.mz = 0; P.sprintHeld = false; for (let i = 0; i < 120; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } g.CAM.yaw = P.yaw + Math.PI - 1.45; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + 1.1; });
  await shot('cape-idle', { wait: 400 });
};
