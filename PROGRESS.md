# PROGRESS — zamanlanmış geliştirme görevi

Bu dosya her zamanlanmış çalıştırmada okunur ve güncellenir. Ayrıntılı teknik günlük: `ay-kiliccisi/PROGRESS.md`.
Aktif oyun: **Ay Kılıççısı** (`ay-kiliccisi/`, derleme `python3 ay-kiliccisi/tools/build.py`, kök `index.html` = `dist` kopyası).
Eski oyun: Yaban Yoldaşları (`yaban.html`, `src/`).

## Tamamlanan özellikler
_(henüz yok — aşağıdaki hiçbir özellik tamamen bitmiş sayılmıyor)_

## Özellik durumu (öncelik sırası)
| # | Özellik | Durum |
|---|---|---|
| 1 | Yüksek kaliteli erkek kahraman | **Devam ediyor.** Kael heykel modeli (SDF, ~23k üçgen, 58 kemik) oyunda. Kalan: kürk yakası hâlâ sivri/kırık görünüyor, karın/sırt plakaları sade, kullanıcının istediği zırh yeniden tasarımı bekliyor, uzak mesafe LOD yok. |
| 2 | Gerçekçi 3B karakter animasyonları | Başlanmadı (tüm hareketler kodla üretilen pozlar; anahtar kareli klip sistemi yok). |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen (ejderha, elf gövdesi, saç GLB'si bağlı; iskelet oranları alınan diğer GLB'ler). |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen (Ay Kılıççısı: kurt, goblin, timsah, ejderha; Yaban'da 14 tür). |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen (Yaban'da evcilleştirme; Ay Kılıççısı'nda Veyra yoldaş yapay zekâsı, görüş/uyarı sistemi). |
| 6 | Açık dünya, savaş, envanter, ilerleme | Büyük ölçüde var; dünya genişletme/zindan bekliyor. |
| 7 | Android performansı ve mobil kontroller | Kısmen (dokunmatik düzen var; gerçek cihazda test edilmedi). |

## Çalıştırma günlüğü
### 2026-12-08 — çalıştırma 1 (özellik 1: kahraman)
- Kök `PROGRESS.md` oluşturuldu.
- Kahraman miğferi: iki kapsülün ortada boncuk gibi birleştiği alın bandı → miğfer yüzeyine oturan tek parça kemerli bronz bant + tepeden göz yarığına inen burun sırtı.
- Vizördeki eğik, yırtık görünen nefes yarıkları → her yanakta 3 temiz delik.
- Göğüs zırhına kabartma bronz **hilal** arması (Ay Kılıççısı kimliği).
- Model üçgen bütçesi 21k → 23k (arma ve bant sadeleştirmede bozulmasın diye).
- Yalnızca kahraman yeniden üretildi: diğer modeller `data/models.js` içinden önbelleğe çıkarıldı (Şeytan Kral'ın kaynak GLB'si depoda olmadığı için tümünü yeniden üretmek onu kaybettirirdi).
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-ui 6/7. Başarısız olan "SALDIR basılı tut = ağır saldırı" testi değişiklikten önce de başarısızdı (oturum 7'deki PlayStation düğme düzeninden sonra eskimiş görünüyor). Kayıt testi bir kez rastgele başarısız oldu, tekrarında geçti.

## Sıradaki öncelikler
1. Kahraman: kürk yakasını yumuşat (daha çok, daha ince tutam; sadeleştirmede korunacak şekilde), karın lamlarına ve sırt plakasına ayrıntı ekle, kılıç/zırh renk uyumu. Sonra uzak mesafe LOD.
2. s-ui'deki eskimiş "SALDIR basılı tut" testini yeni düğme düzenine (△ ağır) göre güncelle.
3. Özellik 2'ye geç: kahraman için anahtar kareli klip + harmanlama sistemi (bekleme, yürüme, saldırı).
