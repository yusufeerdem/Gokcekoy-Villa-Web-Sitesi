// Gökçekoy Villaları – ana sayfa sinematik girişi
// Sayfa kaydırıldıkça koyun drone çekimi kare kare ilerler ve gündüzden geceye geçer.
// Kareler img/sinema/ klasöründedir: yatay ekranlarda y/ (16:9), dikey ekranlarda (telefon) d/ (9:16). WebP.
// İki klasör iki ayrı çekimdir; dikey çekim telefonu kırpmadan doldurur, böylece görüntü büyütülmez ve keskin kalır.
// Hareket azaltma tercihi açıksa ilk kare sabit görüntü olarak kalır, yazılar alt alta gösterilir.

(function () {
  const bolum = document.getElementById("sinema");
  if (!bolum) return;
  const tuval = bolum.querySelector("canvas");
  const ctx = tuval.getContext("2d", { alpha: false });
  const sahneler = [...bolum.querySelectorAll("[data-bas]")];
  const ilkYazi = sahneler[0];
  const cubuk = bolum.querySelector(".sinema-ilerleme span");
  const dikey = window.innerHeight > window.innerWidth;
  const klasor = dikey ? "d" : "y";
  const KARE_SAYISI = +bolum.dataset[dikey ? "dikeyKare" : "yatayKare"];
  // Kareler önce sıkıştırılmış hâlde (blob, ~60 KB) indirilir; yalnızca o anki konumun çevresindeki
  // birkaç kare arka planda çözülüp (ImageBitmap) bellekte tutulur. Böylece çizim sırasında ana iş
  // parçacığında görüntü çözme olmaz (telefonda takılmanın ana nedeni) ve bellek şişmez.
  const bloblar = new Array(KARE_SAYISI);
  const cozulmus = new Map();   // kare no → ImageBitmap
  const cozuluyor = new Set();
  const ONDE = 7, ARKADA = 4, TUT = 9;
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
  const hazir = (i) => cozulmus.has(i);
  function coz(i) {
    if (i < 0 || i >= KARE_SAYISI || !bloblar[i] || cozulmus.has(i) || cozuluyor.has(i)) return;
    cozuluyor.add(i);
    createImageBitmap(bloblar[i]).then((bm) => {
      cozuluyor.delete(i);
      const merkez = Math.round(simdiki * (KARE_SAYISI - 1));
      if (i !== 0 && Math.abs(i - merkez) > TUT) { bm.close(); return; }
      cozulmus.set(i, bm);
      if (Math.abs(i - merkez) < 3) ciz(simdiki * (KARE_SAYISI - 1), true);
    }).catch(() => cozuluyor.delete(i));
  }
  // Konumun çevresindeki kareleri çöz, uzaktakileri bellekten at (ilk kare her zaman kalır)
  function pencere(f) {
    const m = Math.round(f);
    for (let d = 0; d <= ONDE; d++) { coz(m + d); if (d <= ARKADA) coz(m - d); }
    cozulmus.forEach((bm, i) => { if (i !== 0 && Math.abs(i - m) > TUT) { bm.close(); cozulmus.delete(i); } });
  }
  // Fare kayması (yalnızca fareli cihazlarda): görüntü fareye göre birkaç piksel kayar, derinlik hissi verir
  let fareX = 0, fareY = 0, hedefFareX = 0, hedefFareY = 0;
  function kareCiz(img, alfa) {
    const W = tuval.width, H = tuval.height;
    const olcek = Math.max(W / img.width, H / img.height) * 1.04;   // kayma payı için %4 büyük
    const w = img.width * olcek, h = img.height * olcek;
    ctx.globalAlpha = alfa;
    ctx.drawImage(img, (W - w) / 2 + fareX * W * 0.015, (H - h) / 2 + fareY * H * 0.015, w, h);
    ctx.globalAlpha = 1;
  }
  let sonCizilen = -1;
  function ciz(f, zorla) {
    if (!zorla && Math.abs(f - sonCizilen) < 0.01) return;
    const alt = Math.floor(f);
    pencere(f);
    // Hazır olan en yakın alt ve üst kare bulunur, aradaki konuma göre karıştırılır.
    // Aradaki kareler henüz inmemiş olsa bile görüntü adım adım atlamaz, akarak geçer.
    let k = alt; while (k >= 0 && !hazir(k)) k--;
    let u = Math.min(KARE_SAYISI - 1, Math.ceil(f)); while (u < KARE_SAYISI && !hazir(u)) u++;
    if (k < 0 && u >= KARE_SAYISI) return;
    if (k < 0) k = u;
    if (u >= KARE_SAYISI) u = k;
    sonCizilen = f;
    kareCiz(cozulmus.get(k), 1);
    const a = u > k ? (f - k) / (u - k) : 0;
    if (a > 0.02) kareCiz(cozulmus.get(u), a);
  }

  // Bölüm içinde ne kadar ilerlendiği (0–1)
  function ilerleme() {
    const r = bolum.getBoundingClientRect();
    const mesafe = bolum.offsetHeight - window.innerHeight;
    if (mesafe <= 0) return 0;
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
      // İlk yazı kaydırmayla birlikte yukarı süzülür (durağan kalmaz), diğerleri aşağıdan gelir
      const kayma = s === ilkYazi ? -Math.min(1, p / 0.2) * 90 : (1 - gorunur) * 24;
      s.style.transform = `translateY(${kayma.toFixed(1)}px)`;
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

  // İlk kareyi hemen, kalanları sırayla indir (önce her 6. kare, sonra aradakiler: kaba-ince)
  const indir = (i) => fetch(yol(i)).then((c) => { if (!c.ok) throw 0; return c.blob(); })
    .then((b) => { bloblar[i] = b; pencere(simdiki * (KARE_SAYISI - 1)); });
  let acildi = false;
  const ac = () => {
    if (acildi) return; acildi = true;
    requestAnimationFrame(() => document.documentElement.classList.add("sinema-hazir"));   // açılış animasyonu başlar
    if (!azHareket) setTimeout(donguyuBaslat, 1200);   // açılıştan sonra boşta hareket
  };
  indir(0).then(() => cozulmus.get(0) || createImageBitmap(bloblar[0])).then((bm) => {
    if (cozulmus.get(0) !== bm) { const eski = cozulmus.get(0); if (eski) eski.close(); }
    cozulmus.set(0, bm); boyutla(); ciz(simdiki * (KARE_SAYISI - 1), true); ac();
    if (!azHareket) siradaki();
  }).catch(() => { ac(); guncelle(); });   // kare gelmese de yazılar görünsün
  // İlk kare çok geç gelirse açılışı bekletme
  setTimeout(ac, 2500);

  if (azHareket) {
    bolum.classList.add("sabit");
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
  hedef = simdiki = ilerleme();
  yazilariGuncelle(simdiki);   // ilk sahneyi hemen göster, diğerlerini gizle (kare beklenmeden)
  const sira = [];
  for (let i = 6; i < KARE_SAYISI; i += 6) sira.push(i);
  for (let i = 1; i < KARE_SAYISI; i++) if (i % 6) sira.push(i);
  let s = 0;
  function siradaki() {
    const parti = sira.slice(s, s + 6); s += parti.length;
    Promise.allSettled(parti.map(indir)).then(() => { if (s < sira.length) siradaki(); });
  }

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
