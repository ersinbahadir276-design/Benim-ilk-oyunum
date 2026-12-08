// Per-option graphics settings (Ayar → AYRINTILI GRAFİK): grass, resolution, view distance, outlines, blob shadows.
// Each defaults to OTO (follows the tier, same values as before), can be pinned, is saved, and the watchdog never overrides it.
module.exports = async ({ page, shot, G, log }) => {
  await page.waitForTimeout(1500);
  await G(() => { window.__noAutoQ = true; });
  const st = () => G(() => ({ ql: __G.QUAL.QL, gfx: { ...__G.GFX }, grass: __G.grassGeo ? __G.grassGeo.n : -1, w: document.querySelector('canvas').width, sys: ['gGrass', 'gRes', 'gDist', 'gOut', 'gShadow'].map((k) => __G.SYS[k]) }));
  // OTO on every tier must reproduce the old tier tables
  const auto = [];
  for (let q = 0; q < 4; q++) { await G((q) => __G.QUAL.set(q), q); auto.push(await st()); }
  const old = { grass: [1, 1, .5, .25], res: [1.75, 1.3, 1, .8], dist: [1, 1, .85, .7], anim: [1, 1, .8, .6] };
  const okAuto = auto.every((a, q) => a.gfx.grassK === old.grass[q] && a.gfx.resK === old.res[q] && a.gfx.distK === old.dist[q] && a.gfx.animK === old.anim[q] && a.gfx.cullK === 1 && a.gfx.outD2 === 900 && a.gfx.shadows === 1);
  log('OTO: her katmanda eski değerler (çimen, çözünürlük, mesafe, çizgi 30 m, gölge açık)', okAuto, JSON.stringify(auto.map((a) => [a.gfx.grassK, a.gfx.resK, a.gfx.distK])));
  const full = auto[0].grass;
  log('OTO çimen: Çok düşük katmanda çeyrek', Math.abs(auto[3].grass - Math.floor(full * .25 / 3) * 3) < 1 && full > 0, auto.map((a) => a.grass).join(' → '));
  await G(() => __G.QUAL.set(0));
  // UI rows
  await G(() => { __G.X.openWin('ayar'); }); await page.waitForTimeout(250);
  const rows = await G(() => [...document.querySelectorAll('button[data-gfx]')].map((b) => b.dataset.gfx + '=' + b.textContent));
  log('Ayar sekmesinde 5 ayrıntılı grafik düğmesi, hepsi OTO', rows.length === 5 && rows.every((r) => /OTO/.test(r)), rows.join(', '));
  await shot('gfxopts-panel', { wait: 200 });
  const tap = async (k, n = 1) => { for (let i = 0; i < n; i++) { await page.locator(`button[data-gfx="${k}"]`).tap(); await page.waitForTimeout(120); } };
  // grass: Tam → Yarım → Az → Kapalı
  await tap('gGrass', 4); let s = await st();
  log('Çimen KAPALI: hiç çimen üçgeni çizilmiyor', s.sys[0] === 4 && s.gfx.grassK === 0 && s.grass === 0, JSON.stringify([s.sys[0], s.grass]));
  await tap('gGrass', 1); s = await st();
  log('Çimen tekrar OTO: Yüksek katmanda tam çimen', s.sys[0] === 0 && s.grass === full, s.grass);
  // resolution pinned low on the High tier
  await tap('gRes', 4); s = await st();
  log('Çözünürlük ÇOK DÜŞÜK sabit: tuval küçülür, katman Yüksek kalır', s.ql === 0 && s.gfx.resK === .8 && s.w < auto[0].w, `${auto[0].w} → ${s.w}`);
  // distance: Çok yakın also scales object culls; fog end follows
  await tap('gDist', 4); s = await st();
  log('Görüş ÇOK YAKIN: sis ×0,55, nesne çizim mesafesi ×0,55, hayvanlar ×0,5', s.gfx.distK === .55 && s.gfx.cullK === .55 && s.gfx.animK === .5, JSON.stringify([s.gfx.distK, s.gfx.cullK, s.gfx.animK]));
  // outlines off + shadows off: measured in a rendered frame
  await G(() => document.getElementById('winx').click()); await page.waitForTimeout(600);
  const d0 = await G(() => ({ sk: __G.GFX.skipped }));
  await page.waitForTimeout(500);
  const d1 = await G(() => ({ sk: __G.GFX.skipped }));
  log('Gölgeler açıkken hiçbir gölge atlanmıyor', d1.sk === d0.sk, JSON.stringify([d0, d1]));
  await G(() => { __G.X.openWin('ayar'); }); await page.waitForTimeout(200);
  await tap('gShadow', 2); await tap('gOut', 3); s = await st();
  await G(() => document.getElementById('winx').click());
  const k0 = await G(() => __G.GFX.skipped); await page.waitForTimeout(800); const k1 = await G(() => __G.GFX.skipped);
  log('Gölgeler KAPALI: blob gölgeler çizilmiyor (kare başına atlanıyor)', s.gfx.shadows === 0 && k1 > k0, `${k1 - k0} atlandı`);
  log('Dış çizgi KAPALI: çizgi mesafesi negatif (hiç çizgi yok)', s.gfx.outD2 < 0, s.gfx.outD2);
  await shot('gfxopts-low', { wait: 300 });
  // watchdog: auto tier step-down must keep pinned options
  await G(() => __G.QUAL.set(3)); s = await st();
  log('katman düşse de sabitlenen ayarlar değişmez (çözünürlük, mesafe, gölge, çizgi)', s.gfx.resK === .8 && s.gfx.distK === .55 && s.gfx.shadows === 0 && s.gfx.outD2 < 0 && s.gfx.grassK === .25, JSON.stringify(s.gfx));
  await G(() => __G.QUAL.set(0));
  // save + reload
  const before = (await st()).sys;
  await page.evaluate(() => dispatchEvent(new Event('pagehide')));
  await page.reload(); await page.waitForFunction('window.__G', { timeout: 120000 }); await page.waitForTimeout(600);
  s = await st();
  log('yeniden açılışta ayrıntılı ayarlar geri gelir ve uygulanır', JSON.stringify(before) === JSON.stringify(s.sys) && s.gfx.resK === .8 && s.gfx.shadows === 0 && s.gfx.distK === .55, JSON.stringify({ before, after: s.sys }));
};
module.exports.portrait = true;
