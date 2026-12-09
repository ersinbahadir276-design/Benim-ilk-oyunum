// Keyframe clip system (src/32-anim.js): curve sampling, locomotion blend tree, foot contact, combo swings
module.exports = async ({ G, log, shot }) => {
  await G(() => { const g = __G; g.GT.paused = true; window.__noAutoQ = 1; });
  const r = await G(() => {
    const g = __G, P = g.P, IN = g.IN, A = g.ANIM, C = A.CLIPS, DT = 1 / 60, HB = g.HB, SK = g.SK, o = {};
    const sim = (s, f) => { for (let i = 0; i < Math.round(s / DT); i++) { g.GT.time += DT; g.step(DT); if (f) f(i); } };
    const far = (x, z) => { for (const l of [g.wolves, g.GOBS, g.CROCS]) for (const a of l) if (!a.boss && Math.hypot(a.x - x, a.z - z) < 80) { a.x += 400; a.hx = a.x; } };
    // 1) curve maths: keys are hit exactly, loops are seamless, one-shots clamp
    const k = [[0, 0], [.5, 1]];
    o.keysHit = Math.abs(A.animCurve(k, .5, false) - 1) < 1e-9 && Math.abs(A.animCurve(k, 0, false)) < 1e-9;
    o.clamp = A.animCurve(k, 2, false) === 1 && A.animCurve(k, -1, false) === 0;
    let seam = 0; for (const n of ['walk', 'run', 'sprint', 'idle']) for (const ch in C[n].ch) seam = Math.max(seam, Math.abs(A.animSample(C[n], 0, ch) - A.animSample(C[n], .99999, ch)));
    o.seam = +seam.toFixed(5);
    // gait clips: right leg is the left leg half a cycle later
    let mir = 0; for (let u = 0; u < 1; u += .05) mir = Math.max(mir, Math.abs(A.animSample(C.walk, u, 'LthX') - A.animSample(C.walk, u + .5, 'RthX')));
    o.mirror = +mir.toFixed(5);
    // follow-through: the blade travels past the strike pose before settling
    o.follow0 = [A.animSample(C.atk0, .58, 'RaY'), A.animSample(C.atk0, .7, 'RaY')].map((v) => +v.toFixed(2));
    o.follow2 = [A.animSample(C.atk2, .58, 'RaX'), A.animSample(C.atk2, .68, 'RaX')].map((v) => +v.toFixed(2));
    o.cycles = ['walk', 'run', 'sprint'].map((n) => [+A.locoCycle(C[n]).toFixed(2), C[n].cycle]);
    o.antic0 = [A.animSample(C.atk0, 0, 'RaY'), A.animSample(C.atk0, .28, 'RaY')].map((v) => +v.toFixed(2));
    // 2) in game: idle -> walk -> run, foot contact and crossfade
    const T0 = [30, 420]; far(...T0); g.tp(...T0); Object.assign(P, { st: 'move', t: 0, yaw: 0, alive: true, air: false }); P.rag.ang = 0; IN.mz = 0; P.sprintHeld = false;
    sim(1.5);
    const feet = () => { const M = g.PM, l = g.mpt(M, SK.GP[HB.leftFoot]), r = g.mpt(M, SK.GP[HB.rightFoot]); return [l, r, l[1] - g.hAt(l[0], l[2]), r[1] - g.hAt(r[0], r[2])]; };
    const f0 = feet(); const base = Math.min(f0[2], f0[3]); o.idleW = +A.LOCO.w.idle.toFixed(2);
    // crossfade: walk weight rises over several frames, not in one
    IN.mz = .45; const wseq = []; sim(.5, () => wseq.push(A.LOCO.w.walk + A.LOCO.w.run)); o.fadeFrames = wseq.findIndex((w) => w > .9); o.fadeFirst = +wseq[1].toFixed(2);
    const gaitStats = (sec) => { let lo = 9, hi = -9, slide = 0, n = 0, dist = 0, nan = 0, pp = null, lp = null;
      sim(sec, () => { const f = feet(), a = f[2] - base, b = f[3] - base, m = Math.min(a, b); lo = Math.min(lo, m); hi = Math.max(hi, m);
        for (const v of Object.values(P.ps)) if (typeof v === 'number' && !isFinite(v)) nan++;
        const plant = a < b ? 0 : 1, down = m < .015; if (lp && pp && lp.plant === plant && down && lp.down) { slide += Math.hypot(f[plant][0] - lp.f[plant][0], f[plant][2] - lp.f[plant][2]); n++; dist += Math.hypot(P.x - pp[0], P.z - pp[1]); }
        lp = { plant, f, down }; pp = [P.x, P.z]; });
      return { lo: +lo.toFixed(3), hi: +hi.toFixed(3), slideRatio: +(slide / Math.max(1e-6, dist)).toFixed(2), spd: +P.spd.toFixed(2), nan }; };
    o.walk = gaitStats(2.5); o.walkW = +A.LOCO.w.walk.toFixed(2);
    IN.mz = 1; sim(.6); o.run = gaitStats(2.5); o.runW = +A.LOCO.w.run.toFixed(2);
    P.sprintHeld = true; sim(.6); o.sprint = gaitStats(2); o.sprintW = +A.LOCO.w.sprint.toFixed(2);
    P.sprintHeld = false; IN.mz = 0; sim(1.5); o.backIdle = +A.LOCO.w.idle.toFixed(2);
    // 3) combo in game: wrist swings through and past the strike pose
    far(P.x, P.z); const yaws = []; g.press('atk'); IN.atkEdge = true; sim(.5, () => { if (P.st === 'attack') yaws.push(P.ps.RaY); });
    o.comboSwing = yaws.length ? [+Math.min(...yaws).toFixed(2), +Math.max(...yaws).toFixed(2)] : null;
    return o; });
  const j = JSON.stringify(r);
  log('eğri: anahtar karelere tam oturuyor, tek seferlik klip uçta sabit', r.keysHit && r.clamp, j);
  log('adım uzunluğu: basan ayağın iskeletteki geri süpürmesi klibin döngü uzunluğuna eşit (±%8)', r.cycles.every(([m, c]) => Math.abs(m / c - 1) < .08), JSON.stringify(r.cycles));
  log('döngü klipleri dikişsiz (u=0 ≈ u=1)', r.seam < .01, r.seam);
  log('yürüyüş: sağ bacak sol bacağın yarım döngü sonrası (ayna)', r.mirror < 1e-6, r.mirror);
  log('kombo: hazırlıkta kılıç geri çekiliyor, vuruştan sonra devam ediyor (follow-through)', r.antic0[1] < r.antic0[0] && r.follow0[1] > r.follow0[0] && r.follow2[1] > r.follow2[0], JSON.stringify([r.antic0, r.follow0, r.follow2]));
  log('geçiş: bekleme → yürüyüş birden değil birkaç karede harmanlanıyor', r.fadeFirst < .5 && r.fadeFrames > 4, JSON.stringify([r.fadeFirst, r.fadeFrames]));
  log('yürüyüşte basan ayak zeminde (gömülme < 3 cm, havada kalma < 5 cm)', r.walk.lo > -.03 && r.walk.hi < .05 && r.walkW > .5, JSON.stringify(r.walk));
  log('koşuda ayak zemine gömülmüyor; uçuş evresinde iki ayak da havada olabilir', r.run.lo > -.04 && r.runW > .5, JSON.stringify(r.run));
  log('depar: depar klibi baskın, ayak gömülmüyor', r.sprintW > .8 && r.sprint.lo > -.05, JSON.stringify(r.sprint));
  log('basan ayak kaymıyor (ayak kayması < gövde yolunun %35\'i)', r.walk.slideRatio < .35 && r.run.slideRatio < .35, JSON.stringify([r.walk.slideRatio, r.run.slideRatio, r.sprint.slideRatio]));
  log('durunca beklemeye dönüyor; pozda NaN yok', r.backIdle > .95 && !r.walk.nan && !r.run.nan && !r.sprint.nan, r.backIdle);
  log('oyunda hafif saldırı kılıcı tam yay boyunca savuruyor', r.comboSwing && r.comboSwing[1] - r.comboSwing[0] > 2.4, JSON.stringify(r.comboSwing));
  // pictures: walk contact / passing, run flight, attack follow-through
  const cam = (a, d, p, ty) => G(([a, d, p, ty]) => { const g = __G; g.__lockCam = 1; g.CAM.yaw = g.P.yaw + Math.PI + a; g.CAM.dist = d; g.CAM.pitch = p; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + ty; }, [a, d, p, ty]);
  const go = (mz, sprint, sec) => G(([mz, sprint, sec]) => { const g = __G; g.IN.mz = mz; g.P.sprintHeld = sprint; for (let i = 0; i < sec * 60; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } }, [mz, sprint, sec]);
  await G(() => { const g = __G; g.fastStream = 1; g.tp(1.5, 170); g.P.yaw = Math.PI; g.P.st = 'move'; });
  await go(0, false, 1); await cam(1.5, 3.6, .1, 1.0); await shot('an-idle', { wait: 400 });
  await go(.45, false, 1.2); await cam(1.5, 3.6, .1, 1.0); await shot('an-walk', { wait: 400 });
  await go(1, false, 1.13); await cam(1.5, 3.8, .1, 1.0); await shot('an-run', { wait: 400 });
  await go(1, true, 1.07); await cam(1.5, 4, .1, 1.0); await shot('an-sprint', { wait: 400 });
  await go(0, false, 1); await G(() => { const g = __G; g.press('atk'); g.IN.atkEdge = true; for (let i = 0; i < 21; i++) { g.GT.time += 1 / 60; g.step(1 / 60); } }); await cam(.9, 3.8, .1, 1.1); await shot('an-follow', { wait: 400 });
};
