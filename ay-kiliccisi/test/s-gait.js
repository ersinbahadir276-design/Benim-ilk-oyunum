// Yürüyüş testleri: eğimde ayak IK, koşu döngüsü, dönüşte yatma, NaN yok. Ekran görüntüleri: gait-*.jpg
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  // eğimli bir nokta bul (köyün dışında, su yok), yokuş yana gelecek şekilde dön
  const spot = await G(() => {
    const g = __G; g.GT.paused = true; window.__noAutoQ = 1; let best = null;
    for (let r = 20; r < 500 && !best; r += 6) for (let a = 0; a < 6.28 && !best; a += .21) {
      const x = 30 + Math.cos(a) * r, z = 420 + Math.sin(a) * r, e = .5;
      const gx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), gz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), m = Math.hypot(gx, gz);
      if (m > .3 && m < .6 && g.depthAt(x, z) <= 0) best = { x, z, m, up: Math.atan2(gx, gz) };
    }
    return best;
  });
  log('eğimli nokta bulundu', !!spot, spot && spot.m.toFixed(2));
  if (!spot) return;
  const gaps = (off) => G(([sp, off]) => {
    const g = __G; g.QUAL.noFootIK = off; g.tp(sp.x, sp.z); g.IN.mx = 0; g.IN.mz = 0; g.P.sprintHeld = false;
    for (let i = 0; i < 90; i++) { g.P.yaw = sp.up + Math.PI / 2; g.GT.time += 1 / 60; g.step(1 / 60); }
    const H = g.HB, out = [];
    for (const b of [H.leftFoot, H.rightFoot]) { const w = g.mpt(g.PM, g.SK.GP[b]); out.push(w[1] - g.SK.rest[b][1] - g.hAt(w[0], w[2])); }
    return out;
  }, [spot, off]);
  const off = await gaps(1), on = await gaps(0);
  log('IK kapalıyken eğimde bir ayak havada/gömülü', Math.max(Math.abs(off[0]), Math.abs(off[1])) > .05, off.map(v => v.toFixed(3)).join(' '));
  log('IK açıkken iki ayak da zeminde (±4 cm)', Math.abs(on[0]) < .04 && Math.abs(on[1]) < .04, on.map(v => v.toFixed(3)).join(' '));
  await G(() => { const g = __G; g.__lockCam = 1; g.CAM.yaw = g.P.yaw + Math.PI + 1.3; g.CAM.dist = 3.4; g.CAM.pitch = .08; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + 1; });
  await shot('gait-slope', { wait: 500 });

  // koşu: eğimde destek ayağı zemine iner, gömülmez
  const run = await G((sp) => {
    const g = __G; g.QUAL.noFootIK = 0; g.__lockCam = 0; g.tp(sp.x, sp.z); g.CAM.yaw = sp.up + Math.PI / 2 + Math.PI; g.IN.mz = 1; let lo = [9, 9], deep = 0, nan = false;
    for (let i = 0; i < 120; i++) {
      g.GT.time += 1 / 60; g.step(1 / 60); if (i < 30) continue; const H = g.HB;
      [H.leftFoot, H.rightFoot].forEach((b, k) => { const w = g.mpt(g.PM, g.SK.GP[b]), d = w[1] - g.SK.rest[b][1] - g.hAt(w[0], w[2]); lo[k] = Math.min(lo[k], d); deep = Math.min(deep, d); });
      for (const p of g.SK.GP) if (!isFinite(p[0] + p[1] + p[2])) nan = true;
    }
    g.IN.mz = 0; return { lo, deep, nan, st: g.P.st };
  }, spot);
  log('koşarken iki ayak da yere basıyor', run.lo[0] < .05 && run.lo[1] < .05, run.lo.map(v => v.toFixed(3)).join(' '));
  log('koşarken ayak zemine 6 cm\'den fazla gömülmüyor', run.deep > -.06, run.deep.toFixed(3));
  log('iskelette NaN yok', !run.nan);

  // dönüş: gövde dönüşün içine yatar; hızlanınca öne eğilir
  const turn = await G(() => {
    const g = __G; g.tp(30, 420); g.IN.mz = 1; g.P.sprintHeld = true;
    for (let i = 0; i < 40; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
    for (let i = 0; i < 50; i++) { g.CAM.yaw += 2.2 / 60; g.GT.time += 1 / 60; g.step(1 / 60); }
    const H = g.HB, M = g.PM, hd = g.mpt(M, g.SK.GP[H.head]), hp = g.mpt(M, g.SK.GP[H.hips]);
    // circle centre direction = d(forward)/d(yaw) * sign(yaw rate)
    const f = (y) => [Math.sin(y), Math.cos(y)], y = g.P.yaw, a = f(y), b = f(y + .01), cdir = [(b[0] - a[0]) * Math.sign(g.GAIT.yr), (b[1] - a[1]) * Math.sign(g.GAIT.yr)];
    const lean = ((hd[0] - hp[0]) * cdir[0] + (hd[2] - hp[2]) * cdir[1]) / Math.hypot(cdir[0], cdir[1]);
    // forward check: model forward is really (sin yaw, cos yaw)
    const fw = g.mpt(M, [0, 0, 1]), fm = g.mpt(M, [0, 0, 0]);
    g.IN.mz = 0; g.P.sprintHeld = false; return { yr: g.GAIT.yr, lean, fwdOk: Math.abs(fw[0] - fm[0] - Math.sin(y)) < .05 && Math.abs(fw[2] - fm[2] - Math.cos(y)) < .05 };
  });
  log('ileri yön (sin, cos) varsayımı doğru', turn.fwdOk);
  log('dönüşte gövde içe yatıyor', Math.abs(turn.yr) > .5 && turn.lean > .02, `yr ${turn.yr.toFixed(2)} yatma ${turn.lean.toFixed(3)} m`);
  await G(() => { const g = __G; g.__lockCam = 1; g.IN.mz = 1; for (let i = 0; i < 6; i++) { g.CAM.yaw += 2.2 / 60; g.GT.time += 1 / 60; g.step(1 / 60); } g.CAM.yaw = g.P.yaw + Math.PI; g.CAM.dist = 4; g.CAM.pitch = .1; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + 1; });
  await shot('gait-turn', { wait: 400 });
  const accel = await G(() => {
    const g = __G; g.__lockCam = 0; g.IN.mz = 0; for (let i = 0; i < 60; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
    const sp0 = g.P.ps.spX; g.IN.mz = 1; g.P.sprintHeld = true; let mx = -9;
    for (let i = 0; i < 20; i++) { g.GT.time += 1 / 60; g.step(1 / 60); mx = Math.max(mx, g.GAIT.acc); }
    const r = { sp0, sp1: g.P.ps.spX, mx }; g.IN.mz = 0; g.P.sprintHeld = false; return r;
  });
  log('kalkışta ivme algılanıyor', accel.mx > 3, accel.mx.toFixed(1));
};
