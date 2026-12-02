# PROGRESS — otomatik geliştirme turları

Bu dosya zamanlanmış geliştirme görevinin özet takibidir. Ayrıntılı oyun günlüğü ve yol haritası:
`ay-kiliccisi/PROGRESS.md` (ana oyun «Ay Kılıççısı», kökteki `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html`).

## Özellik durumu

| # | Özellik | Durum |
| --- | --- | --- |
| 1 | Yüksek kaliteli erkek kahraman | **Büyük ölçüde var** — Kara Zırhlı Kael, SDF heykel modeli (~21k üçgen, 58 kemik, malzeme kanalları). Açık iş: zırhın yeniden tasarımı (kullanıcı istemişti) |
| 2 | Gerçekçi 3B karakter animasyonları | **Devam ediyor** — bu tur yürüme/koşu döngüsü yenilendi (aşağıda). Saldırı, kaçınma, savunma pozları hâlâ elle ayarlı tek pozlar |
| 3 | Gönderilen GLB modellerinin entegrasyonu | **Kısmen** — ejderha, elf gövdesi (Şeytan Kraliçe), saç GLB oyunda. `assets/models/hero_anims*.glb` (Quaternius CC0 klipleri) ve `fox.glb` yalnızca eski oyunda (`yaban.html`) |
| 4 | Çok sayıda hayvan ve yaratık | **Kısmen** — kurt, goblin, okçu, büyük goblin, timsah, ejderha (Ay Kılıççısı); eski oyunda 14 tür |
| 5 | Yaratık evcilleştirme ve yapay zekâ | **Kısmen** — görüş konisi/uyarı AI, Veyra yoldaş AI'si, kurt besleme; eski oyunda tam evcilleştirme |
| 6 | Açık dünya, dövüş, envanter, ilerleme | **Büyük ölçüde var** — 2,8 km harita, Tsushima tarzı dövüş, 7 sekmeli sistem penceresi, seviye/ekipman/demirci |
| 7 | Android performansı ve mobil kontroller | **Kısmen** — PlayStation düzenli dokunmatik düğmeler, 30 m ötesi dış çizgi kapalı; gerçek cihazda test edilemedi |

Hiçbiri tamamen bitmiş olarak işaretlenmedi.

## Tur günlüğü

### 2026-12-02 — Özellik 2: ayak yerleştirmeli yürüme/koşu döngüsü
- Eski koşu tek bir sinüs eğrisiydi; yere basan ayak gövde hızının **%88–95'i** kadar kayıyordu (ölçüldü).
- Yeni `gaitPose` (`ay-kiliccisi/src/55-player.js`): her ayak model uzayında planlı bir yol izler — basış evresinde
  tam gövde hızıyla geri kayar (dünyada sabit kalır), salınımda yumuşak bir yayla öne gelir; sagital iki kemikli
  IK bilek hedefini uyluk + diz açısına çevirir.
- Yürüme / hafif koşu / depar satırları hıza göre harmanlanır: basış oranı (.62 → .40 → .33), salınım yüksekliği,
  basışta çökme, uçuş evresinde gövde zıplaması, öne eğilme, kol savurma ve dirsek bükümü.
- Adım uzunluğu hıza bağlı (`gaitLen`), faz artık hızla doğru orantılı.
- Topuk vuruşu / parmak itişi ayak yuvarlanması (`LftX/RftX`, `30-player-model.js`), gövde karşı burulması,
  dönüşlerde içe eğilme, ivmelenmede öne eğilme, baş düz tutuluyor.
- Saldırı/kaçınmadan yürümeye geçiş yumuşak başlıyor, 0,3 sn içinde sıkı izlemeye geçiyor.
- Yeni test `ay-kiliccisi/test/s-gait.js`: kayma yürümede **%0**, koşuda **%5**, deparda **%5** (eşik %15); koşuda
  %18, deparda %32 uçuş evresi.
- Test kancaları: `__G.applyPose`, `__G.POSE0`.

## Sıradaki öncelikler
1. Özellik 2 devamı: eğimli arazide ayak IK'sı (her ayağı kendi zemin yüksekliğine oturtma), duruş/hareket başlangıç–bitiş
   adımları, saldırı ve kaçınma için anahtar kareli klipler (tek poz yerine zaman eğrisi).
2. Özellik 3: `hero_anims*.glb` Quaternius kliplerini Kael iskeletine yeniden hedefleme (retarget) — en azından boşta durma ve yuvarlanma.
3. Özellik 1: kahraman zırhının yeniden tasarımı (heykel hattı `tools/sculpt/models/hero.mjs`).
4. Özellik 4–5: Ay Kılıççısı'na geyik/tilki/ayı gibi hayvanlar ve evcilleştirme (eski oyundaki sistemi taşımak).
5. Özellik 7: gerçek Android cihazda FPS ölçümü, kalite ayarları.
