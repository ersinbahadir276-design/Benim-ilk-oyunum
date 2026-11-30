# PROGRESS — otomatik geliştirme turları

Bu dosya zamanlanmış geliştirme turlarının takibidir. Ayrıntılı oyun yol haritası ve oturum günlüğü:
`ay-kiliccisi/PROGRESS.md` (asıl oyun: Ay Kılıççısı, `ay-kiliccisi/dist/ay-kiliccisi.html` = kök `index.html`).

## Özellik listesi (durum)

| Özellik | Durum | Not |
| --- | --- | --- |
| Yüksek kaliteli erkek kahraman | büyük ölçüde var, açık iş kaldı | Kael "Kara Zırh" SDF heykel modeli (~21k üçgen, 58 kemik, PBR). Açık: kullanıcının istediği zırh yeniden tasarımı (tasarım yönü kullanıcıdan bekleniyor) |
| Gerçekçi 3B karakter animasyonları | **devam ediyor** | Prosedürel poz sistemi + kol IK var. Tur 1: eğimde ayak yerleştirme (bacak IK) eklendi. Açık: duruşa özgü pozlar, kombo bitirici hareketleri, yönlü saldırı, ağırlık aktarımı |
| Gönderilen GLB modellerin entegrasyonu | kısmen | Ejderha GLB, kraliçe saç GLB, elf gövdesi oyunda; diğer GLB'lerden yalnızca iskelet oranları alındı (tablo: `ay-kiliccisi/PROGRESS.md`) |
| Çok sayıda hayvan ve yaratık | kısmen | Kurt, goblin, büyük goblin, timsah, ejderha. Açık: zindan yaratıkları (iskelet, örümcek, golem…) |
| Yaratık evcilleştirme ve yapay zekâ | kısmen | Görüş/duyma yapay zekâsı, Veyra yoldaş yapay zekâsı var. Evcilleştirme yalnızca eski oyunda (`yaban.html`); Ay Kılıççısı'nda yok |
| Açık dünya, savaş, envanter, ilerleme | büyük ölçüde var | 2,8 km harita, duruşlar, ganimet/nadirlik, seviye, demirci, sunaklar. Açık: harita genişletme, zindanlar, lonca |
| Android performansı ve mobil kontroller | kısmen | Dokunmatik PS düzeni, dikey/yatay yerleşim, 30 m ötesi dış çizgi yok. Gerçek cihazda test edilemedi |

Hiçbir özellik henüz "tamamlandı" olarak işaretlenmedi: her birinde açık iş var.

## Tamamlananlar

- [x] Tur 1 (2026-11-30): eğimde ayak yerleştirme (foot IK)

## Tur günlüğü

### Tur 1 — 2026-11-30 — Animasyon: eğimde ayak yerleştirme
- Seçilen özellik: "Gerçekçi 3B karakter animasyonları". Kahraman bölümündeki tek açık iş (zırh yeniden tasarımı) kullanıcıdan tasarım yönü bekliyor, bu yüzden sıradaki özelliğe geçildi.
- Sorun: poz üreteci zemini düz varsayıyordu; yokuşta bir ayak havada kalıyor, öteki zemine gömülüyordu (30° eğimde 16 cm fark).
- `src/30-player-model.js`: genel iki kemikli `limbIK()` ve `footPlant(dt)`. Her ayak bileğinin altındaki zemin yüksekliği okunur; leğen alçaktaki ayak kadar iner, öteki bacak dizden bükülür (diz öne), taban eğime göre öne/yana yatırılır. Yumuşatılmış geçiş; havada, yerde yatarken, takla/suikast/infaz sahnelerinde, köprü/zeminde ve derin suda kapalı.
- `src/60-game.js`: her karede `applyPose` sonrası çağrılır.
- Yeni test `test/s-footik.js` (4/4): 30° eğimde yan dururken ayak bileği–zemin sapması 8 cm → 0,1 cm; yokuşa bakınca da oturuyor; düz zeminde poz değişmiyor; yokuş yukarı yürürken gömülme ve NaN yok.
- Regresyon: s-mech 47/47, s-stance 11/11, s-loop 71/71, s-assn 5/5 — hepsi geçti.

## Sıradaki öncelikler
1. Animasyon: duruşa özgü pozlar (Taş/Su/Rüzgâr/Ay için farklı bekleme ve saldırı pozları), kombo bitirici hareketleri, hareket başlarken ve dururken ağırlık aktarımı/eğilme.
2. Aynı ayak IK'sını köylülere, goblinlere ve kurtlara uygulamak (`45-rig.js`, `40-wolves.js`).
3. GLB entegrasyonu: iskeleti olan ama yalnızca oran için kullanılan dosyaların gözden geçirilmesi.
4. Yaratıklar: zindan yaratıkları (iskelet, örümcek) — sculpt hattıyla.
5. Kahraman zırhı yeniden tasarımı: kullanıcıdan tasarım yönü gerekiyor.
