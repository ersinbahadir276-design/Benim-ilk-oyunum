// node test/harness.js test/s-hitreact.js  -> directional hit reactions: the body snaps along the push direction
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  // 1) spring: a kick rises fast, rings once, settles
  const sp = await G(() => {
    const g = __G, o = { yaw: 0 }; g.hitKick(o, 0, 1, 1); let peak = 0, tPeak = 0, under = 0, t = 0;
    for (let i = 0; i < 90; i++) { g.hitStep(o, 1 / 60); t += 1 / 60; if (o.hr.f > peak) { peak = o.hr.f; tPeak = t; } under = Math.min(under, o.hr.f); }
    const o2 = { yaw: 0 }; g.hitKick(o2, 0, 1, 1); for (let i = 0; i < 2; i++) g.hitStep(o2, .25); // big frame steps stay stable
    return { peak: +peak.toFixed(3), tPeak: +tPeak.toFixed(3), under: +under.toFixed(3), end: +Math.abs(o.hr.f).toFixed(4), big: +Math.abs(o2.hr.f).toFixed(3), fin: isFinite(o2.hr.f) };
  });
  log('yay: hızlı tepe (0,2–0,5 rad, < 0,15 sn)', sp.peak > .2 && sp.peak < .5 && sp.tPeak < .15, `tepe ${sp.peak} @ ${sp.tPeak} sn`);
  log('yay: bir kez geri salınır, 1,5 sn içinde durulur', sp.under < 0 && sp.under > -sp.peak * .5 && sp.end < .01, `geri ${sp.under}, son ${sp.end}`);
  log('yay: büyük kare adımında kararlı', sp.fin && sp.big < .7, sp.big);

  // 2) humanoid rigs: head (relative to the hips) moves along the push for all four sides
  const rig = (kind) => G((kind) => {
    const g = __G, o = kind === 'gob' ? g.GOBS.find((q) => !q.big && !q.skel) : kind === 'skel' ? g.GOBS.find((q) => q.skel) : g.GOBS.find((q) => q.big);
    if (!o) return null; const def = o.R.def, tmp = new Float32Array(22 * 12);
    const save = { st: o.st, t: o.t, spd: o.spd, yaw: o.yaw, hr: o.hr };
    const res = []; let nan = false;
    for (const yaw of [0, 1.1]) for (const [lx, lz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      // push direction given in the foe's local frame (forward = +z, x = sin/cos right-hand of yaw)
      const dx = lx * Math.cos(yaw) + lz * Math.sin(yaw), dz = -lx * Math.sin(yaw) + lz * Math.cos(yaw);
      Object.assign(o, { st: 'idle', t: 0, spd: 0, yaw, hr: null });
      const head = () => { g.rigFK(def, g.gobPose(o, 0), [0, 0, 0], yaw, o.sc, tmp, null); const h = def.WP[2], p = def.WP[0]; if (h.some((v) => !isFinite(v))) nan = true; return [h[0] - p[0], h[2] - p[2]]; };
      const a = head(); g.hitKick(o, dx, dz, 1); for (let i = 0; i < 5; i++) g.hitStep(o, 1 / 60); const b = head();
      const mx = b[0] - a[0], mz = b[1] - a[1]; res.push({ along: +(mx * dx + mz * dz).toFixed(3), side: +Math.abs(mx * dz - mz * dx).toFixed(3) });
    }
    Object.assign(o, save); return { res, nan };
  }, kind);
  for (const kind of ['gob', 'skel', 'big']) {
    const r = await rig(kind); if (!r) { log(kind + ': model bulundu', false); continue; }
    const minAlong = Math.min(...r.res.map((x) => x.along)), worstSide = Math.max(...r.res.map((x) => x.side / Math.max(x.along, 1e-3)));
    log(`${kind}: 4 yönden vuruşta baş itme yönünde gider (≥ 6 cm)`, minAlong > .06 && !r.nan, r.res.map((x) => x.along).join(','));
    log(`${kind}: yön sapması küçük (yan / ileri < 0,6)`, worstSide < .6, worstSide.toFixed(2));
  }

  // 3) the hero: same check in model space (yaw 0)
  const hero = await G(() => {
    const g = __G, P = g.P, H = g.HB, res = []; let nan = false; const yaw0 = P.yaw;
    for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      P.hr = null; g.applyPose(g.hitApplyHero(P, P.ps)); const a = g.SK.GP[H.head].slice(), pa = g.SK.GP[H.hips].slice();
      g.hitKick(P, dx, dz, 1, 0); for (let i = 0; i < 5; i++) g.hitStep(P, 1 / 60);
      g.applyPose(g.hitApplyHero(P, P.ps)); const b = g.SK.GP[H.head], pb = g.SK.GP[H.hips]; if (b.some((v) => !isFinite(v))) nan = true;
      const mx = (b[0] - pb[0]) - (a[0] - pa[0]), mz = (b[2] - pb[2]) - (a[2] - pa[2]);
      res.push({ along: +(mx * dx + mz * dz).toFixed(3), side: +Math.abs(mx * dz - mz * dx).toFixed(3) });
    }
    P.hr = null; P.yaw = yaw0; return { res, nan };
  });
  const hMin = Math.min(...hero.res.map((x) => x.along)), hSide = Math.max(...hero.res.map((x) => x.side / Math.max(x.along, 1e-3)));
  log('kahraman: 4 yönden vuruşta baş itme yönünde gider (≥ 5 cm)', hMin > .05 && !hero.nan, hero.res.map((x) => x.along).join(','));
  log('kahraman: yön sapması küçük (yan / ileri < 0,6)', hSide < .6, hSide.toFixed(2));

  // 4) wiring: a real goblin hit and a real hit on the hero start the spring; HITR.on=0 leaves the pose untouched
  const wire = await G(() => {
    const g = __G, o = g.GOBS.find((q) => !q.big && !q.skel && !q.dead), hp = o.hp; o.hr = null; o.hurt(1, 1, 0, 'light'); o.hp = hp;
    const gobOK = !!o.hr && Math.abs(o.hr.vs) > 1; o.st = 'idle';
    const P = g.P, php = P.hp; P.hr = null; P.inv = 0; P.st = 'move'; const yw = P.yaw; P.yaw = 0; const r = g.hitPlayer({ dmg: 1, dir: [0, 1], knock: 'flinch' }); P.hp = php;
    const heroOK = r === 'hit' && !!P.hr && P.hr.vf > 1; P.st = 'move'; P.yaw = yw;
    g.HITR.on = 0; const q1 = JSON.stringify(g.hitApplyRig(o, { spP: .1 })); g.HITR.on = 1; o.hr = null;
    return { gobOK, heroOK, off: q1 === JSON.stringify({ spP: .1 }) };
  });
  log('goblin vuruşu yayı başlatıyor', wire.gobOK);
  log('kahramana vuruş yayı başlatıyor', wire.heroOK);
  log('HITR.on=0 pozu değiştirmiyor', wire.off);

  // 5) frame cost of the layer for every goblin pose (should be negligible)
  const cost = await G(() => {
    const g = __G, L = g.GOBS.slice(0, 40); for (const o of L) { o.hr = null; g.hitKick(o, 1, 0, 1); }
    const t0 = performance.now(); for (let k = 0; k < 50; k++) for (const o of L) { g.hitStep(o, 1 / 60); g.hitApplyRig(o, {}); }
    const ms = (performance.now() - t0) / 50; for (const o of L) o.hr = null; return +ms.toFixed(3);
  });
  log('40 düşman için kare başı maliyet < 0,2 ms', cost < .2, cost + ' ms');

  // screenshot: a goblin caught mid-reaction from its left side
  await G(() => {
    const g = __G, o = g.GOBS.find((q) => !q.big && !q.skel && !q.dead); g.tp(o.x + 2.5, o.z + 2.5);
    Object.assign(o, { st: 'idle', calm: 999, aware: 0 }); g.__lockCam = 1; g.CAM.yaw = o.yaw + Math.PI; g.CAM.dist = 3.4; g.CAM.pitch = .1; g.CAM.tx = o.x; g.CAM.tz = o.z; g.CAM.ty = o.y + .7;
    g.hitKick(o, Math.cos(o.yaw), -Math.sin(o.yaw), 1.4); g.hitStep(o, .07); o.hr.t = 0; g.HITR._freeze = 1;
  });
  await shot('hitreact', { wait: 300 });
};
module.exports.pauseAtStart = true;
