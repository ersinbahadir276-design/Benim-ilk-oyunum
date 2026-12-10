// node test/harness.js test/s-animshots.js  -> contact sheet frames of Kael's sword clips (test/out/an-*.jpg)
module.exports = async ({ page, shot, G }) => {
  await page.waitForTimeout(800);
  await G(() => { const g = __G; g.SYS.stances = { stone: 1, wind: 1, moon: 1, water: 1 }; g.tp(30, 420); for (const w of g.wolves) w.dead = true; });
  const pose = (st, combo, frac) => G(([st, combo, frac]) => { const g = __G, P = g.P, S = g.X.STANCES[st]; g.SYS.stance = st;
    P.st = 'move'; P.t = 0; P.vx = P.vz = 0; P.x = 30; P.z = 420; P.yaw = 0; for (let f = 0; f < 30; f++) { g.GT.time += 1 / 60; g.step(1 / 60); }
    P.st = 'attack'; P.t = 0; P.combo = combo; P.atkT = S.T; P.hitDone = false; P.sta = 100; const n = Math.round(S.T * frac * 60);
    for (let f = 0; f < n; f++) { g.GT.time += 1 / 60; g.step(1 / 60); }
    g.GT.paused = true; g.__lockCam = 1; g.CAM.yaw = P.yaw + Math.PI + .7; g.CAM.dist = 4.2; g.CAM.pitch = .12; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + 1.1; }, [st, combo, frac]);
  for (const [st, c, nm] of [['stone', 0, 'cutR'], ['stone', 2, 'overhead'], ['wind', 2, 'thrust'], ['moon', 0, 'sweep'], ['moon', 1, 'cleave'], ['water', 3, 'snap']])
    for (const fr of [.24, .4, .62]) { await pose(st, c, fr); await shot(`an-${nm}-${Math.round(fr * 100)}`, { wait: 350 }); }
};
