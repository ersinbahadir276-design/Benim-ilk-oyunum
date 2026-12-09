// node test/harness.js test/s-golems.js  -> rock golems (feature 4): sculpted 11-bone model, 4 golems in the Kayalık
// Dağlar; dormant boulder -> wakes when Kael comes near (crouching gets closer) -> heavy biped walk with world-pinned
// feet + two-bone leg IK; swipe (blockable/parryable), slam (unblockable ground ring), rock throw (unblockable, landing
// ring); stone skin (front ×0.55, back core ×1.8, heavy ×1); parry -> stagger; death heap, XP, altar respawn; cost.
// SHOTS=1 adds look-dev screenshots (golem-dormant / golem-stand / golem-slam / golem-throw / golem-dead).
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const info = await G(() => { const g = __G, L = g.GOLEMS;
    return { n: L.length, model: !!(L[0] && L[0].R), zone: L.filter((o) => g.zoneAt(o.x, o.z) !== 'mountain').length, water: L.filter((o) => g.depthAt(o.x, o.z) > .01).length,
      bad: L.filter((o) => ![o.x, o.z, o.yaw].every(isFinite)).length, lv: L.map((o) => o.lv || 0), max: L.map((o) => o.max), st: L.map((o) => o.st),
      gap: Math.min(...L.flatMap((a, i) => L.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.z - b.z)))).toFixed(0) }; });
  log('4 golem, hepsi Kayalık Dağlar\'da, karada, uykuda', info.n === 4 && info.model && info.zone === 0 && info.water === 0 && info.bad === 0 && info.st.every((s) => s === 'dormant'), JSON.stringify(info));

  await G(() => { const g = __G, GL = g.GOL;
    window.__feet = (o) => { const d = o.R.def; return [0, 1].map((l) => { const K = GL.KN[l], A = GL.AN[l]; return g.boneW(d, [8, 10][l], [A[0] - K[0], A[1] - K[1], A[2] - K[2]], o.sc); }); };
    window.__flat = (x0, z0) => { for (let r = 0; r < 1300; r += 6) for (let a = 0; a < 6.28; a += .35) { const x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r;
      if (g.depthAt(x, z) > 0 || g.zoneAt(x, z) === 'lair') continue; let ok = true; for (let k = -12; k <= 12 && ok; k += 3) for (let j = -12; j <= 12 && ok; j += 3) if (Math.abs(g.hAt(x + k, z + j) - g.hAt(x, z)) > .05 || g.depthAt(x + k, z + j) > 0) ok = false; if (ok) return [x, z]; } return null; };
    window.__park = (o, x, z, yaw, st) => { Object.assign(o, { x, z, hx: x, hz: z, y: g.hAt(x, z), yaw, st: st || 'chase', t: 0, dead: 0, vx: 0, vz: 0, spd: 0, legs: null, by: null, roll: 0, kx: 0, kz: 0, aware: st === 'dormant' ? 0 : 1, hp: o.max, _yw: undefined, wy: 0, flash: 0, cd: 0, thCd: 0, move: null, rock: null, crouch: st === 'dormant' ? .55 : 0, glow: st === 'dormant' ? 0 : 1, pz: null, jolt: 0, unseen: 0, ls: [g.P.x, g.P.z] }); };
    window.__away = (keep) => { for (const o of g.GOLEMS) if (o !== keep) { o.x = o.hx + 5000; o.z = o.hz; } };
    window.__heroAt = (x, z, yaw) => { const P = g.P; P.x = x; P.z = z; P.y = g.hAt(x, z); P.vx = P.vz = 0; P.st = 'move'; P.t = 0; P.alive = true; P.hp = 5000; P.inv = 0; P.crouch = false; P.air = false; P.noise = 0; P.counterT = 0; if (yaw !== undefined) P.yaw = yaw; P.rag.ang = 0; };
    window.__tick = (o, n, each) => { for (let i = 0; i < n; i++) { g.GT.clock += 1 / 60; g.GT.time += 1 / 60; if (each && each(i) === false) break; g.updateGolems(1 / 60); g.drawGolems(g.GT.time); } };
  });
  const flat = await G(() => { const g = __G, o = g.GOLEMS[0]; return __flat(o.hx, o.hz); });
  log('düz zemin bulundu', !!flat);
  if (!flat) return;

  // 1) dormant: squats low, runes dark, not hostile, wakes standing at 8 m; crouched Kael gets to 6 m without waking it
  const dor = await G((f) => { const g = __G, o = g.GOLEMS[0], P = g.P; __away(o); __park(o, f[0], f[1], 0, 'dormant'); __heroAt(f[0], f[1] + 20, Math.PI);
    __tick(o, 30); const body = +(o.R.ob.pos[1] - g.hAt(o.x, o.z)).toFixed(2), em = o.R.ob.em.slice(), host = o.hostile();
    P.crouch = true; P.z = f[1] + 6.2; __tick(o, 60); const crouch6 = o.st; P.crouch = false; P.z = f[1] + 8; __tick(o, 2); const stand8 = o.st;
    return { body, em: em.map((v) => +v.toFixed(2)), host, crouch6, stand8 }; }, flat);
  log('uykuda: çömelmiş kaya gibi, rünler sönük, düşmanca değil', dor.body < .55 && dor.em.every((v) => v < 0) && !dor.host, JSON.stringify(dor));
  log('çömelerek 6 m\'ye kadar sokulunca uyanmaz, ayakta 8 m\'de uyanır', dor.crouch6 === 'dormant' && dor.stand8 === 'wake', `${dor.crouch6} / ${dor.stand8}`);
  // 2) wake: rises over ~2 s, runes light up, then chases
  const wk = await G(() => { const g = __G, o = g.GOLEMS[0]; let maxB = 0, t = 0; __tick(o, 200, (i) => { maxB = Math.max(maxB, o.R.ob.pos[1] - g.hAt(o.x, o.z)); if (o.st !== 'wake' && !t) t = i; });
    return { t: +(t / 60).toFixed(2), st: o.st, glow: +o.glow.toFixed(2), body: +maxB.toFixed(2), em: o.R.ob.em.map((v) => +v.toFixed(2)), mark: g.markFor(o, 'golem') }; });
  log('uyanış: ~2,2 sn\'de kalkar, rünler yanar, kovalamaya başlar', wk.t > 2 && wk.t < 2.5 && wk.glow > .9 && wk.body > .85 && wk.em.every((v) => v > 0) && ['chase', 'windup', 'strike', 'recover'].includes(wk.st), JSON.stringify(wk));

  // 3) standing still on flat ground: both feet on the ground
  const stand = await G((f) => { const g = __G, o = g.GOLEMS[0]; __park(o, f[0], f[1], .5, 'idle'); __heroAt(f[0] + 80, f[1] + 80); __tick(o, 40); const F = __feet(o);
    return { err: F.map((p) => +(p[1] - .12 - g.hAt(p[0], p[2])).toFixed(3)), reach: +o.reach.toFixed(3), body: +(o.R.ob.pos[1] - g.hAt(o.x, o.z)).toFixed(2) }; }, flat);
  log('ayakta: iki ayak bileği de rest yüksekliğinde (±2 cm)', stand.err.every((e) => Math.abs(e) < .02) && stand.reach < .995, JSON.stringify(stand));
  // 4) walking: one foot at a time, planted foot pinned (slide per metre small), feet never sink
  const walk = await G((f) => { const g = __G, o = g.GOLEMS[0]; __park(o, f[0], f[1], 0, 'idle'); o.t = -999; const dt = 1 / 60; let prev = [null, null], slide = 0, dist = 0, sink = 0, both = 0, frames = 0, reach = 0, steps = 0, lastSw = [0, 0];
    for (let i = 0; i < 360; i++) { const px = o.x, pz = o.z; o.x += Math.sin(o.yaw) * 1.5 * dt; o.z += Math.cos(o.yaw) * 1.5 * dt; o.yaw += .25 * dt; o.y = g.hAt(o.x, o.z); dist += Math.hypot(o.x - px, o.z - pz);
      const k = Math.min(1, dt * 8); o.vx += ((o.x - px) / dt - o.vx) * k; o.vz += ((o.z - pz) / dt - o.vz) * k; o.spd = Math.hypot(o.vx, o.vz); g.golPose(o, dt); g.drawGolems(i * dt);
      const F = __feet(o); if (o.legs[0].sw && o.legs[1].sw) both++; for (let l = 0; l < 2; l++) { if (o.legs[l].sw && !lastSw[l]) steps++; lastSw[l] = o.legs[l].sw; }
      if (i > 60) { frames++; reach = Math.max(reach, o.reach); F.forEach((p, l) => { const e = p[1] - .12 - g.hAt(p[0], p[2]); sink = Math.min(sink, e); if (!o.legs[l].sw && prev[l]) slide += Math.hypot(p[0] - prev[l][0], p[2] - prev[l][2]); prev[l] = o.legs[l].sw ? null : p; }); }
      if (i === 60) { dist = 0; } }
    return { slide: +(slide / 2 / dist).toFixed(4), dist: +dist.toFixed(2), sink: +sink.toFixed(3), both, steps, reach: +reach.toFixed(3) }; }, flat);
  log('yürüyüş: tek tek adım, basan ayak kaymıyor (<0,06 m/m), gömülmüyor', walk.slide < .06 && walk.sink > -.02 && walk.both === 0 && walk.steps >= 6 && walk.reach < .996, JSON.stringify(walk));

  // 5) swipe: tell (red "!"), hits a standing Kael; a block timed from the late tell parries -> stagger (open)
  const sw = await G((f) => { const g = __G, o = g.GOLEMS[0], P = g.P; __park(o, f[0], f[1], 0); __heroAt(f[0], f[1] + 2.6, Math.PI); g.Math_random = Math.random; g.golStart(o, 'swipe'); o.lastMove = 'swipe';
    let mark = null, wind = -1, hit = -1, hp0 = P.hp; __tick(o, 150, (i) => { P.inv = 0; if (P.st !== 'move') P.st = 'move'; if (o.st === 'windup' && wind < 0) { wind = i + 1; mark = g.markFor(o, 'golem'); } if (hit < 0 && P.hp < hp0) hit = i; });
    Math.random = g.Math_random; return { move: o.lastMove, wind, hit, dmg: Math.round(hp0 - P.hp), mark, tell: +((hit - wind) / 60).toFixed(2) }; }, flat);
  log('savurma: kırmızı "!" ile ~1 sn hazırlık, ayaktaki Kael\'e vurur', sw.move === 'swipe' && sw.mark && sw.mark[0] === '!' && sw.hit > 0 && sw.dmg > 10 && sw.tell > .9, JSON.stringify(sw));
  const par = await G((f) => { const g = __G, o = g.GOLEMS[0], P = g.P; __park(o, f[0], f[1], 0); __heroAt(f[0], f[1] + 2.6, Math.PI); const r = Math.random; const hp0 = P.hp; let res = null; g.golStart(o, 'swipe');
    __tick(o, 150, () => { P.inv = 0; if (o.st === 'windup' && o.t > g.GOL.swipe.parry + .05 && P.st !== 'block' && P.st !== 'parry') { P.st = 'block'; P.blockAt = g.GT.clock; } if (o.st === 'stagger') { res = { st: o.st, open: o.open(), dmg: hp0 - P.hp, pos: Math.round(o.pos || 0) }; return false; } });
    Math.random = r; P.st = 'move'; return res; }, flat);
  log('savuşturma: geç hazırlıkta blok → golem sendeler, açık kalır, can gitmez', !!par && par.open && par.dmg === 0, JSON.stringify(par));
  // 6) slam: ring + "!!", unblockable (a block doesn't help), knocks down; i-frames avoid it
  const sl = await G((f) => { const g = __G, o = g.GOLEMS[0], P = g.P; const run = (mode) => { __park(o, f[0], f[1], 0); __heroAt(f[0], f[1] + 2.2, Math.PI); const r = Math.random; g.golStart(o, 'slam'); o.lastMove = 'slam'; const hp0 = P.hp; let ring = 0, mark = null;
      __tick(o, 170, (i) => { if (mode === 'block' && P.st !== 'block') { P.st = 'block'; P.blockAt = g.GT.clock - 5; } if (mode === 'dodge') P.inv = .5; else P.inv = 0; if (mode === 'none' && P.st !== 'move' && P.st !== 'down') P.st = 'move';
        if (o.st === 'windup' && !mark) { mark = g.markFor(o, 'golem'); ring = (g.RINGS || []).filter ? 1 : 0; } });
      Math.random = r; const out = { move: o.lastMove, mark, dmg: Math.round(hp0 - P.hp), down: P.st === 'down' || P.rag.ang > .1 }; P.st = 'move'; P.rag.ang = 0; P.inv = 0; return out; };
    return { none: run('none'), block: run('block'), dodge: run('dodge') }; }, flat);
  log('yere vurma: "!!" işareti, bloklanamaz (blokta da hasar), kaçınma kurtarır', sl.none.move === 'slam' && sl.none.mark && sl.none.mark[0] === '!!' && sl.none.dmg > 15 && sl.block.dmg > 15 && sl.dodge.dmg === 0, JSON.stringify(sl));
  // 7) throw: at 15 m it pulls a rock out of the ground, lifts it and hurls it; a still Kael is hit; side-stepping avoids it
  const th = await G((f) => { const g = __G, o = g.GOLEMS[0], P = g.P; const run = (move) => { __park(o, f[0], f[1], 0); __heroAt(f[0], f[1] + 15, Math.PI); o.cd = 0; o.thCd = 0; const hp0 = P.hp; let held = 0, flew = 0, maxY = -1e9, rel = -1, landT = -1; g.golStart(o, 'throw'); o.lastMove = 'throw';
      __tick(o, 260, (i) => { P.inv = 0; if (P.st !== 'move' && P.st !== 'down') P.st = 'move'; const r = g.GROCKS.find((q) => q.on); if (r && r.held) held++; if (r && !r.held) { flew++; maxY = Math.max(maxY, r.p[1]); if (rel < 0) rel = i; } if (rel > 0 && !r && landT < 0) landT = i;
        if (move && rel > 0) { P.x += 7 / 60; } });
      const out = { move: o.lastMove, held, flew, arc: +(maxY - g.hAt(P.x, P.z)).toFixed(1), dmg: Math.round(hp0 - P.hp), flight: +((landT - rel) / 60).toFixed(2) }; P.st = 'move'; P.rag.ang = 0; return out; };
    return { still: run(false), side: run(true) }; }, flat);
  log('kaya fırlatma: yerden söker, kaldırır, kavisle atar; duran Kael\'e isabet', th.still.move === 'throw' && th.still.held > 30 && th.still.flew > 10 && th.still.arc > 2.5 && th.still.dmg > 15, JSON.stringify(th.still));
  log('kaya fırlatma: yana koşan Kael\'i ıskalar', th.side.dmg === 0, JSON.stringify(th.side));
  // 8) stone skin: a light blow from the front x0.55 ("TAŞ"), from behind x1.8 ("ÇEKİRDEK"), a heavy blow from the front x1
  const sk = await G((f) => { const g = __G, o = g.GOLEMS[0]; __park(o, f[0], f[1], 0); const k = (kind, ux, uz) => { const v = o.dmgK(kind, ux, uz); return [+v.toFixed(2), o._tag]; };
    return { front: k('light1', 0, -1), back: k('light1', 0, 1), side: k('light2', 1, 0), heavy: k('heavy', 0, -1) }; }, flat);
  log('taş deri: önden hafif ×0,55, arkadan çekirdek ×1,8, önden ağır ×1', sk.front[0] === .55 && sk.front[1] === 'TAŞ ' && sk.back[0] === 1.8 && sk.back[1] === 'ÇEKİRDEK ' && sk.heavy[0] === 1, JSON.stringify(sk));
  const real = await G((f) => { const g = __G, o = g.GOLEMS[0], P = g.P; __park(o, f[0], f[1], 0); o.hp = o.max = 1e6; const go = (dz, yaw) => { __heroAt(f[0], f[1] + dz, yaw); P.combo = 0; const h0 = o.hp; const r = Math.random; Math.random = () => .5; g.doHit('light1'); Math.random = r; return Math.round(h0 - o.hp); };
    const front = go(2.4, Math.PI), back = go(-2.4, 0); return { front, back, ratio: +(back / front).toFixed(2) }; }, flat);
  log('gerçek vuruşta: arkadan vuruş önden vuruşun ~3,3 katı', real.front > 0 && real.ratio > 3 && real.ratio < 3.6, JSON.stringify(real));
  // 9) never flinches from a light blow (keeps attacking); hurt while dormant wakes it
  const nf = await G((f) => { const g = __G, o = g.GOLEMS[0]; __park(o, f[0], f[1], 0); o.hp = o.max = 900; o.st = 'windup'; o.move = 'swipe'; o.t = .3; o.hurt(20, 0, 1, 'light1'); const st1 = o.st;
    __park(o, f[0], f[1], 0, 'dormant'); o.hurt(5, 0, 1, 'arrow'); return { st1, st2: o.st }; }, flat);
  log('hafif vuruşla irkilmez (hazırlık sürer); uykudayken vurulunca uyanır', nf.st1 === 'windup' && nf.st2 === 'wake', JSON.stringify(nf));
  if (process.env.SHOTS) {
    await G((f) => { const g = __G, o = g.GOLEMS[0], P = g.P, opt = g.GFXOPT.find((q) => /grass|cim|çim/i.test(q.k)); if (opt) { g.SYS[opt.k] = opt.vals.length - 1; g.gfxCycle(opt.k); }
      __park(o, f[0], f[1], 2.4, 'dormant'); __heroAt(f[0] + 40, f[1] + 40); __tick(o, 30); g.__lockCam = 1; g.CAM.tx = f[0]; g.CAM.tz = f[1]; g.CAM.ty = g.hAt(f[0], f[1]) + 1.1; g.CAM.yaw = 1.3; g.CAM.pitch = .25; g.CAM.dist = 6.5; g.GT.paused = true; }, flat);
    await shot('golem-dormant', { wait: 700 });
    await G((f) => { const g = __G, o = g.GOLEMS[0]; g.GT.paused = false; __park(o, f[0], f[1], 2.4, 'idle'); o.t = -99; __tick(o, 40); g.GT.paused = true; }, flat);
    await shot('golem-stand', { wait: 500 });
    await G((f) => { const g = __G, o = g.GOLEMS[0]; g.GT.paused = false; __park(o, f[0], f[1], 2.4); o.move = 'slam'; o.st = 'windup'; o.t = 0; __tick(o, 62, () => { o.st = 'windup'; o.move = 'slam'; }); g.CAM.yaw = 1.9; g.GT.paused = true; }, flat);
    await shot('golem-slam', { wait: 500 });
    await G((f) => { const g = __G, o = g.GOLEMS[0], P = g.P; g.GT.paused = false; __park(o, f[0], f[1], 2.4); __heroAt(f[0] + Math.sin(2.4) * 15, f[1] + Math.cos(2.4) * 15); o.thCd = 0; g.golStart(o, 'throw'); __tick(o, 68); g.CAM.yaw = 1.1; g.GT.paused = true; }, flat);
    await shot('golem-throw', { wait: 500 });
    await G(() => { const g = __G; g.GT.paused = false; });
  }
  // 10) death: falls into a heap, XP, out of foes(); altar rest brings it back dormant at home
  const dead = await G((f) => { const g = __G, o = g.GOLEMS[0]; __park(o, f[0], f[1], 0); o.hp = o.max; const xp0 = g.SYS.xp, lv0 = g.SYS.lv, k = o.hurt(o.hp + 10, 0, 1, 'heavy'); if (k) g.onFoeKilled(o);
    __tick(o, 120); return { k, st: o.st, inFoes: g.foes().includes(o), xp: g.SYS.xp - xp0 + (g.SYS.lv - lv0) * 1000, body: +(o.R.ob.pos[1] - g.hAt(o.x, o.z)).toFixed(2), kills: g.SYS.golemKills }; }, flat);
  log('ölüm: taş yığınına çöker, XP verir, düşman listesinden çıkar', dead.k && dead.st === 'dead' && !dead.inFoes && dead.xp > 0 && dead.body < .5 && dead.kills >= 1, JSON.stringify(dead));
  if (process.env.SHOTS) { await G(() => { const g = __G, o = g.GOLEMS[0]; g.CAM.tx = o.x; g.CAM.tz = o.z; g.CAM.ty = g.hAt(o.x, o.z) + .6; g.CAM.yaw = 2.2; g.GT.paused = true; }); await shot('golem-dead', { wait: 500 }); await G(() => { __G.GT.paused = false; __G.__lockCam = 0; }); }
  const rev = await G(() => { const g = __G, o = g.GOLEMS[0]; g.restAt && g.restAt(0); return { dead: o.dead, st: o.st, hp: o.hp === o.max, home: Math.hypot(o.x - o.hx, o.z - o.hz) < .01 }; });
  log('sunakta dinlenince golem yerinde, uykuda yeniden oluşur', !rev.dead && rev.st === 'dormant' && rev.hp && rev.home, JSON.stringify(rev));
  // 11) leash: dragged far from home it walks back and squats down dormant again
  const ret = await G((f) => { const g = __G, o = g.GOLEMS[0]; __park(o, f[0], f[1], 0); o.hx = f[0]; o.hz = f[1] - 4; __heroAt(f[0] + 150, f[1]); o.unseen = 20; o.sees = false; o.seeT = 1; const tr = []; __tick(o, 60 * 12, (i) => { if (i % 60 === 0) tr.push(o.st + ':' + Math.hypot(o.x - o.hx, o.z - o.hz).toFixed(1) + ':' + o.x.toFixed(1) + ',' + o.z.toFixed(1)); }); return { st: o.st, home: +Math.hypot(o.x - o.hx, o.z - o.hz).toFixed(1), tr: tr.join(' '), h: [o.hx.toFixed(1), o.hz.toFixed(1)] }; }, flat);
  log('Kael kaybolunca yerine döner ve yeniden uykuya çömelir', ret.st === 'dormant' && ret.home < 1.5, JSON.stringify(ret));
  // 12) cost per frame: one golem fighting next to Kael (AI + legs + pose + FK + draw prep)
  const cost = await G((f) => { const g = __G, o = g.GOLEMS[0], P = g.P; __park(o, f[0], f[1], 0); __heroAt(f[0], f[1] + 6, Math.PI); const t0 = performance.now(); __tick(o, 600, () => { P.hp = 5000; P.inv = 0; if (P.st !== 'move') P.st = 'move'; }); return +((performance.now() - t0) / 600).toFixed(3); }, flat);
  log('maliyet: savaşan bir golem kare başına < 0,15 ms', cost < .15, cost + ' ms');
};
