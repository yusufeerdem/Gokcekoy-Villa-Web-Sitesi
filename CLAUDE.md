# Proje: Gökçekoy Villaları Web Sitesi

## Proje hakkında
Ege kıyısında hayali bir villa projesi için çok sayfalı tanıtım sitesi.
Hedef kitle: lüks konut arayan aileler ve yatırımcılar.
Tüm içerik hayalidir. Marka, villa bilgileri ve görsel üslup için **her zaman**
`.claude/skills/gokcekoy-marka` skill'ini kullan.

## Sayfalar
| Dosya | Sayfa | İçerik |
|---|---|---|
| `index.html` | Ana sayfa | Giriş: kendiliğinden döngüyle oynayan video (havadan koy → villanın içi → gece), videoya göre değişen alt yazı; tanıtım filmi ve manifesto; canlı satış planı (kuşbakışı fotoğraf, numaralı villalar, villa kartı); malzemeler; "Gökçekoy'da bir gün"; akşam şeridi; yatay kaydırmalı 3 villa tipi; fotoğraf mozaiği; kapanış. Bölüm sırası sabahtan geceye ilerleyen gün rengine göredir |
| `proje.html` | Proje | Giriş: villaların arasındaki taş yollarda yürüyen aile videosu (döngü); mimari yaklaşım, malzemeler, sürdürülebilirlik, rakamlarla proje |
| `villalar.html` | Villalar | Giriş: villanın içinden terasa ve denize yürüyüş videosu (döngü); canlı açık artırma (`#acik-artirma`); karşılaştırma tablosu (`#karsilastir`); 3 villa tipi: 6'şar fotoğraflık kaydırmalı galeri (`VILLA_GORSELLERI`), kat planları, satış planı, fiyat |
| `galeri.html` | Galeri | ~20 görsel, kategoriye göre filtre (dış cephe, iç mekân, havuz, sahil, gece) |
| `404.html` | Bulunamadı | Yanlış adreste GitHub Pages bunu gösterir; `base` etiketi bağlantıları kök klasöre bağlar |
| `konum.html` | Konum | Kodla çizilmiş bölge haritası (SVG), yakındaki yerler ve mesafeler |
| `iletisim.html` | İletişim | Tanıtım videosu, iletişim formu, taksit hesaplayıcı |

## Klasör yapısı
```
├── index.html, proje.html, villalar.html, galeri.html, konum.html, iletisim.html
├── css/fontlar.css      # Plus Jakarta Sans (metin) ve Marcellus (logo, menü) yazı tipleri (fonts/ klasöründen)
├── css/ortak.css        # tüm sayfaların ortak tasarımı
├── fonts/               # yazı tipi dosyaları (woff2), Google'a bağlantı gerekmez
├── js/veri.js           # villa tipleri ve 24 villanın satış durumu (tek veri kaynağı)
├── js/ortak.js          # menü ve alt bilgi (tek yerden), ortak davranışlar
├── js/planlar.js        # kat planı ölçüleri, numara yerleri; oda alanlarının toplamı veri.js'teki kapalı alana eşit olmalı
├── js/katplani.js       # kat planı bölümü: 3B çizim, numaralar, oda listesi, büyük görünüm
├── araclar/kat_plani.py # planları js/planlar.js'ten 3B çizer (Blender); eşya ve kapılar kat_plani_esya.py'de. Ölçü değişince yeniden çizilir, plan_kaydet.py ile img/planlar'a yazılır
├── js/villalar.js       # villa kartları, satış durumu planı (SVG), karşılaştırma tablosu
├── js/galeri.js         # galeri filtresi ve büyük görsel penceresi
├── js/hesaplama.js      # taksit hesabı ve bilgi formu (?villa=V09 / ?tip=lodos adres seçimi)
├── js/sinema.js         # ana sayfa girişi: kendiliğinden oynayan döngü videosu, videonun anına göre alt yazı
├── js/hareket.js        # kaydırmaya bağlı hareketler: görsel açılımları, yatay villa şeridi
├── js/canli.js          # Vaziyet Satış Paneli bağlantısı: canlı satış durumu ve form talepleri
├── js/canliplan.js      # ana sayfa canlı satış planı: fotoğraf üstünde numaralar, villa kartı (telefonda alttan pencere)
├── js/artirma.js        # Villalar sayfası açık artırma: canlı durum, teklif formu (kurallar veritabanındaki teklif_ver işlevinde)
├── js/supabase.js       # Supabase istemci kütüphanesi (npm'den alınmış sabit kopya)
├── img/buyuk/           # 1600 px görseller (büyük görünüm)
├── img/kucuk/           # 640 px görseller (listeler ve önizlemeler)
├── img/sinema-kapak-*.webp  # ana sayfa giriş videosunun kapağı (yatay/dikey); video bu kareden başlar
├── video/               # tanıtım filmi; gunluk.mp4 "Gökçekoy'da bir gün" videosu (araclar/gunluk_video.sh ile üretilir; sahne i, i*3. sn)
├── video-uretim/        # tanıtım filmi montaj kodu (ham kaynaklar depoda yok)
└── docs/                # README görselleri; tasarım değişince yeniden çekilir
```

## Ortak parçalar
- Üst menü ve alt bilgi **yalnızca** `js/ortak.js` içinde tanımlanır; sayfalara oradan eklenir.
  Sayfalardaki `<header>` içinde logo, `<footer>` içinde sayfa bağlantıları ve hayali proje notu, yalnızca JavaScript kapalıyken görünen sade bir yedek olarak durur; ortak.js bunun üzerine yazar. Menü bağlantısı değişirse bu yedekler de güncellenir.
  Bir menü bağlantısı değişirse tek yerde değiştirilir.
- Aktif sayfanın menü bağlantısı vurgulanır.
- Her sayfa aynı `<head>` düzenini kullanır: başlık, açıklama, `css/fontlar.css`, `css/ortak.css`.
- CSS ve JS bağlantılarında sürüm numarası vardır (`ortak.css?v=64` gibi). Bu dosyalardan biri değişince
  numara tüm sayfalarda bir artırılır; böylece ziyaretçilerin tarayıcısı eski kopyayı kullanmaz.

## Veri ve satış durumu
- Villa tipleri, fiyatlar ve 24 villanın satış durumu `js/veri.js` içinde tutulur
  (`satista` / `rezerve` / `satildi`). Sayfalarda rakam elle yazılmaz, bu dosyadan hesaplanır.
- **Canlı durum:** Satış durumunun asıl kaynağı Vaziyet Satış Paneli'nin veritabanıdır (Supabase,
  `villalar` tablosu). `js/canli.js` sayfa açılınca güncel durumu okuyup `VILLALAR` listesini günceller
  ve değişiklikleri canlı dinler. `veri.js`'teki durumlar bağlantı kurulamazsa kullanılan yedektir.
- Villa durumuna bağlı her çizim fonksiyonu yeniden çağrılabilir olmalı (`canliSayfayiYenile` bunları çağırır).
- `js/veri.js` ile `gokcekoy-marka` skill'indeki tablo her zaman aynı olmalıdır.
- Durum renkleri: satışta = Ege (#1F4E66), rezerve = zeytin (#6E6F4C), satıldı = taş (#CFCAC0).

## Performans
- Listelerde ve galeride `img/kucuk/`, büyük görünümde `img/buyuk/` kullanılır. Ekranın yarısından
  geniş görünen karolarda (ana sayfa vitrinindeki büyük karolar, galerideki geniş kareler) `img/buyuk/` kullanılabilir.
- Görseller JPEG, ilk ekrandaki görsel hariç hepsinde `loading="lazy"`.
- Tanıtım filmi `video/gokcekoy-tanitim.mp4` yaklaşık 16 MB'tır (H.264, CRF 27, ses kopya); kapağı yazısız `img/video-kapak.jpg`.
- Bağlantı paylaşım görseli `img/paylasim.jpg` (1200×630), sekme simgesi `img/simge.svg` ve `img/simge-180.png`; her sayfanın `<head>`indeki og etiketleri bunları kullanır.
- Ana sayfa girişi tek videodur ve kendiliğinden oynar: `video/sinema-dongu-dikey.mp4` (telefon) ve
  `video/sinema-dongu-yatay.mp4` (13,4 sn). `araclar/sinema_dongu.sh` özgün 24 fps çekimleri kare hızını değiştirmeden birleştirir (30'a çıkarmak hareketi takıyordu), araya villa içi
  çekimini (villa-ic kaynağı) geçişle koyar, sonda geceyi gündüze karıştırır (dikişsiz döngü). Alt yazıların saniyeleri index.html'deki data-bas/data-son alanlarındadır.
  Telefonda video 5 MB'ı geçmez.
- Sayfa başı videoları: villalar.html `video/villa-ic-*.mp4`, proje.html `video/peyzaj-*.mp4` (araclar/basi_video.sh <ad>; kaynak Higgsfield Seedance 2.6,
  8 sn, 1080p, video-uretim/kaynak/ içinde, depoda yok). Kare hızı kaynaktaki 24'te kalır (30'a çıkarmak kare tekrarı yapıyordu). Sayfa başındaki `.basi-video` öğeleri sayfadaki satır içi kodla hemen başlar (ana sayfa da böyle), gerisini js/ortak.js yönetir;
  ilk kare `img/<ad>-*.jpg` hemen görünür. iPhone Düşük Güç Modu'nda video `<img>` olarak gösterilir.
- Kaynak çekimler: Higgsfield Seedance 2.6, 1080p, 8 sn, gündüzden geceye tek çekim (16:9 ve 9:16).
- Hareket azaltma tercihi açıksa sinematik giriş ve yatay şerit hareket etmez, içerik normal akışta görünür.

## Tasarım kuralları
- Renk, yazı tipi ve üslup `gokcekoy-marka` skill'indedir; başka renk ekleme. Marcellus yalnızca logo ve menü bağlantılarında kullanılır.
- Tasarım dili **mimari dergi**: büyük fotoğraflar, görsel ve metin yan yana (`.yayin`), ince çizgiler,
  keskin köşeler. Gölgeli kart, yuvarlak köşe, emoji ve büyük harfli etiket kullanılmaz.
- Metin hiçbir zaman iki görselin arasına sıkışmaz; her metnin kendi alanı ve boşluğu olur.
- Telefonda kat planı, satış planı ve karşılaştırma tablosu yana kaydırılmaz: kat planında numaraların karşılığı altta listelenir, parseller iki sıraya bölünür.
- Önce mobil tasarla; 760 px ve 1100 px kırılma noktaları. Klavye odağı görünür, hareket azaltma tercihi uygulanır.

## Taksit hesaplama
- Girdiler: villa (seçmeli, fiyatı otomatik gelir), peşinat (%), vade (ay), aylık faiz (%)
- Aylık taksit = K × r / (1 − (1 + r)^−n); faiz 0 ise K / n
- "Sonuçlar yalnızca bilgi amaçlıdır" notu bulunur

## Kod kuralları
- Saf HTML, CSS, JavaScript; framework yok. Tek kütüphane `js/supabase.js` (veritabanı bağlantısı); başka kütüphane eklenmez
- Kod içi yorumlar ve sınıf adları Türkçe (ör. `.villa-karti`)
- Proje rakamları HTML'de `data-proje="villaSayisi"` gibi alanlarla yazılır; `ortak.js` bunları `PROJE`'den doldurur
- Her değişiklikten sonra `gokcekoy-denetci` ajanıyla denetim yapılır; ❌ maddeler düzeltilmeden yayınlanmaz
- Her görselde anlamlı `alt` metni
- Her adımdan sonra ne yapıldığını kullanıcıya **sade bir dille, öğretir gibi** anlat

## Yapma
- Gerçek kişi, şirket, marka veya yer adı kullanma
- Formdan gelen veriyi Vaziyet veritabanındaki `talepler` tablosu dışında bir yere gönderme;
  formun altında "portföy çalışması, gerçek bilgi girmeyin" notu her zaman bulunur
- Kullanıcı onaylamadan bir sonraki adıma geçme
