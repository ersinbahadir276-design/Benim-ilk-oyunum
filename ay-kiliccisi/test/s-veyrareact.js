// node test/harness.js test/s-veyrareact.js  -> Veyra recoils along the push of an enemy blow (vHit/VREACT, 57-veyra.js):
// short stagger slide + torso/head recoil toward the push; while casting, only the torso part is added and the arms keep the action.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  const flat = await G(() => { const g = __G; for (let r = 5; r < 900; r += 5) for (let a = 0; a < 6.28; a += .3) { const x = g.P.x + Math.cos(a) * r, z = g.P.z + Math.sin(a) * r, e = 2;
    if (Math.abs(g.hAt(x + e, z) - g.hAt(x - e, z)) + Math.abs(g.hAt(x, z + e) - g.hAt(x, z - e)) < .004 && g.depthAt(x, z) <= 0) return { x, z }; } return null; });
  log('düz kuru zemin bulundu', !!flat);
  if (!flat) return;
  const hit = (ang, opts) => G(([sp, ang, opts]) => {
    const g = __G, V = g.VEYRA, yaw = .4; g.HREACT.on = opts.off ? 0 : 1;
    Object.assign(V, { x: sp.x, z: sp.z, y: g.hAt(sp.x, sp.z), yaw, hyaw: 0, on: true, hidden: false, st: 'free', down: false, act: opts.act || null, actT: .1, spd: 0, ph: 0, hp: 500, hr: null, forcePose: null, _fl: null, _flt: undefined });
    g.P.x = sp.x + 6; g.P.z = sp.z + 6;
    const d = V.R.def, head = () => g.boneW(d, 2, [0, .2, 0], 1), root = () => [V.x, V.z];
    const ank = () => [11, 14].map((i) => d.WP[i][1] - g.hAt(d.WP[i][0], d.WP[i][2]));
    for (let f = 0; f < 5; f++) { g.GT.time += 1 / 60; g.drawVeyra(0); } const h0 = head(), r0 = root(), a0 = ank(), hp0 = V.hp, a = yaw + ang;
    const o = { x: sp.x + Math.sin(a) * 2, z: sp.z + Math.cos(a) * 2 }, dir = [-Math.sin(a), -Math.cos(a)];
    g.vHit(o, opts.dmg || 18);
    let hA = -9, rA = -9, ankle = 0, lift = 0, nan = false;
    for (let f = 0; f < 40; f++) { g.GT.time += 1 / 60; g.vReactStep(V, 1 / 60); g.drawVeyra(0); const h = head(), r = root();
      if (h.some((v) => !isFinite(v))) nan = true;
      const ra = (r[0] - r0[0]) * dir[0] + (r[1] - r0[1]) * dir[1]; rA = Math.max(rA, ra);
      hA = Math.max(hA, (h[0] - h0[0]) * dir[0] + (h[2] - h0[2]) * dir[1] - ra);
      ank().forEach((v, i) => { ankle = Math.max(ankle, a0[i] - v); lift = Math.max(lift, v - a0[i]); });
    }
    for (let f = 0; f < 30; f++) { g.GT.time += 1 / 60; g.vReactStep(V, 1 / 60); g.drawVeyra(0); }
    const h2 = head(), r2 = root(), settle = Math.hypot(h2[0] - h0[0] - (r2[0] - r0[0]), h2[1] - h0[1], h2[2] - h0[2] - (r2[1] - r0[1]));
    const res = { headAlong: +hA.toFixed(3), slide: +rA.toFixed(3), ankle: +ankle.toFixed(3), lift: +lift.toFixed(3), settle: +settle.toFixed(3), dmg: hp0 - V.hp, nan, done: !V.hr, last: g.VREACT.last };
    g.HREACT.on = 1; V.on = false; V.hr = null; return res;
  }, [flat, ang, opts || {}]);
  const dirs = { 'önden': 0, 'arkadan': Math.PI, 'soldan': Math.PI / 2, 'sağdan': -Math.PI / 2 }, R = {};
  for (const [n, a] of Object.entries(dirs)) R[n] = await hit(a);
  log('her yönde hasar işleniyor', Object.values(R).every((r) => r.dmg === 18), Object.values(R).map((r) => r.dmg));
  for (const [n, r] of Object.entries(R)) log(`${n}: baş itiş yönünde savruluyor (≥ 5 cm), gövde 10–40 cm kayıyor`, r.headAlong >= .05 && r.slide >= .1 && r.slide <= .4, JSON.stringify(r));
  log('ayaklar zemine gömülmüyor (< 2 cm), sendeleme adımı ≤ 25 cm kalkıyor, NaN yok', Object.values(R).every((r) => r.ankle < .02 && r.lift < .25 && !r.nan), Object.values(R).map((r) => r.ankle + '/' + r.lift));
  log('1,2 sn sonra tepki bitmiş, poz yerine oturmuş (< 1,5 cm)', Object.values(R).every((r) => r.done && r.settle < .015), Object.values(R).map((r) => r.settle));
  const cast = await hit(Math.PI / 2, { act: 'bolt' });
  log('büyü yaparken: gövde savruluyor ama tepki zayıflatılmış (×0,6)', cast.headAlong > .02 && cast.headAlong < R['soldan'].headAlong && cast.last && cast.last.w === .6, JSON.stringify(cast));
  const old = await hit(Math.PI / 2, { off: 1 });
  log('eski davranış (HREACT.on=0): hasar var, kıpırdama yok', old.dmg === 18 && old.slide < .001 && old.headAlong < .005, JSON.stringify(old));
};
module.exports.pauseAtStart = true;
