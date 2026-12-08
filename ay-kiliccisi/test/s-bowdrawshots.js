// look-dev: the bow draw cycle (src/49m-bowdraw.js) frozen at each phase, from the side and a front three-quarter view.
// node test/harness.js test/s-bowdrawshots.js  -> test/out/bowdraw-*.jpg   (NOQ=1: without the crafted quiver)
module.exports = async ({ G, shot }) => {
  await G(() => { const g = __G; g.GT.paused = true; window.__noAutoQ = 1; });
  const cam = (yawOff, dist, ty) => G(([yawOff, dist, ty]) => { const g = __G, P = g.P; g.__lockCam = 1; g.CAM.yaw = P.yaw + yawOff; g.CAM.dist = dist; g.CAM.pitch = .12; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + ty; }, [yawOff, dist, ty]);
  const noq = !!process.env.NOQ;
  for (const tt of [.12, .18, .25, .38, .46]) {
    await G(([tt, noq]) => { const g = __G, P = g.P, DT = 1 / 60; const sim = (s) => { for (let i = 0; i < Math.round(s / DT); i++) { g.GT.time += DT; g.step(DT); } };
      g.SYS.craft = noq ? {} : { quiver: 1, bag: 1 }; g.tp(30, 420); Object.assign(P, { st: 'move', yaw: 0, alive: true, sta: 100, vx: 0, vz: 0 }); g.CAM.yaw = 0; g.IN.mx = 0; g.IN.mz = 0;
      for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - P.x, a.z - P.z) < 60) { a.x += 400; a.hx = a.x; }
      sim(1); P.bowCd = 0; g.useBow(); while (P.st === 'shoot' && P.t < tt) { g.GT.time += DT; g.step(DT); } }, [tt, noq]);
    const n = 'bowdraw' + (noq ? '-noq' : '') + '-' + String(tt).replace('.', '');
    await cam(-Math.PI / 2, 2.6, 1.2); await shot(n + '-side', { wait: 300 });
    await cam(Math.PI * .8, 2.6, 1.2); await shot(n + '-front', { wait: 300 });
  }
};
module.exports.pauseAtStart = true;
