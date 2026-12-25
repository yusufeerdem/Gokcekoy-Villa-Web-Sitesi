// Gökçekoy Villaları – kaydırmaya bağlı hareketler
// 1. [data-acilis] görseller ekrana girince perde gibi açılır; [data-acilis-grup] içindekiler sırayla açılır.
// 2. [data-satir] başlıklar bir maskenin arkasından yukarı doğru çıkar.
// 3. [data-kelime] metindeki kelimeler, kaydırdıkça soluktan koyuya sırayla aydınlanır.
// 4. [data-paralaks] görseller ve [data-paralaks-sutun] sütunlar sayfadan farklı hızda kayar (derinlik hissi).
// 5. Yatay şerit (#villaTipleri): sayfa aşağı kaydırıldıkça villa panoları yana kayar.
// 6. "Gökçekoy'da bir gün" (#gunluk): solda sabit görsel, sağdaki saat adımlarına göre değişir.
// 7. Tanıtım filmi kartı: ekrandayken sessiz önizleme, düğmeyle sesli tam film.
// Hareket azaltma tercihi açıksa yalnızca 6. ve 7. çalışır (önizleme kendiliğinden oynamaz), başka hiçbir şey hareket etmez.

(function () {
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add(azHareket ? "hareketsiz" : "hareketli");

  // ---------- 6. Gökçekoy'da bir gün (video) ----------
  // Video altı sahneden oluşur; sahne i'ye geçiş i*3. saniyede başlar, i*3+0.5'te yarılanır (araclar/gunluk_video.sh). Videonun anına göre
  // saat, saat düğmeleri ve altındaki yazı değişir. Saat düğmesi videoyu o sahneye götürür.
  // Video yalnızca ekrandayken oynar; "Durdur" ile durdurulur. Hareket azaltma tercihinde kendiliğinden oynamaz.
  const gunluk = document.getElementById("gunluk");
  if (gunluk) {
    const video = gunluk.querySelector(".gunluk-video");
    if (matchMedia("(max-width: 759px)").matches) video.src = video.dataset.mobil;   // telefonda küçük dosya; ikisi de ancak ekrana gelince iner
    const saat = document.getElementById("gunlukSaat");
    const durDugme = document.getElementById("gunlukDur");
    const adimlar = [...gunluk.querySelectorAll(".gunluk-adimlar li")];
    const saatDugmeleri = [...gunluk.querySelectorAll(".gunluk-saatler button")];
    const SAHNE = 3;
    let aktif = -1, kullaniciDurdurdu = azHareket;
    const goster = (i) => {
      if (i === aktif) return;
      aktif = i;
      adimlar.forEach((a, j) => a.classList.toggle("aktif", j === i));
      saatDugmeleri.forEach((d, j) => d.setAttribute("aria-current", String(j === i)));
      saat.textContent = adimlar[i].dataset.saat;
    };
    const anlikAdim = () => Math.max(0, Math.min(adimlar.length - 1, Math.floor((video.currentTime - 0.5) / SAHNE)));
    video.addEventListener("timeupdate", () => goster(anlikAdim()));
    // timeupdate seyrek gelir; oynarken her karede kontrol et ki yazı sahneyle aynı anda değişsin
    const izle = () => { if (!video.paused) { goster(anlikAdim()); requestAnimationFrame(izle); } };
    video.addEventListener("play", () => requestAnimationFrame(izle));
    const durumYaz = () => {
      durDugme.textContent = video.paused ? "Oynat" : "Durdur";
    };
    video.addEventListener("play", durumYaz);
    video.addEventListener("pause", durumYaz);
    durDugme.addEventListener("click", () => {
      if (video.paused) { kullaniciDurdurdu = false; video.play().catch(() => {}); }
      else { kullaniciDurdurdu = true; video.pause(); }
    });
    saatDugmeleri.forEach((d, i) => d.addEventListener("click", () => {
      video.currentTime = i ? i * SAHNE + 1 : 0;   // geçiş bitmiş, sahne tam görünür
      goster(i);
      if (!kullaniciDurdurdu) video.play().catch(() => {});
    }));
    new IntersectionObserver(([k]) => {
      if (k.isIntersecting && !kullaniciDurdurdu) { video.preload = "auto"; video.play().catch(() => {}); }
      else if (!k.isIntersecting) video.pause();
    }, { threshold: 0.35 }).observe(video);
    goster(0);
    durumYaz();
  }

  // ---------- 7. Tanıtım filmi kartı ----------
  // Sessiz önizleme yalnızca ekrandayken oynar; "Filmi izleyin" tam filmi sesli başlatır.
  const filmKarti = document.getElementById("filmKarti");
  if (filmKarti) {
    const onizleme = filmKarti.querySelector(".film-onizleme");
    const tam = filmKarti.querySelector(".film-tam");
    const dugme = document.getElementById("filmOynat");
    const cerceve = filmKarti.querySelector(".film-cerceve");
    // Önizleme döngüsüz: göründüğünde bir kez (10 sn) oynar, son karede durur (WCAG 2.2.2)
    let onizlemeBitti = false;
    onizleme.addEventListener("ended", () => { onizlemeBitti = true; });
    if (!azHareket) {
      new IntersectionObserver(([k]) => {
        if (!tam.hidden || onizlemeBitti) return;
        if (k.isIntersecting) { onizleme.preload = "auto"; onizleme.play().catch(() => {}); } else onizleme.pause();
      }, { threshold: 0.3 }).observe(filmKarti);
    }
    dugme.addEventListener("click", () => {
      onizleme.pause(); onizleme.hidden = true;
      tam.hidden = false; dugme.hidden = true; cerceve.classList.add("oynuyor");
      tam.play().catch(() => {});
      tam.focus();
    });
    tam.addEventListener("ended", () => {
      tam.hidden = true; onizleme.hidden = false; dugme.hidden = false; cerceve.classList.remove("oynuyor");
      dugme.focus();
    });
  }

  // ---------- Kaydırdıkça sabahtan geceye (ana sayfa) ----------
  // Açık bölümlerin ortak zemin rengi, ekranın ortasındaki bölüme göre duraklar arasında yumuşakça değişir.
  // Renk değişimi hareket sayılmadığı için hareket azaltma tercihinde de çalışır.
  const gunDuraklari = [
    ["manifesto-bolum", [243, 244, 242]],   // sabah: kireç beyazı
    ["canli-plan-bolum", [255, 255, 255]],  // öğle: en parlak beyaz
    ["malzeme-bolum", [238, 236, 231]],     // ikindi: kireç ile taşın karışımı
    ["gunluk", [229, 226, 219]],            // akşamüstü: taşa yakın sıcak ton
  ].map(([sinif, renk]) => [document.querySelector("." + sinif), renk]).filter(([el]) => el);
  if (gunDuraklari.length > 1) {
    const renkliler = [...document.querySelectorAll(".gun-bolum, .alacakaranlik")];
    let gunBekliyor = false, sonRenk = "";
    const gunCiz = () => {
      gunBekliyor = false;
      const orta = innerHeight / 2;
      // Her durağın ekran ortasına göre konumu: bölümün üstü ortaya gelince o durağın rengi tamamlanır
      const konumlar = gunDuraklari.map(([el]) => el.getBoundingClientRect().top - orta);
      let i = 0;
      while (i < konumlar.length - 1 && konumlar[i + 1] <= 0) i++;
      let renk = gunDuraklari[i][1];
      if (i < konumlar.length - 1 && konumlar[i] <= 0) {
        const t = Math.min(1, -konumlar[i] / (konumlar[i + 1] - konumlar[i]));
        renk = renk.map((c, k) => Math.round(c + (gunDuraklari[i + 1][1][k] - c) * t));
      }
      // Değişken kökte değil yalnızca ilgili bölümlerde değişir: tüm sayfanın stili her karede yeniden hesaplanmaz
      const yeni = `rgb(${renk.join(",")})`;
      if (yeni === sonRenk) return;
      sonRenk = yeni;
      renkliler.forEach((el) => el.style.setProperty("--gun-zemin", yeni));
    };
    addEventListener("scroll", () => { if (!gunBekliyor) { gunBekliyor = true; requestAnimationFrame(gunCiz); } }, { passive: true });
    addEventListener("resize", gunCiz);
    gunCiz();
  }

  if (azHareket) return;

  // ---------- 0. Bütün sayfalar için otomatik işaretleme ----------
  // Sayfa başı: fotoğraf derinlikle kayar, başlık satır satır yükselir, alt yazılar sırayla belirir
  const basi = document.querySelector(".sayfa-basi");
  if (basi) {
    const foto = basi.querySelector(":scope > img");
    if (foto) foto.setAttribute("data-paralaks", "0.12");
    const h1 = basi.querySelector("h1");
    if (h1) h1.innerHTML = h1.innerHTML.split(/<br\s*\/?>/i)
      .map((satir) => `<span class="satir-kap"><span class="satir">${satir.trim()}</span></span>`).join(" ");
    requestAnimationFrame(() => setTimeout(() => basi.classList.add("acik"), 60));
  }
  // Bölüm başlıkları maskeden yükselir (canlı değişen ve özel bölümlerdekiler hariç)
  document.querySelectorAll("main h2:not([data-satir])").forEach((h) => {
    if (h.id === "satisBaslik" || h.closest(".sinema, .yatay, .film-karti, .isik-kutusu")) return;
    h.setAttribute("data-satir", "");
  });
  // Bölümlerdeki fotoğraflar perde gibi açılır (kendi hareketi olan alanlar hariç)
  document.querySelectorAll("main section img").forEach((img) => {
    if (img.closest(".sayfa-basi, .sinema, .yatay, .gunluk, .mozaik, .malzeme, .film-karti, .villa-galeri, .kapanis, .isik-kutusu, .galeri-izgara, .plan-tuval, .plan-kart, .kat-resim, .plan-pencere")) return;
    if (!img.hasAttribute("data-paralaks")) img.setAttribute("data-acilis", "");
  });

  // ---------- 1. Görsel açılımları ----------
  document.querySelectorAll("[data-acilis-grup]").forEach((g) =>
    [...g.querySelectorAll("img")].forEach((img, i) => {
      img.setAttribute("data-acilis", "");
      img.style.transitionDelay = `${i * 120}ms`;
    }));

  // ---------- 2. Başlık açılımı: içerik bir maskeye sarılır ----------
  document.querySelectorAll("[data-satir]").forEach((h) => {
    h.innerHTML = `<span class="satir-maske"><span class="satir-ic">${h.innerHTML}</span></span>`;
  });

  const gozlemci = new IntersectionObserver((kayitlar) => {
    kayitlar.forEach((k) => {
      if (k.isIntersecting) { k.target.classList.add("acildi"); gozlemci.unobserve(k.target); }
    });
  }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll("[data-acilis], [data-satir]").forEach((e) => gozlemci.observe(e));

  // ---------- 3. Kelime kelime aydınlanan metin ----------
  const kelimeMetinleri = [...document.querySelectorAll("[data-kelime]")].map((m) => {
    const metin = m.textContent.trim();
    // Düz span'lar: ekran okuyucu metni normal paragraf gibi okur
    m.innerHTML = metin.split(/\s+/).map((k) => `<span>${k}</span>`).join(" ");
    return { m, parcalar: [...m.children] };
  });

  // ---------- 4. Paralaks ----------
  const paralaks = [...document.querySelectorAll("[data-paralaks]")].map((e) => ({ e, hiz: +e.dataset.paralaks }));
  const sutunlar = [...document.querySelectorAll("[data-paralaks-sutun]")].map((e) => ({ e, hiz: +e.dataset.paralaksSutun }));

  // ---------- 5. Yatay şerit ----------
  const yatay = document.getElementById("villaTipleri");
  // Telefonda şerit parmakla yana kaydırılır (CSS); kaydırmaya bağlı hareket yalnızca geniş ekranda
  const telefon = matchMedia("(max-width: 759px)");
  const serit = yatay && yatay.querySelector(".yatay-serit");

  // Tek kaydırma döngüsü: her karede yalnızca ekrandaki öğeler hesaplanır
  let bekleyen = false;
  function guncelle() {
    bekleyen = false;
    const ekranH = window.innerHeight;

    kelimeMetinleri.forEach(({ m, parcalar }) => {
      const r = m.getBoundingClientRect();
      if (r.bottom < 0 || r.top > ekranH) return;
      // Metnin üstü ekranın %90'ına gelince başlar; son kelimeler metin ekrandan çıkmadan yanar
      const p = Math.min(1, Math.max(0, (ekranH * 0.9 - r.top) / (r.height * 0.85)));
      const yanan = Math.round(p * parcalar.length);
      parcalar.forEach((k, i) => k.classList.toggle("yandi", i < yanan));
    });

    paralaks.forEach(({ e, hiz }) => {
      const r = e.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > ekranH + 100) return;
      const merkez = r.top + r.height / 2 - ekranH / 2;
      e.style.transform = `translate3d(0, ${(-merkez * hiz).toFixed(1)}px, 0) scale(1.2)`;
    });

    sutunlar.forEach(({ e, hiz }) => {
      const r = e.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > ekranH + 200) return;
      const merkez = r.top + r.height / 2 - ekranH / 2;
      e.style.transform = `translate3d(0, ${(merkez * hiz).toFixed(1)}px, 0)`;
    });

    if (serit && !telefon.matches) {
      const r = yatay.getBoundingClientRect();
      const mesafe = yatay.offsetHeight - ekranH;
      const p = Math.min(1, Math.max(0, -r.top / mesafe));
      const tasma = serit.scrollWidth - window.innerWidth;
      serit.style.transform = `translate3d(${-p * Math.max(0, tasma)}px, 0, 0)`;
    }
  }
  const kaydirildi = () => { if (!bekleyen) { bekleyen = true; requestAnimationFrame(guncelle); } };
  window.addEventListener("scroll", kaydirildi, { passive: true });

  // Yatay şerit yüksekliği: 1 px dikey kaydırma = 1 px yatay kayma
  function boyutla() {
    if (serit && telefon.matches) { yatay.style.height = ""; serit.style.transform = ""; }
    else if (serit) yatay.style.height = `${window.innerHeight + Math.max(0, serit.scrollWidth - window.innerWidth)}px`;
    guncelle();
  }
  // Telefonda adres çubuğu açılıp kapanınca yükseklik değişir; yalnızca genişlik değişince yeniden ölç
  let sonGenislik = window.innerWidth;
  window.addEventListener("resize", () => { if (window.innerWidth !== sonGenislik) { sonGenislik = window.innerWidth; boyutla(); } });
  requestAnimationFrame(boyutla);
  window.addEventListener("load", boyutla);

  // Klavyeyle ekran dışındaki bir panonun düğmesine gelinince sayfayı o panoya kaydır
  if (serit) {
    const sahne = yatay.querySelector(".yatay-sahne");
    serit.addEventListener("focusin", (e) => {
      const pano = e.target.closest(".yatay-pano");
      if (!pano || telefon.matches) return;
      setTimeout(() => {
        sahne.scrollLeft = 0;
        const solBosluk = parseFloat(getComputedStyle(serit).paddingLeft) || 0;
        window.scrollTo({ top: yatay.offsetTop + Math.max(0, pano.offsetLeft - solBosluk), behavior: "instant" });
      }, 0);
    });
  }
})();
