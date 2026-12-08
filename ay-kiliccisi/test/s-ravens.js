// node test/harness.js test/s-ravens.js -> run 72: raven flocks (feature 4). SHOTS=1 also writes look-dev screenshots.
module.exports = async ({ G, log, shot, page }) => {
  const r = await G(() => {
    const g = __G, P = g.P, IN = g.IN, GT = g.GT, DT = 1 / 60, o = {};
    GT.paused = true; window.__noAutoQ = 1;
    const clearIn = () => { Object.assign(IN, { mx: 0, mz: 0, kx: 0, kz: 0, wx: 0, wz: 0, atkHeld: false, blockHeld: false }); P.sprintHeld = false; P.crouch = false; P.lock = null; };
    const sim = (s, f) => { for (let i = 0; i < Math.round(s / DT); i++) { GT.time += DT; g.step(DT); if (f) f(i * DT); } };
    const far = (x, z, r = 90) => { for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - x, a.z - z) < r) { a.x += 500; a.hx = a.x; } };
    const fl = g.RFLOCKS.slice().sort((a, b) => Math.hypot(a.cx - P.x, a.cz - P.z) - Math.hypot(b.cx - P.x, b.cz - P.z))[0];
    const home = fl.home.slice(), H = g.hAt;
    o.n = g.RAVENS.length; o.nf = g.RFLOCKS.length; o.size = fl.m.length;
    const toe = (b) => { const p = g.ravenPose(b); return Math.min(...[1, -1].map((s) => { const M = p[0], q = [s * .03, -.162, .012]; return M[1] * q[0] + M[5] * q[1] + M[9] * q[2] + M[13] - H(M[12], M[14]); })); };
    const stand = (dist, ang = 0) => { clearIn(); g.tp(home[0] + Math.sin(ang) * dist, home[1] + Math.cos(ang) * dist); P.yaw = ang + Math.PI; Object.assign(P, { st: 'move', t: 0, alive: true, vx: 0, vz: 0, atk: null, heavy: null }); far(home[0], home[1]); };
    const grounded = () => fl.m.every((b) => b.st === 'ground');
    // 1) at rest, 45 m away: grounded, feet on the ground, wings folded, pecking
    stand(45); sim(3);
    let hpMax = 0, spanG = 0; sim(3, () => { for (const b of fl.m) { hpMax = Math.max(hpMax, b.hp); spanG = Math.max(spanG, g.ravenSpan(b)); } });
    o.rest = { grounded: grounded(), toe: fl.m.filter((b) => !(b.hopT > 0)).map(toe), hpMax, spanG };
    // 2) crouched creep to 8 m: no flush
    stand(20); P.crouch = true; sim(.5); const crouchR = g.ravenAlertR();
    const minB = () => Math.min(...fl.m.map((b) => Math.hypot(b.x - P.x, b.z - P.z)));
    for (let d = 20; d >= 4 && minB() > crouchR + 1; d -= .02) { g.tp(home[0], home[1] + d); P.crouch = true; sim(DT); }
    const creepD = minB();
    o.creep = { grounded: grounded(), crouchR, creepD, flushes: fl.flushes || 0 };
    // 3) stand up and walk in: flush, take-off order, airborne
    P.crouch = false; let t0 = null, tAll = null, tFly = null, spanMin = 9, spanMax = 0, altMin = 1e9, rollMax = 0, below = 0, t = 0;
    sim(4, (tt) => { t = tt; if (t0 === null && fl.st === 'fly') t0 = tt; if (tAll === null && fl.m.every((b) => b.y - H(b.x, b.z) > .3)) tAll = tt; if (tFly === null && fl.m.every((b) => b.st === 'fly')) tFly = tt; });
    sim(4, () => { for (const b of fl.m) { const sp = g.ravenSpan(b); spanMin = Math.min(spanMin, sp); spanMax = Math.max(spanMax, sp); altMin = Math.min(altMin, b.y - H(b.x, b.z)); rollMax = Math.max(rollMax, Math.abs(b.roll)); if (b.y < H(b.x, b.z)) below++; } });
    o.flush = { t0, tAll, tFly, spanMin, spanMax, altMin, rollMax, below, flushes: fl.flushes };
    // 4) Kael stays where he is: the flock lands somewhere else, clear of him; touch-down is slow and on the ground
    let tLand = null, vTd = 0; const prevSt = fl.m.map((b) => b.st);
    sim(30, (tt) => { fl.m.forEach((b, i) => { if (prevSt[i] !== 'ground' && b.st === 'ground') vTd = Math.max(vTd, b.lastV || 0); b.lastV = b.v; prevSt[i] = b.st; }); if (tLand === null && grounded()) tLand = tt; });
    o.land = { tLand, dK: Math.hypot(fl.cx - P.x, fl.cz - P.z), aR: g.ravenAlertR(), toe: fl.m.map(toe), vTd, spread: Math.max(...fl.m.map((b) => Math.hypot(b.x - fl.cx, b.z - fl.cz))) };
    // 5) Kael leaves: the next flight ends back home
    stand(200); g.ravenFlush(fl, fl.cx + 5, fl.cz); let tHome = null;
    sim(30, (tt) => { if (tHome === null && grounded()) tHome = tt; });
    o.home = { tHome, d: Math.hypot(fl.cx - home[0], fl.cz - home[1]) };
    // 6) sword swing from 20 m (outside the walking alert radius of 15 m)
    stand(20); sim(.5); const f0 = fl.flushes; g.startLight(0); sim(.6); o.swing = { flushed: fl.flushes > f0, st: fl.st };
    stand(200); g.ravenFlush(fl, fl.cx + 5, fl.cz); sim(30);
    // 7) an arrow lands among them (Kael out of range)
    const f1 = fl.flushes; const nA = g.ravenNoise(fl.cx + 3, fl.cz); o.arrow = { n: nA, flushed: fl.flushes > f1 }; sim(30);
    // 8) a wolf walks up
    const w = g.wolves.find((x) => !x.dead && !x.tame); const f2 = fl.flushes;
    if (w) { w.x = fl.cx + 5; w.z = fl.cz; w.y = H(w.x, w.z); w.st = 'idle'; sim(.3); }
    o.wolf = { flushed: fl.flushes > f2 }; if (w) { w.x += 600; w.hx = w.x; }
    sim(30);
    // 9) scavenging: a carcass 60 m off -> the flock goes to it and pecks beside it
    const d = g.DEERS.find((x) => !x.dead); const cx = fl.home[0] + 60, cz = fl.home[1];
    d.x = cx; d.z = cz; d.y = H(cx, cz); d.herd.hx = cx + 300; g.deerKill(d, null); d.x = cx; d.z = cz; d.y = H(cx, cz);
    let tCar = null; sim(40, (tt) => { d.x = cx; d.z = cz; if (tCar === null && grounded() && Math.hypot(fl.cx - cx, fl.cz - cz) < 3) tCar = tt; });
    o.scav = { tCar, d: Math.hypot(fl.cx - cx, fl.cz - cz), near: fl.m.filter((b) => Math.hypot(b.x - cx, b.z - cz) < 2.5).length, car: !!fl.car };
    // 10) draw: the slots near the camera are filled and the cost is small
    stand(12, 1.2); sim(.1); fl.st = 'ground'; for (const b of fl.m) { b.st = 'ground'; } g.CAM.tx = fl.cx; g.CAM.tz = fl.cz;
    let tt0 = performance.now(); for (let i = 0; i < 200; i++) { g.updateRavens(DT); g.drawRavens(); } o.ms = (performance.now() - tt0) / 200;
    o.vis = g.rslots.filter((s) => s.o.vis).length;
    o.err = null; return o;
  });
  console.log(JSON.stringify(r));
  log('ravens spawn: flocks of 4-7', r.n >= 20 && r.nf >= 5 && r.size >= 4 && r.size <= 7, r.n + ' ravens, ' + r.nf + ' flocks');
  log('at rest the flock stays on the ground', r.rest.grounded);
  log('feet on the ground when not hopping (toe height within 2.5 cm)', r.rest.toe.every((x) => Math.abs(x) < .025), r.rest.toe.map((x) => (x * 100).toFixed(1)).join(' ') + ' cm');
  log('wings folded on the ground (span < 0.32 m)', r.rest.spanG < .32, r.rest.spanG.toFixed(2) + ' m');
  log('they peck (head down > 0.5 rad)', r.rest.hpMax > .5, r.rest.hpMax.toFixed(2));
  log('a crouched creep to 1 m outside the crouch radius does not flush them', r.creep.grounded && r.creep.flushes === 0, 'nearest bird ' + r.creep.creepD.toFixed(1) + ' m, crouch radius ' + r.creep.crouchR.toFixed(1) + ' m');
  log('standing up there flushes the flock at once', r.flush.t0 !== null && r.flush.t0 < .3, r.flush.t0);
  log('they take off one by one: all off the ground within 1 s, all climbing clear (> 3 m) within 2 s', r.flush.tAll !== null && r.flush.tAll > .05 && r.flush.tAll < 1 && r.flush.tFly !== null && r.flush.tFly < 2, r.flush.tAll + ' / ' + r.flush.tFly + ' s');
  log('wings spread in flight (span > 0.9 m) and flapping (span varies > 0.12 m)', r.flush.spanMax > .9 && r.flush.spanMax - r.flush.spanMin > .12, r.flush.spanMin.toFixed(2) + '–' + r.flush.spanMax.toFixed(2) + ' m');
  log('they circle well above the ground (lowest > 6 m, 4-8 s after the flush)', r.flush.altMin > 6 && r.flush.below === 0, r.flush.altMin.toFixed(1) + ' m');
  log('they bank into the turns (|roll| > 0.15)', r.flush.rollMax > .15, r.flush.rollMax.toFixed(2));
  log('with Kael still there they land elsewhere within 30 s, clear of him', r.land.tLand !== null && r.land.dK > r.land.aR + 5, 'after ' + (r.land.tLand && r.land.tLand.toFixed(1)) + ' s, ' + r.land.dK.toFixed(0) + ' m from Kael');
  log('touch-down is slow (< 2.5 m/s) and the feet are on the ground', r.land.vTd < 2.5 && r.land.toe.every((x) => Math.abs(x) < .025), r.land.vTd.toFixed(2) + ' m/s; ' + r.land.toe.map((x) => (x * 100).toFixed(1)).join(' '));
  log('they land together (within 5.5 m of the flock spot)', r.land.spread < 5.5, r.land.spread.toFixed(1) + ' m');
  log('once Kael has gone they come back home', r.home.tHome !== null && r.home.d < 1, r.home.tHome + ' s, ' + r.home.d.toFixed(1) + ' m');
  log('a sword swing at 20 m flushes them', r.swing.flushed);
  log('an arrow landing among them flushes them', r.arrow.flushed);
  log('a wolf 5 m away flushes them', r.wolf.flushed);
  log('scavengers: the flock flies to a carcass 60 m off and pecks beside it', r.scav.tCar !== null && r.scav.near >= 3, r.scav.tCar + ' s, ' + r.scav.near + ' birds within 2.5 m');
  log('drawn when near (slots used)', r.vis >= r.size, r.vis + ' visible');
  log('update + draw cost < 1 ms per frame', r.ms < 1, r.ms.toFixed(3) + ' ms');
  if (process.env.SHOTS) {
    const near = () => { const g = __G; return g.RFLOCKS.slice().sort((a, b) => Math.hypot(a.cx - g.P.x, a.cz - g.P.z) - Math.hypot(b.cx - g.P.x, b.cz - g.P.z))[0]; };
    // close-up on the ground (grass off so the 30 cm birds are not hidden), Kael crouched 9 m off so they stay
    await G((near) => { const g = __G, fl = eval(near)(); g.foxGrass(0); g.tp(fl.cx + 9, fl.cz); g.P.crouch = true; g.GT.tod = .35;
      for (const b of fl.m) { b.st = 'ground'; b.y = g.hAt(b.x, b.z); } fl.st = 'ground';
      g.__lockCam = 1; g.CAM.yaw = -Math.PI / 2 + .5; g.CAM.dist = 2.2; g.CAM.pitch = .12; g.CAM.tx = fl.cx; g.CAM.tz = fl.cz; g.CAM.ty = g.hAt(fl.cx, fl.cz) + .25; g.GT.paused = false; }, near.toString());
    await shot('raven-ground', { wait: 1500 });
    await G((near) => { const g = __G, fl = eval(near)(); g.ravenFlush(fl, g.P.x, g.P.z); }, near.toString());
    await shot('raven-takeoff', { wait: 450 });
    await G(() => { __G.GT.paused = true; __G.__lockCam = 0; });
  }
};
