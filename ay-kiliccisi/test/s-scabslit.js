// node test/harness.js test/s-scabslit.js -> the open-sided (slotted) back scabbard (src/49n-scabbard.js, run 80). Sheathing and
// drawing the greatsword (49o-sheathe.js) swing the blade into / out of line with the scabbard about its back normal; with
// run 66's closed leather tube the blade passed through the scabbard's side on every sheathe and draw. Now a slot runs along
// the edge the blade swings out through. Measures, per frame of the sheathe and the draw while the sword is in the hand:
// where the blade (centre line, both edges, both faces) crosses the scabbard's outer surface — through the slot or through
// closed leather/iron — with SCAB.slit=0 (old) and 1 (new); the mesh has no material in the slot corridor; the sheathed blade
// sits inside the channel; the slot is on the side the blade sweeps to; cost of the rebuild. SHOTS=1 writes look-dev shots.
module.exports = async ({ G, log, shot }) => {
  const r = await G(() => {
    const g = __G, P = g.P, S = g.SK, H = g.HB, SC = g.SCAB, SH = g.SHEA, DT = 1 / 60, o = {};
    g.GT.paused = true; window.__noAutoQ = 1;
    const aff = (A, p) => [A.R[0] * p[0] + A.R[1] * p[1] + A.R[2] * p[2] + A.t[0], A.R[3] * p[0] + A.R[4] * p[1] + A.R[5] * p[2] + A.t[1], A.R[6] * p[0] + A.R[7] * p[1] + A.R[8] * p[2] + A.t[2]];
    const rot = (A, v) => [A.R[0] * v[0] + A.R[1] * v[1] + A.R[2] * v[2], A.R[3] * v[0] + A.R[4] * v[1] + A.R[5] * v[2], A.R[6] * v[0] + A.R[7] * v[1] + A.R[8] * v[2]];
    const draw = () => { for (const ob of [g.swordSkin.o, g.swordSkin.og]) if (ob) { ob.M = g.PM; ob.vis = true; } g.skinAll(); g.drawBowDraw(); g.drawSheath(); g.drawScabbard(); };
    const step = () => { g.GT.time += DT; g.step(DT); draw(); };
    const sim = (s) => { for (let i = 0; i < Math.round(s / DT); i++) step(); };
    const fresh = () => { g.SYS.craft = { quiver: 1 }; g.tp(30, 420); Object.assign(P, { st: 'move', t: 0, yaw: 0, alive: true, sta: 100, vx: 0, vz: 0, lock: null, shOff: 0 }); g.CAM.yaw = 0; g.IN.mx = 0; g.IN.mz = 0;
      for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - P.x, a.z - P.z) < 60) { a.x += 400; a.hx = a.x; }
      SH.mode = 'hand'; SH.ph = null; SH.idle = 0; sim(1); };
    const L = S.bladeLen, ax = S.gripAx, up0 = (() => { const u = [-ax[0] * ax[1], 1 - ax[1] * ax[1], -ax[2] * ax[1]], n = Math.hypot(...u); return u.map((x) => x / n); })();
    const sd0 = [up0[1] * ax[2] - up0[2] * ax[1], up0[2] * ax[0] - up0[0] * ax[2], up0[0] * ax[1] - up0[1] * ax[0]];
    const D = g.scDims(), side = g.scOpenSide();
    o.dims = { len: +D.len.toFixed(3), wid: +D.wid.toFixed(3), W: +D.W.toFixed(3), side };
    // blade half-width / half-thickness at blade-local s (as sword.mjs: width tapers 18 % then to the point, thickness 40 %)
    const bw = (s) => { const t = Math.max(0, Math.min(1, (s - .15) / (L - .15))); return D.wid * (t < .86 ? 1 - t * .18 : (1 - t) / .14 * .84); };
    const bt = (s) => { const t = Math.max(0, Math.min(1, (s - .15) / (L - .15))); return .016 * Math.max(1, D.wid / .068) * (1 - t * .4); };
    // blade lines in model space (sword in the hand): centre, ±edge (along its width), ±face (along its thickness)
    const lines = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
    const bladePt = (s, li) => { const A = g.scBoneA(H.rightHand), [e, f] = lines[li], p = [0, 1, 2].map((i) => S.gripRest[i] + ax[i] * s + up0[i] * e * bw(s) * .97 + sd0[i] * f * bt(s) * .95); return aff(A, p); };
    // crossings of the scabbard's outer surface along each blade line (scabbard-local x = thickness, y = width, z = along)
    // the point where the segment a→b (scabbard-local) meets the outer surface (bisection on the ellipse value)
    const ell = (p) => { const wl = g.scWall(Math.min(Math.max(p[2], D.z0), D.z1), D); return Math.hypot(p[1] / wl.r, p[0] / wl.hf); };
    const hit = (a, b) => { let lo = 0, hi = 1; const ia = ell(a) < 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, p = [0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * m); if ((ell(p) < 1) === ia) lo = m; else hi = m; } const m = (lo + hi) / 2; return [0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * m); };
    const cross = (c, mem) => { const n = g.scNow().now, Rt = n.R; let wall = 0, slot = 0, minM = 9, sw = 0, ss = 0, si = 0;
      for (let li = 0; li < lines.length; li++) { let prev = null;
        for (let s = .16; s <= L + 1e-6; s += .01) { const p = bladePt(Math.min(s, L), li), d = [p[0] - n.t[0], p[1] - n.t[1], p[2] - n.t[2]];
          const q = [Rt[0] * d[0] + Rt[3] * d[1] + Rt[6] * d[2], Rt[1] * d[0] + Rt[4] * d[1] + Rt[7] * d[2], Rt[2] * d[0] + Rt[5] * d[1] + Rt[8] * d[2]];
          const inZ = q[2] >= D.z0 - .01 && q[2] <= D.z1 + .012, wl = g.scWall(Math.min(Math.max(q[2], D.z0), D.z1), D), e = Math.hypot(q[1] / wl.r, q[0] / wl.hf);
          const cur = { q, e, inZ, wl }, key = li * 1000 + Math.round(s * 100), pv = mem && mem.get(key);
          // swept between frames: this blade point went from inside the scabbard's outer surface to outside (or back)
          if (pv && pv.inZ && inZ && (pv.e - 1) * (e - 1) < 0) { const [x, y, z] = hit(pv.q, q), w2 = g.scWall(Math.min(Math.max(z, D.z0), D.z1), D);
            if (SC.slit && y * side > 0 && Math.abs(x) < w2.h) ss++; else { sw++; c.sweptWhere = [SH.ph, SH.t.toFixed(2), li, +z.toFixed(2), +x.toFixed(3), +y.toFixed(3)]; } }
          if (mem) mem.set(key, cur);
          if (prev && prev.inZ && inZ && (prev.e - 1) * (e - 1) < 0) { const [x, y, z] = hit(prev.q, q), w2 = g.scWall(Math.min(Math.max(z, D.z0), D.z1), D);
            if (SC.slit && y * side > 0 && Math.abs(x) < w2.h) { slot++; minM = Math.min(minM, w2.h - Math.abs(x)); } else { wall++; c.where = [SH.ph, SH.t.toFixed(2), li, +z.toFixed(2), +x.toFixed(3), +y.toFixed(3)]; } }
          prev = cur; } }
      return { wall, slot, minM, sw, ss }; };
    const runShot = (slit) => { SC.slit = slit; fresh(); const c = { wallFrames: 0, wallMax: 0, slotFrames: 0, frames: 0, minM: 9, where: null, phases: {}, swWall: 0, swSlot: 0 }, mem = new Map();
      const tick = () => { if (!SH.ph || g.sheaInSheath()) { mem.clear(); return; } c.frames++; const x = cross(c, mem); c.swWall += x.sw; c.swSlot += x.ss; if (x.wall) { c.wallFrames++; c.wallMax = Math.max(c.wallMax, x.wall); c.phases[SH.ph] = (c.phases[SH.ph] || 0) + 1; } if (x.slot) c.slotFrames++; c.minM = Math.min(c.minM, x.minM); };
      P.bowCd = 0; g.useBow(); while (P.st === 'shoot') { step(); tick(); }
      for (let i = 0; i < Math.round((SH.linger + SH.tDr + .4) / DT); i++) { step(); tick(); }
      c.minM = +c.minM.toFixed(4); c.ok = SH.mode === 'hand' && !SH.ph; return c; };
    o.closed = runShot(0); o.open = runShot(1);
    // the mesh: no scabbard material in the slot corridor (|x| < h − 1 mm, on the open side, inside the outer ellipse)
    // rebuild the raw geometry (before upload) through the same generator to inspect vertices
    SC.slit = 1; o.verts = (() => { const F = g.scFrames(), raw = g.scRaw ? g.scRaw() : null; if (!raw) return null; let bad = 0; const bz = [];
      for (let i = 0; i < raw.P.length; i += 3) { const d = [raw.P[i] - SC.grip[0], raw.P[i + 1] - SC.grip[1], raw.P[i + 2] - SC.grip[2]], x = d[0] * F.n[0] + d[1] * F.n[1] + d[2] * F.n[2], y = d[0] * F.w[0] + d[1] * F.w[1] + d[2] * F.w[2], z = d[0] * F.a[0] + d[1] * F.a[1] + d[2] * F.a[2];
        if (z < D.z0 - .005 || z > D.z1) continue; const wl = g.scWall(Math.min(Math.max(z, D.z0), D.z1), D); if (y * side > wl.r * .2 && Math.abs(x) < wl.h - .001 && Math.hypot(y / (wl.r * 1.2), x / (wl.hf * 1.3)) < 1) { bad++; if (bz.length < 12) bz.push([+z.toFixed(3), +x.toFixed(4), +y.toFixed(4), +wl.h.toFixed(4)]); } }
      return { n: raw.P.length / 3, tris: raw.I.length / 3, bad, bz }; })();
    // the sheathed blade sits inside the channel's cavity (inner ellipse: 5 mm wall) along its whole length
    { fresh(); P.bowCd = 0; g.useBow(); while (P.st === 'shoot') step(); const n = g.scNow().now, Rt = n.R, sw = SC.last; let worst = -9;
      // blade in the scabbard: grip at n.t, along +z of the scabbard frame; edges along y, faces along x
      for (let s = .16; s <= L; s += .02) { const wl = g.scWall(Math.min(Math.max(s, D.z0), D.z1), D);
        for (const [e, f] of lines) { const y = e * bw(s) * .97, x = f * bt(s) * .95, v = Math.hypot(y / Math.max(.001, wl.r - .005), x / Math.max(.001, wl.hf - .005)); if (s >= D.z0) worst = Math.max(worst, v); } }
      o.inside = +worst.toFixed(3); sim(2.5); }
    // the open side is the one the blade's tip sweeps to (in the turn of the sheathe)
    { fresh(); P.bowCd = 0; g.useBow(); let sum = 0, k = 0; while (P.st === 'shoot') { step(); if (SH.ph === 'sheathe' && SH.t > SH.sLift && SH.t < SH.sTurn && !g.sheaInSheath()) { const n = g.scNow().now, Rt = n.R, p = bladePt(L, 0), d = [p[0] - n.t[0], p[1] - n.t[1], p[2] - n.t[2]]; sum += (Rt[1] * d[0] + Rt[4] * d[1] + Rt[7] * d[2]) * side; k++; } } o.tipSide = +(sum / Math.max(1, k)).toFixed(3); sim(2.5); }
    // cost of building the slotted geometry (once per weapon look)
    { const q = performance.now(); for (let i = 0; i < 5; i++) g.scRaw(); o.buildMs = +((performance.now() - q) / 5).toFixed(2); }
    SC.slit = 1; return o;
  });
  console.log(JSON.stringify(r));
  const c = r.closed, n = r.open;
  log(`kapalı kın (eski): kılıç kınlarken/çekerken kın duvarından geçiyor (${c.wallFrames}/${c.frames} kare)`, c.wallFrames > 0, JSON.stringify([c.wallMax, c.phases, c.where]));
  log(`yarıklı kın: bıçak hiçbir karede kapalı deri/demirden geçmiyor (${n.wallFrames}/${n.frames} kare)`, n.frames > 20 && n.wallFrames === 0, JSON.stringify([n.wallMax, n.phases, n.where]));
  log(`yarıklı kın: bıçak yarıktan geçiyor (${n.slotFrames} kare), yarık kenarına en az ${n.minM} m pay`, n.slotFrames > 0 && n.minM >= .002, n.minM);
  log(`kareler arası süpürme: kapalı kında ${c.swWall} bıçak noktası duvardan geçiyor; yarıklıda duvardan ${n.swWall}, yarıktan ${n.swSlot}`, c.swWall > 0 && n.swWall === 0 && n.swSlot > 0, JSON.stringify([c.sweptWhere, n.sweptWhere]));
  log('yarık, kılıcın ucunun döndüğü tarafta', r.tipSide > .05, r.tipSide);
  log('ağ: yarık koridorunda malzeme yok', r.verts && r.verts.bad === 0, JSON.stringify(r.verts));
  log('kındaki bıçak kanalın içinde (iç duvara değmiyor)', r.inside < 1, r.inside);
  log('iki çalıştırmada da sonunda kılıç elde', c.ok && n.ok);
  log('geometri kurulumu < 20 ms (silah değişince bir kez)', r.buildMs < 20, r.buildMs + ' ms');
  if (process.env.SHOTS) {
    const cam = (yawOff, dist, ty, pitch) => G(([yawOff, dist, ty, pitch]) => { const g = __G, P = g.P; g.__lockCam = 1; g.CAM.yaw = P.yaw + yawOff; g.CAM.dist = dist; g.CAM.pitch = pitch; g.CAM.tx = P.x; g.CAM.tz = P.z; g.CAM.ty = P.y + ty; }, [yawOff, dist, ty, pitch]);
    const at = (slit, ph, tt) => G(([slit, ph, tt]) => { const g = __G, P = g.P, SH = g.SHEA, DT = 1 / 60, st = () => { g.GT.time += DT; g.step(DT); };
      g.SCAB.slit = slit; g.SYS.craft = { quiver: 1 }; g.tp(30, 420); Object.assign(P, { st: 'move', yaw: 0, alive: true, sta: 100, vx: 0, vz: 0, lock: null, shOff: 0 }); SH.mode = 'hand'; SH.ph = null; for (let i = 0; i < 60; i++) st();
      P.bowCd = 0; g.useBow(); if (ph === 'sheathe') { while (SH.ph === 'sheathe' && SH.t < tt) st(); return; }
      while (P.st === 'shoot') st(); if (ph === 'back') { for (let i = 0; i < 20; i++) st(); return; } SH.idle = SH.linger; st(); while (SH.ph === 'draw' && SH.t < tt) st(); }, [slit, ph, tt]);
    for (const [nm, slit, ph, tt] of [['back', 1, 'back', 0], ['turn', 1, 'sheathe', .33], ['turn-old', 0, 'sheathe', .33], ['rise', 1, 'draw', .32], ['rise-old', 0, 'draw', .32]]) {
      await at(slit, ph, tt); await cam(0, 1.6, 1.3, .1); await shot('slit-' + nm + '-back', { wait: 300 }); await cam(-.6, 1.3, 1.2, .35); await shot('slit-' + nm + '-q', { wait: 300 });
    }
    await G(() => { __G.__lockCam = 0; __G.SCAB.slit = 1; });
  }
};
module.exports.pauseAtStart = true;
