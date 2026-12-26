// İç sayfaların ortak kalıbı: baş, menü, alt bilgi, iletişim. İçerik dosyaları (ör. mobil.js) bunu kullanır.
const fs = require("fs"), path = require("path");
const kok = path.join(__dirname, ".."), alan = "https://bescript.com.tr";
const kac = t => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const css = fs.readFileSync(__dirname + "/ic.css", "utf8");
const yazi = fs.readFileSync(kok + "/assets/yazi/yazi.css", "utf8").split("\n").filter(l => l.startsWith("@font-face") && !l.includes("600.woff2")).join("\n");
const ok = '<svg class="ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const wa = m => "https://wa.me/905400010595?text=" + encodeURIComponent(m).replace(/'/g, "%27");
const cozumler = [["mobil", "Mobil uygulama yaptırma"], ["chatbot", "WhatsApp yapay zekâ botu"], ["qrmenu", "QR menü"], ["veri", "Siteden Excel'e veri çekme"], ["telegram", "Telegram botu"], ["dashboard", "KPI dashboard"], ["entegrasyon", "İş otomasyonu"]];
const kurum = {"@type": "ProfessionalService", "@id": alan + "/#kurum", name: "BeScript Yazılım Çözümleri", url: alan + "/", telephone: "+90 540 001 05 95", email: "bescript.yazilim@gmail.com", image: alan + "/og-image.png?v=9", address: {"@type": "PostalAddress", addressLocality: "Kartepe", addressRegion: "Kocaeli", addressCountry: "TR"}};

const telefon = (uyg, n, ad, sinif = "", hemen = false) =>
  `<div class="phone ${sinif}"><div class="scr"><img src="/telefon/${uyg}/${n}.webp" alt="${kac(ad)}" width="600" height="1300"${hemen ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></div></div>`;

function yaz(s) {
  const adres = alan + s.yol, veri = {"@context": "https://schema.org", "@graph": [
    {"@type": "Service", "@id": adres + "#hizmet", name: s.hizmet, serviceType: s.hizmet, description: s.aciklama, url: adres, provider: kurum, areaServed: {"@type": "Country", name: "Türkiye"},
      ...(s.fiyat ? {offers: {"@type": "Offer", url: adres, priceCurrency: "TRY", priceSpecification: {"@type": "PriceSpecification", minPrice: s.fiyat, priceCurrency: "TRY"}}} : {})},
    {"@type": "BreadcrumbList", itemListElement: [{"@type": "ListItem", position: 1, name: "Ana sayfa", item: alan + "/"}, {"@type": "ListItem", position: 2, name: s.kisa, item: adres}]}]};
  const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${s.baslik}</title>
<meta name="description" content="${kac(s.aciklama)}">
<link rel="canonical" href="${adres}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#05070D">
<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:url" content="${adres}">
<meta property="og:title" content="${kac(s.baslik)}">
<meta property="og:description" content="${kac(s.aciklama)}">
<meta property="og:image" content="${alan}/og-image.png?v=9">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/yazi/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/yazi/plex-sans.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add("js");setTimeout(function(){window.bsHazir||document.documentElement.classList.remove("js")},3000)</script>
<style>
${yazi}
${css}</style>
</head>
<body>
<header class="nav" id="nav">
  <div class="bar">
    <a class="logo" href="/"><img src="/assets/logo/brand-192.png" alt="" width="32" height="32">BeScript</a>
    <nav class="links" id="links" aria-label="Site gezinmesi">
      <a href="/#hizmetler">Hizmetler</a>
      <a href="/#uygulamalar">Uygulamalar</a>
      <a href="/#cozumler">Hazır çözümler</a>
      <a href="/#surec">Süreç</a>
      <a href="/hakkimizda/">Hakkımızda</a>
    </nav>
    <div class="nav-cta"><a class="btn btn-primary sm" href="#iletisim">Teklif al</a>
      <button class="burger" id="burger" aria-label="Menü" aria-expanded="false" aria-controls="links"><span></span><span></span><span></span></button></div>
  </div>
</header>
<main>
${s.govde}
<section>
  <div class="wrap">
    <div class="sec-head" data-reveal><h2>Diğer çözümlerimiz</h2></div>
    <div class="diger" data-reveal>
${s.diger.map(([y, a, n]) => `      <a href="/cozumler/${y}/"><b>${a}</b><span>${n}</span></a>`).join("\n")}
    </div>
  </div>
</section>
<section id="iletisim" style="padding-top:20px;padding-bottom:0">
  <div class="wrap">
    <div class="cta" data-reveal>
      <span class="kicker">İLETİŞİM</span>
      <h2>${s.cta[0]}</h2>
      <p>${s.cta[1]}</p>
      <div class="cta-act">
        <a class="btn btn-primary magnet" href="${wa(s.mesaj)}" target="_blank" rel="noopener">WhatsApp'tan yazın ${ok}</a>
        <a class="btn btn-ghost" href="tel:+905400010595">Arayın</a>
        <a class="btn btn-ghost" href="mailto:bescript.yazilim@gmail.com">E-posta</a>
      </div>
      <div class="channels"><span>Müşteri İlişkileri</span><a href="tel:+905400010595">0540 001 05 95</a><a href="mailto:bescript.yazilim@gmail.com">bescript.yazilim@gmail.com</a></div>
    </div>
  </div>
</section>
</main>
<footer>
  <div class="wrap">
    <div class="f-grid">
      <div><a class="logo" href="/"><img src="/assets/logo/brand-192.png" alt="" width="32" height="32">BeScript</a>
        <p>Fikirden mağazaya, uçtan uca. Mobil uygulama, AI otomasyon ve IoT sistemleri.</p></div>
      <div><h5>SİTE</h5><ul>
        <li><a href="/#hizmetler">Hizmetler</a></li><li><a href="/#uygulamalar">Uygulamalar</a></li><li><a href="/#cozumler">Hazır çözümler</a></li><li><a href="/#surec">Süreç</a></li><li><a href="/hakkimizda/">Hakkımızda</a></li><li><a href="/gizlilik/">Gizlilik</a></li><li><a href="/kosullar/">Koşullar</a></li></ul></div>
      <div><h5>ÇÖZÜMLER</h5><ul>
        ${cozumler.map(([y, a]) => `<li><a href="/cozumler/${y}/"${s.yol === `/cozumler/${y}/` ? ' aria-current="page"' : ""}>${a}</a></li>`).join("")}</ul></div>
      <div><h5>İLETİŞİM</h5><ul>
        <li><a href="tel:+905400010595">0540 001 05 95</a></li><li><a href="mailto:bescript.yazilim@gmail.com">bescript.yazilim@gmail.com</a></li><li><a href="https://www.instagram.com/bescript.tr/" target="_blank" rel="noopener">Instagram · @bescript.tr</a></li><li><a href="https://www.youtube.com/@bescript.yazilim" target="_blank" rel="noopener">YouTube · @bescript.yazilim</a></li></ul></div>
    </div>
    <div class="f-bot"><span>© 2026 BeScript Yazılım Çözümleri</span><span>kartepe / kocaeli · türkiye geneli hizmet</span></div>
  </div>
</footer>
<script src="/assets/site.js" defer></script>
${s.betik ? `<script>\n${s.betik}</script>\n` : ""}<script type="application/ld+json">
${JSON.stringify(veri, null, 1)}
</script>
</body>
</html>
`;
  if (/TASLAK/.test(html)) console.warn("DİKKAT: sayfada yayımlanmaması gereken TASLAK alanı var");
  fs.writeFileSync(path.join(kok, s.yol, "index.html"), html);
  console.log(s.yol, (html.length / 1024).toFixed(1) + " KB");
}
module.exports = {yaz, telefon, wa, ok};
