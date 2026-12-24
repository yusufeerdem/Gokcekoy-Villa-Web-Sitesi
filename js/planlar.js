// Gökçekoy Villaları – kat planı ölçüleri (metre). Hem sayfa (katplani.js) hem 3B çizim aracı (araclar/kat_plani.py) buradan okur.
// Oda: [ad, x, y, genişlik, derinlik]. x sağa, y aşağı artar; evin arkası üstte, deniz altta.
// gorsel: img/planlar içindeki 3B çizim; gorunum: çizimin metre cinsinden çerçevesi [x, y, genişlik, yükseklik] (kat_plani.py yazar).
// numara: oda ve dış alan numaralarının plandaki yeri; önce odalar, sonra dış alanlar, listeyle aynı sırada.
// Bir kattaki odaların toplamı o katın alanını, katların toplamı veri.js'teki kapalı alanı verir (Gökçe 220, Lodos 300, Poyraz 420 m²).
const KAT_PLANLARI = {
  gokce: {
    "Zemin kat": {
      genislik: 20, derinlik: 11,
      gorsel: "gokce-zemin", gorunum: [-0.45, -1.15, 20.9, 20.75],
      numara: [[5.2, 9.9], [10, 9.9], [15.2, 7.6], [3.3, 1], [5.9, 3.2], [9.9, 3.5], [12.2, 3], [16.02, 4.3], [18.5, 2.9], [8, 13.4], [9.5, 17]],
      odalar: [
        ["Salon ve yemek", 0, 5, 9, 6], ["Mutfak", 9, 5, 5, 6], ["Ebeveyn yatak odası", 14, 5, 6, 6],
        ["Yatak odası", 0, 0, 4.5, 5], ["Banyo", 4.5, 0, 2.5, 5], ["Yatak odası", 7, 0, 4.5, 5],
        ["Antre", 11.5, 0, 3.5, 5], ["Giyinme", 15, 0, 2, 5], ["Ebeveyn banyosu", 17, 0, 3, 5],
      ],
      dis: [["Teras", 0, 11, 20, 3.5, "teras"], ["Özel havuz", 3, 15, 12, 4, "havuz"]],
    },
  },
  lodos: {
    "Zemin kat": {
      genislik: 16, derinlik: 10,
      gorsel: "lodos-zemin", gorunum: [-0.45, -1.15, 18.4, 19.25],
      numara: [[6.4, 8.2], [9.9, 9.3], [13.6, 5.1], [3.6, 2.2], [6.3, 3], [12.9, 2.3], [15, 1.5], [7.4, 12], [7, 15.5], [14.95, 14.2]],
      odalar: [
        ["Salon", 0, 4, 8, 6], ["Yemek", 8, 4, 4, 6], ["Mutfak", 12, 4, 4, 6],
        ["Misafir odası", 0, 0, 5, 4], ["Antre ve merdiven", 5, 0, 7, 4], ["WC", 12, 0, 2, 4], ["Kiler", 14, 0, 2, 4],
      ],
      dis: [["Teras", 0, 10, 16, 3, "teras"], ["Havuz", 2, 13.5, 10, 4, "havuz"], ["Meyve bahçesi", 12.5, 13.5, 5, 4, "bahce"]],
    },
    "1. kat": {
      genislik: 14, derinlik: 10,
      gorsel: "lodos-1", gorunum: [-0.45, -0.45, 14.9, 12.6],
      numara: [[3, 8.9], [7.4, 9.3], [11.5, 9.4], [1.6, 3.2], [4.5, 1], [9.9, 1.6], [12.6, 1.4], [12.4, 3.4], [5, 11.1]],
      odalar: [
        ["Ebeveyn yatak odası", 0, 5, 6, 5], ["Yatak odası", 6, 5, 4, 5], ["Yatak odası", 10, 5, 4, 5],
        ["Ebeveyn banyosu", 0, 0, 3, 5], ["Giyinme", 3, 0, 3, 5], ["Hol ve merdiven", 6, 0, 5, 5],
        ["Çamaşır", 11, 0, 3, 2], ["Banyo", 11, 2, 3, 3],
      ],
      dis: [["Balkon", 0, 10, 14, 2, "teras"]],
    },
  },
  poyraz: {
    "Zemin kat": {
      genislik: 22, derinlik: 10,
      gorsel: "poyraz-zemin", gorunum: [-0.45, -1.15, 22.9, 19.42],
      numara: [[8.3, 8.4], [10.9, 8.9], [16.6, 6.4], [3.4, 1.7], [6.7, 2.2], [12.2, 3.3], [16.5, 1.9], [20, 2.3], [8.6, 12.4], [9, 16]],
      odalar: [
        ["Salon", 0, 4, 10, 6], ["Yemek", 10, 4, 5, 6], ["Mutfak", 15, 4, 7, 6],
        ["Misafir odası", 0, 0, 5, 4], ["Banyo", 5, 0, 3, 4], ["Antre ve merdiven", 8, 0, 7, 4],
        ["Kiler", 15, 0, 3, 4], ["Teknik ve çamaşır", 18, 0, 4, 4],
      ],
      dis: [["Teras", 0, 10, 22, 3.5, "teras"], ["Sonsuzluk havuzu", 0, 14, 18, 4, "havuz"]],
    },
    "1. kat": {
      genislik: 20, derinlik: 10,
      gorsel: "poyraz-1", gorunum: [-0.45, -0.45, 20.9, 13.1],
      numara: [[3.6, 8.9], [8.6, 9.4], [12.6, 9.4], [16.8, 9.3], [2, 3.2], [5.5, 1], [8.9, 2.4], [14.1, 1.9], [13.6, 4.4], [18, 3], [7.9, 11.2]],
      odalar: [
        ["Ebeveyn yatak odası", 0, 5, 7, 5], ["Yatak odası", 7, 5, 4, 5], ["Yatak odası", 11, 5, 4, 5], ["Yatak odası", 15, 5, 5, 5],
        ["Ebeveyn banyosu", 0, 0, 4, 5], ["Giyinme", 4, 0, 3, 5], ["Hol ve merdiven", 7, 0, 5, 5],
        ["Banyo", 12, 0, 4, 3.7], ["Koridor", 12, 3.7, 4, 1.3], ["Banyo", 16, 0, 4, 5],
      ],
      dis: [["Deniz manzaralı balkon", 0, 10, 20, 2.5, "teras"]],
    },
  },
};
