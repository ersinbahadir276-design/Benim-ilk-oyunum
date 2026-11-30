# PROGRESS — otomatik geliştirme rutini

Bu dosya zamanlanmış geliştirme rutininin izleyicisidir. Aktif oyun **Ay Kılıççısı** (`ay-kiliccisi/`, site açılışı `index.html`
= `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası). Ayrıntılı tasarım günlüğü: `ay-kiliccisi/PROGRESS.md`.
Eski oyun Yaban Yoldaşları (`yaban.html`, `src/`) artık geliştirilmiyor.

## Özellik listesi (rutin önceliği)

| # | Özellik | Durum |
| --- | --- | --- |
| 1 | Yüksek kaliteli erkek kahraman | **Büyük ölçüde var** — Kael, SDF heykel modeli (~21k üçgen, 58 kemik, PBR malzeme). Açık: kullanıcının istediği zırh yeniden tasarımı (yön/tarz bilgisi kullanıcıdan bekleniyor) |
| 2 | Gerçekçi 3B karakter animasyonları | **Devam ediyor** — prosedürel pozlar + kol IK var; bu çalıştırmada arazi bacak IK'sı eklendi |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen — iskelet oranları, elf gövdesi, saç GLB'si; Kawaiope/wolf_puppy geçişleri bekliyor |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen — kurt, goblin, timsah, ejderha; zindan yaratıkları yok |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen — kurt evcilleştirme + algı/uyarı yapay zekâsı |
| 6 | Açık dünya, dövüş, envanter, ilerleme | Kısmen — çekirdek var; dünya genişletme, zindanlar bekliyor |
| 7 | Android performansı ve mobil kontroller | Kısmen — dokunmatik düzen var; gerçek cihazda test edilmedi |

## Tamamlananlar
- (henüz tamamen biten özellik yok — yukarıdaki tabloya bakın)

## Çalıştırma günlüğü

### 2026-11-30 — arazi bacak IK'sı (özellik 2)
- Özellik 1'in kalan işi (zırh yeniden tasarımı) kullanıcının tarz tercihine bağlı olduğu için özellik 2'ye geçildi.
- `ay-kiliccisi/src/30-player-model.js`: `legIK()` — kahraman eğimde dururken/yürürken/dövüşürken
  kalça alçak ayağa iner, her bacak kosinüs teoremiyle (diz + uyluk) yeniden çözülür, taban eğime göre eğilir.
  Zemin farkları yumuşatılır (ani sıçrama yok), açma/kapama yumuşak geçişli.
- `ay-kiliccisi/src/60-game.js`: IK yalnızca ayakta ve katı zeminde açık (havada, takla, yerde yatma, suda, suikast
  sahnesinde kapalı); `QUAL.legIK=0` ile kapatılabilir.
- Yeni test `ay-kiliccisi/test/s-legik.js` (4/4): yan eğimde iki ayağın zemine uzaklık farkı 12,6 cm → 1,4 cm;
  düzlükte değişiklik yok; eğimde yürürken ayak gömülmüyor, NaN yok.
- Regresyon: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-assn 5/5, s-save 1/1, s-perf hatasız.
  s-ui duvar saatiyle beklediği için yazılımsal WebGL'de kararsız (bir çalıştırma 7/7, diğerleri 5–6/7; değişen
  kontroller farklı, kayıt testi dahil).

## Sıradaki öncelikler
1. Özellik 2 devamı: yürüyüş/koşu döngüsünde ağırlık aktarımı ve kalça salınımı, dönüşlerde gövde eğilmesi,
   duruşlara özgü saldırı pozları (ay-kiliccisi/PROGRESS.md AŞAMA 1 kalanı), düşman/NPC'lere de bacak IK'sı.
2. Özellik 1: kullanıcıdan zırh tarzı yönü gelince `tools/sculpt/models/hero.mjs` ile yeniden heykel.
3. Özellik 3: Veyra → Kawaiope iskeleti, kurtlar → wolf_puppy iskeleti.
4. s-ui testindeki zamanlama kararsızlığını oyun zamanına bağlayarak düzelt.
