// Gökçekoy Villaları – kodla çizilen kat planları (SVG)
// Her oda metre cinsinden dikdörtgen: [ad, x, y, genişlik, derinlik]
// Oda alanları genişlik × derinlik ile hesaplanır; bir kattaki odaların toplamı o katın alanını verir,
// katların toplamı da veri.js'teki kapalı alana eşittir (Gökçe 220, Lodos 300, Poyraz 420 m²).

const KAT_PLANLARI = {
  gokce: {
    "Zemin kat": {
      genislik: 20, derinlik: 11,
      odalar: [
        ["Salon ve yemek", 0, 0, 9, 6], ["Mutfak", 9, 0, 5, 6], ["Ebeveyn yatak odası", 14, 0, 6, 6],
        ["Yatak odası", 0, 6, 4.5, 5], ["Banyo", 4.5, 6, 2.5, 5], ["Yatak odası", 7, 6, 4.5, 5],
        ["Antre", 11.5, 6, 3.5, 5], ["Giyinme", 15, 6, 2, 5], ["Ebeveyn banyosu", 17, 6, 3, 5],
      ],
      dis: [["Teras", 0, -3.5, 20, 3.5, "teras"], ["Özel havuz", 3, -8, 12, 4, "havuz"]],
    },
  },
  lodos: {
    "Zemin kat": {
      genislik: 16, derinlik: 10,
      odalar: [
        ["Salon", 0, 0, 8, 6], ["Yemek", 8, 0, 4, 6], ["Mutfak", 12, 0, 4, 6],
        ["Misafir odası", 0, 6, 5, 4], ["Antre ve merdiven", 5, 6, 7, 4], ["Kiler", 12, 6, 2, 4], ["WC", 14, 6, 2, 4],
      ],
      dis: [["Teras", 0, -3, 16, 3, "teras"], ["Havuz", 2, -7.5, 10, 4, "havuz"], ["Meyve bahçesi", 12.5, -7.5, 5, 4, "bahce"]],
    },
    "1. kat": {
      genislik: 14, derinlik: 10,
      odalar: [
        ["Ebeveyn yatak odası", 0, 0, 6, 5], ["Yatak odası", 6, 0, 4, 5], ["Yatak odası", 10, 0, 4, 5],
        ["Ebeveyn banyosu", 0, 5, 3, 5], ["Giyinme", 3, 5, 3, 5], ["Hol ve merdiven", 6, 5, 4, 5],
        ["Banyo", 10, 5, 4, 3], ["Çamaşır", 10, 8, 4, 2],
      ],
      dis: [["Balkon", 0, -2, 14, 2, "teras"]],
    },
  },
  poyraz: {
    "Zemin kat": {
      genislik: 22, derinlik: 10,
      odalar: [
        ["Salon", 0, 0, 10, 6], ["Yemek", 10, 0, 5, 6], ["Mutfak", 15, 0, 7, 6],
        ["Misafir odası", 0, 6, 5, 4], ["Banyo", 5, 6, 3, 4], ["Antre ve merdiven", 8, 6, 7, 4],
        ["Kiler", 15, 6, 3, 4], ["Teknik / çamaşır", 18, 6, 4, 4],
      ],
      dis: [["Teras", 0, -3.5, 22, 3.5, "teras"], ["Sonsuzluk havuzu", 0, -8, 18, 4, "havuz"]],
    },
    "1. kat": {
      genislik: 20, derinlik: 10,
      odalar: [
        ["Ebeveyn yatak odası", 0, 0, 7, 5], ["Yatak odası", 7, 0, 4, 5], ["Yatak odası", 11, 0, 4, 5], ["Yatak odası", 15, 0, 5, 5],
        ["Ebeveyn banyosu", 0, 5, 4, 5], ["Giyinme", 4, 5, 3, 5], ["Hol ve merdiven", 7, 5, 5, 5],
        ["Banyo", 12, 5, 4, 5], ["Banyo", 16, 5, 4, 5],
      ],
      dis: [["Deniz manzaralı balkon", 0, -2.5, 20, 2.5, "teras"]],
    },
  },
};

const OLCEK = 34;           // 1 metre = 34 piksel (SVG içinde; ekrana göre otomatik küçülür)
const DIS_RENK = { teras: "#ECEBE6", havuz: "#B9CDD4", bahce: "#D9DACB" };

function katAlani(kat) {
  return kat.odalar.reduce((t, [, , , w, d]) => t + w * d, 0);
}

// Oda adı dar odaya sığmıyorsa kelimeleri alt alta yazar
function odaYazisi(ad, alan, cx, cy, genislikPx) {
  const sigar = ad.length * 10.5 < genislikPx - 10;
  const satirlar = sigar ? [ad] : ad.split(" ");
  const enUzun = Math.max(...satirlar.map((t) => t.length));
  const kucult = Math.min(1, (genislikPx - 8) / (enUzun * 10.5));     // çok dar odada yazıyı küçült
  const bas = cy - (satirlar.length * 22) / 2 + 6;
  const tsp = satirlar.map((t, i) => `<tspan x="${cx}" y="${bas + i * 22}">${t}</tspan>`).join("");
  return `<text class="plan-oda"${kucult < 1 ? ` style="font-size:${(19 * kucult).toFixed(1)}px"` : ""}>${tsp}</text>
          <text x="${cx}" y="${bas + satirlar.length * 22 + 2}" class="plan-alan">${alan} m²</text>`;
}

function katSvg(kat, etiket = "Kat planı") {
  // Dış alanlar (teras, havuz) evin önünde, yani planın altında çizilir; y ekseni aşağı doğru artar
  const enAlt = Math.min(0, ...kat.dis.map(([, , y]) => y));
  const gen = Math.max(kat.genislik, ...kat.dis.map(([, x, , w]) => x + w));
  const pay = 1.2;                                        // kenar boşluğu (metre)
  const yc = (y, d) => (pay + kat.derinlik - y - d) * OLCEK;   // ev üstte, dış alanlar (negatif y) altta
  const W = (gen + pay * 2) * OLCEK, H = (kat.derinlik - enAlt + pay * 2 + 1.2) * OLCEK;
  const x = (m) => (m + pay) * OLCEK;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="${etiket}" xmlns="http://www.w3.org/2000/svg">`;

  // Telefonda oda adları sığmaz: her alana numara yazılır, adları planın altındaki listededir (odaListesi)
  let no = 0;
  const numara = (cx, cy) => `<text x="${cx}" y="${cy + 11}" class="plan-no" aria-hidden="true">${++no}</text>`;
  const dislar = [];
  for (const [ad, dx, dy, w, d, tur] of kat.dis) {
    dislar.push([x(dx + w / 2), yc(dy, d) + d * OLCEK / 2]);
    s += `<rect x="${x(dx)}" y="${yc(dy, d)}" width="${w * OLCEK}" height="${d * OLCEK}" fill="${DIS_RENK[tur]}"
           stroke="#10212B" stroke-width="1" stroke-dasharray="5 4"/>
          <text x="${x(dx + w / 2)}" y="${yc(dy, d) + d * OLCEK / 2 + 5}" class="plan-dis">${ad}</text>`;
  }
  for (const [ad, rx, ry, w, d] of kat.odalar) {
    const kx = x(rx), ky = yc(ry, d), alan = (w * d).toLocaleString("tr-TR");
    s += `<rect x="${kx}" y="${ky}" width="${w * OLCEK}" height="${d * OLCEK}" fill="#FFFFFF" stroke="#10212B" stroke-width="2"/>
          ${odaYazisi(ad, alan, kx + w * OLCEK / 2, ky + d * OLCEK / 2, w * OLCEK)}${numara(kx + w * OLCEK / 2, ky + d * OLCEK / 2)}`;
  }
  s += dislar.map(([cx, cy]) => numara(cx, cy)).join("");
  // Dış duvar (kalın çizgi) ve 5 metrelik ölçek çubuğu
  s += `<rect x="${x(0)}" y="${yc(0, kat.derinlik)}" width="${kat.genislik * OLCEK}" height="${kat.derinlik * OLCEK}"
         fill="none" stroke="#10212B" stroke-width="5"/>`;
  const oy = H - 0.7 * OLCEK;
  s += `<line x1="${x(0)}" y1="${oy}" x2="${x(5)}" y2="${oy}" stroke="#10212B" stroke-width="3"/>
        <text x="${x(5) + 8}" y="${oy + 5}" class="plan-olcek">5 m</text>`;
  return s + "</svg>";
}

// Telefonda plandaki numaraların karşılığı: önce odalar, sonra teras ve havuz (katSvg ile aynı sıra)
function odaListesi(kat) {
  return [...kat.odalar.map(([ad, , , w, d]) => [ad, `${(w * d).toLocaleString("tr-TR")} m²`]), ...kat.dis.map(([ad]) => [ad, ""])]
    .map(([ad, alan], i) => `<li><span>${i + 1}</span><span>${ad}</span><span>${alan}</span></li>`).join("");
}

function katPlanlariniCiz() {
  document.querySelectorAll(".kat-plani[data-tip]").forEach((kutu) => {
    const tip = kutu.dataset.tip, katlar = KAT_PLANLARI[tip], adlar = Object.keys(katlar);
    const toplam = adlar.reduce((t, k) => t + katAlani(katlar[k]), 0);
    const tipAd = VILLA_TIPLERI[tip].ad, kok = `kat-${tip}`;
    const etiket = (k) => `${tipAd} villa kat planı, ${k}`;
    // Sekme yapısı: sekmeler (tab) tek bir panele (tabpanel) bağlıdır; ok tuşlarıyla sekmeler arasında gezilir
    kutu.innerHTML = `
      <div class="kat-sekmeler" role="tablist" aria-label="${tipAd} katları">
        ${adlar.map((k, i) => `<button role="tab" id="${kok}-${i}" aria-selected="${i === 0}" aria-controls="${kok}-panel" tabindex="${i === 0 ? 0 : -1}" data-kat="${k}">${k}, ${katAlani(katlar[k])} m²</button>`).join("")}
      </div>
      <div id="${kok}-panel" role="tabpanel" aria-labelledby="${kok}-0" tabindex="0">
        <div class="kat-cizim">${katSvg(katlar[adlar[0]], etiket(adlar[0]))}</div>
        <ul class="kat-odalar">${odaListesi(katlar[adlar[0]])}</ul>
      </div>
      <p class="kat-toplam">Toplam kapalı alan: <strong>${toplam} m²</strong>
         ${toplam === VILLA_TIPLERI[tip].kapali ? "" : " (Uyarı: veri.js ile uyuşmuyor)"}</p>`;
    const sekmeler = [...kutu.querySelectorAll(".kat-sekmeler button")], panel = kutu.querySelector('[role="tabpanel"]');
    const sec = (d, odakla) => {
      sekmeler.forEach((b) => { b.setAttribute("aria-selected", String(b === d)); b.tabIndex = b === d ? 0 : -1; });
      panel.setAttribute("aria-labelledby", d.id);
      kutu.querySelector(".kat-cizim").innerHTML = katSvg(katlar[d.dataset.kat], etiket(d.dataset.kat));
      kutu.querySelector(".kat-odalar").innerHTML = odaListesi(katlar[d.dataset.kat]);
      if (odakla) d.focus();
    };
    sekmeler.forEach((d, i) => {
      d.addEventListener("click", () => sec(d));
      d.addEventListener("keydown", (e) => {
        const yon = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (yon) { e.preventDefault(); sec(sekmeler[(i + yon + sekmeler.length) % sekmeler.length], true); }
        else if (e.key === "Home") { e.preventDefault(); sec(sekmeler[0], true); }
        else if (e.key === "End") { e.preventDefault(); sec(sekmeler[sekmeler.length - 1], true); }
      });
    });
  });
}
katPlanlariniCiz();
