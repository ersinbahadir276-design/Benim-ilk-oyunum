// node test/harness.js test/s-rigstride.js  -> stride-matched gait for humanoid rigs: planted feet do not skate
// (villagers, guards, goblins, big goblins, skeletons, Veyra), compared with the old sine gait (RGAIT.on=0)
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 900 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -12; d <= 12 && ok; d += 2) for (let e = -2; e <= 2 && ok; e += 2) if (Math.abs(g.hAt(x + e, z + d) - g.hAt(x, z)) > .08 || g.depthAt(x + e, z + d) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz yürüyüş alanı bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // move one rig straight (or turning) at speed v for 3 s through its real draw function; slide = horizontal ankle
  // travel while the ankle is within 3.5 % of the leg length above its lowest height (3.5 % of the leg length, = in contact), per metre walked
  const run = (kind, v, on, turn = 0) => G(([p, kind, v, on, turn]) => {
    const g = __G; g.RGAIT.on = on; g.tp(p[0] + 6, p[1] + 4); g.GT.paused = true;
    let e, draw, sc, rate, A;
    if (kind === 'veyra') { e = g.VEYRA; e.on = true; e.st = 'follow'; e.act = null; e.down = 0; e.hidden = 0; draw = g.drawVeyra; sc = 1;
      rate = () => on ? g.rigRate(e.R.def, 1, Math.min(1, Math.max(0, (v - 3) / 3))) : 4.6; }
    else if (kind === 'villager' || kind === 'guard') { e = g.NPCS.find((n) => n.kind === kind); e.st = 'walk'; draw = g.drawNpcs; sc = e.sc; rate = () => on ? g.rigRate(e.R.def, e.sc, 0) : 4.4; }
    else { e = kind === 'skel' ? g.GOBS.find((o) => o.skel && !o.archer) : kind === 'big' ? g.GOBS.find((o) => o.big && !o.dead) : g.GOBS.find((o) => !o.big && !o.skel && !o.dead && !o.archer);
      if (e) { e.dead = 0; e.buried = 0; e.deadT = 0; e.st = 'patrol'; e.t = 0; } e.hyaw = 0; draw = g.drawGobs; sc = e.sc; rate = () => on ? g.rigRate(e.R.def, e.sc, g.gobRun(e)) : (e.big ? 2.2 : 4.2); }
    if (!e || !e.R) return null;
    const def = e.R.def; e.x = p[0]; e.z = p[1] - 6; e.yaw = 0; e.ph = 0; e.spd = v; e.hyaw = 0;
    const sim = (cb) => { e.x = p[0]; e.z = p[1] - 6; e.yaw = 0; e.ph = 0; for (let i = 0; i < 180; i++) { const dt = 1 / 60; e.yaw += turn * dt; e.x += Math.sin(e.yaw) * v * dt; e.z += Math.cos(e.yaw) * v * dt;
      e.y = g.hAt(e.x, e.z); e.ph += v * dt * rate(); draw(i * dt); cb(i, dt); } };
    let mn = 1e9; sim(() => { for (const f of [11, 14]) mn = Math.min(mn, def.WP[f][1] - g.hAt(def.WP[f][0], def.WP[f][2])); });
    let slide = 0, dist = 0, maxV = 0, prev = [null, null], nan = false, reach = 0, ct = 0, maxGap = 0;
    const th = Math.hypot(...def[10].o), sh = Math.hypot(...def[11].o), thr = .035 * (th + sh) * sc;
    sim((i, dt) => { if (i < 30) return; dist += v * dt;
      [11, 14].forEach((f, k) => { const w = def.WP[f], gap = w[1] - g.hAt(w[0], w[2]) - mn, c = gap < thr; maxGap = Math.max(maxGap, gap); if (!w.every(isFinite)) nan = true;
        if (c && prev[k]) { const d = Math.hypot(w[0] - prev[k][0], w[2] - prev[k][2]); slide += d; ct += dt; maxV = Math.max(maxV, d / dt); } prev[k] = c ? w.slice() : null;
        const H = def.WP[f - 2]; reach = Math.max(reach, Math.hypot(w[0] - H[0], w[1] - H[1], w[2] - H[2]) / ((th + sh) * sc)); }); });
    if (kind === 'veyra') e.on = false;
    g.RGAIT.on = 1;
    return { leg: +((th + sh) * sc).toFixed(3), slidePerM: +(slide / dist).toFixed(3), maxV: +maxV.toFixed(2), contact: +ct.toFixed(2), clear: +maxGap.toFixed(3), reach: +reach.toFixed(3), nan };
  }, [flat, kind, v, on, turn]);
  const cases = [['villager', 1.25], ['guard', 1.6], ['gob', 1.6], ['gob', 5], ['skel', 1.6], ['big', 2.2], ['veyra', 2.5], ['veyra', 6]];
  for (const [kind, v] of cases) {
    const off = await run(kind, v, 0), on = await run(kind, v, 1);
    if (!off || !on) { log(kind + ' ' + v + ' m/s: model bulundu', false); continue; }
    const lim = v > 4 ? .1 : .1;
    log(`${kind} ${v} m/s: basan ayak kaymıyor (< ${lim} m / m)`, on.slidePerM < lim && on.slidePerM < off.slidePerM * .5 && !on.nan, `eski ${off.slidePerM} (en hızlı ${off.maxV} m/s) → yeni ${on.slidePerM} (en hızlı ${on.maxV} m/s), yerden kalkış ${on.clear} m`);
    log(`${kind} ${v} m/s: bacak aşırı gerilmiyor, ayak yerden kalkıyor`, on.reach <= 1.0 && on.clear > .06 * (on.leg || 1), `uzanma ${on.reach}, adım yüksekliği ${on.clear}`);
  }
  // standing still: legs keep their old standing pose height (no crouch when the gait weight is 0)
  const stand = await G(() => { const g = __G, n = g.NPCS[0], q0 = {}, q1 = {}; g.gaitPose(q0, 0, 0, 0); g.rigGait(q1, 0, 0, 0, n.R.def, n.sc);
    return { bob: q1.bob, k: [q1.LkX, q1.RkX], h: [q1.LhX, q1.RhX], k0: q0.LkX }; });
  log('dururken bacaklar eski duruşta (çökme yok)', Math.abs(stand.bob) < 1e-6 && Math.abs(stand.k[0] - stand.k0) < .01 && Math.abs(stand.h[0]) < .01, JSON.stringify(stand));
  // turning while walking (information: the stride is sagittal, sideways slip from turning is not locked yet)
  const tOff = await run('villager', 1.25, 0, 1.2), tOn = await run('villager', 1.25, 1, 1.2);
  log('dönerek yürürken de kayma azalıyor', tOn.slidePerM < tOff.slidePerM * .6, tOff.slidePerM + ' → ' + tOn.slidePerM);
  // screenshot: a villager mid-stride, side view
  await G(() => { const g = __G; for (const o of g.GOBS) if (o.hx !== undefined) { o.x = o.hx; o.z = o.hz; o.y = g.hAt(o.x, o.z); } for (const o of g.NPCS) if (o.kind === 'guard') { o.x = o.home[0]; o.z = o.home[1]; } });
  await G((p) => { const g = __G, n = g.NPCS.find((n) => n.kind === 'villager'); g.RGAIT.on = 1; n.x = p[0]; n.z = p[1]; n.y = g.hAt(p[0], p[1]); n.yaw = 0; n.st = 'walk'; n.spd = 1.25; n.ph = .9;
    g.__lockCam = 1; g.CAM.yaw = Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; }, flat);
  await shot('rigstride-villager', { wait: 400 });
};
module.exports.pauseAtStart = true;
