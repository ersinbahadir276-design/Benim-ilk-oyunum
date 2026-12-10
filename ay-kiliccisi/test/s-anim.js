// node test/harness.js test/s-anim.js  -> Kael's keyframed sword clips (src/32-hero-clips.js)
// Plays every stance's combo inside the real game loop and follows the sword tip in the hero's own space
// (x = his left, y = up, z = forward). Checks: clip wiring, no NaN, no popping between frames, anticipation
// (the blade first goes back against the cut), a real arc, the thrust reaching forward, distinct stances, hit timing.
module.exports = async ({ page, G, log }) => {
  await page.waitForTimeout(600);
  const r = await G(() => {
    const g = __G, D = g.X.dbg, SK = g.SK, HB = g.HB, P = g.P, PLD = D.PLD, out = {};
    const vadd = (a, b) => a.map((v, i) => v + b[i]), vsub = (a, b) => a.map((v, i) => v - b[i]);
    const tip = () => { const rh = HB.rightHand, gr = SK.GR[rh]; return vadd(SK.GP[rh], g.r3v(gr, vsub(SK.tipRest, PLD.bones[rh].r))); };
    g.tp(30, 420); for (const w of g.wolves) w.dead = true;
    const st0 = g.SYS.stance; g.SYS.stances = { stone: 1, wind: 1, moon: 1, water: 1 };
    out.clips = Object.keys(D.HCLIPS); out.wiring = {};
    for (const k in D.STANCE_CLIPS) out.wiring[k] = D.STANCE_CLIPS[k].every((n) => !!D.HCLIPS[n]) && D.STANCE_CLIPS[k].length === g.X.STANCES[k].combo;
    out.tr = {};
    for (const k of ['stone', 'wind', 'moon', 'water']) {
      g.SYS.stance = k; const S = g.X.STANCES[k];
      for (let i = 0; i < S.combo; i++) {
        // settle in the idle pose, then start combo step i directly
        P.st = 'move'; P.t = 0; P.sta = 100; P.vx = P.vz = 0; P.x = 30; P.z = 420; P.yaw = 0;
        for (let f = 0; f < 30; f++) { g.GT.time += 1 / 60; g.step(1 / 60); }
        P.st = 'attack'; P.t = 0; P.combo = i; P.atkT = S.T; P.hitDone = false; P.queued = false; P.sta = 100;
        const pts = [], z0 = P.z; let hitF = -1, n = Math.ceil(S.T * 60) - 1;
        for (let f = 0; f < n && P.st === 'attack'; f++) { g.GT.time += 1 / 60; g.step(1 / 60); pts.push(tip()); if (P.hitDone && hitF < 0) hitF = f; }
        out.tr[k + i] = { pts, hitF, n, clip: D.stanceClip(i).name, moved: +(P.z - z0).toFixed(2) };
      }
    }
    g.SYS.stance = st0 || 'stone';
    return out;
  });
  const len = (a) => Math.hypot(...a), sub = (a, b) => a.map((v, i) => v - b[i]);
  log('10 klip tanımlı (kesikler, saplama, su, ay, ağır)', r.clips.length >= 10, r.clips.join(','));
  for (const k in r.wiring) log(`duruş ${k}: her kombo adımının klibi var`, r.wiring[k]);
  for (const key in r.tr) {
    const t = r.tr[key], p = t.pts; let path = 0, jump = 0, acc = 0, nan = false, prev = null, spike = false; const ds = [];
    for (let i = 1; i < p.length; i++) { const v = sub(p[i], p[i - 1]), d = len(v); path += d; ds.push(d); jump = Math.max(jump, d); if (prev) acc = Math.max(acc, len(sub(v, prev))); prev = v; if (p[i].some((x) => !isFinite(x))) nan = true; }
    // pop = one frame jumping far more than both of its neighbours (a cut accelerates; a pop teleports)
    for (let i = 1; i < ds.length - 1; i++) if (ds[i] > .25 && ds[i] > 2.2 * Math.max(ds[i - 1], ds[i + 1])) spike = i;
    // a greatsword tip in a real cut moves 30-40 m/s (~0.6 m per frame at 60 fps); games compress a swing into ~0.4 s, so the cap here is 70 m/s (1.2 m per frame); a pop is a sudden change of velocity
    log(`${key} (${t.clip}): akıcı, NaN yok, gerçek bir yay`, !nan && jump < 1.2 && !spike && path > 1.6, `${spike ? "SIÇRAMA kare " + spike + ", " : ""}yol ${path.toFixed(2)} m, en hızlı ${(jump * 60).toFixed(0)} m/sn, en büyük hız değişimi ${acc.toFixed(2)} m/kare`);
    log(`${key} (${t.clip}): vuruş, kılıç hareket halindeyken`, t.hitF > 2 && t.hitF < t.n - 2, `kare ${t.hitF}/${t.n}`);
  }
  // anticipation: a right-to-left forehand first swings the tip further to his right (-x), then across to the left (+x)
  // tip direction around the body (radians, + = towards his left), unwrapped frame to frame
  const ang = (key) => { const out = []; let last = null; for (const q of r.tr[key].pts) { let a = Math.atan2(q[0], q[2]); if (last !== null) { while (a - last > Math.PI) a -= 2 * Math.PI; while (a - last < -Math.PI) a += 2 * Math.PI; } out.push(a); last = a; } return out; };
  const ant = (key, dir) => { const a = ang(key), a0 = a[0], early = a.slice(0, 12), ext = dir < 0 ? Math.min(...early) : Math.max(...early), across = Math.max(...a.map((v) => -dir * (v - ext)));
    return { ok: (ext - a0) * dir > .15 && across > 1.5, d: (ext - a0).toFixed(2) + ' rad, karşıya ' + across.toFixed(2) + ' rad' }; };
  { const a = ant('stone0', -1); log('TAŞ 1: önce geriye kurulur (hazırlık), sonra sağdan sola keser', a.ok, 'kurulma ' + a.d); }
  { const a = ant('stone1', 1); log('TAŞ 2: ters vuruş soldan sağa, önce sola kurulur', a.ok, 'kurulma ' + a.d); }
  { const p = r.tr.stone2.pts, hi = Math.max(...p.slice(0, 14).map((q) => q[1])), lo = Math.min(...p.map((q) => q[1]));
    log('TAŞ 3: tepeden iniş (uç yukarıdan aşağıya)', hi - lo > 1.4, `yükseklik farkı ${(hi - lo).toFixed(2)} m`); }
  { const t = r.tr.wind2, p = t.pts, zMin = Math.min(...p.slice(0, 12).map((q) => q[2])), zMax = Math.max(...p.map((q) => q[2])), yAt = p[p.findIndex((q) => q[2] === zMax)][1];
    log('RÜZGÂR 3: saplama — uç geri çekilip ileri uzanır', zMax > 1.8 && zMax - zMin > .5, `ileri ${zMax.toFixed(2)} m, geri çekilme→uzanma ${(zMax - zMin).toFixed(2)} m`);
    log('RÜZGÂR 3: saplama göğüs hizasında (yere ya da göğe değil)', yAt > .9 && yAt < 1.9, `uç yüksekliği ${yAt.toFixed(2)} m`);
    log('RÜZGÂR 3: saplama ileri atılır', t.moved > 1.2, `${t.moved} m`); }
  // stances differ: the first blow of each stance follows a different path
  const dist = (a, b) => { const n = Math.min(a.length, b.length); let s = 0; for (let i = 0; i < n; i++) s += len(sub(a[i], b[i])); return s / n; };
  const firsts = ['stone0', 'wind0', 'moon0', 'water0'], ds = [];
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) ds.push(dist(r.tr[firsts[i]].pts, r.tr[firsts[j]].pts));
  log('dört duruşun ilk vuruşu birbirinden farklı', Math.min(...ds) > .15, 'en küçük ortalama fark ' + Math.min(...ds).toFixed(2) + ' m');
};
module.exports.pauseAtStart = true;
