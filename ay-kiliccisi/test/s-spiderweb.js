// node test/harness.js test/s-spiderweb.js  -> spider webs (feature 4, run 74): web spit (tell + ballistic glob), webbed
// hero (slow, no sprint, dodge/jump tear the web), block / i-frames beat the glob, missed globs leave ground patches,
// sword cuts patches and egg sacs, nest sheet webs slow Kael, altar rest clears the web. SHOTS=1 adds look-dev shots.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const init = await G(() => { const g = __G, W = g.SPW; return { sheets: W.sheets.length, sacs: W.sacList.length, wrap: !!W.wrap, nests: (W.nests || []).length,
    sheetOk: W.sheets.every((s) => isFinite(s.x) && g.zoneAt(s.x, s.z) === 'dense'), sacOk: W.sacList.every((s) => isFinite(s.x)) }; });
  log('yuva ağları: 4 yuvada 16 ağ örtüsü + 12 yumurta kesesi', init.sheets === 16 && init.sacs === 12 && init.wrap && init.nests === 4 && init.sheetOk && init.sacOk, JSON.stringify(init));

  await G(() => { const g = __G;
    window.__flat = (x0, z0) => { for (let r = 0; r < 600; r += 6) for (let a = 0; a < 6.28; a += .35) { const x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0) continue; let ok = true; for (let k = -14; k <= 14 && ok; k += 2) for (let j = -14; j <= 14 && ok; j += 2) if (Math.abs(g.hAt(x + k, z + j) - g.hAt(x, z)) > .08 || g.depthAt(x + k, z + j) > 0) ok = false;
      if (ok && !g.SPW.sheets.some((w) => Math.hypot(w.x - x, w.z - z) < 25)) return [x, z]; } return null; };
    window.__park = (s, x, z, yaw) => { Object.assign(s, { x, z, hx: x, hz: z, y: g.hAt(x, z), yaw, st: 'idle', t: 0, dur: 999, dead: 0, flip: 0, rear: 0, fang: 0, hop: 0, vx: 0, vz: 0, spd: 0, legs: null, by: null, pitch: 0, roll: 0, kx: 0, kz: 0, aware: 0, hp: s.max, _yw: undefined, wy: 0, flash: 0 }); };
    window.__kael = (x, z) => { const P = g.P; Object.assign(P, { x, z, y: g.hAt(x, z), st: 'move', t: 0, alive: true, hp: 300, sta: 100, inv: 0, poisonT: 0, webT: 0, crouch: false, vx: 0, vz: 0, air: false, sprintHeld: false, exhausted: false, lock: null }); };
    window.__clearGlobs = () => { for (const o of g.SPW.globs) { o.on = 0; o.ob.vis = false; } for (const p of g.SPW.patches) { p.on = 0; p.ob.vis = false; } };
  });
  const f = await G(() => { const s = __G.SPIDERS[0]; return __flat(s.hx, s.hz); });
  log('düz zemin bulundu', !!f);
  if (!f) return;

  // 1) AI: at 10 m the spider stops, rears (tell, red mark) and spits; the glob flies on an arc and webs a standing Kael
  const ai = await G((f) => { const g = __G, s = g.SPIDERS[0], P = g.P; for (const o of g.SPIDERS) if (o !== s) o.x = o.hx + 5000; __park(s, f[0], f[1], 0); __kael(f[0], f[1] + 10); __clearGlobs();
    s.aware = 1; s.st = 'chase'; s.ls = [P.x, P.z]; s.cd = 9; s.spitCd = 0; const sp0 = g.SPW.stats.spits; let tSpit = -1, tShot = -1, tWeb = -1, mark = null, maxY = -1e9, y0 = 0, rear = 0;
    for (let i = 0; i < 600; i++) { g.GT.clock += 1 / 60; P.x = f[0]; P.z = f[1] + 10; P.inv = 0; if (P.st !== 'move') P.st = 'move'; s.cd = 9; g.updateSpider(s, 1 / 60); g.updateWebs(1 / 60); g.drawSpiders(i / 60);
      if (s.st === 'spit' && tSpit < 0) { tSpit = i; } if (s.st === 'spit' && s.t > .3 && !mark) mark = g.markFor(s, 'spider'); if (s.st === 'spit') rear = Math.max(rear, s.rear);
      const gl = g.SPW.globs.find((o) => o.on); if (gl) { if (tShot < 0) { tShot = i; y0 = gl.y; } maxY = Math.max(maxY, gl.y); }
      if (P.webT > 0 && tWeb < 0) { tWeb = i; break; } }
    return { tSpit, tShot, tWeb, mark, rear: +rear.toFixed(2), arc: +(maxY - y0).toFixed(2), spits: g.SPW.stats.spits - sp0, webT: +P.webT.toFixed(2), d: +Math.hypot(s.x - P.x, s.z - P.z).toFixed(1) }; }, f);
  log('tükürme: kovalarken 5,5–15 m\'de durur ve tükürür', ai.tSpit >= 0 && ai.spits >= 1, JSON.stringify(ai));
  log('tükürme işareti: şahlanma + kırmızı "!"', ai.mark && ai.mark[0] === '!' && ai.mark[1] === 'red' && ai.rear > .15, JSON.stringify(ai.mark));
  log('top kavisle uçar ve hazırlıktan ~0,6 sn sonra çıkar', ai.tShot - ai.tSpit >= 34 && ai.tShot - ai.tSpit <= 42 && ai.arc > .05, `${ai.tShot - ai.tSpit} kare, kavis ${ai.arc} m`);
  log('isabet: duran Kael ağa yakalanır', ai.tWeb > 0 && ai.webT > 3, `webT ${ai.webT}`);

  // 2) webbed: walks at 35 % speed, can't sprint; free: normal walk / sprint (same input, same ground)
  const sp = await G((f) => { const g = __G, P = g.P, IN = g.IN; const run = (web, sprint) => { __kael(f[0] - 8, f[1] - 8); P.yaw = 0; g.CAM.yaw = 0; P.webT = web ? 99 : 0; P.sprintHeld = sprint;
      IN.mx = 0; IN.mz = 1; IN.kx = 0; IN.kz = 0; const x0 = P.x, z0 = P.z; let spr = 0; for (let i = 0; i < 90; i++) { g.updatePlayer(1 / 60); if (web) P.webT = 99; if (P.sprinting) spr++; } IN.mz = 0; const d = Math.hypot(P.x - x0, P.z - z0); P.sprintHeld = false; P.webT = 0; return { d: +d.toFixed(2), spr }; };
    return { free: run(0, 0), web: run(1, 0), freeSpr: run(0, 1), webSpr: run(1, 1) }; }, f);
  const k = sp.web.d / sp.free.d;
  log('ağdayken yürüyüş ~%35 hız', k > .28 && k < .45, `${sp.web.d} / ${sp.free.d} m = ${k.toFixed(2)}`);
  log('ağdayken koşamaz', sp.webSpr.spr === 0 && sp.freeSpr.spr > 30 && sp.webSpr.d < sp.free.d * .5, JSON.stringify({ freeSpr: sp.freeSpr, webSpr: sp.webSpr }));

  // 3) dodge / jump while webbed tear the web instead (stamina), 3 presses free him; then dodge works again
  const tear = await G((f) => { const g = __G, P = g.P; __kael(f[0], f[1]); P.webT = 3.2; const out = [];
    for (let i = 0; i < 3; i++) { const sta = P.sta; (i === 1 ? g.startJump : g.startDodge)(); out.push({ st: P.st, webT: +P.webT.toFixed(2), sta: +(sta - P.sta).toFixed(1), vy: +(P.vy || 0).toFixed(1) }); }
    g.startDodge(); const after = P.st; P.st = 'move'; P.inv = 0; return { out, after }; }, f);
  log('ağdayken KAÇIN/ZIPLA ağı yırtar (kaçınma/zıplama olmaz)', tear.out.every((o) => o.st === 'move' && o.vy <= 0) && tear.out[0].webT === 2.1 && tear.out[0].sta > 0, JSON.stringify(tear.out));
  log('3 basışta kurtulur, sonra kaçınma yine çalışır', tear.out[2].webT === 0 && tear.after === 'dodge', tear.after);

  // 4) a blocked glob is caught on the blade (no web); a glob met with i-frames passes; 5) a missed glob leaves a ground patch
  const def = await G((f) => { const g = __G, s = g.SPIDERS[0], P = g.P; const shoot = (setup) => { __park(s, f[0], f[1], 0); __kael(f[0], f[1] + 9); __clearGlobs(); setup(); g.spSpit(s); let r = null;
      for (let i = 0; i < 120; i++) { g.GT.clock += 1 / 60; setup(); g.updateWebs(1 / 60); } return { webT: +(P.webT || 0).toFixed(2), patches: g.SPW.patches.filter((p) => p.on).length }; };
    const b0 = g.SPW.stats.blocked; const blk = shoot(() => { P.st = 'block'; P.blockAt = g.GT.clock - 5; P.guard = 100; P.yaw = Math.PI; P.inv = 0; }); const blocked = g.SPW.stats.blocked - b0;
    const dod = shoot(() => { P.st = 'move'; P.inv = .5; });
    const miss = shoot(() => { P.st = 'move'; P.inv = 0; P.x = f[0] + (P.x === f[0] ? 0 : 0); }); // aims at P, then P steps aside below
    __park(s, f[0], f[1], 0); __kael(f[0], f[1] + 9); __clearGlobs(); g.spSpit(s); P.x = f[0] + 3; for (let i = 0; i < 120; i++) g.updateWebs(1 / 60);
    const pt = g.SPW.patches.find((p) => p.on); return { blk, blocked, dod, miss, patch: pt ? { x: +(pt.x - f[0]).toFixed(1), z: +(pt.z - f[1]).toFixed(1), life: +pt.life.toFixed(1) } : null, webT: P.webT }; }, f);
  log('blok: top kılıçta kalır, ağ yok', def.blk.webT === 0 && def.blocked === 1, JSON.stringify(def.blk));
  log('kaçınma (dokunulmazlık): top geçer, ağ yok, yere yapışır', def.dod.webT === 0 && def.dod.patches === 1, JSON.stringify(def.dod));
  log('ıskalanan top yerde ağ bırakır', !!def.patch && def.webT === 0 && def.patch.z > 7 && def.patch.z < 14.5, JSON.stringify(def.patch));

  // 6) walking into the patch webs Kael (not while rolling); the patch fades after 14 s
  const pat = await G((f) => { const g = __G, P = g.P, pt = g.SPW.patches.find((p) => p.on); if (!pt) return null; __kael(pt.x, pt.z); P.inv = .3; g.updateWebs(1 / 60); const rolled = P.webT;
    P.inv = 0; g.updateWebs(1 / 60); const walked = +P.webT.toFixed(2), gone = !pt.on; P.webT = 0; __kael(f[0] + 50, f[1]); g.webPatch(f[0] + 20, f[1]); const p2 = g.SPW.patches.find((p) => p.on); for (let i = 0; i < 15 * 10; i++) g.updateWebs(.1);
    return { rolled, walked, gone, faded: !p2.on }; }, f);
  log('yerdeki ağa basan Kael yakalanır (yuvarlanırken değil), ağ 14 sn sonra kaybolur', pat && pat.rolled === 0 && pat.walked > 2 && pat.gone && pat.faded, JSON.stringify(pat));

  // 7) sword swings cut a patch and an egg sac (XP, the nest wakes)
  const cut = await G(() => { const g = __G, P = g.P, sac = g.SPW.sacList[0]; __kael(sac.x, sac.z - 1.2); P.yaw = 0; const xp0 = g.SYS.xp, tot0 = g.SYS.lv; const nest = g.SPIDERS.filter((q) => q.group === sac.g);
    for (const q of nest) { __park(q, q.hx, q.hz, 0); } g.webPatch(P.x + .3, P.z + 1.4); const pt = g.SPW.patches.find((p) => p.on && Math.hypot(p.x - P.x - .3, p.z - P.z - 1.4) < .1);
    g.webSwing(2.2, 1.6); return { sac: sac.dead, xp: g.SYS.xp - xp0 + (g.SYS.lv - tot0) * 1000, patch: pt ? !pt.on : null, woke: nest.filter((q) => q.aware >= 1).length, n: nest.length, sacs: g.SYS.spSacs }; });
  log('kılıç yumurta kesesini keser: XP, yuva uyanır', cut.sac === 1 && cut.xp > 0 && cut.woke === cut.n, JSON.stringify(cut));
  log('kılıç yerdeki ağı keser', cut.patch === true);

  // 8) nest sheet webs slow Kael (×0.72), not off them; 9) an altar rest clears the web; the wrap mesh shows while webbed
  const misc = await G((f) => { const g = __G, P = g.P, w = g.SPW.sheets[0]; __kael(w.x, w.z); const on = +g.webSpeedK().toFixed(2); __kael(f[0], f[1]); const off = g.webSpeedK();
    P.webT = 3; g.updateWebs(1 / 60); const wrapVis = g.SPW.wrap.vis, wrapA = +g.SPW.wrap.alpha.toFixed(2); g.restAt(0); const rest = P.webT; g.updateWebs(1 / 60); return { on, off, wrapVis, wrapA, rest, wrapAfter: g.SPW.wrap.vis }; }, f);
  log('yuva ağı örtüsü üstünde yürüyüş ×0,72', misc.on === .72 && misc.off === 1, JSON.stringify(misc));
  log('ağdayken Kael\'in üstünde ağ iplikleri görünür', misc.wrapVis && misc.wrapA > .5 && !misc.wrapAfter);
  log('sunakta dinlenmek ağı temizler', misc.rest === 0);

  // 10) cost: a spitting nest + 8 patches < 1 ms per frame
  const cost = await G((f) => { const g = __G, P = g.P; __kael(f[0], f[1] + 10); for (let i = 0; i < 8; i++) g.webPatch(f[0] + i * 2, f[1] - 5); const S = g.SPIDERS.slice(0, 3);
    S.forEach((s, i) => { __park(s, f[0] + i * 3, f[1], 0); s.aware = 1; s.st = 'chase'; s.spitCd = 0; s.ls = [P.x, P.z]; });
    const t0 = performance.now(); for (let i = 0; i < 300; i++) { g.GT.clock += 1 / 60; P.inv = 0; for (const s of S) g.updateSpider(s, 1 / 60); g.updateWebs(1 / 60); } return +((performance.now() - t0) / 300).toFixed(3); }, f);
  log('maliyet: tüküren yuva + 8 yer ağı < 1 ms/kare', cost < 1, cost + ' ms');

  if (process.env.SHOTS) {
    // look-dev: grass off, camera locked; (a) a nest from above with a spider on its web, (b) a webbed Kael, (c) a glob in flight
    await G(() => { const g = __G, o = g.GFXOPT.find((q) => /grass|cim|çim/i.test(q.k)); if (o) { g.SYS[o.k] = o.vals.length - 1; g.gfxCycle(o.k); }
      const w = g.SPW.sheets.find((q) => q.r > 1.8) || g.SPW.sheets[0], s = g.SPIDERS.find((q) => q.group === w.g), P = g.P; __kael(w.x + 30, w.z + 30); __park(s, w.x + .6, w.z + .4, 2.4);
      for (let i = 0; i < 30; i++) { g.spLegs(s, 1 / 60); g.spBody(s, 1 / 60); } g.__lockCam = 1; g.CAM.tx = w.x; g.CAM.tz = w.z; g.CAM.ty = g.hAt(w.x, w.z) + .3; g.CAM.yaw = 1.2; g.CAM.pitch = .62; g.CAM.dist = 5.5; g.GT.paused = true; });
    await shot('web-nest', { wait: 900 });
    await G((f) => { const g = __G, P = g.P; __kael(f[0], f[1]); P.yaw = 2.0; P.webT = 3; g.updateWebs(1 / 60); g.CAM.tx = f[0]; g.CAM.tz = f[1]; g.CAM.ty = g.hAt(f[0], f[1]) + .9; g.CAM.yaw = 2.6; g.CAM.pitch = .22; g.CAM.dist = 3.4; }, f);
    await shot('web-webbed', { wait: 600 });
    await G((f) => { const g = __G, s = g.SPIDERS[0], P = g.P; P.webT = 0; g.updateWebs(1 / 60); __park(s, f[0], f[1], 0); __kael(f[0], f[1] + 9); __clearGlobs(); s.st = 'spit'; s.t = .5; s.rear = .34; s.fang = .55;
      g.spSpit(s); for (let i = 0; i < 16; i++) g.updateWebs(1 / 60); for (let i = 0; i < 30; i++) { g.spLegs(s, 1 / 60); g.spBody(s, 1 / 60); } g.drawSpiders(0); g.CAM.tx = f[0]; g.CAM.tz = f[1] + 4; g.CAM.ty = g.hAt(f[0], f[1]) + .8; g.CAM.yaw = 1.57; g.CAM.pitch = .15; g.CAM.dist = 6; }, f);
    await shot('web-spit', { wait: 500 });
    await G(() => { const g = __G; g.GT.paused = false; g.__lockCam = 0; });
  }
};
