// Gökçekoy – ana sayfa canlı satış planı
// Koyun kuşbakışı fotoğrafı (img/buyuk/dis-04.jpg, 1600×900) üzerine 24 villanın numarası yerleştirilir.
// Durumlar VILLALAR listesinden okunur; canli.js panelden bir değişiklik gelince canliPlanCiz(no) çağırır.

// Her villanın fotoğraftaki yeri (piksel, 1600×900). Fotoğraf yapay zekâ ile üretildiği için
// kademeler veri.js'teki sıralamaya (Poyraz üstte, Lodos ortada, Gökçe sahile yakın) yaklaşık uyar.
const PLAN_KONUMLARI = {
  V01: [262, 178], V02: [468, 160], V03: [612, 150], V04: [925, 156], V05: [1032, 168], V06: [1162, 182],
  V07: [338, 258], V08: [488, 226], V09: [616, 216], V10: [968, 240], V11: [1110, 256], V12: [1252, 288], V13: [1338, 192], V14: [1412, 300],
  V15: [150, 350], V16: [205, 306], V17: [256, 482], V18: [392, 404], V19: [522, 350], V20: [642, 310],
  V21: [882, 326], V22: [992, 362], V23: [1140, 410], V24: [1360, 442],
};

const planGenis = matchMedia("(min-width: 1100px)");
// 1100 px altında kart, numaraya dokununca ekranın altından açılan pencere olur;
// arkadaki boşluğa dokununca, X'e basınca ya da Esc ile kapanır
const planPencere = () => !planGenis.matches;
const planTelefon = matchMedia("(max-width: 759px)");

// Villanın plandaki yeri (yüzde). Telefonda plan 3:2'dir: 1600 px'lik fotoğrafın ortadaki 1350 px'i görünür
// ve kenarda kalan villalar planNumaralariAyir ile çerçevenin içine alınır.
function planYeri(no) {
  const [x, y] = PLAN_KONUMLARI[no] || [0, 0];
  return planTelefon.matches ? [((x - 125) / 1350) * 100, y / 9] : [x / 16, y / 9];
}

// Telefonda fotoğraf küçük olduğu için birbirine çok yakın numaralar üst üste biner.
// Numaralar villanın üzerine ortalanır, çakışanlar birbirinden birkaç piksel itilir (yalnızca telefonda).
function planNumaralariAyir() {
  const isaretler = [...document.querySelectorAll(".plan-isaret")];
  isaretler.forEach((b) => { b.style.removeProperty("--kx"); b.style.removeProperty("--ky"); });
  if (planGenis.matches) return;   // geniş ekranda yer yeterli
  const tuval = document.getElementById("planTuval");
  const W = tuval.clientWidth, H = tuval.clientHeight;
  if (!W) return;
  const k = isaretler.map((b) => {
    const [x, y] = planYeri(b.dataset.no);
    // Telefonda numara villanın üzerine ortalıdır; tablette çizginin ucunda, villanın biraz üstündedir
    const yukari = planTelefon.matches ? 0 : b.offsetHeight / 2 + 14;
    return { b, x: (x / 100) * W, y: (y / 100) * H - yukari, w: b.offsetWidth + 3, h: b.offsetHeight + 3, dx: 0, dy: 0 };
  });
  const sinirla = (n) => {   // fotoğrafın dışına taşmasın
    n.dx = Math.max(n.w / 2 + 2 - n.x, Math.min(W - n.w / 2 - 2 - n.x, n.dx));
    n.dy = Math.max(n.h / 2 + 2 - n.y, Math.min(H - n.h / 2 - 2 - n.y, n.dy));
  };
  for (let tur = 0; tur < 200; tur++) {
    let degisti = false;
    k.forEach(sinirla);
    for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) {
      const a = k[i], c = k[j];
      const ox = (a.w + c.w) / 2 - Math.abs((a.x + a.dx) - (c.x + c.dx));
      const oy = (a.h + c.h) / 2 - Math.abs((a.y + a.dy) - (c.y + c.dy));
      if (ox <= .1 || oy <= .1) continue;
      degisti = true;
      // Az çakışan eksende it: yatayda ya da dikeyde, yarısı bir numaraya yarısı ötekine
      if (ox < oy) { const s = (a.x + a.dx) <= (c.x + c.dx) ? -1 : 1; a.dx += s * ox / 2; c.dx -= s * ox / 2; }
      else { const s = (a.y + a.dy) <= (c.y + c.dy) ? -1 : 1; a.dy += s * oy / 2; c.dy -= s * oy / 2; }
    }
    if (!degisti) break;
  }
  k.forEach((n) => {
    sinirla(n);
    n.b.style.setProperty("--kx", n.dx.toFixed(1) + "px");
    n.b.style.setProperty("--ky", n.dy.toFixed(1) + "px");
  });
}
let planSecili = null;        // tıklanıp sabitlenen villa
let planKapatZamani;
let planOdakSessiz = false;
let planFareSessiz = false;
let planSonFare = [0, 0];
document.addEventListener("pointerdown", (e) => { planSonFare = [e.clientX, e.clientY]; }, true);   // X/Esc ile kapanınca fare hareket edene kadar üzerine gelme kart açmaz
let planArtirma = null;       // açık artırmadaki villa (varsa): { villa_no, en_yuksek, baslangic, bitis, durum }

// Sayının kısa yazımı: V07 -> 07
const kisaNo = (no) => no.slice(1);

function canliPlanCiz(degisenNo) {
  const yer = document.getElementById("planIsaretler");
  if (!yer) return;
  const odaktaki = document.activeElement?.closest?.(".plan-isaret")?.dataset.no;

  yer.innerHTML = VILLALAR.map((v) => {
    const [x, y] = planYeri(v.no);
    const t = VILLA_TIPLERI[v.tip];
    return `<button type="button" class="plan-isaret ${v.durum}${v.no === degisenNo ? " degisti" : ""}${v.no === planSecili ? " secili" : ""}"
      data-no="${v.no}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%"
      aria-label="Villa ${v.no}, ${t.ad}, ${DURUM_ADLARI[v.durum]}" aria-expanded="${v.no === planSecili}" aria-controls="planKart">
      <span>${kisaNo(v.no)}</span></button>`;
  }).join("");

  // Sayaçlar
  for (const d of ["satista", "rezerve", "satildi"]) {
    const el = document.getElementById("sayi" + d[0].toUpperCase() + d.slice(1));
    const yeni = String(sayac(d));
    if (el.textContent !== yeni) {
      el.textContent = yeni;
      if (degisenNo) { el.classList.remove("sayi-degisti"); void el.offsetWidth; el.classList.add("sayi-degisti"); }
    }
  }

  // Son hareket satırı
  if (degisenNo) {
    const v = VILLALAR.find((x) => x.no === degisenNo);
    const saat = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    const cumle = { satildi: "satıldı", rezerve: "rezerve edildi", satista: "yeniden satışa çıktı" }[v.durum];
    document.getElementById("planSon").innerHTML =
      `<b>Son hareket, ${saat}:</b> Villa ${v.no} (${VILLA_TIPLERI[v.tip].ad}) ${cumle}.`;
  }

  // Olaylar
  yer.querySelectorAll(".plan-isaret").forEach((b) => {
    b.addEventListener("mouseenter", () => { if (planGenis.matches && !planSecili && !planFareSessiz) planKartGoster(b.dataset.no); });
    b.addEventListener("mouseleave", () => { if (planGenis.matches && !planSecili) planKartKapatGecikmeli(); });
    b.addEventListener("focus", () => { if (!planPencere() && !planOdakSessiz) planKartGoster(b.dataset.no); });
    b.addEventListener("click", () => {
      planSecili = planSecili === b.dataset.no && planGenis.matches ? null : b.dataset.no;
      yer.querySelectorAll(".plan-isaret").forEach((x) => {
        x.classList.toggle("secili", x.dataset.no === planSecili);
        x.setAttribute("aria-expanded", x.dataset.no === planSecili);
      });
      if (planSecili) planKartGoster(planSecili); else planKartKapat(true);
    });
  });
  if (odaktaki) yer.querySelector(`[data-no="${odaktaki}"]`)?.focus({ preventScroll: true });

  planNumaralariAyir();
  // Açık kart varsa yeni durumla yenile
  const kart = document.getElementById("planKart");
  if (!kart.hidden && kart.dataset.no) planKartGoster(kart.dataset.no, false);
}

function planKartGoster(no, odakla = true) {
  clearTimeout(planKapatZamani);
  const kart = document.getElementById("planKart");
  const pencere = planPencere(), acikti = !kart.hidden;
  // Kart yeniden yazılırken içindeki odak kaybolmasın (canlı güncelleme)
  const odakKartta = kart.contains(document.activeElement) ? (document.activeElement.classList.contains("plan-kart-kapat") ? ".plan-kart-kapat" : "a") : null;
  const v = VILLALAR.find((x) => x.no === no), t = VILLA_TIPLERI[v.tip];
  kart.dataset.no = no;
  document.querySelectorAll(".plan-isaret").forEach((x) => x.setAttribute("aria-expanded", x.dataset.no === no));
  kart.className = "plan-kart " + v.durum;
  // Villa tipinin sayfasına (fotoğraflar, kat planı, özellikler) giden bağlantı her kartta bulunur
  const incele = `<a class="yazi-bag" href="villalar.html#${v.tip}">Villayı inceleyin</a>`;
  kart.innerHTML = `
    <button class="plan-kart-kapat" type="button" aria-label="Kartı kapat"><span class="kapat-isaret" aria-hidden="true"></span></button>
    <img src="img/kucuk/${t.gorsel}.jpg" alt="" width="640" height="360">
    <div class="plan-kart-ic">
      <p class="plan-kart-ust"><span>Villa ${v.no}</span><span class="durum-etiket ${v.durum}">${DURUM_ADLARI[v.durum]}</span></p>
      <h3>${t.ad}</h3>
      <p class="plan-kart-olcu">${t.oda}, ${t.kapali} m² kapalı alan, ${t.arsa} m² arsa</p>
      ${planArtirma && planArtirma.villa_no === v.no && planArtirma.durum === "acik" && new Date(planArtirma.bitis) > new Date() && v.durum === "satista"
        ? `<p class="plan-kart-not">Bu villa açık artırmada. ${planArtirma.en_yuksek ? `En yüksek teklif ${tl(planArtirma.en_yuksek)}.` : `Açık artırma ${tl(planArtirma.baslangic)} ile başlar.`}</p>
           <p class="plan-kart-baglantilar"><a class="yazi-bag" href="villalar.html#acik-artirma">Teklif verin</a>${incele}</p>`
        : v.durum === "satildi"
        ? `<p class="plan-kart-not">Bu villa satıldı. Aynı tipte satışta ${sayac("satista", v.tip)} villa var.</p>
           <p class="plan-kart-baglantilar"><a class="yazi-bag" href="villalar.html#satis-durumu">Satıştaki ${t.ad} villaları</a>${incele}</p>`
        : `<p class="plan-kart-fiyat">${tl(t.fiyat)}</p>
           <p class="plan-kart-baglantilar"><a class="yazi-bag" href="iletisim.html?villa=${v.no}#form">Görüşme ayarlayın</a>${incele}</p>`}
    </div>`;
  kart.hidden = false;
  kart.querySelector(".plan-kart-kapat").addEventListener("click", () => planKartKapat(true));
  if (pencere) {
    kart.setAttribute("role", "dialog");
    kart.setAttribute("aria-modal", "true");
    kart.setAttribute("aria-label", `Villa ${v.no}, ${t.ad}`);
    document.getElementById("planPerde").hidden = false;
    requestAnimationFrame(() => document.getElementById("canliPlan").classList.add("plan-pencere-acik"));
    document.documentElement.classList.add("plan-kilit");
    if (odakla && !acikti) kart.querySelector(".plan-kart-kapat").focus({ preventScroll: true });
  } else {
    ["role", "aria-modal", "aria-label"].forEach((a) => kart.removeAttribute(a));
  }
  if (odakKartta) kart.querySelector(odakKartta)?.focus({ preventScroll: true });

  // Masaüstünde kart, numaranın yanında açılır; fotoğrafın sağ yarısındaysa soluna geçer
  if (planGenis.matches) {
    const tuval = document.getElementById("planTuval");
    const [x, y] = PLAN_KONUMLARI[no];
    const solda = x > 800;
    kart.style.left = solda ? "" : `calc(${(x / 16).toFixed(2)}% + 34px)`;
    kart.style.right = solda ? `calc(${(100 - x / 16).toFixed(2)}% + 34px)` : "";
    const ust = Math.min(Math.max((y / 900) * tuval.offsetHeight - 120, 16), tuval.offsetHeight - kart.offsetHeight - 16);
    kart.style.top = ust + "px";
  } else {
    kart.style.left = kart.style.right = kart.style.top = "";
  }
}

// kesin: X, boşluk ya da Esc ile kapatıldı (seçim de kalkar ve odak numaraya döner)
function planKartKapat(kesin = false, odakDonsun = true) {
  const kart = document.getElementById("planKart");
  const pencere = planPencere();
  if (!kesin && pencere) return;
  const no = kart.dataset.no;
  kart.hidden = true;
  document.getElementById("planPerde").hidden = true;
  document.getElementById("canliPlan").classList.remove("plan-pencere-acik");
  document.documentElement.classList.remove("plan-kilit");
  document.querySelectorAll(".plan-isaret").forEach((x) => x.setAttribute("aria-expanded", "false"));
  if (kesin) {
    planSecili = null;
    document.querySelectorAll(".plan-isaret").forEach((x) => x.classList.remove("secili"));
    // Odak numaraya döner; bu odaklanma ve altta kalan numara kartı yeniden açmasın
    planFareSessiz = true;
    const [fx, fy] = planSonFare;
    const izle = (e) => { if (Math.hypot(e.clientX - fx, e.clientY - fy) > 6) { planFareSessiz = false; document.removeEventListener("pointermove", izle); } };
    document.addEventListener("pointermove", izle);
    if (odakDonsun) {
      planOdakSessiz = true;
      document.querySelector(`.plan-isaret[data-no="${no}"]`)?.focus({ preventScroll: true });
      planOdakSessiz = false;
    }
  }
}
function planKartKapatGecikmeli() {
  clearTimeout(planKapatZamani);
  planKapatZamani = setTimeout(planKartKapat, 260);
}

// canli.js bağlantı kurulunca çağırır
function canliPlanBaglanti(bagli) {
  const el = document.getElementById("planBaglanti");
  if (!el) return;
  el.classList.toggle("bagli", bagli);
  el.querySelector("span").textContent = bagli ? "Canlı: satış ofisinin ekranına bağlı" : "Satış ofisinin listesi";
}

// Açık artırmadaki villayı oku ve değişiklikleri dinle (yalnızca kart bilgisi için)
async function planArtirmaOku() {
  if (typeof canliIstemci === "undefined" || !canliIstemci) return;
  const { data } = await canliIstemci.from("ihaleler").select("id, villa_no, en_yuksek, baslangic, bitis, durum").order("id", { ascending: false }).limit(1);
  if (!data?.length || !/^V\d{2}$/.test(String(data[0].villa_no))) return;
  planArtirma = data[0];
  const son = document.getElementById("planSon");
  if (son && !son.querySelector("b") && planArtirma.durum === "acik" && new Date(planArtirma.bitis) > new Date())
    son.insertAdjacentHTML("beforeend", ` <a class="yazi-bag" href="villalar.html#acik-artirma">${kacis(planArtirma.villa_no)} şu an açık artırmada</a>`);
  canliIstemci.channel("gokcekoy-plan-artirma")
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "ihaleler", filter: `id=eq.${planArtirma.id}` }, (p) => {
      if (!/^V\d{2}$/.test(String(p.new.villa_no))) return;
      planArtirma = p.new;
      const kart = document.getElementById("planKart");
      if (kart && !kart.hidden && kart.dataset.no === planArtirma.villa_no) planKartGoster(planArtirma.villa_no);
    })
    .subscribe();
}

document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("planIsaretler")) return;
  planArtirmaOku();
  canliPlanCiz();
  const kart = document.getElementById("planKart");
  // Kartın üzerindeyken kapanmasın
  kart.addEventListener("mouseenter", () => clearTimeout(planKapatZamani));
  kart.addEventListener("mouseleave", () => { if (planGenis.matches && !planSecili) planKartKapatGecikmeli(); });
  // Esc ve dışarı tıklama sabitlenen kartı kapatır (masaüstü)
  document.addEventListener("keydown", (e) => {
    if (kart.hidden) return;
    if (e.key === "Escape") { planKartKapat(true); return; }
    // Pencere açıkken odak kartın içinde kalır
    if (e.key === "Tab" && planPencere()) {
      const o = [...kart.querySelectorAll("a, button")], ilk = o[0], son = o[o.length - 1];
      if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); son.focus(); }
      else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk.focus(); }
    }
  });
  document.getElementById("planPerde").addEventListener("click", () => planKartKapat(true));
  document.addEventListener("click", (e) => {
    if (planGenis.matches && planSecili && !e.target.closest(".plan-isaret, .plan-kart")) {
      planSecili = null; planKartKapat();
      document.querySelectorAll(".plan-isaret").forEach((x) => { x.classList.remove("secili"); x.setAttribute("aria-expanded", "false"); });
    }
  });
  // Odak plandan çıkınca kart kapanır (masaüstü, sabitlenmemişse)
  document.getElementById("canliPlan").addEventListener("focusout", (e) => {
    if (planGenis.matches && !planSecili && !e.currentTarget.contains(e.relatedTarget)) planKartKapatGecikmeli();
  });
  // Ekran genişliği değişince kartın yerleşimi yenilenir
  planTelefon.addEventListener("change", () => canliPlanCiz());
  planGenis.addEventListener("change", () => { if (!kart.hidden) planKartKapat(true, false); canliPlanCiz(); });
  let sonGenislik = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== sonGenislik) { sonGenislik = innerWidth; planNumaralariAyir(); } });
  // Telefonda numaranın biraz yanına dokunulsa da en yakındaki villa açılır (28 px içinde)
  document.getElementById("planTuval").addEventListener("click", (e) => {
    if (!planTelefon.matches || e.target.closest(".plan-isaret")) return;
    const [yakin, uzaklik] = [...document.querySelectorAll(".plan-isaret")].map((b) => {
      const r = b.getBoundingClientRect();
      return [b, Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)];
    }).sort((a, b) => a[1] - b[1])[0];
    if (uzaklik <= 28) yakin.click();
  });
  // Telefonda plan ilk açıldığında fotoğrafın ortası görünsün
  const kaydir = document.getElementById("planKaydir");
  const ortala = () => { kaydir.scrollLeft = (kaydir.scrollWidth - kaydir.clientWidth) / 2; };
  ortala(); kaydir.querySelector("img").addEventListener("load", ortala);
});
