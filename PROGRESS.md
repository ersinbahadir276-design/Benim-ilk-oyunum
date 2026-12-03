# PROGRESS — zamanlanmış geliştirme çalıştırmaları

Bu dosya zamanlanmış görevin (her çalıştırmada bir özelliği ilerletir) izleme dosyasıdır.
Asıl oyun **Ay Kılıççısı** (`ay-kiliccisi/`, kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası).
Ayrıntılı oturum günlüğü ve tasarım notları: `ay-kiliccisi/PROGRESS.md`. Eski oyun: `yaban.html` (Yaban Yoldaşları).

## Özellik listesi (öncelik sırası)

| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman (Kael, Kara Zırh) | **Sürüyor** — SDF heykel modeli var; zırh yeniden tasarımı 1. geçiş yapıldı (çalıştırma 1). Kalan: miğfer/vizör, pauldron ve sırt detayı, uzak mesafe LOD |
| 2 | Gerçekçi 3B karakter animasyonları | Başlamadı — tüm hareketler kodla üretilen pozlar; anahtar kareli klip + harmanlama sistemi yok |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen — ejderha, elf gövdesi (kraliçe), saç GLB'si oyunda; diğerlerinden yalnızca iskelet oranları alındı |
| 4 | Birden çok hayvan ve yaratık | Kısmen — Ay Kılıççısı'nda kurt, timsah, ejderha, goblin türleri; `yaban.html`'de 14 tür |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen — görüş/uyarı yapay zekâsı, kurt besleme, Veyra yoldaşı; tür başına evcilleştirme yalnızca `yaban.html`'de |
| 6 | Açık dünya, dövüş, envanter, ilerleme | Büyük ölçüde var — 2,8 km harita, Tsushima tarzı dövüş, 7 sekmeli sistem penceresi, seviye/ekipman/demirci; harita/zindan genişletmesi bekliyor |
| 7 | Android performansı ve mobil kontroller | Kısmen — dokunmatik PlayStation düzeni, dikey/yatay yerleşim; gerçek cihazda test edilemedi |

## Tamamlananlar
_(henüz tamamen biten özellik yok — yukarıdaki tabloya bakın)_

## Çalıştırma günlüğü

### Çalıştırma 1 — 2026-12-03 · Özellik 1 (erkek kahraman)
- Kael'in zırhı yeniden heykellendi (`ay-kiliccisi/tools/sculpt/models/hero.mjs`):
  - Göğüs: düz levha yerine kabarık göğüs kasları; altın kakma çizgiler (göğüs altı kavisleri, orta omurga) ve
    göğüste hilal ay amblemi (Ay Kılıççısı mührü). Kakmalar `surfZ/onPlate` ile levha yüzeyine oturtuluyor.
  - Kemerli karın levhası (plackart), bronz kenar ve 4 perçin.
  - Bacaklar: boru gibi koniler yerine uyluk kası (ön + dış kabarıklık) ve baldır şekilli, bilekte daralan dizlik/incik.
  - Görünmeyen eski oyma kanalları kaldırıldı.
- Model hattı: `mesh.mjs`'e isteğe bağlı `matAttr` eklendi — sadeleştirici malzeme rengini de korur, böylece ince bronz
  şeritler uzun üçgenlerle levhanın üstüne yayılmıyor. Kahraman aynı üçgen bütçesinde (20 922 üçgen, önce 20 996).
  Diğer modeller değişmedi (yalnızca `matAttr` verilen modeller etkilenir).
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-hero ekran görüntüleri temiz.
  s-ui 6/7 — başarısız olan «SALDIR basılı tut = ağır saldırı» testi değişiklikten ÖNCE de başarısız (oturum 7'deki
  PlayStation düzeninde ağır saldırı △ düğmesine taşındı; test güncellenmeli).

## Sıradaki öncelikler
1. Özellik 1'i bitir: miğfer (daha büyük, daha belirgin vizör/boynuz oranı), pauldron levha detayı, sırt plakası ve pelerin bağlantısı; uzak LOD modeli.
2. Özellik 2: kahraman için anahtar kareli animasyon klibi sistemi (yürüme/koşu döngüsü, harmanlama) — ANALIZ.md §3.
3. `test/s-ui.js` ağır saldırı testini △ düğmesine göre güncelle.

## Notlar (model hattı)
- `tools/sculpt/cache/` git'te yok. `build.mjs` yalnızca önbellekteki `.bin` dosyalarını birleştirir; önbellek boşken tek model
  derlemek diğer modelleri `data/models.js`'ten SİLER. Önce önbelleği mevcut dosyadan geri yükle:
  `cd ay-kiliccisi/tools/sculpt && npm install && node -e "const fs=require('fs'),z=require('zlib');const s=fs.readFileSync('../../data/models.js','utf8');for(const m of s.matchAll(/(\w+):\"([A-Za-z0-9+\/=]+)\"/g))fs.writeFileSync('cache/'+m[1]+'.bin',z.gunzipSync(Buffer.from(m[2],'base64')))"`
