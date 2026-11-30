# PROGRESS — Benim İlk Oyunum (zamanlanmış geliştirme)

Bu dosya, her zamanlanmış çalıştırmanın (routine) özellik listesine göre ilerlemesini izler.
Ana oyun: **Ay Kılıççısı** (`ay-kiliccisi/`, kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası).
Ayrıntılı oturum günlüğü: `ay-kiliccisi/PROGRESS.md`. Eski oyun (Yaban Yoldaşları): `yaban.html` + `src/`.

## Özellik listesi ve durum

| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman | **Kısmen** — Kael heykel modeli (SDF, ~21k üçgen, plaka zırh, boynuzlu miğfer, kürk, pelerin) oyunda. Bekleyen: kullanıcının istediği zırh yeniden tasarımı (sanat yönü kullanıcıdan bekleniyor). |
| 2 | Gerçekçi 3B karakter animasyonları | **Devam ediyor** — bu çalıştırmada yürüyüş/koşu/duruş yenilendi, saplama eklendi (aşağıda). |
| 3 | Gönderilen GLB modellerin entegrasyonu | **Kısmen** — ejderha (kendi klipleri), kraliçe saçı, elf gövdesi bağlı. Diğer gönderilen GLB'lerden yalnızca iskelet oranları alındı. |
| 4 | Çok sayıda hayvan ve yaratık | **Kısmen** — kurt, goblin (3 tür), timsah, ejderha. Eksik: geyik/kuş, iskelet/örümcek/golem vb. |
| 5 | Yaratık evcilleştirme ve yapay zekâ | **Kısmen** — görüş/duyma/uyarı YZ'si, kurt besleme/evcilleştirme, Veyra yoldaş YZ'si. Eksik: diğer türlerin evcilleştirilmesi, evcil güçlendirme ağacı. |
| 6 | Açık dünya, savaş, envanter, ilerleme | **Büyük ölçüde var** — 2,8 km harita, 4 duruşlu savaş, ganimet/envanter/demirci, seviye/yetenek. Eksik: zindanlar, lonca, hava durumu. |
| 7 | Android performansı ve mobil kontroller | **Kısmen** — dokunmatik PS düzeni, 30 m dış çizgi sınırı; gerçek cihazda test edilemedi, HUD düzenleyici yok. |

Hiçbir özellik henüz "tamamlandı" olarak işaretlenmedi.

## Tamamlananlar (çalıştırma günlüğü)

### Çalıştırma 1 — 2026-11-30 · Özellik 2: kahraman animasyonları
- **Yürüyüş/koşu döngüsü yeniden yazıldı** (`src/55-player.js` `poseTarget`): ayağa basma anında topuk vuruşu (parmak yukarı),
  ayrılırken parmak itişi; diz basışta küçük "yük alma" bükülmesi, salınımda büyük bükülme; leğen öndeki bacakla döner ve
  salınım tarafında düşer (omurga/göğüs karşı döner, omuzlar düz kalır); dirsekler geri salınımda daha çok bükülür; baş sabitlenir.
- **İvmeye eğilme, dönüşe yatma:** hızlanırken öne, yavaşlarken geriye eğilir; dönerken gövde ve leğen dönüş yönüne yatar, baş dönüşe bakar.
- **Duruş (idle):** nefes (~16/dk, göğüs ve omuzlar kalkar), ayaktan ayağa ağırlık aktarımı (serbest diz gevşer), etrafa bakınma.
- **Yeni saldırı pozu — iki elle saplama:** Rüzgâr duruşunun 3. vuruşu (ileri atılma) artık kılıç kalçadan geri çekilip
  düz ileri saplanıyor; sağ kol IK ile hedefe uzanır, bıçak ekseni tam ileri döner (`armIK` + yeni `thr/thrE` kanalları, `src/30-player-model.js`).
- Motor: `applyPose` leğen dönüşü/yana yatma (`pelY`, `pelZ`) ve ayak bileği ek açısı (`LftX`, `RftX`) kanalları.
- Yeni test: `ay-kiliccisi/test/s-anim.js` (6 test + 4 ekran görüntüsü).
- Test sonuçları: s-anim 6/6, s-mech 47/47, s-stance 11/11, s-loop 71/71, s-save 1/1, s-assn 5/5, s-bow 4/4.
  s-ui 6/7 ya da 5/7: «SALDIR basılı tut» ve «kayıt + yeniden yükleme» testleri gerçek zamanlı beklemeye bağlı ve
  **eski sürümde de** ara ara düşüyor (önceden var olan kararsızlık, bu değişiklikten değil). s-perf hiç test raporlamıyor.

## Sıradaki öncelikler
1. Animasyon (özellik 2) devamı: eğimli zeminde ayak IK'sı (ayaklar yokuşta zemine otursun), diğer duruşlara özgü pozlar
   (Ay: geniş tepeden savuruş, Su: hızlı kısa kesikler), kombo bitirici efektleri, savunma/sendeleme geçişleri, düşmanlarda aynı yürüyüş iyileştirmeleri.
2. Özellik 1: kahraman zırhı yeniden tasarımı (kullanıcıdan referans/yön bekleniyor).
3. Test altyapısı: s-ui'deki zamanlamaya bağlı iki testi oyun saatiyle (step) çalışır hale getir, s-perf'in ölçüm raporlamasını düzelt.
4. Özellik 4: geyik ve kuşlar (çevre canlıları), sonra zindan yaratıkları (iskelet, örümcek).
