// node test/harness.js test/s-rigstride.js  -> speed-matched gait for humanoid rigs: planted feet do not skate
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 600 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -14; d <= 14 && ok; d += 2) for (let e = -14; e <= 14 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .2 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz alan bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // drive one agent along a path (speed m/s, turn rad/s) for 2.5 s, drawing every frame; measure ankle slide while in contact
  const walk = (who, spd, turn, on) => G(([p, who, spd, turn, on]) => { const rate = { villager: 4.4, guard: 4.4, gob: 4.2, skel: 4.2, big: 2.2, veyra: 4.6 }[who];
    const g = __G; g.GT.paused = true; g.RGAIT.on = on; g.tp(p[0] + 6, p[1] + 6);
    let o, draw, sc;
    if (who === 'villager' || who === 'guard') { o = g.NPCS.find((n) => n.kind === who); draw = () => g.drawNpcs(g.GT.time); sc = o.sc; }
    else if (who === 'veyra') { o = g.VEYRA; o.on = true; o.hidden = false; o.st = 'follow'; o.act = null; o.down = 0; draw = () => g.drawVeyra(g.GT.time); sc = 1; }
    else { o = g.GOBS.find((q) => (who === 'gob' ? !q.big && !q.skel && !q.archer : who === 'skel' ? q.skel : q.big) && (who === 'skel' || !q.dead)); if (!o) return null; o.st = 'chase'; o.dead = 0; o.buried = 0; o.deadT = 0; draw = () => g.drawGobs(g.GT.time); sc = o.sc; }
    if (!o) return null;
    o.x = p[0]; o.z = p[1]; o.yaw = 0; o.y = g.hAt(o.x, o.z); o.spd = 0; o.gx = undefined;
    draw(); const def = o.R.def, rest = [11, 14].map((f) => def.WP[f][1] - g.hAt(def.WP[f][0], def.WP[f][2]));
    const prev = [null, null]; let slide = 0, ct = 0, dist = 0, maxV = 0, nan = false, reach = 0, sink = 0;
    const th = Math.hypot(...def[10].o), sh = Math.hypot(...def[11].o);
    for (let i = 0; i < 150; i++) { const dt = 1 / 60; g.GT.time += dt; o.yaw += turn * dt; o.spd = spd;
      const nx = o.x + Math.sin(o.yaw) * spd * dt, nz = o.z + Math.cos(o.yaw) * spd * dt; if (i >= 30) dist += Math.hypot(nx - o.x, nz - o.z); o.x = nx; o.z = nz; o.y = g.hAt(o.x, o.z); o.ph += spd * dt * rate;
      draw(); if (i < 30) continue;
      [11, 14].forEach((f, k) => { const w = def.WP[f]; if (!w.every(isFinite)) nan = true; const gap = w[1] - g.hAt(w[0], w[2]) - rest[k]; sink = Math.min(sink, gap);
        const c = gap < .03; if (c && prev[k]) { const d = Math.hypot(w[0] - prev[k][0], w[2] - prev[k][2]); slide += d; ct += dt; maxV = Math.max(maxV, d / dt); } prev[k] = c ? w.slice() : null;
        const hp = def.WP[f - 2]; reach = Math.max(reach, Math.hypot(w[0] - hp[0], w[1] - hp[1], w[2] - hp[2]) / ((th + sh) * sc)); });
    }
    o.spd = 0; g.RGAIT.on = 1;
    return { slidePerM: +(slide / Math.max(dist, .01)).toFixed(3), maxV: +maxV.toFixed(2), contactT: +ct.toFixed(2), dist: +dist.toFixed(2), reach: +reach.toFixed(3), sink: +sink.toFixed(3), nan };
  }, [flat, who, spd, turn, on]);
  const cases = [['villager', 1.25, 0, 'köylü yürüyüş'], ['guard', 1.6, 0, 'muhafız yürüyüş'], ['gob', 5, 0, 'goblin koşu'], ['gob', 1.5, 0, 'goblin yürüyüş'], ['skel', 1.4, 0, 'iskelet yürüyüş'], ['big', 2.2, 0, 'büyük goblin yürüyüş'], ['veyra', 4.5, 0, 'Veyra koşu'], ['veyra', 2.2, 0, 'Veyra yürüyüş']];
  for (const [who, spd, turn, name] of cases) {
    const off = await walk(who, spd, turn, 0), on = await walk(who, spd, turn, 1);
    if (!off || !on) { log(name + ': model bulundu', false); continue; }
    log(name + ': basan ayak kaymıyor (< 0,1 m/m, eskisinin yarısından az)', on.slidePerM < .1 && on.slidePerM < off.slidePerM * .5 && !on.nan && on.contactT > .5, `eski ${off.slidePerM} → yeni ${on.slidePerM} m/m, en hızlı ${off.maxV} → ${on.maxV} m/s, temas ${on.contactT} s`);
    log(name + ': bacak boyunu aşmıyor, ayak zemine gömülmüyor', on.reach <= 1.0 && on.sink > -.03, `erişim ${on.reach}, en derin ${on.sink}`);
  }
  // standing still: the gait contributes nothing (same pose as before)
  const still = await G((p) => { const g = __G, n = g.NPCS.find((q) => q.kind === 'villager'); n.x = p[0]; n.z = p[1]; n.spd = 0; n.st = 'idle'; const q = {}; g.rigGait(n, q, n.R.def, n.sc, 0, 0); return Object.keys(q).length; }, flat);
  log('dururken yürüyüş pozu eklenmiyor', still === 0, still);
  await G((p) => { const g = __G, n = g.NPCS.find((q) => q.kind === 'villager'); n.x = p[0]; n.z = p[1]; n.yaw = 0; n.spd = 1.25; for (let i = 0; i < 23; i++) { n.z += 1.25 / 60; g.drawNpcs(g.GT.time); }
    g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; }, flat);
  await shot('rigstride-villager', { wait: 400 });
};
module.exports.pauseAtStart = true;
