// node test/harness.js test/s-priestess.js  -> Snake Priestess boss (feature 3: the submitted gwyndolin rig's structure):
// 16-bone sculpted model, temple ring in the swamp, dormant -> wakes on approach; staff (parryable -> stagger),
// viper (poison), tail sweep (unblockable ring, jump avoids it), venom bolt (ranged, block stops poison),
// phase 2 submerge to Kael's back; tail follows the ground; boss bar; death -> legendary charm, gone after reload flag.
// SHOTS=1 adds look-dev screenshots (prs-dormant / prs-staff / prs-tail / prs-bolt).
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(800);
  await G(() => { const g = __G; g.GT.paused = true; g.GT.tod = .3; g.GT.night = false;
    window.__heroAt = (x, z, yaw) => { const P = g.P; P.x = x; P.z = z; P.y = g.hAt(x, z); P.vx = P.vz = 0; P.st = 'move'; P.t = 0; P.alive = true; P.hp = 5000; P.sta = 100; P.guard = 100; P.inv = 0; P.crouch = false; P.air = false; P.noise = 0; P.counterT = 0; P.poisonT = 0; if (yaw !== undefined) P.yaw = yaw; P.rag.ang = 0; };
    window.__reset = (st) => { const o = g.PRIESTESS; Object.assign(o, { x: o.hx, z: o.hz, st: st || 'chase', t: 0, dead: 0, hp: o.max, flash: 0, cd: 0, tailCd: 99, boltCd: 99, subCd: 99, move: null, pz: null, jolt: 0, unseen: 0, kx: 0, kz: 0, aware: 1, phase: 1, pos: 0, ls: [g.P.x, g.P.z] }); g.SYS.priestess = 0; };
    window.__tick = (n, each) => { for (let i = 0; i < n; i++) { g.GT.clock += 1 / 60; g.GT.time += 1 / 60; g.GT.dt = 1 / 60; if (each && each(i) === false) break; g.updatePriestess(1 / 60); g.drawPriestess(g.GT.time); } };
  });
  const SH = !!process.env.SHOTS;
  // 0) boot: model, temple in the swamp, dormant, not hostile, boss title
  const boot = await G(() => { const g = __G, o = g.PRIESTESS; return { has: !!o, model: !!(o && o.R), bones: o && o.R.def.length, zone: o && g.zoneAt(o.hx, o.hz), st: o && o.st, hostile: o && o.hostile(), inFoes: g.foes().includes(o), lv: o && o.lv, max: o && o.max, title: o && o.title, temple: !!g.PRS.templeOb }; });
  log('Yılan Rahibe: 17 kemikli model (asa kendi kemiği), Sisli Bataklık tapınağında dua ederek bekliyor', boot.has && boot.model && boot.bones === 17 && boot.zone === 'swamp' && boot.st === 'dormant' && !boot.hostile && boot.inFoes && boot.lv === 10 && boot.max > 900 && boot.temple, JSON.stringify(boot));
  // 1) wakes: far away nothing; within the wake radius she rises (2.1 s) and starts the fight
  const wake = await G(() => { const g = __G, o = g.PRIESTESS; __heroAt(o.hx + 40, o.hz, -Math.PI / 2); __tick(30); const far = o.st;
    __heroAt(o.hx, o.hz + 9, Math.PI); __tick(2); const st0 = o.st; __tick(140); return { far, st0, st: o.st, boss: g.X.bossTarget() === o }; });
  if (SH) { await G(() => { const g = __G, o = g.PRIESTESS; __reset('dormant'); __heroAt(o.hx + 1.5, o.hz + 6.5, Math.PI); g.CAM.yaw = Math.PI + .5; g.GT.paused = false; }); await shot('prs-dormant', { wait: 400 }); await G(() => { __G.GT.paused = true; }); }
  log('uzakta uyur; yaklaşınca kalkar (2 sn), sonra kovalar ve boss çubuğu görünür', wake.far === 'dormant' && wake.st0 === 'rise' && wake.st === 'chase' && wake.boss, JSON.stringify(wake));
  // 2) staff: two blows, parry on the first -> stagger, no damage
  const staff = await G(() => { const g = __G, o = g.PRIESTESS, P = g.P; __reset(); __heroAt(o.hx, o.hz + 3, Math.PI); o.yaw = 0;
    g.prsStart(o, 'staff'); let hp0 = P.hp, hits = 0, mark = null; __tick(80, (i) => { if (i === 10) mark = o.st; if (o.st === 'strike' && P.hp < hp0) { hits++; hp0 = P.hp; P.st = 'move'; } });
    const dmg = 5000 - P.hp; __reset(); __heroAt(o.hx, o.hz + 3, Math.PI); o.yaw = 0; g.prsStart(o, 'staff');
    let par = false; __tick(90, () => { if (!par && o.st === 'windup' && o.t > g.PRS.staff.windup - .2) { par = true; P.st = 'block'; P.t = 0; P.blockAt = g.GT.clock; } if (o.st === 'stagger') return false; });
    const open = o.open(), st = o.st, h1 = o.hits; __tick(30); return { mark, hits, dmg: Math.round(dmg), st, open, h1, hpAfterParry: P.hp }; });
  log('asa: iki darbe vurur; ilk darbede savuşturma onu sendeletir (açık)', staff.mark === 'windup' && staff.hits === 2 && staff.dmg > 0 && staff.st === 'stagger' && staff.open && staff.h1 === 1 && staff.hpAfterParry === 5000, JSON.stringify(staff));
  if (SH) { await G(() => { const g = __G, o = g.PRIESTESS; __reset(); __heroAt(o.hx, o.hz + 3.4, Math.PI); o.yaw = 0; g.prsStart(o, 'staff'); __tick(38); g.CAM.yaw = Math.PI + .9; }); await shot('prs-staff', { wait: 300 }); }
  // 3) viper: a hit poisons Kael
  const vip = await G(() => { const g = __G, o = g.PRIESTESS, P = g.P; __reset(); __heroAt(o.hx, o.hz + 2.6, Math.PI); o.yaw = 0; g.prsStart(o, 'viper'); __tick(70); return { poison: +(P.poisonT || 0).toFixed(1), hp: P.hp, sn: o.sn }; });
  log('yılan başı atılır; isabet zehirler', vip.poison > 0 && vip.hp < 5000 && (vip.sn === 0 || vip.sn === 1), JSON.stringify(vip));
  // 4) tail sweep: unblockable ring; blocking doesn't help, jumping does
  const tail = await G(() => { const g = __G, o = g.PRIESTESS, P = g.P; const run = (how) => { __reset(); __heroAt(o.hx, o.hz + 3.5, Math.PI); o.yaw = 0; g.prsStart(o, 'tail'); const ring = !!o.ring;
      __tick(140, () => { if (how === 'block') { P.st = 'block'; P.t = 1; } if (how === 'jump' && o.st === 'strike') { P.y = g.hAt(P.x, P.z) + 1.2; P.air = true; } }); P.air = false; return [ring, 5000 - Math.round(P.hp)]; };
    const b = run('block'), j = run('jump'); return { ringBlock: b[0], dmgBlock: b[1], dmgJump: j[1], yawBack: +Math.abs(g.angd(o.yaw, 0)).toFixed(2) }; });
  log('kuyruk savuruşu: halka gösterir, blok işe yaramaz, zıplamak kurtarır; tam tur döner', tail.ringBlock && tail.dmgBlock > 10 && tail.dmgJump === 0 && tail.yawBack < .3, JSON.stringify(tail));
  if (SH) { await G(() => { const g = __G, o = g.PRIESTESS; __reset(); __heroAt(o.hx + 2, o.hz + 5, Math.PI); o.yaw = 0; g.prsStart(o, 'tail'); __tick(70); g.CAM.yaw = Math.PI + .4; }); await shot('prs-tail', { wait: 300 }); }
  // 5) bolt: from range, the orb flies from the staff tip and hits (poison); blocked -> no poison
  const bolt = await G(() => { const g = __G, o = g.PRIESTESS, P = g.P; const run = (block) => { __reset(); __heroAt(o.hx, o.hz + 12, Math.PI); o.yaw = 0; g.prsStart(o, 'bolt'); let tip = null, launched = 0;
      __tick(160, () => { if (block) { P.st = 'block'; P.t = 1; P.yaw = Math.PI; } if (!launched && g.PRS_ORBS.some((q) => q.on)) { launched = 1; const q = g.PRS_ORBS.find((q) => q.on); tip = [+(q.y - o.y).toFixed(2), +Math.hypot(q.x - o.x, q.z - o.z).toFixed(2)]; } });
      return { tip, dmg: 5000 - Math.round(P.hp), poison: +(P.poisonT || 0).toFixed(1), live: g.PRS_ORBS.filter((q) => q.on).length }; };
    return { hit: run(false), blk: run(true) }; });
  log('zehir küresi: asanın ucundan çıkar, isabet eder ve zehirler; bloklanınca zehir yok', bolt.hit.tip && bolt.hit.tip[0] > 2 && bolt.hit.tip[1] > .6 && bolt.hit.dmg > 0 && bolt.hit.poison > 0 && bolt.blk.poison === 0 && bolt.hit.live === 0, JSON.stringify(bolt));
  if (SH) { await G(() => { const g = __G, o = g.PRIESTESS; __reset(); __heroAt(o.hx + 3, o.hz + 12, Math.PI); o.yaw = 0; g.prsStart(o, 'bolt'); __tick(56); g.CAM.yaw = Math.PI + .6; }); await shot('prs-bolt', { wait: 300 }); }
  // 6) phase 2: below half health she submerges (untouchable) and comes up behind Kael with a staff blow
  const sub = await G(() => { const g = __G, o = g.PRIESTESS, P = g.P; __reset(); __heroAt(o.hx, o.hz + 8, Math.PI); o.yaw = 0; o.hp = o.max * .45; o.cd = 0; o.subCd = 0; let phased = false, st = [];
    __tick(200, () => { if (o.phased()) phased = true; if (st[st.length - 1] !== o.st) st.push(o.st); if (o.st === 'windup' && phased) return false; });
    const behind = Math.abs(g.angd(Math.atan2(o.x - P.x, o.z - P.z), P.yaw + Math.PI)); return { phase: o.phase, phased, st, behind: +behind.toFixed(2), d: +Math.hypot(o.x - P.x, o.z - P.z).toFixed(2) }; });
  log('2. aşama: bataklığa gömülür (dokunulmaz), Kael\'in arkasından çıkıp asa savurur', sub.phase === 2 && sub.phased && sub.st.includes('sub') && sub.behind < .6 && sub.d < 3.5, JSON.stringify(sub));
  // 7) tail fits the ground: on a slope the tail link pitch follows the terrain
  const fit = await G(() => { const g = __G, o = g.PRIESTESS; __reset(); let best = null; for (let a = 0; a < 6.28; a += .2) { const bx = -Math.sin(a), bz = -Math.cos(a), s = g.prsFloor(o.x + bx * 2.6, o.z + bz * 2.6) - g.prsFloor(o.x, o.z); if (!best || Math.abs(s) > Math.abs(best[1])) best = [a, s]; }
    o.yaw = best[0]; o.st = 'chase'; __heroAt(o.hx + 30, o.hz); o.cd = 99; __tick(3); return { slope: +best[1].toFixed(2), tp: o.tp.map((v) => +v.toFixed(2)) }; });
  log('kuyruk zemini izler (eğimde t2 eğilir)', Math.abs(fit.slope) < .05 || Math.sign(fit.tp[0]) === Math.sign(fit.slope), JSON.stringify(fit));
  // 8) death: legendary charm, XP, flag; then gone; venom fx poisons foes on light hits
  const die = await G(() => { const g = __G, o = g.PRIESTESS, P = g.P; __reset(); __heroAt(o.hx, o.hz + 3, Math.PI); const inv0 = g.SYS.inv.length; const dead = o.hurt(o.max + 10, 0, 1, 'heavy'); if (dead) g.onFoeKilled(o, false);
    __tick(240); const it = g.SYS.inv.find((i) => i.uniq === 'viper'); return { dead, flag: g.SYS.priestess, item: it && it.name, rar: it && it.rar, st: o.st, inFoes: g.foes().includes(o), vis: o.R.ob.vis, inv: g.SYS.inv.length - inv0 }; });
  log('ölünce efsanevi "Yılan Rahibe\'nin Gözü" düşer, kalıcı bayrak, sahneden kalkar', die.dead && die.flag === 1 && die.item && die.rar === 4 && die.st === 'gone' && !die.inFoes && !die.vis, JSON.stringify(die));
  // 9) cost
  const cost = await G(() => { const g = __G, o = g.PRIESTESS; __reset(); __heroAt(o.hx, o.hz + 6, Math.PI); const t0 = performance.now(); __tick(300); return { ms: +((performance.now() - t0) / 300).toFixed(3) }; });
  log('maliyet: savaşan Rahibe kare başına < 0,3 ms', cost.ms < .3, JSON.stringify(cost));
};
