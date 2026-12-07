# PROGRESS — zamanlanmış geliştirme görevi

Bu dosya, her çalıştırmada okunan üst düzey özellik listesidir. Ayrıntılı oyun günlüğü: `ay-kiliccisi/PROGRESS.md`.
Oyun: `ay-kiliccisi/` (kaynak `src/` + `data/`, birleştirme `python3 ay-kiliccisi/tools/build.py`, kök `index.html` = `dist` kopyası).
Testler: `cd ay-kiliccisi && NODE_PATH=$(npm root -g) node test/harness.js test/<senaryo>.js`

## Özellik listesi (öncelik sırası)

| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman | **Büyük ölçüde var**: Kael heykel modeli (SDF hattı, ~21k üçgen, 58 kemik, malzeme kanalları). Açık: kullanıcının istediği zırh yeniden tasarımı — yön/tarz kararı kullanıcıda, bu yüzden tamamlandı sayılmadı. |
| 2 | Gerçekçi 3B karakter animasyonları | **Devam ediyor** (bu çalıştırmada başlandı, aşağıya bakın) |
| 3 | Gönderilen GLB modellerin bağlanması | Kısmen: ejderha, elf gövdesi (Şeytan Kraliçe), saç GLB'si bağlı; diğer GLB'lerden yalnızca iskelet oranları alındı |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen: kurt, goblin (3 tür), timsah, ejderha. Eksik: iskelet, örümcek, golem, hortlak, geyik/kuş |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen: görüş/duyma yapay zekâsı, Veyra yoldaşı. Ay Kılıççısı'nda evcilleştirme yok (eski `yaban.html` oyununda vardı) |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde var (2,8 km harita, 4 duruş, ganimet, demirci, yetenekler). Eksik: zindanlar, yeni bölgeler |
| 7 | Android performansı ve mobil kontroller | Kısmen: dokunmatik düzen, uyarlanır kalite; gerçek cihazda test edilemedi |

## Tamamlanan

_(henüz tamamen biten özellik yok — hiçbir özellik bitmeden işaretlenmez)_

## Çalıştırma günlüğü

### 2026-12-07 — özellik 2: gerçekçi animasyon (1. adım)
Neden 1 değil de 2: 1'deki tek açık iş (zırh yeniden tasarımı) bir tarz kararı istiyor; kullanıcı yön vermeden yapılırsa beğenilen modeli bozma riski var. 2 ise ölçülebilir şekilde ilerletilebildi.
- `ay-kiliccisi/src/32-anim.js`: anahtar kareli klip sistemi (Catmull-Rom/Hermite, düzensiz anahtar aralığı).
- Tüm hafif saldırılar ve ağır saldırı tek doğrusal geçişten çok anahtarlı kliplere geçti: hazırlık → kalça önde/kol sonra → vuruş → takip → toparlanma. Vuruş kareleri oyun mantığıyla aynı yerde.
- Duruşa özgü hareketler: Rüzgâr'da gerçek saplama (kılıç ileri bakar; açılar tarayıcıda sayısal aramayla bulundu), Ay'da iki elle geniş savuruş ve yarma.
- Yeni kalça dönüş/yalpa eklemleri (uyluklar karşı döner), koşuda kalça dönüşü, dönüşte içe yatma, hızlanma/fren eğilmesi, nefes alan bekleme, hedef kilidinde savunma duruşu, vuruşta başın hedefte kalması.
- Testler: yeni `s-anim.js` 10/10; s-mech 47/47, s-loop 71/71, s-stance 11/11, s-assn 5/5, s-ui 7/7 (eski zamanlama hatası düzeltildi).

## Sıradaki öncelikler
1. Animasyon (özellik 2) devamı: kaçınma, takla, savuşturma, sendeleme, kalkma, zıplama için anahtar kareli klipler; eğimde ayak–zemin IK; düşmanlarda (goblin, kurt) aynı klip sistemi.
2. Özellik 1: kullanıcıdan zırh tarzı yönü alınınca kahraman zırhını yeniden tasarla.
3. Özellik 4: zindan yaratıkları (iskelet, örümcek, golem) — heykel hattı + kendi iskeletleri.
