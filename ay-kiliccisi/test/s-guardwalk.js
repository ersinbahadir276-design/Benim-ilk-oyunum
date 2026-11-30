// node test/harness.js test/s-guardwalk.js -> side-on frames of a patrolling guard (stride lock on, then off)
module.exports = async ({ page, shot, G, log, out }) => {
  await page.waitForTimeout(800);
  for (const lock of [1, 0]) {
    await G((lock) => { const g = __G; g.RFIK.lock = lock; const n = g.NPCS.find((x) => x.patrol); g.tp(n.x + 4, n.z + 4); n.st = 'walk'; n.t = 0; n.tx = n.x + Math.sin(n.yaw) * 60; n.tz = n.z + Math.cos(n.yaw) * 60; g.GT.paused = false; g.__lockCam = 1; }, lock);
    for (let i = 0; i < 4; i++) {
      await page.waitForTimeout(170);
      await G(() => { const g = __G, n = g.NPCS.find((x) => x.patrol); g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .02; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .7; g.GT.paused = true; });
      await page.waitForTimeout(300); await page.screenshot({ path: `${out}/guardwalk-${lock ? 'on' : 'off'}-${i}.jpg`, clip: { x: 300, y: 90, width: 260, height: 260 }, type: 'jpeg', quality: 80 });
      await G(() => { __G.GT.paused = false; });
    }
  }
  const st = await G(() => { const n = __G.NPCS.find((x) => x.patrol); return { st: n.st, spd: +n.spd.toFixed(2) }; });
  log('muhafız devriyede', st.spd > .5, JSON.stringify(st));
};
module.exports.pauseAtStart = true;
