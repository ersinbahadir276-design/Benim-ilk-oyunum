# PROGRESS — otomatik geliştirme turları

Bu dosya zamanlanmış geliştirme turlarının kaydıdır. Etkin oyun **Ay Kılıççısı** (`ay-kiliccisi/`,
derlenmiş hâli `ay-kiliccisi/dist/ay-kiliccisi.html`, sitede kök `index.html` olarak kopyalanır).
Ayrıntılı tasarım günlüğü: `ay-kiliccisi/PROGRESS.md`. Eski evcilleştirme oyunu: `yaban.html` + `src/`.

## Özellik listesi (öncelik sırası) ve durum

| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman (Kael, Kara Zırh) | **Sürüyor.** SDF heykel modeli (~21k üçgen, 58 kemik) var. Zırh yeniden tasarımı başladı (tur 1: göğüs). Kalan: kask, eldiven, bot, sırt |
| 2 | Gerçekçi 3B karakter animasyonları | Kısmen. Tüm hareketler kodla üretilen poz + IK; anahtar kareli klip sistemi yok |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen. Ejderha (kendi klipleri), elf gövdesi (kraliçe), saç GLB'si oyunda; diğer GLB'lerden yalnızca iskelet oranları alındı |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen. Kurt, goblin (3 tür), timsah, ejderha. Geyik, kuş, at, zindan yaratıkları yok |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen. Görüş/duyma algısı, sürü davranışı, kurt besleme, Veyra yoldaş yapay zekâsı. Ay Kılıççısı'nda gerçek evcilleştirme yok (`yaban.html`'de var) |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde var (2,8 km harita, duruşlar, savuşturma, suikast, ganimet, demirci, seviye, görevler). Harita genişletme, zindanlar bekliyor |
| 7 | Android performansı ve mobil kontroller | Dokunmatik düzen + dikey/yatay yerleşim var; gerçek cihazda test edilmedi, HUD düzenleyici ve grafik ayarları yok |

## Tamamlanan işler

### Tur 1 — 2026-12-01: Kahraman zırhı v2, 1. adım (göğüs ve ön)
- Göğüs plakası artık düz bir kütle değil: yüzeyi izleyen kabartma oluklar (V biçimli 3 sıra), göğüs ortasında bronz kabara
  ve içinde kor taşı (vizördeki ışımayla aynı malzeme).
- Karın üstüne sivri kemerli ikinci plaka (plackart) + bronz kenar: önden katmanlı zırh okunuyor.
- Kemerden sarkan kızıl önlük (pelerinle aynı kumaş, bronz etek ucu); kalça + iki uyluk kemiğine ağırlıklı, koşarken bacaklarla eğiliyor.
- Uyluk zırhlarının alt kenarına bronz şerit.
- Model 21 320 üçgen (önceki 20 996), telefon bütçesi korunuyor.
- Araç hatası giderildi: `tools/sculpt/cache/` depoda yok; yeni bir oturumda `build.mjs hero` yalnızca kahramanı içeren bir
  `models.js` yazıp kraliçeyi (yalnızca elf GLB'siyle yeniden üretilebilir) silerdi. `build.mjs` artık önce `data/models.js`
  içindeki modelleri cache'e açıyor. Boş cache ile denendi: 15 modelin hepsi korundu, çıktı bayt bayt aynı.
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-ui 7/7 (SALDIR basılı tut testi yazılımsal GL'de zamanlamaya bağlı
  olarak ara sıra düşüyor; değiştirilmemiş sürümde de düştü). Oyun içi görüntüler `s-hero.js` ile kontrol edildi.

## Sıradaki öncelikler
1. Kahraman zırhı v2 devam: kask (vizör/boynuz oranı, yüz siperinde ayrıntı), eldivenlere parmak lamları, sabatonlar ve
   bacak koruyucularına kabartma, sırt plakası ve pelerin tokaları.
2. Ardından: anahtar kareli animasyon klip sistemi (duruşa özgü saldırı pozları, bitirici hareketler).
