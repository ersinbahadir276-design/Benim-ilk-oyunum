# PROGRESS — zamanlanmış geliştirme görevi

Bu dosya zamanlanmış görevin her çalıştırmada okuduğu özet ilerleme listesidir. Ayrıntılı oturum günlüğü,
tasarım kararları ve yol haritası: [`ay-kiliccisi/PROGRESS.md`](ay-kiliccisi/PROGRESS.md).
Asıl oyun: `ay-kiliccisi/` (kaynak `src/` + `data/`, derleme `python3 ay-kiliccisi/tools/build.py`,
kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası). Eski oyun: `yaban.html` + `src/`.

## Özellik durumu

| Özellik | Durum | Not |
| --- | --- | --- |
| Yüksek kaliteli erkek kahraman | Büyük ölçüde var, açık iş kaldı | Kael "Kara Zırh" SDF heykel modeli (~21k üçgen, 58 kemik). Kullanıcı zırhın yeniden tasarlanmasını istemişti; henüz yapılmadı. |
| Gerçekçi 3B karakter animasyonları | Sürüyor | Kodla üretilen pozlar + kol IK. Bu çalıştırmada duruşa özgü saldırılar eklendi. Elle yapılmış/mocap klip yok. |
| Gönderilen GLB modellerinin entegrasyonu | Kısmen | Ejderha, kraliçe (elf gövdesi + saç GLB) oyunda; diğer GLB'lerden yalnızca iskelet oranları alındı. |
| Çok sayıda hayvan ve yaratık | Kısmen | Kurt, goblin (3 tür), timsah, ejderha. İskelet, örümcek, golem, geyik/kuş yok. |
| Yaratık evcilleştirme ve yapay zekâ | Kısmen | Görüş/uyarı yapay zekâsı, Veyra yoldaşı, kurt besleme. Ay Kılıççısı'nda tam evcilleştirme sistemi yok (eski oyunda vardı). |
| Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde var | 2,8 km harita, 4 duruşlu savaş, 7 sekmeli envanter, seviye/yetenek/demirci. Harita genişletme, zindanlar bekliyor. |
| Android performansı ve mobil kontroller | Kısmen | PlayStation düzenli dokunmatik düğmeler, 30 m ötesi dış çizgi yok. Gerçek cihazda test edilemedi; HUD düzenleyici yok. |

Hiçbir özellik "tamamlandı" olarak işaretlenmedi: her birinde yukarıdaki açık işler duruyor.

## Tamamlanan işler

- **2026-12-07 (çalıştırma 1)** — *Gerçekçi animasyonlar*: duruşa özgü saldırı pozları.
  - Rüzgâr 3. vuruş **saplama**: kılıç kalçada geri çekilir, sağ kol IK ile omuz önüne itilir, ön bacak hamle yapar.
  - Ay 1. vuruş **iki elle geniş süpürme**: geniş duruş, kalça + omuz dönüşü, kılıç ucu yayı Taş kesiğinden ~%35 geniş (327° vs 242°).
  - Su 1. ve 3. vuruş **yükselen kesik**: bilekten, kısa, aşağıdan yukarı.
  - Tüm hafif vuruşlarda vuruş sonrası gövde dönüşü yumuşakça geri gelir.
  - Yeni test `ay-kiliccisi/test/s-poses.js` (5/5). `s-ui.js` içindeki eskimiş yükleme testi düzeltildi.
  - Test sonuçları: s-poses 5/5, s-stance 11/11, s-mech 47/47, s-loop 71/71, s-ui 7/7.

## Sıradaki öncelikler

1. Animasyon: Ay ağır saldırısı için çepeçevre dönme pozu (şu an üstten iner, gövde döner), kombo bitirici efektleri, yürürken ayak kaymasını azaltan ayak IK'sı.
2. Kahraman: kullanıcının istediği zırh yeniden tasarımı (`ay-kiliccisi/tools/sculpt/models/hero.mjs`, `npm install` + build gerekir).
3. Yaratıklar: zindan yaratıkları (iskelet, örümcek, golem) ve geyik/kuş gibi yaban hayvanları.
4. Evcilleştirme: Ay Kılıççısı'na kurt dışındaki türler için evcilleştirme + yoldaş yapay zekâsı.
5. Mobil: oyuncu "Denge" çubuğu, HUD düzenleyici, performans kalite ayarı.
