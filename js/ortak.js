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
  // Logo her sayfada yalnızca "Gökçekoy": kıyı yazı tipiyle, geniş aralıklı büyük harfler
  const logo = `<a href="index.html" class="logo logo-kiyi" aria-label="Gökçekoy Villaları, ana sayfa">Gökçekoy</a>`;
  const ok = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>`;
  const tamListe = MENU.map((m, i) =>
    `<li style="--sira:${i}"><a href="${m.dosya}"${m.dosya === aktifSayfa ? ' class="aktif" aria-current="page"' : ""}>` +
    `<span class="tam-menu-no" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><span class="tam-menu-ad">${m.ad}</span>${ok}</a></li>`
  ).join("");
  const satista = sayac("satista");
  yer.innerHTML = `
    <div class="kapsayici ust-menu-ic">
      ${logo}
      <button class="menu-dugme" type="button" aria-controls="tamMenu" aria-expanded="false">
        <span class="menu-dugme-yazi">Menü</span><span class="menu-cizgiler" aria-hidden="true"><i></i><i></i><i></i></span>
      </button>
      <nav class="menu" aria-label="Ana menü">${baglantilar}<a href="iletisim.html#form" class="dugme">Görüşme ayarla</a></nav>
    </div>
    <div class="tam-menu" id="tamMenu" role="dialog" aria-modal="true" aria-label="Menü" hidden>
      <div class="kapsayici tam-menu-ic">
        <div class="tam-menu-ust">
          ${logo}
          <button class="tam-menu-kapat" type="button"><span aria-hidden="true" class="kapat-isaret"></span>Kapat</button>
        </div>
        <p class="tam-menu-durum"><b aria-hidden="true"></b><span id="menuDurum">${VILLALAR.length} villanın ${satista} tanesi satışta</span></p>
        <nav aria-label="Sayfalar"><ol class="tam-menu-liste">${tamListe}</ol></nav>
        <a href="iletisim.html#form" class="dugme dugme-acik tam-menu-cta">Görüşme ayarlayın</a>
        <p class="tam-menu-not">Satış ofisi her gün 10.00–19.00 açık.</p>
      </div>
    </div>`;

  // Telefon menüsü: tam ekran açılır; Esc ve "Kapat" kapatır, odak menü içinde kalır
  const dugme = yer.querySelector(".menu-dugme");
  const panel = yer.querySelector(".tam-menu");
  const kapat = panel.querySelector(".tam-menu-kapat");
  const odaklanabilir = () => [...panel.querySelectorAll("a, button")];
  let kapatmaZamani;
  function ac() {
    clearTimeout(kapatmaZamani);
    panel.hidden = false;
    document.documentElement.classList.add("menu-kilit");
    requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add("acik")));
    dugme.setAttribute("aria-expanded", "true");
    kapat.focus();
  }
  function kapa() {
    panel.classList.remove("acik");
    document.documentElement.classList.remove("menu-kilit");
    dugme.setAttribute("aria-expanded", "false");
    kapatmaZamani = setTimeout(() => { panel.hidden = true; }, 450);
    // Masaüstü düzenine geçildiyse düğme gizlidir; odak logoya gider
    (dugme.offsetParent ? dugme : yer.querySelector(".logo")).focus();
  }
  dugme.addEventListener("click", ac);
  kapat.addEventListener("click", kapa);
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { kapa(); return; }
    if (e.key !== "Tab") return;
    const o = odaklanabilir(), ilk = o[0], son = o[o.length - 1];
    if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); son.focus(); }
    else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk.focus(); }
  });
  // Aynı sayfadaki bir bölüme giden bağlantıda menü kapansın
  panel.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { if (!panel.hidden) kapa(); }));
  // Ekran genişleyip masaüstü menüsüne geçilirse açık panel kapanır
  matchMedia("(min-width: 761px)").addEventListener("change", (m) => { if (m.matches && !panel.hidden) kapa(); });

  // Sayfa kaydırılınca menüye zemin rengi ver (görselli sayfa başlıklarında okunaklı olsun)
  const zemin = () => yer.classList.toggle("dolu", window.scrollY > 30);
  window.addEventListener("scroll", zemin, { passive: true });
  zemin();
}

function altBilgiyiOlustur() {
  // Telefon menüsündeki canlı satış satırı da burada güncellenir (canli.js her değişiklikte çağırır)
  const menuDurum = document.getElementById("menuDurum");
  if (menuDurum) menuDurum.textContent = `${VILLALAR.length} villanın ${sayac("satista")} tanesi satışta`;
  const yer = document.querySelector('[data-ortak="alt"]');
  if (!yer) return;
  const satilan = sayac("satildi");
  yer.className = "alt-bilgi";
  yer.innerHTML = `
    <div class="kapsayici alt-izgara">
      <div>
        <a href="index.html" class="logo logo-kiyi" aria-label="Gökçekoy Villaları, ana sayfa">Gökçekoy</a>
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


// Sayfa başlarındaki döngü videoları (ör. villalar.html): ekran yönüne göre dikey ya da yatay sürüm,
// yalnızca ekrandayken oynar, hareket azaltmada oynamaz. iPhone Düşük Güç Modu'nda video kendiliğinden
// oynatılamazsa aynı MP4 bir <img> olarak gösterilir (Safari görsel içindeki videoyu her koşulda oynatır).
document.addEventListener("DOMContentLoaded", () => {
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".basi-video").forEach((video) => {
    if (azHareket) { video.remove(); return; }   // ilk kare görseli kalır
    const dikey = innerHeight >= innerWidth;
    video.muted = true;
    video.src = dikey ? video.dataset.dikey : video.dataset.yatay;
    let gorselde = false;
    const gorseleGec = () => {
      if (gorselde) return; gorselde = true;
      const img = document.createElement("img");
      img.className = "basi-video"; img.alt = ""; img.setAttribute("aria-hidden", "true");
      img.src = video.src;
      img.addEventListener("load", () => video.replaceWith(img), { once: true });
      img.addEventListener("error", () => { gorselde = false; }, { once: true });   // desteklenmiyorsa ilk kare görseli kalır
    };
    // Biraz indikten sonra başlar: canplaythrough gelince ya da en geç 1,2 sn sonra; baştaki takılmayı önler
    let hazir = false, ekranda = false;
    const hazirOl = () => { if (hazir) return; hazir = true; if (ekranda) oynat(); };
    video.addEventListener("canplaythrough", hazirOl, { once: true });
    setTimeout(hazirOl, 1200);
    const oynat = () => {
      if (gorselde || !hazir) return;
      const p = video.play();
      if (p) p.catch((h) => { if (h && h.name === "NotAllowedError") gorseleGec(); });
    };
    video.addEventListener("playing", () => video.classList.add("oynuyor"), { once: true });
    addEventListener("touchend", oynat, { once: true, passive: true });   // ilk dokunuşta bir kez daha dene
    new IntersectionObserver(([k]) => { ekranda = k.isIntersecting; if (ekranda) oynat(); else if (!gorselde) video.pause(); }, { threshold: 0.1 }).observe(video);
  });
});
