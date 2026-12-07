// Hero locomotion animation (src/32-anim.js): gait clips, cadence, foot contact, foot IK on slopes, idle, screenshots.
module.exports = async ({ G, log, shot, page }) => {
  const r = await G(() => {
    const g = __G, P = g.P, IN = g.IN, SK = g.SK, HB = g.HB, DT = 1 / 60; g.GT.paused = true;
    const sim = (s, f) => { for (let i = 0; i < Math.round(s / DT); i++) { g.GT.time += DT; g.step(DT); if (f && f() === false) break; } };
    const far = (x, z) => { for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - x, a.z - z) < 80) { a.x += 400; a.hx = a.x; } };
    const restAnkle = g.PLD.bones[HB.leftFoot].r[1];
    // ankle height above the terrain directly under it (0 = planted)
    const ankle = (side) => { const w = g.mpt(g.PM, SK.GP[HB[side + 'Foot']]); return w[1] - g.hAt(w[0], w[2]) - restAnkle; };
    const fresh = (x, z, yaw = 0) => { g.tp(x, z); Object.assign(P, { st: 'move', t: 0, hp: 999, sta: 100, alive: true, air: false, yaw, crouch: false, sprintHeld: false, exhausted: false }); P.rag.ang = 0; IN.kx = 0; IN.kz = 0; IN.mx = 0; IN.mz = 0; g.CAM.yaw = yaw; };
    // find a flat spot and a sloped spot near the village road
    let flat = null, slope = null;
    for (let i = 0; i < 4000 && (!flat || !slope); i++) { const x = -600 + (i * 137) % 1200, z = -600 + Math.floor(i * 137 / 1200) * 37 % 1200, gx = g.hAt(x + .5, z) - g.hAt(x - .5, z), gz = g.hAt(x, z + .5) - g.hAt(x, z - .5), s = Math.hypot(gx, gz);
      if (g.depthAt && g.depthAt(x, z) > 0) continue; if (!flat && s < .02) flat = [x, z]; if (!slope && s > .4 && s < .7) slope = [x, z, Math.atan2(gx, gz)]; }
    const o = { flat, slope: slope && slope.map((v) => +v.toFixed(2)) };
    // curve continuity: every channel is continuous across the cycle seam
    let seam = 0; for (const c in g.ANIM.clips) for (const k in g.ANIM.clips[c]) seam = Math.max(seam, Math.abs(g.animCurve(g.ANIM.clips[c][k], .9999) - g.animCurve(g.ANIM.clips[c][k], 0)));
    o.seam = +seam.toFixed(4);
    // gaits on flat ground: cadence, planted foot height, swing clearance, NaN check
    const gait = (setup) => { fresh(...flat); far(...flat); setup(); sim(1.2); const ph0 = P.ph, t0 = g.GT.time; let minA = 9, maxSink = 0, maxLow = 0, maxSwing = 0, nan = false, n = 0;
      sim(2, () => { const a = ankle('left'), b = ankle('right'), lo = Math.min(a, b); minA = Math.min(minA, lo); maxSink = Math.max(maxSink, -lo); maxLow = Math.max(maxLow, lo); maxSwing = Math.max(maxSwing, a, b); n++; for (const p of SK.GP) if (!isFinite(p[0] + p[1] + p[2])) nan = true; });
      const cyc = (P.ph - ph0) / (2 * Math.PI) / (g.GT.time - t0); IN.kz = 0; P.sprintHeld = false; P.crouch = false;
      return { spd: +P.spd.toFixed(2), hz: +cyc.toFixed(2), sink: +maxSink.toFixed(3), lowFoot: +maxLow.toFixed(3), swing: +maxSwing.toFixed(3), nan }; };
    o.walk = gait(() => { IN.kz = .45; }); o.jog = gait(() => { IN.kz = 1; }); o.sprint = gait(() => { IN.kz = 1; P.sprintHeld = true; }); o.sneak = gait(() => { IN.kz = 1; P.crouch = true; });
    // idle: settles, breathes (chest moves), feet planted
    fresh(...flat); sim(2); const c0 = P.ps.chX; sim(.45); o.idle = { feet: [+ankle('left').toFixed(3), +ankle('right').toFixed(3)], breath: +Math.abs(P.ps.chX - c0).toFixed(4) };
    // foot IK: stand across the slope (side-on) so one foot is uphill; both ankles should be on their own ground
    if (slope) { fresh(slope[0], slope[1], slope[2] + Math.PI / 2); far(slope[0], slope[1]); sim(1.5); o.slopeIK = { L: +ankle('left').toFixed(3), R: +ankle('right').toFixed(3), gL: +P.ps.gL.toFixed(3), gR: +P.ps.gR.toFixed(3) };
      const sv = [P.ps.gL, P.ps.gR]; P.ps.gL = P.ps.gR = 0; g.applyPose(P.ps); const PMoff = g.playerMatrix(0); const off = (s) => { const w = g.mpt(PMoff, SK.GP[HB[s + 'Foot']]); return w[1] - g.hAt(w[0], w[2]) - restAnkle; };
      o.slopeNoIK = { L: +off('left').toFixed(3), R: +off('right').toFixed(3) }; P.ps.gL = sv[0]; P.ps.gR = sv[1]; }
    // turning lean: running in a circle tilts the spine into the turn
    fresh(...flat); IN.kz = 1; sim(1); IN.kx = 1; IN.kz = .6; let lean = 0; sim(1, () => { lean = Math.max(lean, Math.abs(P.ps.spZ)); }); IN.kx = 0; IN.kz = 0; o.lean = +lean.toFixed(3);
    // the run cycle is exposed for the screenshot below
    fresh(...flat); IN.kz = 1; sim(1.5); g.CAM.yaw = P.yaw + 1.4; return o;
  });
  for (let i = 0; i < 4; i++) { await G(() => { const g = __G; for (let k = 0; k < 5; k++) { g.GT.time += 1 / 60; g.step(1 / 60); } }); await shot('anim-jog-' + i, { wait: 120 }); }
  await G(() => { __G.IN.kz = 0; });
  const ok = (x) => x && !x.nan;
  log('eğriler döngü sınırında kesintisiz', r.seam < 1e-3, r.seam);
  log('düz zemin ve eğimli zemin bulundu', r.flat && r.slope, JSON.stringify([r.flat, r.slope]));
  log('yürüyüş: adım hızı ~0,8–1,3 döngü/sn, ayak gömülmüyor', ok(r.walk) && r.walk.hz > .7 && r.walk.hz < 1.4 && r.walk.sink < .04, JSON.stringify(r.walk));
  log('koşu (3,7 m/sn): 1,1–1,7 döngü/sn (eski: 2,5), ayak gömülmüyor, havada adım yüksekliği var', ok(r.jog) && r.jog.hz > 1.1 && r.jog.hz < 1.7 && r.jog.sink < .05 && r.jog.swing > .12, JSON.stringify(r.jog));
  log('depar: uzun adım (1,4–1,9 döngü/sn), diz yüksek', ok(r.sprint) && r.sprint.hz > 1.3 && r.sprint.hz < 1.95 && r.sprint.swing > .2 && r.sprint.sink < .06, JSON.stringify(r.sprint));
  log('çömelerek yürüme: ayak gömülmüyor', ok(r.sneak) && r.sneak.sink < .05, JSON.stringify(r.sneak));
  log('bekleme: iki ayak yerde, nefes alıyor', Math.abs(r.idle.feet[0]) < .04 && Math.abs(r.idle.feet[1]) < .04 && r.idle.breath > .002, JSON.stringify(r.idle));
  log('ayak IK: eğimde iki ayak da kendi zemininde (±4 cm), IK kapalıyken biri havada/gömük', r.slopeIK && Math.abs(r.slopeIK.L) < .04 && Math.abs(r.slopeIK.R) < .04 && Math.max(Math.abs(r.slopeNoIK.L), Math.abs(r.slopeNoIK.R)) > .04, JSON.stringify([r.slopeIK, r.slopeNoIK]));
  log('dönüşte gövde içe yatıyor', r.lean > .04, r.lean);
};
