// node test/harness.js test/s-bladeshots.js -> look-dev: light combo cut B facing up a 0.4 slope, at the frame where the
// raw blade is deepest in the hillside; blade clearance off (bladeclr-off.jpg) vs on (bladeclr-on.jpg)
module.exports = async ({ page, G, shot, log }) => {
  await page.waitForTimeout(800);
  const sl = await G(() => { const g = __G, P = g.P; let sl = null;
    for (let rr = 20; rr < 1900 && !sl; rr += 8) for (let a = 0; a < 6.28; a += 8 / rr) {
      const x = P.x + Math.cos(a) * rr, z = P.z + Math.sin(a) * rr, e = .6; if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
      const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(hx, hz);
      if (s > .38 && s < .6 && g.depthAt(x, z) <= 0 && g.zoneAt(x, z) !== 'lake') { sl = { x, z, yaw: Math.atan2(hx, hz) }; break; } }
    return sl; });
  // find the deepest frame of cut B with the pass off
  const run = (on, stopAt) => G(([sl, on, stopAt]) => { const g = __G, P = g.P, B = g.BCLR; g.GT.paused = true; B.on = 1;
    const sim = (n) => { for (let i = 0; i < n; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } };
    g.tp(sl.x, sl.z); P.yaw = sl.yaw; g.IN.mx = 0; g.IN.mz = 0; P.sta = 100; sim(72); g.startLight(1); let best = 0, bv = 9;
    for (let i = 1; i <= (stopAt || 27); i++) { sim(1); const d = B.dbg; if (d && d.pre < bv) { bv = d.pre; best = i; } }
    if (stopAt) { B.on = on; g.bladeClear(g.PM, 0); }
    // re-run the frame's pose with the chosen setting
    if (stopAt) { B.on = on; P.t -= 1 / 60; sim(1); }
    g.__lockCam = 1; g.CAM.yaw = P.yaw + Math.PI / 2; g.CAM.dist = 4.6; g.CAM.pitch = .05; g.CAM.tx = P.x + Math.sin(P.yaw) * .9; g.CAM.tz = P.z + Math.cos(P.yaw) * .9; g.CAM.ty = P.y + .7;
    return { best, bv, post: B.dbg && B.dbg.post }; }, [sl, on, stopAt]);
  const f = await run(1, 0); log('derin kare bulundu', f.bv < 0, JSON.stringify(f));
  const off = await run(0, f.best); await shot('bladeclr-off', { wait: 300 });
  const on = await run(1, f.best); await shot('bladeclr-on', { wait: 300 });
  log('kapalı: bıçak yamaçta / açık: üstünde', on.post > .05, JSON.stringify({ off, on }));
  await G(() => { __G.BCLR.on = 1; __G.__lockCam = 0; });
};
