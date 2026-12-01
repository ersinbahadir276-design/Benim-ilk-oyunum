# PROGRESS — zamanlanmış geliştirme görevi

Bu dosya zamanlanmış görevin (her çalıştırmada bir özellik ilerletir) kaydıdır.
Oyunun ayrıntılı yol haritası ve oturum günlüğü: `ay-kiliccisi/PROGRESS.md`.
Oynanan oyun: kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` (Ay Kılıççısı: Kara Zırh). Eski oyun: `yaban.html`.

## Özellik listesi ve durum

| Özellik | Durum | Not |
| --- | --- | --- |
| Yüksek kaliteli erkek kahraman | **devam ediyor** | Kael heykel modeli (SDF hattı, 58 kemik, ~21k üçgen). Zırh yeniden tasarımı başladı (çalıştırma 1). |
| Gerçekçi 3B karakter animasyonları | devam ediyor | Pozlar kodla üretiliyor (kemik açıları); mocap klip yok, ayak IK yok. |
| Gönderilen GLB modellerin entegrasyonu | kısmen | Ejderha, şövalye heykeli, kraliçe gövdesi (elf GLB) ve saç GLB oyunda; diğerlerinden yalnızca iskelet oranları alındı. |
| Çok sayıda hayvan ve yaratık | kısmen | Kurt, timsah, ejderha, goblin türleri, Veyra. Zindan yaratıkları (iskelet, örümcek, golem) yok. |
| Yaratık evcilleştirme ve yapay zekâ | kısmen | Görüş/duyma yapay zekâsı, kurt besleme, Veyra yoldaş YZ. Ay Kılıççısı'nda tam evcilleştirme sistemi yok (yaban.html'de vardı). |
| Açık dünya, dövüş, envanter, ilerleme | büyük ölçüde | 2,8 km harita, Tsushima tarzı dövüş, 7 sekmeli sistem penceresi, ganimet, seviye. Harita genişletme/zindanlar bekliyor. |
| Android performans ve mobil kontroller | kısmen | Dokunmatik PlayStation düzeni, dikey/yatay yerleşim. Gerçek cihazda test edilmedi. |

## Tamamlanan
_(Henüz hiçbir özellik tamamen bitmiş sayılmadı.)_

## Çalıştırma günlüğü

### Çalıştırma 1 — 2026-12-01: Kahraman zırhı yeniden tasarımı (1. adım)
- `ay-kiliccisi/tools/sculpt/models/hero.mjs`:
  - Göğüs zırhı: oyulmuş göğüs plakaları (pektoral), ortada altın sırt çizgisi, kalbin üstünde **hilal ay amblemi**
    (yeni `moon` malzemesi: parlak gümüş, hafif ışıma) — "Ay Kılıççısı" kimliği zırhta.
  - Miğfer: T yarığı yerine aşağı eğik iki göz yarığı (kaşlı, sert bakış), alnında yarığı izleyen ince altın kaş bandı
    (eski ortadaki yumru kalktı), nefes delikleri yukarı alındı (alt kenardaki tırtıklı kesikler gitti).
  - Pektorallerin yuttuğu eski çapraz oyma çizgileri kaldırıldı.
- Model hattı düzeltmesi: `cache/` git'te yok; tek model derlenince diğerleri kayboluyordu. `build.mjs` artık eksik önbelleği
  `data/models.js`'ten kendisi çıkarıyor (16 model; hero dışındakiler bayt bayt aynı doğrulandı).
- `dist/ay-kiliccisi.html` ve kök `index.html` yeniden derlendi.
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-hero ekran görüntüleri (hata yok).

## Sıradaki öncelikler
1. Kahraman zırhı 2. adım: pelerin önden asimetrik görünüyor; uyluk arasındaki boşluk; omuzluk çivileri; miğfer alt kenarı (yaka ile birleşim).
2. Kahraman yüzü/miğfersiz kafa (ara sahneler için) — isteğe bağlı.
3. Animasyon: duruşlara özgü pozlar (hamle/saplama), kombo bitirici, ayak–zemin IK.
4. Zindan yaratıkları (iskelet, örümcek, golem) ve kurt evcilleştirme/yoldaşlık.
