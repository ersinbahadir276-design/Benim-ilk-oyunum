# PROGRESS — Ay Kılıççısı: Kara Zırh

Her oturumun başında bu dosyayı oku, kaldığın yerden devam et. Oturum sonunda güncelle.
Teslim edilen oyun: `dist/ay-kiliccisi.html` (tek HTML). Kaynak: `src/` + `data/`, birleştirme `python3 tools/build.py`.
Testler (Playwright + yazılımsal WebGL): `NODE_PATH=$(npm root -g) node test/harness.js test/<senaryo>.js`
- `s-mech.js` → aşama 1 mekanikleri (47 test, `mech-tests.js`)
- `s-loop.js` → aşama 2 oynanış döngüsü (71 test, `loop-tests.js`)
- `s-prsgrip.js` → Yılan Rahibe asası: yere basan dip, iki elle kavrama (9 test)
- `s-footik.js` → eğimde ayak IK (9 test)
- `s-stride.js` → adımda ayak kilidi + klip temposu: basan ayak (topuk ya da parmak) kaymıyor (9 test)
- `s-rigfik.js` → insansı rig'lerde (köylü, muhafız, goblin, iskelet, büyük goblin) eğimde ayak IK (14 test)
- `s-anim.js` → hareket klipleri (45 test)
- `s-veyracloth.js` → Veyra'nın saçı, eteği ve kuyruğu: sarkaç fiziği, rüzgâr, uyluk çarpışması (17 test + vcloth-* görüntüleri)
- `s-bladeclr.js` → büyük kılıcın zemine girmemesi: düz zemin + 0,4 yokuş, kombo A/B/C, koşu saldırısı, ağır saldırı (44 test); `s-bladeshots.js` → bladeclr-on/off görüntüleri
- `s-ui.js`, `s-save.js`, `s-portrait.js`, `s-perf.js` → dokunmatik, kayıt, dikey ekran, performans
- `s-gfx.js` → Ayar: grafik kalitesi, 30 FPS sınırı, FPS göstergesi, kayıttan geri yükleme (8 test)
- `s-p2shots.js`, `s-p2portrait.js` → ekran görüntüleri (`test/out/`)
- `s-undead.js` → iskelet savaşçılar (13 test + yakın çekim)
- `s-wraiths.js` → bataklık hortlakları (16 test; `SHOTS=1` wraith-drift / claw / wail / phase)
- `s-golems.js` → kaya golemleri (19 test; `SHOTS=1` golem-dormant / stand / slam / throw / dead)
- `s-npclock.js` → insansı rig'lerde ayak kilidi: dönüş, kavis, yan adım, itilme (21 test)
Hikâye ve karakterler: `SENARYO.md`. Yayın: claude.ai artifact XSyZ8dWNspYrNFxSMeMqp4 (aynı adrese güncellenir).

## Tasarım kararları (oyun yönetmeni notları)

**Neden 3 saat kalır?** Her bölgenin bir hikâye sebebi, bir mini boss'u, saklı sandıkları ve bir sunağı var.
Oyuncu bir sonraki bölgenin daha tehlikeli olduğunu görür (düşman seviyesi bölgeye bağlı), ama oradaki
ödülü de görür (nadir sandık, efsanevi eşya, yeni yetenek). Ölüm cezası küçük ama hissedilir (altın kesesi
ölünen yerde kalır, geri alınabilir), böylece tekrar denemek ister.

**Çekirdek döngü:** Keşfet (sunak, sandık, iz, olay) → Tehlike (bölge düşmanı, gece yaratığı, elit) →
Savaş (okunur hazırlık, kaçın/blok/savuştur, duruş kırma, İNFAZ) → Ödül (eşya, altın, XP, malzeme) →
Güçlen (seviye, stat, ekipman, yetenek, demirci) → Daha tehlikeli bölge (hikâye kapısı açılır).

**Savaşın kalbi:** Her düşmanın bir *duruş* (denge) çubuğu var. Saldırılar, özellikle ağır saldırı ve
savuşturma, duruşu kırar; kırılan düşman sendeler ve **İNFAZ** ile bitirilir. Zorluk can şişirerek değil,
davranışla gelir: kurt yan yan dolanıp aldatır, goblin kaçıp yardım çağırır, büyük goblin geniş savurur,
boss'lar aşama değiştirir. Alan saldırıları yerde kırmızı halka ile menzilini gösterir. **Öfke** (Berserk)
çubuğu vurdukça ve vuruldukça dolar; dolunca zırh kızarır: daha çok hasar, sendelememe, duruş kırma ×1.5;
bitince 3 sn nefes nefese kalırsın (bedeli var) ve zırh fısıldar (hikâye).

**İlerleme:** Seviye + stat (Güç, Çeviklik, Dayanıklılık), 4 ekipman yuvası (Silah, Zırh, Tılsım, Yüzük),
5 nadirlik (Sıradan, Sağlam, Nadir, Destansı, Efsanevi), 6 isimli efsanevi (boss/sır ödülü, oyun tarzını
değiştirir: kanatma, duruş, ateş izi, savuşturma penceresi, öfke ×2, kor patlaması), demircide +1..+5.
Yetenekler yeni hareketlerdir: Dönen Kesik (Sv.3 / Kül Yele), Savaş Kükremesi (Kırık Diş), Gölge Adımı (Sv.6),
Yer Yaran (Sv.10 / Veyra'nın güveni 40).

**Yapay zekâ:** Her canlı kendi önünü görür (görüş konisi + görüş hattı), grubunu uyarır. Kavgada 4 m
içindekini görmese de duyar. Veyra fayda puanlamasıyla karar verir (iyileştir / kaçın / alev patlaması /
uzak ateş / yakın kesik / yaklaş / takip), konuşur, güveni artar; önünde saldırıya hazırlanan düşmanın
vuruşu ona da değer, yere düşerse ETKİLEŞ ile kaldırılır.

## Yol haritası

### Aşama 1 — tamamlandı
- [x] Dövüş temeli: hafif/ağır/koşu/zıplama saldırısı, 4 yönlü kaçınma, blok + savunma canı + savuşturma
- [x] Kurt atlayışı, ragdoll, parça tutma; goblinler; timsah; sessiz alt etmeler; ejderha deseni
- [x] 2,8 km harita, bölgeler, köy NPC'leri, görüş sistemi, 47 mekanik testi

### Aşama 2 — tamamlandı (oturum 2–3)
- [x] Selene kaldırıldı → Kara Zırhlı kahraman Kael (berserk_armor iskeletinin oranları, model tamamen bize ait)
- [x] Dev kılıç (eşyaya göre boy/renk/ışıma), iki elle ağır vuruşlar
- [x] Ganimet: nadirlik, özellikler, isimli efsaneviler; düşmanlardan ve 39 sandıktan düşer, ışık sütunu, otomatik toplama
- [x] Sistem penceresi 7 sekme: Durum, Envanter (kuşan/parçala), Yetenek, Görev, Harita, Demirci, Ayar (+lisanslar)
- [x] 9 sunak: kontrol noktası, iyileşme, iksir dolumu, düşmanlar geri gelir, hızlı yolculuk; ölünce altın kesesi
- [x] İksir düğmesi (3 şişe, sandık/rahibe ile 6'ya kadar)
- [x] Duruş çubuğu + İNFAZ; Öfke (Berserk) modu
- [x] Hedef kilidi (HEDEF düğmesi)
- [x] Bölge seviyeleri (krallık 1 … ejder yuvası 18)
- [x] Yetenek düğmesi + 4 yetenek
- [x] Mini boss: Alfa Kurt «Kül Yele» (uluma → sürü), Goblin Şefi «Kırık Diş» (3 saldırı, yere vurma halkası, boru → kamp)
- [x] Manhwa panelli hikâye: önsöz, 1. ve 2. bölüm, kafesler, prenses (seçim), Kül Yele ve ejderha sonu
- [x] Veyra (boynuzlu iblis kız): kendi modelimiz, yoldaş yapay zekâsı, serbest bırak / öldür seçimi
- [x] Ana görev zinciri (10 adım) + köyde görev veren NPC'ler (Doran, Hask, Lena, Mira) + 2 yan görev
      (Lena: 3 kurt postu → kurt postu zırh; Mira: Ustanın Mirası, 3 mühür → «Aldren'in Yemini»)

### Aşama 2.5 — görsel kalite (oturum 4, kullanıcı: "modeller silindir olmasın, Play Store kalitesi")
Yöntem: `tools/sculpt/` — modeller işaretli uzaklık (SDF) "kili" ile heykel gibi yapılır: elipsoid/koni/kutu/kabuk,
yumuşak birleşim, kesme düzlemleri, gürültü ile kürk/kumaş. Voksel ızgara (5 mm) → yüzey ağları → yüzeye izdüşüm →
meshoptimizer sadeleştirme (~20k üçgen) → köşe başına: SDF normali, malzeme rengi + gürültü + kenar aşınması +
oyuk kiri + gömülü gölge (AO), malzeme kanalı (parlaklık, metal, ışıma, renklenebilir), 4 kemik ağırlığı.
Çıktı: `data/models.js` (gzip+base64), oyunda `decodeModels()` (10-engine.js) açar → `MODEL[ad]`.
Çalıştırma: `cd tools/sculpt && npm install` (bir kez), sonra `node --max-old-space-size=6000 tools/sculpt/build.mjs [ad]`.
İskeletler: `test/s-skel.js` oyundan `tools/sculpt/skeletons.json` üretir. İnceleme: `node test/view.js <ad> <çıktı>`.
Motor: 4 ağırlıklı GPU deri (aJ/aK vec4), malzeme kanalı aM, `obj({pbr:1})` → yeni ışık (gök/zemin ortamı,
metal parlaması, yansıma, ışıma `ob.em`, metal renklendirme `ob.tintM`).
- [x] Model hattı + görüntüleyici
- [x] Kahraman Kael heykel modeli oyunda (CPU deri, 58 kemik, ~21k üçgen)
- [x] İnsan türleri (köylü ×2, tüccar, muhafız, Doran, Hask, Lena, Mira): `lib/humanoid.mjs` + `models/*.mjs`,
      A-duruş bağlama (omuz rZ ±.55, kalça rZ ±.06 = oyundaki HBIND; rigDraw sonrası kemik = W·Bind⁻¹, `bindInv/applyBinv`).
      Yüzler boyalı doku (`FACES` + `faceTex` 45-rig.js), önden izdüşüm UV + maske (aW kanalı) — gözler üçgen sayısından bağımsız keskin.
- [x] Goblin, büyük goblin (şef aynı model + renk), Şeytan Kral (boynuz taç, yanan gözler, dikenli omuz, pelerin, kuyruk)
- [x] Kurt: tek deri, 12 kemik (drawWolves parça matrisleri × T(-bind)); 13 çizim yerine 1
- [x] Veyra (20 kemik: saç, etek ön/arka, kuyruk, saç2; kızıl göz, yarık göz bebeği, diş), timsah (16 kemik)
- [x] Kılıç heykeli (siper, oluk, mücevher, sargı); boy/genişlik eşyaya göre, bıçak rengi `tintM`
- [x] 30 m ötesinde dış çizgi çizilmiyor (telefon performansı)
- [x] Şeytan Kral = kadın hükümdar. Kullanıcı isteği: elf modelinin kendisi (body_base_low_poly_elf, Yamato, CC BY 4.0) + sadece boynuz, saç, sade elbise; normal boy (KING.sc=1).
      `tools/sculpt/import_elf.mjs <elf.glb>` eklemleri ölçer, 16 kemiğe oturtur, cache/king.bin + king_rig.json yazar (K ve BINDS.king oyuna elle kopyalandı).
- [x] Zırh yeniden tasarımı ana hatta (rutin 12): ışıyan göz yarıklı miğfer, V-gövde, göğüs plakaları + bronz omurga + hilal arması, perçinli bel plakaları, kızıl önlük, iki plakalı kol zırhı, şişkin ön kol zırhı, eklemli uyluk zırhı. Kalan: omuzluklar, parmaklı eldiven, LOD.
- [ ] Sıradaki (kullanıcı istedi): Arknights tarzı kız (Kawaiope iskeleti); köylüleri yeni iskelet/görünüşe geçir; kurtları wolf_puppy iskeletine geçir
- [x] Oturum 5: kurtlar sersemletme kilidine girmiyor (saldırırken vurulsa da sürdürür, 2. vuruşta geri sıçrayıp karşı saldırı); ok sistemi (59-arrows.js): goblin okçular (her kampta 1 + yol devriyelerinde 2), kahramanın yayı (YAY / B), 3 yol devriyesi köy yakınında; kraliçe saçı/perçemi/yüzü (manhwa göz, kaş, burun, ağız)
- [x] Oturum 6 (Master Directive, ANALIZ.md; tema kara fantezi KALIYOR, savaş Ghost of Tsushima/Sekiro tarzı): AŞAMA 1 başladı — 51-stances.js: 4 duruş (Taş başlangıç; Rüzgâr 5 kurt; Ay Kül Yele; Su Kırık Diş), duruş avantajı (hasar ×1.25, denge ×1.8), kusursuz kaçınma (0.2 sn pencere → yavaş çekim + karşı saldırı ×1.8; ileri kaçınma = KARŞILAMA), zincir savuşturma, saldırı iptali, iksir bitince 40 öfke ile iyileşme. Hata: kurt yakalamışken vurulma, ok itmesi. Kraliçe: kullanıcının saç GLB'si (import_hair.py), etek kaldırıldı. Test: s-stance.js 11/11.
- [x] Otomatik tur 3 (2026-11-25): ileri kaçınma Quaternius `Roll` klibiyle (ayrıntı kök PROGRESS.md).
- [x] Otomatik tur 4 (2026-11-25): hafif kombo Quaternius `Sword_Regular_A/B/C` klipleriyle (bacak, kalça, gövde ve kılıç kolu; ayrıntı kök PROGRESS.md).
- [x] Otomatik tur 5 (2026-11-25): ölüm Quaternius `Death01` klibiyle (sırt üstü düşüş, ragdoll eğimi yok; ayrıntı kök PROGRESS.md).
- [x] Oturum 45 (zamanlanmış): kurtlar geyik avlar (49d-hunt.js): sinsi yaklaşma, sürü hücumu, leş, beslenme; geyikler kurtlardan da kaçar; Kael leşten 2 et alır. s-hunt 17/17.
- [x] Oturum 46 (zamanlanmış): Kael geyik avlar (49e-deerhunt.js): YAY önde düşman yoksa geyiği hedefler (koşana öncü), ok/kılıç geyiğe işler; fark etmemiş geyiğe ×3 (GİZLİ), baş ×1,5; yaralı geyik %80 hızla kaçar, kanar (kan izi), düşer; leşten et (dişi 2, erkek 3) + geyik postu; tüccar postu 8 altına alır. s-deerhunt 18/18.
- [x] Oturum 7: suikast (△ arkadan, 51-stances.js), okçu isabeti insan gibi, PlayStation düğme düzeni (□ hafif, △ ağır, ✕ zıpla, ○ kaçın, L1 blok, R1 etkileş, R2 duruş, L2 yay). Su hatası: kıyı setleri (hRaw) + su diskleri küçültüldü. Hikâye (kullanıcı isteği): Kael sıradan maceracı, Şeytan Kraliçe ile kişisel bağı yok, 'son şövalye' değil. DÜNYA 1 (21-scenery.js): kamerayı izleyen karlı dağ halkaları, 1500 kaya, 5200 çalı (ağaç parçalarında k=6), 6 çitli tarla + saman, yel değirmeni (dönen kanat), nehir başında şelale. Site: kök index.html = oyun (dist kopyası), eski oyun yaban.html; main'e PR.
- [x] Oturum 8 (zamanlanmış görev): ayak IK (32-footik.js) — eğimde ayaklar zemine basıyor, kalça alçak ayağa iniyor, taban eğime yatıyor; havada/yerde yatarken/yüzerken kapanıyor. armIK → genel limbIK. Test: s-footik.js 9/9 (IK kapalı ±7 cm → açık 1 mm).
- [x] Oturum 9 (zamanlanmış görev): adım kilidi. Yürüyüşte uyluk artık sinüs değil: basma evresinde doğrusal ve hıza eşli süpürüyor (adım boyu = π / faz hızı), salınım dizi istenen yerden yüksekliğe göre analitik çözülüyor, arka ayak topuğunu kaldırıp parmak ucunda dönüyor (heelB, 30-player-model.js). Yürüyüş oturunca poz süzgeci atlanıyor (gecikme 0,35 rad'dı). 32-footik.js: yere değen ayak dünyada sabitleniyor (yavaşlayınca), hâlâ hızla süpüren ayağa birkaç cm açıklık veriliyor, yeniden basışta sıçrama yok. Kayma (m / yürünen m): yürüyüş 0,93 → 0,074, koşu 0,90 → 0,032. GAIT.lin=0 / FIK.lock=0 eski davranış.
- [x] Oturum 8b (zamanlanmış tur, 2026-11-17): **iskelet savaşçılar** (46b-skeletons.js + models/skeleton.mjs heykeli, 9,3k üçgen, ruh ateşi gözler, paslı kılıç). 3 harabede 15 tane; gündüz gömülü, gece topraktan kalkar; sıradan öldürücü vuruşta kemikler dağılır ve 3,2 sn sonra yarım canla yeniden birleşir; ağır/zıplama/yetenek/İNFAZ/suikast kesin bitirir; ölenler o gece dinlenir, şafakta toprağa dönerler. bigGoblin heykeli models.js'e geri kondu (eksikti). Test: s-undead.js 13/13.
- [x] Oturum 10 (zamanlanmış görev): iki paralel dal birleşti (adım kilidi + iskelet okçular). Tüm insansı rig'lere arazi ayak IK'sı (45-rig.js `rigFootIK`): tek ek FK geçişi, kalça alçak ayağa iner, kalça düzleminde analitik iki kemikli çözüm, taban bakış yönündeki eğime yatar (≤0,35 rad). Goblin, büyük goblin, iskelet, köylü, tüccar, muhafız, Veyra. 45 m içinde; yatarken/ölüyken/kalkarken kapalı. Eğimde hata: köylü 4 cm → 1 mm, büyük goblin 10,5 cm → 1 mm. RFIK.on=0 eski davranış. Test: s-rigfik.js 14/14.
- [x] Oturum 8 (zamanlanmış tur 1): gerçek hareket klipleri. tools/anim/import_clips.mjs → data/anims.js (Quaternius CC0: bekle, yürü, koş, depar, çömel-bekle, çömel-yürü), 32-anim.js klip katmanı (hıza göre harmanlama, ortak adım fazı, kılıç kolu prosedürel, ayak zemine oturtma), s-anim.js 11/11. Sıradaki: kılıç/takla/zıplama/ölüm klipleri, ayak IK'sı.
- [x] Oturum 9 (zamanlanmış tur 2): eylem klipleri — Jump_Start/Jump_Loop/Jump_Land/Hit_Chest; 32-anim.js normalize zamanlı tek seferlik klipler (zıplama, iniş, darbe) + eylem kliplerine çapraz geçiş; s-anim.js 19/19. Sıradaki: kılıç saldırısı alt gövdesi, takla, ölüm.
- [x] Zamanlanmış tur (2026-11-25, dal `ccr-70a30f22-l05675`): iki animasyon hattı birleşti — klip katmanı (32-anim.js, tur 1–5) + ayak IK/adım kilidi/hayvan IK'ları (32-footik.js, 45/40/48/49). Klipler eskiden yerde ayağı 3–7 m/s geriye kaydırıyordu (Quaternius 'Jog' Kael'de ~7 m/s, 'Sprint' ~10 m/s süpürüyor, oyun 3,7/6,6 m/s); artık yerde basan ayak varken faz o ayağın süpürmesine göre ilerliyor (`clipStrides`, `CLIP.sweep`), ayak kilidi topuk/parmak temas noktasını tutuyor. Kayma m/m: 3,7 m/s 0,82 → 0,012; 6,6 m/s 0,61 → 0,014. Ayrıntı: kök PROGRESS.md.
- [x] Oturum 13 (zamanlanmış): kahraman eldiveni artık eklemli — her parmak boğumu kendi kemiğinde ayrı parça (deri iç, çelik lam, boğum çıkıntısı, kısa pençe), parmaklar arası ≈4 mm boşluk; omuzluklar yeniden: kapalı kubbe + orta sırt, kıvrık kenarlı 3 lam (sonuncusu bronz), boyun siperi, tek küçük diken. 20 950 üçgen. Ayrıntı: kök PROGRESS.md.
- [x] Oturum (zamanlanmış tur 18): ejderha adım kilidi — yürüyüş klibi hızı gerçek yer hızına eşlenir, basan ayak/el dünyada sabitlenir (dLimbIK), yakında `stand` + dönerken yeniden adım; kayma 0,10 → 0,001 m/m. Test: s-dragonstride.js 12/12.
- [x] Zamanlanmış tur 42 (2026-12-02, dal `ccr-70a30f22-cgrdxm`): **tilki evcilleştirme + tilki yoldaş** (49b-foxes.js `FTAME`). EĞİL + ETKİLEŞ: diz çöküp yere çiğ et bırakır (eğik kalır); 7 m geri çekilince tilki sokulur, başı eğik yer (+%50 güven, güven ürkme mesafesini küçültür); 2 yem → evcil (+40 XP, «Yoldaş» görevi). Kılıç savurması yabani tilkiyi ciyaklatıp kaçırır, güveni sıfırlar (hasar yok). Yoldaş tilki Kael'in yanında yürür/koşar, Kael 2,5 sn durunca 45 m içindeki en yakın açılmamış sandığı koklayıp yanına koşar ve havlar; kayıtta `SYS.foxes`. Test: s-foxtame 11/11.
- [x] Zamanlanmış tur 43 (2026-12-02, dal `ccr-70a30f22-0ryfqw`): **tilki gözcülüğü** (49b-foxes.js `FWARN`). Evcil tilki Kael'i fark etmemiş en yakın düşmanı (32 m, eğilirken 40 m) gösterir: durur, ona döner, başını eğip hırlar, notta tür ve yön («önünde bir goblin var»), düşmanın üstünde altın «!» (fark edince kalkar); aynı düşmanı 90 sn içinde tekrar göstermez. Kavgada (16 m içinde uyanık düşman) Kael'in karşı tarafında ~8 m geride saklanır, 7 m'ye gelen düşmandan kaçar, kavga bitince 3 sn sonra döner. Test: s-foxscout 12/12.
- [x] Oturum 68 (zamanlanmış): yay sol kalçada asılı (49p-bowhip.js): ilk atışta kılıç sırta girerken sol el yayı kabzasından alır, atışlar arasında elde alçak hazır duruşta tutar, kılıç çekilince kalçaya geri koyar; s-bowhip 16/16
- [x] Oturum 69 (zamanlanmış): hata düzeltmesi — ilk kınlamadan sonra sağ köprücük kemiği 27° kalkık kalıyordu (omuz silkme hiç geri alınmıyordu); artık her kare geri alınır, SHEA.shrugK=1.7 ile el yine hedefe ulaşır; s-shrug 9/9, s-sheathe 20/20
- [ ] DÜNYA DİREKTİFİ sırası (kullanıcı): 2) harita/bölge genişletme (karlı dağ bölgesi, liman, kasaba; WS büyütmek gerek) 3) yaşayan köyler/NPC rutinleri, han, pazar 4) Maceracılar Loncası: kayıt, rütbe F→S, görev panosu 5) AYRI zindan haritaları (çok katlı, tuzak, bulmaca) 6) zindan yaratıkları (iskelet, örümcek, golem, lanetli şövalye…) 7) ekipman türleri + Mitik nadirlik 8) görev/gizem 9) ilişki altyapısı (kişilik, hafıza, güven) 10) optimizasyon. Krallık büyütülecek (referans: katmanlı şehir + saray).
- [ ] AŞAMA 1 kalan: oyuncu denge çubuğunu 'Denge' olarak göster, duruşlara özgü pozlar (hamle/saplama), kombo bitirici efektleri, yönlü saldırı; AŞAMA 2: kalkanlı/mızraklı/suikastçı/elit düşmanlar, boss girişleri
- [ ] SIRADAKİ (kullanıcı istedi): haritayı büyüt + farklı bölgeler; mağara; büyük zindan + uzun zindan kulesi (katlar, boss); daha çok yaratık türü ve olay (manhwa RPG: iskelet, hortlak, örümcek, golem, gece baskını)
- [ ] Dünya: ağaç, kaya, ev, kale (hâlâ eski düşük poligon) — sıradaki iş
- [x] Oturum 10 (zamanlanmış 4): kurtlar eğimde — gövde zemine göre eğilir, gerekirse çöker, her pati kendi altındaki zemine basar (WFIK, 40-wolves.js; s-wolfik.js 11/11)
- [x] Oturum 12 (zamanlanmış 6): kurt pati kilidi — yürüyüş/koşu artık sinüs değil: pati görev oranı kadar yerde kalır ve gövdenin aldığı yol kadar doğrusal süpürülür; değdiği nokta dünyada sabitlenir (dönüş, yan yan dolanma, hız değişimi), bacak gerilirse yumuşakça bırakılır. Adım hareket yönünü izler (çemberde yan adım, kalçadan yuvarlanma). Kayma (m / m): yürüyüş 0,34 → 0,05, koşu 0,18 → 0,03, dönüş 0,37 → 0,06, yan adım 0,57 → 0,05. WFIK.lock=0 eski davranış. Test: s-wolfstride.js 10/10.
- [x] Oturum 14 (zamanlanmış 8, 2026-11-30): insansı rig'lerde adım yürüyüşü (45-rig.js `RGAIT`, `strideGait`, `rigStep`) — köylü, muhafız, tüccar, goblin, büyük goblin, iskelet, Veyra. Faz alınan yolla ilerler, ayak görev oranı kadar yerde kalır ve gövdenin aldığı yol kadar süpürülür, bacak analitik çözülür, kalça basan ayağın yere yetişeceği kadar iner. Düz yolda kayma ~0 m/m, basan ayak ±0 cm (s-npcstride.js 17/17). `RGAIT.on=0` eski sinüs yürüyüşü.
- [x] Oturum 13 (zamanlanmış 9): insansı rig'lerde dünya uzayında ayak kilidi (RLOCK, 45-rig.js): basan ayak yerinde dönüşte, kavisli yürüyüşte, yan yan dolanmada ve itilmede yerinde kalır; sapma 0,2 m / 0,5 rad'ı geçince tek ayakla hızlı yeniden adım (0,22 sn, 8 cm kalkış). Bacak kalçada yana da açılıyor (hz), uzak ayak için kalça iner. Kayma: yerinde dönüş 0,13–0,21 m/rad → 0, goblin dolanma 1,42 m/m → 0. RLOCK.on=0 eski davranış. Test: s-npclock.js 21/21.
- [x] Oturum 48 (zamanlanmış): kilitli tam yana koşuda burulma anatomik bölündü — kalça 37° → 53°, uyluk yuvada 56° → 40°, karşı burulma 3 omurga eklemine (en çok 37° → 26–27°); göğüs/kılıç aynı. STRAFE.thMax/spr; test s-sidetwist.js 12/12.
- [ ] Uzak mesafe LOD (ikinci, daha az üçgenli model) — köy kalabalığında gerekirse
- [ ] Şeytan Kral'ın kolları ince; aşama 3 boss dövüşünde iyileştirilecek

- [x] Tur 38 (zamanlanmış, 2026-12-02): yavaş yana adımda ağırlık aktarımı — salınımda kalça basan ayağın üstüne kayar (en çok 5 cm), göğüs ters yöne hafif eğilir; s-sidestep 17/17.
- [x] Zamanlanmış tur 70 (2026-12-08): iskelet denetimi (s-boneleak 19/19): sağ köprücük kemiği kılıç kliplerinden (kombo, koşu saldırısı, diz çökme) sonra 20–28° dönük kalıyordu; artık applyPose her kare onu varsayılana kurar (SKB, 30-player-model.js). Ağır vuruşun çarpma tutuşu bıçağı zeminin 1,7 cm altına koymuyor (BIMP.lead). Ayrıntı: kök PROGRESS.md.
### Aşama 3 — sonraki oturumlar (öncelik sırası)
- [ ] Şeytan Kral Azgal: savaşılabilir model (aldrich iskelet oranları), Kül Kale bölgesi, 3 aşamalı final
- [ ] Ejderha 2. aşama (öfkeli) + Kül Kanat sonrası manhwa
- [ ] Yılan Rahibe boss'u (gwyndolin iskeleti), bataklık tapınağı zindanı
- [ ] Gece yaratıkları (hortlak/iskelet), rastgele olaylar (pusu, kervan, kayıp çocuk) — nadir yaratık Ak Kurt YAPILDI (tur 75, `49s-whitewolf.js`)
- [ ] Gizli zincirler: Soluk Avcı (SENARYO.md); Ak Kurt'un kendisi tur 75'te: gece Kara Orman'da, ürkek, meydan okur, %25'te boyun eğer, et ile tam güçte evcilleşir, kaydedilir (eksik: dolunay evresi, hikâye paneli)
- [ ] Veyra'yı öldürme yolunun devamı (Hırlayan konuşmaları, farklı son)
- [ ] Set bonusları, evcil yaratık güçlendirme ağacı
- [ ] Mağaralar (gizli geçitler)
- [ ] Veyra yüzü: şimdiki doku düz; daha ifadeli yüz ve göz animasyonu
- [ ] Kamera ağaç tacının içine girince saydamlaştırma

- [x] Zamanlanmış çalıştırma (2026-11-17): iskelet okçular (harabe başına 2, ruh oku), kemik takırtısı sesi. Ayrıntı: kök PROGRESS.md.

- [x] Zamanlanmış tur 10: kahramanın ayakları yerinde dönerken, savunup yan adım atarken ve ağır saldırı yüklerken yerde kalıyor (PLANT, 32-footik.js; basan ayak dünyadaki yönünü korur); çömelerek yürüme adımı yeniden yazıldı (CGAIT, iki kemikli IK, adım boyu gövdenin aldığı yola eşit). Kayma: dönüş 0,28→0,02 m/rad, çömelme 0,99→0,08 m/m, savunma yan adımı 1,0→0,09 m/m. Test s-turnlock.js 11/11.

- [x] Oturum 11 (zamanlanmış): IK/ayak kilidi hattı (run 1–10) ile hareket klibi hattı (Quaternius, koşu saldırısı dahil) tek dalda birleşti (`ccr-70a30f22-ygwg42`). Çömelerek yürüme artık gerçek klip + temas tabanlı ayak kilidi (kayma 0,36 → 0,012 m/m); prosedürel çömelme `CRG.on=1` ile geri gelir. s-turnlock 11/11, s-anim 50/50, s-loop 71/71, s-mech 47/47.

- [x] Oturum 14 (zamanlanmış): kahraman için LOD — aynı heykel 7,9k üçgen (`tools/sculpt/models/heroLod.mjs`); 14 m ötesinde veya kalite kademesi ≥ 2 iken çizilir, yalnızca çizilen ağ CPU'da derilenir (`HLOD`, `heroLod` 31-hero.js). Test `s-herolod.js` 11/11.

- [x] Tur 15 (zamanlanmış): yönlü vuruş tepkileri ana hatta — kahraman (öndense Hit_Chest klibi, yandan/arkadan prosedürel sarsılma + klip üstüne eklemeli irkilme), goblin, iskelet, kurt (WREACT), timsah (CREACT). Testler: s-hitreact 12, s-wolfreact 11, s-crocreact 13.

- [x] Tur 19 (zamanlanmış): Kael'in pelerini artık hareket ediyor (`src/33-cape.js`). Heykel pelerini CapeA/B/C kemiklerine bağlıydı ama hiçbir kod bu kemikleri döndürmüyordu. Her kemik sönümlü yay: hız, ivme, düşüş, yan adım, dönüş; gövde/kalça/uyluk/diz/baldır/topuğa çarpışma sınırı. Eski `-axnkbd` dalından ana hatta taşındı (o dalın ayak IK'sı burada zaten var). `CAPE.on=false` eski katı pelerin. Test `s-cape.js` 11/11.

- [x] Tur 23 (zamanlanmış, 2026-12-01): hedef kilidinde yan/geri adım (`STRAFE`, 32-anim.js). Kilit açıkken (depar ve eğilme dışında) Kael hedefe bakar, joystick yönünde yürür: yana 2,2 m/s, geri 1,5 m/s, savunma kolları kalkık. Klip paketlerinde yan/geri yürüyüş klibi yok; ileri yürüyüş/koşu kullanılır: alt gövde gidiş yönüne döner (kalça %40, kalan uyluklarda), omurga kalça dönüşünü geri alır (göğüs, kol, kılıç hedefe dönük), geri giderken döngü ters oynar. Basan ayak kayması yana 0,60 → 0,02 m/m. `STRAFE.on=0` eski serbest koşu. Test: s-strafe.js 18/18.

- [x] Tur 62: kayıt hatası düzeltildi (load() yalnızca varsayılan anahtarları geri yüklüyordu: envanter, görevler, iksirler her yeniden yüklemede siliniyordu; s-savefull 6/6). Avcı Lena geyik postundan av takımı diker: Av Torbası (2), Avcı Pelerini (3), Geyik Derisi Sadak (4) — 49k-hidecraft.js, s-hidecraft 12/12.

- [x] Oturum 65 (zamanlanmış): yay çekişi (49m-bowdraw.js) — oktan sadaktan (ya da omuz üstünden) alınır, kirişe takılır, yüze çekilir, gövde yana döner, kiriş hareketli, ok çekili ucundan fırlar; s-bowdraw 13/13. Ayrıntı: kök PROGRESS.md.

- [x] Tur 81: dev örümceklere yönlü vuruş tepkisi (önden başı kalkar, arkadan eğilir, yandan yuvarlanır; ön bacaklar korunur, saldırgana döner) — s-spiderreact 16/16

## Bilinen sorunlar / test edilemeyenler
- Gerçek Android cihazda dokunma, titreşim ve gerçek GPU performansı test edilemedi (yazılımsal WebGL ile ölçüldü).
- Ses yalnızca kodla üretiliyor (WebAudio); kulakla dinlenemedi.
- Manhwa panelleri oyun motoruyla çizilir; ilk açılışta 1–2 sn "Sahne çiziliyor…" görünür.
- Eğimli zeminde büyük tehlike halkası yer yer zemine gömülebilir.

## Modeller (yalnızca iskelet oranları alındı)
| Kaynak dosya | Kullanım | Durum |
| --- | --- | --- |
| berserk_armor.glb (Angy97, CC BY 4.0) | Kahramanın iskelet oranları | iskelet var (83 kemik) |
| kawaiope.glb (chained_tan, CC BY 4.0) | Veyra'nın iskelet oranları + saç/etek/pelerin kemikleri | iskelet var (92) |
| aldrich_devourer_of_gods.glb (9S, CC BY 4.0) | Şeytan Kral oranları (kuyruk zinciri) | iskelet var (166) |
| dark_sun_gwyndolin.glb (9S, CC BY 4.0) | Yılan Rahibe (yılan kuyruk zincirleri) — aşama 3 | iskelet var (545) |
| arknights_endfield_-laevatain-.glb | — | iskelet yok; Veyra kendi tasarımımız |
| body_base_low_poly_elf.glb | — | iskelet yok |
| momonga_ainz_ooal_gown.glb (CC BY-NC) | — | iskelet yok |
| mita_miside_free.glb (CC BY-NC-ND) | kullanılmıyor | iskelet yok, değiştirme yasak |
| tarisland dragon (yeni zip) | aynı ejderha | önceki dosyayla birebir aynı |

## Oturum günlüğü
- Tur 21 (zamanlanmış): sandık kapağı ve kurt besleme artık el değdiği karede (diz çökme klibinin uzanma anı) gerçekleşiyor; kaçınmayla kesilirse sandık kapalı kalır, et harcanmaz. `startUse(k,face,stand,fx)`, `useBusy()`. s-use 25/25.
- Zamanlanmış tur 16: yönlü vuruş tepkisi ejderhaya (boyun/kuyruk yayları, kanat açılması; DREACT, s-dragonreact 13/13) ve Veyra'ya (sendeleme kayması, geri tepme, ayak yeniden basışı; vHit/VREACT, s-veyrareact 10/10) eklendi. Ayrıntı: kök PROGRESS.md.
- Oturum 2: tasarım belgesi, PROGRESS.md, SENARYO.md; Kara Zırh kahramanı; ganimet, sunak, sandık, duruş/İNFAZ,
  öfke, yetenekler, hedef kilidi, bölge seviyeleri, bosslar, Veyra, hikâye modülleri yazıldı.
- Oturum 4: kullanıcı modelleri çok kötü buldu → SDF heykel hattı; kahraman, 8 insan, goblinler, kurt, Veyra, timsah, Şeytan Kral, kılıç yeniden yapıldı; yeni ışık.
- Oturum 26 (zamanlanmış, 2026-12-01): zemine oturan duruş — savunma duruşunda arka ayak 6 cm, blokta 10 cm havadaydı. Duran kahramanın kilitli ayakları ölçülen temas boşluğu kadar indirilir (GSNAP, 32-footik.js; eğimde de, taban klip yönünde, arka ayak parmak ucunda). Bacak yetmezse kalça en çok 10 cm iner (blokta 9 cm). Yeni test s-guardfoot.js 12/12; GSNAP.on=0 eskisi. Ayrıntı kök PROGRESS.md.
- Oturum 27 (zamanlanmış, 2026-12-01): pelerin rüzgârda + kılıç çarpışması — dünya rüzgârı (WIND/windAt, çimenle aynı eksen ve esinti dalgası, dağda ve ejder yuvasında daha sert); pelerin vücuda göre bağıl havaya tepki verir (karşıdan kalkar, arkadan bacaklara yatar, yandan savrulur, etek dalgalanır). Büyük kılıç artık pelerinin içinden geçmiyor (hafif kombo B'nin hazırlığı: 3 yönde 14 kare → 0): 3B kumaş tabakasına karşı kılıç noktaları; önce yana savurma, sonra eğim, en son kılıcın arkasına geçme. WIND.on=0 / CAPE.blade=0 eskisi. Test `s-capewind.js` 16/16; blok pozu gözle bakıldı (`s-blockshots.js`), değişiklik gerekmedi. Ayrıntı kök PROGRESS.md.
- Oturum 24 (zamanlanmış, 2026-12-01): kalkış ve duruş — yürüyüş artık yürüme döngüsünün geçiş pozundan, yumuşatılmış hızla (0,13 sn) karışarak başlar; kalkışta salınan ayak kilitlenmez, basan ayak daha uzun tutulur, diz yana kaçmaz; kilitli ayak kendi altındaki zemine basar (pinH); durmada adım kilidi → yerinde kilit devri ayağın çizildiği yerden. En kötü kalkış sıçraması koşuda 31 → 15 cm, savunmadan koşuda 36 → 19 cm. Yeni test s-startwalk 8/8 (SSTART.on=0 eskisi).
- Oturum 22 (zamanlanmış, 2026-12-01): savaşa hazır duruş — yakında uyanık düşman, hedef kilidi ya da dövüşten sonraki 4 sn: Sword_Idle bacakları (dizler bükük, kalça 8 cm alçak; üst gövde Idle_Loop'tan, yeni alt gövde maskesi CLIP_UP) + iki elle orta duruş (CBT_GUARD, sayısal uydurma). Yürürken korunur, koşuda iner, çömelince kalkar; CBT.on=0 eski davranış. Test `s-cbt.js` 17/17. Ayrıntı kök PROGRESS.md.
- Oturum 20 (zamanlanmış, 2026-12-01): etkileşim klipleri — sandık/sunak/kurt besleme = diz çökme (PickUp_Kneeling), köylüyle konuşma = uzanma (Interact); yeni `use` durumu, hedefe dönüp yaklaşma, kaçın/blok/zıpla ile kesme; selamda kılıç ucu aşağıda. Test `s-use.js` 17/17. Ayrıntı kök PROGRESS.md.
- Oturum 3: hepsi birleştirildi ve test edildi. Yeni düğmeler (İKSİR, YETENEK, HEDEF, ÖFKE) + yatay/dikey yerleşim,
  öfke çubuğu, boss adı + duruş çubuğu, hızlı yolculuk, manhwa görünümü (sabit oranlı paneller, sıra kuyruğu),
  görev pusulası, yeni sesler. Düzeltilenler: açılış sırası (Veyra/hikâye), kese ve mühür toplama artık oyun
  adımında, kavgada 4 m algı, Veyra'ya düşman vuruşu, Kırık Diş yere vurma halkası. s-loop.js 71/71.
- Oturum 29 (zamanlanmış, 2026-12-01): Veyra'nın saçı, saç ucu, ön/arka etek ve kuyruğu artık sönümlü sarkaç (57b-veyracloth.js, VCLOTH): gövde ivmesi, dönüş, dünya rüzgârı; hedefler dünya ekseninde (eğilince saç sarkar); ön etek kalkan uyluğun üstüne yatar (eskiden uyluğun içine giriyordu, −17 cm → +6,5 cm). Oyun saatiyle (VCLOTH.acc) adımlanır, duraklatmada savrulmaz. VCLOTH.on=0 eski sinüs. Test: s-veyracloth.js 17/17.
- Oturum 30 (zamanlanmış, 2026-12-01): büyük kılıç artık zemine girmiyor (32b-bladeclr.js, BCLR): ayak IK'sından sonra bıçak ucu ve 3/4 noktası zemine 10 cm'den (ağır/zıplama saldırısında 3 cm) yakınsa önce bilek döner (el yolu ve vuruş karesi aynı kalır), yetmezse göğüs geriye yaslanır. Önce/sonra: 0,4 yokuşta kombo B −57 → +10 cm, kombo C −43 → +10 cm, ağır saldırı −55 → +2 cm; düz zeminde koşu saldırısı 6 → 10 cm, ağır saldırı −8 → +3 cm. Bilinen sınır: dik yokuşta ağır saldırının çarpma karesinde uç bir karede ~2 m atlıyor (çarpınca sekme gerekir). s-ui ZIPLA hatası (kurt sürüsü kahramanı yere seriyordu) düzeltildi: dokunmatik testler köy noktasında.
- Oturum 31 (zamanlanmış, 2026-12-01): ağır saldırı artık zemine çarpınca duruyor (32c-bladeimp.js, BIMP): inişte bıçak zemine 3 cm yaklaştığı karede kol/bilek/göğüs/kalça/öndeki bacak kesişme pozunda tutulur, ileri hamle durur, 0,22 rad geri sekme, toz + kıvılcım, küçük sarsıntı ve gümbürtü. Vuruş karesi ve hasar aynı. Çarpmadan sonra ham bıçak: düz −7,5 → +1,6 cm, 0,4 yokuş −32 → −2 cm; dik yokuştaki 1,8 m uç sıçraması 0,74 m'ye indi. BIMP.on=0 eski tam savuruş. Test: s-bladeimp.js 19/19.
- Oturum 32 (zamanlanmış, 2026-12-01): zıplama saldırısı ve Yer Yaran inişle eş zamanlı iniyor (32d-airstrike.js, ASTR): iniş süresi tahmini (landIn) ile aşağı vuruş ayakla birlikte zemine değer, sekme + toz, sonra korumaya kalkış; inişteki uç sıçraması 1,2 → 0,43 m ve 2,6 → 0,68 m. Test s-airstrike.js 36/36 (+ s-airstrikeshots).
- Oturum 33 (zamanlanmış, 2026-12-01): süper zırhlı düşmanlar (büyük goblin, Kırık Diş) hafif vuruşta artık irkiliyor (46-goblins.js, GFLINCH): eylemleri (kovalama, saldırı, boru) sürüyor, yalnızca gövde/baş itiş yönüne eğiliyor. Kül Yele uluma sırasında vurulunca uluma artık kesilmiyor, sürüyü yine çağırıyor. s-bossreact 21/21.
- Oturum 34 (zamanlanmış, 2026-12-02): Ay duruşunun ağır saldırısı artık gerçek bir dönen kesik (32e-moonspin.js, MSPIN): kılıç kalça hizasında arkaya çekilir, dönüşte bel hizasında yana uzanır, Kael sol ayağının üstünde döner (pivot ayağı kayması 0,78 → 0,009 m), her düşman bıçak ona ulaştığı karede vurulur (eskiden hepsi aynı karede). s-moonspin.js 8/8 (+ s-moonshots).
- Oturum 35 (zamanlanmış, 2026-12-02): NPC'lerin basan ayağı dünya yönünü koruyor (45-rig.js, RLOCK.yaw): köylü, muhafız, goblin, iskelet, Veyra yerinde dönerken ya da kavis çizerken yere basan ayak artık gövdeyle birlikte yerde dönmüyor (ayak dönmesi 1,0 → 0,003 rad/rad), yeniden adımda yumuşakça gövde yönüne döner; taban düz kalır, ek maliyet yok. s-npcyaw.js 18/18.
- Oturum 36 (zamanlanmış, 2026-12-02): yan ve geri kaçınma artık planlı bir sıçrama (32f-stepdodge.js, SDG): ayaklar yerde sabit kalır, son ayrılan ayak parmak ucuyla iter, iki ayak da havadayken balistik sıçrama, ayaklar savunma duruşunun kendi yerlerine iner; yan kaçınmadaki takla kalktı, savunma (iki elle kılıç) sıçrama boyunca açık. Süre, mesafe, dokunulmazlık aynı. Yerdeki ayak kayması metre başına 1,16 → 0,011 m, baş yüksekliği 0,26 → ≥1,50 m. SDG.on=0 eski hâl. Test: s-stepdodge 10/10.
- Oturum 39 (zamanlanmış, 2026-12-02): kilitliyken çubuk yarım/çeyrek itilince (1,3–2,0 m/s) yana gidiş artık çapraz adım (32g-sidestep.js, SSTX): kalça hedefe bakarken gidiş yönüne 22° açılır (eskiden 90°), arka ayak öne çaprazlanır, öndeki ayak arkadan çıkar; bacaklar birbirinin içinden geçmez, basan ayak kaymaz (0,014 → ≤0,008 m/m), diz 52° → 30°. Tam çubukta (2,2 m/s) yana koşu eskisi gibi. Geri-çapraz gidişte kalçanın ters açılması da düzeltildi. SSTX.on=0 eski hâl. Test: s-crossstep 15/15.
- Oturum 44 (zamanlanmış, 2026-12-03): kızıl geyik sürüleri (49c-deer.js, DEER): yeni heykel modeller deer/doe (12 kemik, boynuzlu erkek + dişi), 5 sürü / 21 geyik ormanda açıklıklarda; otlama, bakınma, yürüme, uyanıklık (kuyruk kalkar, toynak vurur), sürü alarmı ve dörtnala kaçış; mesafeye eşli yürüyüş/tırıs/dörtnal, toynaklar eğimde zeminde, gövde aşırı gerilmede iner; kılıç savurunca kaçarlar. s-deer 17/17.
- Oturum 50 (zamanlanmış, 2026-12-07): tilkiler (gönderilen GLB) eğimde (49b-foxes.js, FFIK/foxFit): gövde eğilip yatar ve çöker, dört bacak GLB iskeletinde iki kemikli IK ile zemine basar (ejderhanın dLimbIK'sı); yerken/hırlarken baş eğme arka patiler üstünde döner, ön bacaklar katlanır. 0,43 eğimde pati hatası: yan eğim 2,1 → 0,1 cm, yürüyüş/koşu döngüsü 3,5 → 0,2 cm, baş eğme ön pati 6,3 → 0,0 cm. Kamera 40 m ötede kapalı; FFIK.on=0 eski davranış. s-foxik 12/12.
- Oturum 51 (zamanlanmış, 2026-12-07): tilki adım kilidi (49b-foxes.js, FXLOCK/foxLock): her klibin basma evreleri pati başına ölçülür; basan pati dünyada sabitlenir, arazi uyumundan sonra bacak IK'sı patiyi pime çeker, kalkışta fark salınımda söner; bacak klibin kendi açıklığından fazla gerilmez, gerekirse kaldırılarak yeniden adım atılır; yerinde dönüşte patiler kaymaz. Basan pati kayması/metre: yürüyüş 0,124 → 0,002, koşu 0,057 → 0,001, kavis 0,158 → 0,005; yerinde dönüş 0,94 → 0,10 m. FXLOCK.on=0 eski davranış. s-foxstride 21/21.
- Oturum 52 (zamanlanmış, 2026-12-07): geyik toynak kilidi (49g-deerlock.js, DRLOCK): basan toynak dünyada sabitlenir, yan sapma kalça açılmasıyla (gövde ekseninde dönüş) çözülür; kavisli yürüyüşte kayma 0,24 → 0,005 m/m, yerinde dönüşte 1,74 → 0,06 m (kaldırılarak yeniden adım, durgunken tek toynak ya da çapraz çift), tırıstan duruşta 0,073 → 0,019 m/m. Test s-deerstride.js 12/12.
- Oturum 72 (zamanlanmış, 2026-12-09): dokunmatik düzen düzenleyicisi (59c-hudedit.js, Ayar → DOKUNMATİK DÜZEN): düğme boyutu %80–130 (küme ekran köşesinden ölçeklenir, çakışma yok), saydamlık %100/75/50/30, sol el düzeni (düğmeler sola aynalanır, hareket çubuğu sağ yarıda, görev kutusu sağa geçer), DÜZENLE ile düğmeleri sürükleyerek taşıma (oyun durur, ekranda tutulur, SIFIRLA/BİTTİ); yatay ve dikey için ayrı kayıt (SYS.hudP). Test s-hudedit.js 17/17.
- Oturum 74 (zamanlanmış, 2026-12-09): örümcek ağları (49r-spiderweb.js, SPW): örümcekler 5,5–15 m'den yapışkan ağ tükürür (şahlanma + kırmızı "!", kavisli atış); isabet Kael'i 3,2 sn ağa sarar (%35 hız, koşu yok; KAÇIN/ZIPLA ağı yırtar, 3 basış); blok tutar, kaçınma geçirir; ıskalanan top yerde 14 sn ağ bırakır; yuvalarda 16 ağ örtüsü (×0,72 hız) + 12 yumurta kesesi (kes: +12 XP, yuva uyanır); kılıç yer ağlarını keser; sunak ağı temizler. Kuzgun hattı (-kclqms) birleştirildi. s-spiderweb 20/20.
- Oturum 76 (zamanlanmış, 2026-12-09): **kaya golemleri** (49t-golems.js, GOL + yeni heykel `tools/sculpt/models/golem.mjs`, 9k üçgen, 11 kemik: yosunlu omuzlar, parlayan rün çatlakları, sırtta rün çekirdeği). Kayalık Dağlar'da 4 golem (Sv.14). Gündüz/gece fark etmez: yamaçta çömelmiş kaya gibi uyur (rünler sönük); ayakta 9 m'de, eğilerek 4,5 m'de ya da vurulunca uyanır (2,2 sn kalkış, gümbürtü). Üç hamle: SAVURMA (bloklanır/savuşturulur, kırmızı "!"), YERE VURMA (bloklanamaz, "!!" + kırmızı halka), KAYA FIRLATMA (8–24 m, yerden söker, kaldırır, kavisle atar; düşeceği yerde halka). Taş deri: önden hafif vuruş ×0,55 ("TAŞ"), ağır/zıplama/yetenek/İNFAZ/suikast ×1, arkadan rün çekirdeği ×1,8 ("ÇEKİRDEK"). İrkilmez; savuşturulunca sendeler. Bacaklar: iki ayaklı adım, basan ayak dünyada sabit, iki kemikli IK, gerekirse kalça çöker. Ölünce taş yığını, 4 dk sonra yerinde yeniden; sunak dinlenmesi yeniden kurar. doHit'e `f.dmgK` kancası. Test: s-golems.js 19/19.
- Oturum 77 (zamanlanmış, 2026-12-09): **bataklık hortlakları** (49u-wraiths.js, WRA + yeni heykel `tools/sculpt/models/wraith.mjs`, 8k üçgen, 9 kemik: kukuleta, kafatası yüz, mavi gözler, yırtık kefen, göğüste parlayan ruh çekirdeği, kancalı pençeler, parlayan sis eteği). Sisli Bataklık'ta 5 hortlak, yalnız gece; yerde ve su üstünde süzülür. Pençe (iki tırmık, savuşturulabilir → sendeleme), çığlık (engellenemez halka, dayanıklılık emer), sise dönüşme (dokunulamaz; saldırına karşı arkana geçip pusu pençesi, uzaktan yanına sıçrama). Hayalet beden: hafif ×0,7 "HAYALET". s-wraiths 16/16.
- Oturum 77b (zamanlanmış, 2026-12-09): **dokunmatikte elle yay nişanı** (59d-bowaim.js, BAIM). YAY'a dokun = eski otomatik atış. YAY'ı basılı tut = Kael tam çekişte bekler; kamera omzunun üstüne yaklaşır (sağa kayık), noktalı yörünge ve düşeceği yer işareti çizilir (kırmızı halka = düşmana değer). Basılı parmağı (ya da kamera parmağını / fareyi) sürükle: sağ-sol döner, yukarı-aşağı yayı kaldırır; bırak = at. KAÇIN vazgeçirir (ok çıkmaz, kaçınır). Tutmak saniyede 4 dayanıklılık yer; bitince ok kendiliğinden çıkar. Nişan yardımı: ışın bir düşmanın gövdesine ~3,2° yakınsa ok ona (öncülemeyle) atılır. Tahmin, gerçek okla aynı fizik (aynı hız, yerçekimi, isabet testi): düşüş noktası hatası 0 m. Klavye: B basılı tut + fare. Test: s-bowaim.js 13/13 (gerçek dokunuş dahil).
- Oturum 78 (zamanlanmış, 2026-12-09): **Yılan Rahibe** (49v-priestess.js, PRS + yeni heykel `tools/sculpt/models/priestess.mjs`, 16k üçgen, 16 kemik). Gönderilen gwyndolin iskeletinin *yapısı* kullanıldı (asa kemiği, yılan zinciri gövde, başlı yılanlar); tasarım bizim: yeşil pullu rahibe, kobra başlığı, kemik beyazı yılan maskesi, yılan asası, kalçadan çıkan iki engerek. Sisli Bataklık'ta kırık sütunlu tapınak; dua ederek bekler, yaklaşınca kalkar. Asa (2 darbe, savuşturulur), engerek (zehir), kuyruk savuruşu (!!, halka, zıpla/kaçın), zehir küresi (uzaktan); %50 altında bataklığa gömülüp arkadan çıkar, üçlü küre. Ödül: efsanevi tılsım «Yılan Rahibe'nin Gözü» (hafif vuruşlar %35 zehirler). Test s-priestess.js 10/10. Ayrıca paralel 77. turlar (hortlaklar + dokunmatik yay nişanı) birleştirildi.
- Oturum 79 (zamanlanmış, 2026-12-09): **Yılan Rahibe asasını tutuyor** — asa artık kendi kemiği (17. kemik, sağ el kavrama noktasında; asa 20 cm uzadı). Yürürken asanın dibi yere basar ve dünyada sabit kalır, asa elde kayar, geriye yatınca kaldırılıp ileri basılır (kayma 0,999 → 0,000 m/m). Asa darbeleri ve zehir küresi iki elle: göğüs çerçevesinde asa yolu, iki kolda IK, sol avuç sapta ≤ 0,9 cm. Duada asa dik, sol el sağın üstünde. Sendeleme/ölüm/kuyrukta asa zemine girmez. PRSG.on=0 eski hâl. Test: s-prsgrip.js 9/9.
- Oturum 80 (zamanlanmış, 2026-12-10): **yarıklı kın** — sırt kını artık kılıcın döndüğü kenarı boyunca açık bir C kanalı (49n-scabbard.js `scCTube`, `scWall`, `scOpenSide`; yarık = bıçak kalınlığı + 5 mm; ağız, bantlar ve uç C kelepçe). Kınlarken/çekerken bıçak artık deriden geçmiyor (eski: 1101 süpürülen nokta duvardan; yeni: 0, hepsi yarıktan). `SCAB.slit=0` = eski kapalı kın. Test: s-scabslit.js 9/9.
