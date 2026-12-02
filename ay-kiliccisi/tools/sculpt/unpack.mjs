// node tools/sculpt/unpack.mjs -> restores tools/sculpt/cache/*.bin from data/models.js.
// cache/ is not in git, and build.mjs re-assembles data/models.js from EVERY cached .bin, so run this once in a fresh
// checkout before `build.mjs <name>`, otherwise the models you did not rebuild would be dropped from the game.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), cache = path.join(here, 'cache'); fs.mkdirSync(cache, { recursive: true });
const src = fs.readFileSync(path.join(here, '../../data/models.js'), 'utf8'), names = [];
for (const m of src.matchAll(/(\w+):"([A-Za-z0-9+/=]+)"/g)) { fs.writeFileSync(path.join(cache, m[1] + '.bin'), zlib.gunzipSync(Buffer.from(m[2], 'base64'))); names.push(m[1]); }
console.log('unpacked', names.length, names.join(' '));
