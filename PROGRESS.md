# PROGRESS — otomatik geliştirme turları

Bu dosya zamanlanmış geliştirme turlarının özetidir. Ayrıntılı tasarım günlüğü: `ay-kiliccisi/PROGRESS.md`.
Oynanan oyun: kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası (eski oyun `yaban.html`).

## Özellik listesi (durum)

| # | Özellik | Durum |
| --- | --- | --- |
| 1 | Yüksek kaliteli erkek kahraman (Kael, Kara Zırh) | **Sürüyor** — SDF heykel modeli oyunda; tur 1'de miğfer + göğüs zırhı yenilendi. Kalan: omuzluklar, kürk yaka, bel plakaları, yakın çekim kalitesi |
| 2 | Gerçekçi 3B karakter animasyonları | Başlanmadı — tüm hareketler kodla üretilen pozlar; anahtar kareli klip sistemi yok |
| 3 | Gönderilen GLB modellerinin entegrasyonu | Kısmen — ejderha, elf gövdesi (Şeytan Kraliçe), saç GLB'si bağlı; diğer iskeletlerden yalnızca oranlar alındı |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen — kurt, goblin (3 tür), timsah, ejderha; iskelet/örümcek/golem/geyik yok |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen — görüş/uyarı yapay zekâsı, Veyra yoldaş YZ, kurt besleme; Ay Kılıççısı'nda gerçek evcilleştirme yok (`yaban.html`'de var) |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde — 2,8 km harita, 4 duruşlu savaş, 7 sekmeli envanter/seviye/demirci; harita genişletme ve zindanlar bekliyor |
| 7 | Android performansı ve mobil kontroller | Kısmen — dokunmatik PS düzeni var; gerçek cihazda test edilmedi; 1 dokunmatik testi kırık (aşağıda) |

## Tamamlananlar
- (henüz listeden tamamen biten özellik yok)

## Tur günlüğü

### Tur 1 — 2026-12-02 · Özellik 1 (erkek kahraman)
- `tools/sculpt/models/hero.mjs`:
  - Göğüs zırhı: görünmeyen 5 mm oyuk gravürler yerine **kabartma bronz telkari** (yaka → böğür kemerleri) ve göğüs kemiğinin üstünde **hilal ay arması** (oyunun adı "Ay Kılıççısı").
  - Miğfer: iki koninin ortada topak yaptığı alın şeridi yerine miğferi saran **tek parça bronz alın bandı**; alında küçük hilal; göz yarığı daraltıldı (parıltı artık ince bir yarık); 5 mm ızgarada yırtık görünen nefes delikleri kaldırıldı → miğferin alt ön kenarı temiz; tepe sırtı alında bitiyor, hilale çarpmıyor.
  - Yardımcı `curveXY`: Z boyunca uzatılmış 2B eğri, kabartmanın zırh yüzeyini her yerde kesmesini sağlar.
- `data/models.js` yalnızca kahraman yeniden üretildi (diğer 15 model mevcut dosyadan çözülüp birebir korundu), `dist` ve kök `index.html` yeniden derlendi.
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-ui 6/7 (aşağıya bak), s-hero ekran görüntüleri temiz, sayfa hatası yok. Üçgen bütçesi değişmedi (~21k).

## Bilinen sorunlar
- `s-ui.js` "SALDIR basılı tut = yükleme, bırak = ağır saldırı" testi bu turdan **önce de** kırıktı (heavy → move). Muhtemelen 7. oturumdaki PlayStation düğme düzeni (ağır saldırı △ düğmesine taşındı) testi eskitti; test ya da davranış güncellenmeli.
- Heykel hattında `cache/` git dışı. Tek model yeniden üretmeden önce mevcut `data/models.js` önbelleğe çözülmeli, yoksa `build.mjs` diğer modelleri dosyadan siler (bu turda tek satırlık çözücüyle yapıldı — sıradaki tur bunu `build.mjs`'e eklemeli).

## Sıradaki öncelikler
1. Özellik 1 devam: omuzluklar (dikenlerin birbirine girmesi), kürk yakanın sivri/kırık görünümü, bel plakalarının halka gibi durması; yakın çekimde kontrol.
2. `build.mjs`: önbellek boşsa mevcut `data/models.js`'ten otomatik doldurma.
3. `s-ui.js` ağır saldırı testini yeni düğme düzenine göre düzelt.
4. Özellik 2: kahraman için anahtar kareli klip sistemi (bekleme, yürüme, kombo) + harmanlama.
