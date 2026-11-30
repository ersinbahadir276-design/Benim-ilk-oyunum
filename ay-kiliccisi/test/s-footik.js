// Foot planting on slopes: both ankles keep their flat-ground height above the terrain under them; flat ground is unchanged.
module.exports = async ({ G, log, shot }) => {
  const r = await G(() => { const g = __G, P = g.P, DT = 1 / 60; g.GT.paused = true; window.__noAutoQ = 1;
    const sim = (n) => { for (let i = 0; i < n; i++) { g.GT.time += DT; g.step(DT); } };
    for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss) { a.x += 3000; a.hx = a.x; }
    const slope = (x, z) => Math.hypot(g.hAt(x + .5, z) - g.hAt(x - .5, z), g.hAt(x, z + .5) - g.hAt(x, z - .5));
    // a dry, open spot with a steady 18–35° slope
    let best = null; for (let i = 0; i < 6000 && !best; i++) { const x = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 2400, z = (Math.sin(i * 78.233) * 12543.123 % 1) * 2400;
      const s = slope(x, z); if (s > .32 && s < .7 && g.depthAt(x, z) === 0 && g.zoneAt(x, z) !== 'kingdom' && Math.abs(slope(x + .6, z + .6) - s) < .1) best = [x, z, s]; }
    const [x, z] = best, dx = g.hAt(x + .5, z) - g.hAt(x - .5, z), dz = g.hAt(x, z + .5) - g.hAt(x, z - .5);
    const err = () => { const H = g.HB, M = g.PM; return ['leftFoot', 'rightFoot'].map((b) => { const w = g.mpt(M, g.SK.GP[H[b]]); return w[1] - g.hAt(w[0], w[2]); }); };
    const stand = (yaw, off) => { g.tp(x, z); Object.assign(P, { st: 'move', t: 0, yaw, spd: 0, vx: 0, vz: 0, noFootIK: off, air: false }); P.rag.ang = 0; P.fp = null; sim(40); return err(); };
    const o = { slope: +best[2].toFixed(2) };
    // flat reference: ankle height above ground on level terrain
    const yawAcross = Math.atan2(dz, -dx) ; // facing along the contour: one foot uphill, one downhill
    o.off = stand(yawAcross, true).map((v) => +v.toFixed(3)); o.on = stand(yawAcross, false).map((v) => +v.toFixed(3)); o.drop = +P.fp.drop.toFixed(3);
    o.upOff = stand(Math.atan2(dx, dz), true).map((v) => +v.toFixed(3)); o.upOn = stand(Math.atan2(dx, dz), false).map((v) => +v.toFixed(3));
    // flat ground: no change
    let fx = 30, fz = 420; for (let i = 0; i < 400 && slope(fx, fz) > .01; i++) { fx += 3; } g.tp(fx, fz); Object.assign(P, { st: 'move', yaw: 0, noFootIK: true }); P.fp = null; sim(30); const a = err();
    P.noFootIK = false; sim(30); const b = err(); o.flat = +Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])).toFixed(4); o.ref = +a[0].toFixed(3);
    // walking up the slope keeps working (no NaN, feet stay close to the ground)
    g.tp(x, z); Object.assign(P, { noFootIK: false, yaw: Math.atan2(dx, dz) }); P.fp = null; g.IN.mz = 1; let worst = 0, nan = 0;
    for (let i = 0; i < 90; i++) { sim(1); const e = err(); if (!isFinite(e[0] + e[1])) nan++; worst = Math.max(worst, -Math.min(...e)); } g.IN.mz = 0; o.walkSink = +worst.toFixed(3); o.nan = nan;
    window.__fik = [x, z, yawAcross]; return o; });
  const ref = r.ref, dev = (a) => Math.max(...a.map((v) => Math.abs(v - ref)));
  log('ayak IK: eğimde yan durunca iki ayak bileği zemine aynı yükseklikte (kapalıyken sapma büyük)', dev(r.on) < .035 && dev(r.off) > .06 && r.drop < 0, JSON.stringify(r));
  log('ayak IK: yokuşa bakınca da ayaklar zemine oturuyor', dev(r.upOn) < .045, JSON.stringify({ off: r.upOff, on: r.upOn, ref }));
  log('ayak IK: düz zeminde poz değişmiyor', r.flat < .004, r.flat);
  log('ayak IK: yokuş yukarı yürürken ayak gömülmüyor, NaN yok', r.walkSink < .06 && r.nan === 0, JSON.stringify({ walkSink: r.walkSink, nan: r.nan }));
  await G(() => { const g = __G, P = g.P, [x, z, yaw] = window.__fik; g.tp(x, z); Object.assign(P, { st: 'move', yaw, noFootIK: false }); P.fp = null; g.sim(1 / 60, 40);
    g.__lockCam = 1; Object.assign(g.CAM, { yaw: yaw + Math.PI + 1.25, dist: 3.2, pitch: .08, tx: P.x, tz: P.z, ty: P.y + .7 }); });
  if (shot) { await shot('fik-on', { wait: 500 }); await G(() => { const g = __G; g.P.noFootIK = true; g.P.fp = null; g.sim(1 / 60, 40); }); await shot('fik-off', { wait: 400 }); }
};
