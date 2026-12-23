// Gökçekoy – açık artırma (Villalar sayfası, #acikArtirma)
// Açık artırmanın genel durumu (en yüksek teklif, teklif sayısı, maskeli son teklifler, bitiş) Vaziyet
// veritabanındaki `ihaleler` tablosundan canlı okunur. Teklif yalnızca `teklif_ver` fonksiyonuyla verilir:
// en düşük tutar, artış, süre ve eşzamanlı teklif kontrolleri tarayıcıda değil veritabanında yapılır.
// Teklif sahiplerinin adı ve telefonu herkese açık değildir; yalnızca satış panelindeki yetkili görür.

let artirma = null;            // güncel açık artırma kaydı
let artirmaSayac;              // geri sayım zamanlayıcısı

const artirmaTl = (n) => "₺" + Math.round(n).toLocaleString("tr-TR");
// Tek dokunuşla artırma düğmeleri (en yüksek teklifin üzerine eklenir)
const ARTIS_ADIMLARI = [25000, 100000, 250000, 500000];
const artirmaAsgari = (a) => (a.en_yuksek ? Number(a.en_yuksek) + Number(a.min_artis) : Number(a.baslangic));
// Açık sayılması için: artırma açık, süresi dolmamış ve villa hâlâ satışta olmalı
const artirmaAcik = (a) => a.durum === "acik" && new Date(a.bitis) > new Date()
  && VILLALAR.find((v) => v.no === a.villa_no)?.durum === "satista";
const artirmaGecerli = (a) => a && /^V\d{2}$/.test(String(a.villa_no));

function artirmaOnce(t) {
  if (isNaN(new Date(t))) return "";
  const sn = (Date.now() - new Date(t).getTime()) / 1000;
  if (sn < 60) return "az önce";
  if (sn < 3600) return Math.round(sn / 60) + " dk önce";
  if (sn < 86400) return Math.round(sn / 3600) + " saat önce";
  return new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
}

function artirmaKalanYaz() {
  const el = document.getElementById("artirmaKalan");
  if (!el || !artirma) return;
  const ms = new Date(artirma.bitis) - new Date();
  if (ms <= 0) {
    // Süre doldu: zamanlayıcıyı durdur ve bölümü kapalı hâliyle bir kez yeniden çiz
    // (artirmaCiz kapalı durumda bu fonksiyonu çağırmaz, döngü olmaz)
    clearInterval(artirmaSayac);
    artirmaCiz();
    return;
  }
  const g = Math.floor(ms / 86400000), s = Math.floor(ms / 3600000) % 24, d = Math.floor(ms / 60000) % 60, sn = Math.floor(ms / 1000) % 60;
  el.textContent = g ? `${g} gün ${s} sa` : s ? `${s} sa ${d} dk` : `${d} dk ${String(sn).padStart(2, "0")} sn`;
}

// Bölümü çizer. Form alanlarına yazılmış değerler korunur (canlı güncellemede kaybolmasın).
function artirmaCiz(yeniTeklif) {
  const yer = document.getElementById("acikArtirma");
  if (!yer || !artirma) return;
  const v = VILLALAR.find((x) => x.no === artirma.villa_no), tip = v ? v.tip : "poyraz", t = VILLA_TIPLERI[tip];
  // Görsel ve metin villanın tipinden gelir (galerinin ikinci karesi: Poyraz'da sonsuzluk havuzu)
  const [gorsel, gorselAd] = VILLA_GORSELLERI[tip][1];
  const acik = artirmaAcik(artirma), asgari = artirmaAsgari(artirma);

  // Önce çizim: kalıcı iskelet bir kez kurulur
  if (!yer.dataset.kuruldu) {
    yer.dataset.kuruldu = "1";
    yer.innerHTML = `
      <div class="artirma">
        <img class="yayin-gorsel" src="img/buyuk/${gorsel}.jpg" alt="${t.ad} villa: ${gorselAd.toLocaleLowerCase("tr-TR")}" loading="lazy">
        <div class="artirma-metin">
          <p class="artirma-ust">Açık artırma</p>
          <h2 id="artirmaBaslik">${kacis(artirma.villa_no)}, ${t.ad} ${t.oda}</h2>
          <p class="artirma-aciklama">${t.konum}. ${t.kapali} m² kapalı alan, ${t.arsa} m² arsa. ${t.ozellik}.
            Açık artırma liste fiyatından başlar; her teklif bir öncekinden en az ${artirmaTl(artirma.min_artis)} yüksek olmalıdır.</p>
          <dl class="artirma-durum">
            <div><dt>En yüksek teklif</dt><dd id="artirmaEnYuksek"></dd></div>
            <div><dt>Teklif</dt><dd id="artirmaSayi"></dd></div>
            <div><dt>Kalan süre</dt><dd id="artirmaKalan"></dd></div>
          </dl>
          <form class="artirma-form" id="artirmaFormu" novalidate>
            <label class="alan"><input type="text" name="ad" required minlength="2" maxlength="80" autocomplete="name" placeholder=" "><span>Ad soyad</span></label>
            <label class="alan"><input type="tel" name="telefon" required maxlength="20" autocomplete="tel" placeholder=" "><span>Telefon</span></label>
            <fieldset class="artirma-hizli">
              <legend>Hızlı tutar seçin</legend>
              <div>${ARTIS_ADIMLARI.map((a) => `<button type="button" data-artis="${a}" aria-pressed="false"><span>+${artirmaTl(a)}</span><small></small></button>`).join("")}</div>
            </fieldset>
            <label class="alan sabit"><input type="text" name="tutar" inputmode="numeric" required aria-describedby="artirmaIpucu"><span>Ya da tutarı kendiniz yazın (₺)</span></label>
            <p class="artirma-ipucu" id="artirmaIpucu"></p>
            <div class="form-alt">
              <button type="submit" class="dugme dugme-koyu">Teklif verin</button>
              <p class="form-hata" id="artirmaHata" role="alert" hidden></p>
            </div>
            <p class="form-basari" id="artirmaBasari" role="status" hidden></p>
            <p class="form-demo-not">Portföy çalışmasıdır; gerçek ad ve telefon girmeyin. Teklifler bağlayıcı değildir; açık artırma bitince satış ofisi en yüksek teklifi vereni arar.</p>
          </form>
          <div class="artirma-kapali" id="artirmaKapali" hidden></div>
          <h3 class="artirma-liste-baslik">Son teklifler</h3>
          <ol class="artirma-liste" id="artirmaListe"></ol>
        </div>
      </div>`;
    document.getElementById("artirmaFormu").addEventListener("submit", artirmaGonder);
    // Artırma düğmesi: en yüksek teklifin (yoksa başlangıç fiyatının) üzerine ekleyip tutarı kutuya yazar.
    // Teklif kendiliğinden gitmez; ziyaretçi "Teklif verin" düğmesine basınca gönderilir (yanlışlıkla teklif olmasın).
    document.querySelectorAll(".artirma-hizli button").forEach((b) => b.addEventListener("click", () => {
      const f = document.getElementById("artirmaFormu");
      const taban = Number(artirma.en_yuksek || artirma.baslangic);
      f.tutar.value = (taban + Number(b.dataset.artis)).toLocaleString("tr-TR");
      document.querySelectorAll(".artirma-hizli button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      document.getElementById("artirmaIpucu").textContent = `${f.tutar.value} ₺ yazıldı. Göndermek için "Teklif verin" düğmesine basın.`;
    }));
    // Tutar yazılırken binlik ayırıcı ekle (68500000 -> 68.500.000)
    const tutar = document.querySelector("#artirmaFormu [name=tutar]");
    tutar.addEventListener("input", () => {
      document.querySelectorAll(".artirma-hizli button").forEach((x) => x.setAttribute("aria-pressed", "false"));
      const sayi = tutar.value.replace(/\D/g, "");
      tutar.value = sayi ? Number(sayi).toLocaleString("tr-TR") : "";
    });
  }

  document.getElementById("artirmaEnYuksek").textContent = artirma.en_yuksek ? artirmaTl(artirma.en_yuksek) : "Henüz yok";
  document.getElementById("artirmaSayi").textContent = artirma.teklif_sayisi;
  if (yeniTeklif) {
    const e = document.getElementById("artirmaEnYuksek");
    e.classList.remove("artirma-yeni"); void e.offsetWidth; e.classList.add("artirma-yeni");
  }
  document.getElementById("artirmaIpucu").textContent = acik ? `En az ${artirmaTl(asgari)}` : "";
  // Düğmelerin altında, basılınca verilecek teklif yazar
  const taban = Number(artirma.en_yuksek || artirma.baslangic);
  document.querySelectorAll(".artirma-hizli button").forEach((b) => {
    b.querySelector("small").textContent = artirmaTl(taban + Number(b.dataset.artis));
    b.setAttribute("aria-label", `Tutara ${artirmaTl(taban + Number(b.dataset.artis))} yazın`);
  });
  const tutar = document.querySelector("#artirmaFormu [name=tutar]");
  // Kutu boşsa ya da yazılı tutar artık yetersizse en düşük geçerli tutarı öner
  const yazili = Number(tutar.value.replace(/\D/g, ""));
  if (!yazili || yazili < asgari) tutar.value = asgari.toLocaleString("tr-TR");

  document.getElementById("artirmaFormu").hidden = !acik;
  const kapali = document.getElementById("artirmaKapali");
  kapali.hidden = acik;
  if (!acik) kapali.innerHTML = artirma.en_yuksek
    ? `<p><strong>Açık artırma sona erdi.</strong> En yüksek teklif ${artirmaTl(artirma.en_yuksek)}; satış ofisi teklif sahibiyle görüşüyor.</p>`
    : `<p><strong>Açık artırma teklif almadan sona erdi.</strong> Villa liste fiyatıyla satıştadır.</p>`;

  const liste = artirma.son_teklifler || [];
  document.getElementById("artirmaListe").innerHTML = liste.length
    ? liste.map((x, i) => `<li${i === 0 ? ' class="ilk"' : ""}><span>${kacis(x.ad)}</span><strong>${artirmaTl(x.tutar)}</strong><time>${artirmaOnce(x.zaman)}</time></li>`).join("")
    : `<li class="bos">İlk teklifi siz verin. Açık artırma ${artirmaTl(artirma.baslangic)} ile başlar.</li>`;

  clearInterval(artirmaSayac);
  if (acik) { artirmaKalanYaz(); artirmaSayac = setInterval(artirmaKalanYaz, 1000); }
  else document.getElementById("artirmaKalan").textContent = "Sona erdi";
}

async function artirmaGonder(e) {
  e.preventDefault();
  const f = e.target, hata = document.getElementById("artirmaHata"), basari = document.getElementById("artirmaBasari");
  const ad = f.ad.value.trim(), telefon = f.telefon.value.replace(/\D/g, ""), tutar = Number(f.tutar.value.replace(/\D/g, ""));
  hata.hidden = true; basari.hidden = true;
  f.querySelectorAll("input").forEach((i) => { i.classList.remove("hatali"); i.removeAttribute("aria-invalid"); });
  const goster = (metin, alan) => {
    hata.textContent = metin; hata.hidden = false;
    if (alan) { f[alan].classList.add("hatali"); f[alan].setAttribute("aria-invalid", "true"); f[alan].focus(); }
    else f.querySelector("button[type=submit]").focus();     // düğme devre dışıyken düşen odağı geri getir
  };
  if (ad.length < 2) return goster("Adınızı yazın.", "ad");
  if (telefon.length < 10 || telefon.length > 15) return goster("Geçerli bir telefon numarası yazın.", "telefon");
  if (!tutar) return goster("Teklif tutarını yazın.", "tutar");

  const dugme = f.querySelector("button[type=submit]");
  dugme.disabled = true; dugme.textContent = "Gönderiliyor";
  const { data, error } = await canliIstemci.rpc("teklif_ver", { p_ihale: artirma.id, p_ad: ad, p_telefon: telefon, p_tutar: tutar });
  dugme.disabled = false; dugme.textContent = "Teklif verin";
  if (error) {
    // Veritabanının kendi kural iletileri (en az tutar, süre vb.) Türkçedir ve gösterilir; bağlantı hataları gösterilmez
    const kural = /en az|yüksek|katı|süre|sona|bekleyin|teklif/i.test(error.message || "") && !/fetch|network|TypeError/i.test(error.message || "");
    return goster(kural ? error.message : "Teklif gönderilemedi. Bağlantınızı kontrol edip tekrar deneyin.", /en az|yüksek|katı/.test(error.message || "") ? "tutar" : null);
  }
  // Canlı yayını beklemeden ekranı hemen güncelle (canlı yayın birkaç yüz milisaniye sonra aynı bilgiyi getirir)
  const maske = ad.split(/\s+/).map((k) => k[0] + "***").join(" ");
  artirma = { ...artirma, en_yuksek: data.en_yuksek, teklif_sayisi: data.teklif_sayisi, bitis: data.bitis,
    son_teklifler: [{ ad: maske, tutar: data.en_yuksek, zaman: new Date().toISOString() }, ...(artirma.son_teklifler || [])].slice(0, 6) };
  artirmaCiz(true);
  basari.textContent = `Teklifiniz alındı: ${artirmaTl(data.en_yuksek)}. Şu an en yüksek teklif sizin.`;
  basari.hidden = false;
  dugme.focus();
}

// Bölüm sonradan göründüğü için altındaki her şeyi aşağı iter. Adres #satis-durumu gibi alttaki bir bölümü
// gösteriyorsa ve ziyaretçi henüz kendisi kaydırmadıysa o bölüme yeniden gidilir.
let artirmaElle = false;
["wheel", "touchmove", "keydown", "pointerdown"].forEach((o) => addEventListener(o, () => { artirmaElle = true; }, { once: true, passive: true }));
function artirmaHedefeDon(bolum) {
  const hedef = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!hedef || artirmaElle || !(bolum === hedef || bolum.compareDocumentPosition(hedef) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
  // Yazı tipi ve görseller geldikçe sayfa boyu birkaç kez daha değişir: ilk 4 saniye hedef yerinde tutulur
  const git = () => { if (!artirmaElle) hedef.scrollIntoView({ behavior: "instant" }); };
  const gozcu = new ResizeObserver(git);
  gozcu.observe(document.body);
  setTimeout(git, 1200);
  setTimeout(() => gozcu.disconnect(), 4000);
}

async function artirmaBaslat() {
  const yer = document.getElementById("acikArtirma");
  if (!yer) return;
  const bolum = yer.closest("section");
  if (!canliIstemci) { bolum.hidden = true; return; }
  const { data, error } = await canliIstemci.from("ihaleler").select("*").order("id", { ascending: false }).limit(1);
  if (error || !data?.length) { bolum.hidden = true; return; }
  if (!artirmaGecerli(data[0])) { bolum.hidden = true; return; }
  artirma = data[0];
  bolum.hidden = false;
  artirmaCiz();
  // Satış planındaki bilgi kutusu da açık artırmadaki villayı bilsin
  if (typeof satisPlaniniCiz === "function") {
    const secili = document.querySelector("#satisPlani .parsel.secili");
    satisPlaniniCiz(secili && secili.dataset.no !== artirma.villa_no ? secili.dataset.no : undefined);
  }
  artirmaHedefeDon(bolum);
  canliIstemci.channel("gokcekoy-artirma")
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "ihaleler", filter: `id=eq.${artirma.id}` }, (p) => {
      if (!artirmaGecerli(p.new)) return;
      const yeni = p.new.teklif_sayisi > artirma.teklif_sayisi;   // kendi teklifimiz zaten çizildiyse tekrar duyurulmaz
      artirma = p.new;
      artirmaCiz(yeni);
      if (yeni && typeof canliDuyuru === "function") canliDuyuru(`Yeni teklif: ${artirmaTl(artirma.en_yuksek)}`);
    })
    .subscribe();
}

document.addEventListener("DOMContentLoaded", artirmaBaslat);
