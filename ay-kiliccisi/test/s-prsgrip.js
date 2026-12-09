// node test/harness.js test/s-prsgrip.js  -> Snake Priestess staff handling (feature 2 animation on the feature-3 boss):
// the staff is its own bone (16). Walking: the butt is planted on the ground and stays pinned while she glides past,
// then it is lifted and swung forward. Staff blows / venom bolt: the left hand grips the shaft below the right (arm IK).
// Dormant prayer: left hand on the shaft above the right, staff upright. PRSG.on=0 = the old rigid staff (for comparison).
// SHOTS=1 adds look-dev screenshots (prsgrip-walk / prsgrip-staff / prsgrip-bolt / prsgrip-pray, + -old).
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  await G(() => { const g = __G; g.GT.paused = true; g.GT.tod = .3; g.GT.night = false;
    window.__heroAt = (x, z, yaw) => { const P = g.P; P.x = x; P.z = z; P.y = g.hAt(x, z); P.vx = P.vz = 0; P.st = 'move'; P.t = 0; P.alive = true; P.hp = 5000; P.sta = 100; P.guard = 100; P.inv = 0; P.crouch = false; P.air = false; P.noise = 0; if (yaw !== undefined) P.yaw = yaw; P.rag.ang = 0; };
    window.__reset = (st, x, z) => { const o = g.PRIESTESS; Object.assign(o, { x: x ?? o.hx, z: z ?? o.hz, st: st || 'chase', t: 0, dead: 0, hp: o.max, flash: 0, cd: 99, tailCd: 99, boltCd: 99, subCd: 99, move: null, pz: null, sg: null, jolt: 0, unseen: 0, kx: 0, kz: 0, vx: 0, vz: 0, aware: 1, phase: 1, pos: 0, ls: [g.P.x, g.P.z] }); g.SYS.priestess = 0; };
    window.__tick = (n, each) => { for (let i = 0; i < n; i++) { g.GT.clock += 1 / 60; g.GT.time += 1 / 60; g.GT.dt = 1 / 60; g.updatePriestess(1 / 60); g.drawPriestess(g.GT.time); if (each && each(i) === false) break; } };
    window.__cam = (a, d, ty) => { const o = g.PRIESTESS; g.__lockCam = 1; g.CAM.yaw = o.yaw + a; g.CAM.dist = d; g.CAM.pitch = .12; g.CAM.tx = o.x; g.CAM.tz = o.z; g.CAM.ty = o.y + ty; };
    // world points of the drawn pose: staff butt, staff axis, left palm
    window.__pts = () => { const o = g.PRIESTESS, d = o.R.def, W = d.WR, Pw = d.WP, sc = o.sc, R = g.PRS, B = 16;
      const at = (i, loc) => { const v = g.r3v(W[i], loc); return [Pw[i][0] + v[0] * sc, Pw[i][1] + v[1] * sc, Pw[i][2] + v[2] * sc]; };
      const butt = at(B, [-.01, -1.35, -.035]), top = at(B, [.02, .95, .05]), gp = at(B, [0, 0, 0]);
      const el = R.EL[0], wr = R.WR[0], dl = Math.hypot(wr[0] - el[0], wr[1] - el[1], wr[2] - el[2]), pl = [wr[0] + (wr[0] - el[0]) / dl * .05 - el[0], wr[1] + (wr[1] - el[1]) / dl * .05 - el[1], wr[2] + (wr[2] - el[2]) / dl * .05 - el[2]];
      const palm = at(4, pl); const ax = [gp[0] - butt[0], gp[1] - butt[1], gp[2] - butt[2]], L = Math.hypot(...ax), u = ax.map((x) => x / L);
      const rel = [palm[0] - butt[0], palm[1] - butt[1], palm[2] - butt[2]], t = rel[0] * u[0] + rel[1] * u[1] + rel[2] * u[2], tc = Math.max(0, Math.min(L * 1.8, t));
      const off = Math.hypot(rel[0] - u[0] * tc, rel[1] - u[1] * tc, rel[2] - u[2] * tc);
      return { butt, top, palm, palmToShaft: off, u, floor: g.prsFloor(butt[0], butt[2]) }; };
  });
  const SH = !!process.env.SHOTS;
  // 1) walking staff: the planted butt stays pinned in the world while she glides; it is re-planted further on
  const walk = await G((on) => { const g = __G, o = g.PRIESTESS, P = g.P; g.PRSG.on = on; const x0 = o.hx - 14, z0 = o.hz; __heroAt(o.hx + 4, z0, -Math.PI / 2); __reset('chase', x0, z0); o.yaw = Math.PI / 2;
    let path = 0, slidePl = 0, prev = null, px = o.x, pz = o.z, minH = 9, maxH = -9, plFrames = 0, steps0 = 0, maxSlip = 0;
    __tick(240, (i) => { P.x += 2.2 / 60; P.y = g.hAt(P.x, P.z); const p = __pts(), S = o.sg, h = p.butt[1] - p.floor; path += Math.hypot(o.x - px, o.z - pz); px = o.x; pz = o.z;
      if (i > 30) { if (S && S.pl && prev && prev.pl) { slidePl += Math.hypot(p.butt[0] - prev.b[0], p.butt[2] - prev.b[2]); plFrames++; minH = Math.min(minH, h); maxH = Math.max(maxH, h); if (S.B) maxSlip = Math.max(maxSlip, Math.hypot(p.butt[0] - S.B[0], p.butt[1] - S.B[1], p.butt[2] - S.B[2])); }
        else if (!on && prev) { slidePl += Math.hypot(p.butt[0] - prev.b[0], p.butt[2] - prev.b[2]); plFrames++; minH = Math.min(minH, h); maxH = Math.max(maxH, h); } }
      prev = { b: p.butt, pl: S ? S.pl : 0 }; if (i === 30) { path = 0; steps0 = S ? S.steps : 0; } });
    const out = { path: +path.toFixed(2), slidePerM: +(slidePl / Math.max(path, 1e-3)).toFixed(3), plFrac: +(plFrames / 209).toFixed(2), steps: o.sg ? o.sg.steps - steps0 : 0, minH: +minH.toFixed(3), maxH: +maxH.toFixed(3), maxSlip: +maxSlip.toFixed(3), st: o.st };
    g.PRSG.on = 1; return out; }, 1);
  const walkOld = await G((on) => { const g = __G, o = g.PRIESTESS, P = g.P; g.PRSG.on = on; const x0 = o.hx - 14, z0 = o.hz; __heroAt(o.hx + 4, z0, -Math.PI / 2); __reset('chase', x0, z0); o.yaw = Math.PI / 2;
    let path = 0, slide = 0, prev = null, px = o.x, pz = o.z, minH = 9, maxH = -9;
    __tick(240, (i) => { P.x += 2.2 / 60; const p = __pts(), h = p.butt[1] - p.floor; if (i > 30) { path += Math.hypot(o.x - px, o.z - pz); if (prev) slide += Math.hypot(p.butt[0] - prev[0], p.butt[2] - prev[2]); minH = Math.min(minH, h); maxH = Math.max(maxH, h); } px = o.x; pz = o.z; prev = p.butt; });
    g.PRSG.on = 1; return { path: +path.toFixed(2), buttPerM: +(slide / Math.max(path, 1e-3)).toFixed(3), minH: +minH.toFixed(3), maxH: +maxH.toFixed(3) }; }, 0);
  log('gezerken asanın dibi yere basar ve dünyada sabit kalır (kayma < 0,03 m/m), gerektikçe yeniden basar',
    walk.path > 4 && walk.slidePerM < .03 && walk.maxSlip < .02 && walk.steps >= 2 && walk.plFrac > .6 && walk.minH > -.02 && walk.maxH < .03, JSON.stringify({ walk, old: walkOld }));
  log('eski katı asa: dip gövdeyle birlikte kayar, zemine gömülür ya da havada kalır (karşılaştırma)', walkOld.buttPerM > .8 && (walkOld.minH < -.02 || walkOld.minH > .05), JSON.stringify(walkOld));
  if (SH) { await G(() => { const g = __G, o = g.PRIESTESS, P = g.P; __heroAt(o.hx + 4, o.hz, -Math.PI / 2); __reset('chase', o.hx - 8, o.hz); o.yaw = Math.PI / 2; __tick(70, () => { P.x += 2.2 / 60; }); __cam(-2.0, 4.6, 1.3); }); await shot('prsgrip-walk', { wait: 300 }); }
  if (SH) await G(() => { __G.__lockCam = 0; });
  // 2) turning while walking: Kael circles her; the planted butt still doesn't skate
  const turn = await G(() => { const g = __G, o = g.PRIESTESS, P = g.P; __reset('chase'); __heroAt(o.hx + 9, o.hz, -Math.PI / 2); let a = 0, slide = 0, path = 0, prev = null, px = o.x, pz = o.z, n = 0;
    __tick(300, (i) => { a += .9 / 60; P.x = o.hx + Math.cos(a) * 9; P.z = o.hz + Math.sin(a) * 9; const p = __pts(), S = o.sg; path += Math.hypot(o.x - px, o.z - pz); px = o.x; pz = o.z;
      if (i > 30 && S && S.pl && prev && prev.pl) { slide += Math.hypot(p.butt[0] - prev.b[0], p.butt[2] - prev.b[2]); n++; } prev = { b: p.butt, pl: S ? S.pl : 0 }; });
    return { path: +path.toFixed(2), slidePerM: +(slide / Math.max(path, 1e-3)).toFixed(3), plFrames: n, steps: o.sg.steps }; });
  log('dönerken de dip kaymaz', turn.path > 2 && turn.slidePerM < .04 && turn.steps >= 1, JSON.stringify(turn));
  // 3) two-handed staff blows: the left palm stays on the shaft (< 3 cm) through windup + both blows; the arm isn't overstretched
  const two = await G((on) => { const g = __G, o = g.PRIESTESS, P = g.P; g.PRSG.on = on; __reset(); __heroAt(o.hx, o.hz + 3, Math.PI); o.yaw = 0; __tick(20); g.prsStart(o, 'staff');
    let worst = 0, n = 0, reach = 0, sum = 0; __tick(110, () => { P.hp = 5000; P.st = 'move'; const S = o.sg; if ((o.st === 'windup' || o.st === 'strike') && (!on || S.wl > .98)) { const p = __pts(); worst = Math.max(worst, p.palmToShaft); sum += p.palmToShaft; n++; if (g.PRSG.last && g.PRSG.last.ik) reach = Math.max(reach, g.PRSG.last.ik.reach); } if (o.st === 'recover') return false; });
    g.PRSG.on = 1; return { worst: +worst.toFixed(3), mean: +(sum / Math.max(n, 1)).toFixed(3), n, reach: +reach.toFixed(3), hits: o.hits }; }, 1);
  const twoOld = await G((on) => { const g = __G, o = g.PRIESTESS, P = g.P; g.PRSG.on = on; __reset(); __heroAt(o.hx, o.hz + 3, Math.PI); o.yaw = 0; __tick(20); g.prsStart(o, 'staff'); let sum = 0, n = 0;
    __tick(110, () => { P.hp = 5000; P.st = 'move'; if (o.st === 'windup' || o.st === 'strike') { sum += __pts().palmToShaft; n++; } if (o.st === 'recover') return false; }); g.PRSG.on = 1; return { mean: +(sum / Math.max(n, 1)).toFixed(3) }; }, 0);
  log('asa darbeleri iki elle: sol avuç sapta kalır (< 3 cm), kol aşırı gerilmez; eski hâlde sol el sapa hiç değmiyor',
    two.n > 40 && two.worst < .03 && two.reach < 1.0 && two.hits === 2 && twoOld.mean > .15, JSON.stringify({ two, old: twoOld }));
  if (SH) for (const on of [1, 0]) { await G((on) => { const g = __G, o = g.PRIESTESS; g.PRSG.on = on; __reset(); __heroAt(o.hx, o.hz + 3.4, Math.PI); o.yaw = 0; __tick(20); g.prsStart(o, 'staff'); __tick(34); __cam(-1.9, 4.4, 1.6); }, on); await shot('prsgrip-staff' + (on ? '' : '-old'), { wait: 300 }); await G(() => { __G.PRSG.on = 1; }); }
  // 4) venom bolt: two hands, the staff head turns towards Kael when it fires
  const bolt = await G(() => { const g = __G, o = g.PRIESTESS, P = g.P; __reset(); __heroAt(o.hx + 4, o.hz + 11, Math.PI); o.yaw = .35; __tick(20); g.prsStart(o, 'bolt'); let worst = 0, aim = 9, n = 0;
    __tick(120, () => { P.hp = 5000; const S = o.sg, p = __pts(); if ((o.st === 'windup' || o.st === 'strike') && S.wl > .98) { worst = Math.max(worst, p.palmToShaft); n++; }
      if (o.st === 'strike' && aim === 9) { const tx = P.x - p.butt[0], tz = P.z - p.butt[2], L = Math.hypot(tx, tz), h = Math.hypot(p.u[0], p.u[2]); aim = Math.acos((p.u[0] * tx + p.u[2] * tz) / (L * (h || 1))); } if (o.st === 'recover') return false; });
    return { worst: +worst.toFixed(3), n, aim: +aim.toFixed(2) }; });
  log('zehir küresi: iki elle tutar, asanın başı Kael\'e döner', bolt.n > 20 && bolt.worst < .03 && bolt.aim < .45, JSON.stringify(bolt));
  if (SH) { await G(() => { const g = __G, o = g.PRIESTESS; __reset(); __heroAt(o.hx + 4, o.hz + 11, Math.PI); o.yaw = .35; __tick(20); g.prsStart(o, 'bolt'); __tick(44); __cam(-2.2, 4.4, 1.6); }); await shot('prsgrip-bolt', { wait: 300 }); }
  // 5) prayer: staff upright, left hand above the right on the shaft
  const pray = await G(() => { const g = __G, o = g.PRIESTESS; __reset('dormant'); __heroAt(o.hx + 30, o.hz, 0); __tick(90); const p = __pts(); return { st: o.st, palm: +p.palmToShaft.toFixed(3), tilt: +Math.acos(p.u[1]).toFixed(2), above: +(p.palm[1] - g.PRIESTESS.R.def.WP[16][1]).toFixed(2) }; });
  log('duada asa dik, sol el sağın üstünde sapı tutar', pray.st === 'dormant' && pray.palm < .03 && pray.tilt < .2 && pray.above > .05, JSON.stringify(pray));
  if (SH) { await G(() => { const g = __G, o = g.PRIESTESS; __reset('dormant'); __tick(60); __cam(-2.6, 4.2, 1.5); }); await shot('prsgrip-pray', { wait: 300 }); }
  // 6) tail spin / death keep the staff rigid in the fist (no left-hand grip); the bolt test from s-priestess still fires from the gem
  const free = await G(() => { const g = __G, o = g.PRIESTESS; __reset(); __heroAt(o.hx, o.hz + 3.5, Math.PI); o.yaw = 0; __tick(30); g.prsStart(o, 'tail'); __tick(60); const wl = o.sg.wl, mode = g.prsMode(o), loc = o.q.rot[16];
    const tip = g.prsStaffTip(o), d = o.R.def, gem = g.r3v(d.WR[16], [.04, 1.03, .15]); return { mode, wl: +wl.toFixed(2), ident: +Math.abs(loc[0] + loc[4] + loc[8] - 3).toFixed(3), tipGem: +Math.hypot(tip[0] - (d.WP[16][0] + gem[0] * o.sc), tip[1] - (d.WP[16][1] + gem[1] * o.sc), tip[2] - (d.WP[16][2] + gem[2] * o.sc)).toFixed(3) }; });
  // 6b) rigid modes never push the (longer) staff into the ground: stagger, death, tail spin
  const ground = await G(() => { const g = __G, o = g.PRIESTESS; let minH = 9; for (const run of ['stagger', 'tail', 'dead']) { __reset(); __heroAt(o.hx, o.hz + 3.5, Math.PI); o.yaw = 0; __tick(30);
      if (run === 'tail') g.prsStart(o, 'tail'); else { o.st = run; o.t = 0; } __tick(run === 'dead' ? 150 : 90, () => { if (o.st === 'gone') return false; const p = __pts(); minH = Math.min(minH, p.butt[1] - p.floor); }); o.dead = 0; }
    return { minH: +minH.toFixed(3) }; });
  log('sendeleme, ölüm, kuyruk dönüşü: asanın dibi zemine girmez', ground.minH > -.03, JSON.stringify(ground));
  log('kuyruk dönüşünde asa yumrukta sabit, sol el serbest; küre asa başındaki taştan çıkar', free.mode === 'free' && free.wl < .1 && free.ident < .02 && free.tipGem < .06, JSON.stringify(free));
  // 7) cost
  const cost = await G(() => { const g = __G, o = g.PRIESTESS, P = g.P; __reset(); __heroAt(o.hx + 6, o.hz, -Math.PI / 2); const t0 = performance.now(); for (let i = 0; i < 600; i++) g.prsPose(o, 1 / 60, i / 60); const a = (performance.now() - t0) / 600;
    g.PRSG.on = 0; const t1 = performance.now(); for (let i = 0; i < 600; i++) g.prsPose(o, 1 / 60, i / 60); const b = (performance.now() - t1) / 600; g.PRSG.on = 1; return { ms: +a.toFixed(4), off: +b.toFixed(4) }; });
  log('maliyet: asa + el IK kare başına < 0,1 ms ek', cost.ms - cost.off < .1, JSON.stringify(cost));
};
