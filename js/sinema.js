// Gökçekoy Villaları – ana sayfa sinematik girişi
// Sayfa kaydırıldıkça koyun drone çekimi ilerler ve gündüzden geceye geçer.
// Görüntü bir video dosyasıdır (video/sinema-yatay.mp4 16:9, video/sinema-dikey.mp4 9:16; img/sinema/ karelerinden üretildi).
// Video kare kare atlatılmaz: kaydırma hedefinin gerisindeyse ileri doğru OYNATILIR (hızı mesafeye göre ayarlanır),
// hedefe gelince durur. Böylece görüntüyü telefonun donanım çözücüsü çizer, ana iş parçacığı boş kalır, takılma olmaz.
// Yukarı kaydırmada ters çevrilmiş ikinci video (…-geri.mp4) ileri oynatılır; görünen video yön değişince yer değiştirir.
// Böylece iki yönde de atlama (seek) yerine oynatma kullanılır. Hareket azaltma açıksa ilk kare sabit kalır.

(function () {
  const bolum = document.getElementById("sinema");
  if (!bolum) return;
  const video = bolum.querySelector(".sinema-video:not(.sinema-geri)");
  const geri = bolum.querySelector(".sinema-geri");
  const sahneler = [...bolum.querySelectorAll("[data-bas]")];
  const ilkYazi = sahneler[0];
  const cubuk = bolum.querySelector(".sinema-ilerleme span");
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

  video.muted = geri.muted = true;   // sessiz video, telefonda kullanıcı dokunmadan oynatılabilir
  // Ekran yönüne göre dikey (telefon) ya da yatay çekim
  const dikey = window.innerHeight >= window.innerWidth;   // CSS'teki (orientation: portrait) ile aynı
  video.src = dikey ? "video/sinema-dikey.mp4" : "video/sinema-yatay.mp4";
  const geriKaynak = dikey ? "video/sinema-dikey-geri.mp4" : "video/sinema-yatay-geri.mp4";
  video.poster = dikey ? "img/sinema/d/001.webp" : "img/sinema/y/001.webp";

  function ilerleme() {
    const r = bolum.getBoundingClientRect();
    const mesafe = bolum.offsetHeight - window.innerHeight;
    if (mesafe <= 0) return 0;
    return Math.min(1, Math.max(0, -r.top / mesafe));
  }

  // ---------- Yazılar ----------
  // Yalnızca değişen değer yazılır: her karede aria-hidden/inert yazmak telefonda stil hesabını şişirir
  const onceki = sahneler.map(() => ({ o: -1, t: "", g: null }));
  function yazilariGuncelle(p) {
    if (cubuk) cubuk.style.transform = `scaleX(${p.toFixed(4)})`;
    sahneler.forEach((s, i) => {
      const bas = +s.dataset.bas, son = +s.dataset.son;
      const gorunur = Math.max(0, Math.min(1, (p - bas) / 0.06, (son - p) / 0.06));
      const o = Math.round(gorunur * 100) / 100;
      // İlk yazı kaydırmayla birlikte yukarı süzülür (durağan kalmaz), diğerleri aşağıdan gelir
      const kayma = s === ilkYazi ? -Math.min(1, p / 0.2) * 90 : (1 - gorunur) * 24;
      const t = `translate3d(0, ${kayma.toFixed(1)}px, 0)`;
      const g = gorunur < 0.5;
      const k = onceki[i];
      if (k.o !== o) { s.style.opacity = o; k.o = o; }
      if (k.t !== t) { s.style.transform = t; k.t = t; }
      if (k.g !== g) { s.setAttribute("aria-hidden", String(g)); s.inert = g; k.g = g; }   // görünmeyen sahnedeki düğmeler odak almaz
    });
  }

  // Açılış: video ilk karesi gelince (ya da en geç 2,5 sn sonra) görüntü ve başlık belirir
  let acildi = false;
  const ac = () => {
    if (acildi) return; acildi = true;
    requestAnimationFrame(() => document.documentElement.classList.add("sinema-hazir"));
  };
  video.addEventListener("loadeddata", ac, { once: true });
  // İlk kare görseli videodan önce gelir: yazıların açılışı onu bekler, videoyu beklemez
  const kapak = bolum.querySelector(".sinema-kapak img");
  if (kapak) { if (kapak.complete) ac(); else kapak.addEventListener("load", ac, { once: true }); }
  video.addEventListener("error", ac, { once: true });
  setTimeout(ac, 2500);

  if (azHareket) {
    bolum.classList.add("sabit");
    video.preload = "metadata";
    sahneler.forEach((sh) => { sh.removeAttribute("aria-hidden"); sh.inert = false; });
    return;
  }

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

  // ---------- Videonun kaydırmayı izlemesi ----------
  // Boşta hareket: kullanıcı henüz kaydırmadıysa kamera kendiliğinden çok yavaş ilerler (%7'ye kadar)
  const BOSTA_SINIR = 0.07;
  let hedef = ilerleme(), kaydirdi = hedef > 0.002, calisiyor = false, oynatilamaz = false;
  let bostaZemin = 0;      // boşta ilerlenen nokta: kaydırma başlayınca görüntü geri sıçramasın
  let yon = "ileri";       // görünen video: "ileri" ya da "geri"
  let geriHazir = false, geciste = false;
  yazilariGuncelle(hedef);

  // Ters video yalnızca kullanıcı ilk kez yukarı kaydırınca indirilir (veri tasarrufu açıksa hiç indirilmez);
  // inene kadar yukarı kaydırmada ileri videoda atlama kullanılır
  const veriTasarrufu = !!(navigator.connection && navigator.connection.saveData);
  function geriyiYukle() {
    if (geri.src || veriTasarrufu || oynatilamaz) return;
    geri.src = geriKaynak; geri.preload = "auto";
    geri.addEventListener("loadeddata", () => { geriHazir = true; }, { once: true });
  }

  const aktif = () => (yon === "ileri" ? video : geri);
  // Görünen videonun ileri zaman çizelgesindeki konumu
  const konum = (sure) => (yon === "ileri" ? video.currentTime : sure - geri.currentTime);
  const durdur = (v) => { if (!v.paused) v.pause(); };
  const oynat = (v, hiz) => {
    if (Math.abs(v.playbackRate - hiz) > 0.1) v.playbackRate = hiz;
    if (v.paused) v.play().catch((h) => {
      // Yalnızca tarayıcı oynatmaya izin vermezse atlama moduna geçilir; kesilen oynatma (AbortError) sayılmaz
      if (h && h.name === "NotAllowedError") { oynatilamaz = true; donguyuBaslat(); }
    });
  };
  // Yön değiştir: diğer videoyu aynı kareye getir, kare hazır olunca görünür yap
  function yonDegistir(yeniYon, sure) {
    const c = konum(sure);
    const hedefVideo = yeniYon === "ileri" ? video : geri;
    durdur(aktif());
    geciste = true;
    let bitti = false;
    const bitir = (basarili) => {
      if (bitti) return; bitti = true;
      clearTimeout(zamanAsimi);
      hedefVideo.removeEventListener("seeked", tamam);
      hedefVideo.removeEventListener("error", hata);
      if (basarili) yon = yeniYon;
      else { yon = "ileri"; if (yeniYon === "geri") geriHazir = false; }   // ters video sorunluysa atlamaya dön
      bolum.classList.toggle("geri-yonde", yon === "geri");
      geciste = false;
      donguyuBaslat();
    };
    const tamam = () => bitir(true), hata = () => bitir(false);
    hedefVideo.addEventListener("seeked", tamam);
    hedefVideo.addEventListener("error", hata);
    const zamanAsimi = setTimeout(() => bitir(hedefVideo.readyState >= 2 && !hedefVideo.seeking), 400);   // seeked hiç gelmezse
    hedefVideo.currentTime = yeniYon === "ileri" ? c : sure - c;
  }

  function dongu() {
    const sure = video.duration;
    if (!sure || !isFinite(sure)) { calisiyor = false; return; }
    if (geciste) { calisiyor = false; return; }   // geçiş bitince bitir() döngüyü yeniden başlatır
    const bostaHedef = kaydirdi ? bostaZemin : BOSTA_SINIR;
    const hedefZaman = Math.max(hedef, bostaHedef) * (sure - 0.05);
    const fark = hedefZaman - konum(sure);

    if (oynatilamaz) {
      // Video oynatılamıyorsa (ör. düşük güç modu) yalnızca ileri videoda hedefe atlanır
      if (yon === "geri") { durdur(geri); yon = "ileri"; bolum.classList.remove("geri-yonde"); }
      const ileriFark = hedefZaman - video.currentTime;
      if (video.seeking) { requestAnimationFrame(dongu); return; }   // atlama bitince son hedef yeniden denenir
      if (Math.abs(ileriFark) > 0.04) { video.currentTime = hedefZaman; requestAnimationFrame(dongu); return; }
      calisiyor = false; return;
    }
    if (Math.abs(fark) <= 0.03) { durdur(aktif()); calisiyor = false; return; }

    const istenenYon = fark > 0 ? "ileri" : (geriHazir ? "geri" : "ileri");
    if (Math.abs(fark) > 1.6 || (fark < 0 && !geriHazir)) {
      // Çok uzak hedef ya da ters video henüz yok: doğrudan atla
      durdur(aktif());
      const v = aktif();
      if (!v.seeking) v.currentTime = yon === "ileri" ? hedefZaman : sure - hedefZaman;
    } else if (istenenYon !== yon) {
      yonDegistir(istenenYon, sure);
    } else {
      // Mesafeye göre hızlanan oynatma (boşta hareket çok yavaş)
      const hiz = !kaydirdi && hedef < 0.002 ? 0.35 : Math.min(4, Math.max(0.6, Math.abs(fark) * 3));
      oynat(aktif(), hiz);
    }
    requestAnimationFrame(dongu);
  }
  function donguyuBaslat() { if (!calisiyor) { calisiyor = true; requestAnimationFrame(dongu); } }

  let yazBekliyor = false;
  window.addEventListener("scroll", () => {
    const yeni = ilerleme();
    if (yeni < hedef - 0.001) geriyiYukle();
    hedef = yeni;
    if (hedef > 0.002 && !kaydirdi) {
      kaydirdi = true;
      if (video.duration) bostaZemin = Math.min(BOSTA_SINIR, video.currentTime / video.duration);
    }
    if (!yazBekliyor) { yazBekliyor = true; requestAnimationFrame(() => { yazBekliyor = false; yazilariGuncelle(hedef); }); }
    donguyuBaslat();
  }, { passive: true });

  video.addEventListener("loadedmetadata", () => setTimeout(donguyuBaslat, 1200));   // açılıştan sonra boşta hareket
  if (video.readyState >= 1) setTimeout(donguyuBaslat, 1200);
})();
