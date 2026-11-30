// node test/harness.js test/s-rigstride.js  -> planted stride for humanoid rigs: a planted foot does not slide while walking
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  // synthetic walk in a straight line on flat ground, same pose path as drawNpcs/drawGobs/drawVeyra
  const sim = (who, spd, on) => G(([who, spd, on]) => {
    const g = __G; g.RSTR.on = on;
    const src = who === 'veyra' ? g.VEYRA : who === 'gob' ? g.GOBS.find((o) => !o.big && !o.skel) : who === 'skel' ? g.GOBS.find((o) => o.skel) : who === 'big' ? g.GOBS.find((o) => o.big) : g.NPCS.find((n) => n.kind === who);
    if (!src || !src.R) { g.RSTR.on = 1; return null; }
    const def = src.R.def, sc = who === 'veyra' ? 1 : src.sc, big = who === 'big';
    const run = who === 'veyra' ? Math.min(1, Math.max(0, (spd - 3) / 3)) : (who === 'gob' || who === 'skel') ? Math.min(1, Math.max(0, (spd - 2) / 3)) : 0;
    const A = Math.min(1, spd / (who === 'veyra' ? 4 : big ? 2.4 : (who === 'gob' || who === 'skel') ? 5 : 1.4));
    const old = who === 'veyra' ? 4.6 : big ? 2.2 : (who === 'gob' || who === 'skel') ? 4.2 : 4.4;
    const rate = on ? g.strideRate(def, sc, run) : old, L = g.legLen(def) * sc, hipH = who === 'veyra' ? .92 : (L / sc + .06) * sc;
    const tmp = new Float32Array(30 * 12), dt = 1 / 60, yaw = .7, fw = [Math.sin(yaw), Math.cos(yaw)];
    let ph = 0, d = 0, slide = 0, maxV = 0, reach = 0, nan = false, minY = 9, maxY = -9, cont = 0; const prev = [null, null], H = [];
    for (let i = 0; i < 360; i++) { d += spd * dt; ph += spd * dt * rate;
      const q = {}; g.gaitPose(q, ph, A, run); if (on) g.rigStride(q, ph, run, def, sc, 1);
      const rot = g.humanPose(q), x = fw[0] * d, z = fw[1] * d, y = hipH + (q.bob || 0); g.rigFK(def, rot, [x, y, z], yaw, sc, tmp, null);
      const ank = [def.WP[11].slice(), def.WP[14].slice()]; H.push(ank);
      for (const k of [0, 1]) { if (!ank[k].every(isFinite)) nan = true; minY = Math.min(minY, ank[k][1]); maxY = Math.max(maxY, ank[k][1]);
        reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((j) => def.WP[k ? 14 : 11][j] - def.WP[k ? 12 : 9][j])) / L); }
    }
    // contact = ankle within 1.5 cm of its lowest height; slide = horizontal ankle travel while in contact
    for (let i = 60; i < H.length; i++) for (const k of [0, 1]) { const w = H[i][k], c = w[1] < minY + Math.min(.015, (maxY - minY) * .15);
      if (c && prev[k]) { const s = Math.hypot(w[0] - prev[k][0], w[2] - prev[k][2]); slide += s; maxV = Math.max(maxV, s / dt); cont++; }
      prev[k] = c ? w : null; }
    const dist = spd * dt * (H.length - 60); g.RSTR.on = 1;
    return { perM: +(slide / dist).toFixed(3), maxV: +maxV.toFixed(2), reach: +reach.toFixed(3), lift: +(maxY - minY).toFixed(3), ground: +minY.toFixed(3), cont, nan, steps: +(rate * spd / Math.PI).toFixed(2) };
  }, [who, spd, on]);
  const cases = [['villager', 1.25, 'köylü yürüyüş'], ['guard', 1.6, 'muhafız devriye'], ['gob', 1.3, 'goblin yürüyüş'], ['gob', 5, 'goblin koşu'], ['skel', 3, 'iskelet kovalama'], ['big', 2, 'büyük goblin'], ['veyra', 2.2, 'Veyra yürüyüş'], ['veyra', 7.5, 'Veyra koşu']];
  for (const [who, spd, name] of cases) {
    const off = await sim(who, spd, 0), on = await sim(who, spd, 1);
    if (!off || !on) { log(name + ': model bulundu', false); continue; }
    log(name + ': basan ayak kaymıyor (< 0,04 m / m)', on.perM < .04 && !on.nan && (off.perM < .05 || on.perM < off.perM * .3), `eski ${off.perM} (en hızlı ${off.maxV} m/s) → ${on.perM} (en hızlı ${on.maxV} m/s), adım/sn ${off.steps}→${on.steps}`);
    log(name + ': bacak boyunu aşmıyor, ayak yerde ve adımda kalkıyor', on.reach <= 1.0 && Math.abs(on.ground - off.ground) < .03 && on.lift > .04, `uzanma ${on.reach}, taban ${off.ground}→${on.ground}, kalkış ${on.lift}`);
  }
  // standing still: stride has no effect (blend 0) and the toggle restores the old gait exactly
  const same = await G(() => { const g = __G, def = g.NPCS[0].R.def, a = g.gaitPose({}, 1.3, .5, 0), b = g.rigStride(g.gaitPose({}, 1.3, .5, 0), 1.3, 0, def, 1.1, 0); return JSON.stringify(a) === JSON.stringify(b); });
  log('durunca (w = 0) poz değişmiyor', same);
  // in game: a villager walking to a goal and a chasing goblin render with no errors through the real draw path
  const live = await G(() => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); g.GT.paused = true; g.tp(n.x + 3, n.z + 3);
    n.st = 'walk'; n.t = 0; n.tx = n.x + 30; n.tz = n.z; const ox = n.x, prev = [null, null]; let slide = 0, minY = 9; const H = [];
    for (let i = 0; i < 240; i++) { g.GT.time += 1 / 60; g.step(1 / 60); n.st = 'walk'; n.t = 0; g.drawNpcs(g.GT.time); const d = n.R.def; H.push([d.WP[11].slice(), d.WP[14].slice(), g.hAt(n.x, n.z)]); }
    for (const h of H.slice(60)) for (const k of [0, 1]) minY = Math.min(minY, h[k][1] - h[2]);
    for (const h of H.slice(60)) for (const k of [0, 1]) { const w = h[k], c = w[1] - h[2] < minY + .015; if (c && prev[k]) slide += Math.hypot(w[0] - prev[k][0], w[2] - prev[k][2]); prev[k] = c ? w : null; }
    const dist = Math.hypot(n.x - ox, 0); return { perM: +(slide / Math.max(dist, .01)).toFixed(3), dist: +dist.toFixed(2), spd: +n.spd.toFixed(2) }; });
  log('oyunda yürüyen köylü: kayma < 0,08 m / m', live.dist > 2 && live.perM < .08, JSON.stringify(live));
  await G(() => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); g.tp(n.x + Math.sin(n.yaw) * 9, n.z + Math.cos(n.yaw) * 9); n.x -= Math.sin(n.yaw) * .01; g.drawNpcs(g.GT.time); g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; });
  await shot('rigstride-villager', { wait: 400 });
};
module.exports.pauseAtStart = true;
