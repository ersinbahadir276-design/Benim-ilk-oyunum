# PROGRESS — otomatik geliştirme turları

Bu dosya zamanlanmış geliştirme görevinin özet takibidir. Ayrıntılı yol haritası ve oturum geçmişi:
`ay-kiliccisi/PROGRESS.md` (asıl oyun: Ay Kılıççısı; kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası).

## Özellik listesi

| Özellik | Durum |
| --- | --- |
| Yüksek kaliteli erkek kahraman (Kael, Kara Zırh) | Büyük ölçüde var (SDF heykel modeli, 58 kemik, ~21k üçgen). Açık: kullanıcının istediği zırh yeniden tasarımı |
| Gerçekçi 3B karakter animasyonları | **Devam ediyor** — prosedürel pozlar + kol IK var; bu turda ayak IK ve gövde eğilmesi eklendi |
| Gönderilen GLB modellerin entegrasyonu | Kısmen (elf gövdesi, saç GLB, ejderha, iskelet oranları). Açık: wolf_puppy iskeleti, Kawaiope kız |
| Çok sayıda hayvan ve yaratık | Kısmen (kurt, goblin, okçu, timsah, ejderha). Açık: iskelet, örümcek, golem, geyik/kuş |
| Yaratık evcilleştirme ve yapay zekâ | Kısmen (görüş/uyarı yapay zekâsı, Veyra yoldaş, kurt besleme; eski Yaban oyununda 14 tür evcilleştirme) |
| Açık dünya, dövüş, envanter, ilerleme | Büyük ölçüde var (2,8 km harita, 4 duruş, ganimet, demirci, seviye). Açık: harita genişletme, zindanlar |
| Android performansı ve mobil kontroller | Kısmen (PS düzeni dokunmatik, 30 m dış çizgi sınırı). Açık: HUD düzenleyici, gerçek cihaz testi, LOD |

## Tamamlananlar
- (Henüz hiçbir özellik tamamen bitti olarak işaretlenmedi.)

## Tur günlüğü
### 2026-12-09 — Gerçekçi animasyon: arazi ayak IK + gövde eğilmesi
- Yeni `ay-kiliccisi/src/32-footik.js`:
  - Her ayağın altındaki gerçek arazi yüksekliği örneklenir; alçakta kalan ayağa ulaşmak için pelvis indirilir,
    yüksekteki ayak iki kemikli bacak IK'sı ile kaldırılır (diz mevcut düzleminde bükülür, yürüyüş döngüsü bozulmaz).
  - Ayak tabanı eğime göre döner (öne/arkaya eğim + yanal yuvarlanma), pozun kendi ayak açısının üstüne eklenir.
  - Durum ağırlıklı ve yumuşatılmış: zıplama, takla, ragdoll, boğuşma ve suda kapalı.
  - Koşarken dönüşlere doğru yatma (omurga Z) ve hızlanma/yavaşlamada öne/arkaya eğilme; baş dönüşe bakar.
- Yeni test `ay-kiliccisi/test/s-footik.js` (6/6): eğimde ayak hatası 0 cm (IK kapalıyken 5,6 cm), pelvis 5,5 cm iniyor,
  düz zeminde etkisiz, havada sönüyor, yokuş yürüyüşünde NaN/gömülme yok.
- Gerileme testleri: s-mech 47/47, s-loop 71/71, s-stance 11/11.

## Sıradaki öncelikler
1. Animasyon (devam): anahtar kareli klip sistemi + harmanlama (kahraman saldırıları/kaçınma için elle ayarlı eğriler),
   yürü/koş geçişlerinde ayak kayması düzeltmesi (adım fazını hıza kilitleme), boşta nefes/ağırlık aktarma,
   NPC/goblinlere de ayak IK.
2. Kahraman: zırh yeniden tasarımı (kullanıcı isteği).
3. GLB: kurtları wolf_puppy iskeletine geçirme.
