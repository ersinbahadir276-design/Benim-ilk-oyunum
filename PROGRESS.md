# PROGRESS — Benim İlk Oyunum (zamanlanmış geliştirme)

Bu dosya zamanlanmış görevin özet takibidir. Oyunun ayrıntılı yol haritası ve oturum günlüğü:
[`ay-kiliccisi/PROGRESS.md`](ay-kiliccisi/PROGRESS.md). Kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası.
Derleme: `cd ay-kiliccisi && python3 tools/build.py` · Test: `NODE_PATH=$(npm root -g) node test/harness.js test/<senaryo>.js`

## Özellik listesi (öncelik sırası)

| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman | **Büyük ölçüde var** — Kael "Kara Zırh" SDF heykel modeli (~21k üçgen, 58 kemik, PBR kanalları). Açık: kullanıcının istediği zırh yeniden tasarımı. |
| 2 | Gerçekçi 3B karakter animasyonları | **Devam ediyor** — prosedürel poz + IK. Bu çalışma: ayak IK, ayak basma, dönüş eğilmesi, bekleme nefesi. Açık: anahtar kareli klip sistemi, duruşa özgü saldırı pozları, kombo bitiricileri. |
| 3 | Gönderilen GLB modellerinin entegrasyonu | **Kısmen** — ejderha, elf gövdesi (kraliçe), saç GLB'si bağlı; diğerlerinden yalnızca iskelet oranları alındı. |
| 4 | Çok sayıda hayvan ve yaratık | **Kısmen** — kurt, goblin türleri, timsah, ejderha. Açık: iskelet, örümcek, golem, hortlak, geyik/kuş. |
| 5 | Yaratık evcilleştirme ve yapay zekâ | **Kısmen** — kurt besleme/evcil, görüş konisi AI, Veyra yoldaş AI. Açık: evcil yaratık güçlendirme ağacı. |
| 6 | Açık dünya, savaş, envanter, ilerleme | **Büyük ölçüde var** — 2,8 km harita, 4 duruşlu savaş, 7 sekmeli envanter/seviye/demirci. Açık: harita genişletme, zindanlar, lonca. |
| 7 | Android performansı ve mobil kontroller | **Kısmen** — PS düzenli dokunmatik düğmeler, 30 m dış çizgi sınırı. Açık: gerçek cihaz testi, HUD düzenleyici, LOD. |

## Tamamlananlar
- (Önceki oturumlar 1–7: ayrıntı `ay-kiliccisi/PROGRESS.md`.)
- 2026-12-08 zamanlanmış çalışma — animasyon gerçekçiliği (özellik 2'nin bir parçası):
  - **Ayak IK:** iki ayak eğimli zemine, set ve kıyılara gerçekten basıyor; kalça alttaki ayağa iniyor; taban zemin
    normaline göre eğiliyor (dik yamaçta sınırlı). Ofsetler yumuşatılıyor (yükseklik ızgarasında titreme yok).
    Yürüyüş adımı korunuyor (IK yalnızca zemin farkını ekliyor).
  - **Ayak basma:** blok/savuşturma, saldırı, ağır saldırı, nişan, iksir, infaz pozlarında havada kalan ayak yere
    indiriliyor (önceden blokta sağ ayak düz zeminde ~10 cm havadaydı).
  - **Gövde dinamiği:** koşarken dönüş içine eğilme (gerçek dönüş hızı × hız), hızlanırken öne / yavaşlarken geriye eğilme.
  - **Bekleme:** nefes (göğüs, omuz, baş) + yavaş ağırlık aktarma (bir bacağa yüklenme, diğer diz hafif kırık).
  - `armIK` genel `limbIK`'e çevrildi (kol ve bacak aynı iki kemikli IK).
  - Yeni test: `test/s-footik.js` 10/10. Gerileme: s-mech 47/47, s-stance 11/11, s-loop 71/71.

## Sıradaki öncelikler
1. Özellik 2 devamı: anahtar kareli klip sistemi (poz anahtarları + eğri + harmanlama) ve duruşa özgü saldırı
   pozları (Su: saplama, Rüzgâr: hamle, Ay: geniş yay), kombo bitirici pozları; ayak kayması için yürüyüşte ayak kilidi.
2. Özellik 1: kahraman zırhı yeniden tasarımı (kullanıcı isteği, `tools/sculpt/models/hero.mjs`).
3. Özellik 4: zindan yaratıkları (iskelet, örümcek, golem) — heykel hattı ile.
