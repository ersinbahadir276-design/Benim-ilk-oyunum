// node test/harness.js test/s-bowdraw.js -> the bow draw cycle (src/49m-bowdraw.js, run 65): Kael takes an arrow from the
// crafted hip quiver (or over the shoulder without it), nocks it, draws to the face with the torso side-on, the string follows
// the nock, the arrow is launched from where it is drawn, and the hand path never jumps. Look-dev: test/s-bowdrawshots.js.
module.exports = async ({ G, log }) => {
  const r = await G(() => {
    const g = __G, P = g.P, B = g.BOWD, H = g.HB, S = g.SK, DT = 1 / 60, o = {};
    g.GT.paused = true; window.__noAutoQ = 1;
    const step = () => { g.GT.time += DT; g.step(DT); };
    const sim = (s) => { for (let i = 0; i < Math.round(s / DT); i++) step(); };
    const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    // run 67: the sword starts on the back (as for a follow-up shot), so the shot starts at once; the sheathe lead-in of a
    // first shot has its own test (s-sheathe.js)
    const fresh = (craft) => { if (g.SHEA) { g.SHEA.mode = 'back'; g.SHEA.ph = null; g.SHEA.idle = -1e9; } g.SYS.craft = craft; g.tp(30, 420); Object.assign(P, { st: 'move', t: 0, yaw: 0, alive: true, sta: 100, vx: 0, vz: 0, lock: null }); g.CAM.yaw = 0; g.IN.mx = 0; g.IN.mz = 0;
      for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - P.x, a.z - P.z) < 60) { a.x += 400; a.hx = a.x; } sim(1); };
    const cycle = (craft) => { fresh(craft); const c = { grabD: 9, arrowShown: 0, arrowAfter: 0, jump: 0, nan: false, src: null }; let prev = null, launched = null; const n0 = g.ARROWS ? g.ARROWS.filter((a) => a.on).length : 0;
      P.bowCd = 0; g.useBow(); const before = new Set((g.ARROWS || []).filter((a) => a.on));
      while (P.st === 'shoot') { const tipPrev = B.tip && B.tip.slice(); step(); const st = B.st; if (!st) continue; c.src = st.src; const t = P.t, rh = S.GP[H.rightHand];
        if (prev && t > .05) c.jump = Math.max(c.jump, D(prev, rh)); prev = rh.slice(); // the first 3 frames are the base pose's own blend into 'shoot'
        if (!rh.every(isFinite) || !st.O.every(isFinite)) c.nan = true;
        g.drawBowDraw(); if (B.arrow && B.arrow.vis) { if (t < B.rel) c.arrowShown = 1; else c.arrowAfter = 1; }
        if (t >= B.tReach - .001 && t < B.tGrab) { const sp = g.bdSource(g.PM); c.grabD = Math.min(c.grabD, D(rh, [sp.g[0] + sp.u[0] * .05, sp.g[1] + sp.u[1] * .05, sp.g[2] + sp.u[2] * .05])); c.grabY = +(sp.g[1]).toFixed(3); }
        if (t >= B.tDraw && t < B.rel) { // full draw
          c.draw = B.last.draw;
          const dot = st.ad ? st.ad[0] * st.dir[0] + st.ad[1] * st.dir[1] + st.ad[2] * st.dir[2] : 0; c.arrowAim = +dot.toFixed(4);
          c.stringAtNock = +D(st.sm, st.nock).toFixed(4);
          // the bow grip on the aim line from the anchor
          // the bow grip next to the arrow shaft (the arrow rests on the bow hand)
          const A = st.nock, a = st.ad, v = [st.grip[0] - A[0], st.grip[1] - A[1], st.grip[2] - A[2]], k = v[0] * a[0] + v[1] * a[1] + v[2] * a[2]; c.gripOff = +D(st.grip, [A[0] + a[0] * k, A[1] + a[1] * k, A[2] + a[2] * k]).toFixed(3);
          const L = S.GP[H.leftUpperArm], R = S.GP[H.rightUpperArm]; c.turnDeg = +(Math.atan2(L[2] - R[2], L[0] - R[0]) * 180 / Math.PI).toFixed(1);
          const hR = S.GR[H.head]; c.headFwd = +hR[8].toFixed(3); // head's forward (z) axis, z component
          c.tipW = tipPrev; }
        if (!launched) { const nw = (g.ARROWS || []).find((a) => a.on && !before.has(a)); if (nw) { launched = { x: nw.x, y: nw.y, z: nw.z, vx: nw.vx, vy: nw.vy, vz: nw.vz }; c.launchT = +t.toFixed(3); c.launchFromTip = c.tipW ? +D([nw.x - nw.vx * DT, nw.y - (nw.vy + 9.8 * DT) * DT, nw.z - nw.vz * DT], c.tipW).toFixed(3) : -1; } }
      }
      c.jump = +c.jump.toFixed(3); c.grabD = +c.grabD.toFixed(3); c.launched = !!launched; sim(.3); c.wAfter = B.w; g.drawBowDraw(); c.bowHidden = !B.ob || !B.ob.vis || !!(g.bowhOn && g.bowhOn() && B.F && (() => { const f = g.bhFrame(); return Math.hypot(B.F.O[0] - f.O[0], B.F.O[1] - f.O[1], B.F.O[2] - f.O[2]) < 1e-6; })()); return c; };
    o.q = cycle({ quiver: 1 });
    o.back = cycle({});
    // interrupted mid-draw (hit): the arms fade out instead of snapping
    fresh({ quiver: 1 }); P.bowCd = 0; g.useBow(); while (P.t < .3) step(); let prev = S.GP[H.rightHand].slice(), jmp = 0; P.st = 'hurt'; P.t = 0; for (let i = 0; i < 12; i++) { step(); jmp = Math.max(jmp, D(prev, S.GP[H.rightHand])); prev = S.GP[H.rightHand].slice(); } o.cutJump = +jmp.toFixed(3); P.st = 'move'; sim(.5);
    // BOWD.on=0: the old shot (fixed launch point, static bow)
    B.on = 0; fresh({ quiver: 1 }); const bef = new Set(g.ARROWS.filter((a) => a.on)); P.bowCd = 0; g.useBow(); let nw = null, at = null; while (P.st === 'shoot') { step(); if (!nw) { nw = g.ARROWS.find((a) => a.on && !bef.has(a)); if (nw) at = [nw.x - nw.vx * DT, nw.z - nw.vz * DT]; } } o.offLaunch = at ? +Math.hypot(at[0] - (P.x + Math.sin(P.yaw) * .5), at[1] - (P.z + Math.cos(P.yaw) * .5)).toFixed(3) : -1; o.offEnd = +P.t.toFixed(3); o.offSt = B.st; B.on = 1;
    // a shot still hits: a wolf 15 m in front
    const w = g.wolves.find((x) => !x.dead && !x.boss && !x.tame); g.tp(w.x, w.z + 15); Object.assign(P, { st: 'move', yaw: Math.PI, sta: 100, lock: w }); g.CAM.yaw = Math.PI; w.st = 'idle'; const wh = w.hp; P.bowCd = 0; g.useBow(); sim(1.5); o.wolfDmg = wh - w.hp; P.lock = null;
    // cost
    fresh({ quiver: 1 }); P.bowCd = 0; g.useBow(); while (P.t < .3) step(); const t0 = performance.now(); for (let i = 0; i < 300; i++) g.bowDraw(g.PM, 0); o.ms = +((performance.now() - t0) / 300).toFixed(4);
    return o; });
  const q = r.q, b = r.back;
  log('quiver: the hand reaches the arrows in the hip quiver', q.src === 'quiver' && q.grabD < .06, JSON.stringify({ grabD: q.grabD, grabY: q.grabY }));
  log('no quiver: the hand reaches over the right shoulder', b.src === 'back' && b.grabD < .06 && b.grabY > 1.6, JSON.stringify({ grabD: b.grabD, grabY: b.grabY }));
  log('an arrow is in the hand while drawing and gone after the release', q.arrowShown && !q.arrowAfter && b.arrowShown && !b.arrowAfter, JSON.stringify([q.arrowShown, q.arrowAfter, b.arrowShown, b.arrowAfter]));
  log('full draw: the string is at the nock and pulled back ≥ 0.35 m', q.stringAtNock < .005 && q.draw >= .35, JSON.stringify({ s: q.stringAtNock, draw: q.draw }));
  log('full draw: the arrow lies on the aim line and rests on the bow hand', q.arrowAim > .985 && q.gripOff < .04, JSON.stringify({ aim: q.arrowAim, gripOff: q.gripOff }));
  log('side-on torso (shoulder line ≥ 40° off square) and the head looks forward', q.turnDeg >= 40 && q.headFwd > .85, JSON.stringify({ turn: q.turnDeg, head: q.headFwd }));
  log('the arrow is launched at the release from the drawn arrow tip', q.launched && q.launchFromTip >= 0 && q.launchFromTip < .1, JSON.stringify({ t: q.launchT, d: q.launchFromTip }));
  log('the hand path has no jumps (≤ 20 cm per frame from the hip quiver, ≤ 25 cm over the shoulder), no NaN', q.jump <= .2 && b.jump <= .25 && !q.nan && !b.nan, JSON.stringify([q.jump, b.jump]));
  log('interrupted draw fades out (≤ 10 cm per frame)', r.cutJump <= .1, String(r.cutJump));
  log('after the shot the blend is off and the bow is put away (since run 68 carried: in the fist / on the hip, BOWH)', q.wAfter === 0 && q.bowHidden && b.bowHidden, JSON.stringify([q.wAfter, q.bowHidden]));
  log('BOWD.on=0 keeps the old shot', r.offLaunch >= 0 && r.offLaunch < .01 && r.offSt === null, JSON.stringify([r.offLaunch, r.offSt]));
  log('a drawn shot still hits a wolf 15 m away', r.wolfDmg > 0, String(r.wolfDmg));
  log('cost < 0.1 ms per frame', r.ms < .1, String(r.ms));
};
module.exports.pauseAtStart = true;
