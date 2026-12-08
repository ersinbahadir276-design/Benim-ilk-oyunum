# PROGRESS — otomatik geliştirme çalışmaları

Ayrıntılı oyun günlüğü: `ay-kiliccisi/PROGRESS.md` (aşamalar, tasarım kararları, testler).
Bu dosya zamanlanmış görevin öncelik listesini izler.

## Öncelik listesi ve durum
| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman (Kael, Kara Zırh) | **Devam ediyor** — heykel modeli var; anatomik zırh geçişi başladı (çalışma 1) |
| 2 | Gerçekçi 3B karakter animasyonları | Yapılmadı — tüm pozlar kodla; anahtar kareli klip sistemi yok |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen — ejderha, elf gövdesi (kraliçe), saç GLB'si oyunda; diğerlerinden yalnızca iskelet oranları |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen — kurt, goblin (3 tür), timsah, ejderha; geyik/kuş/iskelet/örümcek/golem yok |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen — kurt besleme, görüş/alarm yapay zekâsı, Veyra yoldaşı; evcil yaratık ağacı yok |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde var — 2,8 km harita, duruşlar, savuşturma, ganimet, demirci, yetenekler; zindan/lonca yok |
| 7 | Android performansı ve mobil kontroller | Kısmen — dokunmatik düzen, 30 m dış çizgi sınırı; HUD düzenleyici, kalite ayarı, gerçek cihaz testi yok |

## Tamamlananlar
_(Henüz listeden tamamen bitmiş madde yok.)_

## Çalışma günlüğü

### Çalışma 1 — 2026-12-08 (madde 1: kahraman)
- Kahraman zırhı anatomik hale getirildi (`ay-kiliccisi/tools/sculpt/models/hero.mjs`):
  - Göğüslük: göğüs kası ve alt kaburga kabarıklıkları, göğüs alt çizgisi oyuğu (düz kutu yerine kaslı zırh).
  - Yeni karın plakası (plackart): sivri uçlu, 5 perçinli, göğüslüğün üstüne binen ayrı plaka.
  - Kollar: pazı kabarıklığı (üst kol plakası), ön kol kabarıklığı (bilek zırhı).
  - Bacaklar: uyluk ön kası kabarıklığı (uyluk zırhı), baldır kabarıklığı ve incelen bilek (baldırlık).
- Model yeniden üretildi (21 806 üçgen, 10 251 köşe), `data/models.js` diğer 15 model bozulmadan güncellendi
  (önbellek mevcut `models.js`'ten çıkarıldı; boş yeniden birleştirme bayt bayt aynı çıktı verdi).
- `dist/ay-kiliccisi.html` ve kök `index.html` yeniden derlendi.
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11 geçti; s-hero oyun içi ekran görüntülerinde yırtılma yok.

## Sıradaki öncelikler
1. Kahraman (madde 1) devam: miğfer yüz siperliği/ T yarığı daha ayrıntılı; dizlik ve kalça plakalarının
   (tasset) blok görünümü inceltilmeli; pelerin arkası ve kürk yakada daha ince tutam; yakın kamera yüz/miğfer çekimi.
2. Madde 2: kahramana anahtar kareli klip sistemi (bekleme nefesi, yürüme/koşu döngüsü, saldırı klipleri) + harmanlama.
3. Madde 7: grafik kalite ayarı (dış çizgi/çimen yoğunluğu) ve FPS ölçümü.
