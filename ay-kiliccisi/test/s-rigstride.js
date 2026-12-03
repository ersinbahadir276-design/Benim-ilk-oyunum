// node test/harness.js test/s-rigstride.js  -> humanoid rigs (villager, guard, goblin, skeleton, big goblin) don't skate:
// stride-matched leg gait (legGait) + stance foot locking in rigFootIK. Measures metres of planted-ankle slide per metre.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; for (let r = 5; r < 600; r += 5) for (let a = 0; a < 6.28; a += .3) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = 4; if (Math.abs(g.hAt(x + e, z) - g.hAt(x - e, z)) + Math.abs(g.hAt(x, z + e) - g.hAt(x, z - e)) < .004 && g.depthAt(x, z) <= 0) return { x, z }; } return null; });
  log('düz zemin bulundu', !!flat);
  if (!flat) return;
  // o: {who, v, turn, run, frames, on}. Draws only that agent each frame and reads its ankles from the FK.
  const run = (o) => G(([fx, fz, o]) => {
    const g = __G, dt = 1 / 60; g.RGAIT.on = o.on; g.RFIK.lock = o.on; g.GT.dt = dt;
    const isNpc = o.who === 'villager' || o.who === 'guard', list = isNpc ? g.NPCS : g.GOBS;
    const a = isNpc ? g.NPCS.find((n) => n.kind === o.who) : o.who === 'skel' ? g.GOBS.find((q) => q.skel && !q.archer) : o.who === 'big' ? g.GOBS.find((q) => q.big) : g.GOBS.find((q) => !q.big && !q.skel && !q.archer);
    const save = list.slice(); list.length = 0; list.push(a);
    const st0 = { x: a.x, z: a.z, st: a.st, yaw: a.yaw, spd: a.spd, ph: a.ph };
    Object.assign(a, { x: fx, z: fz, y: g.hAt(fx, fz), yaw: .4, spd: 0, ph: 0, fl: undefined, grate: 0, hyaw: 0 });
    if (!isNpc) Object.assign(a, { st: 'wander', t: 0, dead: 0 }); else Object.assign(a, { st: 'walk', t: 0 });
    const P = g.P, px = P.x, pz = P.z; P.x = fx + 30; P.z = fz + 30;
    const draw = (t) => (isNpc ? g.drawNpcs(t) : g.drawGobs(t));
    const ank = () => [11, 14].map((f) => a.R.def.WP[f].slice());
    draw(0); const rest = ank().map((p) => p[1] - g.hAt(p[0], p[2]));
    const old = isNpc ? 4.4 : a.big ? 2.2 : 4.2, prev = [null, null]; let slide = 0, dist = 0, peak = 0, nan = false, grounded = 0, samples = 0, minUp = 9, maxReach = 0;
    const th = Math.hypot(...a.R.def[10].o), sh = Math.hypot(...a.R.def[11].o);
    for (let f = 0; f < o.frames; f++) {
      const v = o.v * Math.min(1, f / 20); a.yaw += (o.turn || 0) * dt;
      a.x += Math.sin(a.yaw) * v * dt; a.z += Math.cos(a.yaw) * v * dt; a.y = g.hAt(a.x, a.z); a.spd = v; a.ph += v * dt * (o.on ? a.grate || old : old); if (f > 60) dist += v * dt;
      draw(f * dt); const W = a.R.def.WP, A = ank();
      [9, 12].forEach((h, i) => { maxReach = Math.max(maxReach, Math.hypot(A[i][0] - W[h][0], A[i][1] - W[h][1], A[i][2] - W[h][2]) / ((th + sh) * a.sc)); });
      A.forEach((p, i) => { if (p.some((q) => !isFinite(q))) nan = true; const up = p[1] - g.hAt(p[0], p[2]) - rest[i]; if (f > 60) { samples++; minUp = Math.min(minUp, up); }
        if (up < .015) { if (f > 60) grounded++; if (prev[i] && f > 60) { const d = Math.hypot(p[0] - prev[i][0], p[2] - prev[i][2]); slide += d; peak = Math.max(peak, d / dt); } prev[i] = p; } else prev[i] = null; });
    }
    list.length = 0; save.forEach((q) => list.push(q)); Object.assign(a, st0, { y: g.hAt(st0.x, st0.z), fl: undefined }); P.x = px; P.z = pz; g.RGAIT.on = 1; g.RFIK.lock = 1;
    return { slide: +(slide / 2 / dist).toFixed(3), peak: +peak.toFixed(2), duty: +(grounded / samples).toFixed(2), minUp: +minUp.toFixed(3), reach: +maxReach.toFixed(3), nan, rate: +(a.grate || old).toFixed(2) };
  }, [flat.x, flat.z, o]);
  const cases = [
    ['köylü yürüyüş 1.25 m/s', { who: 'villager', v: 1.25, frames: 360 }, .1],
    ['muhafız yürüyüş 1.6 m/s', { who: 'guard', v: 1.6, frames: 360 }, .1],
    ['köylü dönerek yürüyüş', { who: 'villager', v: 1.25, turn: 1, frames: 360 }, .12],
    ['goblin gezinme 1.3 m/s', { who: 'gob', v: 1.3, frames: 360 }, .1],
    ['goblin koşu 5.4 m/s', { who: 'gob', v: 5.4, frames: 360 }, .12],
    ['iskelet yürüyüş 1.6 m/s', { who: 'skel', v: 1.6, frames: 360 }, .1],
    ['büyük goblin 2.4 m/s', { who: 'big', v: 2.4, frames: 360 }, .1],
  ];
  for (const [name, o, lim] of cases) {
    const a = await run({ ...o, on: 0 }), b = await run({ ...o, on: 1 });
    log(`${name}: ayak kayması azaldı (< ${lim} m/m)`, b.slide < lim && b.slide < a.slide * .5 && !b.nan, `kapalı ${a.slide} (tepe ${a.peak} m/s) → açık ${b.slide} (tepe ${b.peak} m/s), yerde ${a.duty}→${b.duty}, hız ${b.rate} rad/m`);
    log(`${name}: ayak zemine gömülmüyor, bacak aşılmıyor`, b.minUp > -.03 && b.reach <= 1.0, `en alçak ${b.minUp}, uzanım ${b.reach}`);
  }
  // a goblin that stops and switches to an attack pose drops the lock (no foot left pinned behind)
  const stop = await G(([fx, fz]) => { const g = __G, a = g.GOBS.find((q) => !q.big && !q.skel && !q.archer), save = g.GOBS.slice(); g.GOBS.length = 0; g.GOBS.push(a); g.GT.dt = 1 / 60;
    const st0 = { x: a.x, z: a.z, st: a.st, yaw: a.yaw }, px = g.P.x, pz = g.P.z; g.P.x = fx + 20; g.P.z = fz + 20; Object.assign(a, { x: fx, z: fz, y: g.hAt(fx, fz), yaw: 0, st: 'wander', spd: 1.3, ph: 0, fl: undefined, dead: 0 });
    for (let f = 0; f < 50; f++) { a.z += 1.3 / 60; a.y = g.hAt(a.x, a.z); a.ph += 1.3 / 60 * a.grate; g.drawGobs(f / 60); }
    a.st = 'stagger'; a.t = 0; a.spd = 0; for (let f = 0; f < 30; f++) g.drawGobs(1 + f / 60);
    const res = { held: a.fl.held.slice(), w: a.fl.w.map((v) => +v.toFixed(3)) }; g.GOBS.length = 0; save.forEach((q) => g.GOBS.push(q)); Object.assign(a, st0, { y: g.hAt(st0.x, st0.z), fl: undefined }); g.P.x = px; g.P.z = pz; return res; }, [flat.x, flat.z]);
  log('saldırı/sendeleme pozunda kilit bırakılıyor', stop.w.every((v) => v < .02), JSON.stringify(stop));
  // in-game screenshot: a walking villager mid-stride
  await G((sp) => { const g = __G, n = g.NPCS[0]; Object.assign(n, { x: sp.x, z: sp.z, y: g.hAt(sp.x, sp.z), yaw: 0, st: 'walk', spd: 1.25, ph: 2.2, tx: sp.x, tz: sp.z + 40, t: 0 }); g.tp(sp.x + 3, sp.z + 1);
    g.__lockCam = 1; g.CAM.yaw = Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .9; }, flat);
  await shot('rigstride-villager', { wait: 400 });
};
module.exports.pauseAtStart = true;
