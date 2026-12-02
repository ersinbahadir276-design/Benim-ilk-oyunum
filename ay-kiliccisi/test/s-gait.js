// Yürüme/koşu döngüsü: ayak kayması (yere değen ayağın — bilek dinlenme yüksekliğinin 2 cm içinde — dünya hızı / gövde hızı), uçuş evresi, ekran görüntüleri.
// node test/harness.js test/s-gait.js
const measure = (G, mz, sprint) => G(([mz, sprint]) => {
  const g = __G, H = g.HB; g.GT.paused = true; window.__noAutoQ = 1; g.tp(30, 420); g.P.yaw = 0; g.IN.mz = 0; g.P.sprintHeld = false;
  for (let i = 0; i < 30; i++) { g.GT.time += 1 / 60; g.step(1 / 60); }
  g.IN.mz = mz; g.P.sprintHeld = sprint; const dt = 1 / 60;
  for (let i = 0; i < 90; i++) { g.GT.time += dt; g.step(dt); } // hızlan
  let prev = null, slip = 0, body = 0, n = 0, flight = 0, frames = 0, minY = 9, pen = 0;
  for (let i = 0; i < 240; i++) {
    g.GT.time += dt; g.step(dt);
    const L = g.mpt(g.PM, g.SK.GP[H.leftFoot]), R = g.mpt(g.PM, g.SK.GP[H.rightFoot]), gy = g.hAt(g.P.x, g.P.z);
    const lo = L[1] < R[1] ? 'L' : 'R', f = lo === 'L' ? L : R, other = lo === 'L' ? R : L;
    const ly = Math.min(L[1], R[1]) - gy; minY = Math.min(minY, ly);
    if (other[1] - gy > .12 && ly > .1) flight++;
    if (prev && prev.lo === lo && ly < .115 && prev.ly < .115) { slip += Math.hypot(f[0] - prev.f[0], f[2] - prev.f[2]); body += Math.hypot(g.P.x - prev.x, g.P.z - prev.z); n++; }
    prev = { lo, f, ly, x: g.P.x, z: g.P.z }; frames++;
  }
  g.IN.mz = 0; g.P.sprintHeld = false;
  return { slip: body > 0 ? slip / body : 1, spd: g.P.spd, flight: flight / frames, minY };
}, [mz, sprint]);
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  for (const [name, mz, sp] of [['yürüme', .32, false], ['koşu', 1, false], ['depar', 1, true]]) {
    const r = await measure(G, mz, sp);
    log(`${name}: ayak kayması < %15`, r.slip < .15, `kayma ${(r.slip * 100).toFixed(0)}% · hız ${r.spd.toFixed(2)} m/s · uçuş ${(r.flight * 100).toFixed(0)}% · en alçak ayak ${r.minY.toFixed(3)} m`);
  }
  // poz kareleri: koşuda yandan 4 an
  await G(() => { const g = __G; g.tp(30, 420); g.P.yaw = 0; g.IN.mz = 1; for (let i = 0; i < 90; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } });
  for (let k = 0; k < 4; k++) {
    await G(() => { const g = __G; for (let i = 0; i < 5; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } g.__lockCam = 1; g.CAM.yaw = g.P.yaw + Math.PI + 1.5; g.CAM.dist = 3.6; g.CAM.pitch = .08; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + 1.0; });
    await shot('gait-run-' + k, { wait: 300 });
  }
  await G(() => { const g = __G; g.IN.mz = .32; for (let i = 0; i < 90; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } g.CAM.yaw = g.P.yaw + Math.PI + 1.5; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + 1.0; });
  await shot('gait-walk', { wait: 300 });
};
