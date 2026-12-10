# PROGRESS — zamanlanmış geliştirme görevi

Bu dosya zamanlanmış görevin her çalışmada okuduğu özet listedir. Asıl oyun **Ay Kılıççısı** (`ay-kiliccisi/`);
kök `index.html` onun derlenmiş kopyasıdır (`ay-kiliccisi/dist/ay-kiliccisi.html`). Ayrıntılı tasarım günlüğü:
`ay-kiliccisi/PROGRESS.md`, yol haritası: `ay-kiliccisi/ANALIZ.md`. Eski oyun (Yaban Yoldaşları) `yaban.html` + `src/`.

Derleme: `cd ay-kiliccisi && python3 tools/build.py && cp dist/ay-kiliccisi.html ../index.html`
Testler: `cd ay-kiliccisi && NODE_PATH=$(npm root -g) node test/harness.js test/<s-mech|s-stance|s-loop|s-anim>.js`

## Özellik listesi (görev tanımındaki sırayla)

| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman | **Kısmen.** Kael (Kara Zırh) SDF heykel modeli oyunda (58 kemik, ~21k üçgen, PBR). Açık: kullanıcının istediği zırh yeniden tasarımı (sanat yönü bekleniyor). |
| 2 | Gerçekçi 3B karakter animasyonları | **Sürüyor.** Bu çalışmada anahtar kareli klip sistemi eklendi (aşağıda). Yürüme/koşu/kaçınma/blok hâlâ prosedürel tek pozlu. |
| 3 | Gönderilen GLB modellerin entegrasyonu | **Kısmen.** Ejderha, elf gövdesi (Şeytan Kraliçe), saç GLB'si oyunda; diğer GLB'lerden yalnızca iskelet oranları alındı (`ay-kiliccisi/PROGRESS.md` → Modeller). |
| 4 | Çok sayıda hayvan ve yaratık | **Kısmen.** Kurt, goblin (3 tür), timsah, ejderha. Geyik/kuş, iskelet, örümcek, golem vb. yok. |
| 5 | Yaratık evcilleştirme ve yapay zekâ | **Kısmen.** Görüş/duyma/uyarı yapay zekâsı, Veyra yoldaş yapay zekâsı, kurt besleme var. Ay Kılıççısı'nda tam evcilleştirme sistemi yok (eski oyunda var). |
| 6 | Açık dünya, dövüş, envanter, ilerleme | **Büyük ölçüde var.** 2,8 km harita, Tsushima tarzı dövüş, 4 duruş, envanter/demirci/yetenek, seviye. Eksik: zindanlar, lonca, hava durumu. |
| 7 | Android performansı ve mobil kontroller | **Kısmen.** Dokunmatik PlayStation düzeni, 30 m dış çizgi sınırı. Gerçek cihazda ölçülmedi; HUD düzenleyici, grafik ayarları yok. |

Hiçbir özellik henüz "tamamlandı" olarak işaretlenmedi.

## Tamamlananlar (çalışma günlüğü)

### Çalışma 2026-12-10 — Özellik 2: kahramanın anahtar kareli kılıç klipleri
- Yeni `ay-kiliccisi/src/32-hero-clips.js`: animatör tarzı klip sistemi. Bir klip `[u, {kanal: değer}]` anahtarlarından
  oluşur; yazılmayan kanallar bir önceki anahtardan devam eder. Kanal başına zamana duyarlı kübik Hermite örnekleme →
  hazırlık (kılıç kesiş yönünün tersine kurulur), hızlanan kesik, hedefi geçen takip ve oturma. Bütün gövde katılır:
  vuruşta kalça düşer, ön diz ağırlığı alır, göğüs burulurken baş hedefte kalır, boş kol denge verir.
- 10 klip: `cutR` (sağdan sola), `cutL` (ters vuruş), `overhead` (tepeden iniş), `thrust` (saplama, uzun hamle),
  `flickR`/`flickL`/`snapCut` (Su: kısa bilek vuruşları), `sweep2h`/`cleave2h` (Ay: iki elle geniş savuruş ve yarma),
  `heavy` (yüklü ağır saldırı bırakışı).
- Her duruşun artık kendi kombosu var: Taş `cutR→cutL→overhead`, Rüzgâr `cutL→cutR→thrust`, Ay `sweep2h→cleave2h`,
  Su `flickR→flickL→flickR→snapCut`. (Önceden dört duruş aynı 3 pozu paylaşıyordu ve "hamle/saplama" yoktu.)
- Hasar anı (`hit`), savuruş izi (`arc`; saplamada iz yok) ve ileri itme penceresi artık klipten geliyor; hasar,
  kılıcın önden geçtiği kareye denk geliyor.
- Saplama pozu oyun içinde ölçülerek bulundu (el ve kılıç ucu hedeflerine koordinat inişi): uç göğüs hizasında 2,15 m ileri.
- Yeni test `test/s-anim.js` (36 kontrol): her duruşun her kombo adımı için kılıç ucunun izi — NaN yok, kare sıçraması yok,
  gerçek yay, vuruş kılıç hareket hâlindeyken; hazırlık yönü, tepeden iniş, saplamanın ileri uzanması ve yüksekliği,
  dört duruşun farklı yollar izlemesi. `test/s-animshots.js` kare kare görüntü üretir (`test/out/an-*.jpg`).
- Sonuç: s-mech 47/47, s-stance 11/11, s-loop 71/71, s-anim 36/36, s-save 1/1, s-assn 5/5.

## Sıradaki öncelikler
1. **Animasyon (özellik 2) devamı:** aynı klip sistemine yürüme/koşu döngüsü (ayak kilidi IK ile kaymayı önle),
   koşu saldırısı, zıplama saldırısı, kaçınma (öne takla / yana yuvarlanma) ve blok/savuşturma kliplerini taşı;
   duruş değiştirme pozları; isabet anında düşman tepkisiyle eş zamanlı kısa "vuruş donması" pozu.
2. **Kahraman (özellik 1):** kullanıcıdan zırh yeniden tasarımı için yön/referans gelince `tools/sculpt/models/hero.mjs`.
3. **Yaratıklar (özellik 4):** zindan yaratıkları (iskelet, örümcek, golem) ve geyik/kuş — heykel hattıyla.
4. **Mobil (özellik 7):** grafik kalite ayarı + FPS sayacı, HUD düzenleyici.
