// node test/harness.js test/s-boneleak.js -> run 70: audit for "stuck pose" leaks in Kael's skeleton.
// Run 68/69 found two bugs of one class: a pass wrote a relative rotation into a bone that applyPose never rewrites (the
// collarbones), so the change compounded every frame and stayed for the rest of the game. This test looks for that class
// on every bone, through every kind of action:
//  1) ownership: in a given pose state, poison every bone's rotation and call applyPose again; bones whose result changes
//     are "unowned" (applyPose + the clip layer don't set them from scratch, they carry last frame's value forward);
//  2) drift: settle at rest, record every bone, run one action, settle at rest again; any unowned bone that is not back
//     where it was is a leak (something wrote into it and nothing put it back). Owned bones are rebuilt every frame, so
//     they can't leak; they are listed for information only.
module.exports = async ({ G, log }) => {
  const r = await G(() => {
    const g = __G, P = g.P, S = g.SK, H = g.HB, IN = g.IN, GT = g.GT, DT = 1 / 60, o = { own: {}, acts: [] };
    GT.paused = true; window.__noAutoQ = 1;
    const names = []; for (const k in H) names[H[k]] = k;
    const nm = (i) => names[i] || ('#' + i);
    const ang = (a, b) => { let tr = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) tr += a[i * 3 + j] * b[i * 3 + j]; return Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))) * 57.2958; };
    const cp = () => S.R.map((m) => Array.from(m));
    const mm = (a, b) => { const c = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return c; };
    const rX = (t) => [1, 0, 0, 0, Math.cos(t), -Math.sin(t), 0, Math.sin(t), Math.cos(t)], rZ = (t) => [Math.cos(t), -Math.sin(t), 0, Math.sin(t), Math.cos(t), 0, 0, 0, 1];
    const clearIn = () => { Object.assign(IN, { mx: 0, mz: 0, kx: 0, kz: 0, wx: 0, wz: 0, atkHeld: false, atkUp: false, blockHeld: false, mash: 0 }); P.sprintHeld = false; P.crouch = false; P.lock = null; for (const k in g.BUF) g.BUF[k] = -9; };
    const step = () => { GT.time += DT; g.step(DT); };
    const sim = (s) => { for (let i = 0; i < Math.round(s / DT); i++) step(); };
    const p0 = [30, 420];
    const far = () => { for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - P.x, a.z - P.z) < 60) { a.x += 400; a.hx = a.x; } };
    const rest = () => { clearIn(); g.tp(p0[0], p0[1]); Object.assign(P, { st: 'move', t: 0, yaw: 0, alive: true, hp: P.hpMax || 100, sta: 100, vx: 0, vz: 0, vy: 0, air: false, shOff: 0, cbtAt: -99, charge: 0 }); P.cbt = 0; g.CAM.yaw = 0; far(); if (g.SHEA) { g.SHEA.mode = 'hand'; g.SHEA.ph = null; g.SHEA.idle = 0; } sim(6); };
    // ownership test for the current state (applyPose must be pure in its inputs: checked with an unpoisoned repeat)
    const own = (tag) => {
      const R0 = cp(), root = S.root.slice();
      const run = (poison) => { S.R.forEach((m, i) => { S.R[i] = poison ? mm(rX(.4), mm(rZ(.3), R0[i])) : R0[i].slice(); }); S.root = root.slice(); g.applyPose(P.ps); return cp(); };
      const c = run(true), a = run(false), b = run(false);
      const impure = [], un = [];
      for (let i = 0; i < S.R.length; i++) { if (ang(a[i], b[i]) > .01) impure.push(nm(i)); if (ang(a[i], c[i]) > .01) un.push(i); }
      S.R.forEach((m, i) => { S.R[i] = R0[i]; }); S.root = root;
      o.own[tag] = { un: un.map(nm), impure };
      return un;
    };
    // ownership without the pose base (SKB, run 70): the bones that used to carry their value forward are the ones to watch
    const on0 = g.SKB.on; g.SKB.on = 0; rest(); const unRest = own('rest'); g.SKB.on = on0; rest(); o.ownOn = own('rest+SKB').length;
    // also learn ownership in a few moving states (bones the clip layer drives only in some states)
    IN.mz = 1; sim(1); own('walk'); IN.run = 1; P.sprintHeld = true; sim(1); own('sprint'); clearIn(); IN.run = 0;
    P.crouch = true; IN.mz = .6; sim(1); own('crouch'); clearIn();
    rest(); g.startLight(0); sim(.15); own('attack'); rest();
    IN.blockHeld = true; P.st = 'block'; sim(.4); own('block'); clearIn(); rest();
    // per-frame writers of unowned bones (end-of-frame value != start-of-frame value), counted over all actions
    const writers = {};
    const watch = (s) => { for (let i = 0; i < Math.round(s / DT); i++) { const a = unRest.map((b) => Array.from(S.R[b])); step(); unRest.forEach((b, k) => { if (ang(a[k], S.R[b]) > .05) writers[nm(b)] = (writers[nm(b)] || 0) + 1; }); } };
    const tg = () => { const f = g.GOBS.find((x) => !x.dead && !x.boss); f.x = P.x; f.z = P.z + 6; f.y = g.hAt(f.x, f.z); f.st = 'idle'; f.vx = f.vz = 0; return f; };
    const ACTS = [
      ['walk', () => { IN.mz = 1; watch(2); }],
      ['sprint', () => { IN.mz = 1; IN.run = 1; P.sprintHeld = true; watch(2); IN.run = 0; }],
      ['turn in place', () => { for (let i = 0; i < 90; i++) { P.yaw += .05; watch(DT); } }],
      ['crouch walk', () => { P.crouch = true; IN.mz = .7; watch(2); }],
      ['light combo', () => { for (let c = 0; c < 3; c++) { g.startLight(c); watch(.55); } }],
      ['heavy', () => { P.charge = .6; g.startHeavy(); watch(1.4); }],
      ['run attack', () => { IN.mz = 1; watch(.6); g.startRunAtk(); watch(.9); }],
      ['jump + jump attack', () => { g.startJump(); watch(.25); g.startJumpAtk(); watch(1.5); }],
      ['dodge (4 ways)', () => { for (const [x, z] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { IN.wx = x; IN.wz = z; g.startDodge(); watch(.8); } IN.wx = IN.wz = 0; }],
      ['block + parry window', () => { IN.blockHeld = true; P.st = 'block'; P.blockAt = GT.clock; watch(.8); IN.blockHeld = false; watch(.3); }],
      ['lock-on strafe', () => { const f = tg(); P.lock = f; P.cbtAt = GT.clock; for (const [x, z] of [[1, 0], [-1, 0], [0, -1], [.6, .6]]) { IN.mx = x; IN.mz = z; for (let i = 0; i < 60; i++) { tg(); P.lock = f; watch(DT); } } P.lock = null; far(); }],
      ['hurt (front/side/back)', () => { for (const a of [0, 1.6, 3.1]) { const src = { x: P.x + Math.sin(a) * 2, z: P.z + Math.cos(a) * 2 }; g.hitPlayer({ src, dmg: 5 }); watch(.7); } }],
      ['kneel use', () => { g.startUse('kneel', [P.x + 2, P.z]); watch(2); }],
      ['greet use', () => { g.startUse('inter', null); watch(1.6); }],
      ['bow shot (sheathe + draw back)', () => { g.SYS.craft = { quiver: 1 }; P.bowCd = 0; g.useBow(); while (P.st === 'shoot') watch(DT); watch((g.SHEA ? g.SHEA.linger + g.SHEA.tDr : 0) + 1); }],
    ];
    const suite = (on) => { g.SKB.on = on; rest(); const R0 = cp(), acts = [];
    for (const [name, fn] of ACTS) {
      let err = null; try { fn(); } catch (e) { err = String(e).slice(0, 120); }
      rest();
      const R1 = cp(), drift = [], ownDrift = [];
      for (let i = 0; i < S.R.length; i++) { if (/^cape/.test(nm(i))) continue; const d = ang(R0[i], R1[i]); if (d > .3) (unRest.includes(i) ? drift : ownDrift).push(nm(i) + ' ' + d.toFixed(1)); }
      acts.push({ name, err, drift, ownDrift: ownDrift.length });
      // re-baseline so one leak isn't blamed on every later action
      R1.forEach((m, i) => { R0[i] = m; });
    } return acts; };
    o.off = suite(0); o.acts = suite(1); g.SKB.on = 1;
    o.writers = writers; o.nUn = unRest.length; o.nB = S.R.length;
    return o;
  });
  console.log(JSON.stringify(r.own));
  console.log('per-frame writers of unowned bones:', JSON.stringify(r.writers));
  for (const a of r.off) console.log('[SKB off] ' + a.name.padEnd(32), a.err ? 'ERR ' + a.err : '', 'unowned drift: ' + (a.drift.join(', ') || '-'));
  for (const a of r.acts) console.log(a.name.padEnd(32), a.err ? 'ERR ' + a.err : '', 'unowned drift: ' + (a.drift.join(', ') || '-'), ' (owned bones off at rest: ' + a.ownDrift + ')');
  log('applyPose is a pure function of its inputs (repeat call gives the same pose)', Object.values(r.own).every((x) => !x.impure.length), Object.entries(r.own).filter(([, x]) => x.impure.length).map(([k, x]) => k + ': ' + x.impure.join(' ')).join('; '));
  log('ownership measured: some bones are unowned at rest', r.nUn > 0 && r.nUn < r.nB, r.nUn + ' of ' + r.nB);
  log('the audit catches the old leak (SKB.on=0: right collarbone stuck after the light combo)', r.off.some((a) => a.drift.some((d) => /^rightShoulder/.test(d))), r.off.filter((a) => a.drift.length).map((a) => a.name + ': ' + a.drift.join(' ')).join('; '));
  log('pose base on: applyPose owns more bones', r.ownOn < r.nUn, r.ownOn + ' unowned (was ' + r.nUn + ')');
  for (const a of r.acts) log('no stuck rotation after: ' + a.name, !a.err && a.drift.length === 0, a.err || a.drift.join(', '));
};
