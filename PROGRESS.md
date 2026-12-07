# PROGRESS — Benim İlk Oyunum (zamanlanmış geliştirme)

Bu dosya zamanlanmış görevin her çalışmada okuduğu özet listedir. Ayrıntılı oyun günlüğü: `ay-kiliccisi/PROGRESS.md`.
Asıl oyun: **Ay Kılıççısı** (`ay-kiliccisi/`, derleme `python3 ay-kiliccisi/tools/build.py`, kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası).
Eski oyun Yaban Yoldaşları `yaban.html` + `src/` olarak duruyor.

## Özellik durumu

| Özellik | Durum | Not |
| --- | --- | --- |
| Yüksek kaliteli erkek kahraman | **Devam ediyor** | Kael "Kara Zırh" SDF heykel modeli (~23k üçgen). Arma/aksesuar katmanı eklendi (çalışma 1). Kalan: yüzü görünen miğfersiz varyant / vizör açma, zırh yüzeyinde ince oyma detayı, LOD |
| Gerçekçi 3B karakter animasyonları | Kısmen | Prosedürel poz + kemik sistemi var; ayak IK, duruşa özgü pozlar, kombo bitirici animasyonları eksik |
| Gönderilen GLB modellerin entegrasyonu | Kısmen | Ejderha, elf (Şeytan Kraliçe), saç GLB'si bağlı; diğer GLB'lerden yalnızca iskelet oranları alındı |
| Çok sayıda hayvan ve yaratık | Kısmen | Kurt, timsah, ejderha, goblinler; zindan yaratıkları (iskelet, örümcek, golem) yok |
| Yaratık evcilleştirme ve yapay zekâ | Kısmen | Görüş/uyarı yapay zekâsı, Veyra yoldaş yapay zekâsı, kurt besleme; Ay Kılıççısı'nda gerçek evcilleştirme sistemi yok (Yaban Yoldaşları'nda var) |
| Açık dünya, dövüş, envanter, ilerleme | Büyük ölçüde | 2,8 km harita, Tsushima tarzı dövüş, ganimet/envanter/demirci, seviye/yetenek; harita genişletme ve zindanlar bekliyor |
| Android performansı ve mobil kontroller | Büyük ölçüde | Dokunmatik PS düzeni, dikey/yatay, 30 m dış çizgi kesimi; gerçek cihazda test edilemedi |

## Tamamlananlar
- (önceki oturumlar 1–7: bkz. `ay-kiliccisi/PROGRESS.md`)
- **Çalışma 1 (2026-12-07) — kahraman arması:** `tools/sculpt/models/hero.mjs` içine göğüs plakasına oturan kabartma bronz **hilal mührü + gümüş yıldız** (oyunun adı Ay Kılıççısı), sağ omuzdan sol kalçaya **kılıç kayışı** (plakanın yüzeyini izler, toka + perçinler), kemerden sarkan **kızıl önlük** (kalınlığını koruyan bükme, yırtık etek, altında hilal arması, ağırlığı iki uyluğa bölünür), sağ kalçada **kese**, sol kalçada **kınlı hançer**. Model yeniden üretildi (21k → 23k üçgen), oyun derlendi. Önbellek `data/models.js`'den geri açılarak yalnızca kahraman yeniden üretildi (Şeytan Kraliçe'nin elf GLB'si depoda olmadığı için diğer modellere dokunulmadı). Yeni test `test/s-hero3.js` (bekleme + koşu ekran görüntüsü, deri yırtılması yok). Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-perf hatasız.

## Sıradaki öncelikler
1. Kahraman: vizörü açılabilen miğfer / yüz (hikâye sahneleri için), zırh plakalarına oyma desen (decal), uzak mesafe LOD modeli.
2. Animasyonlar: ayak–zemin IK, duruşlara özgü saldırı pozları, kombo bitirici efektleri.
3. GLB: kalan gönderilen modellerin (ör. kawaiope → Veyra) gerçek ağlarıyla bağlanması, lisans kontrolü.
4. Yaratıklar: iskelet, örümcek, golem; ardından Ay Kılıççısı'na evcilleştirme sistemi.

## Yeniden üretme notu
`cd ay-kiliccisi/tools/sculpt && npm install`, sonra önbelleği `data/models.js`'den aç (gzip+base64 → `cache/<ad>.bin`), ardından `node --max-old-space-size=6000 build.mjs hero`. Önbelleği açmadan çalıştırmak diğer modelleri (özellikle `king`) siler.
