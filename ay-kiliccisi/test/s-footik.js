// node test/harness.js test/s-footik.js -> terrain foot IK: feet planted on slopes, legs keep their length, flat ground untouched
module.exports = async ({ page, G, log, shot }) => {
  await page.waitForTimeout(800);
  // find the steepest dry spot (hill sides, 16–40 % grade) and stand across the slope
  const spot = await G(() => { const g = __G; let best = null;
    for (let r = 20; r < 1300; r += 6) for (let a = 0; a < 6.28; a += .1) { const x = 6 + Math.sin(a) * r, z = 72 + Math.cos(a) * r, h = g.hAt(x, z);
      if (g.depthAt && g.depthAt(x, z) > 0) continue; const gx = (g.hAt(x + .5, z) - g.hAt(x - .5, z)), gz = (g.hAt(x, z + .5) - g.hAt(x, z - .5)), s = Math.hypot(gx, gz);
      if (s > .16 && s < .4 && (!best || s > best.s)) best = { x, z, yaw: Math.atan2(gz, -gx), s }; } return best; });
  log('eğimli nokta bulundu', !!spot, spot && spot.s.toFixed(2));
  if (!spot) return;
  const measure = (on) => G(([sp, on]) => { const g = __G, GT = g.GT, P = g.P; GT.paused = true; g.FIK_OK.move = on ? 1 : 0;
    g.tp(sp.x, sp.z); P.yaw = sp.yaw; g.CAM.yaw = sp.yaw; P.vx = P.vz = 0;
    for (let i = 0; i < 90; i++) { GT.time += 1 / 60; GT.dt = 1 / 60; g.step(1 / 60); }
    const H = g.HB, sole = g.PLD.bones[H.leftFoot].r[1], M = g.PM, out = {};
    for (const s of ['left', 'right']) { const w = g.mpt(M, g.SK.GP[H[s + 'Foot']]); out[s] = w[1] - sole - g.hAt(w[0], w[2]);
      out[s + 'Len'] = Math.hypot(...[0, 1, 2].map((k) => g.SK.GP[H[s + 'LowerLeg']][k] - g.SK.GP[H[s + 'UpperLeg']][k])); }
    out.st = P.st; out.nan = [...g.SK.A].some((v) => !isFinite(v)); g.FIK_OK.move = 1; return out; }, [spot, on]);
  const off = await measure(false); await shot('footik-off');
  const on = await measure(true); await shot('footik-on');
  const errOff = Math.max(Math.abs(off.left), Math.abs(off.right)), errOn = Math.max(Math.abs(on.left), Math.abs(on.right));
  log('IK kapalıyken eğimde ayak boşta/gömülü', errOff > .04, 'sol ' + off.left.toFixed(3) + ' sağ ' + off.right.toFixed(3));
  log('IK açıkken iki ayak da zeminde (±3 cm)', errOn < .03, 'sol ' + on.left.toFixed(3) + ' sağ ' + on.right.toFixed(3) + ' durum ' + on.st);
  log('bacak boyu korunuyor', Math.abs(on.leftLen - off.leftLen) < .002 && Math.abs(on.rightLen - off.rightLen) < .002, on.leftLen.toFixed(3) + '/' + off.leftLen.toFixed(3));
  log('NaN yok', !on.nan && !off.nan);
  // flat ground: no pelvis drop, feet unchanged
  const flat = await G(() => { const g = __G, GT = g.GT; let best = null;
    for (let r = 0; r < 200 && !best; r += 4) for (let a = 0; a < 6.28; a += .3) { const x = 6 + Math.sin(a) * r, z = 72 + Math.cos(a) * r;
      if (Math.abs(g.hAt(x + .6, z) - g.hAt(x - .6, z)) + Math.abs(g.hAt(x, z + .6) - g.hAt(x, z - .6)) < .004) { best = [x, z]; break } }
    if (!best) return null; g.tp(best[0], best[1]); for (let i = 0; i < 60; i++) { GT.time += 1 / 60; GT.dt = 1 / 60; g.step(1 / 60); } return g.fik.drop; });
  log('düz zeminde kalça inmiyor', flat !== null && Math.abs(flat) < .005, flat);
  // walking uphill/downhill across the slope: stance foot stays on the ground, no NaN
  const walk = await G((sp) => { const g = __G, GT = g.GT, P = g.P, H = g.HB, sole = g.PLD.bones[H.leftFoot].r[1]; g.tp(sp.x, sp.z); let worst = 0, nan = false;
    for (let i = 0; i < 240; i++) { g.IN.mx = 0; g.IN.mz = 1; GT.time += 1 / 60; GT.dt = 1 / 60; g.step(1 / 60);
      const lo = Math.min(...['left', 'right'].map((s) => { const w = g.mpt(g.PM, g.SK.GP[H[s + 'Foot']]); return w[1] - sole - g.hAt(w[0], w[2]); }));
      if (P.st === 'move' && !P.air) worst = Math.max(worst, Math.abs(lo)); if ([...g.SK.A].some((v) => !isFinite(v))) nan = true; }
    g.IN.mx = g.IN.mz = 0; return { worst, nan }; }, spot);
  log('yürürken basan ayak zeminde (±5 cm)', walk.worst < .05 && !walk.nan, walk.worst.toFixed(3));
};
module.exports.pauseAtStart = true;
