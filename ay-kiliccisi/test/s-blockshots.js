// look-dev shots of the block pose (hold L1) with the ground snap on and off (GSNAP, run 26), side + 3/4 view
module.exports = async ({ G, shot }) => {
  const pose = (on, yawOff) => G(([on, yawOff]) => { const g = __G, P = g.P, GT = g.GT; GT.paused = true; g.GSNAP.on = on;
    g.tp(30, 420); P.yaw = 0; P.st = 'move'; g.IN.mx = 0; g.IN.mz = 0; P.crouch = false; P.lock = null; P.guard = 100; P.cbtAt = GT.clock + 1e3;
    for (let i = 0; i < 150; i++) { GT.time += 1 / 60; g.IN.blockHeld = true; P.guard = 100; P.cbtAt = GT.clock + 1e3; g.step(1 / 60); }
    g.__lockCam = 1; g.CAM.yaw = P.yaw + Math.PI - yawOff; g.CAM.dist = 3.4; g.CAM.pitch = .08; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + 1.0;
    const W = (b) => g.mpt(g.PM, g.SK.GP[g.HB[b]]); return { st: P.st, hip: +(W('hips')[1] - P.y).toFixed(3), kneeL: W('leftLowerLeg').map((v) => +v.toFixed(2)), kneeR: W('rightLowerLeg').map((v) => +v.toFixed(2)) }; }, [on, yawOff]);
  for (const [on, y, n] of [[1, 1.5, 'block-snap-side'], [0, 1.5, 'block-old-side'], [1, .9, 'block-snap-34'], [0, .9, 'block-old-34']]) { console.log(n, JSON.stringify(await pose(on, y))); await shot(n, { wait: 400 }); }
  await G(() => { __G.IN.blockHeld = false; __G.GSNAP.on = 1; });
};
