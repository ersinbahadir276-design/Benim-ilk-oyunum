// node tools/sculpt/unpack-cache.mjs  -> refills tools/sculpt/cache/*.bin from the shipped data/models.js
// Run this before build.mjs in a fresh checkout: build.mjs re-assembles data/models.js from the cache only,
// so a missing cache would silently drop every model that is not rebuilt (king.bin cannot be re-sculpted at all).
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import vm from 'vm'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), dir = path.join(here, 'cache'); fs.mkdirSync(dir, { recursive: true });
const M = vm.runInNewContext(fs.readFileSync(path.join(here, '../../data/models.js'), 'utf8') + ';MODELS');
for (const [k, v] of Object.entries(M)) { const f = path.join(dir, k + '.bin'); if (fs.existsSync(f) && !process.argv.includes('--force')) continue; fs.writeFileSync(f, zlib.gunzipSync(Buffer.from(v, 'base64'))); console.log('cache/' + k + '.bin'); }
