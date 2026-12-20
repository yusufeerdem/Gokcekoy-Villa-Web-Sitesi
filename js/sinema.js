// Gökçekoy Villaları – ana sayfa sinematik girişi
// Sayfa kaydırıldıkça koyun drone çekimi kare kare ilerler ve gündüzden geceye geçer.
// Kareler img/sinema/ klasöründedir: yatay ekranlarda y/ (16:9), dikey ekranlarda (telefon) d/ (9:16). WebP.
// İki klasör iki ayrı çekimdir; dikey çekim telefonu kırpmadan doldurur, böylece görüntü büyütülmez ve keskin kalır.
// Hareket azaltma tercihi açıksa ilk kare sabit görüntü olarak kalır, yazılar alt alta gösterilir.

(function () {
  const bolum = document.getElementById("sinema");
  if (!bolum) return;
  const tuval = bolum.querySelector("canvas");
  const ctx = tuval.getContext("2d");
  const sahneler = [...bolum.querySelectorAll("[data-bas]")];
  const cubuk = bolum.querySelector(".sinema-ilerleme span");
  const dikey = window.innerHeight > window.innerWidth;
  const klasor = dikey ? "d" : "y";
  const KARE_SAYISI = +bolum.dataset[dikey ? "dikeyKare" : "yatayKare"];
  const kareler = new Array(KARE_SAYISI);
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const yol = (i) => `img/sinema/${klasor}/${String(i + 1).padStart(3, "0")}.webp`;

  // Tuvali ekranı kaplayacak biçimde boyutla (keskin görüntü için piksel yoğunluğu hesaba katılır)
  function boyutla() {
    const oran = Math.min(window.devicePixelRatio || 1, 2);
    tuval.width = Math.round(tuval.clientWidth * oran);
    tuval.height = Math.round(tuval.clientHeight * oran);
    ciz(Math.max(0, sonCizilen), true);
  }

  // Kareyi "cover" mantığıyla çiz: ekranı doldurur, taşan kısım kırpılır.
  // f kesirli bir kare numarasıdır (ör. 41.6): 41. kare çizilir, üstüne 42. kare %60 saydamlıkla bindirilir.
  // Böylece kare atlaması hissedilmez, geçiş yumuşak olur.
  const hazir = (i) => kareler[i] && kareler[i].complete && kareler[i].naturalWidth;
  // Fare kayması (yalnızca fareli cihazlarda): görüntü fareye göre birkaç piksel kayar, derinlik hissi verir
  let fareX = 0, fareY = 0, hedefFareX = 0, hedefFareY = 0;
  function kareCiz(img, alfa) {
    const W = tuval.width, H = tuval.height;
    const olcek = Math.max(W / img.naturalWidth, H / img.naturalHeight) * 1.04;   // kayma payı için %4 büyük
    const w = img.naturalWidth * olcek, h = img.naturalHeight * olcek;
    ctx.globalAlpha = alfa;
    ctx.drawImage(img, (W - w) / 2 + fareX * W * 0.015, (H - h) / 2 + fareY * H * 0.015, w, h);
    ctx.globalAlpha = 1;
  }
  let sonCizilen = -1;
  function ciz(f, zorla) {
    if (!zorla && Math.abs(f - sonCizilen) < 0.01) return;
    let alt = Math.floor(f), ust = Math.min(KARE_SAYISI - 1, alt + 1);
    const oran = f - alt;
    while (alt > 0 && !hazir(alt)) alt--;   // henüz yüklenmemişse en yakın yüklenmiş kare
    if (!hazir(alt)) return;
    sonCizilen = f;
    kareCiz(kareler[alt], 1);
    if (oran > 0.02 && hazir(ust) && ust !== alt) kareCiz(kareler[ust], oran);
  }

  // Bölüm içinde ne kadar ilerlendiği (0–1)
  function ilerleme() {
    const r = bolum.getBoundingClientRect();
    const mesafe = bolum.offsetHeight - window.innerHeight;
    return Math.min(1, Math.max(0, -r.top / mesafe));
  }

  // Kaydırma hedefi ile ekrandaki kare arasında yumuşak yaklaşma: görüntü parmağı akışkan biçimde izler
  let hedef = 0, simdiki = 0, calisiyor = false;
  function yazilariGuncelle(p) {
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
  }
  // Boşta hareket: kullanıcı henüz kaydırmadıysa kamera ilk birkaç kare boyunca çok yavaş ilerler
  // (sayfanın durağan bir fotoğraf değil, video olduğu hemen anlaşılır)
  let bosta = 0, kaydirdi = false;
  const BOSTA_SINIR = 0.07;   // en fazla kare dizisinin %7'si kadar
  function dongu() {
    if (!kaydirdi && hedef === 0 && bosta < BOSTA_SINIR) bosta = Math.min(BOSTA_SINIR, bosta + 0.00012);
    const gercekHedef = Math.max(hedef, kaydirdi ? 0 : bosta);
    simdiki += (gercekHedef - simdiki) * 0.14;
    if (Math.abs(gercekHedef - simdiki) < 0.0005) simdiki = gercekHedef;
    fareX += (hedefFareX - fareX) * 0.06; fareY += (hedefFareY - fareY) * 0.06;
    ciz(simdiki * (KARE_SAYISI - 1), true);
    yazilariGuncelle(hedef);
    const fareDurdu = Math.abs(hedefFareX - fareX) < 0.001 && Math.abs(hedefFareY - fareY) < 0.001;
    const bostaBitti = kaydirdi || bosta >= BOSTA_SINIR;
    if (simdiki !== gercekHedef || !fareDurdu || !bostaBitti) requestAnimationFrame(dongu); else calisiyor = false;
  }
  function donguyuBaslat() { if (!calisiyor) { calisiyor = true; requestAnimationFrame(dongu); } }
  function guncelle() {
    if (azHareket) return;
    hedef = ilerleme();
    if (hedef > 0.002) kaydirdi = true;
    donguyuBaslat();
  }
  function kaydirildi() { guncelle(); }

  // İlk kareyi hemen, kalanları sırayla yükle (önce her 6. kare, sonra aradakiler: kaba-ince)
  function yukle(i) {
    if (kareler[i]) return;
    const img = new Image();
    img.decoding = "async";
    img.src = yol(i);
    img.onload = () => { if (Math.abs(simdiki * (KARE_SAYISI - 1) - i) < 6) ciz(simdiki * (KARE_SAYISI - 1), true); };
    kareler[i] = img;
  }
  yukle(0);
  kareler[0].onload = () => {
    boyutla(); ciz(simdiki * (KARE_SAYISI - 1), true);
    requestAnimationFrame(() => document.documentElement.classList.add("sinema-hazir"));   // açılış animasyonu başlar
    if (!azHareket) setTimeout(donguyuBaslat, 1200);   // açılıştan sonra boşta hareket
  };
  // İlk kare çok geç gelirse açılışı bekletme
  setTimeout(() => document.documentElement.classList.add("sinema-hazir"), 2500);
  kareler[0].onerror = guncelle;   // kare gelmese de yazılar görünsün

  if (azHareket) {
    bolum.classList.add("sabit");
    sahneler.forEach((sh) => { sh.removeAttribute("aria-hidden"); sh.inert = false; });
    return;
  }
  hedef = simdiki = ilerleme();
  yazilariGuncelle(simdiki);   // ilk sahneyi hemen göster, diğerlerini gizle (kare beklenmeden)
  const sira = [];
  for (let i = 6; i < KARE_SAYISI; i += 6) sira.push(i);
  for (let i = 1; i < KARE_SAYISI; i++) if (i % 6) sira.push(i);
  let s = 0;
  (function siradaki() {
    for (let n = 0; n < 6 && s < sira.length; n++) yukle(sira[s++]);
    if (s < sira.length) setTimeout(siradaki, 60);
  })();

  window.addEventListener("scroll", kaydirildi, { passive: true });
  // Fareli cihazlarda fare konumunu izle
  if (matchMedia("(pointer: fine)").matches) {
    bolum.addEventListener("mousemove", (e) => {
      hedefFareX = e.clientX / window.innerWidth - 0.5;
      hedefFareY = e.clientY / window.innerHeight - 0.5;
      donguyuBaslat();
    });
  }
  let sonGenislik = window.innerWidth;
  window.addEventListener("resize", () => { if (window.innerWidth !== sonGenislik) { sonGenislik = window.innerWidth; boyutla(); } });
})();
