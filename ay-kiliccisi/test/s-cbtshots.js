// look-dev shots of the combat-ready stance: relaxed idle vs guard (side + front), CBT.on toggled
module.exports = async ({ G, shot }) => {
  const pose = (on, yawOff, name) => G(([on, yawOff]) => { const g = __G, P = g.P, GT = g.GT; GT.paused = true; g.CBT.on = on;
    g.tp(30, 420); P.yaw = 0; P.st = 'move'; g.IN.mx = 0; g.IN.mz = 0; P.crouch = false; P.lock = null; P.cbtAt = on ? GT.clock + 1e3 : undefined;
    for (let i = 0; i < 150; i++) { GT.time += 1 / 60; g.step(1 / 60); }
    g.__lockCam = 1; g.CAM.yaw = P.yaw + Math.PI - yawOff; g.CAM.dist = 3.4; g.CAM.pitch = .08; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + 1.0; return P.cbt; }, [on, yawOff]);
  for (const [on, y, n] of [[0, 1.5, 'cbt-relaxed-side'], [1, 1.5, 'cbt-guard-side'], [1, 0, 'cbt-guard-front'], [1, .9, 'cbt-guard-34']]) { console.log(n, await pose(on, y)); await shot(n, { wait: 400 }); }
};
