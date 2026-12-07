// node test/harness.js test/s-npcstride.js  -> stride gait for humanoid rigs (villager, guard, goblin, big goblin, skeleton, Veyra):
// planted feet don't skate, stay on the ground, legs never over-stretch. RGAIT.on=0 is the old sine gait for comparison.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  // simulate one rig walking straight on flat ground (FK only, no terrain), measure the lower foot's world slide
  const sim = (kind, v, on) => G(([kind, v, on]) => {
    const g = __G, src = kind === 'veyra' ? g.VEYRA : kind === 'gob' ? g.GOBS.find((o) => !o.big && !o.skel) : kind === 'skel' ? g.GOBS.find((o) => o.skel) : kind === 'big' ? g.GOBS.find((o) => o.big) : g.NPCS.find((n) => n.kind === kind);
    if (!src || !src.R) return null;
    const def = src.R.def, sc = src.sc || 1, [a, b] = [Math.hypot(...def[10].o), Math.hypot(...def[11].o)], hipH = (a + b + .06) * sc, tmp = new Float32Array(22 * 12);
    const run = kind === 'veyra' ? Math.min(1, Math.max(0, (v - 3) / 3)) : kind === 'gob' || kind === 'skel' ? Math.min(1, Math.max(0, (v - 2) / 3)) : 0;
    const amp = kind === 'veyra' ? v / 4 : kind === 'big' ? v / 2.4 : kind === 'gob' || kind === 'skel' ? v / 5 : v / 1.4, A = Math.min(1, amp);
    const oldRate = kind === 'veyra' ? 4.6 : kind === 'big' ? 2.2 : kind === 'gob' || kind === 'skel' ? 4.2 : 4.4;
    g.RGAIT.on = on; g.rigFK(def, g.humanPose({}), [0, hipH, 0], 0, sc, tmp, null); const rest = def.WP[11][1];
    const e = { x: 0, z: 0, ph: 0 }, dt = 1 / 60; let prev = null, slide = 0, dist = 0, lo = 1e9, hi = -1e9, reach = 0, nan = false;
    for (let i = 0; i < 360; i++) {
      e.z += v * dt; if (on) g.rigStep(e, def, run, sc); else e.ph += v * dt * oldRate;
      const q = {}; g.strideGait(q, e.ph, A, run, def, sc); const rot = g.humanPose(q);
      const sw = g.rigSway ? g.rigSway(q, 0, sc) : [0, 0]; g.rigFK(def, rot, [e.x + sw[0], hipH + (q.bob || 0), e.z + sw[1]], 0, sc, tmp, null); // root drawn with the weight-transfer sway, as in game
      const F = [def.WP[11].slice(), def.WP[14].slice()], k = F[0][1] < F[1][1] ? 0 : 1, f = F[k];
      for (const [t, an] of [[9, 11], [12, 14]]) reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((j) => def.WP[an][j] - def.WP[t][j])) / ((a + b) * sc));
      nan = nan || def.WP.some((p) => p.some((x) => !isFinite(x)));
      if (i > 60) { if (prev && prev.k === k && f[1] - rest < .015 * sc && prev.f[1] - rest < .015 * sc) slide += Math.hypot(f[0] - prev.f[0], f[2] - prev.f[2]); dist += v * dt; lo = Math.min(lo, f[1] - rest); hi = Math.max(hi, f[1] - rest); }
      prev = { k, f };
    }
    g.RGAIT.on = 1;
    return { slide: +(slide / dist).toFixed(3), lo: +lo.toFixed(3), hi: +hi.toFixed(3), reach: +reach.toFixed(3), nan, cad: +(v / (g.strideCyc(def, run) * sc)).toFixed(2) };
  }, [kind, v, on]);
  const cases = [['villager', 1.25, 'köylü yürüyüş'], ['guard', 1.6, 'muhafız yürüyüş'], ['gob', 1.5, 'goblin yürüyüş'], ['gob', 5, 'goblin koşu'], ['skel', 2.2, 'iskelet yürüyüş'], ['big', 2.4, 'büyük goblin'], ['veyra', 2.2, 'Veyra yürüyüş'], ['veyra', 7.5, 'Veyra koşu']];
  for (const [kind, v, name] of cases) {
    const off = await sim(kind, v, 0), on = await sim(kind, v, 1);
    if (!off || !on) { log(name + ': model bulundu', false); continue; }
    log(name + ': basan ayak kaymıyor (≤ 0.08 m/m)', on.slide <= .08 && on.slide < off.slide * .5 && !on.nan, `eski ${off.slide} → yeni ${on.slide} m/m, ${on.cad} adım çevrimi/sn`);
    log(name + ': basan ayak zeminde (±2 cm), bacak gerilmiyor', Math.abs(on.lo) <= .02 && on.reach <= 1.0, `alt ayak ${on.lo}..${on.hi}, eski ${off.lo}..${off.hi}, erişim ${on.reach}`);
  }
  // in-game: a villager walks for a while with no errors, phase follows distance
  const live = await G(async () => {
    const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); g.GT.paused = false; g.tp(n.x + 3, n.z + 3);
    n.st = 'walk'; n.t = 0; n.tx = n.x + 20; n.tz = n.z; const ph0 = n.ph, x0 = n.x, z0 = n.z;
    await new Promise((r) => setTimeout(r, 2500));
    return { moved: +Math.hypot(n.x - x0, n.z - z0).toFixed(2), dph: +(n.ph - ph0).toFixed(2), last: !!g.RGAIT.last };
  });
  log('oyunda köylü yürürken faz mesafeyle ilerliyor', live.moved > .5 && live.dph > live.moved * 2 && live.last, JSON.stringify(live));
  await G(() => { const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); g.__lockCam = 1; g.CAM.yaw = n.yaw + Math.PI / 2; g.CAM.dist = 3.4; g.CAM.pitch = .05; g.CAM.tx = n.x; g.CAM.tz = n.z; g.CAM.ty = n.y + .8; });
  await shot('npcstride-villager', { wait: 300 });
};
module.exports.pauseAtStart = true;
