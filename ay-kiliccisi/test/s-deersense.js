// node test/harness.js test/s-deersense.js  -> the deer companion as a living alarm (49j-deersense.js): it scents a foe
// upwind far beyond the fox's range, but a downwind one only close; it stops, faces the foe with its head up and tail
// raised, snorts, stamps a fore hoof (a real strike: fold up, hold, fast drop, body jolt), warns Kael with kind/side/
// distance and marks the foe; one bark if the foe keeps coming; back to following after the hold; each foe once per
// DSENSE.again s; a fight still sends it to the far side; DSENSE.on=0 = old behaviour.
// SHOTS=1 adds a look-dev shot (deersense-stamp).
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  await G(() => { __G.GT.paused = true; });
  const setup = await G(() => {
    const g = __G, P = g.P;
    // a flat forest spot
    let f = null; for (let r = 0; r < 900 && !f; r += 7) for (let a = 0; a < 6.28 && !f; a += .4) { const x = 300 + Math.cos(a) * r, z = -200 + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0 || g.zoneAt(x, z) !== 'forest') continue; let ok = true; for (let k = -20; k <= 20 && ok; k += 4) for (let j = -20; j <= 20 && ok; j += 4) if (Math.abs(g.hAt(x + k, z + j) - g.hAt(x, z)) > .8 || g.depthAt(x + k, z + j) > 0) ok = false; if (ok) f = [x, z]; }
    // every foe far away, so only the staged one counts
    window.__fsv = g.foes().map((o) => [o, o.x, o.z, o.st, o.aware]); for (const o of g.foes()) { o.x += 20000; o.z += 20000; }
    g.WIND.wob = 0; // steady wind direction for the test
    P.x = f[0]; P.z = f[1]; P.y = g.hAt(P.x, P.z); P.yaw = 0; P.spd = 0; P.st = 'move'; P.crouch = false; P.alive = true; g.CAM.tx = P.x; g.CAM.tz = P.z;
    const d = g.DHERDS[2].m[1]; g.deerTamed(d); g.deerNear(d); d.st = 'pet'; d.yaw = 0;
    window.__d = d; window.__gob = g.GOBS.find((o) => !o.big && !o.archer && !o.skel);
    // place the goblin k m from the deer, upwind (+1) or downwind (-1)
    window.__put = (k, side, st = 'idle') => { const w = g.WIND.dir, gob = __gob; gob.x = d.x - w[0] * k * side; gob.z = d.z - w[1] * k * side; gob.y = g.hAt(gob.x, gob.z); gob.st = st; gob.aware = 0; gob.dead = 0; gob.deerSeen = 0; gob.deerMark = 0; };
    window.__reset = () => { d.st = 'pet'; d.t = 0; d.sense = null; d.senseT = 0; d.v = 0; d.stamp = 0; d.x = P.x - 2.5; d.z = P.z - 2; d.y = g.hAt(d.x, d.z); d.legs = [{}, {}, {}, {}]; d.lk = null; d.thrT = 0; d.foe = null; };
    window.__notes = []; const nb = document.getElementById('notes') || document.body; window.__obs = new MutationObserver(() => { window.__notes.push(nb.innerText.slice(-400)); }); window.__obs.observe(nb, { childList: true, subtree: true });
    return { f, d: d.id, tame: d.tame, gob: !!__gob };
  });
  log('setup: a tamed deer next to Kael on flat forest ground, a goblin to stage', setup.f && setup.tame === 1 && setup.gob, JSON.stringify(setup));

  // ranges: upwind / downwind, idle
  const rng = await G(() => {
    const g = __G, d = __d, res = {};
    for (const [name, k, side] of [['up45', 45, 1], ['up52', 52, 1], ['down30', 30, -1], ['down15', 15, -1], ['cross35', 35, 0]]) {
      __reset();
      if (side === 0) { const w = g.WIND.dir; __gob.x = d.x - w[1] * k; __gob.z = d.z + w[0] * k; __gob.st = 'idle'; __gob.deerSeen = 0; } else __put(k, side);
      let t = 0; for (; t < 60 && d.st !== 'psense'; t++) g.updateDeer(1 / 60);
      res[name] = { sensed: d.st === 'psense', after: +(t / 60).toFixed(2), R: +g.deerScentR(d, __gob).toFixed(1) };
    }
    return res;
  });
  log('upwind: scented at 45 m and 52 m (fox: 32 m), within 1 s', rng.up45.sensed && rng.up52.sensed && rng.up45.after <= 1, JSON.stringify(rng));
  log('downwind: not at 30 m, only close (15 m); crosswind 35 m (base range 38 m)', !rng.down30.sensed && rng.down15.sensed && rng.cross35.sensed && rng.down30.R < 22, JSON.stringify({ d30: rng.down30, d15: rng.down15, c: rng.cross35 }));

  // the alarm: stop, face, head up, tail flag, stamps; note + mark; bark if it keeps coming; back after the hold
  const al = await G(() => {
    const g = __G, d = __d, P = g.P; __reset(); d.yaw = 0; __put(40, 1); __notes.length = 0;
    // the goblin stands off to the side of the deer's heading so the deer must turn
    const n0 = (document.getElementById('notes') || document.body).innerText.length;
    let stamps = 0, prevS = 0, maxLift = 0, hits = 0, minNk = 9, maxV = 0, faceErr = 9, tail = 0, prevLift = 0, maxDown = 0, jolt = 0, nan = 0, dtF = 1 / 60;
    for (let i = 0; i < 60 * 3; i++) {
      g.updateDeer(dtF); const pp = g.deerPose(d, i * dtF, dtF); if (pp.some((M) => M.some((v) => !isFinite(v)))) nan++;
      if (d.stamp > prevS + .5) stamps++; prevS = d.stamp;
      const lg = d.legs[0]; if (d.stamp > 0) { maxLift = Math.max(maxLift, lg.lift || 0); maxDown = Math.max(maxDown, (prevLift - (lg.lift || 0)) / dtF); } prevLift = lg.lift || 0;
      if (d.sjolt > .9) hits++; jolt = Math.max(jolt, d.sjolt || 0);
      if (d.st === 'psense' && d.t > 1.5) { minNk = Math.min(minNk, d.nk); maxV = Math.max(maxV, d.v); faceErr = Math.min(faceErr, Math.abs(g.angd(Math.atan2(__gob.x - d.x, __gob.z - d.z), d.yaw))); tail = Math.min(tail, d.tail); }
    }
    const txt = (document.getElementById('notes') || document.body).innerText, st = d.st, mark = __gob.deerMark > g.GT.clock;
    // the goblin walks in: one bark
    let barked = d.sense && d.sense.barked; __put(15, 1, 'patrol'); for (let i = 0; i < 20; i++) g.updateDeer(1 / 60); barked = d.sense && d.sense.barked;
    // hold runs out -> following again; the same goblin is not pointed out again
    __put(40, 1); __gob.deerSeen = g.GT.clock; for (let i = 0; i < 60 * 3; i++) g.updateDeer(1 / 60); const after = d.st;
    for (let i = 0; i < 60 * 2; i++) g.updateDeer(1 / 60); const again = d.st;
    return { st, stamps, maxLift: +maxLift.toFixed(3), maxDown: +maxDown.toFixed(2), hits, jolt: +jolt.toFixed(2), minNk: +minNk.toFixed(2), maxV: +maxV.toFixed(3), faceErr: +faceErr.toFixed(3), tail: +tail.toFixed(2), nan,
      note: /\[Geyik\].*goblin.*kokusu.*m\)/.test(txt), up: /rüzgâr oradan/.test(txt), mark, barked: !!barked, after, again };
  });
  log('alarm: the deer stops (v < 0.05), faces the foe (< 0.15 rad), head up (neck < -0.1), tail flagged', al.st === 'psense' && al.maxV < .05 && al.faceErr < .15 && al.minNk < -.1 && al.tail < -.7 && al.nan === 0, JSON.stringify(al));
  log('stamps: ≥ 2 in 3 s; the hoof folds up ≥ 10 cm and strikes down fast (≥ 2.5 m/s body units), body jolt on each hit', al.stamps >= 2 && al.maxLift >= .1 && al.maxDown >= 2.5 && al.hits >= 2, JSON.stringify({ s: al.stamps, l: al.maxLift, v: al.maxDown, h: al.hits }));
  log('Kael is told kind + distance (+ "the wind blows from there"), the foe gets a mark', al.note && al.up && al.mark, JSON.stringify({ n: al.note, u: al.up, m: al.mark }));
  log('a foe that keeps coming: one alarm bark; after the hold it follows again and the same foe is not pointed out twice', al.barked && al.after === 'pet' && al.again !== 'psense', JSON.stringify({ b: al.barked, a: al.after, g: al.again }));

  // a wild deer's alert stamp uses the same strike (and starts only when the previous one is done)
  const wild = await G(() => {
    const g = __G, w = g.DHERDS[3].m[0]; const sv = { st: w.st, t: w.t, stamp: w.stamp };
    w.st = 'alert'; w.stamp = 1; w.v = 0; w.legs = [{}, {}, {}, {}]; w.lk = null; let maxLift = 0, hit = 0;
    for (let i = 0; i < 25; i++) { w.stamp = Math.max(0, w.stamp - 3 / 60); g.deerPose(w, i / 60, 1 / 60); maxLift = Math.max(maxLift, w.legs[0].lift || 0); if (w.sjolt > .9) hit++; }
    Object.assign(w, sv); return { maxLift: +maxLift.toFixed(3), hit };
  });
  log('a wild alert deer stamps with the same strike', wild.maxLift >= .1 && wild.hit === 1, JSON.stringify(wild));

  // a fight still wins: an awake goblin near Kael -> phide
  const fight = await G(() => {
    const g = __G, d = __d, P = g.P; __reset(); __gob.x = P.x + 6; __gob.z = P.z; __gob.st = 'chase'; __gob.aware = 1; __gob.deerSeen = 0; const st = new Set();
    for (let i = 0; i < 60 * 2; i++) { g.updateDeer(1 / 60); st.add(d.st); } return { st: [...st] };
  });
  log('an awake foe close to Kael: the deer still runs to the far side (phide), no sense stop', fight.st.includes('phide') && !fight.st.includes('psense'), JSON.stringify(fight));

  const off = await G(() => {
    const g = __G, d = __d; g.DSENSE.on = 0; __reset(); __put(30, 1); const st = new Set(); for (let i = 0; i < 60 * 2; i++) { g.updateDeer(1 / 60); st.add(d.st); } g.DSENSE.on = 1; return { st: [...st] };
  });
  log('DSENSE.on=0: the deer never stops to warn', !off.st.includes('psense'), JSON.stringify(off));

  if (process.env.SHOTS) {
    await G(() => { const g = __G, d = __d, P = g.P; __reset(); d.x = P.x + 2.5; d.z = P.z + 1; __put(30, 1); d.yaw = Math.atan2(__gob.x - d.x, __gob.z - d.z) + 1.2; P.yaw = Math.atan2(d.x - P.x, d.z - P.z) - .6; g.CAM.tx = P.x; g.CAM.tz = P.z; g.foxGrass && g.foxGrass(0); g.GT.paused = false; });
    await page.waitForTimeout(1600); await shot('deersense-stamp'); await G(() => { __G.GT.paused = true; });
  }
  await G(() => { for (const [o, x, z, st, aw] of __fsv) { o.x = x; o.z = z; o.st = st; o.aware = aw; } __obs.disconnect(); });
};
