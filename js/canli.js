// Gökçekoy Villaları – canlı satış durumu (Vaziyet Satış Paneli bağlantısı)
// Sayfa açılınca villaların güncel durumu veritabanından okunur ve veri.js'teki liste güncellenir.
// Panelde bir villa "satıldı" yapılınca aynı saniyede bu sayfa da yenilenmeden değişir.
// Bağlantı kurulamazsa site veri.js'teki bilgilerle çalışmaya devam eder.

const CANLI_URL = "https://zvwrbqfsudbuxuanukaw.supabase.co";
const CANLI_ANAHTAR = "sb_publishable_HvP9NF3n00T6vblri2Sh2Q_g5-Tr9JS";   // yayımlanabilir anahtar; yetkiyi veritabanı kuralları belirler
const canliIstemci = window.supabase ? window.supabase.createClient(CANLI_URL, CANLI_ANAHTAR) : null;

// Sayfada villa durumuna bağlı ne varsa yeniden yazar (her sayfa yalnızca kendinde olanı çalıştırır)
function canliSayfayiYenile(degisenNo) {
  if (typeof altBilgiyiOlustur === "function") altBilgiyiOlustur();
  if (typeof anaSayfaOzeti === "function" && document.getElementById("satisBaslik")) anaSayfaOzeti();
  if (typeof villaDurumlariniYaz === "function") villaDurumlariniYaz();
  if (typeof karsilastirmaTablosu === "function" && document.getElementById("karsilastirma")) karsilastirmaTablosu();
  if (typeof hesapDurumlariniYenile === "function") hesapDurumlariniYenile();
  if (typeof canliPlanCiz === "function") canliPlanCiz(degisenNo);
  if (typeof artirmaCiz === "function" && typeof artirma !== "undefined" && artirma) artirmaCiz();
  if (typeof satisPlaniniCiz === "function" && document.getElementById("satisPlani")) {
    const secili = document.querySelector("#satisPlani .parsel.secili");
    const odaktaki = document.activeElement?.closest?.("#satisPlani .parsel")?.dataset.no;
    satisPlaniniCiz(secili ? secili.dataset.no : undefined);
    if (odaktaki) document.querySelector(`#satisPlani .parsel[data-no="${odaktaki}"]`)?.focus();
    if (degisenNo) {
      const p = document.querySelector(`#satisPlani .parsel[data-no="${degisenNo}"]`);
      if (p) p.classList.add("canli-parlama");
    }
  }
}

// Ekranın altında kısa bir duyuru. Bölge sayfa açılırken boş olarak eklenir;
// ekran okuyucular ancak önceden var olan bir bölgedeki değişikliği okur.
let canliDuyuruZamani;
function canliDuyuruHazirla() {
  if (document.getElementById("canliDuyuru")) return;
  const d = document.createElement("p");
  d.id = "canliDuyuru"; d.className = "canli-duyuru"; d.setAttribute("role", "status");
  document.body.appendChild(d);
}
function canliDuyuru(metin) {
  canliDuyuruHazirla();
  const d = document.getElementById("canliDuyuru");
  setTimeout(() => { d.textContent = metin; d.classList.add("gorunur"); }, 50);
  clearTimeout(canliDuyuruZamani);
  canliDuyuruZamani = setTimeout(() => d.classList.remove("gorunur"), 6000);
}

// Satış planının lejantına "canlı" işareti
function canliIsaretiKoy() {
  const lejant = document.getElementById("satisLejant");
  if (lejant && !lejant.querySelector(".canli-isaret")) {
    lejant.insertAdjacentHTML("beforeend", `<span class="canli-isaret"><b aria-hidden="true"></b>Canlı: satış ofisiyle eş zamanlı</span>`);
  }
}

const DURUM_CUMLELERI = { satildi: "satıldı", rezerve: "rezerve edildi", satista: "yeniden satışa çıktı" };

async function canliBaslat() {
  if (!canliIstemci) return;
  canliDuyuruHazirla();
  // 1. Güncel durumu oku
  const { data, error } = await canliIstemci.from("villalar").select("no,durum");
  if (!error && data) {
    let degisti = false;
    data.forEach((k) => {
      const v = VILLALAR.find((x) => x.no === k.no);
      if (!(k.durum in DURUM_ADLARI)) return;   // beklenmeyen değer sayfaya yazılmaz
      if (v && v.durum !== k.durum) { v.durum = k.durum; degisti = true; }
    });
    if (degisti) canliSayfayiYenile();
  }
  // 2. Değişiklikleri dinle
  canliIstemci.channel("gokcekoy-site")
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "villalar" }, (p) => {
      const v = VILLALAR.find((x) => x.no === p.new.no);
      if (!v || v.durum === p.new.durum || !(p.new.durum in DURUM_ADLARI)) return;
      v.durum = p.new.durum;
      canliSayfayiYenile(v.no);
      canliIsaretiKoy();
      canliDuyuru(`Villa ${v.no} az önce ${DURUM_CUMLELERI[v.durum]}.`);
    })
    .subscribe((s) => {
      const bagli = s === "SUBSCRIBED";
      if (bagli) canliIsaretiKoy();
      else if (["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(s)) document.querySelector(".canli-isaret")?.remove();
      if (typeof canliPlanBaglanti === "function" && (bagli || ["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(s))) canliPlanBaglanti(bagli);
    });
}

// İletişim formundan gelen talebi panele gönderir (hesaplama.js çağırır)
async function canliTalepGonder(talep) {
  if (!canliIstemci) return { error: new Error("Bağlantı yok") };
  return canliIstemci.from("talepler").insert(talep);
}

canliBaslat();
