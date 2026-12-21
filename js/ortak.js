// Veritabanından gelen metni HTML'e yazmadan önce kaçır (kod çalıştırma açığına karşı)
const kacis = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Gökçekoy Villaları – tüm sayfaların ortak parçaları
// Menü ve alt bilgi YALNIZCA burada tanımlanır; her sayfadaki
// <header data-ortak="menu"> ve <footer data-ortak="alt"> etiketlerinin içine buradan yazılır.

const MENU = [
  { dosya: "index.html",    ad: "Ana Sayfa" },
  { dosya: "proje.html",    ad: "Proje" },
  { dosya: "villalar.html", ad: "Villalar" },
  { dosya: "galeri.html",   ad: "Galeri" },
  { dosya: "konum.html",    ad: "Konum" },
  { dosya: "iletisim.html", ad: "İletişim" },
];

// Şu an açık olan sayfanın dosya adı (ana sayfa adreste görünmeyebilir)
const aktifSayfa = location.pathname.split("/").pop() || "index.html";

function menuyuOlustur() {
  const yer = document.querySelector('[data-ortak="menu"]');
  if (!yer) return;
  const baglantilar = MENU.map((m) =>
    `<a href="${m.dosya}"${m.dosya === aktifSayfa ? ' class="aktif" aria-current="page"' : ""}>${m.ad}</a>`
  ).join("");
  yer.className = "ust-menu";
  yer.innerHTML = `
    <div class="kapsayici ust-menu-ic">
      <a href="index.html" class="logo">Gökçekoy<span>villaları</span></a>
      <button class="menu-dugme" aria-label="Menüyü aç" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="menu">${baglantilar}<a href="iletisim.html#form" class="dugme">Görüşme ayarla</a></nav>
    </div>`;

  // Mobil menü aç/kapa
  const dugme = yer.querySelector(".menu-dugme");
  dugme.addEventListener("click", () => {
    const acik = yer.classList.toggle("menu-acik");
    dugme.setAttribute("aria-expanded", String(acik));
  });

  // Sayfa kaydırılınca menüye zemin rengi ver (görselli sayfa başlıklarında okunaklı olsun)
  const zemin = () => yer.classList.toggle("dolu", window.scrollY > 30);
  window.addEventListener("scroll", zemin, { passive: true });
  zemin();
}

function altBilgiyiOlustur() {
  const yer = document.querySelector('[data-ortak="alt"]');
  if (!yer) return;
  const satilan = sayac("satildi");
  yer.className = "alt-bilgi";
  yer.innerHTML = `
    <div class="kapsayici alt-izgara">
      <div>
        <a href="index.html" class="logo">Gökçekoy<span>villaları</span></a>
        <p>Denizin en sakin hâli.</p>
      </div>
      <nav aria-label="Alt menü">${MENU.map((m) => `<a href="${m.dosya}">${m.ad}</a>`).join("")}</nav>
      <div>
        <p class="alt-baslik">Satış durumu</p>
        <p>${VILLALAR.length} villanın <strong>${VILLALAR.length - satilan}</strong> tanesi satışta veya rezerve, <strong>${satilan}</strong> tanesi satıldı.</p>
        <p style="margin-top:14px">Satış ofisi her gün 10.00–19.00</p>
      </div>
    </div>
    <p class="kapsayici alt-not">Hayali bir projedir. Görseller yapay zekâ ile üretilmiştir; fiyatlar ve bilgiler gerçek değildir.</p>`;
}

// Sayfalardaki data-proje="…" alanlarını veri.js'teki PROJE nesnesinden doldurur (elle yazılmış rakam kalmasın)
function projeBilgileriniDoldur() {
  // 10.000 ve üstü sayılar binlik ayraçla yazılır (60.000); yıl gibi küçük sayılar olduğu gibi kalır
  document.querySelectorAll("[data-proje]").forEach((e) => {
    const v = PROJE[e.dataset.proje];
    e.textContent = typeof v === "number" && v >= 10000 ? v.toLocaleString("tr-TR") : v;
  });
}

menuyuOlustur();
altBilgiyiOlustur();
projeBilgileriniDoldur();
