// Gökçekoy Villaları – villa kartları, satış durumu planı ve karşılaştırma tablosu
// Tüm bilgiler js/veri.js'ten okunur; burada hiçbir rakam elle yazılmaz.

// ---------- Villa tipi kartları (ana sayfa: kısa, villalar sayfası: ayrıntılı) ----------
function villaKartlariniCiz() {
  document.querySelectorAll("[data-villa-kartlari]").forEach((yer) => {
    const ayrintili = yer.dataset.villaKartlari === "ayrintili";
    yer.innerHTML = Object.entries(VILLA_TIPLERI).map(([kod, v]) => {
      const bos = sayac("satista", kod), toplam = VILLALAR.filter((x) => x.tip === kod).length;
      return `
      <article class="villa-karti">
        <img src="img/kucuk/${v.gorsel}.jpg" alt="${v.ad} villa dış görünüm" loading="lazy">
        <div class="villa-karti-ic">
          <p class="ust-etiket">${v.konum}</p>
          <h3>${v.ad}</h3>
          <p class="villa-olcu">${v.oda} · ${v.kapali} m² kapalı · ${v.arsa} m² arsa</p>
          ${ayrintili ? `<p class="villa-aciklama">${v.aciklama}</p>` : ""}
          <p class="villa-ozellik">${v.ozellik}</p>
          <p class="villa-fiyat"><small>başlayan fiyatlarla</small>${tl(v.fiyat)}</p>
          <p class="villa-stok"><span class="rozet ${bos ? "satista" : "satildi"}">${bos ? bos + " / " + toplam + " villa satışta" : "Tükendi"}</span></p>
          <div class="villa-dugmeler">
            ${ayrintili
              ? `<a class="dugme dugme-cizgi dugme-kucuk" href="#kat-planlari">Kat planı</a>
                 <a class="dugme dugme-kiremit dugme-kucuk" href="iletisim.html?tip=${kod}#hesaplama">Taksit hesapla</a>`
              : `<a class="dugme dugme-cizgi dugme-kucuk" href="villalar.html">İncele</a>`}
          </div>
        </div>
      </article>`;
    }).join("");
  });
}

// ---------- Satış durumu: koyun kuşbakışı planı (SVG) ----------
// Her villa parseli yamaçtaki sırasına göre yerleştirilir: Poyraz üstte, Lodos ortada, Gökçe sahile yakın.
const PLAN_SIRALARI = { poyraz: { y: 70, w: 120, h: 74 }, lodos: { y: 190, w: 96, h: 66 }, gokce: { y: 300, w: 78, h: 58 } };

function satisPlaniniCiz() {
  const yer = document.getElementById("satisPlani");
  if (!yer) return;
  const W = 1000, H = 520;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gökçekoy Villaları satış durumu planı" xmlns="http://www.w3.org/2000/svg">
    <rect width="${W}" height="${H}" fill="#E4E8DA"/>
    <path d="M0 400 C 180 380, 300 440, 420 430 C 520 420, 560 470, 640 450 C 760 420, 860 380, 1000 395 L1000 520 L0 520 Z" fill="#9CC9D3"/>
    <path d="M330 436 C 420 425, 520 440, 600 452 L 590 462 C 510 452, 420 440, 335 446 Z" fill="#EFE6D8"/>
    <line x1="470" y1="440" x2="470" y2="500" stroke="#8A6A4A" stroke-width="6"/>
    <text x="490" y="498" class="plan-yer">İskele</text>
    <text x="40" y="490" class="plan-yer">EGE DENİZİ</text>
    <text x="370" y="472" class="plan-yer">Özel plaj</text>
    <path d="M30 175 C 300 165, 700 165, 970 175 M30 285 C 300 275, 700 275, 970 285" stroke="#FBF8F3" stroke-width="10" fill="none" opacity=".8"/>`;

  for (const [tip, sira] of Object.entries(PLAN_SIRALARI)) {
    const liste = VILLALAR.filter((v) => v.tip === tip);
    const bosluk = (W - 60 - liste.length * sira.w) / (liste.length - 1);
    liste.forEach((v, i) => {
      const x = 30 + i * (sira.w + bosluk);
      s += `<g class="parsel ${v.durum}" data-no="${v.no}" tabindex="0" role="button" aria-label="${v.no} ${VILLA_TIPLERI[tip].ad} ${DURUM_ADLARI[v.durum]}">
              <rect x="${x}" y="${sira.y}" width="${sira.w}" height="${sira.h}" rx="4"/>
              <text x="${x + sira.w / 2}" y="${sira.y + sira.h / 2 + 6}">${v.no}</text>
            </g>`;
    });
    s += `<text x="${W - 30}" y="${sira.y - 10}" class="plan-sira">${VILLA_TIPLERI[tip].ad.toUpperCase()}</text>`;
  }
  yer.innerHTML = s + "</svg>";

  // Lejant ve sayaçlar
  document.getElementById("satisLejant").innerHTML = Object.entries(DURUM_ADLARI).map(([k, ad]) =>
    `<span><i class="nokta ${k}"></i>${ad} <strong>${sayac(k)}</strong></span>`).join("");

  // Parsele tıklayınca ayrıntı kutusu
  const kutu = document.getElementById("parselBilgi");
  const goster = (no) => {
    const v = VILLALAR.find((x) => x.no === no), t = VILLA_TIPLERI[v.tip];
    yer.querySelectorAll(".parsel").forEach((p) => p.classList.toggle("secili", p.dataset.no === no));
    kutu.innerHTML = `
      <p class="ust-etiket">${v.no} · ${t.konum}</p>
      <h3>${t.ad} villa</h3>
      <p>${t.oda} · ${t.kapali} m² kapalı · ${t.arsa} m² arsa</p>
      <p><span class="rozet ${v.durum}">${DURUM_ADLARI[v.durum]}</span></p>
      ${v.durum === "satildi"
        ? `<p class="not">Bu villa satıldı. Aynı tipte satıştaki villa sayısı: <strong>${sayac("satista", v.tip)}</strong></p>`
        : `<p class="villa-fiyat"><small>başlayan fiyatlarla</small>${tl(t.fiyat)}</p>
           <a class="dugme dugme-kiremit dugme-kucuk" href="iletisim.html?villa=${v.no}#form">Bu villa için bilgi al</a>`}`;
  };
  yer.querySelectorAll(".parsel").forEach((p) => {
    p.addEventListener("click", () => goster(p.dataset.no));
    p.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goster(p.dataset.no); } });
  });
  goster(VILLALAR.find((v) => v.durum === "satista").no);   // ilk satıştaki villayı seçili göster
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
  yer.innerHTML = `<table class="tablo">
    <thead><tr><th></th>${tipler.map(([, v]) => `<th>${v.ad}</th>`).join("")}</tr></thead>
    <tbody>${satirlar.map(([ad, f]) => `<tr><th>${ad}</th>${tipler.map(([k, v]) => `<td>${f(v, k)}</td>`).join("")}</tr>`).join("")}</tbody>
  </table>`;
}

villaKartlariniCiz();
satisPlaniniCiz();
karsilastirmaTablosu();
