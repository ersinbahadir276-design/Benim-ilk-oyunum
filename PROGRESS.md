# PROGRESS — otomatik geliştirme rutini

Bu dosya zamanlanmış geliştirme rutininin takip listesidir. Oyunun ayrıntılı yol haritası ve
oturum günlüğü: `ay-kiliccisi/PROGRESS.md`. Ana oyun: `ay-kiliccisi/` (tek HTML, `python3 tools/build.py`).

## Özellik listesi (rutin önceliği)
- [ ] Yüksek kaliteli erkek kahraman (Kael, Kara Zırh) — *devam ediyor*
- [ ] Gerçekçi 3B karakter animasyonları (anahtar kareli klip sistemi yok; pozlar kodla)
- [ ] Gönderilen GLB modellerin entegrasyonu (elf gövdesi, saç, ejderha kısmen var)
- [ ] Çok sayıda hayvan ve yaratık
- [ ] Yaratık evcilleştirme ve yapay zekâ
- [ ] Açık dünya, savaş, envanter ve ilerleme sistemleri (büyük ölçüde var, dünya genişletme sürüyor)
- [ ] Android performansı ve mobil kontroller

## Tamamlananlar
(henüz bu listeden tamamen biten özellik yok)

## Çalıştırma günlüğü
### 2026-11-30 — Kahraman zırhı, 1. adım: göğüs zırhı yeniden tasarımı
- `ay-kiliccisi/tools/sculpt/models/hero.mjs`:
  - Göğüste gotik oluklar (her göğüs kasında 3 derin oluk, yüzeye oturtulmuş; eskisi görünmeyen kılcal çizgiydi)
  - Plackart: karın üstünde ikinci plaka, göğüs kemiğinin altında sivri uçla biten V şekli → kahramanca V silueti;
    kenarında yüzeyi izleyen bronz şerit ve 6 perçin
  - Göğüste kabartma hilal (Ay Kılıççısı amblemi), zırhın eğrisine uyuyor
  - Bel plakaları aşağı doğru genişlemek yerine hafifçe daralıyor (lastik yığını görüntüsü azaldı)
- `data/models.js` yalnızca `hero` satırı değişti (diğer 15 model önbellekten aynen yeniden paketlendi), `dist/` yeniden derlendi.
- Testler: s-mech 47/47, s-loop 71/71 (bir çalıştırmada 70/71 — değişiklik öncesinde de görülen kararsız test), s-stance 11/11, s-hero ekran görüntüleri hatasız.
- Not: `tools/sculpt/cache/` depoda yok. Tek modeli yeniden derlemeden önce `data/models.js` içindeki tüm modelleri
  önbelleğe açmak gerekir, yoksa `build.mjs` diğer modelleri dosyadan siler (bu çalıştırmada açılarak çözüldü).

## Sıradaki öncelikler
1. Kahraman zırhı 2. adım: omuzluklar (katman sayısı, kenar bronzu), bacak oranları (diz altı uzun, uyluk kısa görünüyor), miğfer yüzü/ön görünüşü.
2. Kahraman için anahtar kareli animasyon klip sistemi (koşu, hafif kombo, ağır vuruş) + harmanlama.
3. `tools/sculpt/build.mjs`: önbellek boşsa mevcut `data/models.js`'ten otomatik doldursun.
