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
      <a href="index.html" class="logo">Gökçekoy<span>Villaları</span></a>
      <button class="menu-dugme" aria-label="Menüyü aç" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="menu">${baglantilar}<a href="iletisim.html#form" class="dugme dugme-kiremit dugme-kucuk">Bilgi Al</a></nav>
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
        <a href="index.html" class="logo">Gökçekoy<span>Villaları</span></a>
        <p>Denizin en sakin hâli.</p>
      </div>
      <nav>${MENU.map((m) => `<a href="${m.dosya}">${m.ad}</a>`).join("")}</nav>
      <div>
        <p class="alt-etiket">SATIŞ DURUMU</p>
        <p><strong>${VILLALAR.length - satilan}</strong> villa satışta / rezervede,
           <strong>${satilan}</strong> villa satıldı.</p>
      </div>
    </div>
    <p class="kapsayici alt-not">Hayali bir projedir. Görseller yapay zekâ ile üretilmiştir; fiyatlar ve bilgiler gerçek değildir.</p>`;
}

menuyuOlustur();
altBilgiyiOlustur();
