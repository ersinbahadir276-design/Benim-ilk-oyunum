// node test/harness.js test/s-rigstride.js  -> humanoid rigs (villager, guard, goblin, skeleton, big goblin, Veyra) don't skate:
// a planted ankle stays where it touched down while the body walks/runs at constant speed on flat ground.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; for (let r = 5; r < 600; r += 5) for (let a = 0; a < 6.28; a += .3) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = 3; if (Math.abs(g.hAt(x + e, z) - g.hAt(x - e, z)) + Math.abs(g.hAt(x, z + e) - g.hAt(x, z - e)) < .004 && g.depthAt(x, z) <= 0) return { x, z }; } return null; });
  log('düz zemin bulundu', !!flat);
  if (!flat) return;
  // simulate: body moves v m/s along yaw; phase advances like the game (rigRate, or the old constant); pose -> FK.
  // An ankle counts as planted when it is within 1.5 cm of its lowest height over the run.
  const sim = (o) => G(([fx, fz, o]) => {
    const g = __G; g.RGAIT.on = o.on; const dt = 1 / 60;
    const src = o.kind === 'veyra' ? g.VEYRA : o.kind === 'gob' ? g.GOBS.find((q) => !q.big && !q.skel) : o.kind === 'skel' ? g.GOBS.find((q) => q.skel) : o.kind === 'big' ? g.GOBS.find((q) => q.big) : g.NPCS.find((n) => n.kind === o.kind);
    if (!src || !src.R) { g.RGAIT.on = 1; return null; }
    const def = src.R.def, sc = o.kind === 'veyra' ? 1 : src.sc, th = Math.hypot(...def[10].o), sh = Math.hypot(...def[11].o), hipH = (th + sh + .06) * sc;
    const tmp = new Float32Array(22 * 12), recs = [[], []]; let x = fx, z = fz, ph = 0, yaw = .4, nan = false, reach = 0;
    for (let f = 0; f < o.frames; f++) {
      x += Math.sin(yaw) * o.v * dt; z += Math.cos(yaw) * o.v * dt; ph += o.v * dt * g.rigRate(def, sc, o.a, o.run, o.old);
      const q = {}; g.rigStride(q, ph, o.a, o.run, def, sc); const rot = g.humanPose(q), gy = g.hAt(x, z);
      g.rigFK(def, rot, [x, gy + hipH + (q.bob || 0), z], yaw, sc, tmp, null);
      [11, 14].forEach((k, i) => { const p = def.WP[k]; if (p.some((v) => !isFinite(v))) nan = true; recs[i].push([p[0], p[1] - g.hAt(p[0], p[2]), p[2]]);
        reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((c) => p[c] - def.WP[k - 2][c])) / ((th + sh) * sc)); });
    }
    g.RGAIT.on = 1;
    let slide = 0, peak = 0, n = 0, planted = 0; const skip = 60, dist = o.v * dt * (o.frames - skip);
    for (const r of recs) { const lo = Math.min(...r.slice(skip).map((p) => p[1]));
      for (let f = skip + 1; f < r.length; f++) { if (r[f][1] < lo + .015) { planted++; if (r[f - 1][1] < lo + .015) { const d = Math.hypot(r[f][0] - r[f - 1][0], r[f][2] - r[f - 1][2]); slide += d; peak = Math.max(peak, d / dt); } } n++; } }
    return { slide: +(slide / 2 / dist).toFixed(3), peak: +peak.toFixed(2), duty: +(planted / n).toFixed(2), reach: +reach.toFixed(3), nan };
  }, [flat.x, flat.z, o]);
  const cases = [
    ['köylü yürüyüş 1.25 m/s', { kind: 'villager', v: 1.25, a: 1.25 / 1.4, run: 0, old: 4.4 }, .08],
    ['muhafız yürüyüş 1.6 m/s', { kind: 'guard', v: 1.6, a: 1, run: 0, old: 4.4 }, .08],
    ['goblin yürüyüş 1.6 m/s', { kind: 'gob', v: 1.6, a: 1.6 / 5, run: 0, old: 4.2 }, .08],
    ['goblin koşu 5 m/s', { kind: 'gob', v: 5, a: 1, run: 1, old: 4.2 }, .1],
    ['iskelet yürüyüş 1.8 m/s', { kind: 'skel', v: 1.8, a: 1.8 / 5, run: 0, old: 4.2 }, .08],
    ['büyük goblin yürüyüş 2.2 m/s', { kind: 'big', v: 2.2, a: 2.2 / 2.4, run: 0, old: 2.2 }, .08],
    ['Veyra yürüyüş 2 m/s', { kind: 'veyra', v: 2, a: .5, run: 0, old: 4.6 }, .08],
    ['Veyra koşu 6 m/s', { kind: 'veyra', v: 6, a: 1, run: 1, old: 4.6 }, .1],
  ];
  for (const [name, o, lim] of cases) {
    const a = await sim({ ...o, on: 0, frames: 360 }), b = await sim({ ...o, on: 1, frames: 360 });
    if (!a || !b) { log(name + ': model bulundu', false); continue; }
    log(`${name}: ayak kayması azaldı (< ${lim} m/m)`, b.slide < lim && b.slide < a.slide * .4 && !b.nan, `eski ${a.slide} (tepe ${a.peak} m/s) → yeni ${b.slide} (tepe ${b.peak} m/s), yerde ${b.duty}`);
    log(`${name}: bacak boyu aşılmıyor`, b.reach <= 1.0, `uzanım ${b.reach}`);
  }
  // standing still: the pose is the old standing pose (no stride, no bob)
  const still = await G(() => { const g = __G, d = g.NPCS[0].R.def, q1 = {}, q2 = {}; g.rigStride(q1, 1.3, 0, 0, d, 1.08); g.gaitPose(q2, 1.3, 0, 0); return JSON.stringify(q1) === JSON.stringify(q2); });
  log('dururken poz değişmiyor', still);
  // in game: villagers walk around the village for a few seconds without errors; screenshot a walking villager side-on
  await G((sp) => { const g = __G, n = g.NPCS.find((q) => !q.post && !q.patrol); n.x = sp.x; n.z = sp.z; n.y = g.hAt(sp.x, sp.z); n.st = 'walk'; n.t = 0; n.tx = sp.x; n.tz = sp.z + 40; n.yaw = 0;
    g.tp(sp.x + 4, sp.z + 3); g.GT.paused = false; g.__lockCam = 1; g.CAM.yaw = Math.PI / 2; g.CAM.dist = 3.6; g.CAM.pitch = .05; }, flat);
  for (let i = 0; i < 6; i++) { await G(() => { const g = __G, n = g.NPCS.find((q) => q.st === 'walk' && !q.post && !q.patrol) || g.NPCS[0]; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; }); await page.waitForTimeout(150); }
  const live = await G(() => __G.RGAIT.last && { planted: __G.RGAIT.last.planted, rate: +__G.RGAIT.last.rate.toFixed(2) });
  log('oyunda adım sistemi çalışıyor', !!live, JSON.stringify(live));
  await shot('rigstride-villager', { wait: 200 });
};
module.exports.pauseAtStart = true;
