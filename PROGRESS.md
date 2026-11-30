# PROGRESS — otomatik geliştirme rutini

Bu dosya zamanlanmış geliştirme rutininin özet takibidir. Ayrıntılı oyun günlüğü ve yol haritası:
[`ay-kiliccisi/PROGRESS.md`](ay-kiliccisi/PROGRESS.md). Yayındaki oyun: kök `index.html` (= `ay-kiliccisi/dist/ay-kiliccisi.html`).

## Özellik listesi (öncelik sırası)

| # | Özellik | Durum |
| --- | --- | --- |
| 1 | Yüksek kaliteli erkek kahraman (Kael, Kara Zırh) | **Devam ediyor**: heykel modeli oyunda; zırh yeniden tasarımının 1. geçişi bitti (gövde/bel/etek). Kalan: kol ve bacak zırhı, miğfer ayrıntısı, pelerin |
| 2 | Gerçekçi 3B karakter animasyonları | Kısmen: prosedürel pozlar + crossfade var; duruşa özgü pozlar, kombo bitirici, ayak IK yok |
| 3 | Gönderilen GLB modellerin entegrasyonu | Büyük ölçüde: ejderha, elf gövdeli kraliçe, saç GLB'si, iskelet oranları bağlı |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen: kurt, goblin (3 tür), timsah, ejderha, Veyra; iskelet/örümcek/golem vb. yok |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen: görüş konisi/uyarı yapay zekâsı, Veyra yoldaş; Ay Kılıççısı'nda evcilleştirme yok (eski oyun `yaban.html`'de var) |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde: 2,8 km harita, Tsushima tarzı savaş, 7 sekmeli sistem, ganimet, demirci, seviye/stat |
| 7 | Android performansı ve dokunmatik kontroller | Büyük ölçüde: PS düzeni, yatay/dikey, perf testi; gerçek cihazda test edilemedi |

Hiçbir madde henüz "tamamlandı" sayılmadı.

## Tamamlananlar

- [x] Rutin 1 (2026-11-30) — Kahraman zırhı yeniden tasarım, geçiş 1 (aşağıya bakın)

## Çalıştırma günlüğü

### Rutin 1 — 2026-11-30
Seçilen özellik: **1. Erkek kahraman** (`ay-kiliccisi/PROGRESS.md`'de kullanıcının istediği "kahraman zırhını yeniden tasarla" açık maddesi).
- Göğüs zırhı genişletildi (daha geniş omuz–dar bel V silueti).
- Yeni köşeli göğüs plakaları (pectoral), alt kenarı bronz çerçeveli, ortada bronz omurga şeridi, perçinler.
  İlk deneme yuvarlak plakalar kadınsı göründü → düz alt kenarlı, eğik kutu plakalara çevrildi.
- Bel plakaları (fauld): eski "simit" gibi dolu halkalar yerine aşağı doğru hafif genişleyen, üst üste binen ince
  plakalar + yan perçinler. (İnce bronz kenar denendi; köşe rengi sadeleştirilmiş üçgenlere yayılıp tüm plakayı
  altın yaptığı için kaldırıldı.)
- Önde kemerden yarı uyluğa inen kızıl kumaş önlük (tabard): yırtık etek ucu, kıvrımlar, bronz kenar şeritleri;
  ağırlıkları kalça + iki uyluk arasında harmanlanır, koşu ve ağır saldırıda kırılma görülmedi.
- Miğfer nefes delikleri temizlendi (çene kenarında tırtıklı görünüyordu).
- Araç: `tools/sculpt/unpack_cache.mjs` — taze klonda `data/models.js`'ten önbelleği doldurur. Önceden tek
  model yeniden yapılınca diğer 15 model `models.js`'ten düşüyordu.
- Model: 21 468 üçgen, 10 298 köşe (önceki 20 996 / 9 849).
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-perf hatasız; s-hero ekran görüntüleri kontrol edildi.

## Sıradaki öncelikler
1. Kahraman geçiş 2: kol/bacak zırhı (rerebrace/vambrace/cuisse düz silindir görünüyor), miğfer tepe ve vizör
   ayrıntısı, pelerin kıvrımları. Ardından madde 1 tamamlandı sayılabilir.
2. Madde 2: duruşa özgü saldırı pozları, kombo bitirici efektleri, yürüyüşte ayak kaymasını azaltma.
3. Madde 4: zindan yaratıkları (iskelet, örümcek, golem).
