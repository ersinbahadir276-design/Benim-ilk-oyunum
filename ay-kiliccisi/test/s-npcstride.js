// node test/harness.js test/s-npcstride.js  -> stride locking for humanoid rigs: planted feet of walking NPCs do not slide
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 30; r < 900 && !best; r += 7) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -14; d <= 14 && ok; d += 2) for (let e = -14; e <= 14 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .2 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz alan bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // drive one character with a scripted velocity (straight, turning or side-stepping) and measure planted-foot slide
  const run = (who, lock, spd, mode, lin = 1) => G(([p, who, lock, spd, mode, lin]) => {
    const g = __G; g.GT.paused = true; g.RFIK.lock = lock; g.RFIK.lin = lin;
    const pick = { villager: () => g.NPCS.find((n) => n.kind === 'villager'), guard: () => g.NPCS.find((n) => n.kind === 'guard'), gob: () => g.GOBS.find((o) => !o.big && !o.skel && !o.archer && !o.dead), big: () => g.GOBS.find((o) => o.big), skel: () => g.GOBS.find((o) => o.skel), veyra: () => g.VEYRA };
    const c = pick[who](); if (!c) return null; const hold = { st: c.st, x: c.x, z: c.z, on: c.on, forceShow: c.forceShow, dead: c.dead, deadT: c.deadT, buried: c.buried };
    if (who === 'skel') { c.dead = 0; c.deadT = 0; c.buried = 0; }
    if (who === 'veyra') { hold.down = c.down; hold.act = c.act; c.st = 'follow'; c.down = 0; c.act = null; c.on = 1; }
    g.tp(p[0] - 30, p[1]); if (who === 'veyra') { c.forceShow = 1; c.hidden = 0; }
    c.x = p[0] - 6; c.z = p[1] - 3; c.y = g.hAt(c.x, c.z); c.yaw = Math.PI / 2; c.st = who === 'veyra' ? 'follow' : 'watch'; c.t = 0; c.fk = null; c.glx = undefined; c.gdir = 0;
    const drawOne = who === 'veyra' ? () => g.drawVeyra(g.GT.time) : who === 'villager' || who === 'guard' ? () => g.drawNpcs(g.GT.time) : () => g.drawGobs(g.GT.time);
    const base = who === 'big' ? 2.2 : who === 'veyra' ? 4.6 : who === 'villager' || who === 'guard' ? 4.4 : 4.2, runK = who === 'veyra' ? Math.min(1, Math.max(0, (spd - 3) / 3)) : who === 'gob' || who === 'skel' ? Math.min(1, Math.max(0, (spd - 2) / 3)) : 0, rate = g.strideRate(c, base, runK);
    const def = c.R.def, L = (Math.hypot(...def[10].o) + Math.hypot(...def[11].o)) * (c.sc || 1);
    // ankle height above the ground when standing still (contact reference)
    c.spd = 0; drawOne(); const rest = Math.min(def.WP[11][1] - g.hAt(def.WP[11][0], def.WP[11][2]), def.WP[14][1] - g.hAt(def.WP[14][0], def.WP[14][2])); c.fk = null;
    const prev = [null, null]; let slide = 0, dist = 0, nan = false, maxV = 0, cT = 0, reach = 0, gapMin = 9;
    for (let i = 0; i < 200; i++) { const dt = 1 / 60; g.GT.time += dt;
      let vx = Math.sin(c.yaw) * spd, vz = Math.cos(c.yaw) * spd;
      if (mode === 'turn') c.yaw += 1.0 * dt; if (mode === 'side') { vx = Math.cos(c.yaw) * spd; vz = -Math.sin(c.yaw) * spd; }
      c.x += vx * dt; c.z += vz * dt; c.y = g.hAt(c.x, c.z); c.spd = spd; g.strideAdvance(c, base, runK, dt); if (i >= 40) dist += spd * dt;
      drawOne();
      for (let k = 0; k < 2; k++) { const w = def.WP[[11, 14][k]]; if (!w.every(isFinite)) nan = true; const gap = w[1] - g.hAt(w[0], w[2]) - rest, on = gap < .012 * (c.sc || 1);
        if (i >= 40) { gapMin = Math.min(gapMin, gap); const hp = def.WP[[9, 12][k]]; reach = Math.max(reach, Math.hypot(w[0] - hp[0], w[1] - hp[1], w[2] - hp[2]) / L);
          if (on && prev[k]) { const d = Math.hypot(w[0] - prev[k][0], w[2] - prev[k][2]); slide += d; cT += dt; maxV = Math.max(maxV, d / dt); } }
        prev[k] = on ? w.slice() : null; } }
    Object.assign(c, hold); c.fk = null; g.RFIK.lock = 1; g.RFIK.lin = 1;
    return { rest: +rest.toFixed(3), slidePerM: +(slide / dist).toFixed(3), maxV: +maxV.toFixed(2), contact: +(cT / (160 / 60) / 2).toFixed(2), reach: +reach.toFixed(3), gapMin: +gapMin.toFixed(3), nan };
  }, [flat, who, lock, spd, mode, lin]);
  const R = {};
  for (const [who, spd] of [['villager', 1.25], ['guard', 1.6], ['gob', 1.3], ['gob', 4.5], ['big', 2.0], ['skel', 1.6], ['veyra', 4.5]]) {
    const old = await run(who, 0, spd, 'straight', 0), off = await run(who, 0, spd, 'straight'), on = await run(who, 1, spd, 'straight');
    if (!off || !on) { log(who + ' bulundu', false); continue; } R[who + spd] = { off, on };
    log(`${who} ${spd} m/s: basan ayak kaymıyor (< 0,06 m/m)`, on.slidePerM < .06 && !on.nan && on.slidePerM < old.slidePerM * .3 && on.slidePerM <= off.slidePerM + .02, `eski ${old.slidePerM} → adım ${off.slidePerM} → kilit ${on.slidePerM}, en hızlı ${old.maxV} → ${on.maxV} m/s, temas ${on.contact}`);
    log(`${who} ${spd} m/s: bacak boyunu aşmıyor, ayak gömülmüyor`, on.reach <= 1.0 && on.gapMin > -.03, `uzanma ${on.reach}, en alçak ${on.gapMin}, dinlenme ${on.rest}`);
  }
  for (const mode of ['turn', 'side']) { const old = await run('gob', 0, 1.6, mode, 0), off = await run('gob', 0, 1.6, mode), on = await run('gob', 1, 1.6, mode);
    log(`goblin ${mode === 'turn' ? 'dönerek' : 'yan adımla'} yürürken kayma azalıyor`, on.slidePerM < old.slidePerM * .3 && on.slidePerM < .08 && on.slidePerM <= off.slidePerM + .02 && !on.nan && on.reach <= 1.0, `eski ${old.slidePerM} → adım ${off.slidePerM} → kilit ${on.slidePerM}, uzanma ${on.reach}`); }
  // standing still: no lock, pose identical to the unlocked one
  const still = await G((p) => { const g = __G, n = g.NPCS.find((n) => n.kind === 'villager'); n.x = p[0]; n.z = p[1]; n.y = g.hAt(p[0], p[1]); n.spd = 0; n.st = 'watch'; n.fk = null; g.tp(p[0] + 3, p[1]);
    for (let i = 0; i < 30; i++) { g.GT.time += 1 / 60; g.drawNpcs(g.GT.time); } return n.fk ? n.fk.held.concat(n.fk.w.map((v) => +v.toFixed(3))) : 'yok'; }, flat);
  log('dururken kilit yok', still === 'yok' || (still[0] === 0 && still[1] === 0 && still[2] < .01 && still[3] < .01), JSON.stringify(still));
  await G((p) => { const g = __G, n = g.NPCS.find((n) => n.kind === 'villager'); n.spd = 1.25; n.st = 'walk'; n.ph = 5.5; n.gdir = 0; g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; }, flat);
  await shot('npcstride', { wait: 400 });
};
module.exports.pauseAtStart = true;
