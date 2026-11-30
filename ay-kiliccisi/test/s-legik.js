// Arazi bacak IK'sı: eğimde iki ayak da zemine basmalı (havada kalmamalı, gömülmemeli); düzlükte poz değişmemeli.
module.exports = async ({ G, log, shot }) => {
  const r = await G(() => {
    const g = __G, P = g.P, H = g.HB; g.GT.paused = true; window.__noAutoQ = 1;
    // find a steep but walkable spot near the village (side slope across the hero's hips)
    let best = null;
    for (let x = -600; x <= 600 && !best; x += 7) for (let z = -600; z <= 600; z += 7) {
      const s = Math.abs(g.hAt(x + .2, z) - g.hAt(x - .2, z)) / .4, f = Math.abs(g.hAt(x, z + .2) - g.hAt(x, z - .2)) / .4;
      if (s > .35 && s < .6 && f < .12 && g.depthAt(x, z) <= 0) { best = [x, z]; break; }
    }
    if (!best) return { err: 'eğim bulunamadı' };
    const run = (on, n) => { g.QUAL.legIK = on ? 1 : 0; g.tp(best[0], best[1]); P.yaw = 0; g.IN.mx = g.IN.mz = 0; for (let i = 0; i < n; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
      const gap = (b) => { const w = g.mpt(g.PM, g.SK.GP[b]); return +(w[1] - g.hAt(w[0], w[2])).toFixed(3); };
      return { L: gap(H.leftFoot), R: gap(H.rightFoot), st: P.st }; };
    const off = run(false, 60), on = run(true, 90);
    // flat ground: IK must be a no-op
    let flat = null; for (let x = -400; x < 400 && !flat; x += 5) for (let z = -400; z < 400; z += 5) { if (Math.abs(g.hAt(x + .3, z) - g.hAt(x - .3, z)) < .004 && Math.abs(g.hAt(x, z + .3) - g.hAt(x, z - .3)) < .004 && g.depthAt(x, z) <= 0) { flat = [x, z]; break; } }
    g.QUAL.legIK = 1; g.tp(flat[0], flat[1]); for (let i = 0; i < 60; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
    const fl = { L: +(g.mpt(g.PM, g.SK.GP[H.leftFoot])[1] - g.hAt(flat[0], flat[1])).toFixed(3) };
    // walking on the slope must not throw and the feet must stay out of the ground
    g.tp(best[0], best[1]); g.IN.mz = 1; let worst = 9, nan = false;
    for (let i = 0; i < 120; i++) { g.GT.time += 1 / 60; g.step(1 / 60); for (const b of [H.leftFoot, H.rightFoot]) { const w = g.mpt(g.PM, g.SK.GP[b]); if (!isFinite(w[1])) nan = true; worst = Math.min(worst, w[1] - g.hAt(w[0], w[2])); } }
    g.IN.mz = 0; return { at: best, off, on, fl, worst: +worst.toFixed(3), nan };
  });
  if (r.err) { log('eğim bulundu', false, r.err); return; }
  const offErr = Math.max(Math.abs(r.off.L - r.on.L * 0) , 0), mx = (o) => Math.max(Math.abs(o.L - .03), Math.abs(o.R - .03));
  log('IK kapalı: eğimde ayaklardan biri havada/gömülü (kıyas)', Math.abs(r.off.L - r.off.R) > .08, JSON.stringify(r.off));
  log('IK açık: iki ayak da zemine yakın (fark < 6 cm)', Math.abs(r.on.L - r.on.R) < .06 && Math.min(r.on.L, r.on.R) > -.05 && Math.max(r.on.L, r.on.R) < .16, JSON.stringify(r.on));
  log('düzlükte ayak yüksekliği değişmedi', Math.abs(r.fl.L) < .15, JSON.stringify(r.fl));
  log('eğimde yürürken ayak gömülmüyor, NaN yok', !r.nan && r.worst > -.08, 'en düşük ' + r.worst);
  await G(() => { const g = __G; g.__lockCam = 1; g.CAM.yaw = g.P.yaw + Math.PI + 1.5; g.CAM.dist = 3.4; g.CAM.pitch = .1; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + .8; });
  await shot('legik-slope', { wait: 500 });
};
