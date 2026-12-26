// /cozumler/mobil/ sayfası:  node _uret/mobil.js
const {yaz, telefon, wa, ok} = require("./kalip.js");
const mesaj = "Merhaba, bir mobil uygulama yaptırmak istiyorum.";
const ik = y => `<div class="ic-box"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${y}</svg></div>`;

const turler = [
  {k: "pazaryeri", ad: "Pazaryeri", ac: "255,138,31", at: "255,168,92", u: "tirdas", ust: "TIRDAŞ · LOJİSTİK", h: "Alıcıyla satıcıyı buluşturan pazaryeri",
    p: "Bir taraf ilan verir, diğer taraf arar ve teklif gönderir. Tırdaş'ta buna bir adım daha ekledik: WhatsApp gruplarındaki yük ilanlarını yapay zekâ okuyup aynı havuza taşıyor.",
    l: ["İlan verme, filtreli arama, teklif ve pazarlık", "Kullanıcı rolleri, doğrulama, numara gizleme", "Üyelik ve öne çıkarılan ilan"], b: ["/tirdas/", "Tırdaş'ı inceleyin"], e: ["Tırdaş uygulamasında yük arama ekranı", "Tırdaş uygulamasında gelir gider ekranı"]},
  {k: "eslestirme", ad: "Eşleştirme", ac: "124,110,255", at: "165,155,255", u: "quadmate", ust: "QUADMATE · SOSYAL", h: "Yakındaki insanları buluşturan uygulama",
    p: "Biri etkinlik açar, yakındakiler haritada görüp katılır. Quadmate okey, 101, bilardo ve satranç için eksik oyuncuyu bu düzenle buluyor.",
    l: ["Harita, mesafe hesabı ve konum gizliliği", "Katılım isteği ve onay akışı", "Sohbet ve anlık bildirim"], b: ["/quadmate/", "Quadmate'i inceleyin"], e: ["Quadmate uygulamasının ana ekranı", "Quadmate uygulamasının karşılama ekranı"]},
  {k: "isletme", ad: "İşletme takibi", ac: "214,170,84", at: "232,196,122", u: "muhasebe", ust: "MUHASEBE DEFTERİM · FİNANS", h: "Defteri ve Excel'i telefona taşıyan uygulama",
    p: "Saha ekibi, stok, tahsilat ya da mesai; kâğıtta tutulan ne varsa. Muhasebe Defterim internet yokken de kayıt alıyor, bağlantı gelince buluta eşitliyor.",
    l: ["Çevrimdışı kayıt ve sonradan eşitleme", "PDF fatura ve dışa aktarım", "Hatırlatma ve hedef takibi"], b: ["https://play.google.com/store/apps/details?id=com.bescript.muhasebedefterim", "Google Play'de görün"], e: ["Muhasebe Defterim uygulamasının özet ekranı", "Muhasebe Defterim uygulamasının mesai ekranı"]},
  {k: "cihaz", ad: "Cihaz ve IoT", ac: "0,140,255", at: "110,190,255", u: "bocu", ust: "BOCU REMOTE · TARIM", h: "Sahadaki makineyi telefondan yöneten uygulama",
    p: "Bocu Remote üç fazlı sulama pompalarını uzaktan izliyor, açıp kapatıyor ve koruyor. Koruma kararını cihaz verdiği için internet kesilse de motor güvende.",
    l: ["Anlık değerler, uzaktan aç ve kapat", "Sınır aşılınca telefona bildirim", "Cihaz eşleme ve yetki yönetimi"], b: ["/bocu/", "Bocu Remote'u inceleyin"], e: ["Bocu Remote uygulamasında pompa kontrol ekranı", "Bocu Remote uygulamasında bildirimler ekranı"]},
  {k: "oyun", ad: "Oyun", ac: "74,180,90", at: "130,220,140", u: "kelimece", ust: "KELİMECE · KELİME OYUNU", h: "Mağazaya hazır mobil oyun",
    p: "Bölümler, skor tablosu, reklam ve satın alma altyapısı birlikte gelir. Kelimece'de 1300'den fazla seviye var ve oyun internetsiz de oynanıyor.",
    l: ["Haftalık lig ve liderlik tablosu", "Ödüllü reklam ve uygulama içi satın alma", "Çok dilli mağaza sayfası"], b: ["https://play.google.com/store/apps/details?id=com.bescript.kelimece", "Google Play'de görün"], e: ["Kelimece oyununun giriş ekranı", "Kelimece oyununda bir bölüm"]},
];

const fiyat = [
  ["Kullanıcı türü", "Tek tip kullanıcı", "Müşteri, satıcı, yönetici gibi ayrı roller"],
  ["Ödeme", "Ödeme yok", "Abonelik, kartla ödeme, komisyon"],
  ["Canlı özellikler", "Liste ve form ekranları", "Harita, mesajlaşma, anlık takip"],
  ["Yönetim paneli", "Basit liste ve düzenleme", "Yetkili, raporlu özel panel"],
  ["Dış bağlantılar", "Bağlantı yok", "Muhasebe, kargo, CRM ya da cihaz"],
  ["Çevrimdışı kullanım", "Yalnız internet varken", "İnternetsiz kayıt, sonra eşitleme"],
];

const standart = [
  ['<path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0"/>', "Anlık bildirim", "Uygulama kapalıyken de haber verir. Kime, ne zaman gideceğini siz seçersiniz."],
  ['<circle cx="9" cy="8" r="3.6"/><path d="M2.8 20c.6-3.6 3-5.6 6.2-5.6s5.600 2 6.200 5.600M15.500 11.500l2 2 4-4.200"/>', "Giriş ve hesap silme", "Telefon, e-posta, Google ya da Apple ile giriş. Mağazaların zorunlu tuttuğu hesap silme akışı hazır."],
  ['<path d="M12 3l7.500 3v5.500c0 4.600-3.100 7.700-7.500 9.500-4.400-1.800-7.500-4.900-7.500-9.500V6z"/><path d="M8.800 12.200l2.200 2.200 4.200-4.600"/>', "KVKK metinleri", "Açık rıza, gizlilik politikası ve veri indirme. Mağaza incelemesi bu metinleri istiyor."],
  ['<path d="M20 14.500A8.200 8.200 0 1 1 9.500 4a6.600 6.600 0 0 0 10.500 10.500z"/>', "Açık ve koyu tema", "Telefonun ayarına uyar, kullanıcı isterse elle değiştirir."],
  ['<path d="M4 9.500L5.500 4h13L20 9.500M4 9.500a2.700 2.700 0 0 0 5.300 0 2.700 2.700 0 0 0 5.400 0 2.700 2.700 0 0 0 5.300 0M5.500 12.500V20h13v-7.500M10 20v-4.500h4V20"/>', "Mağaza sayfası", "Mağaza metinleri, ekran görüntüleri ve başvuru bizde. İnceleme sorularını da biz yanıtlarız."],
  ['<path d="M14.500 6.500a4 4 0 0 1 5-1.200l-2.600 2.600 1.700 1.700 2.600-2.600a4 4 0 0 1-5.400 5l-7.300 7.300a2 2 0 0 1-2.800-2.800l7.300-7.300a4 4 0 0 1 1.500-2.700z"/>', "Yayın sonrası bakım", "Hata takibi, güncelleme ve sunucu bakımı yayından sonra da sürer."],
];

const adim = [
  ["Keşif", "Ne yapmak istediğinizi anlatırsınız. Kapsamı ve fiyatı aynı gün yazılı olarak netleştiririz. Bu aşama ücretsiz."],
  ["Tasarım", "Ekranları ve akışı kod yazılmadan önce görür, onaylarsınız. Değişiklik bu aşamada ucuzdur, sonra pahalı."],
  ["Geliştirme", "Her hafta telefonunuza kurabileceğiniz bir sürüm göndeririz. İlerlemeyi rapordan değil, uygulamanın kendisinden izlersiniz."],
  ["Test", "Gerçek cihazlarda, gerçek veriyle deneriz. Mağaza kurallarına uygunluğu da bu aşamada denetleriz."],
  ["Yayın", "Google Play ve App Store hesap açılışı, mağaza görselleri, başvuru ve inceleme süreci bizde."],
  ["Bakım", "Yayın sonrası hata takibi, güncellemeler ve sunucu bakımı."],
];

const sss = [
  ["Mobil uygulama yaptırmak ne kadar tutar?", "Fiyatlarımız 15.000 TL'den başlar, kesin tutarı kapsam belirler. Yukarıdaki tabloda bütçeyi küçülten ve büyüten altı başlık var. Ne istediğinizi birkaç cümleyle yazın, kapsamı ve fiyatı aynı gün yazılı gönderelim. Keşif görüşmesi ücretsizdir."],
  ["Uygulama ne kadar sürede hazır olur?", "Süreyi de kapsam belirler ve teklifte yazılı olarak yer alır. Takvime mağaza tarafını da ekleyin: yeni açılan kişisel Google Play hesaplarında, yayından önce en az 12 kişiyle 14 günlük kapalı test yapmak zorunlu."],
  ["iOS ve Android için iki ayrı uygulama mı yapılıyor?", "Hayır. Tek kod yazıyoruz, iki mağazaya da aynı koddan çıkıyor. Böylece iki ayrı ekip ve iki ayrı bütçe gerekmiyor; yeni bir özellik de iki platforma birlikte geliyor."],
  ["Uygulama kimin adına yayınlanır?", "Sizin adınıza. Apple ve Google geliştirici hesapları şirketinize ya da size ait olur, kurulumunu birlikte yaparız. Uygulama, yorumlar ve gelir hep sizin hesabınızda kalır."],
  ["Kaynak kodu alabilir miyim?", "Evet. Kaynak kod ve veriler teslimde size geçer. Hazır platforma bağlı kalmazsınız; istediğiniz an başka bir ekiple ya da sunucuyla devam edebilirsiniz."],
  ["Mac bilgisayarım yok, App Store'da yayınlayabilir miyim?", "Evet. iOS sürümünü biz hazırlayıp gönderiyoruz, sizin Mac almanız gerekmiyor. Apple Developer üyeliğiniz olması yeterli."],
  ["Yayından sonra ne oluyor?", "Hata takibini, güncellemeleri ve sunucu bakımını sürdürüyoruz. Apple ve Google kurallarını düzenli olarak değiştirdiği için uygulamanın da güncel tutulması gerekiyor."],
  ["Kocaeli dışındayım, birlikte çalışabilir miyiz?", "Evet. Ekibimiz Kartepe, Kocaeli'de; Türkiye'nin her yerine hizmet veriyoruz. Görüşmeler WhatsApp, telefon ve e-posta üzerinden yürüyor, her sürümü telefonunuza kurup kendiniz deniyorsunuz."],
];

const govde = `<section class="hero" id="ust">
  <div class="wrap hero-grid">
    <div>
      <nav class="iz" aria-label="Sayfa yolu" data-in><a href="/">Ana sayfa</a><span aria-hidden="true">/</span><span>Mobil uygulama</span></nav>
      <h1 data-in>Mobil uygulama yaptırma, <span class="grad">fikirden mağazaya.</span></h1>
      <p class="lead" data-in>iOS ve Android uygulamanızı tek kodla geliştiriyor, App Store ile Google Play'e kendimiz çıkarıyoruz. Kapsam ve fiyat aynı gün yazılı gelir; kaynak kod sizin olur.</p>
      <div class="hero-cta" data-in>
        <a class="btn btn-primary magnet" href="${wa(mesaj)}" target="_blank" rel="noopener">Projenizi konuşalım ${ok}</a>
        <a class="btn btn-ghost" href="#fiyat">Fiyatı ne belirler?</a>
      </div>
    </div>
    <div class="uclu" aria-label="Geliştirdiğimiz uygulamalardan ekranlar">
      ${telefon("bocu", 1, "Bocu Remote uygulamasında pompa kontrol ekranı", "p2", true)}
      ${telefon("tirdas", 1, "Tırdaş uygulamasında yük arama ekranı", "p1", true)}
      ${telefon("muhasebe", 1, "Muhasebe Defterim uygulamasının özet ekranı", "p3", true)}
    </div>
  </div>
</section>

<section class="dar">
  <div class="wrap">
    <div class="stats" data-reveal>
      <div class="stat"><b data-count="9">9</b><span>uygulama Google Play'de yayında</span></div>
      <div class="stat"><b data-count="8">8</b><span>uygulama App Store'da yayında</span></div>
      <div class="stat"><b class="yazi">Tek kod</b><span>iOS ve Android birlikte</span></div>
      <div class="stat"><b class="yazi">Aynı gün</b><span>yazılı kapsam ve fiyat</span></div>
    </div>
  </div>
</section>

<section id="ornekler">
  <div class="wrap">
    <div class="sec-head" data-reveal>
      <span class="kicker">ÖRNEKLER</span>
      <h2>Ne tür uygulamalar yapıyoruz?</h2>
      <p>Aşağıdaki ekranlar canlandırma değil. Hepsi mağazalarda yayında olan, bizim geliştirdiğimiz uygulamalardan.</p>
    </div>
    <div class="sekme" role="tablist" aria-label="Uygulama türleri">
${turler.map((t, i) => `      <button role="tab" id="s-${t.k}" aria-controls="p-${t.k}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ""}>${t.ad}</button>`).join("\n")}
    </div>
${turler.map(t => `    <article class="pano" role="tabpanel" id="p-${t.k}" aria-labelledby="s-${t.k}" style="--ac:${t.ac};--at:${t.at}">
      <div class="cift">${telefon(t.u, 1, t.e[0])}${telefon(t.u, 2, t.e[1])}</div>
      <div class="met"><span class="ust">${t.ust}</span><h3>${t.h}</h3><p>${t.p}</p>
        <ul class="liste">${t.l.map(x => `<li>${x}</li>`).join("")}</ul>
        <a class="more" href="${t.b[0]}"${/^http/.test(t.b[0]) ? ' target="_blank" rel="noopener"' : ""}>${t.b[1]} ${ok}</a></div>
    </article>`).join("\n")}
  </div>
</section>

<section id="fiyat">
  <div class="wrap">
    <div class="sec-head" data-reveal>
      <span class="kicker">FİYAT</span>
      <h2>Mobil uygulama fiyatını ne belirler?</h2>
      <p>Aynı fikir, kapsamına göre birkaç kat fark edebilir. Teklifi bu altı başlığa bakarak hazırlıyoruz; bütçenizi küçültmek isterseniz siz de buradan başlayın.</p>
    </div>
    <div class="fiyat" data-reveal>
      <table class="tablo">
        <thead><tr><th scope="col">Başlık</th><th scope="col">Bütçeyi küçültür</th><th scope="col">Bütçeyi büyütür</th></tr></thead>
        <tbody>
${fiyat.map(f => `          <tr><th scope="row">${f[0]}</th><td data-b="Küçültür">${f[1]}</td><td data-b="Büyütür">${f[2]}</td></tr>`).join("\n")}
        </tbody>
      </table>
      <div class="yan">
        <div class="kutu one"><h3>Başlangıç fiyatı</h3><p class="tutar">15.000 TL<small>'den başlar</small></p>
          <p>En sade kapsamın fiyatıdır. Sizin projenizin fiyatını, ne istediğinizi dinledikten sonra aynı gün yazılı veririz.</p>
          <a class="btn btn-primary sm" href="${wa("Merhaba, bir mobil uygulama için fiyat almak istiyorum.")}" target="_blank" rel="noopener">Fiyat isteyin</a></div>
        <div class="kutu"><h3>Mağazalara ödenen ücret</h3>
          <dl><div><dt>Apple Developer, yılda</dt><dd>99 USD</dd></div><div><dt>Google Play, bir kez</dt><dd>25 USD</dd></div></dl>
          <p>Bu ücretler hizmet bedeline dahil değildir, doğrudan Apple ve Google'a ödenir.</p></div>
      </div>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-head" data-reveal>
      <span class="kicker">STANDART</span>
      <h2>Her uygulamada hazır gelenler</h2>
      <p>Bunları ayrıca istemenize gerek yok, işin içinde.</p>
    </div>
    <div class="grid-3">
${standart.map(s => `      <article class="card spot" data-reveal>${ik(s[0].replace(/(\d)\.(\d)00\b/g, "$1.$2"))}<h3>${s[1]}</h3><p>${s[2]}</p></article>`).join("\n")}
    </div>
  </div>
</section>

<section id="surec">
  <div class="wrap process">
    <div class="sec-head" data-reveal>
      <span class="kicker">SÜREÇ</span>
      <h2>Fikirden mağazaya altı adım.</h2>
      <p>Her adımda ne olduğunu bilirsiniz. Müşteri İlişkileri ekibimiz proje boyunca tek muhatabınız olur.</p>
    </div>
    <ol class="tl" id="tl"><span class="tl-fill" id="tlFill"></span>${adim.map((a, i) => `<li class="step" data-reveal><span class="dot"><i>0${i + 1}</i></span>
      <div><h4>${a[0]}</h4><p>${a[1]}</p></div></li>`).join("")}</ol>
  </div>
</section>

<section id="sss">
  <div class="wrap">
    <div class="sec-head" data-reveal>
      <span class="kicker">SORULAR</span>
      <h2>Sık sorulan sorular</h2>
    </div>
    <div class="sss" data-reveal>
${sss.map((q, i) => `      <details${i ? "" : " open"}><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join("\n")}
    </div>
  </div>
</section>
`;

const betik = `(function(){
  /* sekmeler: betik yoksa bütün örnekler alt alta görünür */
  var s = [].slice.call(document.querySelectorAll(".sekme button")), p = s.map(function(b){ return document.getElementById(b.getAttribute("aria-controls")); });
  function sec(n, odak){
    s.forEach(function(b, i){ b.setAttribute("aria-selected", i === n); b.tabIndex = i === n ? 0 : -1; p[i].hidden = i !== n; });
    if (odak) s[n].focus();
  }
  s.forEach(function(b, i){
    b.addEventListener("click", function(){ sec(i); b.scrollIntoView({block:"nearest", inline:"center", behavior:"smooth"}); });
    b.addEventListener("keydown", function(e){
      var y = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (y){ e.preventDefault(); sec((i + y + s.length) % s.length, true); }
    });
  });
  sec(0);
})();
`;

yaz({yol: "/cozumler/mobil/", kisa: "Mobil uygulama", hizmet: "Mobil uygulama geliştirme",
  baslik: "Mobil Uygulama Yaptırma: Fiyat, Süreç, Yayın | BeScript",
  aciklama: "iOS ve Android uygulamanızı tek kodla geliştirip App Store ve Google Play'e çıkarıyoruz. 15.000 TL'den başlayan fiyat, aynı gün yazılı teklif.", fiyat: 15000,
  govde, betik, mesaj,
  cta: ["Uygulamanızı konuşalım.", "Ne yapmak istediğinizi birkaç cümleyle yazın; kapsamı ve fiyatı aynı gün netleştirelim. Keşif görüşmesi ücretsizdir."],
  diger: [["chatbot", "WhatsApp yapay zekâ botu", "25.000 TL'den başlar"], ["dashboard", "KPI dashboard", "35.000 TL'den başlar"], ["entegrasyon", "İş otomasyonu", "20.000 TL'den başlar"], ["qrmenu", "QR menü", "7.500 TL'den başlar"]]});
