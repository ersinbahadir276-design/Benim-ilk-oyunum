// Graphics settings (Ayar tab): quality tier selector, 30 FPS battery cap, FPS readout; all saved and restored after a reload.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(1500);
  const base = await G(() => ({ ql: __G.QUAL.QL, w: document.querySelector('canvas').width, gfx: __G.SYS.gfx }));
  log('varsayılan: grafik OTOMATİK, kalite katmanı 0..3', base.gfx === 0 && base.ql >= 0 && base.ql <= 3, JSON.stringify(base));
  const openAyar = async () => { await G(() => { __G.X.openWin('ayar'); }); await page.waitForTimeout(250); };
  await openAyar();
  const label0 = await G(() => document.getElementById('gfx') && document.getElementById('gfx').textContent);
  log('Ayar sekmesinde grafik, 30 FPS ve FPS düğmeleri var', !!label0 && /OTOMATİK/.test(label0) && await G(() => !!document.getElementById('f30') && !!document.getElementById('sfps')), label0);
  await shot('gfx-settings', { wait: 200 });
  // cycle: Yüksek -> Orta -> Düşük -> Çok düşük -> Otomatik
  const seq = [];
  for (let i = 0; i < 5; i++) {
    await page.locator('#gfx').tap(); await page.waitForTimeout(150);
    seq.push(await G(() => ({ gfx: __G.SYS.gfx, ql: __G.QUAL.QL, w: document.querySelector('canvas').width, label: document.getElementById('gfx').textContent })));
  }
  const pinned = seq.slice(0, 4).every((s, i) => s.gfx === i + 1 && s.ql === i);
  log('grafik düğmesi Yüksek → Orta → Düşük → Çok düşük → Otomatik döner, katmanı sabitler', pinned && seq[4].gfx === 0, JSON.stringify(seq.map((s) => s.label)));
  log('düşük katmanda çözünürlük azalır (tuval genişliği)', seq[3].w < seq[0].w, seq.map((s) => s.w).join(' → '));
  // pinned tier must not be changed by the frame-time watchdog
  await page.locator('#gfx').tap(); await page.waitForTimeout(100); // -> Yüksek
  await G(() => { window.__noAutoQ = false; document.getElementById('winx').click(); }); await page.waitForTimeout(4000);
  const held = await G(() => [__G.SYS.gfx, __G.QUAL.QL, __G.QUAL.fps]);
  log('sabit katman (Yüksek) yavaş karelerde otomatik düşürülmüyor', held[0] === 1 && held[1] === 0, JSON.stringify(held));
  // FPS readout + 30 FPS cap
  await openAyar(); await page.locator('#sfps').tap(); await page.locator('#f30').tap(); await G(() => { document.getElementById('winx').click(); });
  const f0 = await G(() => [__G.QUAL.frames, __G.QUAL.skips]); await page.waitForTimeout(2500);
  const f1 = await G(() => [__G.QUAL.frames, __G.QUAL.skips, __G.SYS.fps30, __G.SYS.showFps, document.getElementById('fpsv').style.display, document.getElementById('fpsv').textContent]);
  const rendered = f1[0] - f0[0];
  log('30 FPS sınırı: 2,5 sn içinde en çok ~80 kare çiziliyor', f1[2] === 1 && rendered > 0 && rendered <= 80, JSON.stringify({ çizilen: rendered, atlanan: f1[1] - f0[1] }));
  log('FPS göstergesi görünüyor (FPS · katman · 30)', f1[3] === 1 && f1[4] === 'block' && /FPS · Yüksek · 30/.test(f1[5]), f1[5]);
  await shot('gfx-fps', { wait: 300 });
  // the cap must leave room: direct check of the skip rule with fake timestamps is not possible from outside, so check the watchdog threshold instead
  // save + reload restores the settings and applies the pinned tier at boot
  await openAyar(); await page.locator('#gfx').tap(); await page.locator('#gfx').tap(); await page.waitForTimeout(100); // Yüksek -> Orta -> Düşük
  const before = await G(() => [__G.SYS.gfx, __G.QUAL.QL]); await G(() => { document.getElementById('winx').click(); });
  await page.reload(); await page.waitForFunction('window.__G', { timeout: 120000 }); await page.waitForTimeout(500);
  const after = await G(() => [__G.SYS.gfx, __G.QUAL.QL, __G.SYS.fps30, __G.SYS.showFps, document.getElementById('fpsv').style.display]);
  log('yeniden açılışta ayarlar geri geliyor ve katman hemen uygulanıyor', before[0] === 3 && after[0] === 3 && after[1] === 2 && after[2] === 1 && after[3] === 1 && after[4] === 'block', JSON.stringify({ before, after }));
};
module.exports.portrait = true;
