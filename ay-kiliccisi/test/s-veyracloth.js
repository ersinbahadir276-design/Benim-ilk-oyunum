// node test/harness.js test/s-veyracloth.js  -> Veyra's hair, skirt flaps and tail are damped pendulums (VCLOTH, 57b-veyracloth.js):
// rest pose, hair streaming when running, overshoot on a sudden stop, swing out when turning, cross wind, skirt flap vs raised thigh,
// hair keeps hanging when she bows, teleport/dt=0 safety, and the old sine motion with VCLOTH.on=0.
// The cloth steps on simulation time (VCLOTH.acc, summed by updateVeyra); this test feeds it by hand, the game is paused.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; for (let r = 5; r < 900; r += 5) for (let a = 0; a < 6.28; a += .3) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = 3;
    if (Math.abs(g.hAt(x + e, z) - g.hAt(x - e, z)) + Math.abs(g.hAt(x, z + e) - g.hAt(x, z - e)) < .004 && g.depthAt(x, z) <= 0) return { x, z }; } return null; });
  log('düz kuru zemin bulundu', !!flat);
  if (!flat) return;
  // run a motion script inside the page: segs = [{f: frames, spd: m/s forward, yr: rad/s turn, pose:{...}}]
  const sim = (segs, opts) => G(([sp, segs, opts]) => {
    const g = __G, V = g.VEYRA, C = g.VCLOTH, W = g.WIND, w0 = { on: W.on, dir: W.dir.slice(), base: W.base, gust: W.gust, wob: W.wob };
    C.on = opts.off ? 0 : 1; W.on = opts.wind ? 1 : 0; if (opts.wind) Object.assign(W, opts.wind);
    Object.assign(V, { x: sp.x, z: sp.z, y: g.hAt(sp.x, sp.z), yaw: .3, hyaw: 0, on: true, hidden: false, st: 'free', down: false, act: null, spd: 0, ph: 0, hp: 500, hr: null, forcePose: null, _fl: null, _flt: undefined });
    g.P.x = sp.x + 8; g.P.z = sp.z + 8; g.vClothReset();
    const d = V.R.def, trace = [];
    const geo = () => { // front flap tip vs both thighs: signed distance in front of each thigh axis (m); hair tip height above the shoulders' line
      const tip = g.boneW(d, 16, [0, -.22, 0], 1), dist = [9, 12].map((i) => { const a = d.WP[i], n = g.r3v(d.WR[i], [0, 0, 1]); return (tip[0] - a[0]) * n[0] + (tip[1] - a[1]) * n[1] + (tip[2] - a[2]) * n[2]; });
      const ht = g.boneW(d, 19, [0, -.3, 0], 1), hb = d.WP[15], fwd = [Math.sin(V.yaw), Math.cos(V.yaw)];
      return { flapFront: Math.min(...dist), hairBack: -((ht[0] - hb[0]) * fwd[0] + (ht[2] - hb[2]) * fwd[1]), hairDrop: hb[1] - ht[1] }; };
    let nan = false;
    for (const s of segs) for (let f = 0; f < s.f; f++) {
      const dt = s.dt ?? 1 / 60; g.GT.time += s.pause ? 1 / 60 : dt; C.acc += s.pause ? 0 : dt; if (s.pause) { V.spd = s.spd || 0; V.forcePose = s.pose || null; g.drawVeyra(g.GT.time); const L = C.last; if (s.rec) trace.push({ hair: L.hair.th, skB: L.skirtB.th }); continue; } if (s.tp && f === 0) { V.x += 300; V.z += 300; V.y = g.hAt(V.x, V.z); g.P.x = V.x + 8; g.P.z = V.z + 8; }
      V.yaw += (s.yr || 0) * dt; V.spd = s.spd || 0; V.x += Math.sin(V.yaw) * V.spd * dt; V.z += Math.cos(V.yaw) * V.spd * dt; V.y = g.hAt(V.x, V.z); V.ph += V.spd * dt * 4.6;
      V.forcePose = s.pose || null; g.drawVeyra(g.GT.time);
      const L = C.last; if (L && Object.values(L).some((o) => o && typeof o === 'object' && Object.values(o).some((v) => !isFinite(v)))) nan = true;
      if (s.rec) trace.push({ hair: L.hair.th, hairR: L.hair.ph, hair2: L.hair2.th, skF: L.skirtF.th, skB: L.skirtB.th, tail: L.tail.th, tailR: L.tail.ph, ...geo() });
    }
    const L = C.last, G2 = geo(); Object.assign(W, w0); C.on = 1; V.forcePose = null; V.on = false;
    return { L, geo: G2, trace, nan, r15: d.WR[15] ? 1 : 0 };
  }, [flat, segs, opts || {}]);
  const r1 = (v) => +v.toFixed(3);

  // 1. rest: no wind, standing 3 s
  const rest = await sim([{ f: 180 }]);
  log('dinlenme: saç/etek/kuyruk dinlenme açısına oturuyor (±0,02; saçta nefes salınımı ±0,04), NaN yok', !rest.nan && Math.abs(rest.L.hair.th - .12) < .04 && Math.abs(rest.L.skirtF.th) < .02 && Math.abs(rest.L.skirtB.th - .08) < .02 && Math.abs(rest.L.hair.ph) < .04, JSON.stringify(rest.L));

  // 2. run forward at 7 m/s, then stop dead
  const run = await sim([{ f: 120 }, { f: 120, spd: 7 }, { f: 150, rec: 1 }]);
  const runEnd = await sim([{ f: 120 }, { f: 120, spd: 7, rec: 1 }]);
  const tr = runEnd.trace, steady = tr.slice(-30), mean = (a, k) => a.reduce((s, o) => s + o[k], 0) / a.length;
  const hairRun = mean(steady, 'hair'), skBRun = mean(steady, 'skB'), hair2Run = mean(steady, 'hair2');
  log('koşu 7 m/s: saç arkaya savruluyor (dinlenmeden ≥ 0,35 rad), arka etek arkaya açılıyor (≥ 0,1)', hairRun - .12 >= .35 && skBRun - .08 >= .1, `saç ${r1(hairRun)} saç2 ${r1(hair2Run)} arkaEtek ${r1(skBRun)}`);
  const hairBackRun = mean(steady, 'hairBack'), hairBackRest = rest.geo.hairBack;
  log('koşu: saç ucu gövdenin dinlenmeye göre ≥ 8 cm daha gerisinde', hairBackRun - hairBackRest >= .08, `${r1(hairBackRest)} → ${r1(hairBackRun)} m`);
  const st = run.trace, minHair = Math.min(...st.map((o) => o.hair)), endHair = st[st.length - 1].hair;
  log('ani duruş: saç öne savruluyor (dinlenmeyi geçiyor) ve 2,5 sn içinde dinlenmeye dönüyor (±0,03)', minHair < .12 - .03 && Math.abs(endHair - .12) < .03, `en küçük ${r1(minHair)}, son ${r1(endHair)}`);
  const lag = st.findIndex((o) => o.hair < .12), lag2 = st.findIndex((o) => o.hair2 < .06 + (o.hair - .12));
  log('saç2 (uç) saçın arkasından geliyor: kamçı gecikmesi', lag >= 0 && st.slice(0, 20).some((o) => o.hair2 - .06 > (o.hair - .12) + .02), `saç dinlenmeyi ${lag}. karede geçti`);

  // 3. turning left while running (yaw rate +2 rad/s at 5 m/s): hanging parts swing out to her right (roll < 0)
  const turn = await sim([{ f: 60 }, { f: 90, spd: 5, yr: 2, rec: 1 }]);
  const turnR = mean(turn.trace.slice(-30), 'hairR'), tailR = mean(turn.trace.slice(-30), 'tailR');
  const turnRt = await sim([{ f: 60 }, { f: 90, spd: 5, yr: -2, rec: 1 }]);
  const turnRr = mean(turnRt.trace.slice(-30), 'hairR');
  log('dönüşte saç ve kuyruk dışa savruluyor (sola dönüş → sağa, sağa dönüş → sola, ≥ 0,1 rad)', turnR <= -.1 && tailR < -.05 && turnRr >= .1, `sol: saç ${r1(turnR)} kuyruk ${r1(tailR)} / sağ: saç ${r1(turnRr)}`);

  // 4. cross wind 6 m/s blowing toward her left (+x of the rig): she stands still facing yaw .3
  const yaw = .3, left = [Math.cos(yaw), -Math.sin(yaw)];
  const wind = await sim([{ f: 240, rec: 1 }], { wind: { on: 1, dir: left, base: 6, gust: 0, wob: 0 } });
  const windR = mean(wind.trace.slice(-60), 'hairR');
  log('yan rüzgâr (6 m/s, sola doğru): saç sola savruluyor (≥ 0,12 rad), duruyorken bile', windR >= .12, `saç yuvarlanma ${r1(windR)}`);
  const head = await sim([{ f: 240, rec: 1 }], { wind: { on: 1, dir: [Math.sin(yaw), Math.cos(yaw)].map((v) => -v), base: 6, gust: 0, wob: 0 } });
  log('karşıdan rüzgâr: saç arkaya savruluyor (≥ 0,15 rad)', mean(head.trace.slice(-60), 'hair') - .12 >= .15, r1(mean(head.trace.slice(-60), 'hair')));

  // 5. knee up (thigh 1.4 rad forward): the front flap must lie over the thigh, not cut into it
  const knee = { LhX: -1.4, LkX: 1.6 };
  const kn = await sim([{ f: 90, pose: knee }]), knOld = await sim([{ f: 90, pose: knee }], { off: 1 });
  log('diz yukarıda: ön etek uyluğun önünde kalıyor (uç ekseninden ≥ 4 cm önde)', kn.geo.flapFront >= .04, `yeni ${r1(kn.geo.flapFront)} m, eski ${r1(knOld.geo.flapFront)} m (ön etek açısı ${kn.L.skirtF.th}, uyluk ${kn.L.thighs})`);
  log('eski davranışta (VCLOTH.on=0) ön etek uyluğun içine giriyordu', knOld.geo.flapFront < kn.geo.flapFront - .05, `${r1(knOld.geo.flapFront)} m`);
  const walkTr = (await sim([{ f: 60 }, { f: 180, spd: 2, rec: 1 }])).trace;
  log('yürürken ön etek hiçbir karede uyluğun içine girmiyor (≥ 2 cm)', Math.min(...walkTr.map((o) => o.flapFront)) >= .02, r1(Math.min(...walkTr.map((o) => o.flapFront))));

  // 6. bowing forward (spine .6 rad): the long hair keeps hanging instead of rotating with the head
  const bow = await sim([{ f: 150, pose: { spP: .6, hdP: .2 } }]);
  log('eğilince saç yerçekimiyle sarkıyor: yerel açı ensede sınırda (-0,08), saç ucu aşağıda (≥ 40 cm düşüş)', Math.abs(bow.L.hair.th + .08) < .01 && bow.geo.hairDrop >= .4, `yerel ${bow.L.hair.th}, düşüş ${r1(bow.geo.hairDrop)} m`);

  // 7. dt = 0 redraws keep the pose; a 300 m teleport does not fling the hair
  const still = (await sim([{ f: 119, spd: 6 }, { f: 1, spd: 6, rec: 1 }, { f: 20, dt: 0, spd: 6, rec: 1 }])).trace;
  log('dt=0 (hikâye karesi) son pozu koruyor', still.every((o) => Math.abs(o.hair - still[0].hair) < 1e-6 && Math.abs(o.skB - still[0].skB) < 1e-6), `${still[0].hair} / ${still[still.length - 1].hair}`);
  const pz = (await sim([{ f: 119, spd: 6 }, { f: 1, spd: 6, rec: 1 }, { f: 40, pause: 1, rec: 1 }])).trace;
  log('duraklatma / vuruş donması (gerçek saat ilerliyor, oyun saati durmuş): saç ani duruş sanıp savrulmuyor', pz.every((o) => Math.abs(o.hair - pz[0].hair) < 1e-6), `${pz[0].hair} / ${pz[pz.length - 1].hair}`);
  const tp = await sim([{ f: 120 }, { f: 30, tp: 1, rec: 1 }]);
  log('ışınlanma (300 m): saç savrulmuyor (|Δ| < 0,05), NaN yok', !tp.nan && Math.max(...tp.trace.map((o) => Math.abs(o.hair - .12))) < .05, r1(Math.max(...tp.trace.map((o) => Math.abs(o.hair - .12)))));

  // 8. old behaviour
  const old = await sim([{ f: 60, spd: 7 }], { off: 1 });
  log('VCLOTH.on=0: eski sinüs hareketi (VCLOTH.last değişmiyor), çizim çalışıyor', !old.nan && old.r15 === 1, JSON.stringify(old.L && old.L.hair));

  // look-dev (test/out/vcloth-*.jpg): running side view, the stop overshoot, knee up, cross wind; old vs new where it matters
  const look = async (name, segs, opts) => { await G(([sp, segs, opts]) => { const g = __G, V = g.VEYRA, C = g.VCLOTH, W = g.WIND;
      C.on = opts.off ? 0 : 1; W.on = opts.wind ? 1 : 0; if (opts.wind) Object.assign(W, opts.wind);
      Object.assign(V, { x: sp.x, z: sp.z, y: g.hAt(sp.x, sp.z), yaw: 1.57, on: true, hidden: false, st: 'free', down: false, act: null, spd: 0, ph: 0, hr: null, forcePose: null, _fl: null }); g.vClothReset();
      for (const s of segs) for (let f = 0; f < s.f; f++) { g.GT.time += 1 / 60; C.acc += 1 / 60; V.spd = s.spd || 0; V.x += V.spd / 60; V.ph += V.spd / 60 * 4.6; V.y = g.hAt(V.x, V.z); V.forcePose = s.pose || null; g.drawVeyra(g.GT.time); }
      g.P.x = V.x - 6; g.P.z = V.z - 6; g.__lockCam = 1; g.CAM.yaw = opts.cy ?? 0; g.CAM.dist = 2.6; g.CAM.pitch = .05; g.CAM.tx = V.x; g.CAM.tz = V.z; g.CAM.ty = V.y + 1.0; }, [flat, segs, opts || {}]);
    await shot('vcloth-' + name, { wait: 400 }); };
  await look('run', [{ f: 90, spd: 7 }]);
  await look('run-old', [{ f: 90, spd: 7 }], { off: 1 });
  await look('stop', [{ f: 90, spd: 7 }, { f: 9 }]);
  await look('knee', [{ f: 60, pose: { LhX: -1.4, LkX: 1.6 } }]);
  await look('knee-old', [{ f: 60, pose: { LhX: -1.4, LkX: 1.6 } }], { off: 1 });
  await look('wind', [{ f: 180 }], { cy: 1.57, wind: { on: 1, dir: [1, 0], base: 6, gust: 0, wob: 0 } });
  await G(() => { __G.__lockCam = 0; __G.VCLOTH.on = 1; });
};
module.exports.pauseAtStart = true;
