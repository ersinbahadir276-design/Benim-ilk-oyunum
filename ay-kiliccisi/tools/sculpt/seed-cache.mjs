// node tools/sculpt/seed-cache.mjs — unpack every model in data/models.js into tools/sculpt/cache/*.bin,
// so `build.mjs <one>` can re-sculpt a single model without dropping the others from data/models.js.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), cache = path.join(here, 'cache');
fs.mkdirSync(cache, { recursive: true });
const src = fs.readFileSync(path.join(here, '../../data/models.js'), 'utf8');
for (const m of src.matchAll(/(?:^|[{,\n])([A-Za-z0-9_]+):"([^"]+)"/g)) {
  const f = path.join(cache, m[1] + '.bin');
  if (!fs.existsSync(f)) { fs.writeFileSync(f, zlib.gunzipSync(Buffer.from(m[2], 'base64'))); console.log('seeded', m[1]); }
}
