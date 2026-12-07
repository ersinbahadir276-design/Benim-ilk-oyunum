// node test/harness.js test/s-npcweight.js  -> per-step weight transfer in the humanoid-rig stride gait (RGAIT.wt, run 58):
// villagers, guards, goblins, skeletons, big goblins and Veyra shift the pelvis over the planted foot and drop the
// swing-side hip, while planted feet still don't skate, stay on the ground and legs never over-stretch.
// RGAIT.wt=0 is the old level, centred pelvis.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const sim = (kind, v, wt) => G(([kind, v, wt]) => {
    const g = __G, src = kind === 'veyra' ? g.VEYRA : kind === 'gob' ? g.GOBS.find((o) => !o.big && !o.skel) : kind === 'skel' ? g.GOBS.find((o) => o.skel) : kind === 'big' ? g.GOBS.find((o) => o.big) : g.NPCS.find((n) => n.kind === kind);
    if (!src || !src.R) return null;
    const def = src.R.def, sc = src.sc || 1, [a, b] = [Math.hypot(...def[10].o), Math.hypot(...def[11].o)], hipH = (a + b + .06) * sc, tmp = new Float32Array(22 * 12);
    const run = kind === 'veyra' ? Math.min(1, Math.max(0, (v - 3) / 3)) : kind === 'gob' || kind === 'skel' ? Math.min(1, Math.max(0, (v - 2) / 3)) : 0;
    const amp = kind === 'veyra' ? v / 4 : kind === 'big' ? v / 2.4 : kind === 'gob' || kind === 'skel' ? v / 5 : v / 1.4, A = Math.min(1, amp);
    const yaw = 0.7; // walk along a yawed heading so the world-space sway is exercised
    g.RGAIT.wt = wt; g.rigFK(def, g.humanPose({}), [0, hipH, 0], 0, sc, tmp, null); const rest = def.WP[11][1];
    const e = { x: 0, z: 0, ph: 0 }, dt = 1 / 60, fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    let prev = null, slide = 0, dist = 0, lo = 1e9, reach = 0, nan = false, shift = 0, drop = 0, n = 0, headSd = 0, headM = 0, hs = [], jump = 0, pw = null;
    for (let i = 0; i < 420; i++) {
      e.x += v * dt * fx; e.z += v * dt * fz; g.rigStep(e, def, run, sc);
      const q = {}; g.strideGait(q, e.ph, A, run, def, sc); const rot = g.humanPose(q), sw = g.rigSway(q, yaw, sc);
      g.rigFK(def, rot, [e.x + sw[0], hipH + (q.bob || 0), e.z + sw[1]], yaw, sc, tmp, null);
      const W = def.WP, F = [W[11].slice(), W[14].slice()], k = F[0][1] < F[1][1] ? 0 : 1, f = F[k];
      for (const [t, an] of [[9, 11], [12, 14]]) reach = Math.max(reach, Math.hypot(...[0, 1, 2].map((j) => W[an][j] - W[t][j])) / ((a + b) * sc));
      nan = nan || W.some((p) => p.some((x) => !isFinite(x)));
      const lat = (p) => p[0] * rx + p[2] * rz; // sideways coordinate (rig's left = +)
      if (pw) jump = Math.max(jump, ...W.slice(0, 15).map((p, j) => Math.hypot(p[0] - pw[j][0] - v * dt * fx, p[1] - pw[j][1], p[2] - pw[j][2] - v * dt * fz)));
      pw = W.map((p) => p.slice());
      if (i > 90) {
        if (prev && prev.k === k && f[1] - rest < .015 * sc && prev.f[1] - rest < .015 * sc) slide += Math.hypot(f[0] - prev.f[0], f[2] - prev.f[2]);
        dist += v * dt; lo = Math.min(lo, f[1] - rest);
        // pelvis position between the feet towards the lower (stance) foot, and how much lower the other side's hip is
        const mid = (lat(F[0]) + lat(F[1])) / 2, toward = (lat(W[0]) - mid) * (k === 0 ? 1 : -1);
        const hd = (k === 0 ? W[9][1] - W[12][1] : W[12][1] - W[9][1]);
        const lowFoot = Math.min(F[0][1], F[1][1]), hiFoot = Math.max(F[0][1], F[1][1]);
        if (hiFoot - lowFoot > .03 * sc) { shift += toward; drop += hd; n++; } // single support only
        hs.push(lat(W[2]) - lat([e.x, 0, e.z]));
      }
      prev = { k, f };
    }
    g.RGAIT.wt = 1;
    headM = hs.reduce((s, x) => s + x, 0) / hs.length; headSd = Math.sqrt(hs.reduce((s, x) => s + (x - headM) ** 2, 0) / hs.length);
    return { slide: +(slide / dist).toFixed(3), lo: +(lo * 100).toFixed(2), reach: +reach.toFixed(3), nan, shift: +(shift / n * 100).toFixed(2), drop: +(drop / n * 100).toFixed(2), head: +(headSd * 100).toFixed(2), jump: +(jump * 100).toFixed(2) };
  }, [kind, v, wt]);
  const cases = [['villager', 1.25, 'köylü yürüyüş'], ['guard', 1.6, 'muhafız yürüyüş'], ['merchant', 1.1, 'tüccar yürüyüş'], ['gob', 1.5, 'goblin yürüyüş'], ['gob', 5, 'goblin koşu'], ['skel', 2.2, 'iskelet yürüyüş'], ['big', 2.4, 'büyük goblin'], ['veyra', 2.2, 'Veyra yürüyüş'], ['veyra', 7.5, 'Veyra koşu']];
  const rows = [];
  for (const [kind, v, name] of cases) {
    const off = await sim(kind, v, 0), on = await sim(kind, v, 1);
    if (!off || !on) { log(name + ': model bulundu', false); continue; }
    rows.push({ name, off, on });
    const runC = v >= 5, need = runC ? [.2, .2] : [.8, .5]; // running sways much less than walking (RGAIT.wRun, short double support)
    log(name + ': leğen basan ayağa kayıyor, sallanan taraf kalçası düşüyor', on.shift >= off.shift + need[0] && on.drop >= off.drop + need[1], `kayma ${off.shift} → ${on.shift} cm, kalça düşüşü ${off.drop} → ${on.drop} cm`);
    log(name + ': basan ayak kaymıyor, zeminde, bacak gerilmiyor', on.slide <= off.slide + .006 && Math.abs(on.lo) <= 2 && on.reach <= 1.0 && !on.nan, `kayma ${off.slide} → ${on.slide} m/m, alt ayak ${off.lo} → ${on.lo} cm, erişim ${on.reach}`);
    log(name + ': baş sakin, kare atlaması yok', on.head <= off.head + Math.max(1.2, .75 * on.shift) && on.jump <= off.jump + 1.0, `baş yan salınımı ${off.head} → ${on.head} cm, kare sıçraması ${off.jump} → ${on.jump} cm`);
  }
  // in-game: a villager and a goblin draw with the sway, no errors, the drawn root is off the path by the sway
  const live = await G(async () => {
    const g = __G, n = g.NPCS.find((o) => o.kind === 'villager'); g.GT.paused = false; g.tp(n.x + 3, n.z + 3);
    n.st = 'walk'; n.t = 0; n.tx = n.x + 20; n.tz = n.z; let mx = 0;
    for (let i = 0; i < 25; i++) { await new Promise((r) => setTimeout(r, 80)); const L = g.RGAIT.last; if (L) mx = Math.max(mx, Math.abs(L.sx)); }
    return { mx: +(mx * 100).toFixed(2), rho: g.RGAIT.last ? +g.RGAIT.last.rho.toFixed(3) : null };
  });
  log('oyunda köylü yürürken leğen yana kayıyor', live.mx > .5, JSON.stringify(live));
  console.log(JSON.stringify(rows));
};
module.exports.pauseAtStart = true;
