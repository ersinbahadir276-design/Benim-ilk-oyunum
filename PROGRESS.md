# PROGRESS — otomatik geliştirme rutini

Bu dosya zamanlanmış geliştirme rutininin özetidir. Asıl oyun: `ay-kiliccisi/` (ayrıntılı yol haritası ve
oturum günlüğü `ay-kiliccisi/PROGRESS.md` içinde). Kök `index.html` = `ay-kiliccisi/dist/ay-kiliccisi.html` kopyası.

## Özellik listesi (rutin öncelik sırası)

| # | Özellik | Durum |
| --- | --- | --- |
| 1 | Yüksek kaliteli erkek kahraman | Büyük ölçüde var (Kael, SDF heykel modeli ~21k üçgen, 58 kemik). Açık: kullanıcının istediği zırh yeniden tasarımı. **Tamamlanmadı** |
| 2 | Gerçekçi 3B karakter animasyonları | **Devam ediyor** — prosedürel poz sistemi + kol IK var; bu çalıştırmada bacak/ayak IK eklendi |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen (ejderha, kraliçe saçı, elf gövdesi, iskelet oranları). Tamamlanmadı |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen (kurt, goblin, timsah, ejderha). Zindan yaratıkları yok |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen (görüş/uyarı YZ, Veyra yoldaş, kurt besleme). Evcil yoldaş sistemi Ay Kılıççısı'nda sınırlı |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde var (2,8 km harita, duruşlar, ganimet, seviye). Harita genişletme açık |
| 7 | Android performansı ve mobil kontroller | Var (dokunmatik PS düzeni, perf testi). Gerçek cihazda test edilemedi |

## Tamamlananlar
_(henüz rutin tarafından "tamamlandı" işaretlenen özellik yok)_

## Çalıştırma günlüğü

### 2026-12-03 — Özellik 2: Gerçekçi animasyon → arazi uyumlu bacak IK'sı
- Yeni `ay-kiliccisi/src/33-legik.js`: her ayak bileği altındaki araziye izdüşürülür; kalça alttaki ayağın
  yetişeceği kadar iner, iki kemikli bacak IK'sı dizi öne bükerek ayağı hedefe götürür, ayak zemin normaline
  yatırılır (animasyondaki ayak açısı korunur). Ofsetler zamanla yumuşatılır; havada, yerde yatarken, kaçınırken,
  ragdoll ve sessiz alt etmede IK söner.
- `60-game.js`: `footIK(dt)` poz + oyuncu matrisinden sonra çağrılıyor; `__G.LEGIK` test için açık.
- Yeni test `test/s-legik.js` (6/6): haritanın en dik yürünebilir yerinde (eğim 0,6) IK kapalıyken ayak 8,3 cm
  boşta/gömülü, açıkken iki ayak da düz zemindeki yükseklikle ±0,2 cm içinde; düz zeminde değişiklik yok; havada söner.
- Gerileme testleri: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-perf hatasız (oyuncu mantığı ≤0,24 ms/kare).

## Sıradaki öncelikler
1. Animasyon (özellik 2) devamı: duruşlara özgü pozlar (hamle/saplama), kombo bitirici efektleri, yürürken adım
   fazına göre ayak kilidi (kaymayı azaltmak), merdiven/kaya üstünde basamak IK'sı; kurtlara da aynı ayak IK'sı.
2. Kahraman (özellik 1): zırh yeniden tasarımı — kullanıcıdan referans/beğeni geri bildirimi gerekli.
3. Yaratıklar (özellik 4): zindan yaratıkları (iskelet, örümcek, golem) — SDF heykel hattıyla.
