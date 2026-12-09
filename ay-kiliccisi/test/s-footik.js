// Kael foot IK: feet planted on sloped terrain, pelvis drop, no effect in the air, lean while turning
module.exports = async ({ G, log, shot }) => {
  const r = await G(() => {
    const g = __G, P = g.P, DT = 1 / 60; g.GT.paused = true;
    const sim = (s, f) => { for (let i = 0; i < Math.round(s / DT); i++) { g.GT.time += DT; g.step(DT); if (f) f(); } };
    const quiet = () => { for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - P.x, a.z - P.z) < 80) { a.x += 500; a.hx = a.x; } };
    const feet = () => ['leftFoot', 'rightFoot'].map((n) => { const w = g.mpt(g.PM, g.SK.GP[g.HB[n]]); return +(w[1] - g.hAt(w[0], w[2])).toFixed(3); });
    const slope = (x, z) => { const e = .5; return Math.hypot(g.hAt(x + e, z) - g.hAt(x - e, z), g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e); };
    const stand = (x, z, yaw) => { g.tp(x, z); quiet(); Object.assign(P, { st: 'move', t: 0, air: false, yaw, vy: 0, hp: 200, inv: 9 }); P.rag.ang = 0; sim(1.2); };
    // flat reference: find a nearly flat dry spot
    let flat = null, steep = null;
    for (let i = 0; i < 4000 && (!flat || !steep); i++) { const x = -600 + Math.random() * 1200, z = -600 + Math.random() * 1200; if (g.depthAt(x, z) > 0 || g.depthAt(x + 2, z) > 0) continue; const s = slope(x, z);
      if (!flat && s < .02) flat = [x, z]; if (!steep && s > .22 && s < .45) steep = [x, z]; }
    const o = { flat, steep };
    stand(flat[0], flat[1], 0); o.flatFeet = feet(); o.flatDrop = g.FIK.last ? +g.FIK.last.drop.toFixed(3) : null;
    const a0 = (o.flatFeet[0] + o.flatFeet[1]) / 2;
    // on the slope, facing across it (one foot uphill, one downhill) and along it
    const ex = g.hAt(steep[0] + .5, steep[1]) - g.hAt(steep[0] - .5, steep[1]), ez = g.hAt(steep[0], steep[1] + .5) - g.hAt(steep[0], steep[1] - .5);
    const up = Math.atan2(ex, ez);
    const errs = [];
    for (const [name, yaw] of [['across', up + Math.PI / 2], ['uphill', up], ['downhill', up + Math.PI]]) {
      stand(steep[0], steep[1], yaw); const f = feet(); o[name] = { f, drop: +g.FIK.last.drop.toFixed(3) }; errs.push(Math.abs(f[0] - a0), Math.abs(f[1] - a0)); }
    o.maxErr = +Math.max(...errs).toFixed(3);
    // with IK switched off, the same stance floats/sinks: proves the layer is doing the work
    g.FIK.on = false; stand(steep[0], steep[1], up + Math.PI / 2); const off = feet(); o.offErr = +Math.max(Math.abs(off[0] - a0), Math.abs(off[1] - a0)).toFixed(3); g.FIK.on = true;
    // in the air the layer fades out
    stand(steep[0], steep[1], up + Math.PI / 2); P.air = true; P.st = 'jump'; P.vy = 6; sim(.25); o.airW = +g.FIK.w.toFixed(3);
    sim(2); o.afterLand = P.st;
    // walking up the slope: no NaN, feet never sink more than 6 cm below the flat-pose height
    stand(steep[0], steep[1], up); let minF = 9, nan = false; g.IN && (g.IN.mx = 0);
    for (let i = 0; i < 90; i++) { P.x += Math.sin(P.yaw) * 2.5 * DT; P.z += Math.cos(P.yaw) * 2.5 * DT; P.ph += 2.5 * DT * 4.3; sim(DT); const f = feet(); minF = Math.min(minF, ...f); if (f.some((v) => !isFinite(v))) nan = true; }
    o.walkMin = +minF.toFixed(3); o.nan = nan;
    return o;
  });
  console.log(JSON.stringify(r));
  log('düz zeminde pelvis inmiyor', Math.abs(r.flatDrop) < .01, r.flatDrop);
  log('eğimde ayaklar zemine oturuyor (±4 cm)', r.maxErr < .04, r.maxErr);
  log('IK kapalıyken hata daha büyük', r.offErr > r.maxErr * 2 && r.offErr > .05, r.offErr + ' > ' + r.maxErr);
  log('eğimde pelvis iniyor', r.across.drop < -.02, r.across.drop);
  log('havada IK sönüyor', r.airW < .2, r.airW);
  log('yokuşta yürürken NaN yok, ayak gömülmüyor', !r.nan && r.walkMin > r.flatFeet[0] - .06, r.walkMin);
  await G((s) => { const g = __G; g.tp(s[0], s[1]); g.GT.paused = false; }, r.steep);
  await shot('footik-slope', { wait: 1500 });
};
