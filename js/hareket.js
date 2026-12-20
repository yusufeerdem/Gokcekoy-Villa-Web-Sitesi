// Gökçekoy Villaları – kaydırmaya bağlı hareketler
// 1. [data-acilis] görseller ekrana girince perde gibi açılır; [data-acilis-grup] içindekiler sırayla açılır.
// 2. Yatay şerit (#villaTipleri): sayfa aşağı kaydırıldıkça villa panoları yana kayar.
// Hareket azaltma tercihi açıksa hiçbir şey hareket etmez; her şey normal yerinde görünür.

(function () {
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (azHareket) { document.documentElement.classList.add("hareketsiz"); return; }
  document.documentElement.classList.add("hareketli");

  // ---------- Görsel açılımları ----------
  document.querySelectorAll("[data-acilis-grup]").forEach((g) =>
    [...g.querySelectorAll("img")].forEach((img, i) => {
      img.setAttribute("data-acilis", "");
      img.style.transitionDelay = `${i * 120}ms`;
    }));
  const gozlemci = new IntersectionObserver((kayitlar) => {
    kayitlar.forEach((k) => {
      if (k.isIntersecting) { k.target.classList.add("acildi"); gozlemci.unobserve(k.target); }
    });
  }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll("[data-acilis]").forEach((e) => gozlemci.observe(e));

  // ---------- Yatay şerit ----------
  const yatay = document.getElementById("villaTipleri");
  if (yatay) {
    const serit = yatay.querySelector(".yatay-serit");
    let bekleyen = false;
    const guncelle = () => {
      bekleyen = false;
      const r = yatay.getBoundingClientRect();
      const mesafe = yatay.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / mesafe));
      const tasma = serit.scrollWidth - window.innerWidth;
      serit.style.transform = `translate3d(${-p * Math.max(0, tasma)}px, 0, 0)`;
    };
    const boyutla = () => {
      // Bölümün yüksekliği, şeridin taşan genişliği kadar uzar: 1 px dikey = 1 px yatay
      const tasma = Math.max(0, serit.scrollWidth - window.innerWidth);
      yatay.style.height = `${window.innerHeight + tasma}px`;
      guncelle();
    };
    window.addEventListener("scroll", () => { if (!bekleyen) { bekleyen = true; requestAnimationFrame(guncelle); } }, { passive: true });
    // Telefonda adres çubuğu açılıp kapanınca yükseklik değişir; yalnızca genişlik değişince yeniden ölç
    let sonGenislik = window.innerWidth;
    window.addEventListener("resize", () => { if (window.innerWidth !== sonGenislik) { sonGenislik = window.innerWidth; boyutla(); } });
    // Klavyeyle ekran dışındaki bir panonun düğmesine gelinince sayfayı o panoya kaydır
    const sahne = yatay.querySelector(".yatay-sahne");
    serit.addEventListener("focusin", (e) => {
      const pano = e.target.closest(".yatay-pano");
      if (!pano) return;
      // Tarayıcının kendi odak kaydırması bittikten sonra doğru konuma geç
      setTimeout(() => {
        sahne.scrollLeft = 0;
        const solBosluk = parseFloat(getComputedStyle(serit).paddingLeft) || 0;
        window.scrollTo({ top: yatay.offsetTop + Math.max(0, pano.offsetLeft - solBosluk), behavior: "instant" });
      }, 0);
    });
    // Panolar villalar.js tarafından çizildikten sonra ölç
    requestAnimationFrame(boyutla);
    window.addEventListener("load", boyutla);
  }
})();
