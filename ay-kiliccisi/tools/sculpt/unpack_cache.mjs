// node tools/sculpt/unpack_cache.mjs  -> refills tools/sculpt/cache/*.bin from data/models.js
// The cache is git-ignored, but build.mjs re-assembles data/models.js from *every* cached model.
// Run this once in a fresh clone before rebuilding a single model, or the other models are dropped.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), cache = path.join(here, 'cache'); fs.mkdirSync(cache, { recursive: true });
const src = fs.readFileSync(path.join(here, '../../data/models.js'), 'utf8'); let n = 0;
for (const m of src.matchAll(/(\w+):"([^"]+)",/g)) { fs.writeFileSync(path.join(cache, m[1] + '.bin'), zlib.gunzipSync(Buffer.from(m[2], 'base64'))); n++; }
console.log(n + ' models unpacked to ' + cache);
