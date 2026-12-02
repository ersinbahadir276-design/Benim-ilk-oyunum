// node test/harness.js test/s-moonshots.js -> look-dev for the Moon-stance spinning heavy (src/32e-moonspin.js):
// frames 14 (wind-up), 22 / 28 (spin) and 42 (follow-through), MSPIN off vs on, camera fixed in the world.
module.exports = async ({ G, shot, log }) => {
  const res = {};
  for (const on of [0, 1]) for (const fr of [14, 22, 28, 42]) {
    res[on + '_' + fr] = await G(([on, fr]) => { const g = __G, P = g.P, X = g.X; g.GT.paused = true; g.MSPIN.on = on;
      const sim = (n) => { for (let i = 0; i < n; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } };
      g.tp(6, 60); P.yaw = 0; g.IN.mx = 0; g.IN.mz = 0; P.sta = 100; g.SYS.stances = { stone: 1, moon: 1 }; X.setStance('moon'); P.st = 'move'; sim(70);
      const cx = P.x, cz = P.z, cy = P.y; g.startHeavy(); sim(fr + 1);
      g.__lockCam = 1; g.CAM.yaw = 0.6; g.CAM.dist = 5.2; g.CAM.pitch = .32; g.CAM.tx = cx; g.CAM.tz = cz; g.CAM.ty = cy + .9;
      const t = g.bladeSeg(g.PM).w[0]; return [+(t[1] - g.hAt(t[0], t[2])).toFixed(2), +Math.hypot(t[0] - P.x, t[2] - P.z).toFixed(2)]; }, [on, fr]);
    await shot(`moonspin-${on ? 'on' : 'off'}-${fr}`, { wait: 300 });
  }
  log('görüntüler alındı', 1, JSON.stringify(res));
  await G(() => { __G.MSPIN.on = 1; __G.__lockCam = 0; });
};
