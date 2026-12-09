# PROGRESS — otomatik geliştirme turları

Bu dosya zamanlanmış görevin her turda okuduğu özettir. Ayrıntılı teknik günlük: `ay-kiliccisi/PROGRESS.md`.
Ana oyun: **Ay Kılıççısı** (`ay-kiliccisi/`, kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası).
Eski oyun Yaban Yoldaşları (`src/`, `yaban.html`) dokunulmadan duruyor.

## Tamamlanan (bitmiş) özellikler
_(Henüz hiçbir hedef özellik tamamen bitmiş sayılmıyor.)_

## Özellik durumu (öncelik sırasıyla)
| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman | **Sürüyor.** Kael SDF heykel modeli (~21k üçgen, 58 kemik) var. Eksik: zırhın genel yeniden tasarımı (kullanıcı istedi), miğfersiz yüz, uzak LOD |
| 2 | Gerçekçi 3B animasyonlar | Başlamadı. Bütün pozlar kodla; anahtar kareli klip + IK + harmanlama sistemi yok |
| 3 | Kullanıcının GLB modelleri | Kısmen: elf gövdesi (kraliçe), saç GLB, ejderha. Kalan: Kawaiope/berserk_armor yalnızca iskelet oranı olarak kullanılıyor |
| 4 | Çok sayıda hayvan/yaratık | Kısmen: kurt, goblin, okçu, büyük goblin, timsah, ejderha. İskelet/örümcek/golem/geyik/kuş yok |
| 5 | Evcilleştirme + yapay zekâ | Ay Kılıççısı'nda yok (yalnızca kurt besleme); Yaban'da var |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde var; harita genişletme, zindanlar, lonca eksik |
| 7 | Android performansı + mobil kontroller | Kısmen: dokunmatik PS düzeni, 30 m dış çizgi kesimi. Gerçek cihazda ölçüm yok, LOD yok |

## Tur günlüğü
### Tur 1 — 2026-12-09 (özellik 1: kahraman)
- Kahramana kimlik detayları eklendi (`tools/sculpt/models/hero.mjs`): göğüs zırhında kabartma gümüş **hilal** amblemi
  (hafif ışıyan `moon` malzemesi) + bronz halka; tasetlerin arasındaki açıklığı kapatan, kalçaya/bacaklara ağırlıklı,
  kıvrımlı ve yırtık etekli **kızıl tabard** (bronz kenar); sağ kalçada deri **kese** ve **matara**. 21 126 üçgen.
- `tools/sculpt/restore-cache.mjs`: `data/models.js` içindeki modelleri `cache/`'e geri açar. Önceden tek model
  yeniden heykellendiğinde cache'te olmayan modeller (GLB'den gelen `king`, `bigGoblin` …) `models.js`'ten sessizce
  düşüyordu; artık önce bu betik çalıştırılmalı. 16 modelin hepsi korundu (doğrulandı).
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, hata yok. `dist` ve kök `index.html` yeniden derlendi.

## Sıradaki öncelikler
1. Kahraman (devam): uzak mesafe LOD modeli (~6k üçgen) — telefon performansına da yarar; diz/uyluk birleşimindeki
   kaba geçişi düzelt; miğfer açık/kapalı seçeneği için yüz.
2. Animasyon: kahramana anahtar kareli klip sistemi (yürüme/koşu/saldırı) + ayak IK.
3. Yeni yaratıklar (iskelet, örümcek) ve basit evcilleştirme.
