// Hero leg IK: on slopes both feet must rest on the terrain (not float or sink), the IK must switch off in the air,
// and on flat ground it must leave the pose untouched.
module.exports = async ({ G, log, shot }) => {
  const r = await G(() => {
    const g = __G, P = g.P, DT = 1 / 60; g.GT.paused = true;
    const sim = (s) => { for (let i = 0; i < Math.round(s / DT); i++) { g.GT.time += DT; g.step(DT); } };
    const far = (x, z) => { for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - x, a.z - z) < 60) { a.x += 400; a.hx = a.x; } };
    const stand = (x, z, yaw) => { g.tp(x, z); Object.assign(P, { st: 'move', t: 0, air: false, vx: 0, vz: 0, vy: 0, yaw, pinBy: null, alive: true, hp: 999 }); P.rag.ang = 0; far(x, z); };
    // ankle height above the ground (ankle bone sits ~this high on flat ground)
    const gap = () => ['left', 'right'].map((s) => { const a = g.mpt(g.PM, g.SK.GP[g.HB[s + 'Foot']]); return a[1] - g.hAt(a[0], a[2]); });
    // find the steepest walkable spot on the map, facing across the slope so one foot is uphill
    let best = null;
    for (let x = -1300; x <= 1300; x += 10) for (let z = -1300; z <= 1300; z += 10) {
      if (g.depthAt && g.depthAt(x, z) > 0) continue;
      const dx = g.hAt(x + .5, z) - g.hAt(x - .5, z), dz = g.hAt(x, z + .5) - g.hAt(x, z - .5), s = Math.hypot(dx, dz);
      if (s < .6 && (!best || s > best.s)) best = { x, z, s, yaw: Math.atan2(dz, -dx) };
    }
    const o = { slope: best && +best.s.toFixed(3) };
    stand(0, 60, 0); sim(1); g.LEGIK.on = true; sim(.6); const flat0 = gap();
    stand(best.x, best.z, best.yaw); g.LEGIK.on = false; sim(1.2); o.off = gap();
    g.LEGIK.on = true; sim(1.2); o.on = gap(); o.drop = g.LEGIK.drop;
    // flat reference
    o.flat = flat0;
    // airborne: IK weight goes to zero
    P.air = true; P.vy = 3; sim(.25); o.airW = g.LEGIK.w;
    return o;
  });
  const ref = Math.min(...r.flat);
  const errOff = Math.max(...r.off.map((v) => Math.abs(v - ref))), errOn = Math.max(...r.on.map((v) => Math.abs(v - ref)));
  log('eğim bulundu', r.slope > .15, 'eğim ' + r.slope);
  log('IK kapalıyken eğimde ayak boşta/gömülü', errOff > .05, errOff.toFixed(3));
  log('IK açıkken iki ayak da yere basıyor (±4 cm)', errOn < .04, r.on.map((v) => v.toFixed(3)).join(' / ') + ' ref ' + ref.toFixed(3));
  log('kalça aşağı iniyor', r.drop < -.01, r.drop.toFixed(3));
  log('düz zeminde iki ayak aynı yükseklikte', Math.abs(r.flat[0] - r.flat[1]) < .02, r.flat.map((v) => v.toFixed(3)).join(' / '));
  log('havada IK sönüyor', r.airW < .2, r.airW.toFixed(2));
  if (shot) await shot('legik');
};
