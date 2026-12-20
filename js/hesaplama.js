// Gökçekoy Villaları – taksit hesaplama ve görüşme formu
// Fiyatlar veri.js'ten gelir. Adresteki ?tip=lodos veya ?villa=V09 seçimi otomatik uygulanır.

const adres = new URLSearchParams(location.search);
const tipSekmeleri = document.getElementById("tipSekmeleri");
const villaCipleri = document.getElementById("villaCipleri");
const vadeSekmeleri = document.getElementById("vadeSekmeleri");
const pesinat = document.getElementById("pesinat");
const faiz = document.getElementById("faiz");

const durum = { tip: "gokce", villa: null, vade: 36 };   // hesaplayıcının o anki seçimleri

// Aynı gruptaki düğmelerden yalnızca birini "basılı" gösterir
function sec(grup, secili) {
  grup.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === secili)));
}

// Villa tipi sekmeleri: yalnızca satışta villası olan tipler seçilebilir
tipSekmeleri.innerHTML = Object.entries(VILLA_TIPLERI).map(([kod, t]) =>
  `<button type="button" data-tip="${kod}" ${sayac("satista", kod) ? "" : "disabled"}>${t.ad}</button>`).join("");

function villalariGoster(tip, istenenNo) {
  durum.tip = tip;
  sec(tipSekmeleri, tipSekmeleri.querySelector(`[data-tip="${tip}"]`));
  const bos = VILLALAR.filter((v) => v.tip === tip && v.durum === "satista");
  villaCipleri.innerHTML = bos.map((v) => `<button type="button" data-no="${v.no}">${v.no}</button>`).join("");
  const ilk = villaCipleri.querySelector(`[data-no="${istenenNo}"]`) || villaCipleri.querySelector("button");
  durum.villa = ilk.dataset.no;
  sec(villaCipleri, ilk);
  hesapla();
}

tipSekmeleri.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && !b.disabled) villalariGoster(b.dataset.tip); });
villaCipleri.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  durum.villa = b.dataset.no; sec(villaCipleri, b); hesapla();
});
vadeSekmeleri.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  durum.vade = Number(b.dataset.vade); sec(vadeSekmeleri, b); hesapla();
});
[pesinat, faiz].forEach((g) => g.addEventListener("input", hesapla));

function hesapla() {
  const t = VILLA_TIPLERI[durum.tip], fiyat = t.fiyat;
  const p = Number(pesinat.value), n = durum.vade;
  const faizSayi = Number(String(faiz.value).replace(",", "."));
  const uyari = document.getElementById("hesapUyari");
  // Geçersiz faiz sessizce 0 sayılmasın: kullanıcıya ne yapacağını söyle, sonucu gösterme
  if (faiz.value.trim() === "" || isNaN(faizSayi) || faizSayi < 0 || faizSayi > 10) {
    uyari.textContent = "Faiz oranını 0 ile 10 arasında bir sayı olarak girin (ör. 1,99).";
    faiz.setAttribute("aria-invalid", "true");
    document.getElementById("sonucTaksit").textContent = "–";
    return;
  }
  uyari.textContent = notMetni;
  faiz.removeAttribute("aria-invalid");
  const r = faizSayi / 100;   // aylık faiz oranı
  const pesin = fiyat * p / 100, kredi = fiyat - pesin;
  // Eşit taksitli kredi formülü; faiz 0 ise kredi vadeye bölünür
  const taksit = r === 0 ? kredi / n : (kredi * r) / (1 - Math.pow(1 + r, -n));

  document.getElementById("pesinatYuzde").textContent = `%${p}`;
  document.getElementById("pesinatTutar").textContent = tl(pesin);
  document.getElementById("sonucTaksit").textContent = tl(taksit);
  document.getElementById("sonucAlt").textContent = `${n} ay boyunca, villa ${durum.villa} (${t.ad} ${t.oda}) için`;
  document.getElementById("sonucFiyat").textContent = tl(fiyat);
  document.getElementById("sonucPesin").textContent = tl(pesin);
  document.getElementById("sonucKredi").textContent = tl(kredi);
  document.getElementById("sonucToplam").textContent = tl(taksit * n + pesin);
}

// Adresten gelen seçim: ?villa=V09 (satıştaysa) veya ?tip=lodos.
// Rezerve ya da satılmış bir villa istenirse aynı tipteki satıştaki villa seçilir ve bunu açıklayan bir not gösterilir.
let notMetni = "";
const adrestekiNo = VILLALAR.find((v) => v.no === adres.get("villa"));
const istenen = adrestekiNo && adrestekiNo.durum === "satista" ? adrestekiNo : null;
let istenenTip = istenen ? istenen.tip : (VILLA_TIPLERI[adres.get("tip")] && sayac("satista", adres.get("tip")) ? adres.get("tip") : "gokce");
if (adrestekiNo && !istenen) {
  istenenTip = sayac("satista", adrestekiNo.tip) ? adrestekiNo.tip : istenenTip;
  notMetni = `Villa ${adrestekiNo.no} ${DURUM_ADLARI[adrestekiNo.durum].toLowerCase()}; hesaplama aynı tipte satıştaki bir villa için yapıldı.`;
}
sec(vadeSekmeleri, vadeSekmeleri.querySelector('[data-vade="36"]'));
villalariGoster(istenenTip, istenen && istenen.no);

// ---------- Görüşme formu (veri hiçbir yere gönderilmez) ----------
const form = document.getElementById("bilgiFormu");
const formVilla = document.getElementById("formVilla");
formVilla.innerHTML = `<option value="">Henüz karar vermedim</option>` +
  VILLALAR.filter((v) => v.durum !== "satildi").map((v) =>
    `<option value="${v.no}">Villa ${v.no}, ${VILLA_TIPLERI[v.tip].ad}${v.durum === "rezerve" ? " (rezerve, sıraya girin)" : ""}</option>`).join("");
const adrestekiVilla = VILLALAR.find((v) => v.no === adres.get("villa") && v.durum !== "satildi");
if (adrestekiVilla) formVilla.value = adrestekiVilla.no;

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const hata = document.getElementById("formHata"), basari = document.getElementById("formBasari");
  const zorunlu = [...form.querySelectorAll("[required]")];
  const telefonGecerli = form.telefon.value.replace(/\D/g, "").length >= 10;
  zorunlu.forEach((a) => { a.classList.toggle("hatali", !a.checkValidity()); a.setAttribute("aria-invalid", String(!a.checkValidity())); });
  form.telefon.classList.toggle("hatali", !telefonGecerli);
  form.telefon.setAttribute("aria-invalid", String(!telefonGecerli));
  if (zorunlu.some((a) => !a.checkValidity()) || !telefonGecerli) {
    hata.textContent = "Adınızı, 10 haneli telefon numaranızı ve e-posta adresinizi kontrol edin.";
    hata.hidden = false; basari.hidden = true; return;
  }
  hata.hidden = true; basari.hidden = false; form.reset();
  basari.focus();
});

// Hesaplayıcıdaki "görüşme ayarla" bağlantısı, seçili villayı forma taşır
document.getElementById("hesapGorusme").addEventListener("click", () => { formVilla.value = durum.villa; });
