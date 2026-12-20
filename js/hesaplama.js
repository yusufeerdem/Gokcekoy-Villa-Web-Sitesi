// Gökçekoy Villaları – taksit hesaplama ve bilgi formu
// Fiyatlar veri.js'ten gelir. Adresteki ?tip=lodos veya ?villa=V09 seçimi otomatik uygulanır.

const adres = new URLSearchParams(location.search);
const secVilla = document.getElementById("hesapVilla");
const pesinat = document.getElementById("pesinat");
const vade = document.getElementById("vade");
const faiz = document.getElementById("faiz");

// Villa seçeneklerini yalnızca satıştaki villalardan oluştur (tip başlıklarıyla gruplu)
secVilla.innerHTML = Object.entries(VILLA_TIPLERI).map(([kod, t]) => {
  const bos = VILLALAR.filter((v) => v.tip === kod && v.durum === "satista");
  return `<optgroup label="${t.ad} · ${t.oda} · ${tl(t.fiyat)}">
    ${bos.map((v) => `<option value="${v.no}">${v.no} – ${t.ad} ${t.oda}</option>`).join("")}
  </optgroup>`;
}).join("");

function seciliTip() {
  return VILLALAR.find((v) => v.no === secVilla.value).tip;
}

function hesapla() {
  const fiyat = VILLA_TIPLERI[seciliTip()].fiyat;
  const p = Number(pesinat.value), n = Number(vade.value);
  const r = Math.max(Number(faiz.value) || 0, 0) / 100;          // aylık faiz oranı
  const kredi = fiyat * (1 - p / 100);
  // Eşit taksitli kredi formülü; faiz 0 ise kredi vadeye bölünür
  const taksit = r === 0 ? kredi / n : (kredi * r) / (1 - Math.pow(1 + r, -n));
  document.getElementById("pesinatYazi").textContent = `%${p} · ${tl(fiyat * p / 100)}`;
  document.getElementById("sonucFiyat").textContent = tl(fiyat);
  document.getElementById("sonucKredi").textContent = tl(kredi);
  document.getElementById("sonucTaksit").textContent = tl(taksit);
  document.getElementById("sonucToplam").textContent = tl(taksit * n + fiyat * p / 100);
}

// Adresten gelen seçim: ?villa=V09 (o villa satıştaysa) veya ?tip=lodos (o tipin ilk boş villası)
const istenen = VILLALAR.find((v) => v.no === adres.get("villa") && v.durum === "satista")
  || VILLALAR.find((v) => v.tip === adres.get("tip") && v.durum === "satista");
if (istenen) secVilla.value = istenen.no;

[secVilla, pesinat, vade, faiz].forEach((g) => g.addEventListener("input", hesapla));
hesapla();

// ---------- Bilgi formu (veri hiçbir yere gönderilmez) ----------
const form = document.getElementById("bilgiFormu");
const formVilla = document.getElementById("formVilla");
formVilla.innerHTML = `<option value="">Henüz karar vermedim</option>` +
  VILLALAR.filter((v) => v.durum !== "satildi").map((v) =>
    `<option value="${v.no}">${v.no} – ${VILLA_TIPLERI[v.tip].ad}${v.durum === "rezerve" ? " (rezerve, sıraya girin)" : ""}</option>`).join("");
const adrestekiVilla = VILLALAR.find((v) => v.no === adres.get("villa") && v.durum !== "satildi");
if (adrestekiVilla) formVilla.value = adrestekiVilla.no;

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const hata = document.getElementById("formHata"), basari = document.getElementById("formBasari");
  const zorunlu = [...form.querySelectorAll("[required]")];
  const telefonGecerli = form.telefon.value.replace(/\D/g, "").length >= 10;
  zorunlu.forEach((a) => a.classList.toggle("hatali", !a.checkValidity()));
  form.telefon.classList.toggle("hatali", !telefonGecerli);
  if (zorunlu.some((a) => !a.checkValidity()) || !telefonGecerli) {
    hata.textContent = "Lütfen adınızı, geçerli bir telefon numarası ve e-posta adresi girin.";
    hata.hidden = false; basari.hidden = true; return;
  }
  hata.hidden = true; basari.hidden = false; form.reset();
});
