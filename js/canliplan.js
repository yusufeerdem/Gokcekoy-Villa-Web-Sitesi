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
// Telefonda fotoğraftaki numaralar küçük renkli noktalara dönüşür (yalnızca gösterir);
// seçim fotoğrafın altındaki kademe kademe numara ızgarasından yapılır
const planTelefon = matchMedia("(max-width: 759px)");
const KADEMELER = [["poyraz", "Üst kademe"], ["lodos", "Orta kademe"], ["gokce", "Sahile yakın"]];
let planSecili = null;        // tıklanıp sabitlenen villa
let planKapatZamani;
let planArtirma = null;       // açık artırmadaki villa (varsa): { villa_no, en_yuksek, baslangic, bitis, durum }

// Sayının kısa yazımı: V07 -> 07
const kisaNo = (no) => no.slice(1);

function canliPlanCiz(degisenNo) {
  const yer = document.getElementById("planIsaretler");
  if (!yer) return;
  // Yeniden çizimde odak kaybolmasın: fotoğraftaki numara ya da telefondaki ızgara düğmesi
  const odakEl = document.activeElement?.closest?.(".plan-isaret, .secici-villa");
  const odaktaki = odakEl?.dataset.no;

  yer.innerHTML = VILLALAR.map((v) => {
    const [x, y] = PLAN_KONUMLARI[v.no] || [0, 0];
    const t = VILLA_TIPLERI[v.tip];
    return `<button type="button" class="plan-isaret ${v.durum}${v.no === degisenNo ? " degisti" : ""}${v.no === planSecili ? " secili" : ""}"
      data-no="${v.no}" style="left:${(x / 16).toFixed(2)}%;top:${(y / 9).toFixed(2)}%"
      aria-label="Villa ${v.no}, ${t.ad}, ${DURUM_ADLARI[v.durum]}" aria-expanded="${v.no === planSecili}" aria-controls="planKart"${planTelefon.matches ? ' tabindex="-1" aria-hidden="true"' : ""}>
      <span>${kisaNo(v.no)}</span></button>`;
  }).join("");

  // Telefonda ızgaradan seçim yapınca kartın değiştiği ekran okuyucuya duyurulur (masaüstünde üzerine gelmek sürekli konuşturmasın)
  document.getElementById("planKart").setAttribute("aria-live", planTelefon.matches ? "polite" : "off");
  // Telefon ızgarası: her kademe bir satır grubu, numaralar durum renginde
  const secici = document.getElementById("planSecici");
  const seciliNo = planSecili || document.getElementById("planKart").dataset.no;
  secici.innerHTML = KADEMELER.map(([tip, yerAdi]) => `
    <div class="secici-kademe">
      <p class="secici-baslik"><b>${VILLA_TIPLERI[tip].ad}</b><span>${yerAdi}</span></p>
      <div class="secici-numaralar">${VILLALAR.filter((v) => v.tip === tip).map((v) =>
        `<button type="button" class="secici-villa ${v.durum}${v.no === degisenNo ? " degisti" : ""}" data-no="${v.no}"
          aria-pressed="${v.no === seciliNo}" aria-label="Villa ${v.no}, ${DURUM_ADLARI[v.durum]}" aria-controls="planKart">${kisaNo(v.no)}</button>`).join("")}
      </div>
    </div>`).join("");
  secici.querySelectorAll(".secici-villa").forEach((b) => b.addEventListener("click", () => {
    planSecili = b.dataset.no;
    planSeciliIsaretle(planSecili);
    planKartGoster(planSecili);
    // Kart ekranın altında kaldıysa görünür olacak kadar kaydır
    const kart = document.getElementById("planKart");
    if (kart.getBoundingClientRect().bottom > innerHeight)
      kart.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }));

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
    b.addEventListener("mouseenter", () => { if (planGenis.matches && !planSecili) planKartGoster(b.dataset.no); });
    b.addEventListener("mouseleave", () => { if (planGenis.matches && !planSecili) planKartKapatGecikmeli(); });
    b.addEventListener("focus", () => planKartGoster(b.dataset.no));
    b.addEventListener("click", () => {
      planSecili = planSecili === b.dataset.no && planGenis.matches ? null : b.dataset.no;
      yer.querySelectorAll(".plan-isaret").forEach((x) => {
        x.classList.toggle("secili", x.dataset.no === planSecili);
        x.setAttribute("aria-expanded", x.dataset.no === planSecili);
      });
      if (planSecili) planKartGoster(planSecili); else planKartKapat();
    });
  });
  // Telefonda fotoğraftaki noktalar odak almaz; odak ızgaradaki aynı villaya taşınır
  if (odaktaki) (planTelefon.matches ? secici : yer).querySelector(`[data-no="${odaktaki}"]`)?.focus({ preventScroll: true });

  // Açık kart varsa yeni durumla yenile; telefonda her zaman bir villa gösterilir
  const kart = document.getElementById("planKart");
  if (!kart.hidden && kart.dataset.no) planKartGoster(kart.dataset.no);
  else if (!planGenis.matches) planKartGoster(planSecili || (VILLALAR.find((v) => v.durum === "satista") || VILLALAR[0]).no);
  if (!planGenis.matches) planSeciliIsaretle(document.getElementById("planKart").dataset.no);
}

// Seçili villa fotoğrafta (nokta/numara) ve ızgarada birlikte işaretlenir
function planSeciliIsaretle(no) {
  document.querySelectorAll(".plan-isaret").forEach((x) => x.classList.toggle("secili", x.dataset.no === no));
  document.querySelectorAll(".secici-villa").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.no === no)));
}

function planKartGoster(no) {
  clearTimeout(planKapatZamani);
  const kart = document.getElementById("planKart");
  const v = VILLALAR.find((x) => x.no === no), t = VILLA_TIPLERI[v.tip];
  kart.dataset.no = no;
  document.querySelectorAll(".plan-isaret").forEach((x) => x.setAttribute("aria-expanded", x.dataset.no === no));
  kart.className = "plan-kart " + v.durum;
  kart.innerHTML = `
    <img src="img/kucuk/${t.gorsel}.jpg" alt="" width="640" height="360">
    <div class="plan-kart-ic">
      <p class="plan-kart-ust"><span>Villa ${v.no}</span><span class="durum-etiket ${v.durum}">${DURUM_ADLARI[v.durum]}</span></p>
      <h3>${t.ad}</h3>
      <p class="plan-kart-olcu">${t.oda}, ${t.kapali} m² kapalı alan, ${t.arsa} m² arsa</p>
      ${planArtirma && planArtirma.villa_no === v.no && planArtirma.durum === "acik" && new Date(planArtirma.bitis) > new Date() && v.durum === "satista"
        ? `<p class="plan-kart-not">Bu villa açık artırmada. ${planArtirma.en_yuksek ? `En yüksek teklif ${tl(planArtirma.en_yuksek)}.` : `Açık artırma ${tl(planArtirma.baslangic)} ile başlar.`}</p>
           <a class="yazi-bag" href="villalar.html#acik-artirma">Teklif verin</a>`
        : v.durum === "satildi"
        ? `<p class="plan-kart-not">Bu villa satıldı. Aynı tipte satışta ${sayac("satista", v.tip)} villa var.</p>
           <a class="yazi-bag" href="villalar.html#satis-durumu">${t.ad} villalarına bakın</a>`
        : `<p class="plan-kart-fiyat">${tl(t.fiyat)}</p>
           <a class="yazi-bag" href="iletisim.html?villa=${v.no}#form">Bu villa için görüşme ayarlayın</a>`}
    </div>`;
  kart.hidden = false;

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

function planKartKapat() {
  if (!planGenis.matches) return;
  document.getElementById("planKart").hidden = true;
  document.querySelectorAll(".plan-isaret").forEach((x) => x.setAttribute("aria-expanded", "false"));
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
    if (e.key !== "Escape" || kart.hidden || !planGenis.matches) return;
    const no = kart.dataset.no; planSecili = null; planKartKapat();
    document.querySelector(`.plan-isaret[data-no="${no}"]`)?.focus({ preventScroll: true });
  });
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
  planGenis.addEventListener("change", () => canliPlanCiz());
  planTelefon.addEventListener("change", () => canliPlanCiz());
});
