// node tools/sculpt/unpack_cache.mjs  -> fills tools/sculpt/cache/*.bin from data/models.js
// Run this once in a fresh checkout before `build.mjs <name>`: build.mjs re-assembles data/models.js from the cache only,
// so with an empty cache a single-model build would drop every other model.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../..'), cache = path.join(here, 'cache');
fs.mkdirSync(cache, { recursive: true });
const src = fs.readFileSync(path.join(root, 'data/models.js'), 'utf8');
for (const m of src.matchAll(/(?:^|\{)(\w+):"([^"]+)"/gm)) { const bin = zlib.gunzipSync(Buffer.from(m[2], 'base64')); const f = path.join(cache, m[1] + '.bin');
  if (fs.existsSync(f)) { console.log(m[1], 'already cached'); continue; } fs.writeFileSync(f, bin); console.log(m[1], bin.length + ' B'); }
