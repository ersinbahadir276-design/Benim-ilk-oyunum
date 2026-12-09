// Touch HUD editor (Ayar → DOKUNMATİK DÜZEN): button size, opacity, left-handed layout, drag-to-move, per-orientation save.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(1500);
  await G(() => { window.__noAutoQ = true; });
  const rects = () => G(() => Object.fromEntries(__G.HUDB.map((id) => { const el = document.getElementById(id), was = el.style.display; el.style.display = 'flex'; const r = el.getBoundingClientRect(); el.style.display = was; return [id, [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10)]; })));
  const authored = () => G(() => Object.fromEntries(__G.HUDB.map((id) => { const el = document.getElementById(id), was = el.style.display, keep = [el.style.cssText];
    el.style.removeProperty('left'); el.style.right = __G.HUD.r0[id]; el.style.removeProperty('transform'); el.style.removeProperty('transform-origin'); el.style.removeProperty('translate'); el.style.display = 'flex';
    const r = el.getBoundingClientRect(); el.style.cssText = keep[0]; el.style.display = was; return [id, [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 10) / 10)]; })));
  const same = (a, b, tol = .6) => Object.keys(a).every((k) => a[k].every((v, i) => Math.abs(v - b[k][i]) <= tol));
  const overlaps = (R) => { const ks = Object.keys(R); let n = 0; for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { const a = R[ks[i]], b = R[ks[j]]; const ox = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), oy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (ox > 1 && oy > 1) n++; } return n; };
  const onScreen = (R, W, H) => Object.values(R).every((r) => r[0] >= -.5 && r[1] >= -.5 && r[2] <= W + .5 && r[3] <= H + .5);
  const vp = await G(() => [innerWidth, innerHeight]);

  // 1) defaults leave the authored layout untouched
  const r100 = await rects(), a100 = await authored();
  log('Varsayılan ayarlar: 14 düğme eskisiyle aynı yerde', same(r100, a100) && Object.keys(r100).length === 14, JSON.stringify(r100.bAtk));
  const ov100 = overlaps(r100);

  // 2) UI rows
  await G(() => __G.X.openWin('ayar')); await page.waitForTimeout(250);
  const ids = await G(() => ['hudS', 'hudA', 'hudL', 'hudE', 'hudR'].map((i) => !!document.getElementById(i)));
  log('Ayar sekmesinde DOKUNMATİK DÜZEN satırları (boyut, saydamlık, sol el, taşı, sıfırla)', ids.every(Boolean), ids.join(','));
  const tap = async (id, n = 1) => { for (let i = 0; i < n; i++) { await page.locator('#' + id).tap(); await page.waitForTimeout(120); } };

  // 3) size 130 %: whole cluster scales from the screen corner, no new overlaps, stays on screen
  await tap('hudS', 2);
  const s130 = await G(() => __G.hudScale()), r130 = await rects();
  const w0 = r100.bAtk[2] - r100.bAtk[0], w1 = r130.bAtk[2] - r130.bAtk[0];
  log('Boyut %130: düğme 1,3 kat büyük', s130 === 1.3 && Math.abs(w1 / w0 - 1.3) < .02, `${w0} → ${w1}`);
  log('Boyut %130: yeni çakışma yok, hepsi ekranda', overlaps(r130) <= ov100 && onScreen(r130, ...vp), `çakışma ${ov100} → ${overlaps(r130)}`);
  await shot('hudedit-130', { wait: 150 });
  await tap('hudS', 3); // 130 → 80 → 90 → 100
  const back = await rects();
  log('Boyut tekrar %100: eski yerleşim', (await G(() => __G.hudScale())) === 1 && same(back, a100), JSON.stringify(back.bAtk));

  // 4) opacity
  await tap('hudA', 2);
  const op = await G(() => [getComputedStyle(document.getElementById('bAtk')).opacity, __G.hudAlpha()]);
  log('Saydamlık %50: düğmeler yarı saydam', +op[0] === .5 && op[1] === .5, op.join(' / '));
  await tap('hudA', 2);

  // 5) left-handed mirror + joystick on the right half
  await tap('hudL');
  const rl = await rects();
  const mir = Object.keys(a100).every((k) => Math.abs(rl[k][0] - (vp[0] - a100[k][2])) < .8 && Math.abs(rl[k][1] - a100[k][1]) < .8);
  log('Sol el: her düğme sol kenara aynalandı (aynı yükseklik)', mir, `bAtk sağ ${(vp[0] - a100.bAtk[2]).toFixed(1)} → sol ${rl.bAtk[0]}`);
  await G(() => document.getElementById('winx').click()); await page.waitForTimeout(300);
  const drag = async (x0, y0, dx, dy) => { await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move(x0 + dx / 2, y0 + dy / 2); await page.mouse.move(x0 + dx, y0 + dy); await page.waitForTimeout(60); };
  const y = vp[1] * .45;
  await drag(vp[0] * .8, y, 0, -50);
  const jR = await G(() => [__G.IN.mx, __G.IN.mz]); await page.mouse.up();
  const yaw0 = await G(() => __G.CAM.yaw);
  await drag(vp[0] * .15, y, 60, 0);
  const jL = await G(() => [__G.IN.mx, __G.IN.mz, __G.CAM.yaw]); await page.mouse.up();
  log('Sol el: hareket çubuğu sağ yarıda, sol yarı kamerayı çevirir', jR[1] > .5 && jL[0] === 0 && jL[1] === 0 && Math.abs(jL[2] - yaw0) > .1, JSON.stringify([jR, jL]));
  await shot('hudedit-left', { wait: 150 });
  const qo = await G(() => { const q = document.getElementById('quest').getBoundingClientRect(), h = document.getElementById('bLock').getBoundingClientRect(); return [q.left, q.right, q.top, q.bottom, h.left, h.right, h.top, h.bottom].map(Math.round); });
  log('Sol el: görev kutusu sağa geçer, HEDEF düğmesi onu örtmez', qo[0] > vp[0] / 2 && (qo[1] < qo[4] || qo[0] > qo[5] || qo[3] < qo[6] || qo[2] > qo[7]), JSON.stringify(qo));
  await G(() => __G.X.openWin('ayar')); await page.waitForTimeout(200); await tap('hudL');

  // 6) drag editor
  await tap('hudE');
  const ed = await G(() => [__G.HUD.edit, __G.GT.paused, getComputedStyle(document.getElementById('hudbar')).display, getComputedStyle(document.getElementById('win')).display, getComputedStyle(document.getElementById('bRage')).display]);
  log('DÜZENLE: pencere kapanır, oyun durur, üst çubuk ve gizli ÖFKE düğmesi görünür', ed[0] && ed[1] && ed[2] === 'flex' && ed[3] === 'none' && ed[4] === 'flex', ed.join(','));
  const b0 = (await rects()).bAtk, cx = (b0[0] + b0[2]) / 2, cy = (b0[1] + b0[3]) / 2;
  await drag(cx, cy, -100, -40); await page.mouse.up(); await page.waitForTimeout(80);
  const b1 = (await rects()).bAtk, st = await G(() => [__G.IN.atkHeld, JSON.stringify(__G.SYS.hudP.L.bAtk), __G.P.st]);
  log('Düzenlemede HAFİF düğmesi sürüklenir (−100, −40), saldırı tetiklenmez', Math.abs(b1[0] - b0[0] + 100) < 1 && Math.abs(b1[1] - b0[1] + 40) < 1 && !st[0] && st[1] === '[-100,-40]', JSON.stringify([b0, b1, st]));
  const k0 = (await rects()).bDod; await drag((k0[0] + k0[2]) / 2, (k0[1] + k0[3]) / 2, 400, 400); await page.mouse.up(); await page.waitForTimeout(80);
  const k1 = (await rects()).bDod;
  log('Ekran dışına sürüklenen düğme kenarda kalır', k1[2] <= vp[0] + .5 && k1[3] <= vp[1] + .5, JSON.stringify(k1));
  await shot('hudedit-edit', { wait: 150 });
  await page.locator('#hudok').tap(); await page.waitForTimeout(150);
  const done = await G(() => [__G.HUD.edit, __G.GT.paused, getComputedStyle(document.getElementById('hudbar')).display]);
  log('BİTTİ: düzenleme kapanır, oyun sürer', !done[0] && !done[1] && done[2] === 'none', done.join(','));
  // a normal tap attacks again
  const bb = (await rects()).bAtk; await page.mouse.move((bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2); await page.mouse.down(); await page.waitForTimeout(40);
  const atk = await G(() => __G.IN.atkHeld); await page.mouse.up();
  log('Taşınan HAFİF düğmesi yeni yerinde saldırır', atk === true, atk);

  // 7) save + reload
  await G(() => __G.X.save(__G.P));
  const before = await rects();
  await page.reload(); await page.waitForFunction('window.__G', { timeout: 120000, polling: 500 }); await page.waitForTimeout(1200);
  const after = await rects(), sv = await G(() => JSON.stringify(__G.SYS.hudP));
  log('Kayıt + yeniden yükleme: taşınan düğmeler yerinde', same(before, after, 1), sv);

  // 8) portrait has its own layout
  await page.setViewportSize({ width: vp[1], height: vp[0] }); await page.waitForTimeout(400);
  const po = await G(() => [__G.hudOri(), JSON.stringify(__G.SYS.hudP.P || {}), document.getElementById('bAtk').style.translate || '']);
  const rp = await rects(), ap = await authored();
  log('Dikey ekran: ayrı düzen (yatay ofsetler uygulanmaz), eski dikey yerleşim', po[0] === 'P' && po[1] === '{}' && same(rp, ap), JSON.stringify(po));
  await page.setViewportSize({ width: vp[0], height: vp[1] }); await page.waitForTimeout(400);

  // 9) reset
  await G(() => __G.X.openWin('ayar')); await page.waitForTimeout(200); await tap('hudR');
  const rr = await rects();
  log('SIFIRLA: tüm düğmeler eski yerinde', same(rr, a100) && (await G(() => JSON.stringify(__G.SYS.hudP))) === '{}', JSON.stringify(rr.bAtk));
};
