# PROGRESS — zamanlanmış geliştirme görevi

Bu dosya zamanlanmış görevin (her çalıştırmada bir özelliği ilerletir) özet takibidir.
Oyunun ayrıntılı yol haritası ve oturum günlüğü: [`ay-kiliccisi/PROGRESS.md`](ay-kiliccisi/PROGRESS.md).
Ana oyun: `ay-kiliccisi/` (kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası). Eski oyun: `yaban.html`.

## Tamamlanan
_(Henüz hiçbir özellik tamamen bitmiş sayılmadı — aşağıdaki durumlara bakın.)_

## Özellik durumu (öncelik sırası)
| # | Özellik | Durum |
| --- | --- | --- |
| 1 | Yüksek kaliteli erkek kahraman (Kael, Kara Zırh) | **Devam ediyor** — SDF heykel modeli var; zırh yeniden tasarımı 1. geçiş yapıldı (2026-11-30) |
| 2 | Gerçekçi 3B karakter animasyonları | Başlamadı (şu an prosedürel pozlar) |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen: ejderha, elf gövdesi (kraliçe), saç GLB'si; diğerlerinden yalnız iskelet oranları |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen: kurt, timsah, ejderha, goblinler (Ay Kılıççısı); Yaban'da 14 tür |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen: görüş/uyarı YZ, Veyra yoldaş YZ, kurt besleme |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde var; harita genişletme, zindanlar, lonca eksik |
| 7 | Android performansı ve mobil kontroller | Dokunmatik düzen var; gerçek cihazda test edilmedi |

## Çalıştırma günlüğü
### 2026-11-30 — Özellik 1: kahraman zırhı yeniden tasarımı (1. geçiş)
`ay-kiliccisi/tools/sculpt/models/hero.mjs` değişti, model yeniden heykellendi (20 730 üçgen, eskisi 20 996):
- Göğüs zırhına altın **hilal ay arması** (Ay Kılıççısı'nın simgesi).
- Miğfer: parlayan T-yarık bloğu yerine **iki eğik göz yarığı** (yalnızca bunlar parlıyor), "diş" gibi duran
  nefes yarıkları yerine yanaklarda küçük yuvarlak nefes delikleri.
- Daha atletik siluet: bel lamelleri, kemer, toka ve perçinler daraltıldı (V-gövde).
- Baldır kavisli dizlikler (düz boru yerine), daha ince eldiven bilekliği, daha toplu/sakin kürk yaka.
- Testler: `s-mech` 47/47, `s-stance` 11/11, `s-hero` ekran görüntüleri (koşu/ağır saldırı/blok pozlarında deri doğru).
- Yeni `tools/sculpt/seed-cache.mjs`: `tools/sculpt/cache/` depoda olmadığı için tek model yeniden yapılırken
  diğerleri `data/models.js`'den düşüyordu; önce bu betik çalıştırılmalı (`node tools/sculpt/seed-cache.mjs`).

## Sıradaki öncelikler
1. Kahraman (2. geçiş): miğfer alt yüz/bevor sadeleştirme, eldiven parmak ayrımı, omuzluk dikenlerini küçültme,
   arka görünüm (pelerin + sırt plakası) inceleme; sonra özellik 1'i bitmiş say.
2. Özellik 2: kahraman için yürüme/koşu/saldırı anahtar kare animasyonları (assets/models/hero_anims*.glb incelenecek).
