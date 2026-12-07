# İlerleme (PROGRESS)

Otomatik zamanlanmış çalıştırmaların kaydı. Ana oyun: `ay-kiliccisi/` (Ay Kılıççısı, tek HTML, kendi WebGL motoru).

## Tamamlananlar

- [x] **Yüksek kaliteli erkek kahraman** — Kael, Kara Zırh: kendi heykel hattımızla (`tools/sculpt`) üretilmiş tek parça
  zırh modeli, 58 kemikli iskelet, boynuzlu miğfer, kürk yaka, kumaş pelerin (prosedürel kemikler), iki elle büyük kılıç.
  (Bu çalıştırmada ekran görüntüleriyle doğrulandı; önceki oturumlarda yapılmıştı.)

## Özellik durumu

| Özellik | Durum |
| --- | --- |
| Yüksek kaliteli erkek kahraman | Tamam |
| Gerçekçi 3B karakter animasyonları | **Devam ediyor** — klip sistemi + saldırılar + yürüyüş/bekleme bitti; kalan: kaçınma, savunma, zıplama, yaralanma, düşman animasyonları |
| Gönderilen GLB modellerin entegrasyonu | Kısmen (ejderha, saç, şövalye heykeli, elf gövdesi gömülü) |
| Çok sayıda hayvan ve yaratık | Kısmen (kurt, goblin türleri, timsah, ejderha; geyik/kuş/at yok) |
| Evcilleştirme ve yapay zekâ | Kısmen (kurt besleme var; yoldaş yapay zekâsı Ay Kılıççısı'nda yok, eski `yaban.html` oyununda var) |
| Açık dünya, dövüş, envanter, ilerleme | Büyük ölçüde var (2,8 km harita, 4 duruş, envanter, yetenekler); yetenek ağacı yok |
| Android performans ve mobil kontroller | Kısmen (dokunmatik düzen var; grafik/FPS ayarı, HUD düzenleyici yok) |

## Çalıştırma kaydı

### 2026-12-07 — Gerçekçi animasyonlar, 1. adım
- `src/32-anim.js`: **anahtar kareli klip sistemi**. Her kanal ayrı ayrı tekdüze (monotone) kübik eğriyle aralanıyor:
  pürüzsüz ama anahtarlar arasında istenmeyen taşma yok.
- Hafif kombonun 3 vuruşu (önden kesik, ters kesik, tepeden bitirici), yüklü ağır saldırı ve koşu saldırısı klibe çevrildi.
  Eski hâli iki poz arasında düz geçişti. Yeni hâlinde:
  hazırlık (kılıç önce geriye), sıralı dönüş (kalça → göğüs → kol), bileğin vuruşta kırılması, ön ayağa ağırlık
  aktarımı ve kalçanın çökmesi, son pozu geçen devam hareketi ve yerine oturma, hedefe bakan baş.
- Vuruş anları ve oyun zamanlaması değişmedi (isabet açı/menzil tabanlı, poz bağımsız).
- Yürüme/koşu: yürüyüşten depar'a sürekli harman (eskiden aniden değişiyordu), hızlanmada öne eğilme, frende geri,
  dönüşte gövdenin içe yatması, adımla kalça dönüşü, sabit kalan baş.
- Bekleme: nefes (göğüs ve omuzlar), iki ayak arasında yavaş ağırlık kaydırma.
- Klip başlarında yumuşak geçiş (önceki pozdan sıçrama yok).
- Yeni test: `test/s-anim.js` (10/10). Mevcut: mekanik 47/47, döngü 71/71, duruş 11/11.
- Bilinen, önceden de var olan hata: `test/s-ui.js` içindeki "SALDIR basılı tut → ağır saldırı" testi gerçek zamanlı
  400 ms bekleme yüzünden yavaş yazılımsal tarayıcıda `move` görüyor (değişiklikten önce de başarısızdı).

## Sonraki öncelikler
1. Animasyon: kaçınma (takla/yan yuvarlanma), savunma/savuşturma, zıplama ve iniş, yaralanma tepkisini kliplere çevir.
2. Animasyon: ayak IK'sı (eğimli zeminde ayakların yere basması) ve yürürken ayak kaymasını azalt.
3. Animasyon: goblin/kurt/köylü pozlarına aynı klip sistemini uygula.
4. `s-ui.js` ağır saldırı testini oyun saatiyle ölçecek şekilde düzelt.
5. Ardından: GLB entegrasyonu → yeni hayvanlar (geyik, kuş, at) → evcilleştirme yapay zekâsı.
