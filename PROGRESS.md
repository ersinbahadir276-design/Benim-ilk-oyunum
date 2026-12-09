# PROGRESS — otomatik geliştirme çalışmaları

Bu dosya zamanlanmış görevin her çalışmada okuduğu özet. Asıl oyun **Ay Kılıççısı** (`ay-kiliccisi/`);
ayrıntılı tasarım günlüğü `ay-kiliccisi/PROGRESS.md`, analiz `ay-kiliccisi/ANALIZ.md`.
Derleme: `cd ay-kiliccisi && python3 tools/build.py && cp dist/ay-kiliccisi.html ../index.html`.
Testler: `cd ay-kiliccisi && NODE_PATH=$(npm root -g) node test/harness.js test/s-mech.js` (ve `s-loop.js`).
Model hattı: `cd ay-kiliccisi/tools/sculpt && npm install`, sonra `node --max-old-space-size=6000 tools/sculpt/build.mjs <ad>`.
**Dikkat:** `tools/sculpt/cache/` git'te yok. Tek bir modeli yeniden üretmeden önce önce mevcut `data/models.js`
içindeki 16 modeli `cache/*.bin` olarak çıkar (ilk girdi `const MODELS={bigGoblin:` satırında), yoksa diğer modeller silinir.

## Tamamlanan özellikler
_(Henüz hiçbir ana özellik tamamen bitti sayılmadı.)_

## Özellik durumu (öncelik sırası)
| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman | KISMEN — Kael heykel modeli (SDF, ~22,5k üçgen, 58 kemik). Zırh yeniden tasarımı başladı (çalışma 1). Kalan: göğüs/sırt plakası hacmi, kolçak/eldiven detayı, kılıç kını, yakın plan yüz/miğfer iç detayı, LOD |
| 2 | Gerçekçi 3B animasyonlar | KISMEN — tümü kodla üretilen pozlar + IK; anahtar kareli klip sistemi yok |
| 3 | Gönderilen GLB modellerinin entegrasyonu | KISMEN — ejderha, elf gövdesi (kraliçe), saç GLB'si; diğerlerinden yalnızca iskelet oranları |
| 4 | Çok sayıda hayvan/yaratık | KISMEN — kurt, timsah, goblin türleri, ejderha; geyik/kuş/zindan yaratıkları yok |
| 5 | Yaratık evcilleştirme ve yapay zekâ | KISMEN — görüş/uyarı yapay zekâsı, Veyra yoldaşı, kurt besleme; Ay Kılıççısı'nda evcil yaratık sistemi yok (eski oyun `yaban.html`'de var) |
| 6 | Açık dünya, dövüş, envanter, ilerleme | BÜYÜK ÖLÇÜDE — 2,8 km harita, duruşlar, ganimet, demirci, yetenekler, kayıt; zindan/mağara/lonca yok |
| 7 | Android performansı ve mobil kontroller | KISMEN — PS tarzı dokunmatik düzen, 30 m çizgi LOD'u; gerçek cihazda test edilmedi, grafik kalite ayarı yok |

## Çalışma günlüğü
### Çalışma 1 — 2026-12-09
Özellik 1 (kahraman): Kael'in zırhı yeniden tasarlandı (`ay-kiliccisi/tools/sculpt/models/hero.mjs`):
- Göğüs plakasının omurgasına bronz kabartma **hilal ay** amblemi + gömme yıldız perçini (oyunun adı: Ay Kılıççısı).
- Bel plakaları (fauld) üst üste yığılmış "lastik" görünümünden çıkarıldı: her plaka alt kenarına doğru genişliyor ve bronz kenar şeridi taşıyor.
- Kemerin altından iki uyluğun ortalamasını izleyen **kızıl tabard** (kıvrımlı, yırtık etekli kumaş) + üstünde bronz hilal.
- Bacak zırhı düz boru yerine baldır biçimli; üst ve alt bronz şerit.
- Üçgen bütçesi 21k → 22,5k. `data/models.js` yeniden üretildi, `dist/` ve kök `index.html` güncellendi.
- Testler: `s-mech.js` 47/47, `s-loop.js` 71/71, `s-hero.js` ekran görüntüleri hatasız (koşu sırasında tabard bacaklarla hareket ediyor).

## Sıradaki öncelikler
1. Kahraman (devam): sırt plakası ve kolçaklara kabartma, kılıç kını/sırt askısı, eldiven parmak plakaları; telefon için uzak LOD modeli.
2. Animasyon: kahramana anahtar kareli klip sistemi (koşu, saldırı kombosu, takla) + harmanlama (ANALIZ.md §3).
3. Yaratık çeşitliliği: geyik/kuş (dünya), sonra zindan yaratıkları.
