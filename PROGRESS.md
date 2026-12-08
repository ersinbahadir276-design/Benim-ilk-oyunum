# PROGRESS — otomatik geliştirme oturumları

Bu dosya zamanlanmış görevin (her çalıştırmada bir özelliği ilerletir) kaydıdır.
Asıl oyun: **Ay Kılıççısı** (`ay-kiliccisi/`, teslim `ay-kiliccisi/dist/ay-kiliccisi.html`, kökteki `index.html` bunun kopyası).
Ayrıntılı tasarım ve oturum günlüğü: `ay-kiliccisi/PROGRESS.md`. Eski oyun (Yaban Yoldaşları, three.js): `yaban.html` + `src/`.

## Özellik listesi (öncelik sırası)

| # | Özellik | Durum |
| --- | --- | --- |
| 1 | Yüksek kaliteli erkek kahraman (Kael, Kara Zırh) | **devam ediyor** — SDF heykel modeli var; zırh yenileniyor (aşağıya bak) |
| 2 | Gerçekçi 3B karakter animasyonları | kısmen — prosedürel insan iskeleti, duruşlar, kaçınma, ağır saldırı; duruşa özgü pozlar ve yönlü saldırı yok |
| 3 | Gönderilen GLB modellerin entegrasyonu | kısmen — ejderha, elf (Şeytan Kraliçe), saç GLB, iskelet oranları; Kawaiope/wolf_puppy iskeletlerine geçiş bekliyor |
| 4 | Çok sayıda hayvan ve yaratık | kısmen — kurt, goblin (3 tür), timsah, ejderha; iskelet/örümcek/golem/hortlak yok |
| 5 | Yaratık evcilleştirme ve yapay zekâ | kısmen — kurt besleme, Veyra yoldaş AI; evcil yaratık güçlendirme yok |
| 6 | Açık dünya, savaş, envanter, ilerleme | büyük ölçüde — 2,8 km harita, savaş çekirdeği, envanter/ekipman, seviye/yetenek; harita genişletme ve zindanlar bekliyor |
| 7 | Android performansı ve mobil kontroller | büyük ölçüde — dokunmatik PS düzeni, 30 m ötesi dış çizgi kapalı; gerçek cihazda test edilmedi, LOD yok |

## Tamamlananlar

(Henüz listedeki hiçbir özellik tamamen bitmiş sayılmadı.)

## Çalıştırma günlüğü

### 2026-12-08 — Kahraman zırhı, 1. adım
- `tools/sculpt/models/hero.mjs`: göğüs zırhına kabartma **hilal + kılıç arması** (oyunun adı Ay Kılıççısı'nın simgesi, altın süs malzemesi);
  kemerden sarkan **kızıl tabar** (yırtık etek ucu, altın kenar şeritleri, kalça→bacak ağırlıkları, kendi koyu kızıl kumaş malzemesi) —
  önden "zırhlı şort" görüntüsünü kırar; sağ kalçada **kese** (tokalı kapak), sol kalçada **kınlı hançer** (siper, kabza, topuz).
  Üçgen bütçesi 21k → 24k (kask ve kürkte köşelilik azaldı).
- `tools/sculpt/build.mjs`: önbellek boşken tek model derlemek diğer modelleri (özellikle yeniden üretilemeyen `king`) siliyordu;
  artık önbellek eksikleri commit'li `data/models.js`'ten doldurulur. (İlk denemede `bigGoblin` kayboluyordu, regex düzeltildi, 16 model korunuyor.)
- Oyun içi görüntüler (bekleme, koşu, ağır saldırı) kontrol edildi; parçalar animasyonda kopmuyor.

## Sıradaki öncelikler
1. Kahraman (devam): sırt zırhına omurga sırtı ve kemer arkası detayı (pelerin altı), kaskta yanak oluğu/yüz siperi kabartması,
   kürk yakanın köşeliliği (daha ince tutam), tasset'lerin "şort" etkisini azaltmak için daha uzun, ayrık plakalar.
2. Uzak mesafe LOD (ikinci, daha az üçgenli kahraman/köylü modeli) — telefon performansı.
3. Animasyon: duruşa özgü pozlar (hamle/saplama), yönlü saldırı.
