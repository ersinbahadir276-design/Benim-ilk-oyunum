// Çalıştırma (depo kökünde):  node test/run-tests.mjs
// Sunucu gerekmez: dosyalar Playwright'ın istek yakalamasıyla diskten verilir.
// Kök index.html artık Ay Kılıççısı olduğu için bu takım yaban.html'i (Yaban Yoldaşları) açar.
// İstenirse çalışan bir sunucu da kullanılabilir:  URL=http://localhost:8765 node test/run-tests.mjs
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.URL || 'http://game.test';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.glb': 'model/gltf-binary', '.json': 'application/json', '.png': 'image/png' };
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
if (!process.env.URL) await p.route('http://game.test/**', (r) => {
  const f = join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname));
  if (!f.startsWith(ROOT) || !existsSync(f)) return r.fulfill({ status: 404, body: '' });
  return r.fulfill({ status: 200, body: readFileSync(f), headers: { 'content-type': MIME[extname(f)] || 'application/octet-stream' } });
});
const errs = []; p.on('pageerror', (e) => errs.push(String(e.stack || e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto(BASE + '/yaban.html?test=1');
await p.waitForFunction('window.GAME && window.GAME.running', { timeout: 180000 });
await p.addScriptTag({ url: BASE + '/test/gameplay-test.js' });
const res = await p.evaluate(() => window.runGameplayTests());
let fail = 0; for (const r of res) { if (!r.pass) fail++; console.log(`${r.pass ? '✔' : '✘'} ${r.name}${r.extra ? '  [' + r.extra + ']' : ''}`); }
console.log(`\n${res.length - fail}/${res.length} test geçti` + (errs.length ? `\nKonsol hataları:\n${errs.join('\n')}` : '\nKonsol hatası yok'));
await b.close(); process.exit(fail || errs.length ? 1 : 0);
