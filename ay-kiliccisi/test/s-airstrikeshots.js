// node test/harness.js test/s-airstrikeshots.js  -> look-dev for the jump attack / Yer Yaran landing (src/32d-airstrike.js):
// side view on flat ground in the village, 3 frames after touchdown: ASTR off (airstrike-<kind>-off.jpg) vs on (airstrike-<kind>-on.jpg).
module.exports = async ({ page, G, shot, log }) => {
  const run = (kind, on) => G(([kind, on]) => { const g = __G, P = g.P; g.GT.paused = true; g.ASTR.on = on;
    const sim = (n) => { for (let i = 0; i < n; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } };
    g.tp(6, 60); P.yaw = 0; g.IN.mx = 0; g.IN.mz = 0; P.sta = 100; sim(70);
    if (kind === 'jump') { g.startJump(); sim(15); g.startJumpAtk(); } else { g.SYS.skills = { slam: 1 }; g.SYS.skill = 'slam'; P.cd = {}; g.useSkill(); }
    for (let i = 0; i < 120 && P.air; i++) sim(1); sim(3);
    g.__lockCam = 1; g.CAM.yaw = P.yaw + Math.PI / 2; g.CAM.dist = 4.6; g.CAM.pitch = .05; g.CAM.tx = P.x + Math.sin(P.yaw) * .9; g.CAM.tz = P.z + Math.cos(P.yaw) * .9; g.CAM.ty = P.y + .7;
    return { st: P.st, gap: +g.bladeGap(g.PM).toFixed(3) }; }, [kind, on]);
  const res = {};
  for (const kind of ['jump', 'slam']) for (const on of [0, 1]) { res[kind + on] = await run(kind, on); await shot(`airstrike-${kind}-${on ? 'on' : 'off'}`, { wait: 300 }); }
  log('görüntüler alındı', 1, JSON.stringify(res));
  await G(() => { __G.ASTR.on = 1; __G.__lockCam = 0; });
};
