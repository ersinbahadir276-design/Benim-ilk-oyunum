// Hero animation layer (src/32-anim.js): terrain foot IK, gait detail, turn banking, idle weight shift
module.exports = async ({ G, log, shot }) => {
  const r = await G(() => {
    const g = __G, P = g.P, IN = g.IN, A = g.ANIM, DT = 1 / 60; g.GT.paused = true;
    const sim = (s, f) => { for (let i = 0; i < Math.round(s / DT); i++) { g.GT.time += DT; g.step(DT); if (f) f(); } };
    const far = (x, z) => { for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (Math.hypot(a.x - x, a.z - z) < 80) { a.x += 500; a.hx = a.x; } };
    const fresh = (x, z, yaw = 0) => { g.tp(x, z); far(x, z); Object.assign(P, { st: 'move', t: 0, hp: 9999, sta: 100, guard: 100, inv: 99, alive: true, air: false, yaw, vx: 0, vz: 0 }); P.rag.ang = 0; IN.mx = IN.mz = 0; g.CAM.yaw = yaw; };
    const nanFree = () => { for (const v of g.SK.A) if (!Number.isFinite(v)) return false; return true; };
    const grad = (x, z) => { const e = .5; return Math.hypot(g.hAt(x + e, z) - g.hAt(x - e, z), g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e); };
    const o = {};
    // a gentle flat spot and the steepest dry, walkable slope near the start (no trees/water assumed off-path)
    let flat = null, slope = null;
    for (let x = -600; x <= 600; x += 6) for (let z = -600; z <= 600; z += 6) { if (g.depthAt && g.depthAt(x, z) > 0) continue; const s = grad(x, z), s2 = grad(x + 3, z + 3);
      if (s < .01 && !flat) flat = [x, z];
      if (s > .2 && s < .45 && Math.abs(s - s2) < .1 && (!slope || s > slope[2])) slope = [x, z, s]; }
    o.spots = { flat, slope: slope && slope.map((v) => +v.toFixed(2)) };
    const feetErr = (s) => { let m = 0; sim(s, () => { const e = P.anim.err; m = Math.max(m, Math.abs(e[0]), Math.abs(e[1])); }); return +m.toFixed(3); };
    // raw (no-IK) sole error: ankle above rest height relative to the terrain under it
    const rawErr = () => { const H = g.HB, B = g.X.dbg.PLD.bones; let m = 0; for (const s of ['left', 'right']) { const F = H[s + 'Foot'], p = g.mpt(g.PM, g.SK.GP[F]); m = Math.max(m, Math.abs(p[1] - B[F].r[1] - g.hAt(p[0], p[2]))); } return +m.toFixed(3); };
    // 1) flat ground: IK on, nothing to correct
    fresh(flat[0], flat[1]); A.ik = 1; sim(1.2); o.flat = { err: feetErr(.8), drop: +P.anim.drop.toFixed(3), w: +P.anim.ikW.toFixed(2) };
    // 2) slope, standing: compare without and with IK, for two facings (across and along the slope)
    o.slope = [];
    for (const yaw of [0, Math.PI / 2]) { fresh(slope[0], slope[1], yaw); A.ik = 0; sim(1.2); const off = rawErr(); A.ik = 1; P.anim.ikW = 0; sim(1.2); const on = feetErr(.6); o.slope.push({ yaw: +yaw.toFixed(2), off, on, drop: +P.anim.drop.toFixed(3), nan: nanFree() }); }
    // 3) walking across the slope: stance foot never sinks far into the ground
    const walkPen = (ik) => { fresh(slope[0], slope[1], 0); A.ik = ik; sim(1); let pen = 0; IN.mz = .6; sim(2.5, () => { const H = g.HB, B = g.X.dbg.PLD.bones; for (const sd of ['left', 'right']) { const F = H[sd + 'Foot'], p = g.mpt(g.PM, g.SK.GP[F]); pen = Math.min(pen, p[1] - B[F].r[1] - g.hAt(p[0], p[2])); } }); IN.mz = 0; A.ik = 1; return +pen.toFixed(3); };
    o.walk = { off: walkPen(0), on: walkPen(1), nan: nanFree() };
    // 4) gait detail on flat ground: pelvis yaw swings, toes push off, head stays steadier than the chest
    fresh(flat[0], flat[1]); let pYmin = 9, pYmax = -9, toe = 0, chY = 0, head = 0; IN.mz = 1; sim(.6); sim(2, () => { const q = P.ps; pYmin = Math.min(pYmin, q.pY); pYmax = Math.max(pYmax, q.pY); toe = Math.max(toe, q.LfX, q.RfX); chY = Math.max(chY, Math.abs(q.pY + q.spY + q.chY)); head = Math.max(head, Math.abs(q.pY + q.spY + q.chY + q.hdY)); }); IN.mz = 0;
    o.gait = { pY: +(pYmax - pYmin).toFixed(3), toe: +toe.toFixed(3), torsoYaw: +chY.toFixed(3), headYaw: +head.toFixed(3) };
    // 5) running in a circle (turning left): the body leans into the turn
    fresh(flat[0], flat[1]); let a = 0, bank = 0, yr = 0, k = 0; sim(.1); sim(2.5, () => { a += DT * 1.6; IN.mx = -Math.sin(a); IN.mz = Math.cos(a); if (g.GT.time > 0) { bank += P.ps.spZ; yr += P.anim.yr; k++; } }); IN.mx = IN.mz = 0;
    o.turn = { bank: +(bank / k).toFixed(3), yr: +(yr / k).toFixed(2) };
    // 6) idle: slow weight shift between the legs + breathing
    fresh(flat[0], flat[1]); let zmin = 9, zmax = -9, kL = 0, kR = 0; sim(14, () => { const q = P.ps; zmin = Math.min(zmin, q.pZ); zmax = Math.max(zmax, q.pZ); kL = Math.max(kL, q.Lkn); kR = Math.max(kR, q.Rkn); });
    o.idle = { pZ: +(zmax - zmin).toFixed(3), kL: +kL.toFixed(2), kR: +kR.toFixed(2), nan: nanFree() };
    // 7) IK switches itself off in the air
    fresh(flat[0], flat[1]); g.press('jump'); sim(.25); o.air = { air: P.air, w: +P.anim.ikW.toFixed(2) }; sim(1.5);
    g.tp(slope[0], slope[1]); P.yaw = Math.PI / 2; g.CAM.yaw = Math.PI / 2 + 2.6; sim(1);
    return o;
  });
  log('yer: düz ve eğimli nokta bulundu', r.spots.flat && r.spots.slope, JSON.stringify(r.spots));
  log('ayak IK: düz zeminde ayaklar yerde, kalça inmiyor', r.flat.err < .03 && Math.abs(r.flat.drop) < .02 && r.flat.w > .95, JSON.stringify(r.flat));
  for (const s of r.slope) log(`ayak IK: eğimde ayaklar yere basıyor (yön ${s.yaw})`, s.on < .035 && s.nan && (s.off < .05 || s.on < s.off * .6), JSON.stringify(s));
  log('ayak IK: eğimde yürürken basan ayak yere gömülmüyor', r.walk.on > -.05 && r.walk.on > r.walk.off * .6 && r.walk.nan, JSON.stringify(r.walk));
  log('yürüyüş: leğen dönüyor, parmak ucu itiyor, baş gövdeden sakin', r.gait.pY > .08 && r.gait.toe > .15 && r.gait.headYaw < r.gait.torsoYaw * .6, JSON.stringify(r.gait));
  log('dönüş: vücut dönüş yönüne yatıyor', r.turn.yr > .5 && r.turn.bank < -.03, JSON.stringify(r.turn));
  log('bekleme: ağırlık bacaktan bacağa geçiyor', r.idle.pZ > .03 && r.idle.kL > .08 && r.idle.kR > .08 && r.idle.nan, JSON.stringify(r.idle));
  log('havada IK kapanıyor', r.air.air && r.air.w < .3, JSON.stringify(r.air));
  await G(() => { __G.GT.paused = false; }); await shot('anim-slope', { wait: 900 });
};
