# PROGRESS — otomatik geliştirme turları

Bu dosya zamanlanmış geliştirme turlarının özetidir. Etkin oyun **Ay Kılıççısı** (`ay-kiliccisi/`);
ayrıntılı yol haritası ve oturum günlüğü `ay-kiliccisi/PROGRESS.md` içindedir. Kök `index.html`,
`ay-kiliccisi/dist/ay-kiliccisi.html` dosyasının kopyasıdır (her derlemeden sonra kopyalanır).

## Özellik listesi (öncelik sırası)

| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman (Kael, Kara Zırh) | **Devam ediyor**: SDF heykel modeli var; miğfer yenilendi (tur 1). Kalan: zırh gövdesinin yeniden tasarımı (kullanıcı isteği), kürk yakanın kaba görünümü, miğfer alt kenarındaki tırtıklı geçiş |
| 2 | Gerçekçi 3B karakter animasyonları | Başlamadı: tüm hareketler kodla üretilen pozlar; anahtar kareli klip sistemi yok |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen: ejderha, kraliçe (elf gövdesi + saç GLB'si) bağlı; diğer GLB'lerden yalnız iskelet oranları alındı |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen: kurt, goblin, okçu, büyük goblin, timsah, ejderha. Eksik: iskelet, örümcek, golem, hortlak, geyik/kuş |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen: görüş/uyarı yapay zekâsı, Veyra yoldaş, kurt besleme. Evcil yaratık güçlendirme yok |
| 6 | Açık dünya, dövüş, envanter, ilerleme | Büyük ölçüde var (2,8 km harita, duruşlar, ganimet, demirci, yetenekler). Kalan: zindan/mağara, lonca, harita genişletme |
| 7 | Android performansı ve mobil kontroller | Kısmen: dokunmatik düzen, dikey/yatay, 30 m ötesi dış çizgi kapalı. Gerçek cihazda test edilemedi; HUD düzenleyici yok |

## Tamamlananlar

- (Henüz bu listeden tamamen biten özellik yok.)

## Tur günlüğü

### Tur 1 — 2026-12-02
- **Kahraman miğferi yeniden tasarlandı** (`ay-kiliccisi/tools/sculpt/models/hero.mjs`):
  - Kaba "T" yarığı yerine V biçiminde iki açılı göz yarığı (öfkeli bakış, içten kızıl ışıma).
  - Eski kaş iki koninin uçlarında altın bir topuz bırakıyordu ve yanlardan havada kalıyordu; yerine miğfer yüzeyine oturan tek parça V kaş bandı.
  - Burun hattı boyunca bronz omurga şeridi; boynuz diplerinde bronz kabara.
  - 5 mm voksel ızgarada tırtıklanan 4,5 mm'lik nefes yarıkları kaldırıldı, yerine 15 mm'lik yuvarlak delikler.
  - Boynuzlar dipte kömür karası, uca doğru açık kemik rengine geçiyor (eskiden düz bej).
  - Üçgen sayısı aynı (~20,9k), dosya boyutu değişmedi.
- `data/models.js` yeniden üretildi (yalnızca `hero` satırı değişti), `dist` ve kök `index.html` güncellendi.
- Testler: `s-mech` 47/47, `s-loop` 71/71, `s-ui` 7/7.
- Not: `tools/sculpt/cache/` depoda yok (gitignore). Tek model yeniden üretmeden önce önbelleği `data/models.js`'ten çıkarmak gerekiyor; yoksa diğer modeller silinir. (Bu turda `bigGoblin` bir an düştü, geri kondu.)

## Sıradaki öncelikler
1. Kahraman (devam): göğüs zırhı ve omuzlukları yeniden tasarla; kürk yakayı daha ince tutamlarla yap; miğfer alt kenarı/bevor geçişindeki tırtıkları düzelt; oyun içi yakın çekimle doğrula.
2. Önbellek sorununu kalıcı çöz: `build.mjs` önbellekte olmayan modelleri `data/models.js`'ten otomatik çıkarsın.
3. Ardından özellik 2: kahraman için anahtar kareli animasyon klipleri + harmanlama (koşu, saldırı, kaçınma).
