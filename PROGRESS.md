# PROGRESS — zamanlanmış geliştirme oturumları

Bu dosya her zamanlanmış çalıştırmada okunur ve güncellenir. Ayrıntılı oyun günlüğü:
`ay-kiliccisi/PROGRESS.md` (asıl oyun: Ay Kılıççısı, `ay-kiliccisi/dist/ay-kiliccisi.html` = kök `index.html`).

## Özellik listesi (öncelik sırası) ve durum

| # | Özellik | Durum |
| --- | --- | --- |
| 1 | Yüksek kaliteli erkek kahraman (Kael, Kara Zırh) | **Sürüyor** — SDF heykel modeli var; zırh yeniden tasarımı başladı (oturum 8) |
| 2 | Gerçekçi 3B karakter animasyonları | Kısmen — prosedürel poz + kol IK; duruşa özgü pozlar, yönlü saldırı, ayak IK yok |
| 3 | Gönderilen GLB modellerin entegrasyonu | Kısmen — ejderha, elf gövdesi (kraliçe), saç GLB; diğerlerinden yalnızca iskelet oranları |
| 4 | Çok sayıda hayvan ve yaratık | Kısmen — kurt, timsah, ejderha, goblin türleri; iskelet/örümcek/golem vb. yok |
| 5 | Yaratık evcilleştirme ve yapay zekâ | Kısmen — görüş/uyarı YZ, Veyra yoldaş YZ, kurt besleme; Ay Kılıççısı'nda evcil yaratık ağacı yok |
| 6 | Açık dünya, dövüş, envanter, ilerleme | Büyük ölçüde var — 2,8 km harita, Tsushima tarzı dövüş, ganimet/envanter, seviye/stat/yetenek; harita genişletme ve zindanlar bekliyor |
| 7 | Android performansı ve mobil kontroller | Kısmen — dokunmatik PS düzeni, 30 m ötesi dış çizgi kapalı; gerçek cihazda ölçülmedi |

Hiçbir özellik henüz "tamamlandı" sayılmadı.

## Tamamlananlar
- (henüz tamamen biten özellik yok)

## Çalıştırma günlüğü

### 2026-12-02 — oturum 8 (özellik 1: erkek kahraman)
- Kahraman zırhına yeni ayrıntılar (`ay-kiliccisi/tools/sculpt/models/hero.mjs`):
  - Göğüs zırhında kabartma bronz **hilal arması** + içinde kızıl parlayan taş (oyunun adı: Ay Kılıççısı)
  - Sol omuzdan sağ kalçaya **çapraz deri kayış** (bronz toka, çiviler), önden ve arkadan sarar
  - Kemerde **kese** (kapaklı, düğmeli) ve sağ arkada **kınında hançer** (sap, siper, topuz, kın uçları)
  - Miğfer alnında küçük **hilal süsü**, vizör menteşelerinde bronz rozetler
  - Yeni malzemeler: koyu deri (`leather2`), parlayan taş (`gem`); üçgen bütçesi 21k → 24k (gerçek: 23 718)
- Denenip geri alınan: önde kızıl kumaş peş — sadeleştirme düz yüzeyi büyük üçgenlere indirince renkler zırhla karıştı.
- Model önbelleği (`tools/sculpt/cache`, git'te yok) artık `data/models.js`'ten geri açılabiliyor (aşağıdaki not).
- Testler: s-mech 47/47, s-loop 71/71, s-stance 11/11, s-perf hatasız, s-hero ekran görüntüleri temiz (koşu/saldırı deformasyonu sorunsuz).

## Sıradaki öncelikler
1. Kahraman (devam): vizördeki T yarığının parlaması kaba duruyor — inceltilecek; isteğe bağlı miğfersiz baş/yüz
   (sinematikler ve köy için); bacak zırhı (dizlik–baldırlık) ve eldivenler daha ayrıntılı; uzak mesafe LOD.
2. Animasyon: duruşa özgü pozlar (Taş/Rüzgâr/Su/Ay), yönlü saldırı, kombo bitirici, yürürken ayak IK.
3. GLB: kullanıcı yeni GLB gönderirse aynı hatta bağlanacak; şu an bekleyen dosya yok.

## Notlar (araç)
- `tools/sculpt/build.mjs` `data/models.js`'i **önbellekteki tüm .bin dosyalarından** yeniden yazar. Temiz klonda önbellek
  boştur; tek modeli derlemeden önce önbelleği şu komutla doldurun, yoksa diğer modeller silinir:
  `cd ay-kiliccisi && mkdir -p tools/sculpt/cache && node -e 'const fs=require("fs"),z=require("zlib");for(const m of fs.readFileSync("data/models.js","utf8").matchAll(/(?:^|\{)(\w+):"([^"]+)"/gm))fs.writeFileSync("tools/sculpt/cache/"+m[1]+".bin",z.gunzipSync(Buffer.from(m[2],"base64")))'`
- Derleme: `python3 tools/build.py`, sonra `cp dist/ay-kiliccisi.html ../index.html`.
