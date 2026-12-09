// node test/harness.js test/s-rigstride.js  -> humanoid NPC gait: speed-matched stride + world stride lock (feet don't skate)
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const find = (lo, hi) => G(([lo, hi]) => { const g = __G;
    for (let r = 10; r < 1900; r += 6) for (let a = 0; a < 6.28; a += 6 / r) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = .6; if (Math.abs(x) > 1350 || Math.abs(z) > 1350) continue;
      const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(hx, hz); if (s < lo || s > hi || g.depthAt(x, z) > 0) continue;
      let ok = true; for (let d = -6; d <= 6 && ok; d += 2) for (let f = -6; f <= 6 && ok; f += 2) if (g.depthAt(x + d, z + f) > 0 || Math.abs(g.hAt(x + d, z + f) - g.hAt(x, z) - hx * d - hz * f) > .25 + 3 * s) ok = false;
      if (ok) return { x, z, s, up: Math.atan2(hx, hz) }; }
    return null; }, [lo, hi]);
  const flat = await find(0, .02), slope = await find(.25, .4);
  log('düz ve eğimli alan bulundu', flat && slope, JSON.stringify({ flat: flat && flat.s.toFixed(3), slope: slope && slope.s.toFixed(2) }));
  if (!flat || !slope) return;
  // walk an entity's rig in a straight line (or a curve) for 3 s; measure planted-ankle slide per metre, sinking, leg reach
  const walk = (kind, sp, opt) => G(([kind, sp, opt]) => {
    const g = __G, src = kind === 'gob' ? g.GOBS.find((o) => !o.big && !o.skel) : kind === 'skel' ? g.GOBS.find((o) => o.skel) : kind === 'big' ? g.GOBS.find((o) => o.big) : kind === 'veyra' ? g.VEYRA : g.NPCS.find((n) => n.kind === kind);
    if (!src) return null; const def = src.R.def, sc = src.sc || 1, k = { gob: 6.5, skel: 4.2, big: 2.2, veyra: 4.6 }[kind] || 4.4;
    const a = Math.hypot(...def[10].o), b = Math.hypot(...def[11].o), hipH = (a + b + .06) * sc, tmp = new Float32Array(32 * 12);
    const ent = { sc }, gl = g.rigGaitLin(ent, def, k); g.RGAIT.lin = opt.lin; g.RGAIT.lock = opt.lock; g.RFIK.on = 1;
    // rest ankle height on flat ground
    const p0 = g.humanPose(g.gaitPose({}, 0, 0, 0, null)); g.rigFK(def, p0, [0, hipH, 0], 0, sc, tmp, null); const rest = [def.WP[11][1], def.WP[14][1]];
    let x = sp.x - Math.sin(sp.up + opt.yo) * opt.v * 1.5, z = sp.z - Math.cos(sp.up + opt.yo) * opt.v * 1.5, yaw = sp.up + opt.yo, ph = 0, slide = 0, dist = 0, sink = 0, reach = 0, nan = false, maxV = 0, cT = 0;
    const prev = [null, null], dt = 1 / 60;
    for (let i = 0; i < 180; i++) { yaw += (opt.turn || 0) * dt; const st = opt.v * dt; x += Math.sin(yaw) * st; z += Math.cos(yaw) * st; ph += st * k; if (i >= 30) dist += st;
      const q = { hdP: -.05 }, A = opt.amp || 1; g.gaitPose(q, ph, A, opt.run || 0, opt.lin ? gl : null); const rot = g.humanPose(q), gy = g.hAt(x, z);
      let y = gy + hipH + (q.bob || 0); y += g.rigFootIK(def, rot, x, y, z, yaw, sc, gy, null, gl.fl, q._u);
      g.rigFK(def, rot, [x, y, z], yaw, sc, tmp, null);
      [[11, 9], [14, 12]].forEach(([f, h], j) => { const w = def.WP[f], H = def.WP[h]; if (!w.every(isFinite)) nan = true; const gap = w[1] - g.hAt(w[0], w[2]) - rest[j];
        if (i >= 30) { reach = Math.max(reach, Math.hypot(w[0] - H[0], w[1] - H[1], w[2] - H[2]) / ((a + b) * sc)); sink = Math.min(sink, gap); }
        const c = gap < opt.cth; if (c && prev[j] && i >= 30) { const d = Math.hypot(w[0] - prev[j][0], w[2] - prev[j][1]); slide += d; maxV = Math.max(maxV, d / dt); cT += dt; } prev[j] = c ? [w[0], w[2]] : null; }); }
    g.RGAIT.lin = 1; g.RGAIT.lock = 1;
    return { perM: +(slide / Math.max(dist, .01)).toFixed(3), maxV: +maxV.toFixed(2), contact: +cT.toFixed(2), sink: +sink.toFixed(3), reach: +reach.toFixed(3), nan };
  }, [kind, sp, Object.assign({ cth: .008 }, opt)]);
  const rows = {};
  for (const [kind, v, run] of [['villager', 1.4, 0], ['guard', 1.4, 0], ['skel', 2.2, 0], ['gob', 4.5, 1], ['big', 2.4, 0], ['veyra', 3.5, .1]]) {
    const old = await walk(kind, flat, { v, run, lin: 0, lock: 0, yo: 0 }), lin = await walk(kind, flat, { v, run, lin: 1, lock: 0, yo: 0 }), on = await walk(kind, flat, { v, run, lin: 1, lock: 1, yo: 0 });
    if (!old) { log(kind + ': model bulundu', false); continue; }
    rows[kind] = { old: old.perM, lin: lin.perM, on: on.perM };
    log(`${kind}: kayma (m/m) eski ${old.perM} → kilitle < 0,08 ve en az 4 kat az`, on.perM < .08 && on.perM < old.perM / 4 && !on.nan, JSON.stringify({ old, lin, on }));
    log(`${kind}: bacak aşırı gerilmiyor, ayak gömülmüyor (≥ −2,5 cm)`, on.reach <= 1.0 && on.sink > -.025, `uzanım ${on.reach}, en derin ${on.sink}`);
  }
  // turning while walking: the lock lets go before the leg over-reaches; no NaN
  const tOld = await walk('villager', flat, { v: 1.4, lin: 0, lock: 0, yo: 0, turn: 1.2 }), tOn = await walk('villager', flat, { v: 1.4, lin: 1, lock: 1, yo: 0, turn: 1.2 });
  log('dönerek yürüyüş (1,2 rad/s): kayma en az %45 azalıyor, bacak gerilmiyor', tOn.perM < tOld.perM / 1.8 && tOn.reach <= 1.0 && !tOn.nan, JSON.stringify({ old: tOld.perM, on: tOn }));
  // slowing to a stop (amplitude fades): no NaN, feet stay above ground
  const slow = await walk('villager', flat, { v: .3, amp: .2, lin: 1, lock: 1, yo: 0 });
  log('yavaş yürüyüş: kilit sönümleniyor, NaN yok', !slow.nan && slow.sink > -.025, JSON.stringify(slow));
  // uphill / downhill / across: locked feet do not sink into the slope
  for (const [name, yo] of [['yokuş yukarı', 0], ['yokuş aşağı', Math.PI], ['yan eğim', Math.PI / 2]]) {
    const r = await walk('villager', slope, { v: 1.4, lin: 1, lock: 1, yo });
    log(`eğimde ${name}: ayak gömülmüyor, kayma < 0,12 m/m`, r.sink > -.03 && r.perM < .12 && !r.nan && r.reach <= 1.0, JSON.stringify(r));
  }
  // in game: villagers walk with locks and the toggles restore the old gait
  await G(() => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager') || g.NPCS[0]; g.tp(n.x + 3, n.z + 3); g.GT.paused = false; });
  await page.waitForTimeout(4000);
  const live = await G(() => { const g = __G, n = g.NPCS.filter((n) => n.gl && Math.hypot(n.x - g.P.x, n.z - g.P.z) < 45); return { n: n.length, walking: n.filter((o) => o.spd > .3).length, ok: n.every((o) => o.gl.fl.w.every(isFinite)) }; });
  log('oyunda yakındaki köylüler yeni yürüyüşle çiziliyor', live.n > 0 && live.ok, JSON.stringify(live));
  console.log('ÖZET', JSON.stringify(rows));
  await G(() => { const g = __G, n = g.NPCS.find((o) => o.spd > .3) || g.NPCS[0]; g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; });
  await shot('rigstride-villager', { wait: 300 });
};
module.exports.pauseAtStart = true;
