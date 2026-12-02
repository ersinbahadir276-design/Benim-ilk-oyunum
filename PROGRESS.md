# PROGRESS — zamanlanmış geliştirme görevi

Bu dosya zamanlanmış (otomatik) geliştirme çalıştırmalarını izler. Ayrıntılı teknik günlük: `ay-kiliccisi/PROGRESS.md`.
Etkin oyun: **Ay Kılıççısı** (`ay-kiliccisi/`, yayın = kök `index.html`). Eski oyun: `yaban.html` (Yaban Yoldaşları).

## Özellik listesi (öncelik sırası)
- [ ] Yüksek kaliteli erkek kahraman (Kael, Kara Zırh) — heykel modeli var; zırh yeniden tasarımı sürüyor
- [ ] Gerçekçi 3B karakter animasyonları — şimdilik hepsi prosedürel; anahtar kareli klip sistemi yok
- [ ] Gönderilen GLB modellerinin entegrasyonu — ejderha, tilki, elf (kraliçe), saç GLB'leri bağlı; diğer GLB'lerden yalnızca iskelet oranları alındı
- [ ] Çok sayıda hayvan ve yaratık — kurt, goblin, okçu, büyük goblin, timsah, ejderha; iskelet/örümcek/golem yok
- [ ] Yaratık evcilleştirme ve yapay zekâ — Ay Kılıççısı'nda evcilleştirme yok (yalnızca yaban.html'de); Veyra yoldaş yapay zekâsı var
- [ ] Açık dünya, savaş, envanter, ilerleme — büyük ölçüde var (bkz. ay-kiliccisi/PROGRESS.md); dünya genişletme, zindanlar eksik
- [ ] Android performansı ve mobil kontroller — PS düzeni dokunmatik var; gerçek cihazda test edilmedi, HUD düzenleyici yok

## Tamamlananlar
(henüz bu listedeki hiçbir özellik tam bitmiş sayılmıyor)

## Çalıştırma günlüğü
### 2026-12-02 — Çalıştırma 1 (özellik: erkek kahraman)
- Kahraman miğferi yeniden heykellendi (`ay-kiliccisi/tools/sculpt/models/hero.mjs`):
  - Eski bozuk nefes delikleri (mesh sadeleştirmesinde parçalanıyordu) kaldırıldı → yerine iki kabartma bronz ızgara kaburgası.
  - Kafanın yanından dışarı taşan kaş çubukları kaldırıldı → miğfer yüzeyini izleyen V biçimli bronz kaş bandı.
  - Düz T yarığı → içe doğru eğik iki göz yarığı (kaşlı/öfkeli bakış) + kısa dikey yarık; ışıma korundu.
- `tools/sculpt/cache` (git dışında) artık `data/models.js` içinden geri çıkarılabiliyor; böylece tek model yeniden derlenince
  yeniden üretilemeyen modeller (kraliçe/elf) kaybolmuyor (yöntem ay-kiliccisi/PROGRESS.md'de).
- Testler: s-mech 47/47, s-loop 71/71, s-hero ekran görüntüleri hatasız.

## Sıradaki öncelikler
1. Kahraman: göğüs zırhı (cuirass) düz ve kutu gibi — göğüs kası plakası/bel inceliği; tasset ve cuisse'ler silindir görünümlü; kürk yakası sivri.
2. Kahraman: yüzü açık bir başlık/miğfer çıkarma seçeneği (insan yüzü) — "yüksek kaliteli erkek kahraman" için gerekli olabilir.
3. Sonra: anahtar kareli animasyon klip sistemi (koşu/saldırı için elle ayarlanmış pozlar + harmanlama).
