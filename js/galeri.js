// Gökçekoy Villaları – galeri: kategori filtresi ve büyük görsel penceresi
// Listede küçük (640 px) görsel, tıklanınca büyük (1600 px) görsel yüklenir.

const GORSELLER = [
  ["dis-01", "dis", "Gökçe villa ve özel havuzu, altın saat"],
  ["dis-02", "dis", "Lodos villa ve zeytin bahçesi"],
  ["dis-03", "dis", "Yamaçtaki Poyraz villa ve sonsuzluk havuzu"],
  ["dis-04", "dis", "Gökçekoy Villaları'na kuşbakışı"],
  ["dis-05", "dis", "Begonvilli villa girişi"],
  ["ic-01", "ic", "Deniz manzaralı salon"],
  ["ic-02", "ic", "Traverten adalı mutfak"],
  ["ic-03", "ic", "Gün doğumunda ebeveyn yatak odası"],
  ["ic-04", "ic", "Taş küvetli banyo"],
  ["ic-05", "ic", "Pergola altında yemek alanı"],
  ["havuz-01", "havuz", "Gün batımında sonsuzluk havuzu"],
  ["havuz-02", "havuz", "Şezlonglu havuz başı"],
  ["havuz-03", "havuz", "Zeytin ağaçlı özel havuz"],
  ["havuz-04", "havuz", "Havuz ve terasa tepeden bakış"],
  ["sahil-01", "sahil", "Özel çakıl plaj"],
  ["sahil-02", "sahil", "Koydaki ahşap iskele"],
  ["sahil-03", "sahil", "Lavantalar arasından sahil yolu"],
  ["gece-01", "gece", "Mavi saatte aydınlatılmış villa"],
  ["gece-02", "gece", "Yıldızların altında teras"],
  ["gece-03", "gece", "Gece ışıklarıyla koy"],
];
const KATEGORILER = { hepsi: "Tümü", dis: "Dış cephe", ic: "İç mekân", havuz: "Havuz", sahil: "Sahil", gece: "Gece" };

const izgara = document.getElementById("galeriIzgara");
const filtreler = document.getElementById("galeriFiltre");
let gorunen = GORSELLER;          // filtreden sonra görünen liste (büyük görselde ileri/geri için)
let sira = 0;

function galeriyiCiz(kategori) {
  gorunen = kategori === "hepsi" ? GORSELLER : GORSELLER.filter((g) => g[1] === kategori);
  // Dergi düzeni: her altı görselden ilki büyük (2×2). Son satır boş kalmasın diye son görsel gerekirse uzar (2×1).
  const n = gorunen.length;
  const tur = (i) => {
    if (n === 4) return i === 0 || i === 3 ? " uzun" : "";
    if (n < 5) return "";
    if (i % 6 === 0 && n - i >= 3) return " buyuk";
    return i === n - 1 && n % 3 === 2 ? " uzun" : "";
  };
  izgara.innerHTML = gorunen.map(([ad, , alt], i) =>
    `<button class="galeri-oge${tur(i)}" data-sira="${i}" aria-label="${alt} – büyüt">
       <img src="img/${tur(i) ? "buyuk" : "kucuk"}/${ad}.jpg" alt="${alt}" loading="lazy">
     </button>`).join("");
  izgara.querySelectorAll(".galeri-oge").forEach((b) => b.addEventListener("click", () => ac(Number(b.dataset.sira))));
  filtreler.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.kat === kategori)));
}

filtreler.innerHTML = Object.entries(KATEGORILER).map(([k, ad]) => {
  const adet = k === "hepsi" ? GORSELLER.length : GORSELLER.filter((g) => g[1] === k).length;
  return `<button data-kat="${k}">${ad}<span>${adet}</span></button>`;
}).join("");
filtreler.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => galeriyiCiz(b.dataset.kat)));

// ---------- Büyük görsel penceresi ----------
const pencere = document.getElementById("isikKutusu");
const buyukGorsel = document.getElementById("buyukGorsel");
const buyukYazi = document.getElementById("buyukYazi");

function goster(i) {
  sira = (i + gorunen.length) % gorunen.length;
  const [ad, , alt] = gorunen[sira];
  buyukGorsel.src = `img/buyuk/${ad}.jpg`;
  buyukGorsel.alt = alt;
  buyukYazi.textContent = `${sira + 1} / ${gorunen.length}: ${alt}`;
}
let oncekiOdak = null;     // pencere kapanınca odak, açan görsele geri döner
function ac(i) {
  oncekiOdak = document.activeElement;
  goster(i); pencere.hidden = false; document.body.style.overflow = "hidden";
  document.getElementById("isikKapat").focus();
}
function kapat() {
  pencere.hidden = true; document.body.style.overflow = "";
  if (oncekiOdak) oncekiOdak.focus();
}

document.getElementById("isikKapat").addEventListener("click", kapat);
document.getElementById("isikOnceki").addEventListener("click", () => goster(sira - 1));
document.getElementById("isikSonraki").addEventListener("click", () => goster(sira + 1));
pencere.addEventListener("click", (e) => { if (e.target === pencere) kapat(); });
document.addEventListener("keydown", (e) => {
  if (pencere.hidden) return;
  if (e.key === "Escape") kapat();
  // Tab tuşu pencerenin içindeki düğmeler arasında dolaşsın, arkadaki sayfaya geçmesin
  if (e.key === "Tab") {
    const dugmeler = [...pencere.querySelectorAll("button")];
    const i = dugmeler.indexOf(document.activeElement);
    e.preventDefault();
    dugmeler[(i + (e.shiftKey ? -1 : 1) + dugmeler.length) % dugmeler.length].focus();
  }
  if (e.key === "ArrowLeft") goster(sira - 1);
  if (e.key === "ArrowRight") goster(sira + 1);
});

// Telefonda parmakla kaydırarak görsel değiştirme
let dokunmaX = null;
pencere.addEventListener("touchstart", (e) => { dokunmaX = e.touches[0].clientX; }, { passive: true });
pencere.addEventListener("touchend", (e) => {
  if (dokunmaX === null) return;
  const fark = e.changedTouches[0].clientX - dokunmaX;
  if (Math.abs(fark) > 50) goster(sira + (fark < 0 ? 1 : -1));
  dokunmaX = null;
});

galeriyiCiz("hepsi");
