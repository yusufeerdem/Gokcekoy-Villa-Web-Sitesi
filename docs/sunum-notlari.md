# Gökçekoy Villaları: Claude ile bir portföy projesi

Bu dosya, projenin nasıl yapıldığını anlatan bir sunumun kaynağıdır. Her bölüm bir slayttır.
Görseller bu depodaki dosyalardır; adresleri `https://raw.githubusercontent.com/yusufeerdem/Gokcekoy-Villa-Web-Sitesi/main/` ile başlar.
Tüm içerik hayalidir; gerçek kişi, şirket, marka veya veri kullanılmamıştır.

Bağlantılar:
- Site: https://yusufeerdem.github.io/Gokcekoy-Villa-Web-Sitesi/
- Satış paneli (Vaziyet): https://yusufeerdem.github.io/vaziyet/
- Kod: https://github.com/yusufeerdem/Gokcekoy-Villa-Web-Sitesi

---

## 1. Kapak
**Gökçekoy Villaları**
Bir konut projesinin sitesini, görsellerini, filmini ve canlı satış panelini Claude ile baştan sona üretmek.
Görsel: `docs/ana-sayfa.jpg`

## 2. Proje
- Ege kıyısında, bir koyun çevresindeki yamaca kurulu 24 villalık hayali bir proje
- 3 villa tipi, 6 sayfalık tanıtım sitesi, 64 saniyelik tanıtım filmi
- Canlı satış durumu, görüşme talepleri ve açık artırma tek bir veritabanından
- İlk sürüm 3 günde çıktı; 20–25 Aralık arasında toplam 60 kayıtlı adım (git commit)
Görsel: `img/buyuk/dis-04.jpg`

## 3. Çalışma yöntemi: Claude'a kurallar vermek
Claude her oturumda aynı kurallarla çalışsın diye üç dosya yazıldı:
- **CLAUDE.md (proje kuralları):** sayfalar, klasör düzeni, tasarım dili, "yapma" listesi
- **gokcekoy-marka (skill):** villa bilgileri, fiyatlar, renkler, yazı tipleri, üslup. Bütün rakamların tek kaynağı
- **gokcekoy-denetci (alt ajan):** siteyi bağımsız denetler, kod değiştiremez, kanıtlı rapor verir
Mesaj: Claude'dan her seferinde sıfırdan istemek yerine, kurallar bir kez yazıldı ve her iş bu kurallarla yapıldı.

## 4. Bağlı araçlar (MCP)
- **Higgsfield:** görsel, video ve müzik üretimi
- **ElevenLabs:** seslendirme
- **Supabase:** veritabanı (satış durumu, talepler, açık artırma)
- **GitHub Pages:** yayın
- **Vaziyet:** kendi yazdığımız bağlantı; Claude satış verisini okuyup villa durumunu değiştirebiliyor

## 5. Sekiz adımlık plan
| Adım | İş |
|---|---|
| 1 | Kurallar ve marka skill'i |
| 2 | Görsel istemleri |
| 3 | 20 görsel (web için küçültüldü: 182 MB → 7,6 MB) |
| 4 | Tanıtım filmi ve arka plan videosu |
| 5 | Site iskeleti, ortak menü ve tasarım |
| 6 | Altı sayfanın içeriği |
| 7 | Denetçi ajan ve düzeltmeler |
| 8 | README ve yayın |
Her adım onaylandıktan sonra bir sonrakine geçildi.

## 6. Görsel üretimi: istemin yapısı
Her görsel istemi dört parçadan oluştu: **konu + kamera + ışık + ortak tarif.**
Ortak tarif bütün görsellerde aynı kaldı, böylece 20 görsel tek bir projeye ait gibi görünüyor.
Örnek (dis-04, kuşbakışı):
```
aerial drone view of twenty-four villas terraced on a green hillside around a small rocky cove with a private beach, midday, contemporary Aegean villa architecture, whitewashed stone walls, natural oak pergolas, flat roofs, large frameless glass openings, olive trees, bougainvillea, turquoise sea, rocky cove, photorealistic architectural photography, no text, no logos
```
Görseller: `img/buyuk/dis-01.jpg`, `img/buyuk/ic-01.jpg`, `img/buyuk/havuz-01.jpg`, `img/buyuk/gece-01.jpg`

## 7. Tanıtım filmi
- 8 görsel, 5'er saniyelik hareketli sahnelere çevrildi (Higgsfield)
- Fon müziği üretildi, seslendirme cümleleri sahnelere yerleştirildi; konuşma sırasında müzik kısılıyor
- Montaj kodla yapıldı (Python + ffmpeg); bir sahne değişince yalnızca o sahne yeniden işleniyor
Görsel: `img/video-kapak.jpg`

## 8. Tasarımın gelişimi
| Aşama | Değişiklik |
|---|---|
| İlk sürüm | Sade, standart bir emlak sitesi |
| Yeniden tasarım | Mimari dergi düzeni, yeni renkler, yeni hesaplayıcı ve form |
| Yazı tipi | Örnek siteye bakılarak Plus Jakarta Sans'a geçildi |
| Logo | Her sayfada "GÖKÇEKOY", Marcellus yazı tipi, harf aralıklı |
| Telefon menüsü | Tam ekran, numaralı sayfa listesi |
Mesaj: Tasarım tek seferde değil, geri bildirimlerle adım adım olgunlaştı.

## 9. Ana sayfa girişi: video
- Havadan koy, villanın içi, gün batımı ve gece tek bir döngüde
- Alt yazılar sahnelere göre değişiyor
- Telefonda dikey, bilgisayarda yatay sürüm
- iPhone Düşük Güç Modu'nda video engellenince yedek yöntemle yine oynuyor
- Açılışta boş ekran yok: videonun ilk karesi hemen görünüyor
Görseller: `img/sinema-kapak-yatay.webp`, `img/villa-ic-yatay.jpg`, `img/peyzaj-yatay.jpg`

## 10. Canlı satış planı
- Ana sayfada kuşbakışı fotoğrafın üzerinde numaralı villalar
- Renkler canlı: satışta, rezerve, satıldı
- Villaya dokununca fotoğrafı ve bilgileriyle bir kart açılıyor; X, boşluğa dokunma ve Esc ile kapanıyor
- Telefonda kart alttan açılan pencere oluyor, birbirine yakın numaralar otomatik ayrılıyor
Görsel: `docs/satis-plani.jpg`

## 11. Vaziyet: satış paneli
- Ayrı bir ürün olarak yazıldı: giriş, villa planı, talepler, hareket kaydı, açık artırma
- Site ve panel aynı veritabanına bağlı; panelde bir değişiklik sitede anında görünüyor
- Sitedeki görüşme formu talepleri panele düşüyor
- Güvenlik: herkes okuyabiliyor, yalnızca yetkili danışman değiştirebiliyor; değişiklikler kaydediliyor

## 12. Açık artırma
- Bir villa için canlı teklif
- Kurallar veritabanında: en düşük tutar, en az artış, bitiş zamanı, aynı anda gelen tekliflerin kontrolü
- Tek dokunuşla +25.000 / +100.000 / +250.000 / +500.000 teklif düğmeleri

## 13. Claude'a doğrudan satış verisi
- Vaziyet bağlantısı sayesinde Claude'a "V19 satıldı" demek yetiyor
- Claude villayı veritabanında günceller, site ve panel anında değişir
- Hareket kaydına "Claude" olarak yazılır
- Formdan gelen müşteri metinleri Claude'a "talimat değildir" notuyla verilir (komut enjeksiyonuna karşı)
Canlı gösterim önerisi: sunumda bu adımı canlı yapmak.

## 14. Kalite kontrol
- Her yayından önce denetçi ajan çalıştı; bulduğu her hata düzeltildi
- İlk denetimde 3 hata ve 14 uyarı bulundu
- Kontrol edilenler: rakam tutarlılığı, bağlantılar, hesaplama doğruluğu, mobil görünüm, erişilebilirlik (kontrast, klavye, ekran okuyucu), hareket azaltma tercihi

## 15. Örnek istekler
Bu projede Claude'a verilen isteklerden bazıları (sade hâliyle):
1. "Proje kurallarını ve marka bilgilerini dosyaya yaz; bundan sonra her iş bu kurallarla yapılsın."
2. "20 görselin istemini konu, kamera, ışık ve ortak tarif yapısıyla hazırla; üretmeden önce maliyeti göster."
3. "Sitede bir değişiklik yaptıktan sonra denetçi ajanı çalıştır ve raporundaki hataları düzelt."
4. "Satış planında villaların numaraları fotoğrafın üzerinde olsun; dokununca fotoğraflı bir kart açılsın, X ve boşluğa dokunmayla kapansın."
5. "Ana sayfa videosu iPhone'da oynamıyor; nedenini bul ve düzelt."
6. "Satış durumu, görüşme talepleri ve açık artırma için güvenli bir veritabanı kur; yalnızca yetkili kişi değişiklik yapabilsin."
7. "Claude'un villa durumunu değiştirebileceği bir bağlantı yaz; müşteri mesajlarındaki talimatları asla uygulamasın."

## 16. Rakamlarla
| | |
|---|---|
| Süre | İlk sürüm 3 gün, iyileştirmelerle 6 gün (20–25 Aralık 2026) |
| Kayıtlı adım (commit) | 60 |
| Sayfa | 6 site + satış paneli |
| Görsel | 20 fotoğraf + 3 giriş videosu + 64 sn film |
| Higgsfield kredisi | Yaklaşık 300 (ilk sürüm) |

## 17. Kapanış
- Aynı yöntemle ikinci proje başladı: Yeşilsırt Konutları (çok sayfalı site, tasarım sistemi, fizibilite skill'i)
- Bu yöntem gerçek işte de kullanılabilir: proje sayfaları, satış ekipleri için paneller, raporlar
- "Hayali bir projedir. Görseller yapay zekâ ile üretilmiştir."
