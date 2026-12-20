// Gökçekoy Villaları – ana sayfa sinematik girişi
// Sayfa kaydırıldıkça koyun drone çekimi kare kare ilerler ve gündüzden geceye geçer.
// Kareler img/sinema/ klasöründedir (telefonda k/ 720 px, bilgisayarda b/ 1280 px, WebP).
// Hareket azaltma tercihi açıksa ilk kare sabit görüntü olarak kalır, yazılar alt alta gösterilir.

(function () {
  const bolum = document.getElementById("sinema");
  if (!bolum) return;
  const tuval = bolum.querySelector("canvas");
  const ctx = tuval.getContext("2d");
  const sahneler = [...bolum.querySelectorAll("[data-bas]")];
  const cubuk = bolum.querySelector(".sinema-ilerleme span");
  const KARE_SAYISI = 118;
  const klasor = window.innerWidth > 900 ? "b" : "k";
  const kareler = new Array(KARE_SAYISI);
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const yol = (i) => `img/sinema/${klasor}/${String(i + 1).padStart(3, "0")}.webp`;

  // Tuvali ekranı kaplayacak biçimde boyutla (keskin görüntü için piksel yoğunluğu hesaba katılır)
  function boyutla() {
    const oran = Math.min(window.devicePixelRatio || 1, 2);
    tuval.width = Math.round(tuval.clientWidth * oran);
    tuval.height = Math.round(tuval.clientHeight * oran);
    ciz(sonCizilen, true);
  }

  // Kareyi "cover" mantığıyla çiz: ekranı doldurur, taşan kısım kırpılır
  let sonCizilen = 0;
  function ciz(i, zorla) {
    // İstenen kare henüz yüklenmediyse en yakın yüklenmiş kareyi kullan
    let k = i;
    while (k > 0 && !(kareler[k] && kareler[k].complete && kareler[k].naturalWidth)) k--;
    const img = kareler[k];
    if (!img || !img.naturalWidth) return;
    if (k === sonCizilen && !zorla) return;
    sonCizilen = k;
    const W = tuval.width, H = tuval.height;
    const olcek = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * olcek, h = img.naturalHeight * olcek;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  }

  // Bölüm içinde ne kadar ilerlendiği (0–1)
  function ilerleme() {
    const r = bolum.getBoundingClientRect();
    const mesafe = bolum.offsetHeight - window.innerHeight;
    return Math.min(1, Math.max(0, -r.top / mesafe));
  }

  let bekleyen = false;
  function guncelle() {
    bekleyen = false;
    if (azHareket) return;
    const p = ilerleme();
    ciz(Math.round(p * (KARE_SAYISI - 1)));
    if (cubuk) cubuk.style.transform = `scaleX(${p})`;
    // Her yazı kendi aralığında belirir ve kaybolur
    sahneler.forEach((s) => {
      const bas = +s.dataset.bas, son = +s.dataset.son;
      const ic = Math.min(1, (p - bas) / 0.06, (son - p) / 0.06);
      const gorunur = Math.max(0, Math.min(1, ic));
      s.style.opacity = gorunur;
      s.style.transform = `translateY(${(1 - gorunur) * 24}px)`;
      const gizli = gorunur < 0.5;
      s.setAttribute("aria-hidden", String(gizli));
      s.inert = gizli;   // görünmeyen sahnedeki düğmeler klavye odağı almaz
    });
    bolum.classList.toggle("gece", p > 0.5);
  }
  function kaydirildi() { if (!bekleyen) { bekleyen = true; requestAnimationFrame(guncelle); } }

  // İlk kareyi hemen, kalanları sırayla yükle (önce her 6. kare, sonra aradakiler: kaba-ince)
  function yukle(i) {
    if (kareler[i]) return;
    const img = new Image();
    img.decoding = "async";
    img.src = yol(i);
    img.onload = () => { if (Math.abs(Math.round(ilerleme() * (KARE_SAYISI - 1)) - i) < 6) kaydirildi(); };
    kareler[i] = img;
  }
  yukle(0);
  kareler[0].onload = () => { boyutla(); guncelle(); };
  kareler[0].onerror = guncelle;   // kare gelmese de yazılar görünsün

  if (azHareket) {
    bolum.classList.add("sabit");
    sahneler.forEach((sh) => { sh.removeAttribute("aria-hidden"); sh.inert = false; });
    return;
  }
  guncelle();   // ilk sahneyi hemen göster, diğerlerini gizle (kare beklenmeden)
  const sira = [];
  for (let i = 6; i < KARE_SAYISI; i += 6) sira.push(i);
  for (let i = 1; i < KARE_SAYISI; i++) if (i % 6) sira.push(i);
  let s = 0;
  (function siradaki() {
    for (let n = 0; n < 6 && s < sira.length; n++) yukle(sira[s++]);
    if (s < sira.length) setTimeout(siradaki, 60);
  })();

  window.addEventListener("scroll", kaydirildi, { passive: true });
  let sonGenislik = window.innerWidth;
  window.addEventListener("resize", () => { if (window.innerWidth !== sonGenislik) { sonGenislik = window.innerWidth; boyutla(); } });
})();
