# PROGRESS — otomatik geliştirme turları

Ana oyun: **Ay Kılıççısı** (`ay-kiliccisi/`, teslim `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html`).
Ayrıntılı tasarım günlüğü ve yol haritası: `ay-kiliccisi/PROGRESS.md`. Eski oyun (Yaban Yoldaşları): `yaban.html`, `src/`.

## Özellik durumu (zamanlanmış görev listesi)

| Özellik | Durum | Not |
| --- | --- | --- |
| Yüksek kaliteli erkek kahraman | DEVAM EDİYOR | Kael «Kara Zırh» heykel modeli (21k üçgen, 58 kemik). Zırh yeniden tasarımı başladı (tur 1: siluet). |
| Gerçekçi 3B karakter animasyonları | YAPILMADI | Tüm hareketler kodla üretilen pozlar; anahtar kareli klip sistemi + IK yok. |
| Gönderilen GLB modellerin entegrasyonu | KISMEN | Ejderha, elf gövdesi (kraliçe), saç GLB'si oyunda; diğer GLB'lerden yalnızca iskelet oranları. |
| Çok sayıda hayvan ve yaratık | KISMEN | Kurt, goblin (3 tür), timsah, ejderha. Geyik/kuş, iskelet/örümcek/golem yok. |
| Yaratık evcilleştirme ve yapay zekâ | KISMEN | Görüş/uyarı AI'ı, Veyra yoldaş AI'ı, kurt besleme. Ay Kılıççısı'nda gerçek evcilleştirme sistemi yok (yalnızca eski Yaban oyununda). |
| Açık dünya, savaş, envanter, ilerleme | BÜYÜK ÖLÇÜDE VAR | 2,8 km harita, Tsushima tarzı savaş, 7 sekmeli envanter/yetenek/demirci, seviye. Eksik: yeni bölgeler, zindan, lonca. |
| Android performansı ve mobil kontroller | KISMEN | Dokunmatik PlayStation düzeni, dikey/yatay; gerçek cihazda test edilemedi, HUD düzenleyici yok. |

## Tamamlananlar
_(henüz bu listeden tamamen biten özellik yok)_

## Tur günlüğü

### Tur 1 — 2026-12-01 — kahraman zırhı: siluet
- `tools/sculpt/cache/` boştu ve `build.mjs` `data/models.js`'i yalnızca önbellekten kurduğu için tek model derlemek diğer 15 modeli silerdi.
  Önbellek mevcut `data/models.js`'ten geri açıldı (kayıpsız; yeniden birleştirme aynı dosyayı veriyor). **Sonraki turlar da önce bunu yapmalı** (komut aşağıda).
- Kael'in gövdesi fıçı gibiydi: alt katman zırh gömleği daralan göğüs zırhının yanlarından taşıyordu, bel plakaları göğüsten genişti.
  → Gömlek ve bel plakaları daraltıldı, plakalar aşağı doğru açılıyor (V gövde); kemer/toka/perçinler yeni bele oturtuldu.
- Baldırlar düz silindirdi → baldır kası şekilli, bilekte incelen dizlik/baldırlık; ön sırt çizgisi yeniden hizalandı.
- Uyluk plakalarındaki kalın bronz bant kaldırıldı, yerine en alt plakaya ince bronz kenar.
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-ui 7/7; oyun içi ekran görüntüleriyle (duruş, koşu) deri bağlama kontrol edildi.

## Sıradaki öncelikler
1. Kahraman (devam): göğüs zırhına kas/plaka biçimi (göğüs sırtı, karın plakası), miğfer–omuz oranı, kol plakalarının silindir görünümü, pelerinin yürürken davranışı. Sonra yakın çekim + oyun içi karşılaştırma ile «tamam» kararı.
2. Gerçekçi animasyon: kahramana anahtar kareli klip sistemi (yürü/koş/saldırı), ayak–zemin IK'sı.
3. Yeni yaratık türleri (geyik, kuş, iskelet, örümcek) ve Ay Kılıççısı'na evcilleştirme.

## Önbelleği geri açma (heykel modeli derlemeden önce)
```bash
cd ay-kiliccisi && node -e "const fs=require('fs'),z=require('zlib');const t=fs.readFileSync('data/models.js','utf8');fs.mkdirSync('tools/sculpt/cache',{recursive:true});for(const m of t.matchAll(/(?:^|\{)(\w+):\"([^\"]+)\"/gm))fs.writeFileSync('tools/sculpt/cache/'+m[1]+'.bin',z.gunzipSync(Buffer.from(m[2],'base64')))"
(cd tools/sculpt && npm install) && node --max-old-space-size=6000 tools/sculpt/build.mjs hero && python3 tools/build.py && cp dist/ay-kiliccisi.html ../index.html
```
