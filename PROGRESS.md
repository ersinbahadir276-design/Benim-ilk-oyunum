# PROGRESS — otomatik geliştirme çalıştırmaları

Bu dosya zamanlanmış geliştirme görevinin özet takip listesidir. Aktif oyun **Ay Kılıççısı: Kara Zırh**
(`ay-kiliccisi/`, site açılışı `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası).
Ayrıntılı tasarım günlüğü ve yol haritası: [`ay-kiliccisi/PROGRESS.md`](ay-kiliccisi/PROGRESS.md).

## Özellik listesi (öncelik sırası)

Hiçbiri henüz "bitti" sayılmadı; her birinin açık işleri aşağıda.

| # | Özellik | Durum | Kalan |
|---|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman (Kael) | Devam ediyor | Kullanıcının istediği zırh yeniden tasarımı; yüz/miğfersiz görünüm yok |
| 2 | Gerçekçi 3B karakter animasyonları | Devam ediyor | Anahtar kareli klip sistemi yok (hepsi kodla poz); duruşlara özgü pozlar, kombo bitiricileri |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen | Ejderha, elf gövdesi, saç GLB'si oyunda; diğer GLB'lerden yalnızca iskelet oranları alındı |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen | Kurt, goblin (3 tür), timsah, ejderha var; iskelet, örümcek, golem, hortlak, geyik/kuş yok |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen | Kurt evcilleştirme + Veyra yoldaş YZ'si var; başka türler evcilleşmiyor, güçlendirme ağacı yok |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde var | Harita genişletme, zindanlar, lonca, ekipman türleri |
| 7 | Android performansı ve mobil kontroller | Kısmen | Gerçek cihazda test edilmedi; HUD düzenleyici ve grafik ayarları yok |

## Tamamlananlar (çalıştırma bazında)

### Çalıştırma 1 — 2026-11-30 · Özellik 1 (kahraman), animasyon tarafı
- **Pelerin artık hareket ediyor.** Pelerinin 3 kemiği (CapeA/B/C) vardı ama hiçbir kod onları döndürmüyordu; pelerin
  gövdeye çakılı tahta gibi duruyordu. Yeni `ay-kiliccisi/src/32-hero-motion.js`: her kemik sönümlü yay; hız, ivme,
  düşüş hızı, yana kayma ve dönüşle sürülür, koşarken dalgalanır. Sırta, kalçaya, uyluklara, dizlere ve topuklara karşı
  çarpışma sınırı: pelerin bacakların içinden geçmez.
- **Zemine basan ayaklar (foot IK).** Eğimde bir ayak havada, diğeri toprağa gömülü duruyordu. Artık her ayak
  altındaki zemini bulur, kalça alçak ayağa iner, diğer bacak iki kemikli IK ile bükülür, basan taban eğime yatar.
  Zıplama, takla, yere düşme, ragdoll ve sırta atlamada kendiliğinden kapanır (yumuşak geçişle).
- Test: `ay-kiliccisi/test/s-motion.js` 11/11. Örnek ölçüm: 0,49 eğimde ayak hatası IK kapalıyken 7,2 cm → açıkken 0;
  pelerin açısı durgun 0,07 → depar 0,85 rad; bacak açıklığı ≥ 1,7 cm.
- Gerileme: `s-mech` 47/47, `s-loop` 71/71, `s-stance` 11/11, `s-perf` kare başına mantık ≈ 0,2 ms (değişmedi).
- Önceden var olan hata: `s-ui` 6/7 — "SALDIR basılı tut = yükleme" testi, 7. oturumdaki PlayStation düğme
  düzeninden (△ doğrudan ağır vuruş) beri eski beklentiyi arıyor. Bu çalıştırmada değiştirilmedi; test güncellenmeli.

## Sıradaki öncelikler
1. Özellik 1: kahraman zırhının yeniden tasarımı (`tools/sculpt/models/hero.mjs`). Not: `build.mjs` `data/models.js`'i
   yalnızca `tools/sculpt/cache/` içindekilerden kurar; önce mevcut modeller `data/models.js`'ten önbelleğe çıkarılmalı,
   yoksa diğer modeller silinir.
2. Özellik 2: kahraman için anahtar kareli klip sistemi (poz anahtarları + harmanlama), duruşlara özgü bekleme/saldırı pozları.
3. `s-ui` testini yeni düğme düzenine göre güncelle.
