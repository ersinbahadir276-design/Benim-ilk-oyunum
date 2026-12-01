# PROGRESS — otomatik geliştirme oturumları

Bu dosya zamanlanmış geliştirme görevinin kaydıdır. Oyunun ayrıntılı tasarım günlüğü ve yol haritası
`ay-kiliccisi/PROGRESS.md` içinde. Oynanan oyun: `ay-kiliccisi/` (kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası).

## Tamamlanan özellikler

_(Henüz tamamen bitmiş bir özellik yok. Bir özellik ancak gerçekten bittiğinde buraya taşınır.)_

## Özellik durumu (öncelik sırasıyla)

| # | Özellik | Durum | Not |
| --- | --- | --- | --- |
| 1 | Yüksek kaliteli erkek kahraman | **Devam ediyor** | Kael "Kara Zırh" SDF heykel modeli (~22k üçgen, 58 kemik). Bu oturumda tabard, amblem ve baldır şekilli greave eklendi. |
| 2 | Gerçekçi 3B karakter animasyonları | Kısmen | Pozlar kodla (eklem açıları, `55-player.js`); mocap/klip tabanlı değil. |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen | Ejderha, kraliçe saçı, elf gövdesi oyunda; diğer GLB'lerden yalnızca iskelet oranları alındı. |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen | Kurt, goblin (3 tür), timsah, ejderha. Zindan yaratıkları yok. |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen | Görüş/uyarı yapay zekâsı, Veyra yoldaşı, kurt besleme. Ay Kılıççısı'nda tam evcilleştirme döngüsü yok (eski `yaban.html`'de vardı). |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde | 2,8 km harita, Tsushima tarzı savaş, ganimet, seviye, demirci. Harita genişletme/zindanlar bekliyor. |
| 7 | Android performansı ve mobil kontroller | Kısmen | Dokunmatik PS düzeni, dikey/yatay yerleşim. Gerçek cihazda test edilmedi. |

## Oturum günlüğü

### 2026-12-01 — Özellik 1: erkek kahraman (Kael) zırh tasarımı
Yapılan (`ay-kiliccisi/tools/sculpt/models/hero.mjs` → `data/models.js` → `dist` + kök `index.html`):
- **Kızıl tabard**: kemerin altından sarkan ön ve arka kumaş panel, kırlangıç kuyruğu etek ucu, kıvrım gürültüsü,
  altın kenar şeridi. Alt yarısı iki uyluk kemiğine paylaştırıldı, koşarken yırtılmadan bükülüyor.
- **Ay Kılıcı amblemi**: hilal + içinden geçen kılıç, panelden 6 mm kabartma gerçek geometri, gümüş malzeme
  (yeni `silver` malzemesi). Köşe rengi çıkartması 21k üçgende görünmediği için kabartma yapıldı.
- **Greave (baldırlık)**: düz boru yerine arkası baldır kası gibi şişkin; üst ve alt altın şerit.
- Sonuç: 21 906 üçgen, 10 532 köşe (önce 20 996 / 9 849). Oyunda önden, yandan, koşu ve yükleme pozunda kontrol edildi.
- Araç düzeltmesi (repoya girmedi, not): `tools/sculpt/cache/` git dışı. Yalnızca tek modeli yeniden derlemeden önce
  mevcut `data/models.js` içeriği `cache/*.bin` olarak açılmalı; yoksa `build.mjs` diğer modelleri dosyadan siler.
  Bu oturumda açılıp yeniden birleştirmenin bayt bayt aynı çıktı verdiği doğrulandı.

Testler: `s-mech` 47/47, `s-loop` 71/71, `s-stance` 11/11, `s-ui` 6/7.
`s-ui` içindeki "SALDIR basılı tut = yükleme" testi **bu değişiklikten önce de** başarısız (2,5 sn basılı tutunca
durum zaten `heavy`; test zamanlaması 7. oturumdaki düğme düzeni değişikliğinden kalma). Düzeltilmedi.

## Sıradaki öncelikler
1. Kahraman (özellik 1, devam): cuisse (uyluk) plakaları hâlâ düz silindir; şekillendir + diz-uyluk geçişi.
   Kask oranı (çok yuvarlak) ve T yarığı; sırt plakası detayı; uzak mesafe LOD modeli.
2. `cache` sorununu kalıcı çöz: `build.mjs` önbellek yoksa `data/models.js`'den açsın.
3. `s-ui` SALDIR basılı tutma testini yeni davranışa göre güncelle.
4. Ardından özellik 2: yürüme/koşu döngüsüne ayak-zemin kilidi (IK) ve ağırlık aktarımı.
