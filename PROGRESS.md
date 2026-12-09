# PROGRESS — zamanlanmış geliştirme görevi

Bu dosya zamanlanmış görevin (her çalıştırmada bir özelliği ilerletir) durum kaydıdır.
Asıl oyun: **Ay Kılıççısı** (`ay-kiliccisi/`). Ayrıntılı tasarım ve oturum geçmişi: `ay-kiliccisi/PROGRESS.md`, `ay-kiliccisi/ANALIZ.md`.
Site: kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası (her derlemeden sonra kopyala). Eski oyun: `yaban.html`.

Derleme: `python3 ay-kiliccisi/tools/build.py`
Model: `cd ay-kiliccisi/tools/sculpt && npm install` (bir kez), sonra `node --max-old-space-size=6000 tools/sculpt/build.mjs hero`
(ÖNEMLİ: `tools/sculpt/cache/` depoda yok; tek model derlemeden önce `node tools/sculpt/unpack_cache.mjs` çalıştır,
yoksa `data/models.js` yalnızca derlenen modelle yeniden yazılır.)
Testler: `cd ay-kiliccisi && NODE_PATH=$(npm root -g) node test/harness.js test/<s-mech|s-loop|s-stance|s-ui|s-save|s-perf|s-hero|s-anim>.js`

## Özellik listesi (öncelik sırası)

| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman | **Tamamlandı (2026-12-09, 5. çalıştırma)** — Kael heykel modeli: ~26,9k üçgen, 58 kemik; bacak, kol/eldiven, göğüs, miğfer, pelerin işlemesi yenilendi, renk taşmaları giderildi. Sırt plakası bilerek yapılmadı: sırt tamamen pelerin ve kürkle örtülü (arka görüntüde doğrulandı). Kapsam dışı kalanlar: normal haritası yok (motor desteklemiyor), yüz yok (kapalı miğfer tasarımı) |
| 2 | Gerçekçi 3B karakter animasyonları | **Devam ediyor (6. çalıştırma)** — anahtar kareli klip sistemi kuruldu (`src/32-anim.js`); bekleme, yürüme, koşu, depar (ayak yolu + IK, kaymasız), 3 hafif kombo vuruşu ve ağır vuruş kliplere taşındı. Kalan: kaçınma/takla, blok/savuşturma, darbe alma, zıplama/iniş, yetenekler, çömelme yürüyüşü kliple yapılmadı; dönüşte eğilme ve arazide ayak IK'sı bu dalda yok |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen — ejderha (kendi klipleriyle), elf gövdesi (kraliçe), saç GLB'si oyunda; diğerlerinden yalnızca iskelet oranları |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen — kurt, goblin (3 tür), timsah, ejderha. Eski oyunda (yaban.html) 14 tür var ama Ay Kılıççısı'na taşınmadı |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen — düşman YZ (görüş konisi, grup uyarısı), Veyra yoldaş YZ; Ay Kılıççısı'nda evcilleştirme yok (yaban.html'de var) |
| 6 | Açık dünya, dövüş, envanter, ilerleme | Büyük ölçüde var — 2,8 km harita, Tsushima tarzı dövüş, 7 sekmeli envanter/demirci/yetenek, seviye. Kalan: bölge genişletme, zindanlar |
| 7 | Android performansı ve mobil kontroller | Kısmen — PlayStation düzeni dokunmatik düğmeler, 30 m ötesi dış çizgi kapalı; gerçek cihazda test yok, HUD düzenleyici yok |

## Tamamlananlar
- **Özellik 1 — Yüksek kaliteli erkek kahraman** (2026-12-09, 1.–5. çalıştırmalar; dal zinciri gcifrj → uhhp7p → t3a4dj → j0lk89 → w5gz6k)

## Çalıştırma günlüğü

### 2026-12-09 — Özellik 1: kahraman alt gövde zırhı
- Bu dosya oluşturuldu (önceden yoktu).
- `ay-kiliccisi/tools/sculpt/models/hero.mjs`:
  - **Uyluk plakası (cuisse):** düz koni yerine anatomik şekil (ön uyluk kası şişkinliği), üstte ayrı bindirmeli plaka, diz kenarında altın şerit, 4 perçin.
  - **Baldırlık (greave):** arkada baldır kası şişkinliği, ince bilek, üstte ve altta altın şerit, dış yanda 4 menteşe perçini.
  - **Etek plakaları (tasset):** fıçı gibi elipsoid kabuk yerine aşağı doğru genişleyen koni kabuklar (kiremit gibi bindirmeli), altın kenarlar, her plakada 3 perçin.
  - **Hata düzeltmesi:** sadeleştirici uzun düz yüzeyleri birkaç büyük üçgene indiriyor, köşe renkleri altın şeritten plakaya yayılıyordu (baldırlığın önü komple altın görünüyordu). Şeritlerin hemen içine kabartma plaka boncukları eklendi; renk artık şeritte kalıyor. Aynı sorun eski modelde dizde de vardı.
  - Model: 20 996 → 22 044 üçgen.
- Yeni araç `tools/sculpt/unpack_cache.mjs`: temiz kopyada `data/models.js`'i cache'e açar (tek model derlemesi diğer modelleri silmesin).
- `data/models.js`, `dist/ay-kiliccisi.html`, kök `index.html` yeniden üretildi.
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-save 1/1, s-perf hatasız, s-hero ekran görüntüleri doğru.
  s-ui 6/7 — "SALDIR basılı tut = yükleme" testi **önceden de başarısız** (orijinal derlemede de 6/7; oturum 7'deki düğme düzeni değişikliğinden sonra test güncellenmemiş). Bu çalıştırmada değiştirilmedi.

### 2026-12-09 (2. çalıştırma) — Özellik 1: kahraman kol zırhı ve eldivenler
- Bu dal önceki çalıştırmanın dalının (`ccr-70a30f22-gcifrj`, bacak zırhı) üstüne kuruldu.
- `ay-kiliccisi/tools/sculpt/models/hero.mjs`:
  - **Pazubent (rerebrace):** düz koni yerine öne doğru pazı şişkinliği; omuzluk altında bindirmeli üst plaka, dirsek kenarında altın şerit + plaka boncuğu, 4 perçin.
  - **Kolluk (vambrace):** dirseğin altında kas şişkinliği, ince bileğe doğru daralma, üstte omurga sırtı; iki uçta altın şerit + boncuk, arka dikişte 3 menteşe perçini.
  - **Eldiven:** eski düz altın bilek halkası (rengi tüm kolluğa yayılıyordu) kaldırıldı; yerine bileğin üstüne açılan çan biçimli eldiven ağzı (çelik), altın dudak ve boncuk. El sırtı plakasında orta sırt, her parmak için ayrı kabarık boğum.
  - Model: 22 044 → 23 188 üçgen.
- `ay-kiliccisi/test/s-ui.js`: "SALDIR basılı tut" testi düzeltildi. Kod bilerek yüklemeyi 1,3 sn sonra kendiliğinden ağır saldırıya çeviriyor; test 2,5 sn bekleyip saldırı bittikten sonra bakıyordu. Artık 0,9 sn'de bakıyor. s-ui 7/7.
- `data/models.js`, `dist/ay-kiliccisi.html`, kök `index.html` yeniden üretildi.
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-save 1/1, s-ui 7/7, s-perf hatasız, s-hero ekran görüntüleri (önden, blok, ağır saldırı) doğru, deri bükülmesinde yırtılma yok.

### 2026-12-09 (3. çalıştırma) — Özellik 1: kahraman gövde zırhı + kayıp modeller geri geldi
- Bu dal `ccr-70a30f22-uhhp7p` (kol zırhı) üstüne kuruldu.
- `ay-kiliccisi/tools/sculpt/models/hero.mjs` (göğüs zırhı):
  - **Hilal arması:** göğüs kemiği üstünde kabartma altın hilal ve içinde 8 köşeli küçük yıldız (Ay Kılıççısı'nın işareti); altından bele inen ince omurga sırtı.
  - **Kol oyuğu şeritleri:** kol deliklerinin kenarına altın şerit; şeritlerin hemen içine (kol ve boyun ağzı) kabartma plaka boncuğu — renk taşmasın diye.
  - **Alt kenar:** alt şeridin içinde boncuk, kenar boyunca 10 perçin (yüzeye ışın yürüterek yerleştiriliyor: `surfAt`).
  - **Karın plakaları (fauld):** her plakanın alt kenarında dar altın dudak + boncuk, yanlarda menteşe perçinleri.
  - Model: 23 188 → 25 100 üçgen.
- **Hata düzeltmesi (önemli):** `tools/sculpt/unpack_cache.mjs` `data/models.js`'deki ilk modeli (`const MODELS={…` satırındakini) atlıyordu. Bu yüzden önceki iki çalıştırma **bigGoblin, croc (timsah) ve elder (köy yaşlısı)** heykel modellerini sessizce silmişti (oyun eski düşük poligon yedeğe düşüyordu, testler fark etmedi). Düzenli ifade düzeltildi, üç model asıl derlemeden geri yüklendi; `data/models.js` yine 16 model.
- `test/s-hero.js`: göğüs yakın çekimi (`hr-chest`) eklendi.
- `data/models.js`, `dist/ay-kiliccisi.html`, kök `index.html` yeniden üretildi.
- Testler: s-mech 47/47, s-loop 71/71 (ilk koşuda 70/71 — bir test ara sıra düşüyor, ikinci koşuda geçti), s-stance 11/11, s-save 1/1, s-ui 7/7, s-hero görüntüleri doğru.

### 2026-12-09 (4. çalıştırma) — Özellik 1: miğfer ayrıntısı + pelerin işlemesi
- Bu dal `ccr-70a30f22-t3a4dj` (gövde zırhı) üstüne kuruldu.
- `ay-kiliccisi/tools/sculpt/models/hero.mjs` (miğfer):
  - **Boynuz kökleri:** her boynuzun dibinde bronz rozet, çevresinde koyu plaka halkası, boynuzu saran bronz bilezik (iki kademeli), rozet çevresinde 4 perçin (yüzeye x yönünde ışın yürüterek: `sideAt`). Önceden boynuzlar kafatasından doğrudan çıkıyordu.
  - **Yanan T yarığı için bronz çerçeve** + dışında plaka boncuğu (renk siperliğe taşmasın diye).
  - **Alt kenar şeridi** (yanlar ve arka; ön yüzde nefes delikleri olduğu için yok) + üstünde boncuk.
  - **Alın şeridi** artık kafatasının arkasını da dolanıyor, arkada 7 perçin.
- Pelerin:
  - Yalnızca dış yüze işlenmiş kabartma iplik (yeni `thread` malzemesi: mat bronz iplik): yırtık eteğin üstünde **çift bronz şerit**, kürek kemikleri arasında **hilal ve yıldız arması** (göğüsteki işaretin büyüğü), arma çevresinde dikiş halkası. Delikler işlemeyi de yırtıyor; pelerin kemikleriyle birlikte hareket ediyor.
  - Hem şeritlerin hem armanın çevresine kumaş renkli dikiş sırtları eklendi: ilk denemede 3 mm kabartma 5 mm vokselde kayboluyor, sadeleştirici rengi pelerine yayıyordu.
- Model: 25 100 → 26 654 üçgen. `data/models.js` yine 16 model.
- `data/models.js`, `dist/ay-kiliccisi.html`, kök `index.html` yeniden üretildi.
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-save 1/1, s-ui 7/7, s-perf hatasız; s-hero oyun içi görüntülerinde (miğfer yakın çekim, arka, koşu) yeni ayrıntılar görünüyor.
- Bilinen küçük kusur: yandan yakın çekimde boynuz kökü ile alt kenar şeridi arasında yanakta hafif bronz renk izi var (sadeleştirici). Oyun kamerası mesafesinde fark edilmiyor.

### 2026-12-09 (5. çalıştırma) — Özellik 1 bitirildi: yanak renk izi, omuzluk taşması, son gözden geçirme
- Bu dal (`ccr-70a30f22-w5gz6k`) `ccr-70a30f22-j0lk89` (miğfer + pelerin) üstüne kuruldu.
- `ay-kiliccisi/tools/sculpt/models/hero.mjs`:
  - **Yanak bronz izi giderildi:** sadeleştirici yanağı boynuz rozetinden alt kenara uzanan birkaç uzun üçgenle kaplıyor, bronz renk çapraz akıyordu. İki ince plaka kırımı (`cheekRidge` y=1,852 tüm çevrede, `cheekRidge2` y=1,884 yalnızca yanlarda) ve alt kenar şeridinin bittiği yerin hemen önüne dikey plaka sırtı (`rimStop`) eklendi. Yan yakın çekimde iz artık yok; yalnızca şeridin kendisi bronz.
  - **Omuzluk alt şeridi taşması:** en alt plakanın bronz şeridi plakanın yukarısına yayılıyordu; hemen üstüne plaka boncuğu (`pauldronBead`) eklendi, renk şeritte kalıyor.
  - **Sırt plakası:** arka görüntülerde sırt tamamen pelerin + kürk yaka altında; görünmeyen ayrıntıya üçgen harcamamak için bilerek eklenmedi.
  - Model: 26 654 → 26 920 üçgen. `data/models.js` yine 16 model.
- Son gözden geçirme (önden, yandan, arkadan, miğfer yakın çekim, koşu/ağır saldırı/blok pozları): bariz renk taşması ya da deri yırtılması görülmedi → **Özellik 1 tamamlandı** olarak işaretlendi.
- `data/models.js`, `dist/ay-kiliccisi.html`, kök `index.html` yeniden üretildi.
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-save 1/1, s-ui 7/7, s-perf hatasız; s-hero oyun içi görüntüleri (önden, miğfer, koşu, blok) doğru.

### 2026-12-09 (6. çalıştırma) — Özellik 2 başladı: anahtar kareli animasyon klipleri
- Bu dal (`ccr-70a30f22-0wcy7x`) `ccr-70a30f22-w5gz6k` (Özellik 1 bitti) üstüne kuruldu.
- **Yeni `ay-kiliccisi/src/32-anim.js` — klip sistemi:**
  - Klip = poz kanalları (POSE0 adları) üstünde anahtar kare eğrileri `[u, değer]`; Catmull-Rom teğetli kübik Hermite örnekleme; döngülü klipler dikişsiz sarılır, tek seferlikler uçlarda sabitlenir. `animBlend` birden çok klibi ağırlıkla karıştırır.
  - **Hareket harmanlama ağacı:** bekleme / yürüme / koşu / depar. Ağırlıklar hıza göre hedeflenir ve zamanla sönümlenir (çapraz geçiş: bekleme → yürüme ~15 karede). Tüm yürüyüş klipleri aynı ayak temas zamanlamasını kullanır, faz kat edilen yoldan gelir.
  - **Bacaklar eklem açısı olarak değil ayak yolu olarak yazılır:** basışta bilek gövde hızıyla düz geri kayar, salınımda kalkıp öne gider; iki kemikli düzlemsel IK ilk kullanımda bunu uyluk/diz anahtar karelerine çevirir. Kalça yüksekliği ters sarkaç gibi basan bacağa göre sınırlanır; topuk teması ve parmak ucuna kalkma (heel rise) erişimi kısaltır; koşu/deparda iki ayağın da havada olduğu uçuş evresi var (hipY ile).
  - Kollar karşı salınımlı ve biraz gecikmeli, kılıç kolu daha az sallanır; leğen dönmesi/yalpası (`pelY`, `pelZ`) ve göğüs karşı dönmesi; bilek açısı (`LftX/RftX`: topuk vuruşu, parmak itişi).
  - Bekleme klibi (6 sn): nefes, ayaktan ayağa ağırlık aktarma, etrafa bakış, kılıç elinin oturması.
  - **Kombo vuruşları (atk0/atk1/atk2) ve ağır vuruş kliplere taşındı:** hazırlıkta geri çekilme, aynı vuruş penceresi (u .3–.58), vuruştan sonra devam eden savuruş (follow-through) ve toparlanma; ön bacağa yük bindirme, leğen dönmesi.
- `src/30-player-model.js`: yeni kanallar `pelY`, `pelZ`, `LftX`, `RftX`; uyluklar leğen dönmesini telafi ediyor (ayaklar yürüme çizgisinde kalıyor).
- `src/55-player.js`: eski sinüs koşu kodu kaldırıldı; yürüyüş fazı artık klibin döngü uzunluğuna bölünüyor (ayak kayması yok). Çömelme yürüyüşü eskisi gibi.
- **Yeni test `test/s-anim.js` (12/12):** eğri anahtarları, dikişsiz döngü, sol/sağ ayna, hazırlık + follow-through, çapraz geçiş süresi, yürüyüş/koşu/deparda basan ayağın zemindeki yüksekliği, **ayak kayması gövde yolunun %4'ü** (önce el yazımı açılarla %53–135'ti), iskelette ölçülen adım uzunluğu = klip döngüsü (±%8), NaN yok; ekran görüntüleri `test/out/an-*.jpg` (yolda: bekleme, yürüme, koşu, depar, follow-through).
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-ui 7/7, s-save 1/1, s-perf hatasız, s-anim 12/12.

### Not: dallar birleşmiyor
Her zamanlanmış çalıştırma `main`'den yeni bir `ccr-70a30f22-*` dalı açıyor ve hiçbiri `main`'e birleşmedi (~250 dal). Bu yüzden işler birbirinden kopuk: örneğin `x93hif` dalında başka bir kahraman zırhı denemesi, `1f2b8m` (Ak Kurt), `a0h19t` (kaya golemleri), `g9916s`/`8fddrt` (örümcekler), `5stguz` (bataklık hortlakları), `xqy228` (dokunmatik yay nişanı) ayrı ayrı duruyor ve birbirini görmüyor. Kullanıcının hangi dalları `main`'e alacağına karar vermesi gerekiyor; o yapılana kadar her çalıştırma en son dalın üstüne kurulmalı.

## Sıradaki öncelikler
1. **Özellik 2 devam:** kalan durumları kliplere taşı — kaçınma (geri sıçrama + takla), blok/savuşturma (savuşturmada geri tepme), darbe alma (yön bazlı), zıplama (kalkış/tepe/iniş) ve iniş sönümü, koşu saldırısı, yetenekler; çömelerek yürümeyi de ayak yolu + IK ile yap. Durumlar arası geçişi üstel yumuşatma yerine gerçek çapraz geçişe (önceki pozun anlık görüntüsü + süre) çevir.
2. Arazide ayak IK'sı ve dönüşte gövde eğilmesi başka dallarda (`rklo6z`, `hsh6fy`) yapılmıştı; bu zincirde yok — birleştirilince klip sisteminin çıkışına uygulanmalı.
3. Dalların birleştirilmesi kullanıcıya bırakıldı (yukarıdaki not). Birleştirirken `data/models.js` içinde 16 model olduğunu denetle.
4. Özellik 4/5: yaban.html'deki hayvanları ve evcilleştirmeyi Ay Kılıççısı'na taşıma planı.
