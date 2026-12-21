// Gökçekoy Villaları – sitenin TEK veri kaynağı
// Villa tipleri, fiyatlar ve 24 villanın satış durumu burada tutulur.
// Bir villa satıldığında yalnızca bu dosyadaki "durum" değiştirilir; tüm sayfalar kendiliğinden güncellenir.
// Değerler .claude/skills/gokcekoy-marka/SKILL.md ile aynı olmalıdır.

// Projenin genel bilgileri (skill'deki "Proje özeti" tablosuyla aynı)
const PROJE = { villaSayisi: 24, toplamAlan: 60000, denizeUzaklik: 150, teslim: 2028 };

const VILLA_TIPLERI = {
  gokce:  { ad: "Gökçe",  oda: "3+1", kapali: 220, arsa: 450, fiyat: 32500000, ozellik: "Özel havuz",
            gorsel: "dis-01", konum: "Sahile en yakın sıra",
            aciklama: "Tek katlı yaşamı sevenler için; bütün odalar bahçeye ve havuza açılır." },
  lodos:  { ad: "Lodos",  oda: "4+1", kapali: 300, arsa: 600, fiyat: 44000000, ozellik: "Havuz ve meyve bahçesi",
            gorsel: "dis-02", konum: "Yamacın orta kademesi",
            aciklama: "Kalabalık aileler için iki katlı; zeytin ve narenciye ağaçlı kendi bahçesiyle." },
  poyraz: { ad: "Poyraz", oda: "5+1", kapali: 420, arsa: 900, fiyat: 68000000, ozellik: "Sonsuzluk havuzu, tam deniz manzarası",
            gorsel: "dis-03", konum: "Yamacın en üst kademesi",
            aciklama: "Koyun tamamını gören yamaçta; ufukla birleşen sonsuzluk havuzu." },
};

// Her villa tipinin inceleme galerisi: [dosya adı, açıklama]
// Görseller img/buyuk ve img/kucuk klasörlerindedir; tipler arasında tekrar eden görsel yoktur.
const VILLA_GORSELLERI = {
  gokce: [
    ["dis-01", "Gökçe villa ve özel havuzu"], ["dis-05", "Begonvilli giriş avlusu"],
    ["ic-02", "Traverten adalı mutfak"], ["ic-03", "Deniz manzaralı yatak odası"],
    ["havuz-03", "Zeytin ağaçlı özel havuz"], ["sahil-01", "Villadan birkaç adımda özel plaj"],
  ],
  lodos: [
    ["dis-02", "Lodos villa ve meyve bahçesi"], ["ic-05", "Pergola altında yemek alanı"],
    ["ic-01", "Çerçevesiz camlı salon"], ["havuz-02", "Şezlonglu havuz başı"],
    ["havuz-04", "Havuz ve terasa tepeden bakış"], ["gece-01", "Mavi saatte aydınlatılmış villa"],
  ],
  poyraz: [
    ["dis-03", "Yamaçtaki Poyraz villa"], ["havuz-01", "Gün batımında sonsuzluk havuzu"],
    ["ic-04", "Taş küvetli ebeveyn banyosu"], ["gece-02", "Yıldızların altında teras"],
    ["sahil-02", "Koydaki ahşap iskele"], ["gece-03", "Gece ışıklarıyla koy"],
  ],
};

// durum: "satista" | "rezerve" | "satildi"
// Poyraz villaları yamacın en üstünde (V01–V06), Lodos ortada (V07–V14), Gökçe sahile yakın (V15–V24)
const VILLALAR = [
  { no: "V01", tip: "poyraz", durum: "satildi" },
  { no: "V02", tip: "poyraz", durum: "satista" },   // açık artırmada
  { no: "V03", tip: "poyraz", durum: "satildi" },
  { no: "V04", tip: "poyraz", durum: "satildi" },
  { no: "V05", tip: "poyraz", durum: "rezerve" },
  { no: "V06", tip: "poyraz", durum: "satista" },
  { no: "V07", tip: "lodos",  durum: "satildi" },
  { no: "V08", tip: "lodos",  durum: "satildi" },
  { no: "V09", tip: "lodos",  durum: "satista" },
  { no: "V10", tip: "lodos",  durum: "satildi" },
  { no: "V11", tip: "lodos",  durum: "satista" },
  { no: "V12", tip: "lodos",  durum: "rezerve" },
  { no: "V13", tip: "lodos",  durum: "satista" },
  { no: "V14", tip: "lodos",  durum: "satista" },
  { no: "V15", tip: "gokce",  durum: "satildi" },
  { no: "V16", tip: "gokce",  durum: "satildi" },
  { no: "V17", tip: "gokce",  durum: "satista" },
  { no: "V18", tip: "gokce",  durum: "satildi" },
  { no: "V19", tip: "gokce",  durum: "satista" },
  { no: "V20", tip: "gokce",  durum: "rezerve" },
  { no: "V21", tip: "gokce",  durum: "satista" },
  { no: "V22", tip: "gokce",  durum: "satista" },
  { no: "V23", tip: "gokce",  durum: "satista" },
  { no: "V24", tip: "gokce",  durum: "satista" },
];

const DURUM_ADLARI = { satista: "Satışta", rezerve: "Rezerve", satildi: "Satıldı" };

// Yardımcı: duruma göre villa sayısı, ör. sayac("satildi") -> 9
function sayac(durum, tip) {
  return VILLALAR.filter((v) => v.durum === durum && (!tip || v.tip === tip)).length;
}

// Yardımcı: Türkçe para biçimi, ör. 32500000 -> "₺32.500.000"
function tl(sayi) {
  return "₺" + Math.round(sayi).toLocaleString("tr-TR");
}
