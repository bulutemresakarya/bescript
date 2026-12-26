// Site haritasını üretir:  node _uret/harita.js
// Bu klasör alt çizgiyle başladığı için GitHub Pages onu yayımlamaz.
// Tarihler git geçmişinden gelir; kaydedilmemiş değişikliği olan sayfa bugünün tarihini alır.
const fs = require("fs"), path = require("path"), {execSync} = require("child_process");
const kok = path.join(__dirname, ".."), alan = "https://bescript.com.tr/";
// Bilerek dışarıda: ürün panelleri, müşteri taslakları, bağlantı sayfası, henüz duyurulmayan uygulamalar
const disi = /^(sosyal-panel|web-demo|red-i|linkler|sandboom|dropletmerge|_uret)\//;
const git = k => execSync("git " + k, {cwd: kok, encoding: "utf8", maxBuffer: 1 << 26});

const tarih = {}; let gun = "";
for (const s of git("-c core.quotepath=off log --format=@%cs --name-only -- *.html").split("\n")) {
  if (s[0] === "@") gun = s.slice(1);
  else if (s && !tarih[s]) tarih[s] = gun;
}
const bugun = new Date().toLocaleDateString("sv-SE");
for (const s of git("-c core.quotepath=off status --porcelain -- *.html").split("\n")) if (s) tarih[s.slice(3)] = bugun;

const sayfalar = git("-c core.quotepath=off ls-files --cached --others --exclude-standard -- *.html").trim().split("\n")
  .filter(f => /(^|\/)index\.html$/.test(f) && !disi.test(f) && fs.existsSync(path.join(kok, f)))
  .filter(f => {
    const s = fs.readFileSync(path.join(kok, f), "utf8");
    if (/http-equiv="refresh"/i.test(s) || /name="robots"[^>]*noindex/i.test(s)) return false;
    const adres = alan + f.replace(/index\.html$/, ""), asil = (s.match(/rel="canonical" href="([^"]+)"/) || [])[1];
    if (asil !== adres) { console.error("ATLANDI, canonical uyuşmuyor:", f, asil); return false; }
    return true;
  })
  .map(f => ({adres: alan + f.replace(/index\.html$/, ""), tarih: tarih[f] || bugun}))
  .sort((a, b) => a.adres.split("/").length - b.adres.split("/").length || a.adres.localeCompare(b.adres));

fs.writeFileSync(path.join(kok, "sitemap.xml"),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sayfalar.map(s => `  <url><loc>${s.adres}</loc><lastmod>${s.tarih}</lastmod></url>`).join("\n") + "\n</urlset>\n");
console.log(sayfalar.length + " sayfa yazıldı");
