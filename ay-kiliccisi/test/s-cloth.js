// cloth secondary motion (cape + front tabard): node test/harness.js test/s-cloth.js
// checks the springs react to running / falling / stopping, the cape clears the back thigh, the tabard the front thigh, and nothing goes NaN
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const st = () => G(() => { const g = __G, C = g.X.dbg.CLOTH, H = g.HB, SK = g.SK;
    const leg = (u, l) => { const a = SK.GP[u], b = SK.GP[l]; return Math.atan2(a[2] - b[2], a[1] - b[1]); };
    return { a: C.a.slice(), t: C.t.slice(), loc: C.loc, lL: leg(H.leftUpperLeg, H.leftLowerLeg), lR: leg(H.rightUpperLeg, H.rightLowerLeg), hasTab: H.tabA != null,
      capeC: SK.GP[H.capeC].slice(), tabB: SK.GP[H.tabB].slice(), kneeL: SK.GP[H.leftLowerLeg].slice(), kneeR: SK.GP[H.rightLowerLeg].slice() }; });
  const cam = (a, d, p, ty) => G(([a, d, p, ty]) => { const g = __G; g.__lockCam = 1; g.CAM.yaw = g.P.yaw + Math.PI + a; g.CAM.dist = d; g.CAM.pitch = p; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + ty; }, [a, d, p, ty]);
  await G(() => { const g = __G; g.GT.paused = true; window.__noAutoQ = 1; g.tp(30, 420); g.P.yaw = 0; g.sim(1 / 60, 90); });
  const idle = await st();
  log('kahramanda pelerin + önlük kemikleri var', idle.hasTab && idle.loc);
  log('durunca pelerin sarkık (alt parça < 0.35 rad)', Math.abs(idle.a[2]) < 0.35, idle.a.map((v) => v.toFixed(2)).join(','));
  await cam(0.35, 3.4, 0.12, 1.0); await shot('cl-idle-front', { wait: 400 });
  await cam(1.5, 3.4, 0.12, 1.0); await shot('cl-idle-side', { wait: 300 });
  // sprint: cape should stream backwards, check every frame that the cape tip stays behind both knees and the tabard in front
  const run = await G(() => { const g = __G, H = g.HB, SK = g.SK; g.IN.mz = 1; g.P.sprintHeld = true; let maxA = -9, minGapC = 9, minGapT = 9, nan = false;
    for (let i = 0; i < 150; i++) { g.sim(1 / 60, 1); const C = g.X.dbg.CLOTH; maxA = Math.max(maxA, C.a[2]); if (![...C.a, ...C.t, C.s].every(Number.isFinite)) nan = true;
      if (i > 30) { const kz = Math.min(SK.GP[H.leftLowerLeg][2], SK.GP[H.rightLowerLeg][2]), kz2 = Math.max(SK.GP[H.leftLowerLeg][2], SK.GP[H.rightLowerLeg][2]);
        minGapC = Math.min(minGapC, kz - SK.GP[H.capeC][2]); minGapT = Math.min(minGapT, SK.GP[H.tabB][2] - kz2); } }
    return { maxA, minGapC, minGapT, nan }; });
  log('koşarken pelerin geriye savruluyor (alt parça > 0.5 rad)', run.maxA > 0.5, run.maxA.toFixed(2));
  log('pelerin ucu dizlerin arkasında kalıyor', run.minGapC > 0.02, run.minGapC.toFixed(3));
  log('önlük öndeki dizin önünde kalıyor', run.minGapT > -0.01, run.minGapT.toFixed(3));
  log('sayılar geçerli (NaN yok)', !run.nan);
  await cam(1.45, 4, 0.12, 1.05); await shot('cl-run-side', { wait: 400 });
  await cam(2.6, 4, 0.18, 1.05); await shot('cl-run-back', { wait: 300 });
  // stop: the cape swings back down
  const stop = await G(() => { const g = __G; g.IN.mz = 0; g.P.sprintHeld = false; g.sim(1 / 60, 150); return g.X.dbg.CLOTH.a.slice(); });
  log('durunca pelerin geri iniyor', stop[2] < run.maxA - 0.3, stop.map((v) => v.toFixed(2)).join(','));
  // jump: falling lifts the cape
  const jump = await G(() => { const g = __G; let mx = -9; g.press && g.press('jump'); g.IN.jump = true; for (let i = 0; i < 70; i++) { g.sim(1 / 60, 1); if (i === 2) g.IN.jump = false; mx = Math.max(mx, g.X.dbg.CLOTH.a[2]); } return { mx, vy: g.P.vy }; });
  log('zıplayıp düşerken pelerin kalkıyor', jump.mx > stop[2] + 0.05, jump.mx.toFixed(2));
  // big frame hitch must not explode the springs
  const hitch = await G(() => { const g = __G; g.sim(0.25, 3); const C = g.X.dbg.CLOTH; return [...C.a, ...C.t, C.s].every((v) => Number.isFinite(v) && Math.abs(v) < 3); });
  log('uzun kare takılmasında yaylar patlamıyor', hitch);
};
