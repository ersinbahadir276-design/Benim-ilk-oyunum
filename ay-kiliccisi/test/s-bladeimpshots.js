// node test/harness.js test/s-bladeimpshots.js  -> look-dev for the heavy-slam blade impact (src/32c-bladeimp.js):
// side view, facing up a steep slope, on the frame where the old full swing was deepest in the hill (−0.56 m raw): BIMP off (bladeimp-off.jpg: the swing went on
// and the wrist/chest had to pull the blade out of the hill) vs on (bladeimp-on.jpg: the swing stopped where it hit, rebounding).
module.exports = async ({ page, G, shot, log }) => {
  await page.waitForTimeout(800);
  const sl = await G(() => { const g = __G, P = g.P; let sl = null;
    for (let rr = 20; rr < 1900 && !sl; rr += 8) for (let a = 0; a < 6.28; a += 8 / rr) {
      const x = P.x + Math.cos(a) * rr, z = P.z + Math.sin(a) * rr, e = .6; if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
      const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(hx, hz);
      let ok = s > .38 && s < .6 && g.depthAt(x, z) <= 0 && g.zoneAt(x, z) !== 'lake';
      if (ok) for (let d = 0; d <= 3; d += .5) { const xx = x + hx / s * (d - 3.5), zz = z + hz / s * (d - 3.5), h2x = (g.hAt(xx + e, zz) - g.hAt(xx - e, zz)) / (2 * e), h2z = (g.hAt(xx, zz + e) - g.hAt(xx, zz - e)) / (2 * e); if (Math.hypot(h2x, h2z) < .25 || g.depthAt(xx, zz) > 0) ok = false; }
      if (ok) { sl = { x, z, yaw: Math.atan2(hx, hz) }; break; } }
    return sl; });
  const run = (on) => G(([sl, on]) => { const g = __G, P = g.P, B = g.BCLR; g.GT.paused = true; B.on = 1; g.BIMP.on = on;
    const sim = (n) => { for (let i = 0; i < n; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } };
    g.tp(sl.x, sl.z); P.yaw = sl.yaw; g.IN.mx = 0; g.IN.mz = 0; P.sta = 100; sim(72); P.charge = 1; g.startHeavy(); sim(20);
    g.__lockCam = 1; g.CAM.yaw = P.yaw + Math.PI / 2; g.CAM.dist = 4.6; g.CAM.pitch = .05; g.CAM.tx = P.x + Math.sin(P.yaw) * .9; g.CAM.tz = P.z + Math.cos(P.yaw) * .9; g.CAM.ty = P.y + .7;
    return { u: +(P.t / (P.hvT || .7)).toFixed(2), pre: B.dbg && +B.dbg.pre.toFixed(3), wrist: +B.a.toFixed(2), chest: +B.c.toFixed(2), imp: !!P.hvImp }; }, [sl, on]);
  const off = await run(0); await shot('bladeimp-off', { wait: 300 });
  const on = await run(1); await shot('bladeimp-on', { wait: 300 });
  log('açık: çarpma tuttu, ham bıçak yamaçta değil', on.imp && on.pre > off.pre, JSON.stringify({ off, on }));
  await G(() => { __G.BIMP.on = 1; __G.__lockCam = 0; });
};
