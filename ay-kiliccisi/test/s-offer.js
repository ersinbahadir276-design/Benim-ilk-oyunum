// node test/harness.js test/s-offer.js  -> the offering arm (49i-offer.js): while a deer taming offer runs, crouched Kael holds
// his free left hand out to the deer, palm up, fingers opened into a cup, a berry in the palm; while the deer eats the palm
// comes up under its muzzle; the arm lowers again after eating, when he stands up, and never runs with OFFER.on=0.
// SHOTS=1 adds look-dev shots (offer-hold, offer-close, offer-eat, offer-old).
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  await G(() => { __G.GT.paused = true; });
  await G(() => {
    const g = __G, DE = g.DEER;
    window.__flat = () => { for (let r = 0; r < 900; r += 7) for (let a = 0; a < 6.28; a += .4) { const x = 300 + Math.cos(a) * r, z = -200 + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0 || g.zoneAt(x, z) !== 'forest') continue; let ok = true; for (let k = -14; k <= 14 && ok; k += 3.5) for (let j = -14; j <= 14 && ok; j += 3.5) if (Math.abs(g.hAt(x + k, z + j) - g.hAt(x, z)) > .5 || g.depthAt(x + k, z + j) > 0) ok = false; if (ok) return [x, z]; } return null; };
    window.__setup = (d, dist) => { const f = __flat(), P = g.P; for (const m of d.herd.m) if (m !== d) { m.x = f[0] + 200; m.z = f[1] + 200; m.y = g.hAt(m.x, m.z); m.st = 'graze'; m.t = 0; m.dur = 999; }
      Object.assign(d, { x: f[0], z: f[1], y: g.hAt(f[0], f[1]), v: 0, yaw: Math.PI / 2, st: 'graze', t: 0, dur: 999, nk: DE.graze, hp: DE.gHead, thr: null, trust: d.trust || 0, legs: [{}, {}, {}, {}], lk: null });
      P.x = d.x + dist; P.z = d.z; P.y = g.hAt(P.x, P.z); P.yaw = -Math.PI / 2; P.crouch = true; P.spd = 0; P.st = 'move'; P.atk = 0; P.heavy = 0; P.vx = P.vz = 0; g.CAM.tx = P.x; g.CAM.tz = P.z; };
    window.__runUse = () => { const P = g.P; if (P.useFx) { const fx = P.useFx; P.useFx = null; fx(); } P.st = 'move'; };
    // one game frame as the game runs it: logic + pose (step), then the deer's drawn pose (drawDeer stores d.parts) and the berry
    window.__frame = (d) => { g.step(1 / 60); g.GT.time += 1 / 60; d.parts = g.deerPose(d, g.GT.time, 1 / 60); g.drawOfferBerry(); };
    window.__arm = () => { const H = g.HB, SK = g.SK, PM = g.PM, P = g.P, w = (i) => g.mpt(PM, SK.GP[i]);
      const hand = w(H.leftHand), sh = w(H.leftUpperArm), pn = g.r3v(SK.GR[H.leftHand], [0, -1, 0]), c = Math.cos(P.yaw), s = Math.sin(P.yaw);
      const pnW = [pn[0] * c + pn[2] * s, pn[1], -pn[0] * s + pn[2] * c];
      return { hand, sh, up: pnW[1], reach: Math.hypot(...g.vsub(SK.GP[H.leftHand], SK.GP[H.leftUpperArm])), rh: w(H.rightHand), w: g.OFFER.w, berry: g.OFFER.berry && g.OFFER.berry.vis, gap: g.OFFER.gap,
        curl: Math.atan2(SK.R[H.leftIndexProximal][3], SK.R[H.leftIndexProximal][0]) };
    };
  });

  // ---------- offer: Kael crouched 8 m from a doe, holds a berry out; the deer comes in and eats
  const run = await G(() => {
    const g = __G, P = g.P, d = g.DHERDS[1].m[1]; __setup(d, 8); g.SYS.berries = 5;
    const r = g.deerInteract(); __runUse();
    let hold = null, eat = null, jump = 0, prev = null, n = 0, nan = 0, wAtEat = 0, maxReach = 0, minGap = 9, gapAt = [];
    const st = new Set();
    for (; n < 60 * 30; n++) { __frame(d); st.add(d.st); const a = __arm(); if (!isFinite(a.hand[0] + a.hand[1] + a.hand[2])) nan++;
      if (prev) jump = Math.max(jump, Math.hypot(...g.vsub(a.hand, prev))); prev = a.hand; maxReach = Math.max(maxReach, a.reach);
      if (!hold && d.st === 'offer' && g.DTAME.offer && g.DTAME.offer.t > 1.2) { const dir = [d.x - P.x, d.z - P.z], hd = [a.hand[0] - a.sh[0], a.hand[2] - a.sh[2]];
        const ang = Math.acos(Math.min(1, (dir[0] * hd[0] + dir[1] * hd[1]) / Math.hypot(...dir) / Math.hypot(...hd)));
        hold = { w: +a.w.toFixed(3), up: +a.up.toFixed(2), out: +(Math.hypot(a.hand[0] - P.x, a.hand[2] - P.z)).toFixed(2), hgt: +(a.hand[1] - g.hAt(P.x, P.z)).toFixed(2), ang: +(ang * 180 / Math.PI).toFixed(0), berry: a.berry, curl: +a.curl.toFixed(3), reach: +a.reach.toFixed(3) }; }
      if (d.st === 'eatH') { wAtEat = Math.max(wAtEat, a.w); if (d.t > .8 && a.gap != null) { minGap = Math.min(minGap, a.gap); gapAt.push(a.gap); }
        if (!eat && d.t > 1.5) eat = { gap: +(a.gap || 9).toFixed(3), up: +a.up.toFixed(2), berry: a.berry, reach: +a.reach.toFixed(3) }; }
      if (d.st === 'tlook') break; }
    const after = []; for (let i = 0; i < 60; i++) { __frame(d); after.push(__arm()); }
    const a1 = after[after.length - 1];
    return { r, st: [...st], sec: +(n / 60).toFixed(1), hold, eat, jump: +(jump * 100).toFixed(2), nan, maxReach: +maxReach.toFixed(3), minGap: +minGap.toFixed(3), gapMax: +Math.max(...gapAt).toFixed(3),
      after: { w: +a1.w.toFixed(4), berry: a1.berry, curl: +a1.curl.toFixed(3), fistCurl: +(-1.1 * .55).toFixed(3) }, id: d.id };
  });
  log('offer: the arm is fully raised (w > .95), points at the deer (≤ 20°), hand 0.35–0.8 m out and 0.4–1.0 m up', run.hold && run.hold.w > .95 && run.hold.ang <= 20 && run.hold.out > .35 && run.hold.out < .8 && run.hold.hgt > .4 && run.hold.hgt < 1.0, JSON.stringify(run.hold));
  log('palm turned up (palm normal · up > .85), fingers opened (curl .22 of full instead of the .55 half-fist), berry drawn', run.hold && run.hold.up > .85 && Math.abs(run.hold.curl - (-1.1 * .22)) < .01 && run.hold.berry, JSON.stringify(run.hold));
  log('eating: the palm is under the muzzle (berry ≤ 8 cm from the lips), palm still up, arm within reach (≤ .543 m)', run.eat && run.minGap <= .08 && run.eat.up > .8 && run.maxReach <= .544, JSON.stringify({ eat: run.eat, minGap: run.minGap, gapMax: run.gapMax, maxReach: run.maxReach }));
  log('smooth: no NaN, largest hand move in one frame ≤ 4 cm over the whole offer', run.nan === 0 && run.jump <= 4, run.jump + ' cm, ' + run.sec + ' s, states ' + run.st.join(','));
  log('after eating the arm lowers within 1 s, the berry is gone and the fingers are back in the half-fist', run.after.w < .02 && !run.after.berry && Math.abs(run.after.curl - run.after.fistCurl) < .002, JSON.stringify(run.after));

  // ---------- standing up mid-offer drops the arm (the deer bolts); OFFER.on=0 never raises it
  const stand = await G((id) => {
    const g = __G, P = g.P, d = g.DEERS[id]; __setup(d, 8); g.deerInteract(); __runUse(); for (let i = 0; i < 90; i++) __frame(d);
    const w0 = g.OFFER.w; P.crouch = false; let t = 0; for (; t < 60 && g.OFFER.w > .02; t++) __frame(d); const off = !!g.DTAME.offer;
    g.OFFER.on = 0; __setup(d, 8); d.trust = 0; g.deerInteract(); __runUse(); let mx = 0; for (let i = 0; i < 90; i++) { __frame(d); mx = Math.max(mx, g.OFFER.w); } const stO = d.st; g.OFFER.on = 1;
    return { w0: +w0.toFixed(3), down: +(t / 60).toFixed(2), off, mx, stO };
  }, run.id);
  log('standing up mid-offer: the arm comes down within 0.6 s', stand.w0 > .9 && stand.down <= .6 && !stand.off, JSON.stringify(stand));
  log('OFFER.on=0: the arm is never raised (the taming itself still runs)', stand.mx === 0 && stand.stO === 'offer', JSON.stringify(stand));

  if (process.env.SHOTS) {
    const cam = async (name, id, eat, yo = 2.0, cd = 3.2) => { await G(([id, eat, yo, cd]) => { const g = __G, d = g.DEERS[id], P = g.P; __setup(d, eat ? g.DTAME.stopD : 5); g.SYS.berries = 5; g.deerInteract(); __runUse();
        if (eat) { d.st = 'eatH'; d.t = 0; } for (let i = 0; i < 60; i++) { __frame(d); if (eat) { d.st = 'eatH'; d.t = Math.min(d.t, 1.4); } }
        g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.yaw = P.yaw + yo; g.CAM.dist = cd; g.CAM.pitch = .18; if (g.foxGrass) g.foxGrass(0); }, [id, eat, yo, cd]);
      await G(() => __G.render(1 / 60)); await shot(name, { wait: 50 }); };
    await cam('offer-hold', run.id, false, -1.9); await cam('offer-close', run.id, true, -1.7, 1.8); await cam('offer-eat', run.id, true);
    await G(() => { __G.OFFER.on = 0; }); await cam('offer-old', run.id, true); await G(() => { __G.OFFER.on = 1; });
  }
};
