// Gökçekoy Villaları – kat planları: 3B çizim (img/planlar), üstünde oda numaraları, yanında oda listesi.
// Ölçüler js/planlar.js içindedir; sayfa odaların toplamını veri.js'teki kapalı alanla karşılaştırır.

function katAlani(kat) {
  return kat.odalar.reduce((t, [, , , w, d]) => t + w * d, 0);
}
const metrekare = (sayi) => `${(+sayi.toFixed(1)).toLocaleString("tr-TR")} m²`;

// Çizim, üstünde oda alanları (dokunulabilir) ve numaralar; konumlar yüzde olarak verilir ki her boyda yerinde kalsın
function katCizimi(kat, etiket) {
  const [gx, gy, gw, gh] = kat.gorunum;
  const x = (m) => `${((m - gx) / gw * 100).toFixed(2)}%`, y = (m) => `${((m - gy) / gh * 100).toFixed(2)}%`;
  const alanlar = [...kat.odalar, ...kat.dis];
  return `<div class="kat-resim" style="--oran:${(gw / gh).toFixed(4)}">
      <img src="img/planlar/${kat.gorsel}.webp" srcset="img/planlar/${kat.gorsel}-900.webp 900w, img/planlar/${kat.gorsel}.webp ${Math.round(gw * 90)}w"
        sizes="(max-width: 1099px) 94vw, 820px" width="${Math.round(gw * 90)}" height="${Math.round(gh * 90)}" loading="lazy" decoding="async"
        alt="${etiket}, yukarıdan ve mobilyalı: ${alanlar.map(([ad]) => ad.toLocaleLowerCase("tr")).join(", ")}">
      ${alanlar.map(([, ax, ay, w, d], i) => `<i data-oda="${i}" style="left:${x(ax)};top:${y(ay)};width:${(w / gw * 100).toFixed(2)}%;height:${(d / gh * 100).toFixed(2)}%"></i>`).join("")}
      ${kat.numara.map(([nx, ny], i) => `<b data-oda="${i}" aria-hidden="true" style="left:${x(nx)};top:${y(ny)}">${i + 1}</b>`).join("")}
    </div>`;
}

// Plandaki numaraların karşılığı: önce odalar, sonra teras, havuz ve bahçe
function odaListesi(kat) {
  return [...kat.odalar, ...kat.dis].map(([ad, , , w, d], i) =>
    `<li><button type="button" data-oda="${i}" aria-pressed="false"><span>${i + 1}</span><span>${ad}</span><span>${metrekare(w * d)}</span></button></li>`).join("");
}

// Büyük görünüm: aynı çizim tam ekranda; telefonda parmakla gezilir
const planPenceresi = document.createElement("dialog");
planPenceresi.className = "plan-pencere";
planPenceresi.innerHTML = `<div class="plan-pencere-ust"><p></p><button type="button" class="dugme-kapat">Kapat</button></div><div class="plan-pencere-ic" tabindex="0" role="group" aria-label="Büyük kat planı"></div>`;
document.body.append(planPenceresi);
planPenceresi.querySelector("button").addEventListener("click", () => planPenceresi.close());
planPenceresi.addEventListener("close", () => { document.documentElement.style.overflow = ""; });
function planiBuyut(kat, etiket) {
  const ic = planPenceresi.querySelector(".plan-pencere-ic");
  planPenceresi.setAttribute("aria-label", etiket);
  planPenceresi.querySelector("p").textContent = etiket;
  ic.innerHTML = katCizimi(kat, etiket);
  ic.querySelector("img").removeAttribute("srcset");
  document.documentElement.style.overflow = "hidden";
  planPenceresi.showModal();
  ic.scrollLeft = (ic.scrollWidth - ic.clientWidth) / 2;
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
      <div class="kat-panel" id="${kok}-panel" role="tabpanel" aria-labelledby="${kok}-0" tabindex="0">
        <div class="kat-cizim"></div>
        <div class="kat-yan"><ul class="kat-odalar"></ul>
          <button type="button" class="kat-buyut">Planı büyütün</button></div>
      </div>
      <p class="kat-toplam">Toplam kapalı alan: <strong>${toplam} m²</strong>
         ${toplam === VILLA_TIPLERI[tip].kapali ? "" : " (Uyarı: veri.js ile uyuşmuyor)"}</p>`;
    const sekmeler = [...kutu.querySelectorAll(".kat-sekmeler button")], panel = kutu.querySelector('[role="tabpanel"]');
    const cizim = kutu.querySelector(".kat-cizim"), liste = kutu.querySelector(".kat-odalar");
    let secili = adlar[0];
    const yaz = () => {
      cizim.innerHTML = katCizimi(katlar[secili], etiket(secili));
      liste.innerHTML = odaListesi(katlar[secili]);
    };
    const sec = (d, odakla) => {
      sekmeler.forEach((b) => { b.setAttribute("aria-selected", String(b === d)); b.tabIndex = b === d ? 0 : -1; });
      panel.setAttribute("aria-labelledby", d.id);
      secili = d.dataset.kat;
      yaz();
      if (odakla) d.focus();
    };
    // Listeden ya da plandan seçilen oda iki yerde birden işaretlenir; ikinci dokunuş işareti kaldırır
    panel.addEventListener("click", (e) => {
      const oda = e.target.closest("[data-oda]");
      if (!oda) return;
      const kaldir = panel.querySelector(`i[data-oda="${oda.dataset.oda}"]`).classList.contains("secili");
      panel.querySelectorAll("[data-oda]").forEach((o) => {
        const bu = !kaldir && o.dataset.oda === oda.dataset.oda;
        o.classList.toggle("secili", bu);
        if (o.tagName === "BUTTON") o.setAttribute("aria-pressed", String(bu));
      });
    });
    kutu.querySelector(".kat-buyut").addEventListener("click", () => planiBuyut(katlar[secili], etiket(secili)));
    yaz();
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
