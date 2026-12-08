// node test/harness.js test/s-spiders.js -> run 73: giant forest spiders (feature 4). SHOTS=1 also writes look-dev screenshots.
module.exports = async ({ G, log, shot, page }) => {
  const r = await G(() => {
    const g = __G, P = g.P, IN = g.IN, GT = g.GT, DT = 1 / 60, o = {};
    GT.paused = true; window.__noAutoQ = 1;
    const clearIn = () => { Object.assign(IN, { mx: 0, mz: 0, kx: 0, kz: 0, atkHeld: false, atkUp: false, atkEdge: false, atkUsed: false, blockHeld: false, mash: 0 }); P.sprintHeld = false; P.crouch = false; P.lock = null; for (const k in g.BUF) g.BUF[k] = -9; };
    const sim = (s, f) => { const n = Math.round(s / DT); for (let i = 0; i < n; i++) { GT.time += DT; g.step(DT); if (f && f(i * DT) === false) return i * DT; } return s; };
    const far = (x, z, r = 90, keep) => { for (const l of [g.wolves, g.GOBS, g.CROCS, g.SPIDERS, g.NPCS]) for (const a of l) if (a !== keep && !a.boss && Math.hypot(a.x - x, a.z - z) < r) { a.x += 600; a.hx = a.x; if (a.nest) a.nest = [a.x, a.z]; if (a.legs) a.legs = null; } };
    const freshP = (x, z, yaw = 0) => { clearIn(); g.tp(x, z); Object.assign(P, { yaw, st: 'move', t: 0, sta: 100, guard: 100, inv: 0, pinBy: null, td: null, alive: true, air: false, vx: 0, vz: 0, vy: 0, exhausted: false }); P.y = g.hAt(x, z); P.hp = g.maxHP ? g.maxHP() : 100; };
    const S = g.SPIDERS, H = g.hAt;
    o.n = S.length; o.nests = new Set(S.map((s) => s.group)).size; o.forest = S.every((s) => g.zoneAt(s.hx, s.hz) === 'forest');
    const sp = S[0], NX = sp.nest[0], NZ = sp.nest[1];
    const reset = (s, x, z, yaw = 0) => { Object.assign(s, { x, z, hx: x, hz: z, lx: x, lz: z, yaw, st: 'idle', t: 0, aware: 0, dead: 0, hp: s.max, cd: 0, raise: 0, air: 0, flip: 0, kx: 0, kz: 0, vx: 0, vz: 0, unseen: 9, nest: [x, z] }); s.y = H(x, z) + g.SPIDER.H * s.sc; s.legs = null; };
    // foot error vs the ground (cm) and leg reach from a solved pose
    const feet = (s) => { const q = g.spiderSolve(s); return { err: Math.max(...q.legs.map((l) => Math.abs(l.foot[1] - H(l.foot[0], l.foot[2])))), reach: Math.max(...q.legs.map((l) => l.reach)), knee: Math.min(...q.legs.map((l, i) => l.knee[1] - l.hip[1])) }; };
    // 1) at rest: body at its height, eight feet on the ground, knees above the hips
    far(NX, NZ, 120, sp); freshP(NX + 95, NZ); reset(sp, NX, NZ); sim(2);
    const f0 = feet(sp); o.rest = { err: f0.err, reach: f0.reach, knee: f0.knee, h: sp.y - H(sp.x, sp.z), st: sp.st };
    // 2) walking/skittering: planted feet don't move, the two tetrapods alternate, legs stay within reach
    const gait = (speed, turn) => { freshP(NX + 95, NZ); reset(sp, NX, NZ); sim(.5); let slide = 0, both = 0, reachMax = 0, errMax = 0, frames = 0, steps = 0; const prev = sp.legs.map((l) => ({ p: l.p.slice(), sw: l.sw }));
      const tgt = [NX + 60, NZ]; sp.st = 'test';
      for (let i = 0; i < 180; i++) {
        sp.yaw += turn ? turn * DT : 0; const vx = Math.sin(sp.yaw) * speed, vz = Math.cos(sp.yaw) * speed; sp.x += vx * DT; sp.z += vz * DT; sp.spd = speed; GT.time += DT; g.updateSpider(sp, DT); sp.st = 'test';
        sp.legs.forEach((l, k) => { if (!l.sw && !prev[k].sw) slide = Math.max(slide, Math.hypot(l.p[0] - prev[k].p[0], l.p[2] - prev[k].p[2])); if (l.sw && !prev[k].sw) steps++; prev[k] = { p: l.p.slice(), sw: l.sw }; });
        const sw = [0, 0]; sp.legs.forEach((l, k) => { if (l.sw) sw[((k % 4) + (k < 4 ? 0 : 1)) % 2]++; }); if (sw[0] && sw[1] && i >= 30) both++;
        const f = feet(sp); if (f.reach > reachMax) { reachMax = f.reach; o.rmI = i; const q = g.spiderSolve(sp); const li = q.legs.findIndex((l) => l.reach === f.reach); const l = sp.legs[li]; o.rmL = [li, l.sw, +(l.u || 0).toFixed(2), +(l.err || 0).toFixed(2), sp.legs.map((x) => x.sw ? 1 : 0).join('')].join('/'); } frames++; }
      return { slide, both: both / (frames - 30), reachMax, steps, at: o.rmI + ' ' + o.rmL, T: sp.gaitT }; };
    o.walk = gait(1.4, 0); o.run = gait(6.4, 0); o.turn = gait(1.0, 1.6);
    // 3) a slope: the body pitches, the feet still reach the ground
    {
      let best = null; for (let k = 0; k < 40000 && !best; k++) { const x = -1300 + (k % 200) * 13, z = -1300 + Math.floor(k / 200) * 13, sl = Math.abs(H(x, z + 1) - H(x, z - 1)) / 2, sx = Math.abs(H(x + 1, z) - H(x - 1, z)) / 2; if (sl > .22 && sl < .45 && sx < .1 && g.zoneAt(x, z) === 'forest' && g.depthAt(x, z) < .01) best = [x, z, sl]; }
      if (best) { freshP(best[0] + 95, best[1]); far(best[0], best[1], 60, sp); }
      if (best) { reset(sp, best[0], best[1], 0); sim(1.5); const f = feet(sp); o.slope = { sl: best[2], pitch: sp.pitch, err: f.err, reach: f.reach }; } else o.slope = null;
    }
    // 4) perception: Kael walks up in front -> chase
    reset(sp, NX, NZ, 0); freshP(NX, NZ + 12, Math.PI); sim(.2); let tChase = null; sim(6, (t) => { if (tChase === null && sp.hostile()) tChase = t; });
    o.see = { tChase, st: sp.st };
    // 5) bite: no block -> hurt; timed block -> parried (stagger); the bite is telegraphed (windup >= 0.5 s)
    const bite = (mode) => { reset(sp, NX, NZ, 0); freshP(NX, NZ + 2.2, Math.PI); Object.assign(sp, { st: 'chase', aware: 1, unseen: 0, cd: 0 }); const hp0 = P.hp; let wT = null, bT = null;
      IN.blockHeld = mode === 'early';
      sim(2, (t) => { if (sp.st === 'windup' && wT === null) wT = t; if (sp.st === 'windup' && mode === 'parry' && sp.t > .4) IN.blockHeld = true; if (sp.st === 'bite' && bT === null) bT = t; if (sp.st === 'recover' || sp.st === 'stagger') return false; });
      const out = { tell: bT - wT, st: sp.st, hpLoss: Math.round(hp0 - P.hp), move: sp.move, pst: P.st, blockAt: +(P.blockAt - GT.clock).toFixed(2), openAt: +(sp.openAt - GT.clock).toFixed(2) }; clearIn(); return out; };
    o.biteHit = bite('none'); o.biteParry = bite('parry');
    // 6) leap: from 7 m, blocking doesn't help (unblockable), Kael is knocked down; an open window after the landing
    {
      reset(sp, NX, NZ, 0); freshP(NX, NZ + 7, Math.PI); Object.assign(sp, { st: 'chase', aware: 1, unseen: 0, cd: 0, wantLeap: 1 }); IN.blockHeld = true; const hp0 = P.hp; let leapT = null, apex = 0, landed = null, open = false, gotDown = false;
      sim(5, (t) => { if (sp.st === 'windup' && sp.move !== 'leap' && sp.t > .01) { reset(sp, NX, NZ, 0); Object.assign(sp, { st: 'chase', aware: 1, unseen: 0, cd: 0, wantLeap: 1 }); }
        if (sp.st === 'leap' && leapT === null) leapT = t; if (sp.st === 'leap') apex = Math.max(apex, sp.y - H(sp.x, sp.z)); if (leapT !== null && sp.st === 'recover' && landed === null) landed = t; if (sp.open()) open = true; if (P.st === 'down') gotDown = true; if (landed !== null && t > landed + .3) return false; });
      o.leap = { leapT, apex, dur: landed - leapT, hpLoss: Math.round(hp0 - P.hp), down: gotDown, open, d: Math.hypot(sp.x - P.x, sp.z - P.z) }; clearIn();
    }
    // 7) kill: hurt to death -> dead, flips over, curls the legs, silk + XP, leaves foes()
    {
      reset(sp, NX, NZ, 0); freshP(NX, NZ + 3, Math.PI); P.st = 'move'; const silk0 = g.SYS.silk || 0, xp0 = g.SYS.xp, lv0 = g.SYS.lv; const inFoes0 = g.foes().includes(sp);
      const dead = sp.hurt(9999, 0, 1, 'heavy'); if (dead) g.onFoeKilled(sp, false); sim(1.2); g.drawSpiders();
      const q = g.spiderSolve(sp), kneesUp = q.legs.filter((l) => l.foot[1] > sp.y).length;
      o.kill = { dead: sp.dead, flip: sp.flip, kneesUp, silk: (g.SYS.silk || 0) - silk0, xp: g.SYS.xp !== xp0 || g.SYS.lv !== lv0, inFoes0, inFoes1: g.foes().includes(sp), bodyH: sp.y - H(sp.x, sp.z) };
      const gold0 = g.SYS.gold || 0, ns = g.SYS.silk; g.sellSilk(); o.sell = { gold: (g.SYS.gold || 0) - gold0, silk: g.SYS.silk, had: ns };
    }
    // 8) draw: bones finite; cost of update + draw for one nest in view
    {
      reset(sp, NX, NZ, 0); freshP(NX, NZ + 9, Math.PI); sim(.5); g.drawSpiders(); const B = sp.ob.bones; o.finite = Array.from(B.slice(0, 18 * 12)).every(isFinite); o.vis = sp.ob.vis;
      const t0 = performance.now(); for (let i = 0; i < 120; i++) { for (const s of S) if (Math.hypot(s.x - P.x, s.z - P.z) < 190) g.updateSpider(s, DT); g.drawSpiders(); } o.ms = (performance.now() - t0) / 120;
    }
    GT.paused = false; return o;
  });
  const f = (v, n = 3) => (typeof v === 'number' ? +v.toFixed(n) : v);
  log('12 spiders in 4 forest nests', r.n === 12 && r.nests === 4 && r.forest, `n=${r.n} nests=${r.nests} forest=${r.forest}`);
  log('rest: 8 feet on the ground, knees above the hips', r.rest.err < .03 && r.rest.reach < 1 && r.rest.knee > .1 && Math.abs(r.rest.h - .42) < .08, JSON.stringify(Object.fromEntries(Object.entries(r.rest).map(([k, v]) => [k, f(v)]))));
  for (const k of ['walk', 'run', 'turn']) { const q = r[k]; log(`gait ${k}: planted feet don't slide, tetrapods alternate, legs in reach`, q.slide < .002 && q.both < .05 && q.reachMax <= 1.0 && q.steps > 8, `slide ${f(q.slide, 4)} m, both-groups-swinging ${f(q.both)}, reach ${f(q.reachMax)} @${q.at}, steps ${q.steps}, T ${f(q.T)}`); }
  log('slope: body pitches, feet on the ground', r.slope && r.slope.err < .05 && Math.abs(r.slope.pitch) > .1 && r.slope.reach < 1, JSON.stringify(r.slope));
  log('sees Kael at 12 m and attacks', r.see.tChase !== null && r.see.tChase < 3, JSON.stringify(r.see));
  log('bite: telegraphed >= 0.5 s, hurts', r.biteHit.tell >= .5 && r.biteHit.hpLoss > 0 && r.biteHit.move === 'bite', JSON.stringify(r.biteHit));
  log('bite: a timed block parries it (stagger, no damage)', r.biteParry.st === 'stagger' && r.biteParry.hpLoss === 0, JSON.stringify(r.biteParry));
  log('leap: unblockable, knocks Kael down, open window after', r.leap.leapT !== null && r.leap.hpLoss > 0 && r.leap.down && r.leap.open && r.leap.apex > .8, JSON.stringify(Object.fromEntries(Object.entries(r.leap).map(([k, v]) => [k, f(v)]))));
  log('kill: on its back, legs curled up, silk + XP, out of foes()', r.kill.dead && r.kill.flip > 3 && r.kill.kneesUp >= 6 && r.kill.silk >= 1 && r.kill.xp && r.kill.inFoes0 && !r.kill.inFoes1, JSON.stringify(r.kill));
  log('merchant buys silk', r.sell.gold === r.sell.had * 12 && r.sell.silk === 0, JSON.stringify(r.sell));
  log('bones finite, drawn; cost', r.finite && r.vis && r.ms < 2, `ms/frame ${f(r.ms)}`);
  if (process.env.SHOTS) {
    await G(() => { const g = __G, s = g.SPIDERS[0], P = g.P; g.GT.paused = true; g.GT.tod = .3; Object.assign(s, { st: 'idle', dead: 0, flip: 0, hp: s.max, air: 0, raise: 0, yaw: 2.4 }); s.legs = null; g.tp(s.x - Math.sin(.9) * 4.5, s.z - Math.cos(.9) * 4.5); P.yaw = .9; g.CAM.yaw = .9 + Math.PI; for (let i = 0; i < 60; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } g.GT.paused = false; });
    await shot('spider-idle', { wait: 600 });
    await G(() => { const g = __G, s = g.SPIDERS[0]; g.GT.paused = true; Object.assign(s, { st: 'windup', move: 'bite', t: .4, raise: 1 }); for (let i = 0; i < 10; i++) { g.GT.time += 1 / 60; g.updateSpider(s, 1 / 60); s.st = 'windup'; s.t = .4; s.raise = 1; } g.GT.paused = false; });
    await shot('spider-rear', { wait: 300 });
  }
};
