// node test/harness.js test/s-rigstride.js  -> stride gait for humanoid rigs: planted feet do not skate
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 900 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -14; d <= 14 && ok; d += 2) for (let e = -14; e <= 14 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .2 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz alan bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // drive one rig along a path for 3 s and measure how far each ankle slides while it is on the ground
  const run = (kind, v, on, turn) => G(([p, kind, v, on, turn]) => {
    const g = __G; g.GT.paused = true; g.RGAIT.on = on; g.tp(p[0] - 6, p[1] - 6);
    const isN = kind === 'villager' || kind === 'guard', E = isN ? g.NPCS.find((n) => n.kind === kind) : g.GOBS.find((o) => !o.dead && (kind === 'big' ? o.big : kind === 'skel' ? o.skel : !o.big && !o.skel));
    if (!E) return null;
    const def = E.R.def, sc = E.sc, f = isN ? [1.4, 0] : kind === 'big' ? [2.4, 0] : [5, 1], oldR = isN ? 4.4 : kind === 'big' ? 2.2 : 4.2;
    const amp = cl => Math.min(1, Math.max(0, cl)), A = amp(v / f[0]), RUN = f[1] ? amp((v - 2) / 3) : 0;
    const draw = () => { if (isN) g.drawNpcs(g.GT.time); else g.drawGobs(g.GT.time); return [11, 14].map((k) => def.WP[k].slice()); };
    const save = { x: E.x, z: E.z, yaw: E.yaw, st: E.st, spd: E.spd, ph: E.ph, hy: E.hyaw };
    E.x = p[0]; E.z = p[1]; E.y = g.hAt(E.x, E.z); E.yaw = 0; E.spd = 0; E.st = isN ? 'walk' : 'patrol'; E.hyaw = 0; E._sx = undefined;
    const rest = draw().map((w) => w[1] - g.hAt(w[0], w[2]));
    const prev = [null, null]; let slide = 0, dist = 0, sink = 0, maxV = 0, nan = false, reach = 0, contact = 0; const L = g.rigLeg(def).L * sc;
    for (let i = 0; i < 180; i++) { const dt = 1 / 60; g.GT.time += dt;
      if (turn) E.yaw += v / turn * dt;
      const ox = E.x, oz = E.z; E.x += Math.sin(E.yaw) * v * dt; E.z += Math.cos(E.yaw) * v * dt; E.y = g.hAt(E.x, E.z); E.spd = v; g.rigStride(E, A, RUN, dt, oldR);
      const W = draw(); if (i < 40) { prev[0] = prev[1] = null; continue; } dist += Math.hypot(E.x - ox, E.z - oz);
      W.forEach((w, k) => { if (!w.every(isFinite)) nan = true; const gap = w[1] - g.hAt(w[0], w[2]) - rest[k]; sink = Math.min(sink, gap); const c = gap < .012;
        if (c && prev[k]) { const d = Math.hypot(w[0] - prev[k][0], w[2] - prev[k][2]); slide += d; contact += dt; maxV = Math.max(maxV, d / dt); }
        prev[k] = c ? w : null; });
      for (const [t, a] of [[9, 11], [12, 14]]) reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((q) => def.WP[a][q] - def.WP[t][q])) / L);
    }
    Object.assign(E, { x: save.x, z: save.z, yaw: save.yaw, st: save.st, spd: save.spd, ph: save.ph, hyaw: save.hy, y: g.hAt(save.x, save.z) }); E._sx = undefined; g.RGAIT.on = 1;
    return { slidePerM: +(slide / Math.max(dist, .01)).toFixed(3), maxV: +maxV.toFixed(2), contact: +(contact / 2.33).toFixed(2), sink: +sink.toFixed(3), reach: +reach.toFixed(3), nan };
  }, [flat, kind, v, on, turn || 0]);
  const cases = [['villager', 1.25], ['guard', 1.6], ['gob', 2], ['gob', 5], ['big', 2.4]];
  for (const [k, v] of cases) {
    const off = await run(k, v, 0), on = await run(k, v, 1);
    if (!off || !on) { log(k + ' bulundu', false); continue; }
    log(`${k} ${v} m/s: basan ayak kayması < 0,08 m/m (eski ${off.slidePerM}, eski yerde ${off.contact})`, on.slidePerM < .08 && (on.slidePerM < off.slidePerM * .4 || off.contact < .1) && !on.nan, JSON.stringify(on));
    log(`${k} ${v} m/s: ayak gömülmüyor, bacak gerilmiyor, yere basıyor`, on.sink > -.025 && on.reach <= 1.0 && on.contact > .2, `sink ${on.sink} reach ${on.reach} yerde ${on.contact}`);
  }
  const t0 = await run('villager', 1.25, 0, 4), t1 = await run('villager', 1.25, 1, 4);
  log('köylü 4 m yarıçaplı dönüşte kayma azalıyor', t1.slidePerM < t0.slidePerM * .6, t0.slidePerM + ' → ' + t1.slidePerM);
  // standing still: the stride code leaves the idle pose alone (no crouch)
  const idle = await G(() => { const g = __G, q = {}, n = g.NPCS[0]; g.gaitPose(q, 1.3, 0, 0, n.R.def, n.sc); return { bob: q.bob, hx: q.LhX, kx: q.LkX }; });
  log('dururken çömelme yok', Math.abs(idle.bob) < .002 && Math.abs(idle.kx) < .2, JSON.stringify(idle));
  // live game: a few seconds of village life with no errors
  await G((p) => { const g = __G; g.tp(0, 30); g.GT.paused = false; }, flat);
  await page.waitForTimeout(2500);
  const live = await G(() => __G.NPCS.filter((n) => n.R.ob.vis).every((n) => isFinite(n.ph) && n.R.def.WP[11].every(isFinite)));
  log('oyunda köylüler NaN olmadan yürüyor', live);
  // side view of a villager walking (game running; camera follows it)
  await G((p) => { const g = __G; const n = g.NPCS.find((o) => o.kind === 'villager'); n.x = p[0]; n.z = p[1] - 10; n.yaw = 0; n._sx = undefined; g.tp(p[0] - 25, p[1] - 25); n.st = 'walk'; n.t = 0; n.tx = n.x + Math.sin(n.yaw) * 40; n.tz = n.z + Math.cos(n.yaw) * 40; g.__lockCam = 1; window.__fol = setInterval(() => { g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 4.2; g.CAM.pitch = .12; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .7; }, 16); }, flat);
  await shot('rigstride-villager', { wait: 1200 });
  await shot('rigstride-villager2', { wait: 230 });
  await G(() => clearInterval(window.__fol));
};
module.exports.pauseAtStart = true;
