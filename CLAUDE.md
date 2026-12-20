# Proje: Gökçekoy Villaları Web Sitesi

## Proje hakkında
Ege kıyısında hayali bir villa projesi için çok sayfalı tanıtım sitesi.
Hedef kitle: lüks konut arayan aileler ve yatırımcılar.
Tüm içerik hayalidir. Marka, villa bilgileri ve görsel üslup için **her zaman**
`.claude/skills/gokcekoy-marka` skill'ini kullan.

## Sayfalar
| Dosya | Sayfa | İçerik |
|---|---|---|
| `index.html` | Ana sayfa | Arka planda sessiz video, slogan, 3 villa tipine kısa bakış, öne çıkan görseller |
| `proje.html` | Proje | Mimari yaklaşım, malzemeler, sürdürülebilirlik, rakamlarla proje |
| `villalar.html` | Villalar | 3 villa tipi: görseller, kat bilgileri, özellikler, fiyat |
| `galeri.html` | Galeri | ~20 görsel, kategoriye göre filtre (dış cephe, iç mekân, havuz, sahil, gece) |
| `konum.html` | Konum | Kodla çizilmiş bölge haritası (SVG), yakındaki yerler ve mesafeler |
| `iletisim.html` | İletişim | Tanıtım videosu, iletişim formu, taksit hesaplayıcı |

## Klasör yapısı
```
├── index.html, proje.html, villalar.html, galeri.html, konum.html, iletisim.html
├── css/ortak.css        # tüm sayfaların ortak tasarımı
├── js/veri.js           # villa tipleri ve 24 villanın satış durumu (tek veri kaynağı)
├── js/ortak.js          # menü ve alt bilgi (tek yerden), ortak davranışlar
├── js/katplani.js      # kodla çizilen kat planları (SVG); oda alanlarının toplamı veri.js'teki kapalı alana eşit olmalı
├── js/villalar.js       # villa kartları, satış durumu planı (SVG), karşılaştırma tablosu
├── js/galeri.js         # galeri filtresi ve büyük görsel penceresi
├── js/hesaplama.js      # taksit hesabı ve bilgi formu (?villa=V09 / ?tip=lodos adres seçimi)
├── img/buyuk/           # 1600 px görseller (büyük görünüm)
├── img/kucuk/           # 640 px görseller (listeler ve önizlemeler)
└── video/               # tanıtım videosu ve ana sayfa arka plan videosu
```

## Ortak parçalar
- Üst menü ve alt bilgi **yalnızca** `js/ortak.js` içinde tanımlanır; sayfalara oradan eklenir.
  Bir menü bağlantısı değişirse tek yerde değiştirilir.
- Aktif sayfanın menü bağlantısı vurgulanır.
- Her sayfa aynı `<head>` düzenini kullanır: başlık, açıklama, yazı tipleri, `css/ortak.css`.

## Veri ve satış durumu
- Villa tipleri, fiyatlar ve 24 villanın satış durumu **yalnızca** `js/veri.js` içinde tutulur
  (`satista` / `rezerve` / `satildi`). Sayfalarda rakam elle yazılmaz, bu dosyadan hesaplanır.
- `js/veri.js` ile `gokcekoy-marka` skill'indeki tablo her zaman aynı olmalıdır.
- Durum renkleri: satışta = derin deniz, rezerve = kiremit, satıldı = gri (#A9AFB1).

## Performans
- Listelerde ve galeride `img/kucuk/`, büyük görünümde `img/buyuk/` kullanılır.
- Görseller JPEG, ilk ekrandaki görsel hariç hepsinde `loading="lazy"`.
- Ana sayfa arka plan videosu sessiz, döngülü, 10 sn'yi geçmez ve 4 MB'tan küçüktür;
  telefonda `poster` görseli gösterilir.

## Tasarım kuralları
- Renk, yazı tipi ve üslup `gokcekoy-marka` skill'indedir; başka renk ekleme.
- Önce mobil tasarla; 760 px ve 1100 px kırılma noktaları.
- Bol boşluk, büyük görseller, ince çizgiler; köşeler 4–8 px (lüks ve sade).

## Taksit hesaplama
- Girdiler: villa (seçmeli, fiyatı otomatik gelir), peşinat (%), vade (ay), aylık faiz (%)
- Aylık taksit = K × r / (1 − (1 + r)^−n); faiz 0 ise K / n
- "Sonuçlar yalnızca bilgi amaçlıdır" notu bulunur

## Kod kuralları
- Saf HTML, CSS, JavaScript; framework ve kütüphane yok
- Kod içi yorumlar ve sınıf adları Türkçe (ör. `.villa-karti`)
- Her görselde anlamlı `alt` metni
- Her adımdan sonra ne yapıldığını kullanıcıya **sade bir dille, öğretir gibi** anlat

## Yapma
- Gerçek kişi, şirket, marka veya yer adı kullanma
- Formdan gelen veriyi bir yere gönderme
- Kullanıcı onaylamadan bir sonraki adıma geçme
