# PROGRESS — otomatik geliştirme turları

Bu dosya zamanlanmış görevin her turunda okunur ve güncellenir. Aktif oyun **Ay Kılıççısı** (`ay-kiliccisi/`);
kök `index.html` onun derlenmiş kopyasıdır (`dist/ay-kiliccisi.html`). Ayrıntılı oyun günlüğü: `ay-kiliccisi/PROGRESS.md`.

Derleme: `cd ay-kiliccisi && python3 tools/build.py && cp dist/ay-kiliccisi.html ../index.html`
Testler: `cd ay-kiliccisi && NODE_PATH=$(npm root -g) node test/harness.js test/<senaryo>.js`

## Özellik listesi (öncelik sırası)

| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman | **Büyük ölçüde var** — Kael, SDF heykel modeli (~21k üçgen, 58 kemik, plaka zırh, miğfer, pelerin). Açık kalan: kullanıcının istediği "zırhı yeniden tasarla" — yön/referans gerektiriyor, tamamlandı sayılmadı. |
| 2 | Gerçekçi 3B karakter animasyonları | **Devam ediyor** — prosedürel pozlar + kol IK vardı; bu tur arazi ayak IK'sı eklendi (aşağıda). |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen — ejderha, kraliçe (elf gövdesi), saç GLB'si bağlı; diğer GLB'lerden yalnızca iskelet oranları alındı. |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen — kurt, goblin (3 tür), timsah, ejderha. Geyik/kuş/zindan yaratıkları yok. |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen — kurt besleme/evcilleştirme, görüş konisi AI, Veyra yoldaş AI. |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde var — 2,8 km harita, 4 duruşlu savaş, 7 sekmeli sistem penceresi, seviye/ekipman/demirci. |
| 7 | Android performansı ve mobil kontroller | Kısmen — PlayStation tarzı dokunmatik düzen; gerçek cihazda test edilemedi, HUD düzenleyici yok. |

## Tamamlananlar

### Tur 1 — 2026-12-09 (özellik 2: animasyon)
- **Arazi ayak IK'sı** (`ay-kiliccisi/src/30-player-model.js`: `footIK`, `legIK`): yerdeyken (yürüme, koşu, saldırı,
  savunma, iksir, yetenek…) her ayağın altındaki zemin yüksekliği ölçülür; kalça alçak ayak kadar iner, yüksek ayağın
  dizi iki kemikli IK ile bükülür, basan ayak tabanı eğime yatırılır (adım atan ayak havada kalır). Değerler karelere
  yumuşatılır; zıplama/kaçınma/yere düşme/ragdoll anında ağırlık sıfıra iner. `60-game.js` döngüsüne bağlandı.
- Ölçüm (40 % eğim, karşıdan duruş): IK kapalı ayak hatası **±5,7 cm** (biri havada, biri gömülü) → IK açık **0,4 cm**.
  Yürürken basan ayak hatası ≤ 4,3 cm. Bacak boyu korunuyor, düz zeminde hiçbir değişiklik yok. Kare başına mantık süresi değişmedi (~0,2 ms).
- Yeni test: `test/s-footik.js` (7/7). Eski `s-ui.js` testindeki şarj süresi (2,5 sn basılı → otomatik ağır saldırıya
  geçiyordu, tasarım gereği 1,3 sn) düzeltildi.
- Regresyon: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-ui 7/7, s-assn 5/5.

## Sıradaki öncelikler
1. Animasyon (devam): yürüme/koşu adımında ayak kayması — basan ayağı dünyada kilitle (stride eşleştirme); kalça
   yalpası ve ağırlık aktarımı; duruşlara özgü saldırı pozları (hamle/saplama); dönüşte gövde eğilmesi.
2. Aynı ayak IK'sını kurtlara/goblinlere/Veyra'ya taşı (kurtlarda kısmi zemin örneklemesi zaten var).
3. Kahraman zırhı yeniden tasarımı — kullanıcıdan referans/yön beklenmeli.
