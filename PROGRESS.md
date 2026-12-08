# PROGRESS — Yaban Yoldaşları (zamanlanmış geliştirme görevi)

Bu dosya zamanlanmış görevin özellik listesini izler. Oyun: `yaban.html` + `src/` (three.js).
(Ay Kılıççısı'nın kendi günlüğü ayrı: `ay-kiliccisi/PROGRESS.md`.)
Test: `node test/run-tests.mjs` — sunucu gerekmez, Playwright dosyaları diskten verir.

## Özellik durumu

| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman | ✅ Tamam — VRoid AvatarSample_C, toon ışık, kılıç (`src/hero.js`) |
| 2 | Gerçekçi 3B karakter animasyonları | 🟡 Kısmen — Quaternius klipleri retarget + crossfade; **bu oturumda** ayak IK, baş takibi, yay kemikleri eklendi. Eksik: üst/alt gövde katmanlama, yön değiştirmede eğilme, hayvanlarda ayak IK |
| 3 | Gönderilen GLB modellerin entegrasyonu | 🟡 Kısmen — ejderha, tilki, kahraman + animasyon GLB'leri bağlı. Diğer 12 tür için GLB gönderilmedi (prosedürel) |
| 4 | Çok sayıda hayvan ve yaratık | ✅ Tamam — 14 tür (`src/creatures.js`) |
| 5 | Yaratık evcilleştirme ve yapay zekâ | ✅ Tamam — türe özgü yöntemler, 5 yoldaş, takip/savaş/açlık |
| 6 | Açık dünya, dövüş, envanter, ilerleme | 🟡 Kısmen — dünya, dövüş, envanter var; seviye/XP ilerlemesi, kayıt sistemi, görevler yok |
| 7 | Android performansı ve mobil kontroller | 🟡 Kısmen — dokunmatik düğmeler var; kalite ayarı / FPS ölçümü / gerçek cihaz testi yok |

## Tamamlananlar

### Oturum 2026-12-08 — Özellik 2: prosedürel animasyon katmanı
- `src/hero-anim.js` (yeni), `Player.update` sonunda çalışır:
  - **Ayak IK'sı:** iki kemikli analitik IK; her ayak kendi altındaki zemine basar, kalça aşağıdaki ayağa göre iner, ayak tabanı zemin eğimine yatar. Yamaçta ayak hatası 0,235 m → 0,001 m. Zıplama/kaçınma/ölümde kapanır (yumuşak geçiş).
  - **Baş takibi:** boyun %40 + baş %60; önce tehdit, yoksa öndeki en yakın hayvan (8 m), yaw ±1,2 / pitch sınırlı.
  - **Yay kemikleri:** GLB içindeki VRM0 `secondaryAnimation` verisi okunur (28 eklem: saç + palto eteği, 10 çarpışma küresi). Verlet + sertlik + çarpışma; koşuda takla atmasın diye en az 0,3 sönüm ve sapma sınırı (etek 0,55 rad, saç 0,8 rad).
- `test/run-tests.mjs`: kök `index.html` artık Ay Kılıççısı olduğundan takım `yaban.html`'i açıyor; sunucu yerine Playwright istek yakalaması.
- 8 yeni test (`test/gameplay-test.js`): IK isabeti, baş dönüşü/geri dönüşü, yay kemikleri hareketi ve sayısal sağlamlık. Sonuç 72/72.

## Bilinen sorunlar
- Bazı eski dövüş/kartal testleri rastgeleliğe bağlı ve ara sıra düşüyor (`kırmızı saldırı bloktan geçer`, `dayanıklılık bitince savunma kırılır`, `kartal yoldaş üstte uçar`, `yılan büyülenme`). Yeni kodla ilgisiz; bu oturumdan önce de görüldü. Tohumlanmış rastgelelik ile sabitlenmeli.
- Yay kemikleri karakter uzayında; dönüşte (yaw) saç ataleti yok, yalnızca ileri/geri hareket ataleti var.
- Gerçek Android cihazda test edilemedi.

## Sıradaki öncelikler
1. Özellik 2 devamı: blok/yürü için üst gövde maskeli katman (şu an blokta yürürken ayak kayıyor), dönüşte gövde eğilmesi, yaw ataleti olan yay kemikleri.
2. Özellik 2/3: prosedürel hayvanlara ayak IK (README'deki ayak kayması).
3. Özellik 6: XP/seviye ilerlemesi + localStorage kayıt sistemi.
4. Özellik 7: grafik kalite ayarı (gölge, piksel oranı), FPS sayacı, düşük güç modu.
5. Testlerdeki rastgeleliği tohumla (dalgalanan testler).
