// node test/harness.js test/s-npcstride.js  -> villagers/guards: distance-matched gait + stride foot locking (no skating)
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 30; r < 700 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0 && Math.abs(x) < 1300 && Math.abs(z) < 1300;
      for (let d = -14; d <= 14 && ok; d += 2) for (let e = -14; e <= 14 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .2 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz yürüyüş alanı bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // walk one NPC for 3 s (180 frames) and measure how far each ankle slides while it is on the ground
  const run = (kind, lin, lock, turn) => G(([p, kind, lin, lock, turn]) => {
    const g = __G, n = g.NPCS.find((o) => o.kind === kind); g.RGAIT.lin = lin; g.RFIK.lock = lock; g.RFIK.rel = 0;
    g.tp(p[0] + 9, p[1] + 9); n.x = p[0] - 6; n.z = p[1]; n.y = g.hAt(n.x, n.z); n.yaw = Math.PI / 2; n.spd = 0; n.ph = 0; n.st = 'walk'; n.t = 0; n.post = null; n.patrol = null; n.lk = g.rigLock();
    const def = n.R.def, ank = [11, 14], dt = 1 / 60; let rest = null, slide = 0, cT = 0, dist = 0, maxV = 0, nan = false, reach = 0, lowest = 0, px = n.x, pz = n.z;
    const th = Math.hypot(...def[10].o) * n.sc, sh = Math.hypot(...def[11].o) * n.sc; const prev = [null, null];
    // rest ankle height above the ground when standing still
    n.spd = 0; g.drawNpcs(g.GT.time); rest = ank.map((f) => def.WP[f][1] - g.hAt(def.WP[f][0], def.WP[f][2]));
    for (let i = 0; i < 180; i++) {
      const a = n.yaw + turn; n.tx = n.x + Math.sin(a) * 30; n.tz = n.z + Math.cos(a) * 30; n.st = 'walk'; n.t = 0;
      g.GT.time += dt; g.updateNpc(n, dt); g.drawNpcs(g.GT.time); if (i >= 40) dist += n.mvd;
      if (i < 40) { px = n.x; pz = n.z; prev[0] = prev[1] = null; continue; }
      ank.forEach((f, k) => { const w = def.WP[f]; if (!w.every(isFinite)) nan = true; const gap = w[1] - g.hAt(w[0], w[2]) - rest[k];
        lowest = Math.min(lowest, gap); const c = gap < .025;
        if (c && prev[k]) { const d = Math.hypot(w[0] - prev[k][0], w[2] - prev[k][2]); slide += d; cT += dt; maxV = Math.max(maxV, d / dt); }
        prev[k] = c ? w.slice() : null;
        const hp = def.WP[f - 2]; reach = Math.max(reach, Math.hypot(w[0] - hp[0], w[1] - hp[1], w[2] - hp[2]) / (th + sh)); });
    }
    const r = { slidePerM: +(slide / Math.max(dist, .01)).toFixed(3), maxV: +maxV.toFixed(2), contact: +cT.toFixed(2), dist: +dist.toFixed(2), spd: +n.spd.toFixed(2), reach: +reach.toFixed(3), sink: +lowest.toFixed(3), rel: g.RFIK.rel, nan };
    g.RGAIT.lin = 1; g.RFIK.lock = 1; n.st = 'idle'; n.x = n.home[0]; n.z = n.home[1]; n.y = g.hAt(n.x, n.z); return r;// back home: not in the way of the next run
  }, [flat, kind, lin, lock, turn]);
  for (const kind of ['villager', 'guard']) {
    const old = await run(kind, 0, 0, 0), lin = await run(kind, 1, 0, 0), on = await run(kind, 1, 1, 0);
    log(kind + ': eski sinüs adım kayıyor (karşılaştırma)', old.slidePerM > .3, JSON.stringify(old));
    log(kind + ': hıza eşli adım tek başına kaymayı yarıya indiriyor', lin.slidePerM < old.slidePerM * .5, old.slidePerM + ' → ' + lin.slidePerM);
    log(kind + ': kilitle kayma < 0,08 m / yürünen m', on.slidePerM < .08 && !on.nan, JSON.stringify(on));
    log(kind + ': en hızlı kayma < 1 m/s', on.maxV < 1, old.maxV + ' → ' + on.maxV);
    log(kind + ': bacak boyunu aşmıyor, ayak gömülmüyor', on.reach <= 1.0 && on.sink > -.02, on.reach + ' / ' + on.sink);
    log(kind + ': yürüme hızı değişmiyor', Math.abs(on.dist - old.dist) < .1, old.dist + ' / ' + on.dist);
  }
  // walking while turning: still far less skating than the old gait
  const tOld = await run('villager', 0, 0, .25), tOn = await run('villager', 1, 1, .25), tLin = await run('villager', 1, 0, .25);
  await G(() => { __G.RFIK.maxLat = 0; }); const tNoLat = await run('villager', 1, 1, .25); await G(() => { __G.RFIK.maxLat = .3; });
  log('dönerken yan kilit (kalçadan yuvarlama) kaymayı azaltıyor', tOn.slidePerM < tNoLat.slidePerM * .8, tNoLat.slidePerM + ' → ' + tOn.slidePerM);
  log('dönerek yürüyüş: kayma eskiye göre < %35', tOn.slidePerM < tOld.slidePerM * .35 && !tOn.nan, tOld.slidePerM + ' → ' + tOn.slidePerM + ' (kilitsiz ' + tLin.slidePerM + ', bırakma ' + tOn.rel + ')');
  // slopes: walking up and down a hillside, the pinned feet stay on the ground and do not sink
  const hill = await G(() => { const g = __G; for (let r = 30; r < 1500; r += 8) for (let a = 0; a < 6.28; a += 8 / r) {
      const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = .6; if (Math.abs(x) > 1300 || Math.abs(z) > 1300 || g.depthAt(x, z) > 0) continue;
      const hx = (g.hAt(x + e, z) - g.hAt(x - e, z)) / (2 * e), hz = (g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e), s = Math.hypot(hx, hz);
      if (s > .25 && s < .45) return { x, z, s, up: Math.atan2(hx, hz) }; } return null; });
  if (hill) for (const dir of [0, Math.PI]) {
    const h = await G(([sp, dir]) => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'), def = n.R.def, dt = 1 / 60, yaw = sp.up + dir;
      g.tp(sp.x + 8, sp.z + 8); n.x = sp.x - Math.sin(yaw) * 2; n.z = sp.z - Math.cos(yaw) * 2; n.y = g.hAt(n.x, n.z); n.yaw = yaw; n.post = null; n.patrol = null; n.lk = g.rigLock(); g.RFIK.rel = 0;
      let sink = 9, slide = 0, dist = 0, nan = false, held = 0; const prev = [null, null];
      for (let i = 0; i < 150; i++) { n.tx = n.x + Math.sin(yaw) * 30; n.tz = n.z + Math.cos(yaw) * 30; n.st = 'walk'; n.t = 0; g.GT.time += dt; g.updateNpc(n, dt); g.drawNpcs(g.GT.time);
        if (i < 40) continue; dist += n.mvd;
        [11, 14].forEach((f, k) => { const w = def.WP[f]; if (!w.every(isFinite)) nan = true; const gap = w[1] - g.hAt(w[0], w[2]); sink = Math.min(sink, gap);
          const c = n.lk.held[k] && n.lk.w[k] > .99; held += c ? 1 : 0; if (c && prev[k]) slide += Math.hypot(w[0] - prev[k][0], w[2] - prev[k][2]); prev[k] = c ? w.slice() : null; }); }
      n.st = 'idle'; n.x = n.home[0]; n.z = n.home[1]; n.y = g.hAt(n.x, n.z);
      return { held, sink: +sink.toFixed(3), slidePerM: +(slide / Math.max(dist, .01)).toFixed(3), rel: g.RFIK.rel, nan }; }, [hill, dir]);
    log('eğimde (' + hill.s.toFixed(2) + ') ' + (dir ? 'yokuş aşağı' : 'yokuş yukarı') + ': basan ayak kaymıyor, gömülmüyor', h.held > 60 && h.slidePerM < .03 && h.sink > -.03 && !h.nan, JSON.stringify(h));
  }
  else log('eğimli alan bulundu', false);
  // standing still: lock state releases; idle pose unchanged
  const idle = await G((p) => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); g.tp(p[0] + 9, p[1] + 9); n.x = p[0] - 4; n.z = p[1]; n.y = g.hAt(n.x, n.z); n.yaw = Math.PI / 2; n.lk = g.rigLock();
    for (let i = 0; i < 60; i++) { n.tx = n.x + 30; n.tz = n.z; n.st = 'walk'; n.t = 0; g.GT.time += 1 / 60; g.updateNpc(n, 1 / 60); g.drawNpcs(g.GT.time); }
    const walking = n.lk.w.map((v) => +v.toFixed(2));
    for (let i = 0; i < 60; i++) { g.GT.time += 1 / 60; n.st = 'idle'; n.t = 0; g.updateNpc(n, 1 / 60); g.drawNpcs(g.GT.time); }
    return { walking, w: n.lk.w.map((v) => +v.toFixed(2)), spd: +n.spd.toFixed(2) }; }, flat);
  log('durunca kilit bırakılıyor', idle.w.every((v) => v < .05), JSON.stringify(idle));
  // a snapshot mid-stride
  await G((p) => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); n.x = p[0] - 3; n.z = p[1]; n.yaw = Math.PI / 2; n.lk = g.rigLock();
    for (let i = 0; i < 50; i++) { n.tx = n.x + 30; n.tz = n.z; n.st = 'walk'; n.t = 0; g.GT.time += 1 / 60; g.updateNpc(n, 1 / 60); g.drawNpcs(g.GT.time); }
    n.st = 'walk'; g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; }, flat);
  await shot('npcstride', { wait: 300 });
};
module.exports.pauseAtStart = true;
