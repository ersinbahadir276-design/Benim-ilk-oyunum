// node test/harness.js test/s-npclock.js  -> world-space foot lock for humanoid rigs (RLOCK, 45-rig.js):
// planted feet stay put while the body turns on the spot, walks a curve, strafes sideways or gets shoved;
// big drifts turn into quick re-steps (one foot at a time); straight walking is unchanged. RLOCK.on=0 = no lock.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  // sim(kind, mode, on): drive one rig through a motion with the real stride gait + foot IK + lock; measure the
  // horizontal slide of planted feet (excluding deliberate re-steps), re-step count, leg reach, NaNs
  const sim = (kind, mode, on) => G(([kind, mode, on]) => {
    const g = __G, src = kind === 'veyra' ? g.VEYRA : kind === 'gob' ? g.GOBS.find((o) => !o.big && !o.skel) : kind === 'skel' ? g.GOBS.find((o) => o.skel) : kind === 'big' ? g.GOBS.find((o) => o.big) : g.NPCS.find((n) => n.kind === kind);
    if (!src || !src.R) return null;
    const def = src.R.def, sc = src.sc || 1, a = Math.hypot(...def[10].o), b = Math.hypot(...def[11].o), hipH = (a + b + .06) * sc, tmp = new Float32Array(22 * 12);
    // flattest spot near the rig's home (lock is about xz slide; the terrain IK still runs)
    let best = null; for (let i = 0; i < 400; i++) { const x = src.x + (Math.random() - .5) * 60, z = src.z + (Math.random() - .5) * 60, s = Math.abs(g.hAt(x + 1, z) - g.hAt(x - 1, z)) + Math.abs(g.hAt(x, z + 1) - g.hAt(x, z - 1)); if (!best || s < best.s) best = { x, z, s }; }
    const e = { x: best.x, z: best.z, ph: 0, yaw: 0 }, dt = 1 / 60, t0 = g.GT.time; g.RLOCK.on = on;
    const v = mode === 'turn' || mode === 'shove' ? 0 : kind === 'gob' ? 1.5 : 1.25, run = 0, A = Math.min(1, v / (kind === 'gob' ? 5 : 1.4));
    let prev = null, slide = 0, ang = 0, dist = 0, steps = 0, reach = 0, nan = false, worst = 0, maxLift = 0;
    for (let i = 0; i < 300; i++) {
      g.GT.time += dt;
      if (mode === 'turn') { const w = 1.6 * dt; e.yaw += w; ang += w; }
      else if (mode === 'curve') { e.yaw += .9 * dt; e.x += Math.sin(e.yaw) * v * dt; e.z += Math.cos(e.yaw) * v * dt; dist += v * dt; }
      else if (mode === 'strafe') { e.x += Math.cos(e.yaw) * v * dt; e.z -= Math.sin(e.yaw) * v * dt; dist += v * dt; }
      else if (mode === 'straight') { e.z += v * dt; dist += v * dt; }
      else if (mode === 'shove' && i === 120) { e.x += .12 * sc; e.z += .05 * sc; }
      g.rigStep(e, def, run, sc);
      const q = {}; g.strideGait(q, e.ph, A, run, def, sc); const rot = g.humanPose(q), gy = g.hAt(e.x, e.z);
      let y = gy + hipH + (q.bob || 0); y += g.rigFootIK(def, rot, e.x, y, e.z, e.yaw, sc, gy, null, e);
      g.rigFK(def, rot, [e.x, y, e.z], e.yaw, sc, tmp, null);
      const F = [def.WP[11].slice(), def.WP[14].slice()], st = rot.st || [0, 0], L = g.RLOCK.last;
      for (const [t, an] of [[9, 11], [12, 14]]) reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((j) => def.WP[an][j] - def.WP[t][j])) / ((a + b) * sc));
      nan = nan || def.WP.some((p) => p.some((x) => !isFinite(x)));
      const re = on && L ? L.r : [0, 0];
      if (prev && i > 30) for (let k = 0; k < 2; k++) {
        if (on && re[k] > 0) { maxLift = Math.max(maxLift, F[k][1] - g.hAt(F[k][0], F[k][2])); continue; }
        if (st[k] && prev.st[k] && !(prev.re[k] > 0)) { const s = Math.hypot(F[k][0] - prev.F[k][0], F[k][2] - prev.F[k][2]); slide += s; worst = Math.max(worst, s); }
      }
      if (on && L && prev) for (let k = 0; k < 2; k++) if (re[k] > 0 && !(prev.re[k] > 0)) steps++;
      prev = { F, st: st.slice(), re: re.slice() };
    }
    g.GT.time = t0; g.RLOCK.on = 1;
    const per = mode === 'turn' ? ang : mode === 'shove' ? 1 : dist;
    return { slide: +(slide / per).toFixed(3), worst: +worst.toFixed(3), steps, reach: +reach.toFixed(3), nan, lift: +maxLift.toFixed(3) };
  }, [kind, mode, on]);

  const cases = [
    ['villager', 'turn', 'köylü yerinde dönüş', 'm/rad'], ['guard', 'turn', 'muhafız yerinde dönüş', 'm/rad'], ['gob', 'turn', 'goblin yerinde dönüş', 'm/rad'], ['veyra', 'turn', 'Veyra yerinde dönüş', 'm/rad'],
    ['villager', 'curve', 'köylü kavisli yürüyüş', 'm/m'], ['skel', 'curve', 'iskelet kavisli yürüyüş', 'm/m'],
    ['gob', 'strafe', 'goblin yan yan dolanma', 'm/m'], ['big', 'strafe', 'büyük goblin yan adım', 'm/m'],
  ];
  for (const [kind, mode, name, unit] of cases) {
    const off = await sim(kind, mode, 0), on = await sim(kind, mode, 1);
    if (!off || !on) { log(name + ': model bulundu', false); continue; }
    log(name + ': basan ayak kaymıyor', on.slide <= .03 && on.slide < off.slide * .35 && !on.nan, `eski ${off.slide} → yeni ${on.slide} ${unit}, en kötü kare ${off.worst} → ${on.worst} m`);
    if (mode === 'curve') log(name + ': adımlar doğal, bacak gerilmiyor', on.reach <= 1.0, `${on.steps} ek adım, erişim ${on.reach}`);
    else log(name + ': ayak yeniden adım atıyor, bacak gerilmiyor', on.steps >= 1 && on.reach <= 1.0 && on.lift > .01, `${on.steps} adım, adım yüksekliği ${on.lift} m, erişim ${on.reach}`);
  }
  // shove: a small push keeps both feet pinned (no slide), the legs absorb it
  const sOff = await sim('villager', 'shove', 0), sOn = await sim('villager', 'shove', 1);
  log('köylü itilince ayaklar yerinde kalıyor', sOn && sOn.slide <= .02 && sOff.slide > .1 && !sOn.nan && sOn.reach <= 1, `kayma ${sOff && sOff.slide} → ${sOn && sOn.slide} m, erişim ${sOn && sOn.reach}`);
  // straight walking: lock must not add slide (stride gait already slide-free) and must not trigger re-steps
  for (const kind of ['villager', 'gob', 'veyra']) {
    const on = await sim(kind, 'straight', 1);
    log(kind + ' düz yürüyüş: kilit bozmuyor', on && on.slide <= .03 && on.steps === 0 && on.reach <= 1, JSON.stringify(on));
  }
  // in-game: villagers and goblins draw with the lock for a few seconds, no errors, locks exist
  const live = await G(async () => {
    const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); g.GT.paused = false; g.tp(n.x + 3, n.z + 3);
    n.st = 'walk'; n.t = 0; n.tx = n.x - 6; n.tz = n.z + 10;
    await new Promise((r) => setTimeout(r, 2500));
    return { lock: !!n._fl, on: n._fl ? n._fl.map((l) => l.on) : null };
  });
  log('oyunda köylü kilitle çiziliyor', live.lock, JSON.stringify(live));
  await G(() => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; });
  await shot('npclock-villager', { wait: 300 });
};
module.exports.pauseAtStart = true;
