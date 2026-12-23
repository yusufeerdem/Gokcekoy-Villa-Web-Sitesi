// Gökçekoy Villaları – villa kartları, satış durumu planı ve karşılaştırma tablosu
// Tüm bilgiler js/veri.js'ten okunur; burada hiçbir rakam elle yazılmaz.

// ---------- Villa sunumu ----------
// "kisa": ana sayfadaki üçlü sütun; "ayrintili": villalar sayfasındaki dergi düzeni (görsel + ölçü listesi)
function doluluk(kod) {
  return VILLALAR.filter((x) => x.tip === kod).map((x) => `<i class="${x.durum}" title="${x.no} – ${DURUM_ADLARI[x.durum]}"></i>`).join("");
}

// Kartlardaki "kaç villa satışta" satırı. Canlı güncellemede yalnızca bu satır yeniden yazılır,
// böylece kullanıcının kaydırdığı fotoğraf galerisi sıfırlanmaz.
function villaDurumlariniYaz() {
  document.querySelectorAll("[data-durum-tip]").forEach((e) => {
    const kod = e.dataset.durumTip, bos = sayac("satista", kod), toplam = VILLALAR.filter((x) => x.tip === kod).length;
    e.innerHTML = `<span class="doluluk">${doluluk(kod)}</span>
      ${bos ? `${toplam} villadan ${bos} tanesi satışta` : "Bu tipte satışta villa kalmadı"}`;
  });
}

// Villa inceleme galerisi: telefonda parmakla, bilgisayarda oklarla kaydırılır (CSS scroll-snap)
function kaydirmaliGaleri(kod, ad) {
  const liste = VILLA_GORSELLERI[kod];
  return `
    <div class="villa-galeri" data-galeri="${kod}">
      <div class="galeri-serit" tabindex="0" aria-label="${ad} villa fotoğrafları, kaydırarak gezin">
        ${liste.map(([dosya, alt], i) => `
          <figure class="galeri-kare">
            <img src="img/buyuk/${dosya}.jpg" alt="${alt}" loading="lazy" fetchpriority="low" decoding="async">
            <figcaption>${alt}</figcaption>
          </figure>`).join("")}
      </div>
      <div class="galeri-kontrol">
        <span class="galeri-sayac"><b>1</b> / ${liste.length}</span>
        <div class="galeri-cubuk">${liste.map((_, i) => `<i${i === 0 ? ' class="aktif"' : ""}></i>`).join("")}</div>
        <button type="button" class="galeri-ok" data-yon="-1" aria-label="Önceki fotoğraf">‹</button>
        <button type="button" class="galeri-ok" data-yon="1" aria-label="Sonraki fotoğraf">›</button>
      </div>
    </div>`;
}

function galerileriHazirla() {
  document.querySelectorAll(".villa-galeri").forEach((g) => {
    const serit = g.querySelector(".galeri-serit");
    const kareler = [...serit.children];
    const cubuklar = [...g.querySelectorAll(".galeri-cubuk i")];
    const sayac = g.querySelector(".galeri-sayac b");
    const sira = () => Math.round(serit.scrollLeft / serit.clientWidth);

    // Kaydırma bitince sayaç ve çubuk güncellenir
    serit.addEventListener("scroll", () => {
      const i = sira();
      sayac.textContent = i + 1;
      cubuklar.forEach((c, j) => c.classList.toggle("aktif", j === i));
    }, { passive: true });

    const git = (i) => serit.scrollTo({ left: Math.max(0, Math.min(i, kareler.length - 1)) * serit.clientWidth, behavior: "smooth" });
    g.querySelectorAll(".galeri-ok").forEach((b) => b.addEventListener("click", () => git(sira() + Number(b.dataset.yon))));
    cubuklar.forEach((c, j) => c.addEventListener("click", () => git(j)));
    serit.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); git(sira() + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); git(sira() - 1); }
    });
  });
}

function villaKartlariniCiz() {
  document.querySelectorAll("[data-villa-kartlari]").forEach((yer) => {
    const tipler = Object.entries(VILLA_TIPLERI);
    if (yer.dataset.villaKartlari === "yatay") {
      // Ana sayfadaki yatay kaydırmalı şerit: her villa tipi ekran boyunda bir pano
      yer.innerHTML = tipler.map(([kod, v], i) => `
        <article class="yatay-pano">
          <img src="img/buyuk/${v.gorsel}.jpg" alt="${v.ad} villa dış görünüm" loading="lazy" fetchpriority="low">
          <div class="yatay-pano-yazi">
            <p class="yatay-sira">${i + 1} / ${tipler.length}, ${v.konum.toLowerCase()}</p>
            <h3>${v.ad}</h3>
            <p>${v.oda}, ${v.kapali} m² kapalı alan, ${v.ozellik.toLowerCase()}</p>
            <p class="fiyat">${tl(v.fiyat)}’den başlayan fiyatlarla</p>
            <a class="dugme dugme-acik" href="villalar.html#${kod}">${v.ad} villayı inceleyin</a>
          </div>
        </article>`).join("");
      return;
    }
    if (yer.dataset.villaKartlari === "kisa") {
      yer.innerHTML = tipler.map(([kod, v]) => `
        <a href="villalar.html#${kod}">
          <img src="img/kucuk/${v.gorsel}.jpg" alt="${v.ad} villa dış görünüm" loading="lazy" fetchpriority="low">
          <h3>${v.ad}</h3>
          <p>${v.oda}, ${v.kapali} m², ${v.ozellik.toLowerCase()}</p>
          <p class="fiyat">${tl(v.fiyat)}’den başlayan</p>
        </a>`).join("");
      return;
    }
    yer.innerHTML = tipler.map(([kod, v], i) => {
      return `
      <article class="yayin${i % 2 ? " ters" : ""}" id="${kod}">
        ${kaydirmaliGaleri(kod, v.ad)}
        <div>
          <h2 class="villa-ad">${v.ad}</h2>
          <p class="villa-konum">${v.konum}</p>
          <div class="metin"><p>${v.aciklama}</p></div>
          <dl class="olcu-listesi">
            <dt>Oda</dt><dd>${v.oda}</dd>
            <dt>Kapalı alan</dt><dd>${v.kapali} m²</dd>
            <dt>Arsa</dt><dd>${v.arsa} m²</dd>
            <dt>Öne çıkan</dt><dd>${v.ozellik}</dd>
            <dt>Başlangıç fiyatı</dt><dd class="fiyat">${tl(v.fiyat)}</dd>
          </dl>
          <div class="villa-durum" data-durum-tip="${kod}"></div>
          <div class="eylem">
            <a class="dugme dugme-koyu" href="iletisim.html?tip=${kod}#hesaplama">Taksit hesaplayın</a>
            <a class="yazi-bag" href="#plan-${kod}">Kat planını görün</a>
          </div>
        </div>
      </article>`;
    }).join("");
  });
  villaDurumlariniYaz();
}

// ---------- Satış durumu: koyun kuşbakışı planı (SVG) ----------
// Her villa parseli yamaçtaki sırasına göre yerleştirilir: Poyraz üstte, Lodos ortada, Gökçe sahile yakın.
const PLAN_SIRALARI = { poyraz: { y: 70, w: 120, h: 74 }, lodos: { y: 190, w: 96, h: 66 }, gokce: { y: 300, w: 78, h: 58 } };

const planTelefonda = matchMedia("(max-width: 760px)");

function parselCiz(v, x, y, w, h) {
  return `<g class="parsel ${v.durum}" data-no="${v.no}" tabindex="0" role="button" aria-label="${v.no} ${VILLA_TIPLERI[v.tip].ad} ${DURUM_ADLARI[v.durum]}">
              <rect x="${x}" y="${y}" width="${w}" height="${h}" />
              <text x="${x + w / 2}" y="${y + h / 2 + 6}">${v.no}</text>
            </g>`;
}

// Geniş ekran: her tip tek sıra, önünde kıyı, plaj ve iskele
function genisPlan() {
  const W = 1000, H = 520;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gökçekoy Villaları satış durumu planı" xmlns="http://www.w3.org/2000/svg">
    <rect width="${W}" height="${H}" fill="#E6E7E1"/>
    <path d="M0 400 C 180 380, 300 440, 420 430 C 520 420, 560 470, 640 450 C 760 420, 860 380, 1000 395 L1000 520 L0 520 Z" fill="#B9CDD4"/>
    <path d="M330 436 C 420 425, 520 440, 600 452 L 590 462 C 510 452, 420 440, 335 446 Z" fill="#E9E2D3"/>
    <line x1="470" y1="440" x2="470" y2="500" stroke="#8A6A4A" stroke-width="6"/>
    <text x="490" y="498" class="plan-yer">İskele</text>
    <text x="40" y="490" class="plan-yer">Ege Denizi</text>
    <text x="370" y="472" class="plan-yer">Özel plaj</text>
    <path d="M30 175 C 300 165, 700 165, 970 175 M30 285 C 300 275, 700 275, 970 285" stroke="#F3F4F2" stroke-width="10" fill="none" opacity=".8"/>`;
  for (const [tip, sira] of Object.entries(PLAN_SIRALARI)) {
    const liste = VILLALAR.filter((v) => v.tip === tip);
    const bosluk = (W - 60 - liste.length * sira.w) / (liste.length - 1);
    s += liste.map((v, i) => parselCiz(v, 30 + i * (sira.w + bosluk), sira.y, sira.w, sira.h)).join("");
    s += `<text x="${W - 30}" y="${sira.y - 10}" class="plan-sira">${VILLA_TIPLERI[tip].ad}</text>`;
  }
  return s + "</svg>";
}

// Telefon: her tip iki sıraya bölünür; bütün villalar ekrana sığar ve parmakla rahat seçilir
function darPlan() {
  const W = 350, kenar = 12, ara = 8, h = 46;
  let y = 12, icerik = "";
  for (const tip of Object.keys(PLAN_SIRALARI)) {
    const liste = VILLALAR.filter((v) => v.tip === tip), sutun = Math.ceil(liste.length / 2);
    const w = (W - 2 * kenar - (sutun - 1) * ara) / sutun;
    icerik += `<text x="${kenar}" y="${y + 16}" class="plan-sira" style="text-anchor:start">${VILLA_TIPLERI[tip].ad}</text>`;
    y += 28;
    icerik += liste.map((v, i) => parselCiz(v, +(kenar + (i % sutun) * (w + ara)).toFixed(1), y + Math.floor(i / sutun) * (h + ara), +w.toFixed(1), h)).join("");
    y += Math.ceil(liste.length / sutun) * (h + ara) + 14;
  }
  const H = y + 64;
  return `<svg class="parsel-dar" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gökçekoy Villaları satış durumu planı" xmlns="http://www.w3.org/2000/svg">
    <rect width="${W}" height="${H}" fill="#E6E7E1"/>
    <path d="M0 ${y + 14} C 70 ${y - 2}, 130 ${y + 26}, 200 ${y + 16} S 300 ${y}, ${W} ${y + 10} V ${H} H 0 Z" fill="#B9CDD4"/>
    <text x="${kenar}" y="${H - 14}" class="plan-yer">Ege Denizi</text>${icerik}</svg>`;
}

// Villa şu an açık artırmada mı? (artirma.js yüklüyse ve artırma açıksa)
function artirmadaMi(no) {
  return typeof artirma !== "undefined" && artirma && typeof artirmaAcik === "function" && artirmaAcik(artirma) && artirma.villa_no === no;
}

function satisPlaniniCiz(seciliNo) {
  const yer = document.getElementById("satisPlani");
  if (!yer) return;
  yer.innerHTML = planTelefonda.matches ? darPlan() : genisPlan();

  // Lejant ve sayaçlar
  document.getElementById("satisLejant").innerHTML = Object.entries(DURUM_ADLARI).map(([k, ad]) =>
    `<span><i class="${k}"></i>${ad}: <strong>${sayac(k)}</strong></span>`).join("");

  // Parsele tıklayınca ayrıntı kutusu
  const kutu = document.getElementById("parselBilgi");
  const goster = (no) => {
    const v = VILLALAR.find((x) => x.no === no), t = VILLA_TIPLERI[v.tip];
    yer.querySelectorAll(".parsel").forEach((p) => p.classList.toggle("secili", p.dataset.no === no));
    kutu.innerHTML = `
      <p class="no">Villa ${v.no}, ${t.konum.toLowerCase()}</p>
      <h3>${t.ad}</h3>
      <span class="durum-etiket ${v.durum}">${DURUM_ADLARI[v.durum]}</span>
      <dl class="olcu-listesi">
        <dt>Oda</dt><dd>${t.oda}</dd>
        <dt>Kapalı alan</dt><dd>${t.kapali} m²</dd>
        <dt>Arsa</dt><dd>${t.arsa} m²</dd>
        ${v.durum === "satildi" ? "" : `<dt>Başlangıç fiyatı</dt><dd class="fiyat">${tl(t.fiyat)}</dd>`}
      </dl>
      ${v.durum === "satildi"
        ? `<p class="not">Bu villa satıldı. Aynı tipte satışta ${VILLALAR.filter((x) => x.tip === v.tip && x.durum === "satista" && !artirmadaMi(x.no)).length} villa var.</p>`
        : artirmadaMi(v.no)
          ? `<p class="not">Bu villa açık artırmada; liste fiyatı açık artırmanın başlangıç tutarıdır.</p>
             <a class="dugme dugme-koyu" href="#acik-artirma">Açık artırmaya gidin</a>`
          : `<a class="dugme dugme-koyu" href="iletisim.html?villa=${v.no}#form">Bu villa için görüşme ayarlayın</a>`}`;
  };
  yer.querySelectorAll(".parsel").forEach((p) => {
    p.addEventListener("click", () => goster(p.dataset.no));
    p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goster(p.dataset.no); } });
  });
  // Önceden seçili villa varsa onu, yoksa açık artırmada olmayan ilk satıştaki villayı göster
  goster(seciliNo || (VILLALAR.find((v) => v.durum === "satista" && !artirmadaMi(v.no)) || VILLALAR[0]).no);
}

// ---------- Karşılaştırma tablosu ----------
function karsilastirmaTablosu() {
  const yer = document.getElementById("karsilastirma");
  if (!yer) return;
  const tipler = Object.entries(VILLA_TIPLERI);
  const satirlar = [
    ["Oda", (v) => v.oda], ["Kapalı alan", (v) => v.kapali + " m²"], ["Arsa", (v) => v.arsa + " m²"],
    ["Öne çıkan", (v) => v.ozellik], ["Konum", (v) => v.konum],
    ["Satışta", (v, k) => sayac("satista", k) + " villa"], ["Başlangıç fiyatı", (v) => tl(v.fiyat)],
  ];
  // role: telefonda satırlar ızgaraya dönünce de ekran okuyucu tablo olarak okusun
  yer.innerHTML = `<table class="tablo" role="table">
    <thead role="rowgroup"><tr role="row"><th role="columnheader"></th>${tipler.map(([, v]) => `<th role="columnheader" scope="col">${v.ad}</th>`).join("")}</tr></thead>
    <tbody role="rowgroup">${satirlar.map(([ad, f]) => `<tr role="row"><th role="rowheader" scope="row">${ad}</th>${tipler.map(([k, v]) => `<td role="cell">${f(v, k)}</td>`).join("")}</tr>`).join("")}</tbody>
  </table>`;
}

villaKartlariniCiz();
galerileriHazirla();
satisPlaniniCiz();
karsilastirmaTablosu();
planTelefonda.addEventListener("change", () => satisPlaniniCiz(document.querySelector("#satisPlani .parsel.secili")?.dataset.no));
