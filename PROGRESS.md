# PROGRESS — zamanlanmış geliştirme görevi

Bu dosya zamanlanmış görevin (her çalıştırmada bir özelliği ilerletir) durum kaydıdır.
Asıl oyun: **Ay Kılıççısı** (`ay-kiliccisi/`). Ayrıntılı tasarım ve oturum geçmişi: `ay-kiliccisi/PROGRESS.md`, `ay-kiliccisi/ANALIZ.md`.
Site: kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası (her derlemeden sonra kopyala). Eski oyun: `yaban.html`.

Derleme: `python3 ay-kiliccisi/tools/build.py`
Model: `cd ay-kiliccisi/tools/sculpt && npm install` (bir kez), sonra `node --max-old-space-size=6000 tools/sculpt/build.mjs hero`
(ÖNEMLİ: `tools/sculpt/cache/` depoda yok; tek model derlemeden önce `node tools/sculpt/unpack_cache.mjs` çalıştır,
yoksa `data/models.js` yalnızca derlenen modelle yeniden yazılır.)
Testler: `cd ay-kiliccisi && NODE_PATH=$(npm root -g) node test/harness.js test/<s-mech|s-loop|s-stance|s-ui|s-save|s-perf|s-hero>.js`

## Özellik listesi (öncelik sırası)

| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman | **Devam ediyor** — Kael heykel modeli var (~22k üçgen, 58 kemik). Bacak zırhı yenilendi (2026-12-09). Kalan: kollar/eldivenler, gövde zırhı, miğfer detayı, pelerin |
| 2 | Gerçekçi 3B karakter animasyonları | Yapılmadı — tüm hareketler kodla üretilen pozlar; anahtar kareli klip sistemi yok |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen — ejderha (kendi klipleriyle), elf gövdesi (kraliçe), saç GLB'si oyunda; diğerlerinden yalnızca iskelet oranları |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen — kurt, goblin (3 tür), timsah, ejderha. Eski oyunda (yaban.html) 14 tür var ama Ay Kılıççısı'na taşınmadı |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen — düşman YZ (görüş konisi, grup uyarısı), Veyra yoldaş YZ; Ay Kılıççısı'nda evcilleştirme yok (yaban.html'de var) |
| 6 | Açık dünya, dövüş, envanter, ilerleme | Büyük ölçüde var — 2,8 km harita, Tsushima tarzı dövüş, 7 sekmeli envanter/demirci/yetenek, seviye. Kalan: bölge genişletme, zindanlar |
| 7 | Android performansı ve mobil kontroller | Kısmen — PlayStation düzeni dokunmatik düğmeler, 30 m ötesi dış çizgi kapalı; gerçek cihazda test yok, HUD düzenleyici yok |

## Tamamlananlar
- (Henüz listedeki hiçbir özellik tamamen bitmiş sayılmadı.)

## Çalıştırma günlüğü

### 2026-12-09 — Özellik 1: kahraman alt gövde zırhı
- Bu dosya oluşturuldu (önceden yoktu).
- `ay-kiliccisi/tools/sculpt/models/hero.mjs`:
  - **Uyluk plakası (cuisse):** düz koni yerine anatomik şekil (ön uyluk kası şişkinliği), üstte ayrı bindirmeli plaka, diz kenarında altın şerit, 4 perçin.
  - **Baldırlık (greave):** arkada baldır kası şişkinliği, ince bilek, üstte ve altta altın şerit, dış yanda 4 menteşe perçini.
  - **Etek plakaları (tasset):** fıçı gibi elipsoid kabuk yerine aşağı doğru genişleyen koni kabuklar (kiremit gibi bindirmeli), altın kenarlar, her plakada 3 perçin.
  - **Hata düzeltmesi:** sadeleştirici uzun düz yüzeyleri birkaç büyük üçgene indiriyor, köşe renkleri altın şeritten plakaya yayılıyordu (baldırlığın önü komple altın görünüyordu). Şeritlerin hemen içine kabartma plaka boncukları eklendi; renk artık şeritte kalıyor. Aynı sorun eski modelde dizde de vardı.
  - Model: 20 996 → 22 044 üçgen.
- Yeni araç `tools/sculpt/unpack_cache.mjs`: temiz kopyada `data/models.js`'i cache'e açar (tek model derlemesi diğer modelleri silmesin).
- `data/models.js`, `dist/ay-kiliccisi.html`, kök `index.html` yeniden üretildi.
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-save 1/1, s-perf hatasız, s-hero ekran görüntüleri doğru.
  s-ui 6/7 — "SALDIR basılı tut = yükleme" testi **önceden de başarısız** (orijinal derlemede de 6/7; oturum 7'deki düğme düzeni değişikliğinden sonra test güncellenmemiş). Bu çalıştırmada değiştirilmedi.

## Sıradaki öncelikler
1. Özellik 1 devam: kollar ve eldivenler (şimdi düz silindir + bilezik), gövde zırhı (göğüs plakası ayrıntısı), pelerin; kullanıcı isteği "kahraman zırhını yeniden tasarla".
2. s-ui'deki eski test: SALDIR basılı tutma davranışını şimdiki tasarıma göre doğrula ve testi ya da kodu düzelt.
3. Özellik 2: kahraman için anahtar kareli animasyon klip sistemi (bekleme/yürüme/koşu/saldırı) + IK + harmanlama.
