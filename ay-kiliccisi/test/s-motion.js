// Kael secondary motion: terrain foot IK and cape springs (src/32-hero-motion.js)
module.exports = async ({ G, log, shot }) => {
  await G(() => { const g = __G; g.GT.paused = true; window.__noAutoQ = 1; });
  const r = await G(() => {
    const g = __G, P = g.P, DT = 1 / 60, H = g.HB, SK = g.SK, o = {};
    const sim = (s, f) => { for (let i = 0; i < Math.round(s / DT); i++) { g.GT.time += DT; g.step(DT); if (f) f(); } };
    const calm = () => { for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - P.x, a.z - P.z) < 60) { a.x += 400; a.hx = a.x; } };
    const fresh = (x, z, yaw) => { g.tp(x, z); Object.assign(P, { st: 'move', t: 0, inv: 0, pinBy: null, alive: true, air: false, yaw, vx: 0, vz: 0, vy: 0 }); P.rag.ang = 0; g.IN.mx = 0; g.IN.mz = 0; P.sprintHeld = false; calm(); };
    // ankle height above the ground right under it
    const ank = (S) => { const w = g.mpt(g.PM, SK.GP[H[S + 'Foot']]); return w[1] - g.hAt(w[0], w[2]); };
    const bad = () => SK.GP.some((p) => p.some((v) => !isFinite(v)));
    // 1) flat ground reference
    fresh(30, 420, 0); sim(1); o.flat = [ank('left'), ank('right')].map((v) => +v.toFixed(3));
    // 2) find a steep spot on land and stand across the slope (one foot uphill, one downhill)
    let best = null;
    for (let x = -900; x <= 900 && !best; x += 23) for (let z = -900; z <= 900; z += 23) {
      const e = .5, gx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), gz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(gx, gz);
      if (s > .45 && s < .8 && g.depthAt(x, z) <= 0) { best = { x, z, s, yaw: Math.atan2(gx, gz) + Math.PI / 2 }; break; }
    }
    o.spot = best && { s: +best.s.toFixed(2) };
    if (best) {
      const stand = (on) => { g.FIK.on = on; fresh(best.x, best.z, best.yaw); sim(1.2); return [ank('left'), ank('right')]; };
      const off = stand(false), on = stand(true);
      o.slopeOff = off.map((v) => +v.toFixed(3)); o.slopeOn = on.map((v) => +v.toFixed(3));
      o.errOff = +Math.max(...off.map((v, i) => Math.abs(v - o.flat[i]))).toFixed(3);
      o.errOn = +Math.max(...on.map((v, i) => Math.abs(v - o.flat[i]))).toFixed(3);
      o.drop = +g.FIK.drop.toFixed(3);
      // walk across the slope: no NaN, feet stay out of the ground
      let minA = 9; g.IN.mz = 1; sim(1.5, () => { minA = Math.min(minA, ank('left'), ank('right')); if (bad()) o.nan = 1; }); g.IN.mz = 0; o.walkMinAnkle = +minA.toFixed(3);
    }
    // 3) cape: idle vs sprint, leg clearance measured from the posed bones
    fresh(30, 420, 0); sim(1.5); o.capeIdle = +g.CAPE.th[0].toFixed(2);
    const seg = (a, b, p, r) => { // distance of leg point p in front of cape segment a->b (yz plane); positive = clear
      const dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dy, dz), t = ((p[1] - a[1]) * dy + (p[2] - a[2]) * dz) / (L * L);
      if (t < 0 || t > 1 || Math.abs(p[0] - a[0]) > .34) return 9; return ((p[2] - a[2]) * (-dy) + (p[1] - a[1]) * dz) / L - r; };
    let worst = 9, maxTh = 0; g.IN.mz = 1; P.sprintHeld = true;
    sim(2, () => { maxTh = Math.max(maxTh, g.CAPE.th[0]); const A = SK.GP[H.capeA], B = SK.GP[H.capeB], C = SK.GP[H.capeC];
      for (const S of ['left', 'right']) for (const [p, r] of [[SK.GP[H[S + 'LowerLeg']], .085], [SK.GP[H[S + 'Foot']], .07]]) worst = Math.min(worst, seg(A, B, p, r * .8), seg(B, C, p, r * .8));
      if (bad()) o.nan = 1; });
    o.capeRun = +maxTh.toFixed(2); o.legClear = +worst.toFixed(3);
    P.sprintHeld = false; g.IN.mz = 0; sim(2); o.capeSettle = +g.CAPE.th[0].toFixed(2);
    // jump: cape rises while falling
    let fallTh = 0; P.st = 'move'; g.press('jump'); sim(1.2, () => { if (P.air && P.vy < -2) fallTh = Math.max(fallTh, g.CAPE.th[0]); }); o.capeFall = +fallTh.toFixed(2);
    return o;
  });
  console.log(JSON.stringify(r));
  log('düz zeminde iki ayak eşit', Math.abs(r.flat[0] - r.flat[1]) < .01, r.flat);
  log('dik eğim bulundu', !!r.spot, JSON.stringify(r.spot));
  if (r.spot) {
    log('IK kapalıyken eğimde ayak hatası belirgin', r.errOff > .05, r.errOff);
    log('IK açıkken iki ayak da zemine oturur (<3 cm)', r.errOn < .03, r.errOn + ' ' + JSON.stringify(r.slopeOn));
    log('kalça alçak ayağa iner', r.drop < -.03, r.drop);
    log('eğimde yürürken ayak yere gömülmez', r.walkMinAnkle > .02, r.walkMinAnkle);
  }
  log('pelerin koşarken geriye açılır', r.capeRun > r.capeIdle + .3, r.capeIdle + ' → ' + r.capeRun);
  log('pelerin durunca geri düşer', r.capeSettle < r.capeIdle + .1, r.capeSettle);
  log('pelerin bacakların içinden geçmez', r.legClear > -.01, r.legClear);
  log('düşerken pelerin kalkar', r.capeFall > r.capeIdle + .15, r.capeFall);
  log('NaN yok', !r.nan);
  // pictures: sprint side view and slope stance
  await G(() => { const g = __G, P = g.P; g.tp(30, 420); P.yaw = 0; P.st = 'move'; g.IN.mz = 1; P.sprintHeld = true; for (let i = 0; i < 70; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
    g.__lockCam = 1; g.CAM.yaw = P.yaw + Math.PI - 1.45; g.CAM.dist = 3.8; g.CAM.pitch = .12; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + 1.1; });
  await shot('mo-sprint', { wait: 400 });
  await G(() => { const g = __G, P = g.P; g.IN.mz = 0; P.sprintHeld = false; for (let i = 0; i < 90; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } g.CAM.yaw = P.yaw + Math.PI + 2.6; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + 1.1; });
  await shot('mo-idle-back', { wait: 400 });
};
