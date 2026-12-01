// node test/harness.js test/s-rigstride.js  -> stride-locked gait for humanoid rigs: planted feet don't skate
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  // walk a rig in a straight line on flat ground (pure FK, no game loop) and measure how far the planted foot slides
  const walk = (kind, spd, run, on) => G(([kind, spd, run, on]) => {
    const g = __G, src = kind === 'veyra' ? g.VEYRA : kind === 'gob' ? g.GOBS.find((o) => !o.big && !o.skel) : kind === 'skel' ? g.GOBS.find((o) => o.skel) : kind === 'big' ? g.GOBS.find((o) => o.big) : g.NPCS.find((n) => n.kind === kind);
    if (!src || !src.R) return null; const def = src.R.def, sc = kind === 'veyra' ? 1 : src.sc, yaw = .7, fw = [Math.sin(yaw), Math.cos(yaw)];
    const [a, b] = g.rigGait ? [Math.hypot(...def[10].o), Math.hypot(...def[11].o)] : [0, 0], L = a + b, f = g.RGAIT.toe * L;
    const old = { villager: 4.4, guard: 4.4, merchant: 4.4, gob: 4.2, skel: 4.2, big: 2.2, veyra: 4.6 }[kind];
    g.RGAIT.on = on; const rate = on ? g.rigGaitRate(def, sc, run) : old, tmp = new Float32Array(32 * 12), dt = 1 / 60;
    const fr = []; let ph = 0, x = 0, z = 0, slide = 0, dist = 0, prev = null, reach = 0, nan = false, minY = 1e9, maxY = -1e9;
    const piv = (fi) => { const R = def.WR[fi], P = def.WP[fi]; return [P[0] + R[2] * f * sc, P[1] + R[5] * f * sc, P[2] + R[8] * f * sc]; };
    for (let i = 0; i < 360; i++) {
      const q = {}; g.rigGait(q, ph, spd, run, def, sc, Math.min(1, spd / 1.4)); const y = (a + b + .06) * sc + (q.bob || 0), rot = g.humanPose(q);
      g.rigFK(def, rot, [x, y, z], yaw, sc, tmp, null); const pL = piv(11), pR = piv(14);
      for (const [t, k] of [[9, 11], [12, 14]]) reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((j) => def.WP[k][j] - def.WP[t][j])) / (L * sc));
      nan = nan || def.WP.some((p) => p.some((v) => !isFinite(v)));
      const cur = [pL, pR]; if (i > 60) { fr.push(cur); dist += spd * dt; minY = Math.min(minY, y); maxY = Math.max(maxY, y); } ph += spd * dt * rate; x += fw[0] * spd * dt; z += fw[1] * spd * dt;
    }
    g.RGAIT.on = 1;
    // a foot counts as planted while its contact point is within 1.5 cm of the lowest it gets (on flat ground)
    // baseline metric (works for the old gait too, which never lifts both feet): the lower foot of the two
    let low = 0; for (let i = 1; i < fr.length; i++) { const k = fr[i][0][1] < fr[i][1][1] ? 0 : 1; low += Math.hypot(fr[i][k][0] - fr[i - 1][k][0], fr[i][k][2] - fr[i - 1][k][2]); }
    let pn = 0; const gnd = Math.min(...fr.map((c) => Math.min(c[0][1], c[1][1]))) + .015 * sc;
    for (let i = 1; i < fr.length; i++) for (const k of [0, 1]) if (fr[i][k][1] < gnd && fr[i - 1][k][1] < gnd && ++pn) slide += Math.hypot(fr[i][k][0] - fr[i - 1][k][0], fr[i][k][2] - fr[i - 1][k][2]);
    return { slide: +(slide / dist).toFixed(3), low: +(low / dist).toFixed(3), reach: +reach.toFixed(3), nan, bob: +((maxY - minY) / sc / L).toFixed(3), rate: +rate.toFixed(2), pf: +(pn / (2 * fr.length)).toFixed(2) };
  }, [kind, spd, run, on]);
  for (const [kind, spd, run] of [['villager', 1.25, 0], ['guard', 1.6, 0], ['merchant', 1.25, 0], ['gob', 2.2, 0], ['gob', 5, 1], ['skel', 2.2, 0], ['big', 1.8, 0], ['veyra', 2.2, 0], ['veyra', 6, 1]]) {
    const off = await walk(kind, spd, run, 0), on = await walk(kind, spd, run, 1);
    if (!off || !on) { log(kind + ': model bulundu', false); continue; }
    log(`${kind} ${spd} m/s: basan ayak kayması < 0,1 m/m ve 4× azaldı`, on.slide < .1 && on.slide < off.low * .25 && on.pf > (run ? .2 : .4) && !on.nan, `eski ${off.low} (alçak ayak) → yeni ${on.slide} (yerde ${on.pf}, alçak ayak ${on.low}) (faz ${off.rate}→${on.rate} rad/m)`);
    log(`${kind} ${spd} m/s: bacak aşırı gerilmiyor, kalça salınımı makul`, on.reach <= 1.0 && on.bob < (run ? .15 : .09), `uzanım ${on.reach}, salınım ${on.bob}·L`);
  }
  // standing still: the old idle leg pose is untouched
  const idle = await G(() => { const g = __G, n = g.NPCS[0], a = {}, b = {}; g.gaitPose(a, 1.3, 0, 0); g.rigGait(b, 1.3, 0, 0, n.R.def, n.sc, 0); return ['LhX', 'LkX', 'LfX', 'RhX', 'RkX', 'RfX'].every((k) => Math.abs((a[k] || 0) - (b[k] || 0)) < 1e-6) && Math.abs(b.bob || 0) < 1e-6; });
  log('dururken bacak pozu değişmiyor', idle);
  // in-game: a villager walking renders with no errors and the gait active
  await G(() => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); g.tp(n.x + 3, n.z + 2); n.st = 'walk'; n.t = 0; n.tx = n.x + 30; n.tz = n.z; g.GT.paused = false; });
  await page.waitForTimeout(600);
  const s0 = await G(() => { const n = __G.NPCS.find((o) => o.kind === 'villager'); return { x: n.x, z: n.z, ph: n.ph }; });
  await page.waitForTimeout(1200);
  const live = await G((s0) => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); const d = Math.hypot(n.x - s0.x, n.z - s0.z); return { d: +d.toFixed(2), k: +((n.ph - s0.ph) / Math.max(d, 1e-3)).toFixed(2), want: +g.rigGaitRate(n.R.def, n.sc, 0).toFixed(2) }; }, s0);
  log('oyunda yürüyen köylüde faz yeni hızla ilerliyor', live.d > .5 && Math.abs(live.k - live.want) < .25 * live.want, JSON.stringify(live));
  await G(() => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; });
  await shot('rigstride-villager', { wait: 300 });
};
module.exports.pauseAtStart = true;
