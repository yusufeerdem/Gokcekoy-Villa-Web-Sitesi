// Gökçekoy Villaları – ana sayfa girişi
// Video kendiliğinden oynar ve döngüyle tekrar eder: koya havadan bakış → villanın içi ve teras → gün batımı ve gece → yeniden gündüz.
// Video: video/sinema-dongu-dikey.mp4 (telefon) ya da sinema-dongu-yatay.mp4; araclar/sinema_dongu.sh üretir.
// Başlığın altındaki alt yazı videonun anına göre değişir (data-bas / data-son saniye).
// Video yalnızca ekrandayken oynar. Hareket azaltma açıksa kendiliğinden oynamaz, ilk kare görünür.

(function () {
  const bolum = document.getElementById("sinema");
  if (!bolum) return;
  const video = bolum.querySelector(".sinema-video");
  const altyazilar = [...bolum.querySelectorAll(".sinema-altyazi")];
  const cubuk = bolum.querySelector(".sinema-ilerleme span");
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Ekran yönüne göre dikey (telefon) ya da yatay çekim; CSS'teki (orientation: portrait) ile aynı kural
  const dikey = window.innerHeight >= window.innerWidth;
  video.muted = true;   // sessiz video, telefonda kullanıcı dokunmadan oynatılabilir
  video.src = dikey ? "video/sinema-dongu-dikey.mp4?v=2" : "video/sinema-dongu-yatay.mp4?v=2";
  video.poster = dikey ? "img/sinema/d/013.webp" : "img/sinema/y/013.webp";

  // Açılış: ilk kare görseli gelince (ya da en geç 2,5 sn sonra) başlık belirir
  let acildi = false;
  const ac = () => {
    if (acildi) return; acildi = true;
    requestAnimationFrame(() => document.documentElement.classList.add("sinema-hazir"));
  };
  const kapak = bolum.querySelector(".sinema-kapak img");
  if (kapak) { if (kapak.complete) ac(); else kapak.addEventListener("load", ac, { once: true }); }
  video.addEventListener("loadeddata", ac, { once: true });
  setTimeout(ac, 2500);

  // Alt yazı ve ilerleme çubuğu videonun anına göre; yalnızca değişince yazılır
  let aktif = -1;
  function guncelle(t = video.currentTime, sure = video.duration) {
    // data-yine: döngünün sonunda görüntü yeniden gündüze karışırken ilk yazı erkenden geri gelir
    const i = Math.max(0, altyazilar.findIndex((a) => (t >= +a.dataset.bas && t < +a.dataset.son) || (a.dataset.yine && t >= +a.dataset.yine)));
    if (i !== aktif) {
      aktif = i;
      altyazilar.forEach((a, j) => a.classList.toggle("aktif", j === i));
    }
    if (cubuk && sure) cubuk.style.transform = `scaleX(${(t / sure).toFixed(4)})`;
  }
  const izle = () => { guncelle(); if (!video.paused) requestAnimationFrame(izle); };
  video.addEventListener("play", () => requestAnimationFrame(izle));
  video.addEventListener("seeked", () => guncelle());
  guncelle();

  // Hareket azaltma açıksa video kendiliğinden oynamaz, ilk kare görünür
  if (azHareket) { bolum.classList.add("sabit"); video.preload = "metadata"; video.pause(); return; }

  // Açılış başlığı kelime kelime belirir: her kelime bulanıktan netleşerek yükselir
  let gecikme = 0.55;
  bolum.querySelectorAll("h1 .satir").forEach((satir) => {
    const kelimeler = satir.textContent.trim().split(/\s+/);
    satir.textContent = "";
    kelimeler.forEach((k, i) => {
      const span = document.createElement("span");
      span.className = "kelime"; span.textContent = k;
      span.style.transitionDelay = `${(gecikme += 0.14).toFixed(2)}s`;
      if (i) satir.append(" ");
      satir.append(span);
    });
  });

  // iPhone'da Düşük Güç Modu ya da veri tasarrufu açıkken Safari videoların kendiliğinden oynamasına izin vermez.
  // O durumda aynı MP4 bir <img> olarak gösterilir: Safari görsel içindeki videoyu her koşulda sessiz ve döngüyle oynatır.
  // (Bu yöntem yalnızca Safari'de çalışır; Chrome zaten engellemediği için oraya hiç düşülmez.)
  let gorselde = false;
  function gorseleGec() {
    if (gorselde) return; gorselde = true;
    const img = document.createElement("img");
    img.className = "sinema-video";
    img.alt = ""; img.setAttribute("aria-hidden", "true");
    img.src = video.currentSrc || video.src;
    img.addEventListener("load", () => {
      const sure = video.duration || 14.375;
      video.replaceWith(img);
      // Görseldeki videonun anı okunamaz; alt yazılar aynı süreyle saate göre ilerler
      const bas = performance.now();
      const dongu = () => { guncelle(((performance.now() - bas) / 1000) % sure, sure); requestAnimationFrame(dongu); };
      requestAnimationFrame(dongu);
    }, { once: true });
    img.addEventListener("error", () => { gorselde = false; }, { once: true });   // tarayıcı desteklemiyorsa video ilk karede kalır
  }
  // İlk oynatma, video takılmadan akacak kadar inince başlar; o ana kadar aynı görüntüdeki kapak durur.
  // Tarayıcı oynatmadan önce indirmiyorsa en geç 1,2 saniyede yine de denenir.
  let hazir = false, gorunur = false;
  const hazirOl = () => { if (hazir) return; hazir = true; if (gorunur) oynat(); };
  if (video.readyState >= 4) hazirOl(); else video.addEventListener("canplaythrough", hazirOl, { once: true });
  setTimeout(hazirOl, 1200);
  function oynat() {
    if (gorselde || !hazir) return;
    const p = video.play();
    if (p) p.catch((h) => { if (h && h.name === "NotAllowedError") gorseleGec(); });
  }
  // İlk dokunuşta bir kez daha dene (bazı tarayıcılar dokunuştan sonra izin verir)
  addEventListener("touchend", oynat, { once: true, passive: true });

  // Yalnızca ekrandayken oynat (pil ve işlemci boşuna harcanmasın)
  new IntersectionObserver(([k]) => {
    gorunur = k.isIntersecting;
    if (gorunur) oynat();
    else if (!gorselde) video.pause();
  }, { threshold: 0.2 }).observe(bolum);
})();
