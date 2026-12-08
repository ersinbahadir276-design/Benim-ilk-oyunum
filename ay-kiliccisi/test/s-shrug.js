// node test/harness.js test/s-shrug.js -> run 69: the sheathe/draw shrug of the right collarbone (src/49o-sheathe.js) is undone
// every frame. Before, applyPose never rewrote the collarbone, so the shrug written by sheaArm stayed in SK.R: after the first
// sheathe Kael's right shoulder sat 27° raised for the rest of the game. Checks: the shrug still happens while the arm reaches
// over the head; at rest after 1..4 shot cycles the collarbone and the shoulder joint are back where they were before any shot;
// the left collarbone (BOWH drop) too; the shrug never exceeds SHEA.shrugMax (no compounding); the sword hand still reaches
// its targets (IK error); a shot cut during the sheathe leaves no shrug behind; SHEA.on=0 leaves the collarbone alone.
module.exports = async ({ G, log }) => {
  const r = await G(() => {
    const g = __G, P = g.P, S = g.SK, H = g.HB, SH = g.SHEA, DT = 1 / 60, o = {};
    g.GT.paused = true; window.__noAutoQ = 1;
    const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const draw = () => { for (const ob of [g.swordSkin.o, g.swordSkin.og]) if (ob) { ob.M = g.PM; ob.vis = true; } g.skinAll(); g.drawBowDraw(); g.drawSheath(); g.drawScabbard(); };
    const step = () => { g.GT.time += DT; g.step(DT); draw(); };
    const sim = (s) => { for (let i = 0; i < Math.round(s / DT); i++) step(); };
    const fresh = () => { g.SYS.craft = { quiver: 1 }; g.tp(30, 420); Object.assign(P, { st: 'move', t: 0, yaw: 0, alive: true, sta: 100, vx: 0, vz: 0, lock: null, shOff: 0 }); g.CAM.yaw = 0; g.IN.mx = 0; g.IN.mz = 0;
      for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - P.x, a.z - P.z) < 60) { a.x += 400; a.hx = a.x; }
      SH.mode = 'hand'; SH.ph = null; SH.idle = 0; sim(1.5); };
    const CR = H.rightShoulder !== undefined ? H.rightShoulder : S.par[H.rightUpperArm], CL = H.leftShoulder !== undefined ? H.leftShoulder : S.par[H.leftUpperArm];
    const ang = (a, b) => { let tr = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) tr += a[i * 3 + j] * b[i * 3 + j]; return Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))) * 57.2958; };
    const cp = (m) => Array.from(m);
    fresh();
    // the shoulder joint in the chest's frame (the idle clip moves the chest itself, so model space would drift with its phase)
    const shC = () => { const R = S.GR[H.chest], d = [0, 1, 2].map((i) => S.GP[H.rightUpperArm][i] - S.GP[H.chest][i]); return [0, 1, 2].map((j) => R[j] * d[0] + R[3 + j] * d[1] + R[6 + j] * d[2]); };
    // natural drift of the left collarbone without any shot (other passes nudge it)
    { const a = cp(S.R[CL]); sim(SH.linger + SH.tDr + 1); o.lNat = +ang(S.R[CL], a).toFixed(3); }
    const r0 = cp(S.R[CR]), l0 = cp(S.R[CL]), sh0 = shC();
    o.cyc = []; let maxShrug = 0, reach = 0;
    for (let c = 0; c < 4; c++) { P.bowCd = 0; g.useBow();
      while (P.st === 'shoot') { step(); maxShrug = Math.max(maxShrug, ang(S.R[CR], r0)); const a = SH.arm; if (a && a.w > .999) reach = Math.max(reach, D(S.GP[H.rightHand], a.T)); }
      sim(SH.linger + SH.tDr + 1);
      // the draw itself also shrugs: measure through it as well
      o.cyc.push({ r: +ang(S.R[CR], r0).toFixed(3), l: +ang(S.R[CL], l0).toFixed(3), sh: +D(shC(), sh0).toFixed(4), mode: SH.mode }); }
    o.maxShrug = +maxShrug.toFixed(2); o.reach = +reach.toFixed(4); o.shrugMax = +(SH.shrugMax * 57.2958).toFixed(2);
    // a shot cut in the middle of the sheathe (over the head)
    fresh(); const r1 = cp(S.R[CR]); P.bowCd = 0; g.useBow(); let mid = 0; for (let i = 0; i < 40 && P.st === 'shoot'; i++) { step(); mid = Math.max(mid, ang(S.R[CR], r1)); }
    P.st = 'hurt'; P.t = 0; step(); P.st = 'move'; sim(.5); o.cutMid = +mid.toFixed(2); o.cut = +ang(S.R[CR], r1).toFixed(3);
    // SHEA.on = 0: no shrug at all
    fresh(); SH.on = 0; const r2 = cp(S.R[CR]); let off = 0; P.bowCd = 0; g.useBow(); while (P.st === 'shoot') { step(); off = Math.max(off, ang(S.R[CR], r2)); } sim(1); SH.on = 1; o.off = +off.toFixed(3);
    return o;
  });
  console.log(JSON.stringify(r));
  log('the shrug still lifts the right collarbone while the arm reaches over the head', r.maxShrug > 5, r.maxShrug + '°');
  log('the shrug never exceeds SHEA.shrugMax (no compounding)', r.maxShrug <= r.shrugMax + .5, r.maxShrug + '° ≤ ' + r.shrugMax + '°');
  log('right collarbone back at rest after each of 4 shot cycles', r.cyc.every((c) => c.r < .3), r.cyc.map((c) => c.r).join(' / ') + '°');
  log('right shoulder joint back in place in the chest frame after each cycle', r.cyc.every((c) => c.sh < .003), r.cyc.map((c) => (c.sh * 100).toFixed(2)).join(' / ') + ' cm');
  // the left collarbone is also moved by an upper-body clip (CLIP_UPB), ~1° in the same time without any shot: only a leak is caught
  log('left collarbone (BOWH drop) not left dropped after each cycle (clip sway ~' + r.lNat + '° without shots)', r.cyc.every((c) => c.l < 3), r.cyc.map((c) => c.l).join(' / ') + '°');
  log('the sword is back in the hand after each cycle', r.cyc.every((c) => c.mode === 'hand'));
  log('the sword hand still reaches its IK targets', r.reach < .01, (r.reach * 100).toFixed(2) + ' cm');
  log('a shot cut mid-sheathe leaves no shrug behind', r.cutMid > 1 && r.cut < .3, 'mid ' + r.cutMid + '°, after ' + r.cut + '°');
  log('SHEA.on=0: the collarbone is left alone', r.off < .3, r.off + '°');
};
