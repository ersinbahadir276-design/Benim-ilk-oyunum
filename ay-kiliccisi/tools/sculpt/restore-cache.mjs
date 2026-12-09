// node tools/sculpt/restore-cache.mjs  -> data/models.js içindeki her modeli tools/sculpt/cache/<ad>.bin olarak geri açar.
// cache/ git'e girmez; build.mjs data/models.js'i yalnızca cache'ten birleştirdiği için tek bir modeli yeniden
// heykellemeden önce bunu çalıştır, yoksa cache'te olmayan modeller (ör. GLB'den gelen king) models.js'ten düşer.
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../..');
const src = fs.readFileSync(path.join(root, 'data/models.js'), 'utf8');
const cacheDir = path.join(here, 'cache'); fs.mkdirSync(cacheDir, { recursive: true });
const force = process.argv.includes('--force'); let n = 0;
for (const m of src.matchAll(/^(?:const MODELS=\{)?([A-Za-z0-9_]+):"([A-Za-z0-9+/=]+)",?$/gm)) {
  const f = path.join(cacheDir, m[1] + '.bin');
  if (fs.existsSync(f) && !force) continue;
  fs.writeFileSync(f, zlib.gunzipSync(Buffer.from(m[2], 'base64'))); n++;
}
console.log(n + ' model cache\'e açıldı (' + cacheDir + ')');
