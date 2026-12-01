// Boss / super-armour hit reactions (GFLINCH in 46-goblins.js, howl shrug in 40-wolves.js).
// Kırık Diş (goblin chief) and big goblins don't enter 'hurt' on light hits; they now flinch along the push direction on
// top of their current action (chase, windup, horn) and the action keeps running. Kül Yele (alpha wolf boss) recoils
// along the push, and a hit during the phase-2 howl no longer cancels the howl (it still calls the pack).
// node test/harness.js test/s-bossreact.js
module.exports = async ({ page, G, log }) => {
  await page.waitForTimeout(800);
  const R = await G(() => {
    const g = __G, chief = g.BOSSES.find((b) => b.chief), big = g.GOBS.find((o) => o.big && !o.boss && !o.dead), out = {};
    const buf = (o) => o._tb || (o._tb = new Float32Array(o.R.def.length * 12));
    const rel = (o) => { const r = g.gobPose(o, 1); g.rigFK(o.R.def, r, [0, 0, 0], o.yaw, 1, buf(o)); const W = o.R.def.WP; return [W[2][0] - W[0][0], W[2][2] - W[0][2]]; };
    // flinch along the push in four directions while in state st; returns head displacement vs the same pose unhit
    const run = (o, st, kind) => { const res = {};
      for (const [n, a] of [['önden', 0], ['arkadan', Math.PI], ['soldan', Math.PI / 2], ['sağdan', -Math.PI / 2]]) {
        Object.assign(o, { yaw: .3, st, t: .1, spd: 0, dead: 0, hp: 9999, flT: undefined, hf: undefined }); if (st === 'windup') o.move = 'slam';
        const r0 = rel(o), b = o.yaw + a, d = [-Math.sin(b), -Math.cos(b)], c0 = g.GT.clock;
        g.gobHurt(o, 20, d[0], d[1], kind || 'light'); const st1 = o.st; o.st = st; o.t = .1;
        let best = -9, nan = false; for (let i = 0; i < 20; i++) { g.GT.clock = c0 + i / 60; const r = rel(o); if (!r.every(isFinite)) nan = true; best = Math.max(best, (r[0] - r0[0]) * d[0] + (r[1] - r0[1]) * d[1]); }
        g.GT.clock = c0 + .5; const r2 = rel(o), settle = Math.hypot(r2[0] - r0[0], r2[1] - r0[1]); g.GT.clock = c0;
        res[n] = { st: st1, along: +best.toFixed(3), settle: +settle.toFixed(4), nan }; }
      return res; };
    out.chief = chief ? run(chief, 'chase') : null;
    out.chiefWind = chief ? run(chief, 'windup') : null;
    out.chiefHorn = chief ? run(chief, 'horn') : null;
    out.big = big ? run(big, 'chase') : null;
    out.bleed = (() => { if (!chief) return null; Object.assign(chief, { st: 'chase', flT: undefined, hp: 9999 }); g.gobHurt(chief, 3, 0, 0, 'bleed'); return chief.flT === undefined; })();
    g.GFLINCH.on = 0; out.off = chief ? run(chief, 'chase').soldan : null; g.GFLINCH.on = 1;
    // Kül Yele
    const w = g.BOSSES.find((b) => !b.chief); if (w) {
      const nose = () => { const s = g.wslots.find((q) => q.w === w); return s ? g.mpt(s.head.M, [0, 0, .3]) : null; };
      const sp = { x: w.x, z: w.z }, Pp = { x: sp.x + 6, z: sp.z + 6 };
      const hit = (ang, st) => { Object.assign(w, { x: sp.x, z: sp.z, y: g.hAt(sp.x, sp.z), yaw: .7, st, t: .2, spd: 0, air: 0, dead: 0, roll: 0, crouch: 0, pitch: 0, hyaw: 0, hpit: 0, jaw: 0,
          hp: 9999, lastHit: -99, combo: 0, kx: 0, kz: 0, hrT: undefined, pl: null });
        for (let f = 0; f < 6; f++) g.drawWolves(Pp, f / 30); const n0 = nose(); if (!n0) return null;
        const a = w.yaw + ang, d = [-Math.sin(a), -Math.cos(a)]; g.wolfHurt(w, 30, d[0], d[1], g.P); const st1 = w.st; w.kx = w.kz = 0;
        let best = -9; for (let f = 0; f < 30; f++) { g.GT.clock += 1 / 60; g.drawWolves(Pp, f / 60); const n = nose(); best = Math.max(best, (n[0] - n0[0]) * d[0] + (n[2] - n0[2]) * d[1]); }
        return { st: st1, along: +best.toFixed(3) }; };
      out.wolf = { önden: hit(0, 'circle'), arkadan: hit(Math.PI, 'circle'), soldan: hit(Math.PI / 2, 'circle'), howl: hit(Math.PI / 2, 'howl') };
      // the howl finishes and calls the pack even though it was hit mid-howl
      Object.assign(w, { st: 'howl', t: .3, phase: 2, hp: 9999, combo: 0, lastHit: -99 }); g.wolfHurt(w, 30, 1, 0, g.P);
      const before = g.wolves.filter((o) => !o.dead && o !== w && (o.st === 'chase')).length; let done = false;
      for (let i = 0; i < 90 && !done; i++) { w.t += 1 / 60; g.updateBosses(1 / 60); if (w.st !== 'howl') done = true; }
      out.howl = { st: w.st, done, called: g.wolves.filter((o) => !o.dead && o !== w && o.st === 'chase').length - before };
    }
    return out;
  });
  const dirs = ['önden', 'arkadan', 'soldan', 'sağdan'];
  log('Kırık Diş bulundu', !!R.chief);
  for (const [k, nm] of [['chief', 'Kırık Diş (kovalarken)'], ['chiefWind', 'Kırık Diş (saldırı hazırlığında)'], ['chiefHorn', 'Kırık Diş (boru çalarken)'], ['big', 'büyük goblin']]) {
    const r = R[k]; if (!r) { log(nm + ': bulunamadı', false); continue; }
    log(`${nm}: hafif vuruşta eylemini sürdürüyor (sarsıntıya geçmiyor)`, dirs.every((n) => r[n].st !== 'hurt'), dirs.map((n) => r[n].st));
    log(`${nm}: dört yönde baş itiş yönüne gidiyor (≥ 3 cm)`, dirs.every((n) => r[n].along >= .03 && !r[n].nan), JSON.stringify(dirs.map((n) => r[n].along)));
    log(`${nm}: 0,5 sn sonra eski pozuna dönüyor (< 5 mm)`, dirs.every((n) => r[n].settle < .005), JSON.stringify(dirs.map((n) => r[n].settle)));
  }
  log('kanama/ateş vuruşu irkiltmiyor (yön yok)', R.bleed === true);
  log('eski davranış: Kırık Diş hafif vuruşta hiç kıpırdamıyordu (karşılaştırma)', R.off && R.off.along < .005 && R.chief.soldan.along > .03, R.off && R.off.along + ' → ' + R.chief.soldan.along);
  log('Kül Yele bulundu', !!R.wolf);
  if (R.wolf) {
    for (const n of ['önden', 'arkadan', 'soldan']) log(`Kül Yele ${n}: burun itiş yönüne gidiyor (≥ 5 cm)`, R.wolf[n] && R.wolf[n].along >= .05, JSON.stringify(R.wolf[n]));
    log('Kül Yele uluma sırasında vurulunca ulumayı sürdürüyor, küçük irkilme', R.wolf.howl.st === 'howl' && R.wolf.howl.along > .01 && R.wolf.howl.along < R.wolf.soldan.along * .6, JSON.stringify(R.wolf.howl));
    log('uluma bitiyor ve sürüyü çağırıyor', R.howl.done && R.howl.st === 'chase' && R.howl.called >= 1, JSON.stringify(R.howl));
  }
};
module.exports.pauseAtStart = true;
