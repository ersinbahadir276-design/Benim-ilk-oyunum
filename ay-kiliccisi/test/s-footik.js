// Ayak IK: eğimli zeminde iki ayak da toprağa basıyor mu? (IK açık/kapalı karşılaştırması) + yürüyüş kararlılığı
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const spot = await G(() => { const g = __G; g.GT.paused = true; window.__noAutoQ = 1; let best = null;
    for (let x = -600; x <= 600; x += 23) for (let z = -600; z <= 600; z += 23) { const s = Math.hypot(g.hAt(x + 1, z) - g.hAt(x - 1, z), g.hAt(x, z + 1) - g.hAt(x, z - 1)) / 2;
      if (s > .22 && s < .45 && g.depthAt(x, z) <= 0 && (!best || Math.abs(s - .32) < Math.abs(best.s - .32))) best = { x, z, s }; }
    return best; });
  log('eğimli test noktası bulundu', !!spot, JSON.stringify(spot));
  if (!spot) return;
  const meas = (on) => G(([sp, on]) => { const g = __G, H = g.HB; g.FIK.on = on; g.tp(sp.x, sp.z);
    // face across the slope so the two feet stand at different heights
    const gx = g.hAt(sp.x + 1, sp.z) - g.hAt(sp.x - 1, sp.z), gz = g.hAt(sp.x, sp.z + 1) - g.hAt(sp.x, sp.z - 1); g.P.yaw = Math.atan2(gx, gz) + Math.PI / 2;
    g.IN.mx = 0; g.IN.mz = 0; for (let i = 0; i < 60; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
    const f = [H.leftFoot, H.rightFoot].map(b => { const w = g.mpt(g.PM, g.SK.GP[b]); return w[1] - g.hAt(w[0], w[2]); });
    return { L: f[0], R: f[1], diff: Math.abs(f[0] - f[1]), dbg: g.FIK.dbg }; }, [spot, on]);
  const off = await meas(false), on = await meas(true);
  log('IK kapalıyken ayaklar arası yükseklik farkı belirgin', off.diff > .04, off.diff.toFixed(3));
  log('IK açıkken iki ayak da zemine aynı yükseklikte basıyor (<2 cm fark)', on.diff < .02, on.diff.toFixed(3) + ' ' + JSON.stringify(on.dbg));
  log('IK açıkken hiçbir ayak zemine gömülmüyor', Math.min(on.L, on.R) > -.01, on.L.toFixed(3) + ' / ' + on.R.toFixed(3));
  await G(() => { const g = __G; g.__lockCam = 1; g.CAM.yaw = g.P.yaw + Math.PI + .3; g.CAM.dist = 3.2; g.CAM.pitch = .1; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + .8; });
  await shot('fik-slope', { wait: 500 });
  // walk up and down the slope: no NaN, feet never deep under the terrain
  const walk = await G(() => { const g = __G, H = g.HB; g.IN.mz = 1; let worst = 9, nan = false;
    for (let i = 0; i < 240; i++) { if (i === 120) g.P.yaw += Math.PI; g.GT.time += 1 / 60; g.step(1 / 60);
      for (const b of [H.leftFoot, H.rightFoot]) { const w = g.mpt(g.PM, g.SK.GP[b]); if (!isFinite(w[1])) nan = true; worst = Math.min(worst, w[1] - g.hAt(w[0], w[2])); } }
    g.IN.mz = 0; return { worst, nan, st: g.P.st }; });
  log('eğimde yürürken sayısal hata yok', !walk.nan);
  log('eğimde yürürken ayak 3 cm\'den fazla gömülmüyor', walk.worst > -.03, walk.worst.toFixed(3));
  await G(() => { const g = __G; g.IN.mz = 1; for (let i = 0; i < 9; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } g.CAM.yaw = g.P.yaw + Math.PI + 1.5; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + .9; });
  await shot('fik-walk', { wait: 400 });
};
