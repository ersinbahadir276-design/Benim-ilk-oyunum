# PROGRESS — otomatik geliştirme çalışmaları

Bu dosya zamanlanmış geliştirme çalışmalarının özetidir. Oyunun ayrıntılı yol haritası: `ay-kiliccisi/PROGRESS.md`.
Oyun: `ay-kiliccisi/` (kaynak `src/` + `data/`, derleme `python3 ay-kiliccisi/tools/build.py`, kök `index.html` = `dist` kopyası).

## Özellik listesi (öncelik sırasıyla)

| # | Özellik | Durum |
| --- | --- | --- |
| 1 | Yüksek kaliteli erkek kahraman | **Devam ediyor**: SDF heykel modeli Kael (21k üçgen, 58 kemik, PBR) oyunda. Ayak–zemin IK eklendi (çalışma 1). Kalan: kullanıcının istediği zırh yeniden tasarımı (yön bekleniyor), uzak LOD |
| 2 | Gerçekçi 3B karakter animasyonları | Devam ediyor: prosedürel pozlar + kol IK + ayak IK var; kalan: duruşa özgü saldırı pozları, ağırlık aktarımı, hayvanlarda ayak kilidi |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen: ejderha, kraliçe saçı, iskelet oranları; bkz. ay-kiliccisi/PROGRESS.md model tablosu |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen: kurt, goblin (3 tür), timsah, ejderha; zindan yaratıkları yok |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen: kurt besleme/evcilleştirme, algı sistemi, Veyra yoldaş YZ |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde var; dünya genişletme sırada |
| 7 | Android performansı ve mobil kontroller | Kısmen: dokunmatik PS düzeni, 30 m dış çizgi sınırı; gerçek cihazda test edilmedi |

## Tamamlananlar

- (henüz tamamen biten özellik yok: hepsi kısmen yapıldı)

## Çalışma günlüğü

### Çalışma 1 — 2026-12-02 · Özellik 1 (kahraman) / 2 (animasyon)
- **Ayak–zemin IK** (`ay-kiliccisi/src/30-player-model.js`: `legIK`, `footIK`; `60-game.js` döngüye bağlandı).
  Eğimde kalça iner, yokuş yukarıdaki diz bükülür, yere basan ayağın tabanı eğime döner (en çok ~26°).
  Yürüyüş/koşu salınım yüksekliği korunur. Havada, takla, yerde yatarken, suda, sessiz alt etmede yumuşakça söner.
  Ölçüm (%38 eğim, yan duruş): IK kapalı ayak bilekleri zeminden +5,8 / −5,7 cm → IK açık +0,2 / +0,1 cm. Düz zeminde değişiklik yok.
- Yeni test: `test/s-footik.js` 7/7.
- Gerileme testleri: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-save 1/1, s-perf hatasız (mantık 0,16–0,29 ms/kare).
- **Bilinen (önceden var olan) hata**: `s-ui.js` 6/7. "SALDIR basılı tut = ağır saldırı" testi PlayStation düğme
  düzenine (oturum 7) güncellenmemiş. Bu değişiklikten önce de aynı şekilde başarısız.

## Sıradaki öncelikler
1. Özellik 1: kahraman zırhının yeniden tasarımı. Kullanıcıdan yön/referans gelirse yapılacak. Gelmezse uzak mesafe LOD modeli
   (sculpt hattında ikinci, ~6k üçgenli `hero_lod`). Not: `tools/sculpt/cache` depoda yok; `build.mjs` tek modeli derlerken
   `data/models.js`'i yalnız önbellekteki modellerden yeniden yazar. Önce TÜM modeller derlenmeli, yoksa diğer modeller silinir.
2. Özellik 2: duruşa özgü saldırı pozları (Taş/Rüzgâr/Ay/Su), ağırlık aktarımlı dönüşler, kurt/goblinlerde ayak kilidi.
3. `s-ui.js` testini yeni düğme düzenine güncelle.
