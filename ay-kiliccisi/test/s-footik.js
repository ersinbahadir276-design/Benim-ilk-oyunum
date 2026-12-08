// Animation realism: foot IK on slopes, idle weight shift, lean into turns. Uses the real game loop (step).
module.exports = async ({ G, log, shot }) => {
  const r = await G(() => {
    const g = __G, P = g.P, SK = g.SK, H = g.HB, IN = g.IN, DT = 1 / 60; g.GT.paused = true;
    const sim = (s, f) => { for (let i = 0; i < Math.round(s / DT); i++) { g.GT.time += DT; g.step(DT); if (f) f(); } };
    const clearFoes = (x, z) => { for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (Math.hypot(a.x - x, a.z - z) < 80) { a.x += 600; a.hx = a.x; } };
    const reset = (x, z, yaw) => { g.tp(x, z); Object.assign(P, { st: 'move', t: 0, hp: 999, sta: 100, inv: 9, alive: true, air: false, yaw, vx: 0, vz: 0 }); P.rag.ang = 0; IN.mx = 0; IN.my = 0; for (const k in g.BUF) g.BUF[k] = -9; };
    // find a dry, steep spot (side-slope) and a flat one
    const grad = (x, z) => { const e = .5; return Math.hypot(g.hAt(x + e, z) - g.hAt(x - e, z), g.hAt(x, z + e) - g.hAt(x, z - e)) / (2 * e); };
    let steep = null, flat = null;
    for (let i = 0; i < 40000 && !(steep && flat); i++) { const x = (Math.random() - .5) * 2400, z = (Math.random() - .5) * 2400; if (g.depthAt(x, z) > 0) continue; const gr = grad(x, z), gr2 = grad(x + .6, z + .6);
      if (!steep && gr > .3 && gr < .45 && gr2 > .25) steep = [x, z, gr]; if (!flat && gr < .02 && grad(x + 1, z) < .02) flat = [x, z]; }
    // foot bone height above the terrain right under it
    const feet = () => { const M = g.PM; return ['leftFoot', 'rightFoot'].map((n) => { const w = g.mpt(M, SK.GP[H[n]]); return w[1] - g.hAt(w[0], w[2]); }); };
    const nan = () => SK.GP.some((p) => p.some((v) => !isFinite(v)));
    const o = { steep, flat };
    clearFoes(...flat); reset(flat[0], flat[1], 0); sim(1.5); o.flatFeet = feet(); IN.blockHeld = true; sim(.6); o.flatBlock = feet(); IN.blockHeld = false; sim(.4);
    // stand side-on to the slope so the feet are at different heights
    clearFoes(steep[0], steep[1]); const e = .5, dx = g.hAt(steep[0] + e, steep[1]) - g.hAt(steep[0] - e, steep[1]), dz = g.hAt(steep[0], steep[1] + e) - g.hAt(steep[0], steep[1] - e);
    const side = Math.atan2(dx, dz) + Math.PI / 2; // facing across the slope: uphill is to one side
    SK.noIK = true; reset(steep[0], steep[1], side); sim(1.5); o.offFeet = feet();
    SK.noIK = false; reset(steep[0], steep[1], side); sim(1.5); o.onFeet = feet(); o.drop = SK.ikDrop;
    // block on the slope too
    IN.blockHeld = true; sim(.6); o.blockFeet = feet(); IN.blockHeld = false; sim(.4);
    // idle weight shift: the pelvis/legs move over time
    reset(flat[0], flat[1], 0); sim(1); const a = P.ps.LthZ; sim(4); o.shift = Math.abs(P.ps.LthZ - a) + Math.abs(P.ps.spZ);
    // lean into a turn while running: run in a circle turning left (yaw increasing)
    reset(flat[0], flat[1], 0); let maxLean = 0, headSide = 0;
    sim(2.5, () => { P.yaw += 2.2 * DT; IN.mx = Math.sin(P.yaw - g.CAM.yaw) || 0; IN.my = 1; if (P.st === 'move') { P.vx = Math.sin(P.yaw) * 5; P.vz = Math.cos(P.yaw) * 5; }
      maxLean = Math.max(maxLean, Math.abs(P.lean || 0)); const hd = SK.GP[H.head], hp = SK.GP[H.hips]; headSide = hd[0] - hp[0]; });
    o.lean = [+(P.lean || 0).toFixed(3), +maxLean.toFixed(3), +headSide.toFixed(3)]; IN.my = 0; IN.mx = 0;
    o.nan = nan();
    g.tp(steep[0], steep[1]); return o; });
  const f2 = (a) => a && a.map((v) => +v.toFixed(3));
  // heavy attack lunge on the slope: both feet still grounded
  const j = JSON.stringify({ ...r, flatFeet: f2(r.flatFeet), offFeet: f2(r.offFeet), onFeet: f2(r.onFeet), blockFeet: f2(r.blockFeet) });
  const base = Math.min(...r.flatFeet), errOn = Math.max(...r.onFeet.map((v) => Math.abs(v - base))), errOff = Math.max(...r.offFeet.map((v) => Math.abs(v - base)));
  log('test zemini bulundu (eğimli + düz, kuru)', r.steep && r.flat, j);
  log('düz zemin: iki ayak da yere basıyor', Math.abs(r.flatFeet[0] - r.flatFeet[1]) < .04 && base > -.02 && base < .15, f2(r.flatFeet));
  log('eğimde IK kapalıyken bir ayak havada/gömülü (hata ölçülebilir)', errOff > .03, errOff.toFixed(3));
  log('eğimde ayak IK: iki ayak da zemine oturuyor (< 4 cm)', errOn < .04, errOn.toFixed(3));
  log('eğimde kalça alttaki ayağa iniyor', r.drop < -.05, r.drop);
  log('savunma duruşu eğimde de düzdeki gibi (her ayak < 4 cm fark)', Math.max(...r.blockFeet.map((v, i) => Math.abs(v - r.flatBlock[i]))) < .04, JSON.stringify([f2(r.blockFeet), f2(r.flatBlock)]));
  log('savunma duruşunda iki ayak da yere basıyor (havada ayak yok)', Math.abs(r.flatBlock[0] - r.flatBlock[1]) < .03 && Math.max(...r.flatBlock) < .13, f2(r.flatBlock));
  log('bekleme: nefes + ağırlık aktarma (poz zamanla değişiyor)', r.shift > .02, r.shift.toFixed(3));
  log('koşarken sola dönüş: gövde dönüş içine (sola, +x) eğiliyor', r.lean[1] > .05 && r.lean[2] > .015, JSON.stringify(r.lean));
  log('iskelette NaN yok', !r.nan);
  await shot('footik-slope', { wait: 400 });
};
