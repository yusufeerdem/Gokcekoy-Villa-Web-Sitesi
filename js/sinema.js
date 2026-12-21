// Gökçekoy Villaları – ana sayfa girişi
// Koyun drone çekimi kendiliğinden oynar ve döngüyle tekrar eder: gündüz → gün batımı → gece → yeniden gündüz.
// Video: video/sinema-dongu-dikey.mp4 (telefon) ya da sinema-dongu-yatay.mp4; araclar/sinema_dongu.sh üretir.
// Başlığın altındaki alt yazı videonun anına göre değişir (data-bas / data-son saniye).
// Video yalnızca ekrandayken oynar; "Durdur" ile durdurulur. Hareket azaltma açıksa kendiliğinden oynamaz.

(function () {
  const bolum = document.getElementById("sinema");
  if (!bolum) return;
  const video = bolum.querySelector(".sinema-video");
  const altyazilar = [...bolum.querySelectorAll(".sinema-altyazi")];
  const cubuk = bolum.querySelector(".sinema-ilerleme span");
  const durDugme = document.getElementById("sinemaDur");
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Ekran yönüne göre dikey (telefon) ya da yatay çekim; CSS'teki (orientation: portrait) ile aynı kural
  const dikey = window.innerHeight >= window.innerWidth;
  video.muted = true;   // sessiz video, telefonda kullanıcı dokunmadan oynatılabilir
  video.src = dikey ? "video/sinema-dongu-dikey.mp4" : "video/sinema-dongu-yatay.mp4";
  video.poster = dikey ? "img/sinema/d/001.webp" : "img/sinema/y/001.webp";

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
  function guncelle() {
    const t = video.currentTime;
    const i = Math.max(0, altyazilar.findIndex((a) => t >= +a.dataset.bas && t < +a.dataset.son));
    if (i !== aktif) {
      aktif = i;
      altyazilar.forEach((a, j) => a.classList.toggle("aktif", j === i));
    }
    if (cubuk && video.duration) cubuk.style.transform = `scaleX(${(t / video.duration).toFixed(4)})`;
  }
  const izle = () => { guncelle(); if (!video.paused) requestAnimationFrame(izle); };
  video.addEventListener("play", () => requestAnimationFrame(izle));
  video.addEventListener("seeked", guncelle);
  guncelle();

  // Durdur / Oynat
  let kullaniciDurdurdu = azHareket;
  const durumYaz = () => {
    durDugme.textContent = video.paused ? "Oynat" : "Durdur";
    durDugme.setAttribute("aria-label", video.paused ? "Giriş videosunu oynat" : "Giriş videosunu durdur");
  };
  video.addEventListener("play", durumYaz);
  video.addEventListener("pause", durumYaz);
  durDugme.addEventListener("click", () => {
    if (video.paused) { kullaniciDurdurdu = false; video.play().catch(() => {}); }
    else { kullaniciDurdurdu = true; video.pause(); }
  });
  durumYaz();

  // Yalnızca ekrandayken oynat (pil ve işlemci boşuna harcanmasın); hareket azaltmada yalnızca kullanıcı Oynat'a basınca
  new IntersectionObserver(([k]) => {
    if (k.isIntersecting && !kullaniciDurdurdu) video.play().catch(() => {});
    else if (!k.isIntersecting) video.pause();
  }, { threshold: 0.2 }).observe(bolum);

  if (azHareket) { bolum.classList.add("sabit"); video.preload = "metadata"; return; }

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

})();
