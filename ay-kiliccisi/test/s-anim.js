// Keyframed hero clips (src/32-anim.js): spline continuity, follow-through, thrust direction, planted feet, turn lean + pose shots
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(600);
  const A = await G(() => { const { applyPose, POSE0, PLD, vadd, vsub, vnorm, CLIP, sampleClip } = __G.anim, SK = __G.SK, HB = __G.HB, r3v = __G.r3v, out = {};
    const pose = (q) => { applyPose(Object.assign({}, POSE0, q)); const h = HB.rightHand, g = SK.GR[h];
      const grip = vadd(SK.GP[h], r3v(g, vsub(SK.gripRest, PLD.bones[h].r))), tip = vadd(SK.GP[h], r3v(g, vsub(SK.tipRest, PLD.bones[h].r)));
      return { grip, tip, dir: vnorm(vsub(tip, grip)) }; };
    const at = (name, u) => sampleClip(name, u, Object.assign({}, POSE0));
    // 1) every clip: finite everywhere, passes exactly through its keys, no jumps between neighbouring samples
    let bad = [], maxJump = 0;
    for (const n in CLIP) { const C = CLIP[n];
      for (const [u, k] of C.keys) { const q = at(n, u); for (const j of C.f) if (Math.abs(q[j] - k[j]) > 1e-6) bad.push(n + '.' + j + '@' + u); }
      let prev = null; for (let i = 0; i <= 400; i++) { const q = at(n, i / 400); for (const j of C.f) { if (!isFinite(q[j])) bad.push(n + ' NaN ' + j); if (prev) maxJump = Math.max(maxJump, Math.abs(q[j] - prev[j])); } prev = q; } }
    out.clips = Object.keys(CLIP).length; out.bad = bad.slice(0, 5); out.maxJump = +maxJump.toFixed(3);
    // 2) follow-through: the blade tip is still travelling after the contact frame (no dead stop at the hit)
    out.follow = {}; for (const n of ['cutA', 'cutB', 'overhead', 'rise', 'sweep', 'cleave']) { const a = pose(at(n, .36)).tip, b = pose(at(n, .48)).tip; out.follow[n] = +Math.hypot(...vsub(a, b)).toFixed(2); }
    { const a = pose(at('heavy', .5)).tip, b = pose(at('heavy', .62)).tip; out.follow.heavy = +Math.hypot(...vsub(a, b)).toFixed(2); }
    // 3) anticipation: the cut winds up AGAINST its direction first (tip goes the other way before the strike)
    { const t0 = pose(at('cutA', 0)).tip, t1 = pose(at('cutA', .2)).tip, t2 = pose(at('cutA', .5)).tip; out.antic = +(Math.sign(t1[0] - t0[0]) !== Math.sign(t2[0] - t1[0])); }
    // 4) thrust: blade points forward (+z) and reaches in front of the body at contact
    { const p = pose(at('thrust', .36)); out.thrustDir = +p.dir[2].toFixed(2); out.thrustReach = +p.tip[2].toFixed(2); }
    // 5) pelvis twist/roll does not drag the feet (thighs counter-rotate)
    { applyPose(Object.assign({}, POSE0)); const f0 = SK.GP[HB.leftFoot].slice(); applyPose(Object.assign({}, POSE0, { pelY: .3, pelZ: .06 })); const f1 = SK.GP[HB.leftFoot]; out.footSlide = +Math.hypot(f1[0] - f0[0], f1[2] - f0[2]).toFixed(3);
      applyPose(Object.assign({}, POSE0, { pelY: .3 })); const sh = SK.GP[HB.leftUpperArm]; applyPose(Object.assign({}, POSE0)); out.shoulderTurn = +Math.hypot(sh[0] - SK.GP[HB.leftUpperArm][0], sh[2] - SK.GP[HB.leftUpperArm][2]).toFixed(3); }
    applyPose(__G.P.ps); return out; });
  log('tüm klipler sonlu, anahtar karelerden tam geçiyor, sıçrama yok', A.bad.length === 0 && A.maxJump < .08, JSON.stringify({ klip: A.clips, hata: A.bad, en_büyük_adım: A.maxJump }));
  log('vuruştan sonra kılıç devam ediyor (takip hareketi)', Object.values(A.follow).every((d) => d > .25), JSON.stringify(A.follow));
  log('kesik önce ters yöne kurulur (hazırlık)', A.antic === 1);
  log('Rüzgâr saplaması: kılıç ileri bakar ve öne uzanır', A.thrustDir > .85 && A.thrustReach > 1.2, JSON.stringify({ yön_z: A.thrustDir, uç_z: A.thrustReach }));
  log('kalça dönüşü ayakları sürüklemez (yalnızca kalça eklemi kadar), gövdeyi döndürür', A.footSlide < .05 && A.shoulderTurn > .05, JSON.stringify({ ayak: A.footSlide, omuz: A.shoulderTurn }));

  // in game: run a real combo per stance and a turning run, check the pose actually follows the clip
  const R = await G(() => { const g = __G, P = g.P, IN = g.IN, out = {}; g.GT.paused = true; window.__noAutoQ = 1; g.tp(30, 420); P.yaw = 0; g.sim(1 / 60, 30);
    g.SYS.stances = { stone: 1, wind: 1, moon: 1, water: 1 };
    for (const k of ['stone', 'wind', 'moon', 'water']) { g.X.setStance(k); g.sim(1 / 60, 40); const S = g.X.curStance(); let n = 0, maxCh = 0, seen = new Set();
      const press = () => { IN.atkEdge = true; IN.atkHeld = true; IN.atkAt = g.GT.clock; IN.atkUsed = false; g.press && g.press('atk'); };
      press(); for (let i = 0; i < 200; i++) { if (i % 12 === 0) press(); if (i % 12 === 3) { IN.atkHeld = false; IN.atkUp = true; } g.sim(1 / 60, 1); if (P.st === 'attack') { seen.add(P.combo); maxCh = Math.max(maxCh, Math.abs(P.ps.chY)); } }
      out[k] = { kombo: [...seen].join(''), beklenen: S.combo, gövde_dönüşü: +maxCh.toFixed(2) }; IN.atkHeld = false; g.sim(1 / 60, 60); }
    // turning run → the body banks into the curve
    IN.mz = 1; let lean = 0; for (let i = 0; i < 90; i++) { IN.mx = Math.sin(i / 10); P.yaw += .05; g.sim(1 / 60, 1); lean = Math.max(lean, Math.abs(P.ps.spZ)); } IN.mz = 0; IN.mx = 0; g.sim(1 / 60, 60);
    out.lean = +lean.toFixed(3); return out; });
  for (const k of ['stone', 'wind', 'moon', 'water']) log(`${k}: kombo oynuyor, gövde vuruşa dönüyor`, R[k].kombo.length >= Math.min(2, R[k].beklenen) && R[k].gövde_dönüşü > .3, JSON.stringify(R[k]));
  log('koşarken dönüşte gövde içe yatar', R.lean > .02, R.lean);

  // pose sheet for a visual check (frozen at key frames)
  const cam = (a, d, p, ty) => G(([a, d, p, ty]) => { const g = __G; g.__lockCam = 1; g.CAM.yaw = g.P.yaw + Math.PI + a; g.CAM.dist = d; g.CAM.pitch = p; g.CAM.tx = g.P.x; g.CAM.tz = g.P.z; g.CAM.ty = g.P.y + ty; }, [a, d, p, ty]);
  const freeze = (name, u) => G(([name, u]) => { const g = __G, { applyPose, POSE0, sampleClip } = g.anim; const q = sampleClip(name, u, Object.assign({}, POSE0, { spX: .14, Lel: .85, LaX: .45, LaZ: 1 })); g.P.st = 'move'; g.P.lock = null; g.tp(30, 420); g.P.yaw = 0; g.P.vx = g.P.vz = 0; Object.assign(g.P.ps, q); g.GT.paused = true; window.__freezePose = q; }, [name, u]);
  for (const [n, us] of [['cutA', [.2, .36, .5]], ['thrust', [.22, .36]], ['cleave', [.26, .52]]]) for (const u of us) { await freeze(n, u); await cam(1.25, 3.4, .1, 1.1); await shot(`an-${n}-${Math.round(u * 100)}`, { wait: 300 }); }
};
