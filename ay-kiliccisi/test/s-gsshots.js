// node test/harness.js test/s-gsshots.js  -> look-dev for the ground strikes of run 32 (src/32c-bladeimp.js), side view, village
// square: jump attack 6 frames after touchdown (gs-ja-off.jpg / gs-ja-on.jpg) and Yer Yaran 4 frames after touchdown
// (gs-slam-off.jpg / gs-slam-on.jpg). Off = old behaviour (BIMP.on = 0).
module.exports = async ({ page, G, shot, log }) => {
  await page.waitForTimeout(800);
  const run = (kind, on) => G(([kind, on]) => { const g = __G, P = g.P, B = g.BCLR; g.GT.paused = true; B.on = 1; g.BIMP.on = on;
    const sim = (n) => { for (let i = 0; i < n; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } };
    g.tp(6, 60); P.yaw = 0; P.st = 'move'; g.IN.mx = 0; g.IN.mz = 0; P.sta = 100; sim(72);
    if (kind === 'ja') { g.press('jump'); sim(13); g.press('atk'); } else { g.SYS.skills = g.SYS.skills || {}; g.SYS.skills.slam = 1; g.SYS.skill = 'slam'; P.cd = {}; g.X.useSkill(); }
    let k = 0; for (let i = 0; i < 120 && k < (kind === 'ja' ? 6 : 4); i++) { sim(1); if (!P.air && (kind === 'ja' ? P.st === 'land' : true)) k++; }
    g.__lockCam = 1; g.CAM.yaw = P.yaw + Math.PI / 2; g.CAM.dist = 4.2; g.CAM.pitch = .05; g.CAM.tx = P.x + Math.sin(P.yaw) * .9; g.CAM.tz = P.z + Math.cos(P.yaw) * .9; g.CAM.ty = P.y + .7;
    const tw = g.bladeSeg(g.PM).w[0], fw = +((tw[0] - P.x) * Math.sin(P.yaw) + (tw[2] - P.z) * Math.cos(P.yaw)).toFixed(2);
    return { fw, st: P.st, t: +P.t.toFixed(2), pre: B.dbg && +B.dbg.pre.toFixed(3), drawn: +g.bladeGap(g.PM).toFixed(3), imp: !!P.hvImp }; }, [kind, on]);
  const res = {};
  for (const kind of ['ja', 'slam']) for (const on of [0, 1]) { res[kind + on] = await run(kind, on); await shot(`gs-${kind}-${on ? 'on' : 'off'}`, { wait: 300 }); }
  log('görüntüler alındı', 1, JSON.stringify(res));
  for (const k of ['ja1', 'slam1']) log(`${k}: bıçak ucu önde (vuruş öne iner)`, res[k].fw > .3, `${res[k].fw} m`);
  await G(() => { __G.BIMP.on = 1; __G.__lockCam = 0; });
};
