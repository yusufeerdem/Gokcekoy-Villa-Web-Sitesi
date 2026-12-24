# Gökçekoy Villaları

Ege kıyısında 24 villadan oluşan **hayali** bir konut projesi için hazırlanmış, 6 sayfalık tanıtım sitesi.
Fotoğraflar, tanıtım filmi, kat planları, satış planı ve taksit hesaplayıcı dahil her şey Claude ile,
kural dosyaları, bir marka skill'i ve bir denetçi ajan kullanılarak üretildi.

**Canlı site:** https://yusufeerdem.github.io/Gokcekoy-Villa-Web-Sitesi/

![Ana sayfa](docs/ana-sayfa.jpg)

---

## Sitede neler var?

| Sayfa | İçerik |
|---|---|
| [Ana sayfa](https://yusufeerdem.github.io/Gokcekoy-Villa-Web-Sitesi/) | Kendiliğinden dönen giriş videosu ve sahneye göre değişen alt yazılar, tanıtım filmi, canlı satış planı (kuşbakışı fotoğraf üzerinde numaralı villalar), malzemeler, "Gökçekoy'da bir gün", üç villa tipi, fotoğraf mozaiği |
| [Proje](https://yusufeerdem.github.io/Gokcekoy-Villa-Web-Sitesi/proje.html) | Villaların arasında yürüyen aile videosu, mimari yaklaşım, malzemeler, sürdürülebilirlik, rakamlarla proje |
| [Villalar](https://yusufeerdem.github.io/Gokcekoy-Villa-Web-Sitesi/villalar.html) | Villanın içinden denize yürüyüş videosu, canlı açık artırma, her villa için 6 fotoğraflık kaydırmalı galeri, mobilyalı 3B kat planları, tıklanabilir satış planı, karşılaştırma tablosu |
| [Galeri](https://yusufeerdem.github.io/Gokcekoy-Villa-Web-Sitesi/galeri.html) | 20 fotoğraf, kategori filtresi, büyük görünüm (klavye ve kaydırma destekli) |
| [Konum](https://yusufeerdem.github.io/Gokcekoy-Villa-Web-Sitesi/konum.html) | Kodla çizilmiş bölge haritası ve mesafeler |
| [İletişim](https://yusufeerdem.github.io/Gokcekoy-Villa-Web-Sitesi/iletisim.html) | 64 saniyelik tanıtım filmi, taksit hesaplayıcı, görüşme formu |

| Villa sayfası | Satış planı |
|---|---|
| ![Villa sayfası](docs/villa.jpg) | ![Satış planı](docs/satis-plani.jpg) |

| Taksit hesaplayıcı | Telefonda |
|---|---|
| ![Taksit hesaplayıcı](docs/hesaplayici.jpg) | <img src="docs/telefon.jpg" alt="Telefonda villa sayfası" width="260"> |

---

## Nasıl yapıldı?

Proje 8 adımda, her adım onaylandıktan sonra bir sonrakine geçilerek yapıldı.

| Adım | Ne yapıldı | Araç |
|---|---|---|
| 1. Planlama | Proje kuralları (`CLAUDE.md`) ve marka bilgileri (`gokcekoy-marka` skill'i) yazıldı | Claude |
| 2. Görsel istemleri | 20 görselin istemi "konu + kamera + ışık + ortak tarif" yapısıyla yazıldı ([gorsel-plani.md](gorsel-plani.md)) | Claude |
| 3. Görseller | 20 fotogerçekçi görsel üretildi; her biri 1600 px ve 640 px olarak web için küçültüldü (182 MB → 7,6 MB) | Higgsfield (MCP ile Claude'a bağlı) |
| 4. Video | 8 görsel 5'er saniyelik hareketli sahneye çevrildi; fon müziği üretildi; seslendirme cümleleri sahnelere yerleştirildi, konuşmada müzik kısıldı | Higgsfield, ElevenLabs, Python + ffmpeg (`video-uretim/render.py`) |
| 5. İskelet | Ortak menü ve alt bilgi, ortak tasarım, satış durumu verisi | Claude |
| 6. Sayfalar | 6 sayfa, kat planları, satış planı, galeri, hesaplayıcı, form; tasarım kullanıcı geri bildirimiyle "mimari dergi" diline taşındı | Claude |
| 7. Denetim | `gokcekoy-denetci` ajanı siteyi bağımsız olarak denetledi (3 hata, 14 uyarı); hatalar düzeltildi | Claude alt ajanı |
| 8. Yayın | README ve GitHub Pages | GitHub |

**Kullanılan Higgsfield kredisi:** yaklaşık 300 (20 görsel 15, 8 video sahnesi 280, müzik 4).

---

## Claude yapılandırması

| Dosya | Türü | Ne işe yarar |
|---|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Kural dosyası | Sayfalar, klasör düzeni, veri kuralları, tasarım dili, performans ve "yapma" listesi. Claude bu projede her oturumda bu kurallarla çalışır. |
| [`.claude/skills/gokcekoy-marka/SKILL.md`](.claude/skills/gokcekoy-marka/SKILL.md) | Skill | Marka bilgilerinin tek kaynağı: villa bilgileri, satış durumu, renkler, yazı tipleri, üslup, görsel istemlerindeki ortak tarif. Site, video ve ileride yazılacak her içerik bunu kullanır. |
| [`.claude/agents/gokcekoy-denetci.md`](.claude/agents/gokcekoy-denetci.md) | Alt ajan | Veri tutarlılığı, bağlantılar, tarayıcı testi, hesaplama doğruluğu, erişilebilirlik ve tasarım kurallarını denetler. Dosya değiştiremez, kanıtlı rapor verir. |
| Higgsfield | MCP bağlantısı | Claude görsel, video ve müziği doğrudan Higgsfield'a ürettirir. |

**Çalışma akışı:** Claude kuralların içinde kalarak kodu yazar → tarayıcıda test eder → denetçi ajan bağımsız olarak denetler → ❌ maddeler düzeltilir → GitHub'a yüklenir → GitHub Pages siteyi yayınlar.

---

## Teknik notlar

- **Saf HTML, CSS ve JavaScript.** Framework ve derleme adımı yok; tek kütüphane veritabanı bağlantısı için Supabase istemcisi.
- **Giriş videoları:** Ana sayfada havadan koy, villanın içi, gün batımı ve gece tek bir döngüde kendiliğinden oynar; başlığın altındaki yazı sahneye göre değişir. Proje ve Villalar sayfalarının girişinde de döngü videoları var. Hepsi Higgsfield ile üretildi, kaynaktaki 24 fps'te kalır; telefonda dikey (5 MB'ın altında), bilgisayarda yatay sürüm açılır. iPhone Düşük Güç Modu'nda video yine görsel olarak oynar. Hareket azaltma tercihi olanlar için hareketsiz sürüm gösterilir.
- **Canlı satış durumu:** Villaların satış durumu [Vaziyet Satış Paneli](https://yusufeerdem.github.io/vaziyet/)'nin veritabanından (Supabase) okunur ve canlı dinlenir. Panelde bir villa satıldı yapılınca bu site sayfa yenilenmeden güncellenir. Bağlantı kurulamazsa [`js/veri.js`](js/veri.js)'teki bilgiler kullanılır.
- **Görüşme formu:** Gönderilen talepler panele düşer (portföy çalışmasıdır; gerçek bilgi girilmemesi formda belirtilir).
- **Açık artırma:** Villalar sayfasında bir villa için canlı açık artırma var. En düşük tutar, en az artış, bitiş zamanı ve aynı anda gelen tekliflerin kontrolü veritabanında yapılır; teklif sahiplerinin adı ve telefonu yalnızca paneldeki yetkiliye görünür. Hızlı tutar düğmeleri yalnızca tutarı yazar, teklif "Teklif verin" ile gönderilir.
- **Kat planları** yukarıdan bakılan, mobilyalı 3B çizimlerdir; ölçülerden kodla üretilir (Blender, `araclar/kat_plani.py`). Odaya ya da listeye dokununca yeri işaretlenir. Sayfa, odaların toplamını villanın kapalı alanıyla karşılaştırarak kendini doğrular.
- **Sayfalar arası seçim:** `iletisim.html?villa=V09` adresi hesaplayıcıyı ve formu o villayla açar.
- **Performans:** Listelerde 640 px, büyük görünümde 1600 px görsel; görseller tembel yüklenir; videonun ilk karesi görsel olarak hemen görünür, video arkasından gelir.
- **Yazı tipleri** (metin için Plus Jakarta Sans, logo ve menü için Marcellus) sitenin kendi `fonts/` klasöründen yüklenir; dış sunucuya istek yoktur.
- **Önbellek:** CSS ve JS bağlantılarında sürüm numarası (`ortak.css?v=64` gibi) vardır; dosya değişince artırılır, ziyaretçi eski kopyayı görmez.
- **Erişilebilirlik:** Klavye ile gezinme, görünür odak, ekran okuyucu etiketleri, hareket azaltma tercihi.

## Bir villa satıldığında

Danışman Vaziyet Satış Paneli'nde villanın parseline dokunup "Satıldı" der. Değişiklik veritabanına yazılır ve
bu sitede aynı saniyede görünür. Ana sayfadaki sayaç, satış planı, villa sayfasındaki doluluk göstergesi, alt bilgi ve hesaplayıcı kendiliğinden güncellenir.
Ardından skill'deki satış durumu cümlesi de güncellenir (denetçi ajan ikisinin aynı olup olmadığını kontrol eder).

## Klasör yapısı

```
├── index.html, proje.html, villalar.html, galeri.html, konum.html, iletisim.html
├── CLAUDE.md                      # proje kuralları
├── .claude/skills/gokcekoy-marka  # marka skill'i
├── .claude/agents/gokcekoy-denetci.md
├── css/                           # fontlar.css, ortak.css
├── js/                            # veri, ortak parçalar, villalar, kat planları, galeri, hesaplama, canlı plan, açık artırma
├── fonts/                         # Plus Jakarta Sans ve Marcellus (woff2)
├── img/buyuk, img/kucuk           # 20 görsel, iki boyutta
├── img/planlar                   # beş katın 3B planı, iki boyutta
├── araclar/                       # kat planı çizim kodu, video betikleri
├── video/                         # tanıtım filmi, giriş videoları, "bir gün" videosu
├── video-uretim/render.py         # tanıtım filmi montaj kodu
├── gorsel-plani.md                # 20 görselin istemleri
└── docs/                          # README görselleri
```

---

> Bu proje hayalidir. Görseller, video, fiyatlar ve konum yapay zekâ ile üretilmiştir; gerçek bir şirket,
> proje veya yerle ilgisi yoktur. Portföy ve öğrenme amacıyla hazırlanmıştır.
