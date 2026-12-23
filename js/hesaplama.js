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
function tipSekmeleriniCiz() {
  tipSekmeleri.innerHTML = Object.entries(VILLA_TIPLERI).map(([kod, t]) =>
    `<button type="button" data-tip="${kod}" ${satistaSay(kod) ? "" : "disabled"}>${t.ad}</button>`).join("");
}
tipSekmeleriniCiz();

function villalariGoster(tip, istenenNo) {
  // Bu tipte satışta villa kalmadıysa satışta villası olan ilk tipe geç
  if (!satistaSay(tip)) tip = Object.keys(VILLA_TIPLERI).find((k) => satistaSay(k)) || tip;
  durum.tip = tip;
  sec(tipSekmeleri, tipSekmeleri.querySelector(`[data-tip="${tip}"]`));
  const bos = VILLALAR.filter((v) => v.tip === tip && v.durum === "satista" && v.no !== hesapArtirmaNo);
  villaCipleri.innerHTML = bos.map((v) => `<button type="button" data-no="${v.no}">${v.no}</button>`).join("");
  const ilk = villaCipleri.querySelector(`[data-no="${istenenNo}"]`) || villaCipleri.querySelector("button");
  if (!ilk) {   // projede satışta villa kalmadı: eski fiyat ve taksit ekranda kalmasın
    durum.villa = null;
    villaCipleri.innerHTML = "";
    sec(tipSekmeleri, null);
    document.querySelectorAll("[id^='sonuc']").forEach((e) => (e.textContent = "–"));
    document.getElementById("hesapUyari").textContent = "Şu an satışta villa bulunmuyor.";
    return;
  }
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
    // Önceki hesaptan kalan rakamlar ekranda yanlış izlenim bırakmasın: bütün sonuçlar temizlenir
    ["sonucTaksit", "sonucKredi", "sonucToplam"].forEach((id) => { document.getElementById(id).textContent = "–"; });
    document.getElementById("sonucAlt").textContent = "";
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

// Açık artırmadaki villa liste fiyatıyla satılmaz; hesaplayıcıda seçilemez (veritabanından okunur)
var hesapArtirmaNo = null;   // var: üstteki fonksiyonlar sayfa açılırken bundan önce çağrılabilir
// Hesaplayıcıda seçilebilecek villa sayısı: satışta olan ve açık artırmada olmayanlar
function satistaSay(tip) {
  return VILLALAR.filter((v) => v.durum === "satista" && v.no !== hesapArtirmaNo && (!tip || v.tip === tip)).length;
}
async function hesapArtirmasiniOku() {
  if (typeof canliIstemci === "undefined" || !canliIstemci) return;
  const { data } = await canliIstemci.from("ihaleler").select("villa_no, durum, bitis").order("id", { ascending: false }).limit(1);
  const a = data && data[0];
  if (!a || a.durum !== "acik" || new Date(a.bitis) <= new Date() || !/^V\d{2}$/.test(String(a.villa_no))) return;
  hesapArtirmaNo = a.villa_no;
  const onceki = durum.villa;
  // Ziyaretçi bu villayı adresle istediyse nedenini söyleyen not kalıcı olur (hesapla() notMetni'ni yazar)
  if (adres.get("villa") === hesapArtirmaNo)
    notMetni = `Villa ${hesapArtirmaNo} açık artırmada; teklif için Villalar sayfasındaki açık artırma bölümüne bakın. Hesaplama aynı tipte satıştaki bir villa için yapıldı.`;
  tipSekmeleriniCiz();
  villalariGoster(durum.tip, onceki === hesapArtirmaNo ? null : onceki);
}
document.addEventListener("DOMContentLoaded", hesapArtirmasiniOku);

// Adresten gelen seçim: ?villa=V09 (satıştaysa) veya ?tip=lodos.
// Rezerve ya da satılmış bir villa istenirse aynı tipteki satıştaki villa seçilir ve bunu açıklayan bir not gösterilir.
let notMetni = "";
const adrestekiNo = VILLALAR.find((v) => v.no === adres.get("villa"));
const istenen = adrestekiNo && adrestekiNo.durum === "satista" ? adrestekiNo : null;
let istenenTip = istenen ? istenen.tip : (VILLA_TIPLERI[adres.get("tip")] && satistaSay(adres.get("tip")) ? adres.get("tip") : "gokce");
if (adrestekiNo && !istenen) {
  istenenTip = satistaSay(adrestekiNo.tip) ? adrestekiNo.tip : istenenTip;
  notMetni = `Villa ${adrestekiNo.no} ${DURUM_ADLARI[adrestekiNo.durum].toLowerCase()}; hesaplama aynı tipte satıştaki bir villa için yapıldı.`;
}
sec(vadeSekmeleri, vadeSekmeleri.querySelector('[data-vade="36"]'));
villalariGoster(istenenTip, istenen && istenen.no);

// ---------- Görüşme formu: talep Vaziyet Satış Paneli'ne düşer ----------
const form = document.getElementById("bilgiFormu");
const formVilla = document.getElementById("formVilla");
function formVillalariniDoldur() {
  const secili = formVilla.value;
  formVilla.innerHTML = `<option value="">Henüz karar vermedim</option>` +
    VILLALAR.filter((v) => v.durum !== "satildi").map((v) =>
      `<option value="${v.no}">Villa ${v.no}, ${VILLA_TIPLERI[v.tip].ad}${v.durum === "rezerve" ? " (rezerve, sıraya girin)" : ""}</option>`).join("");
  formVilla.value = [...formVilla.options].some((o) => o.value === secili) ? secili : "";
}
formVillalariniDoldur();

// Canlı güncellemede hesaplayıcı ve form yeni satış durumuna göre yeniden kurulur
function hesapDurumlariniYenile() {
  const onceki = durum.villa;
  tipSekmeleriniCiz();
  villalariGoster(durum.tip, onceki);
  formVillalariniDoldur();
  if (onceki && durum.villa && onceki !== durum.villa) {
    const yeniDurum = VILLALAR.find((v) => v.no === onceki)?.durum;
    const ne = yeniDurum === "rezerve" ? "az önce rezerve edildi" : yeniDurum === "satildi" ? "az önce satıldı" : "artık seçilemiyor";
    document.getElementById("hesapUyari").textContent =
      `Villa ${onceki} ${ne}; hesaplama Villa ${durum.villa} için yapıldı.`;
  }
}
const adrestekiVilla = VILLALAR.find((v) => v.no === adres.get("villa") && v.durum !== "satildi");
if (adrestekiVilla) formVilla.value = adrestekiVilla.no;

function alanUyarisi(alan, ileti) {
  const yazi = document.getElementById(alan.getAttribute("aria-describedby"));
  alan.classList.toggle("hatali", Boolean(ileti));
  alan.setAttribute("aria-invalid", String(Boolean(ileti)));
  yazi.textContent = ileti;
  yazi.hidden = !ileti;
}
// Alan düzeltilmeye başlayınca uyarısı kalkar
["ad", "telefon", "eposta"].forEach((ad) => form[ad].addEventListener("input", () => alanUyarisi(form[ad], "")));

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const hata = document.getElementById("formHata"), basari = document.getElementById("formBasari");
  // Her alanın uyarısı kendi altında yazılır; odak ilk hatalı alana gider
  const uyarilar = {
    ad: form.ad.value.trim().length >= 2 ? "" : "Adınızı ve soyadınızı yazın.",
    telefon: form.telefon.value.replace(/\D/g, "").length >= 10 ? "" : "Telefon numaranızı 10 haneli yazın.",
    eposta: form.eposta.value.trim() && form.eposta.checkValidity() ? "" : "E-posta adresinizi ad@ornek.com biçiminde yazın.",
  };
  Object.entries(uyarilar).forEach(([ad, ileti]) => alanUyarisi(form[ad], ileti));
  const ilkHata = Object.keys(uyarilar).find((ad) => uyarilar[ad]);
  if (ilkHata) { hata.hidden = true; basari.hidden = true; form[ilkHata].focus(); return; }
  // Talebi veritabanına yaz; panel açıksa danışman aynı saniyede görür
  const dugme = form.querySelector('button[type="submit"]');
  dugme.disabled = true;
  const zamanAsimi = new Promise((tamam) => setTimeout(() => tamam({ error: new Error("zaman aşımı") }), 8000));
  const sonuc = typeof canliTalepGonder === "function"
    ? await Promise.race([zamanAsimi, canliTalepGonder({
        ad: form.ad.value.trim(), telefon: form.telefon.value.replace(/\D/g, ""), eposta: form.eposta.value.trim(),
        villa_no: formVilla.value || null, mesaj: form.mesaj.value.trim() || null })])
    : { error: null };
  dugme.disabled = false;
  if (sonuc.error) {
    hata.textContent = "Talebiniz şu an iletilemedi. Lütfen birazdan tekrar deneyin.";
    hata.hidden = false; basari.hidden = true; return;
  }
  hata.hidden = true; basari.hidden = false; form.reset();
  basari.focus();
});

// Hesaplayıcıdaki "görüşme ayarla" bağlantısı, seçili villayı forma taşır
document.getElementById("hesapGorusme").addEventListener("click", () => { formVilla.value = durum.villa; });
