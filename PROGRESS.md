# PROGRESS — zamanlanmış geliştirme görevi

Bu dosya, her çalıştırmada ilerlemeyi izleyen zamanlanmış görevin özetidir. Asıl oyun **Ay Kılıççısı** (`ay-kiliccisi/`,
yayın: kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası). Ayrıntılı tasarım günlüğü: `ay-kiliccisi/PROGRESS.md`.
Eski evcilleştirme oyunu «Yaban Yoldaşları»: `yaban.html` + `src/`.

## Özellik listesi (öncelik sırasıyla)

| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman | **Kısmen.** Kael heykel modeli (SDF hattı, ~21k üçgen, 58 kemik) oyunda. Kalan: kullanıcının istediği zırh yeniden tasarımı (sanat yönü kullanıcıdan bekleniyor). |
| 2 | Gerçekçi 3B karakter animasyonları | **Sürüyor.** Çalıştırma 1: arazi ayak IK'sı, yürüyüş ayrıntısı, dönüşe yatma, bekleme ağırlık aktarımı (aşağıda). |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen: ejderha, elf gövdesi (kraliçe), saç, şövalye heykeli oyunda; berserk/kawaiope/aldrich/gwyndolin yalnızca iskelet oranı olarak. |
| 4 | Çoklu hayvan ve yaratık | Kısmen: kurt, timsah, goblin türleri, ejderha. Geyik/kuş/zindan yaratıkları yok. |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen: görüş/uyarı yapay zekâsı, Veyra yoldaşı, kurt besleme. Tam evcilleştirme yalnızca eski Yaban oyununda. |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde var (2,8 km harita, Tsushima tarzı savaş, 7 sekmeli envanter, seviye/ekipman). Harita genişletme, zindanlar bekliyor. |
| 7 | Android performansı ve mobil kontroller | Kısmen: PS düzeni dokunmatik düğmeler, uzak dış çizgi kapalı. Gerçek cihazda test edilmedi; HUD düzenleyici yok. |

Hiçbir özellik henüz "tamamlandı" olarak işaretlenmedi.

## Çalıştırma günlüğü

### Çalıştırma 1 — 2026-11-30 · Özellik 2 (animasyon)
Neden 2: 1 numaradaki kalan iş (zırh yeniden tasarımı) kullanıcının sanat yönüne bağlı; animasyon ise ANALIZ.md'de en büyük
teknik eksik ("her hareket kodla, elle yapılmış klip yok") olarak geçiyordu.
- Yeni `ay-kiliccisi/src/32-anim.js` — kahraman için animasyon katmanı:
  - **Arazi ayak IK'sı:** iki kemikli bacak IK'sı (bükülme düzlemini ve kemik burulmasını korur). Her ayak altındaki
    zemine basar, yokuş aşağıdaki ayak için leğen iner, ayak tabanı eğime döner (havadaki ayakta azalır). Havada,
    yerde yatarken, takla ve suikast sahnelerinde kendiliğinden kapanır.
  - **Yürüyüş ayrıntısı:** leğen dönmesi ve salınan tarafa düşmesi (omurga ve uyluklar dengeler), parmak ucuyla itme,
    salınımda parmak kaldırma, topuk vuruşu, dirsek pompalaması, sabit duran baş.
  - **Dönüşe ve ivmeye yatma:** dönüş hızına göre gövde içe yatar, hızlanınca öne eğilir.
  - **Bekleme:** yavaş ağırlık aktarımı (kontrapost: bir bacak düz, diğeri gevşek), nefes, ara sıra etrafa bakma.
- `30-player-model.js`: leğen yaw/roll, ayak bileği ek açısı, yanal kalça kayması parametreleri. `60-game.js`: her karede
  `animMeasure → poseTarget → applyPose → footIK`.
- Yeni test `ay-kiliccisi/test/s-anim.js` 9/9: eğimde ayak hatası 6,4 cm → 0,7 cm; eğimde yürürken gömülme 13,6 cm → 2,2 cm.
- Gerileme: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-assn 5/5; s-perf mantık ≤0,15 ms/kare.
- Bilinen (önceden de vardı, bu değişiklikle ilgisiz): s-ui "SALDIR basılı tut = yükleme" testi 6/7 — PS düğme düzenine
  geçişten sonra test güncellenmemiş olabilir.

## Sonraki öncelikler
1. Animasyon (2) devamı: anahtar kareli klip + harmanlama sistemi; saldırılarda hazırlık/takip (anticipation, follow-through),
   iniş ve duruş geçişleri; kurt/goblin/NPC'lerin yürüyüşüne aynı ayak IK'sı ve yürüyüş ayrıntısı.
2. s-ui testindeki ağır saldırı yükleme hatasını incele (oyun mu test mi yanlış).
3. Kahraman (1): kullanıcıdan zırh yeniden tasarımı için referans/istek gelirse heykel modelini yenile.
4. Yaratıklar (4): geyik/kuş gibi barışçıl hayvanlar ve zindan yaratıkları.
