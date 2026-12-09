// node test/harness.js test/s-wraiths.js  -> swamp wraiths (feature 4): sculpted 9-bone hooded model, 5 wraiths in the
// Sisli Bataklık; absent by day, fade in at night near Kael, hover over ground and bog water; notice -> chase; claw
// (two rakes, parryable -> stagger), wail (unblockable ring, stamina drain, dodge i-frames avoid it), phase (untouchable;
// reactive dodge to Kael's back + ambush rake; blink to close distance); ethereal skin (light ×0.7, heavy ×1);
// death dissolve, XP, gone for the night, back the next night; dawn fade; translucency only while fading; cost.
// SHOTS=1 adds look-dev screenshots (wraith-drift / wraith-claw / wraith-wail / wraith-phase).
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  await G(() => { const g = __G; g.GT.paused = true; g.GT.tod = .25; g.GT.night = false;
    window.__day = () => { g.GT.tod = .25; g.GT.night = false; };
    window.__night = () => { g.GT.tod = .75; g.GT.night = true; };
    window.__heroAt = (x, z, yaw) => { const P = g.P; P.x = x; P.z = z; P.y = g.hAt(x, z); P.vx = P.vz = 0; P.st = 'move'; P.t = 0; P.alive = true; P.hp = 5000; P.sta = 100; P.guard = 100; P.inv = 0; P.crouch = false; P.air = false; P.noise = 0; P.counterT = 0; if (yaw !== undefined) P.yaw = yaw; P.rag.ang = 0; };
    window.__away = (keep) => { for (const o of g.WRAITHS) if (o !== keep) { o.st = 'gone'; o.nightGone = 1; o.alpha = 0; } };
    window.__park = (o, x, z, yaw, st) => { Object.assign(o, { x, z, hx: x, hz: z, yaw, st: st || 'chase', t: 0, dead: 0, deadT: 0, vx: 0, vz: 0, spd: 0, kx: 0, kz: 0, aware: 1, hp: o.max, flash: 0, cd: 0, wailCd: 99, phaseCd: 99, blinkCd: 99, move: null, pz: null, jolt: 0, unseen: 0, ls: [g.P.x, g.P.z], alpha: 1, nightGone: 0, ambush: 0, rollT: -9, pos: 0 }); o.y = g.wraFloor(x, z); };
    window.__tick = (n, each) => { for (let i = 0; i < n; i++) { g.GT.clock += 1 / 60; g.GT.time += 1 / 60; g.GT.dt = 1 / 60; if (each && each(i) === false) break; g.updateWraiths(1 / 60); g.drawWraiths(g.GT.time); } };
  });
  // 0) boot: 5 wraiths in the swamp, absent by day
  const boot = await G(() => { const g = __G, L = g.WRAITHS;
    return { n: L.length, model: !!(L[0] && L[0].R), zone: L.filter((o) => g.zoneAt(o.hx, o.hz) !== 'swamp').length, st: L.map((o) => o.st), inFoes: g.foes().filter((f) => f.wraith).length,
      lv: L.map((o) => o.lv || 0), max: L.map((o) => o.max), gap: Math.min(...L.flatMap((a, i) => L.slice(i + 1).map((b) => Math.hypot(a.hx - b.hx, a.hz - b.hz)))).toFixed(0), vis: L.filter((o) => o.R.ob.vis).length }; });
  log('5 hortlak, hepsi Sisli Bataklık\'ta; gündüz dünyada yoklar', boot.n === 5 && boot.model && boot.zone === 0 && boot.st.every((s) => s === 'gone') && boot.inFoes === 0 && boot.vis === 0 && +boot.gap >= 55, JSON.stringify(boot));

  // 1) night: appears when Kael is within 150 m (not on top of him), fades in, drifts
  const app = await G(() => { const g = __G, o = g.WRAITHS[0]; __away(o); o.nightGone = 0; __night();
    __heroAt(o.hx + 200, o.hz); __tick(5); const far = o.st;
    __heroAt(o.hx + 60, o.hz); __tick(1); const st0 = o.st, a0 = +o.alpha.toFixed(2), blend0 = o.R.ob.blend; __tick(30); const aMid = +o.alpha.toFixed(2), blendMid = o.R.ob.blend;
    __tick(80); return { far, st0, a0, aMid, blendMid, st: o.st, a: +o.alpha.toFixed(2), blend: o.R.ob.blend, inFoes: g.foes().includes(o), vis: o.R.ob.vis, out: o.R.ob.out }; });
  log('gece Kael 150 m içindeyse yuvasında belirir, yavaşça görünür olur, süzülür', app.far === 'gone' && app.st0 === 'appear' && app.aMid > .1 && app.aMid < .95 && app.blendMid === 1 && app.st === 'drift' && app.a > .97 && app.blend === 0 && app.inFoes && app.vis, JSON.stringify(app));

  // 2) hover: root over the ground on land, over the water surface on the bog
  const hov = await G(() => { const g = __G, o = g.WRAITHS[0], W = g.WRA; let land = null, water = null;
    const S = [760, 720];
    for (let r = 10; r < 320 && !(land && water); r += 3) for (let a = 0; a < 6.28 && !(land && water); a += .3) { const x = S[0] + Math.cos(a) * r, z = S[1] + Math.sin(a) * r;
      if (!land && g.hAt(x, z) > -.5 && g.zoneAt(x, z) === 'swamp') land = [x, z]; if (!water && g.hAt(x, z) < -1.9 && g.zoneAt(x, z) === 'swamp') water = [x, z]; }
    const meas = (p) => { __park(o, p[0], p[1], 0, 'drift'); __heroAt(p[0] + 90, p[1]); let lo = 9, hi = -9; __tick(150, (i) => { if (!o.q || i < 2) return; const h = o.q.y - Math.max(g.hAt(o.x, o.z), -1.35); lo = Math.min(lo, h); hi = Math.max(hi, h); }); return [+lo.toFixed(2), +hi.toFixed(2), +g.hAt(o.x, o.z).toFixed(2)]; };
    return { land: land && meas(land), water: water && meas(water), want: W.H + W.hover }; });
  const hOK = (m, w) => m && m[0] > w - .12 && m[1] < w + .12;
  log('yerde ve bataklık suyunun üstünde aynı yükseklikte süzülür (hafif salınım)', hOK(hov.land, hov.want) && hOK(hov.water, hov.want) && hov.water[2] < -1.9, JSON.stringify(hov));

  // a flat, dry swamp-edge spot for the fights
  const spot = await G(() => { const g = __G; for (let r = 300; r > 20; r -= 5) for (let a = 0; a < 6.28; a += .25) { const x = 760 + Math.cos(a) * r, z = 720 + Math.sin(a) * r;
    if (g.zoneAt(x, z) !== 'swamp' || g.depthAt(x, z) > 0) continue; let ok = true; for (let k = -6; k <= 6 && ok; k += 3) for (let j = -6; j <= 6 && ok; j += 3) if (Math.abs(g.hAt(x + k, z + j) - g.hAt(x, z)) > .5 || g.depthAt(x + k, z + j) > 0) ok = false; if (ok) return [x, z]; } return null; });
  log('düz bir dövüş yeri bulundu', !!spot, JSON.stringify(spot));
  if (!spot) return;

  // 3) notice -> chase: a standing Kael in front at 15 m is seen; shriek + turn, then the chase closes in
  const ntc = await G((s) => { const g = __G, o = g.WRAITHS[0]; __park(o, s[0], s[1], 0, 'drift'); o.aware = 0; o.wt = [s[0], s[1] + 1]; o.wtT = 99; __heroAt(s[0], s[1] + 15, Math.PI);
    let tN = -1, tC = -1, dMin = 99; __tick(400, (i) => { if (o.st === 'notice' && tN < 0) tN = i; if (o.st === 'chase' && tC < 0) tC = i; if (tC >= 0) dMin = Math.min(dMin, Math.hypot(o.x - g.P.x, o.z - g.P.z)); });
    return { tN: +(tN / 60).toFixed(2), tC: +(tC / 60).toFixed(2), d: +dMin.toFixed(1), st: o.st, host: o.hostile() }; }, spot);
  log('görünce çığlık atar (fark etme), sonra hızla süzülerek yaklaşır', ntc.tN >= 0 && ntc.tN < 1 && ntc.tC > ntc.tN && ntc.d < 3 && ntc.host, JSON.stringify(ntc));

  // 4) claw: two rakes on a still Kael; red "!" during the tell
  const clw = await G((s) => { const g = __G, o = g.WRAITHS[0], P = g.P; __park(o, s[0], s[1], 0, 'chase'); __heroAt(s[0], s[1] + 2, Math.PI); o.cd = 0; o.wailCd = 99;
    let hits = 0, hp = P.hp, mark = null, tW = -1, tS = -1; __tick(150, (i) => { if (o.st === 'windup' && tW < 0) { tW = i; } if (o.st === 'windup' && i - tW === 10) mark = g.markFor(o, 'wraith'); if (o.st === 'strike' && tS < 0) tS = i;
      if (P.hp < hp) { hits++; hp = P.hp; P.st = 'move'; P.t = 0; P.rag.ang = 0; } if (o.st === 'recover') return false; });
    return { move: o.move, hits, dmg: +(5000 - P.hp).toFixed(0), mark, tell: +((tS - tW) / 60).toFixed(2) }; }, spot);
  log('pençe: kırmızı "!" ile ~0,6 sn hazırlık, sonra iki ayrı tırmık', clw.move === 'claw' && clw.hits === 2 && clw.mark && clw.mark[0] === '!' && clw.tell > .5 && clw.tell < .75, JSON.stringify(clw));

  // 5) parry on the first rake -> stagger (open), the second rake is cancelled, no damage
  const par = await G((s) => { const g = __G, o = g.WRAITHS[0], P = g.P; __park(o, s[0], s[1], 0, 'chase'); __heroAt(s[0], s[1] + 2, Math.PI); o.cd = 0; o.wailCd = 99; let done = 0, res = '';
    __tick(120, () => { if (o.st === 'windup' && o.t > .4 && !done) { done = 1; P.st = 'block'; P.t = 0; P.blockAt = g.GT.clock; } if (o.st === 'stagger') return false; });
    const open = o.open(); __tick(30); return { st: o.st, open, hits: o.hits, hp: +(5000 - P.hp).toFixed(0), mark: g.markFor(o, 'wraith') }; }, spot);
  log('ilk tırmık savuşturulunca sendeler (açık), ikinci tırmık gelmez, hasar yok', par.st === 'stagger' && par.open && par.hits === 1 && par.hp === 0, JSON.stringify(par));

  // 6) wail: unblockable ring, damage + stamina drain; a dodge (i-frames) avoids it
  const wl = await G((s) => { const g = __G, o = g.WRAITHS[0], P = g.P, run = (dodge) => { __park(o, s[0], s[1], 0, 'chase'); __heroAt(s[0], s[1] + 2.5, Math.PI); P.st = 'block'; P.blockAt = g.GT.clock; g.wraStart(o, 'wail'); let mark = null, ring = false;
      __tick(140, (i) => { if (i === 20) { mark = g.markFor(o, 'wraith'); ring = g.RINGS.some((r) => r.on !== false && Math.hypot(r.x - o.x, r.z - o.z) < .5); } if (dodge && o.st === 'windup' && o.t > 1.0) P.inv = .3; if (o.st === 'recover') return false; });
      return { hp: +(5000 - P.hp).toFixed(0), sta: +P.sta.toFixed(0), mark, ring }; };
    return { hit: run(false), dodge: run(true) }; }, spot);
  log('çığlık: "!!" + halka; savunmayı deler, can ve dayanıklılık götürür', wl.hit.mark && wl.hit.mark[0] === '!!' && +wl.hit.hp > 0 && wl.hit.sta <= 60, JSON.stringify(wl.hit));
  log('çığlık: kaçınma dokunulmazlığıyla atlatılır', wl.dodge.hp === 0 && wl.dodge.sta === 100, JSON.stringify(wl.dodge));

  // 7) reactive phase: Kael swings close by -> it turns to mist (untouchable), reappears at his back and rakes at once
  const ph = await G((s) => { const g = __G, o = g.WRAITHS[0], P = g.P, W = g.WRA; const r0 = W.phase.react; W.phase.react = 1;
    __park(o, s[0], s[1], 0, 'chase'); o.phaseCd = 0; o.cd = 9; __heroAt(s[0], s[1] + 2.4, Math.PI); P.st = 'attack'; P.t = 0; P.combo = 0;
    __tick(1); const st = o.st, unt = g.untouchable(o), hp0 = o.hp; let inFoes = g.foes().includes(o); __tick(10); const blend = o.R.ob.blend, alpha = +o.alpha.toFixed(2);
    P.st = 'move'; P.t = 0; const hit = g.doHit('heavy'); const hp1 = o.hp; __tick(40, () => { if (o.st !== 'phase') return false; });
    const back = Math.abs(g.angd(Math.atan2(o.x - P.x, o.z - P.z), P.yaw)), d = Math.hypot(o.x - P.x, o.z - P.z);
    const r = { st, unt, inFoes, blend, alpha, hit, dHp: hp0 - hp1, after: o.st, move: o.move, amb: o.ambush, back: +back.toFixed(2), d: +d.toFixed(2) }; W.phase.react = r0; return r; }, spot);
  log('saldırına karşı sise dönüşür: saydam, dokunulamaz (kılıç geçer)', ph.st === 'phase' && ph.unt && ph.inFoes && ph.blend === 1 && ph.alpha < .5 && ph.hit === false && ph.dHp === 0, JSON.stringify(ph));
  log('arkanda belirir ve kısa hazırlıklı pusu pençesine geçer', ph.after === 'windup' && ph.move === 'claw' && ph.amb === 1 && ph.back > 2.2 && ph.d < 3, JSON.stringify(ph));

  // 8) blink: from 11 m it phases in to Kael's side
  const bl = await G((s) => { const g = __G, o = g.WRAITHS[0], P = g.P; __park(o, s[0], s[1], 0, 'chase'); o.blinkCd = 0; o.phaseCd = 0; o.cd = 9; __heroAt(s[0], s[1] + 11, Math.PI);
    let used = false; __tick(70, () => { if (o.st === 'phase') used = true; if (used && o.st !== 'phase') return false; }); return { used, d: +Math.hypot(o.x - P.x, o.z - P.z).toFixed(2), st: o.st }; }, spot);
  log('7–15 m uzaktan sisle yanına sıçrar', bl.used && bl.d < 3, JSON.stringify(bl));

  // 9) ethereal skin: light ×0.7 "HAYALET", heavy ×1, staggered ×1; real doHit light vs heavy
  const sk = await G((s) => { const g = __G, o = g.WRAITHS[0], P = g.P; __park(o, s[0], s[1], 0, 'chase');
    const kL = g.wraDmgK(o, 'light0'), tL = o._tag, kH = g.wraDmgK(o, 'heavy'), tH = o._tag; o.st = 'stagger'; const kO = g.wraDmgK(o, 'light0'); o.st = 'chase';
    const W = g.WRA, r0 = W.phase.react; W.phase.react = 0; const hit = (kind) => { o.hp = o.max = 99999; o.st = 'recover'; o.t = 0; o.recT = 99; __heroAt(s[0], s[1] + 1.8, Math.PI); P.combo = 0; P.charge = 0; let sum = 0; for (let i = 0; i < 40; i++) { const h0 = o.hp; g.doHit(kind); sum += h0 - o.hp; } return sum; };
    const L = hit('light0'), H = hit('heavy'); W.phase.react = r0; return { kL, tL, kH, tH, kO, ratio: +(L / H).toFixed(2) }; }, spot);
  log('hayalet beden: hafif ×0,7 "HAYALET", ağır ×1, sendelemişken ×1', sk.kL === .7 && sk.tL === 'HAYALET ' && sk.kH === 1 && sk.tH === '' && sk.kO === 1 && sk.ratio < .55, JSON.stringify(sk));

  // 10) death: dissolves, XP + kill count, gone for the rest of the night, back the next night
  const dth = await G((s) => { const g = __G, o = g.WRAITHS[0], P = g.P; __park(o, s[0], s[1], 0, 'stagger'); o.hp = 1; o.max = 300; __heroAt(s[0], s[1] + 1.8, Math.PI); const xp0 = g.SYS.xp + g.SYS.lv * 1e6, k0 = g.SYS.wraithKills || 0;
    g.doHit('heavy'); const st = o.st, inFoes = g.foes().includes(o); let lift = 0; const y0 = o.q.y; __tick(50, () => { lift = Math.max(lift, o.q.y - y0); }); const aMid = +o.alpha.toFixed(2); __tick(60);
    const gone = o.st, xp = g.SYS.xp + g.SYS.lv * 1e6 - xp0, kills = (g.SYS.wraithKills || 0) - k0; __heroAt(o.hx + 60, o.hz); __tick(30); const same = o.st;
    __day(); __tick(2); __night(); __tick(2); const next = o.st; return { st, inFoes, lift: +lift.toFixed(2), aMid, gone, xp: xp > 0, kills, same, next, vis: o.R.ob.vis }; }, spot);
  log('ölünce yukarı doğru dağılarak kaybolur; XP, sayaç; o gece dönmez, ertesi gece yine belirir', dth.st === 'dead' && !dth.inFoes && dth.lift > .2 && dth.aMid < .6 && dth.gone === 'gone' && dth.xp && dth.kills === 1 && dth.same === 'gone' && dth.next === 'appear', JSON.stringify(dth));

  // 11) dawn: a drifting wraith fades out and leaves the world
  const dawn = await G((s) => { const g = __G, o = g.WRAITHS[0]; __park(o, s[0], s[1], 0, 'drift'); o.aware = 0; __heroAt(s[0] + 40, s[1]); __day(); __tick(1); const st = o.st; __tick(100);
    return { st, end: o.st, vis: o.R.ob.vis, inFoes: g.foes().includes(o) }; }, spot);
  log('şafakta sise karışıp kaybolur', dawn.st === 'vanish' && dawn.end === 'gone' && !dawn.vis && !dawn.inFoes, JSON.stringify(dawn));

  // 12) cost per frame of a fighting wraith (brain + pose + draw prep)
  const cost = await G((s) => { const g = __G, o = g.WRAITHS[0]; __night(); __park(o, s[0], s[1], 0, 'chase'); __heroAt(s[0], s[1] + 3, Math.PI); g.P.hp = 1e9; const t0 = performance.now(); __tick(300); return +((performance.now() - t0) / 300).toFixed(3); }, spot);
  log('maliyet: savaşan bir hortlak kare başına < 0,15 ms', cost < .15, cost + ' ms');

  if (process.env.SHOTS) {
    await G(() => { const g = __G, opt = g.GFXOPT.find((q) => /grass|cim|çim/i.test(q.k)); if (opt) { g.SYS[opt.k] = opt.vals.length - 1; g.gfxCycle(opt.k); } });
    // camera locked on the wraith, looking at its front-left; yaw = the wraith's yaw + off
    const frame = async (name, body, off) => { await G(new Function('s', `const g=__G,o=g.WRAITHS[0],P=g.P;for(const r of g.RINGS)r.on=false;${body};g.__lockCam=1;const C=g.CAM;C.tx=(o.x*2+P.x)/3;C.tz=(o.z*2+P.z)/3;C.ty=o.y+1.9;C.yaw=o.yaw+(${off});C.pitch=.06;C.dist=6.2;const n=document.getElementById('notes');if(n)n.style.display='none';`), spot); await shot(name, { wait: 600 }); };
    await frame('wraith-drift', `__night();__park(o,s[0],s[1],0,'drift');o.wt=[s[0],s[1]];o.wtT=99;__heroAt(s[0]+1.5,s[1]+6,Math.PI);__tick(60)`, .5);
    await frame('wraith-claw', `__park(o,s[0],s[1],0,'chase');__heroAt(s[0],s[1]+2.2,Math.PI);g.wraStart(o,'claw');__tick(30)`, .9);
    await frame('wraith-wail', `__park(o,s[0],s[1],0,'chase');__heroAt(s[0],s[1]+3.5,Math.PI);g.wraStart(o,'wail');__tick(55)`, .7);
    await frame('wraith-phase', `__park(o,s[0],s[1],0,'chase');__heroAt(s[0],s[1]+2.4,Math.PI);g.wraPhase(o,o.x,o.z,true);__tick(9)`, .6);
    await G(() => { __G.__lockCam = 0; });
  }
};
