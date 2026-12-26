// Değişen sayfaları Bing ve Yandex'e haber verir (IndexNow):  node _uret/bildir.js
// Önce siteyi yayımla, sonra çalıştır. Google bu yolu kullanmaz; onun yeri Search Console.
// Kökteki <anahtar>.txt gizli değildir: yalnız sitenin bize ait olduğunu gösterir.
const fs = require("fs"), path = require("path"), kok = path.join(__dirname, "..");
const alan = "bescript.com.tr", anahtar = fs.readdirSync(kok).map(f => (f.match(/^([0-9a-f]{32})\.txt$/) || [])[1]).find(Boolean);
const adresler = [...fs.readFileSync(path.join(kok, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)/g)].map(m => m[1]);
(async () => {
  const d = await fetch(`https://${alan}/${anahtar}.txt`);
  if ((await d.text()).trim() !== anahtar) throw new Error("anahtar dosyası henüz yayında değil (" + d.status + ")");
  const y = await fetch("https://api.indexnow.org/indexnow", {method: "POST", headers: {"content-type": "application/json; charset=utf-8"},
    body: JSON.stringify({host: alan, key: anahtar, keyLocation: `https://${alan}/${anahtar}.txt`, urlList: adresler})});
  console.log(y.status, y.status === 200 || y.status === 202 ? adresler.length + " adres bildirildi" : await y.text());
})().catch(e => { console.error("HATA:", e.message); process.exit(1); });
