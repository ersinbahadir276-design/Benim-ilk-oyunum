// node test/harness.js test/s-npcstride.js  -> stride locking for humanoid rigs (villagers, guards, goblins, skeletons, Veyra)
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; let best = null;
    for (let r = 5; r < 600 && !best; r += 5) for (let a = 0; a < 6.28; a += .2) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r; let ok = g.depthAt(x, z) <= 0;
      for (let d = -12; d <= 12 && ok; d += 2) for (let e = -2; e <= 2 && ok; e += 2) if (Math.abs(g.hAt(x + d, z + e) - g.hAt(x, z)) > .25 || g.depthAt(x + d, z + e) > 0) ok = false;
      if (ok) { best = [x, z]; break; } }
    return best; });
  log('düz yürüyüş alanı bulundu', !!flat, JSON.stringify(flat));
  if (!flat) return;
  // walk one agent straight along +x (optionally turning) for 2.5 s and measure planted-ankle slide per metre walked
  const run = (kind, spd, mode, turn = 0) => G(([p, kind, spd, mode, turn]) => {
    const g = __G, V = g.VEYRA; g.GT.paused = true; g.RSTRIDE.on = mode === 'on' ? 1 : 0; g.RSTRIDE.amp = mode === 'old' ? 0 : 1;
    let a, rate, draw;
    if (kind === 'veyra') { if (!V) return null; a = V; rate = 4.6; V.on = 1; V.forceShow = 1; V.hidden = 0; V.st = 'follow'; V.down = 0; V.act = null; V.forcePose = null; draw = () => g.drawVeyra(g.GT.time); }
    else if (kind === 'villager' || kind === 'guard') { a = g.NPCS.find((n) => n.kind === kind); rate = 4.4; a.st = 'walk'; draw = () => g.drawNpcs(g.GT.time); }
    else { a = g.GOBS.find((o) => kind === 'skel' ? o.skel && !o.archer : kind === 'big' ? o.big : !o.big && !o.skel && !o.archer); if (!a) return null; rate = a.big ? 2.2 : 4.2; a.st = 'chase'; a.t = 0; draw = () => g.drawGobs(g.GT.time); }
    a.amp = 0; a.sl = null; a.dead = 0; a.x = p[0] - 6; a.z = p[1]; a.yaw = Math.PI / 2; a.spd = spd; a.ph = 0; g.tp(p[0] - 9, p[1] + 3);
    const def = a.R.def, sm = [[], []], ox = a.x, oz = a.z; let nan = false, reach = 0;
    const th = Math.hypot(...def[10].o), sh = Math.hypot(...def[11].o), sc = a.sc || 1;
    for (let i = 0; i < 150; i++) { const dt = 1 / 60; g.GT.time += dt; a.yaw += turn * dt; a.x += Math.sin(a.yaw) * spd * dt; a.z += Math.cos(a.yaw) * spd * dt; a.y = g.hAt(a.x, a.z); a.spd = spd; a.ph += spd * dt * rate; draw();
      if (i < 20) continue;
      [11, 14].forEach((f, k) => { const w = def.WP[f]; if (!w.every(isFinite)) nan = true; sm[k].push([w[0], w[1] - g.hAt(w[0], w[2]), w[2]]); });
      for (const t of [9, 12]) reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((q) => def.WP[t + 2][q] - def.WP[t][q])) / ((th + sh) * sc)); }
    let slide = 0, maxV = 0;
    for (const S of sm) { const lo = Math.min(...S.map((s) => s[1])); for (let i = 1; i < S.length; i++) if (S[i][1] < lo + .015 && S[i - 1][1] < lo + .015) { const d = Math.hypot(S[i][0] - S[i - 1][0], S[i][2] - S[i - 1][2]); slide += d; maxV = Math.max(maxV, d * 60); } }
    const dist = spd * 130 / 60; a.spd = 0; g.RSTRIDE.on = 1; g.RSTRIDE.amp = 1; if (kind === 'veyra') V.forceShow = 0;
    return { slidePerM: +(slide / 2 / dist).toFixed(3), maxV: +maxV.toFixed(2), reach: +reach.toFixed(3), nan };
  }, [flat, kind, spd, mode, turn]);
  const cases = [['villager', 1.25], ['guard', 1.6], ['gob', 2.0], ['gob', 4.5], ['skel', 2.0], ['big', 2.4], ['veyra', 2.2], ['veyra', 6.0]];
  for (const [kind, spd] of cases) {
    const old = await run(kind, spd, 'old'), off = await run(kind, spd, 'off'), on = await run(kind, spd, 'on');
    if (!old || !on) { log(kind + ' bulundu', false); continue; }
    log(`${kind} ${spd} m/s: basan ayak kayması < 0,08 m/m ve eskinin ≤ %35'i`, on.slidePerM < .08 && on.slidePerM <= old.slidePerM * .35 && !on.nan,
      `eski ${old.slidePerM} → eşli adım ${off.slidePerM} → kilit ${on.slidePerM}; en hızlı ${old.maxV} → ${on.maxV} m/s`);
    log(`${kind} ${spd} m/s: bacak boyunu aşmıyor`, on.reach <= 1.0, on.reach);
  }
  // turning while walking (1.2 rad/s): the lock lets go instead of twisting the leg, slide still well below the old gait
  const tOld = await run('villager', 1.25, 'old', 1.2), tOn = await run('villager', 1.25, 'on', 1.2);
  log('dönerken yürüyüş: kayma eskiden az, NaN yok', tOn.slidePerM < tOld.slidePerM * .5 && !tOn.nan && tOn.reach <= 1.0, tOld.slidePerM + ' → ' + tOn.slidePerM);
  // stopping: pins and offsets fade, standing pose is unchanged
  const stop = await G((p) => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); n.spd = 0;
    for (let i = 0; i < 40; i++) { g.GT.time += 1 / 60; g.drawNpcs(g.GT.time); }
    const S = n.sl; return { anc: S && S.anc.filter(Boolean).length, off: S && +Math.max(...S.off.flat().map(Math.abs)).toFixed(4) }; }, flat);
  log('durunca kilit bırakılıyor ve sapma sönüyor', stop.anc === 0 && stop.off < .002, JSON.stringify(stop));
  // goblin attacking: no lock in attack states
  const atk = await G((p) => { const g = __G, o = g.GOBS.find((q) => !q.big && !q.skel); o.st = 'windup'; o.t = 0; o.spd = 1; for (let i = 0; i < 10; i++) { g.GT.time += 1 / 60; g.drawGobs(g.GT.time); } return o.sl ? o.sl.anc.filter(Boolean).length : 0; }, flat);
  log('saldırı hazırlığında ayak kilitlenmiyor', atk === 0, atk);
  await G((p) => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); for (const o of [...g.GOBS, ...g.NPCS, g.VEYRA]) if (o && o !== n && Math.hypot(o.x - p[0], o.z - p[1]) < 15) { o.x += 40; o.z += 40; }
    n.x = p[0]; n.z = p[1]; n.spd = 1.25; n.st = 'walk'; for (let i = 0; i < 37; i++) { g.GT.time += 1 / 60; n.x += 1.25 / 60; n.ph += 1.25 / 60 * 4.4; g.drawNpcs(g.GT.time); }
    g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; }, flat);
  await shot('npcstride-villager', { wait: 400 });
};
module.exports.pauseAtStart = true;
