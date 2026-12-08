// Oynanış testleri: tarayıcıda gerçek oyun döngüsünü hızlandırarak çalıştırır.
// Kullanım: test/run-tests.mjs (Playwright) ya da konsolda:  await runGameplayTests()
window.runGameplayTests = async function () {
  const G = window.GAME, P = G.player, out = [];
  const real = G.running; G.running = false; // gerçek zamanlı döngüyü durdur, elle ilerlet
  const sim = (sec, each) => { const n = Math.round(sec * 30); for (let i = 0; i < n; i++) { if (each && each(i) === false) break; G.update(1 / 30); } };
  const ok = (name, cond, extra = '') => out.push({ name, pass: !!cond, extra: String(extra) });
  const find = (kind) => G.animals.find((a) => a.kind === kind && !a.dead && !a.tamed);
  const calmAll = () => G.animals.forEach((a) => { if (!a.tamed) { a.target = null; a.calmT = 0; } });
  const put = (a, dist, behind = false) => { const s = behind ? -1 : 1; P.x = a.x + Math.sin(a.yaw) * dist * s; P.z = a.z + Math.cos(a.yaw) * dist * s; P.y = 0; P.speed = 0; P.hp = P.hpMax; P.alive = true; P.state = 'move'; };
  const freeze = (a) => { a.calmT = 999; a.state = 'idle'; a.stT = 999; a.target = null; };
  const release = () => { [...G.pets].forEach((p) => G.removePet(p, false)); };
  const give = (o) => Object.entries(o).forEach(([k, v]) => G.inv.add(k, v));
  give({ carrot: 9, berry: 9, apple: 9, meat: 30, fish: 9, honey: 9, moonstone: 3, dragongem: 3 });
  G.keys = {}; G.edge = {};

  // 1) oyuncu animasyon durumları
  P.x = 0; P.z = 6; sim(0.5); ok('oyuncu: bekleme klibi', P.cur._clip.name === 'Idle_Loop', P.cur._clip.name);
  G.keys.w = true; sim(1); ok('oyuncu: koşu (jog) klibi', P.cur._clip.name === 'Jog_Fwd_Loop' && P.speed > 3, P.cur._clip.name + ' ' + P.speed.toFixed(1));
  G.keys.run = true; sim(1); ok('oyuncu: depar klibi', P.cur._clip.name === 'Sprint_Loop', P.cur._clip.name); G.keys.run = false;
  G.edge.jump = true; sim(0.4); ok('oyuncu: zıplama', P.state === 'jump' && P.y > 0.5, P.state + ' y=' + P.y.toFixed(2)); sim(1.5); ok('oyuncu: yere iniş', P.state === 'move', P.state);
  G.edge.dodge = true; sim(0.1); ok('oyuncu: kaçınma (sıçrama) + dokunulmazlık', P.state === 'dodge' && P.iframes > 0, P.state);
  G.edge.dodge = true; sim(0.15); ok('oyuncu: çift kaçınma = takla', P.state === 'roll' && P.cur._clip.name === 'Roll', P.state); sim(1.2);
  G.keys.w = false; sim(0.5); G.edge.crouch = true; sim(0.5); ok('oyuncu: çömelme klibi', P.crouching && P.cur._clip.name === 'Crouch_Idle_Loop', P.cur._clip.name);
  G.keys.w = true; sim(0.6); ok('oyuncu: çömelerek yürüme', P.cur._clip.name === 'Crouch_Fwd_Loop', P.cur._clip.name); G.keys.w = false; G.edge.crouch = true; sim(0.4);
  G.edge.attack = true; sim(0.15); ok('oyuncu: kılıç saldırısı', P.state === 'attack' && P.cur._clip.name === 'Sword_Regular_A', P.cur._clip.name); G.edge.attack = true; sim(0.6); ok('oyuncu: kombo 2', P.cur._clip.name === 'Sword_Regular_B', P.cur._clip.name); sim(1.5);

  // 2) tavşan: çömelmeden kaçar, çömelince havuçla evcilleşir
  let a = find('rabbit'); put(a, 3); P.crouching = false; sim(0.5); ok('tavşan: ayakta yaklaşınca kaçar', a.state === 'flee', a.state);
  a = find('rabbit'); freeze(a); put(a, 1.2); P.crouching = false; ok('tavşan: çömelmeden evcilleşmez', a.tryTame() === false);
  P.crouching = true; ok('tavşan: çömelip havuçla evcilleşir', a.tryTame() && a.tamed && G.pets.length === 1); P.crouching = false;
  // 3) geyik: 3 adım
  a = find('deer'); freeze(a); put(a, 1.5); P.crouching = true; a.tryTame(); a.tryTame(); ok('geyik: 2 adımda henüz evcil değil', !a.tamed && a.trust === 2); a.tryTame(); ok('geyik: 3. böğürtlenle evcilleşir', a.tamed); P.crouching = false;
  // 4) at: elma + basılı tutarak sakinleştirme
  a = find('horse'); freeze(a); put(a, 1.8); a.tryTame(); ok('at: elmayı yer', a.fed && !a.tamed);
  G.keys.interact = true; sim(3); ok('at: sakinleştirme ilerliyor', a.holdP > 0.3 && !a.tamed, a.holdP.toFixed(2)); sim(3); G.keys.interact = false; ok('at: sakinleşince evcilleşir', a.tamed);
  // 5) tilki: yem bırak + geri çekil (2 kez)
  a = find('fox'); a.calmT = 0; a.state = 'idle'; a.stT = 5; put(a, 5); G.inv.sel = 'meat'; G.dropBait(); put(a, 16); P.x += 3; sim(25, () => a.trust < 1); ok('tilki: yemi yer (güven 1)', a.trust === 1, 'trust=' + a.trust + ' state=' + a.state);
  put(a, 5); G.dropBait(); put(a, 16); sim(25, () => !a.tamed); ok('tilki: ikinci yemle evcilleşir', a.tamed);
  // 6) kurt: zayıflat + et
  a = find('wolf'); put(a, 1.6); ok('kurt: güçlüyken evcilleşmez', a.tryTame() === false);
  let guard = 0; while (a.frac > 0.35 && guard++ < 20) a.damage(12, P); ok('kurt: zayıflayınca siner', a.cowerT > 0 && a.state === 'cower', a.state); ok('kurt: etle evcilleşir', a.tryTame() && a.tamed);
  ok('yoldaş sayısı 5', G.pets.length === 5, G.pets.length);
  // 7) en fazla 5
  a = find('bear'); freeze(a); put(a, 2.2); ok('6. yoldaş reddedilir (en fazla 5)', a.tryTame() === false && G.pets.length === 5, G.lastMsg);
  // 8) takip
  P.x = 0; P.z = 30; P.yaw = 0; calmAll(); sim(14); const dmax = Math.max(...G.pets.map((p) => p.dist(P))); ok('yoldaşlar oyuncuyu takip eder', dmax < 9, 'en uzak=' + dmax.toFixed(1));
  // 9) koruma: oyuncuya saldıran kurda yoldaşlar saldırır
  const w = find('wolf'); w.x = P.x + 9; w.z = P.z; w.home = { x: w.x, z: w.z }; w.calmT = 0; w.target = P; w.state = 'chase'; const hp0 = w.hp; P.iframes = 99;
  sim(8); ok('yoldaşlar düşmanı algılar ve savaşır', w.hp < hp0 || w.dead || w.cowerT > 0, `kurt can ${hp0}->${w.hp.toFixed(0)}`); P.iframes = 0; w.target = null; w.calmT = 99;
  // 10) açlık
  const pet = G.pets[0]; const h0 = pet.hunger; sim(20); ok('açlık zamanla azalır', pet.hunger < h0, `${h0.toFixed(0)}->${pet.hunger.toFixed(0)}`);
  pet.hunger = 0; const php = pet.hp; sim(4); ok('aç yoldaş can kaybeder', pet.hp < php); const before = pet.hunger; pet.feedPet(); ok('besleyince açlık/can düzelir', pet.hunger > before + 30, pet.hunger.toFixed(0));
  G.edge.stay = true; sim(0.2); ok('T: bekle komutu', G.pets.every((p) => p.stay)); G.edge.stay = true; sim(0.2);
  release(); ok('serbest bırakma', G.pets.length === 0);
  // 11) ayı: 2 bal
  a = find('bear'); freeze(a); put(a, 2.2); a.tryTame(); ok('ayı: 1. bal', a.trust === 1 && !a.tamed); a.tryTame(); ok('ayı: 2. balla evcilleşir', a.tamed);
  // 12) kaplan: önden fark eder, arkadan çömelerek
  a = find('tiger'); freeze(a); put(a, 2.4, false); P.crouching = true; ok('kaplan: önden yaklaşınca saldırır', a.tryTame() === false && a.target === P); freeze(a); put(a, 2.4, true); a.tryTame(); a.tryTame(); ok('kaplan: arkadan 2 etle evcilleşir', a.tamed); P.crouching = false;
  // 13) yılan: kaval
  a = find('snake'); freeze(a); put(a, 1.6); G.keys.interact = true; sim(2); ok('yılan: büyülenme animasyonu', a.c.anim === 'charm', a.c.anim); sim(4.5); G.keys.interact = false; ok('yılan: kavalla evcilleşir', a.tamed);
  // 14) aslan
  a = find('lion'); put(a, 2); guard = 0; while (a.frac > 0.25 && guard++ < 40) a.damage(10, P); a.tryTame(); ok('aslan: 1. et (güven 1/2)', a.trust === 1 && !a.tamed); a.tryTame(); ok('aslan: evcilleşir', a.tamed);
  // 15) timsah: 3 balık yemi
  a = find('crocodile'); a.calmT = 0; a.target = null; for (let i = 0; i < 3; i++) { a.target = null; a.state = 'idle'; put(a, 4); G.inv.sel = 'fish'; G.dropBait(); put(a, 15); const t0 = a.trust; sim(30, () => a.trust === t0 && !a.tamed); }
  ok('timsah: 3 balıkla evcilleşir', a.tamed, 'trust=' + a.trust);
  release();
  // 16) kartal: yem bırak, iner ve yer
  a = find('eagle'); const ex = a.x, ez = a.z; for (let i = 0; i < 2; i++) { P.x = a.x + 6; P.z = a.z; G.inv.sel = 'meat'; P.yaw = 0; G.dropBait(); P.x += 12; const t0 = a.trust; sim(60, () => a.trust === t0 && !a.tamed); }
  ok('kartal: yere iner, 2 yemle evcilleşir', a.tamed, 'trust=' + a.trust + ' alt=' + a.alt.toFixed(1)); sim(5); ok('kartal yoldaş: oyuncunun üstünde uçar', a.alt > 2 && a.dist(P) < 12, 'alt=' + a.alt.toFixed(1) + ' d=' + a.dist(P).toFixed(1));
  // 17) gölge pençe + ejderha
  a = find('shadowbeast'); put(a, 2.4); guard = 0; while (a.frac > 0.3 && guard++ < 60) a.damage(10, P); ok('gölge pençe: ay taşıyla evcilleşir', a.tryTame() && a.tamed);
  a = find('dragon'); put(a, 5); guard = 0; while (a.frac > 0.2 && guard++ < 200) a.damage(10, P); ok('ejderha: mücevherle evcilleşir', a.tryTame() && a.tamed, a.frac.toFixed(2));
  P.x = 20; P.z = 20; calmAll(); sim(20); ok('ejderha yoldaş: takip eder (yürüme klibi)', a.dist(P) < 14, a.dist(P).toFixed(1));
  // 18) dev evcilleştirilemez + ölüm/yeniden doğma
  a = find('ogre'); put(a, 3); ok('dev: evcilleştirilemez', a.tryTame() === false);
  a.calmT = 0; P.hp = 20; a.target = P; a.state = 'chase'; G.pets.forEach((p) => { p.stay = true; p.x += 60; }); sim(8, () => P.alive); ok('oyuncu: ölüm animasyonu', !P.alive && P.cur._clip.name === 'Death01', P.state + ' hp=' + P.hp); sim(6); ok('oyuncu: kampta yeniden doğar', P.alive && Math.hypot(P.x, P.z) < 8);
  // 19) av: ölüm animasyonu + ganimet
  a = find('deer'); const m0 = G.inv.count('meat'); a.damage(999, P); sim(1.5); ok('av ölünce ganimet ve ölüm animasyonu', a.dead && a.c.anim === 'die' && G.inv.count('meat') > m0);
  // 20) kaynak toplama
  const n = G.world.nodes.find((x) => x.type === 'berry'); P.x = n.x + 0.8; P.z = n.z; P.state = 'move'; const b0 = G.inv.count('berry'); sim(0.1); G.edge.interact = true; sim(0.2); ok('kaynak toplama (böğürtlen)', G.inv.count('berry') === b0 + 2 && !n.ready);
  { // 21) Tsushima tarzı dövüş
  release(); G.animals.forEach((x) => { if (!x.tamed) { x.target = null; x.calmT = 999; } });
  const duel = (kind) => { const x1 = G.animals.find((x) => x.kind === kind && !x.dead && !x.tamed); x1.hp = x1.hpMax; x1.po = 0; x1.staggerT = 0; x1.cool = 0; x1.calmT = 0; x1.cowerT = 0; x1.victimT = 0;
    P.x = x1.x + Math.sin(x1.yaw) * (x1.radius + 1.0); P.z = x1.z + Math.cos(x1.yaw) * (x1.radius + 1.0); P.y = 0; P.yaw = Math.atan2(x1.x - P.x, x1.z - P.z); P.hp = P.hpMax; P.stamina = 100; P.alive = true; P.state = 'move'; P.iframes = 0; P.crouching = false; G.keys = {};
    x1.target = P; x1.set('chase'); return x1; };
  const until = (x1, st, max = 4) => { let n = 0; sim(max, () => { n++; return x1.state !== st; }); return n; };
  let x1 = duel('wolf'); until(x1, 'windup', 2); ok('dövüş: kurt saldırmadan önce hazırlanır (parlama)', x1.state === 'windup' && x1.wuDur >= 0.5, x1.state + ' ' + x1.wuDur.toFixed(2));
  // normal blok: erken basılı tutulan savunma hasarı keser
  G.keys.block = true; let hp0 = P.hp, st0 = P.stamina; sim(1.6); G.keys.block = false;
  ok('dövüş: blok hasarı keser, dayanıklılık düşer', P.hp === hp0 && P.stamina < st0, `hp ${P.hp} st ${st0.toFixed(0)}→${P.stamina.toFixed(0)}`);
  // savuşturma: vuruştan hemen önce bas
  x1 = duel('wolf'); until(x1, 'attack', 3); let parried = false; hp0 = P.hp;
  sim(1, () => { if (!G.keys.block && x1.atkT >= x1.c.attackHit - 0.1) G.keys.block = true; if (x1.staggerT > 0) { parried = true; return false; } }); G.keys.block = false;
  ok('dövüş: doğru anda blok = savuşturma, kurt sendeler', parried && P.hp === hp0 && P.counterT > 0, `stagger ${x1.staggerT.toFixed(2)} hp ${P.hp}`);
  const hpw = x1.hp; G.edge.attack = true; sim(0.6); ok('dövüş: savuşturma sonrası karşı saldırı daha güçlü', hpw - x1.hp >= 16 * 1.6 * 1.4 - 0.5, (hpw - x1.hp).toFixed(1));
  // engellenemez (kırmızı) saldırı bloktan geçer
  x1 = duel('bear'); x1.calmT = 0; until(x1, 'windup', 3); x1.unblock = true; G.keys.block = true; hp0 = P.hp; until(x1, 'chase', 3); G.keys.block = false;
  ok('dövüş: kırmızı (engellenemez) saldırı bloktan geçer', P.hp < hp0, `hp ${hp0}→${P.hp.toFixed(0)}`);
  // kusursuz kaçınma
  x1 = duel('wolf'); until(x1, 'attack', 3); let dodged = false; sim(1, () => { if (P.state === 'move' && x1.atkT >= x1.c.attackHit - 0.12) G.edge.dodge = true; if (P.counterT > 0) { dodged = true; return false; } });
  ok('dövüş: son anda kaçınma = kusursuz kaçınma + karşı saldırı', dodged && P.hp === P.hpMax, `hp ${P.hp}`); sim(1);
  // ağır saldırı duruşu kırar
  x1 = duel('bear'); x1.cool = 99; let broke = false; for (let i = 0; i < 6 && !broke; i++) { P.state = 'move'; P.stamina = 100; G.edge.heavy = true; sim(1.4, () => { if (x1.staggerT > 0) { broke = true; return false; } }); x1.cool = 99; }
  ok('dövüş: ağır saldırılar duruşu kırar', broke, `po ${x1.po.toFixed(0)}/${x1.poMax.toFixed(0)}`);
  // savunma kırılması: dayanıklılık bitince
  x1 = duel('bear'); x1.calmT = 0; P.stamina = 5; G.keys.block = true; until(x1, 'windup', 3); x1.unblock = false; let brk = false; sim(3, () => { if (P.state === 'stagger') { brk = true; return false; } }); G.keys.block = false;
  ok('dövüş: dayanıklılık bitince savunma kırılır', brk, P.state);
  // Kararlılık ile iyileşme
  G.animals.forEach((x) => { if (!x.tamed) { x.target = null; x.calmT = 999; if (x.state === 'windup' || x.state === 'attack') x.set('idle', 5); } }); sim(2); P.state = 'move'; P.resolve = 1.2; P.hp = 40; G.edge.heal = true; sim(2); ok('dövüş: Kararlılık harcayarak iyileşme', P.hp >= 75 && P.resolve < 1, `hp ${P.hp.toFixed(0)} r ${P.resolve.toFixed(2)}`);
  // suikast: çömelip fark edilmemiş kurdun arkasından
  G.animals.forEach((x) => { if (!x.tamed) { x.target = null; x.calmT = 999; } });
  x1 = G.animals.find((x) => x.kind === 'wolf' && !x.dead && !x.tamed); freeze(x1); x1.hp = x1.hpMax; P.state = 'move'; P.hp = P.hpMax; P.crouching = true;
  P.x = x1.x - Math.sin(x1.yaw) * (x1.radius + 1.0); P.z = x1.z - Math.cos(x1.yaw) * (x1.radius + 1.0); P.y = 0;
  ok('dövüş: arkadan çömelince suikast hedefi bulunur', P.assassinTarget() === x1);
  G.edge.attack = true; sim(1.6); ok('dövüş: suikast tek hamlede öldürür', x1.dead, `hp ${x1.hp}`);
  P.crouching = true; const w2 = G.animals.find((x) => x.kind === 'wolf' && !x.dead && !x.tamed); freeze(w2); P.x = w2.x + Math.sin(w2.yaw) * (w2.radius + 1.0); P.z = w2.z + Math.cos(w2.yaw) * (w2.radius + 1.0);
  ok('dövüş: önünden suikast olmaz', P.assassinTarget() !== w2); P.crouching = false;
  }
  // prosedürel animasyon katmanı: ayak IK'sı, baş takibi, yay kemikleri (hero-anim.js)
  {
    const PR = P.proc, T = window.THREE_REF;
    const nan = () => P.hero.root.getObjectByName('J_Bip_C_Hips').matrixWorld.elements.some((v) => !Number.isFinite(v));
    G.animals.forEach((x) => { if (!x.tamed) { x.target = null; x.calmT = 999; } });
    const clearAround = (r) => G.animals.forEach((x) => { if (!x.tamed && Math.hypot(x.x - P.x, x.z - P.z) < r) { x.x += 40; x.z += 40; x.home = { x: x.x, z: x.z }; } });
    const footErr = () => ['L', 'R'].map((S) => { const f = P.hero.root.getObjectByName(`J_Bip_${S}_Foot`); f.updateMatrixWorld(true); const p = f.getWorldPosition(new T.Vector3()); return p.y - G.floorY(p.x, p.z); });
    P.state = 'move'; P.alive = true; P.crouching = false; P.blocking = false; G.keys = {}; G.edge = {};
    P.x = 0; P.z = 3; P.y = G.floorY(0, 3); P.yaw = 0; clearAround(12); sim(1.2);
    const flat = footErr(), ankle = (flat[0] + flat[1]) / 2;
    ok('animasyon: düz zeminde ayak bileği yüksekliği makul', ankle > 0.02 && ankle < 0.2, ankle.toFixed(3));
    ok('animasyon: yay kemikleri (saç + palto eteği) yüklendi', PR.springs.joints.length >= 10, PR.springs.joints.length);
    // en dik yürünebilir yamacı bul (göl ve dağ zirvesi dışı)
    let best = null, bg = 0;
    for (let x = -150; x <= 150; x += 3) for (let z = -100; z <= 150; z += 3) {
      if (Math.hypot(x - 100, z - 10) < 60 || Math.hypot(x, z) < 50) continue;
      const g2 = Math.abs(G.floorY(x + 0.3, z) - G.floorY(x - 0.3, z)) / 0.6;
      if (g2 > bg && g2 < 0.45) { bg = g2; best = [x, z]; }
    }
    P.x = best[0]; P.z = best[1]; P.y = G.floorY(P.x, P.z); P.yaw = 0; P.state = 'move'; clearAround(12); sim(1.5);
    const sl = footErr(), worst = Math.max(Math.abs(sl[0] - ankle), Math.abs(sl[1] - ankle));
    PR.enabled.feet = false; sim(0.4); const off = footErr(); PR.enabled.feet = true; const worstOff = Math.max(Math.abs(off[0] - ankle), Math.abs(off[1] - ankle)); sim(0.6);
    ok('animasyon: yamaçta her ayak kendi zeminine basar (IK)', worst < 0.06 && worst < worstOff, `IK ${worst.toFixed(3)} m / IK'sız ${worstOff.toFixed(3)} m, eğim ${bg.toFixed(2)}`);
    ok('animasyon: IK sonrası iskelet sayısal olarak sağlam', !nan());
    // baş takibi: sağ yanda duran kurda döner
    P.x = 0; P.z = 3; P.y = G.floorY(0, 3); P.yaw = 0; clearAround(12);
    const wl = G.animals.find((x) => x.kind === 'wolf' && !x.dead && !x.tamed); freeze(wl); wl.x = P.x + 4; wl.z = P.z + 2.5; wl.y = G.floorY(wl.x, wl.z); sim(1.2);
    ok('animasyon: baş yakındaki hayvana döner', PR.look.yaw > 0.5, PR.look.yaw.toFixed(2));
    wl.x += 40; wl.home = { x: wl.x, z: wl.z }; sim(1.5);
    ok('animasyon: hedef gidince baş öne döner', Math.abs(PR.look.yaw) < 0.15, PR.look.yaw.toFixed(2));
    // yay kemikleri: koşup durunca saç/etek ataletle sallanır, sonra durulur
    const sj = PR.springs.joints, dev = () => Math.max(...sj.map((j) => 2 * Math.acos(Math.min(1, Math.abs(j.bone.quaternion.dot(j.rest))))));
    G.keys.w = true; G.keys.run = true; sim(1.2); G.keys.w = G.keys.run = false; let peak = 0; sim(0.5, () => { peak = Math.max(peak, dev()); }); sim(2.5);
    ok('animasyon: koşup durunca saç/etek sallanır', peak > 0.08, peak.toFixed(3) + ' rad');
    ok('animasyon: yay kemikleri sayısal olarak sağlam', sj.every((j) => Number.isFinite(j.tail.x) && Number.isFinite(j.bone.quaternion.w)) && !nan());
  }
  G.running = real; return out;
};
