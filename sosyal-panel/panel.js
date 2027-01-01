/* Sosyal Panel arayüzü (23 Ara 2026 düzeni). Kaynak: C:/Projects/sosyal-medya/panel → bescript/sosyal-panel'e kopyalanır.
   Veri: sosyal.185-23-17-229.sslip.io'daki parolalı API (sunucu/sunucu.js).
   Bölümler: #bugun · #takvim · #sonuclar · #arsiv (eski #istatistik ve #uygulamalar/<id> adresleri de çalışır).
   Yerel denemede (localhost) ?api=http://127.0.0.1:8097 ile başka API seçilebilir; canlıda hep sabit adres. */
const API = (location.hostname === 'localhost' && new URLSearchParams(location.search).get('api')) || 'https://sosyal.185-23-17-229.sslip.io';
const PLATFORM = { youtube: 'YouTube', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok' };
const FORMAT = { M: 'Mantık', Mz: 'Zor mantık', K: 'Farklı olanı bul', A: 'Kelime testi', B: 'Bilgi yarışması', D: 'Muhasebe bilgisi', G: 'Gökyüzü ve takvim', H: 'Hayvan cinsi',
  O: 'Oynanış', V: 'Biliyor muydun', Z: 'Sıfırdan zirveye', Y: 'Yeni harita', S: 'Ürünün yolculuğu' };
const GUN_AD = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const IKON = {
  ev: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  takvim: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  grafik: '<path d="M5 20v-7M12 20V5M19 20v-10"/>',
  arsiv: '<rect x="4" y="4" width="16" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
  yenile: '<path d="M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6"/>',
  ayar: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  oynat: '<path d="M8 5l11 7-11 7z"/>',
  tamam: '<path d="M5 13l4 4L19 7"/>',
  uyari: '<path d="M12 4l9 16H3zM12 10v4M12 17v.01"/>',
  kapat: '<path d="M6 6l12 12M18 6L6 18"/>',
  ok: '<path d="M9 6l6 6-6 6"/>',
  el: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  paket: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
};
const ikon = (ad, sinif = '') => `<svg class="ik ${sinif}" viewBox="0 0 24 24" aria-hidden="true">${IKON[ad]}</svg>`;
const k = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const el = (id) => document.getElementById(id);
const sayi = (n) => (n == null ? '–' : Number(n).toLocaleString('tr-TR'));
const mb = (b) => (b < 1048576 ? Math.round(b / 1024) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB');
const saatYaz = (t) => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
const gunYaz = (t) => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
const kisaGun = (g) => (g ? new Date(g + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '');
const ayniGun = (t) => new Date(t).toDateString() === new Date().toDateString();
const zaman = (t) => (t ? (ayniGun(t) ? 'bugün ' : gunYaz(t) + ' ') + saatYaz(t) : '');
const dis = (adres, yazi, sinif = '') => `<a class="${sinif}" href="${k(adres)}" target="_blank" rel="noopener">${yazi}</a>`;
function haber(m) { const b = el('haber'); b.textContent = m; b.classList.add('acik'); clearTimeout(haber.z); haber.z = setTimeout(() => b.classList.remove('acik'), 2600); }

// ---------------------------------------------------------------- veri
let jeton = localStorage.getItem('sosyal-jeton') || '';
const D = {}; // ozet, takvim, katalog, izlenme, magaza: { v, t, hata }
const BOLUM = {
  bugun: { ad: 'Bugün', ikon: 'ev', veri: ['ozet'], ciz: bugunCiz },
  takvim: { ad: 'Takvim', ikon: 'takvim', veri: ['takvim'], ciz: takvimCiz },
  sonuclar: { ad: 'Sonuçlar', ikon: 'grafik', veri: ['izlenme', 'katalog', 'magaza'], ciz: sonuclarCiz },
  arsiv: { ad: 'Arşiv', ikon: 'arsiv', veri: ['katalog', 'izlenme'], ciz: arsivCiz },
};
let bolum = 'bugun';
const suz = { uyg: '', tur: '', ara: '', adet: 24 };
let takvimHepsi = false, bildirimDurum = 'yok';

async function api(yol, secenek = {}) {
  const okuma = !secenek.method;
  let c;
  try { c = await fetch(API + yol, { ...secenek, headers: { 'Content-Type': 'application/json', ...(jeton ? { Authorization: 'Bearer ' + jeton } : {}) } }); }
  catch (e) {
    const eski = okuma && localStorage.getItem('sosyal-onbellek:' + yol);
    if (eski) { haber('Sunucuya ulaşılamadı, son alınan veri gösteriliyor'); return JSON.parse(eski); }
    throw new Error('Sunucuya ulaşılamadı. Bağlantını denetleyip yeniden dene.');
  }
  const v = await c.json().catch(() => ({}));
  if (c.status === 401 && yol !== '/giris') { cikis('Oturumun süresi doldu, yeniden giriş yap.'); throw new Error('Oturum kapandı'); }
  if (!c.ok) throw new Error(v.hata || 'Sunucu hatası (' + c.status + ')');
  if (okuma) try { localStorage.setItem('sosyal-onbellek:' + yol, JSON.stringify(v)); } catch (e) { /* yer yok */ }
  return v;
}
const gonder = (yol, govde, method = 'POST') => api(yol, { method, body: JSON.stringify(govde) });
async function al(ad, zorla) {
  const d = D[ad];
  if (d && d.v && !zorla && Date.now() - d.t < 2 * 60e3) return;
  if (d && d.suren) return d.suren;
  const yeni = (D[ad] = { v: d && d.v, t: (d && d.t) || 0 });
  yeni.suren = api('/' + ad).then((v) => { D[ad] = { v, t: Date.now() }; }, (e) => { D[ad] = { v: yeni.v, t: 0, hata: e.message }; });
  return yeni.suren;
}
async function bolumYukle(zorla) {
  const b = bolum;
  const y = el('yenile'); if (y) y.classList.add('doner');
  await Promise.all(BOLUM[b].veri.map((ad) => al(ad, zorla).then(() => { if (bolum === b && jeton) govdeCiz(); })));
  if (y) y.classList.remove('doner');
}
function cikis(not = '') { jeton = ''; Object.keys(D).forEach((x) => delete D[x]); Object.keys(localStorage).filter((x) => x.startsWith('sosyal-')).forEach((x) => localStorage.removeItem(x)); if (el('pencere').open) el('pencere').close(); girisCiz(not); }

// ---------------------------------------------------------------- giriş ve iskelet
function girisCiz(hata = '') {
  el('kok').innerHTML = `<form class="kt giris" id="girisForm"><img src="ikon-192.png" alt=""><h1>Sosyal Panel</h1><div class="s">BeScript içerik takibi</div>
    <label for="parola">Parola</label><input type="password" id="parola" autocomplete="current-password" required autofocus>
    <button class="dg ana" type="submit">Giriş yap</button><div class="uyari-s" role="alert" id="girisHata">${k(hata)}</div></form>`;
  el('girisForm').onsubmit = async (e) => {
    e.preventDefault();
    const d = e.target.querySelector('button'); d.disabled = true; el('girisHata').textContent = '';
    try { jeton = (await gonder('/giris', { parola: el('parola').value })).jeton; localStorage.setItem('sosyal-jeton', jeton); basla(); }
    catch (er) { el('girisHata').textContent = er.message; d.disabled = false; }
  };
}
function rotaOku() {
  const [b, id] = decodeURIComponent(location.hash.slice(1)).split('/');
  const eski = { genel: 'bugun', istatistik: 'sonuclar', instagram: 'sonuclar', uygulamalar: 'arsiv' };
  bolum = BOLUM[b] ? b : eski[b] || 'bugun';
  if (id && bolum === 'arsiv') suz.uyg = id;
}
function basla() {
  rotaOku();
  el('kok').innerHTML = `<header class="ust"><div class="kap"><img src="ikon-192.png" alt=""><h1 id="baslik"></h1>
      <button class="ikonlu" id="yenile" aria-label="Yenile" title="Yenile">${ikon('yenile')}</button><button class="ikonlu" data-is="ayarlar" aria-label="Ayarlar" title="Ayarlar">${ikon('ayar')}</button></div></header>
    <nav class="menu" aria-label="Bölümler">${Object.entries(BOLUM).map(([id, b]) => `<a href="#${id}" data-b="${id}">${ikon(b.ikon)}<span>${b.ad}</span></a>`).join('')}</nav>
    <main class="kap" id="govde"></main>`;
  el('yenile').onclick = () => bolumYukle(true);
  bolumAc();
  if (bolum !== 'bugun') al('ozet').then(rozetCiz); // menüdeki onay sayısı
}
function bolumAc() {
  document.querySelectorAll('nav.menu a').forEach((a) => (a.dataset.b === bolum ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  el('baslik').textContent = BOLUM[bolum].ad;
  govdeCiz(true); bolumYukle();
}
window.addEventListener('hashchange', () => { if (!jeton) return; rotaOku(); bolumAc(); window.scrollTo(0, 0); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && jeton && el('govde')) bolumYukle(); }); // telefonda uygulamaya dönünce taze veri

function govdeCiz(zorla) {
  const g = el('govde'); if (!g) return;
  const eksik = D[BOLUM[bolum].veri[0]];
  if (!eksik || !eksik.v) {
    g.innerHTML = eksik && eksik.hata ? `<div class="kt bos"><p>${k(eksik.hata)}</p><button class="dg" data-is="tekrar">Yeniden dene</button></div>` : '<div class="iskelet"></div><div class="iskelet"></div>';
    return;
  }
  if (!zorla && document.activeElement && document.activeElement.id === 'ara') return; // arama yazılırken listeyi yalnız arsivListe() yeniler
  const acik = [...g.querySelectorAll('details[open][data-ac]')].map((d) => d.dataset.ac), oynayan = g.querySelector('video, iframe');
  if (oynayan && !zorla) return; // izlerken arka plan yenilemesi videoyu kapatmasın
  g.innerHTML = BOLUM[bolum].ciz();
  acik.forEach((a) => { const d = g.querySelector(`details[data-ac="${a}"]`); if (d) d.open = true; });
  rozetCiz();
}
const bekleyenSlot = (x) => x.icerik && !x.youtube && !x.onay && !x.bekler;
function rozetCiz() {
  const o = D.ozet && D.ozet.v, a = document.querySelector('nav.menu a[data-b="bugun"]'); if (!o || !a) return;
  const n = o.slotlar.flatMap((g) => g.liste).filter(bekleyenSlot).length + o.bekleyenler.filter((b) => b.tur === 'onay' && b.durum !== 'yukleniyor').length;
  a.querySelector('.sayi')?.remove();
  if (n) a.insertAdjacentHTML('beforeend', `<span class="sayi" aria-label="${n} onay bekliyor">${n}</span>`);
}

// ---------------------------------------------------------------- Bugün
function slotKart(x, adlar, yarin) {
  const uyg = adlar[x.uygulama] || '', tur = FORMAT[x.format] || '';
  const redNot = x.red.length ? `<div class="s">Önceki reddedildi: ${k(x.red.at(-1))}</div>` : '';
  if (!x.icerik) {
    const gecti = Date.parse(x.yayin) < Date.now();
    const [sinif, yazi] = x.atla ? ['', 'Boş bırakıldı'] : gecti ? ['ht', 'Yayınlanmadı'] : x.red.length ? ['', 'Yenisi üretilecek'] : ['', yarin ? '21:00’de üretilir' : 'Üretilecek'];
    return `<div class="kt"><div class="r"><span class="saat-s">${x.saat}</span><span class="b">${k(tur || 'Video')}</span><span class="cip ${sinif}">${yazi}</span></div>${redNot}</div>`;
  }
  const yt = x.youtube, veri = k(JSON.stringify({ uygulama: x.uygulama, icerik: x.icerik }));
  const yayinda = yt && (yt.gizlilik === 'public' || (yt.gizlilik === 'zamanli' && Date.parse(yt.tarih) <= Date.now()));
  let cip, dugme = '', not = '';
  if (yayinda) { cip = '<span class="cip ok">Yayında</span>'; dugme = `<div class="dgler">${dis(yt.adres, 'YouTube’da aç', 'dg kc')}</div>`; }
  else if (yt) { cip = '<span class="cip zm">Zamanlandı</span>'; dugme = `<div class="dgler"><button class="dg kc teh" data-is="slot-red" data-v="${veri}" data-ad="${k(x.baslik)}">Yayından çek</button></div>`; }
  else if (x.onay) cip = '<span class="cip zm">Yükleniyor</span>';
  else if (x.bekler) {
    cip = '<span class="cip">YouTube’da bekliyor</span>';
    not = '<div class="s" style="margin-top:8px">Shorts akışı dönünce yüklenmek üzere saklanıyor.</div>';
    dugme = `<div class="dgler"><button class="dg kc" data-is="slot-onay" data-v="${veri}">Yine de yükle</button><button class="dg kc" data-is="slot-red" data-v="${veri}" data-ad="${k(x.baslik)}">Reddet</button></div>`;
  }
  else {
    cip = '<span class="cip bk">Onay bekliyor</span>';
    const oto = Date.parse(x.otomatik) > Date.now() ? zaman(x.otomatik) + ' olunca' : 'saat başında';
    not = `<div class="s" style="margin-top:8px">Yanıt vermezsen ${oto} kendiliğinden zamanlanır.</div>`;
    dugme = `<div class="dgler"><button class="dg ana" data-is="slot-onay" data-v="${veri}">Onayla</button><button class="dg" data-is="slot-red" data-v="${veri}" data-ad="${k(x.baslik)}">Reddet</button></div>`;
  }
  const meta = x.meta.length ? x.meta.map((p) => PLATFORM[p]).join(' ve ') + ' paylaşıldı' : x.metaPlan ? 'Instagram ve Facebook ' + saatYaz(x.metaPlan) : '';
  return `<div class="kt"><div class="vk"><button class="res" data-is="oynat" data-adres="${k(x.video)}" data-ad="${k(x.baslik)}" aria-label="Videoyu izle: ${k(x.baslik)}"><img src="${k(API + x.kapak)}" alt=""><i>${ikon('oynat')}</i></button>
    <div class="b"><div class="r"><span class="saat b">${x.saat}</span>${cip}</div><div class="ad">${k(x.baslik)}</div><div class="s">${k(uyg)} · ${k(tur)}</div>${meta ? `<div class="s">${meta}</div>` : ''}${redNot}</div></div>${dugme}${not}</div>`;
}
function rehberKart(b) {
  if (b.tur === 'duzeltme') return `<div class="kt"><b>${k(b.baslik)}</b><div class="s">Reddettin: ${k(b.not)}. Yeniden kaydedilince yine onayına gelecek.</div></div>`;
  const yayin = b.yayin && Date.parse(b.yayin) > Date.now() + 20 * 60e3 ? 'Onaylarsan ' + zaman(b.yayin) + ' için zamanlanır.' : 'Onaylarsan hemen herkese açık yüklenir.';
  return `<div class="kt"><div class="r"><b class="b">${k(b.baslik)}</b><span class="cip ${b.durum === 'yukleniyor' ? 'zm' : 'bk'}">${b.durum === 'yukleniyor' ? 'Yükleniyor' : 'Onay bekliyor'}</span></div><div class="s">Uygulama rehberi</div>
    <button class="genis-video" style="background-image:url('${k(API + b.kapak)}')" data-is="oynat" data-yatay="1" data-adres="${k(b.video)}" data-ad="${k(b.baslik)}" aria-label="Videoyu izle">${ikon('oynat')}</button>
    ${b.durum === 'hata' ? `<div class="uyari-s">Yükleme olmadı: ${k(b.hata)}</div>` : ''}
    ${b.durum === 'yukleniyor' ? '' : `<div class="dgler"><button class="dg ana" data-is="rehber-onay" data-v="${k(b.klasor)}">Onayla, yükle</button><button class="dg" data-is="rehber-red" data-v="${k(b.klasor)}" data-ad="${k(b.baslik)}">Reddet</button></div><div class="s" style="margin-top:8px">${yayin}</div>`}</div>`;
}
function bugunCiz() {
  const o = D.ozet.v, hepsi = o.slotlar.flatMap((g) => g.liste), bekleyen = hepsi.filter(bekleyenSlot);
  const n = bekleyen.length + o.bekleyenler.filter((b) => b.tur === 'onay' && b.durum !== 'yukleniyor').length, u = o.uyarilar;
  const uyariHtml = u.length ? `<details class="kt" data-ac="uyari" style="margin-top:0;padding:0 14px"><summary class="r" style="min-height:48px;color:var(--hata)">${ikon('uyari')}<b class="b">Botlarda ${u.length} uyarı var</b>${ikon('ok', 'ok-isareti')}</summary>
      ${u.map((x) => `<div class="ln"><div class="b">${k(x.metin)}${x.zaman ? `<div class="s">${zaman(x.zaman)}</div>` : ''}</div></div>`).join('')}</details>` : '';
  const serit = n ? `<div class="serit bk" ${u.length ? 'style="margin-top:10px"' : ''}>${ikon('el')}<b class="b">${n} video onayını bekliyor</b>${bekleyen.length > 1 ? `<button class="dg kc" data-is="slot-hepsi" data-v="${k(JSON.stringify(bekleyen.map((x) => ({ uygulama: x.uygulama, icerik: x.icerik }))))}">Hepsini onayla</button>` : ''}</div>`
    : u.length ? '' : `<div class="serit ok">${ikon('tamam')}<div class="b">Her şey yolunda, senden beklenen bir şey yok</div></div>`;
  const gun = (g, i) => `<h2>${i ? 'Yarın' : 'Bugün'}<span class="s">${gunYaz(g.tarih + 'T12:00:00')} ${GUN_AD[new Date(g.tarih + 'T12:00:00').getDay()]}</span></h2>
    <div class="iki">${g.liste.map((x) => slotKart(x, o.adlar, i)).join('')}</div>`;
  const uzunPlan = o.bugun.plan.filter((x) => x.uzun), cikan = satirlar(o.bugun.gercek.filter((x) => x.durum !== 'kaldirildi' && Date.parse(x.t) <= Date.now())).reverse();
  return uyariHtml + serit + o.bekleyenler.filter((b) => b.tur === 'onay').map(rehberKart).join('') + (o.slotlar.length ? gun(o.slotlar[0], 0) : '')
    + (uzunPlan.length ? `<div class="kt liste">${uzunPlan.map((x) => takvimSatir(x)).join('')}</div>` : '')
    + (cikan.length ? `<h2>Bugün yayınlananlar</h2><div class="kt liste">${cikan.map((x) => takvimSatir(x)).join('')}</div>` : '')
    + (o.slotlar[1] ? gun(o.slotlar[1], 1) : '')
    + o.bekleyenler.filter((b) => b.tur === 'duzeltme').map(rehberKart).join('')
    + `<p class="s">Son güncelleme ${saatYaz(o.saat)}</p>`;
}

// ---------------------------------------------------------------- Takvim
/** Aynı videonun Instagram ve Facebook paylaşımı tek satır olur. */
function satirlar(liste) {
  const c = [];
  for (const x of liste) {
    const es = x.kural === 'reels' && c.find((y) => y.kural === 'reels' && y.uygulama === x.uygulama && y.icerik === x.icerik);
    const bag = { platform: x.platform, adres: x.adres };
    if (es) es.baglar.push(bag); else c.push({ ...x, baglar: [bag] });
  }
  return c;
}
const DURUM = { bekler: ['', 'YouTube’da bekler'], zamanlandi: ['zm', 'Zamanlandı'], hazir: ['bk', 'Onay bekliyor'], cekilmedi: ['bk', 'Henüz çekilmedi'], kaldirildi: ['', 'Geri çekildi'] };
function takvimSatir(x) {
  const baglar = (x.baglar || []).filter((b) => b.adres);
  const [sinif, yazi] = DURUM[x.durum] || [];
  const sag = yazi ? `<span class="cip ${sinif}">${yazi}</span>` : baglar.length ? `<span class="s">${baglar.map((b) => dis(b.adres, PLATFORM[b.platform] || 'Aç')).join('<br>')}</span>` : '';
  const alt = x.uzun ? 'Uzun video' : x.kural === 'reels' ? 'Reels' : FORMAT[x.format] && x.baslik ? FORMAT[x.format] : '';
  return `<li class="ln"><span class="saat-s">${x.saat}</span><span class="b">${k(x.baslik || FORMAT[x.format] || 'Video')}${alt ? `<div class="s">${alt}</div>` : ''}</span>${sag}</li>`;
}
function takvimCiz() {
  const t = D.takvim.v;
  const gun = (g) => {
    const l = [...satirlar(g.gercek), ...g.plan].sort((a, b) => a.saat.localeCompare(b.saat));
    return `<section class="kt gun ${g.bugun ? 'bugun' : ''}"><header><span class="b">${GUN_AD[g.hafta]}, ${gunYaz(g.tarih + 'T12:00:00')}</span>${g.bugun ? '<span class="cip ok">bugün</span>' : ''}</header>
      <ul>${l.map(takvimSatir).join('') || '<li class="ln s">Bu gün için video yok</li>'}</ul></section>`;
  };
  const ileri = t.gunler.filter((g) => !g.gecmis), gecmis = t.gunler.filter((g) => g.gecmis && g.gercek.length).reverse();
  const rehber = t.rehberler.filter((r) => !r.yapildi);
  return `<h2>Önümüzdeki günler</h2><p class="s" style="margin:0">Günün videoları önceki akşam 21:00’de üretilir. Uygun olanı 19:45’te Instagram ve Facebook’a da gider.${t.youtubeDeneme ? ` Shorts akışı kesik olduğu için YouTube’a şimdilik ${t.youtubeDeneme.aralik} günde bir video yükleniyor, ötekiler bekletiliyor.` : ''}</p>
    ${(takvimHepsi ? ileri : ileri.slice(0, 7)).map(gun).join('')}
    ${!takvimHepsi && ileri.length > 7 ? `<button class="dg" style="width:100%;margin-top:10px" data-is="takvim-hepsi">${ileri.length - 7} gün daha göster</button>` : ''}
    ${t.sessiz.length ? `<h2>Video çıkmayan hesaplar</h2><div class="kt">${k(t.sessiz.join(', '))}<div class="s">Haftalık düzende bu uygulamanın video türü kalmadı, Instagram ve Facebook hesabına yeni paylaşım gitmiyor.</div></div>` : ''}
    ${rehber.length ? `<h2>Sıradaki rehberler</h2><div class="kt liste">${rehber.map((r) => `<div class="ln"><span class="b">${k(r.ad)}</span><span class="s">${gunYaz(r.tarih + 'T12:00:00')}</span></div>`).join('')}</div>` : ''}
    ${gecmis.length ? `<h2>Geçen günler</h2><div class="kt" style="padding:0 14px">${gecmis.map((g) => `<details class="acilir" data-ac="gun-${g.tarih}"><summary><span class="b">${GUN_AD[g.hafta]}, ${gunYaz(g.tarih + 'T12:00:00')}</span><span class="s">${satirlar(g.gercek).length} paylaşım</span>${ikon('ok', 'ok-isareti')}</summary><ul class="duz">${satirlar(g.gercek).map(takvimSatir).join('')}</ul></details>`).join('')}</div>` : ''}`;
}

// ---------------------------------------------------------------- Sonuçlar
const izl = (id) => (D.izlenme && D.izlenme.v && id ? D.izlenme.v.videolar[id] : null);
const ytId = (c) => { const p = (c.paylasimlar || []).filter((x) => x.platform === 'youtube' && x.gizlilik !== 'gizlendi').pop(); return p ? { id: p.medya || (/(?:v=|shorts\/|youtu\.be\/)([\w-]{11})/.exec(p.adres || '') || [])[1], t: Date.parse(p.tarih), adres: p.adres } : null; };
const orta = (l) => { const s = [...l].sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[n >> 1] : Math.round((s[n / 2 - 1] + s[n / 2]) / 2)) : 0; };
const toplam = (l) => l.reduce((a, b) => a + b, 0);
function izlenmeCiz() {
  const v = D.izlenme.v;
  if (!v.saat) return '<h2>YouTube izlenmeleri</h2><div class="kt bos">Sayılar ilk kez toplanıyor, birkaç dakika sonra yenile.</div>';
  if (!D.katalog || !D.katalog.v) return '<div class="iskelet"></div>';
  const videolar = D.katalog.v.uygulamalar.flatMap((u) => u.icerikler.map((c) => ({ u, c, y: ytId(c) }))).filter((x) => x.y && x.y.t < Date.now() && izl(x.y.id)).map((x) => ({ ...x, n: izl(x.y.id).izlenme }));
  const turler = {};
  for (const x of videolar) if (x.c.format && Date.now() - x.y.t > 864e5) (turler[x.c.format] ??= []).push(x.n); // ilk 24 saat sayılmaz
  const l = Object.entries(turler).map(([f, n]) => ({ f, n: n.length, o: Math.round(toplam(n) / n.length), m: orta(n) })).sort((a, b) => b.o - a.o), enc = Math.max(1, ...l.map((x) => x.o));
  const gunler = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (14 - i) * 864e5)).map((d) => { const n = videolar.filter((x) => new Date(x.y.t).toDateString() === d.toDateString()).map((x) => x.n); return { d, o: n.length ? Math.round(toplam(n) / n.length) : null, n: n.length }; });
  const enG = Math.max(1, ...gunler.map((g) => g.o || 0));
  const iyi = [...videolar].sort((a, b) => b.n - a.n).slice(0, 5);
  return `<h2>YouTube</h2><div class="olculer"><div class="kt"><b>${sayi(v.kanal.abone)}</b><span class="s">abone</span></div><div class="kt"><b>${sayi(v.kanal.izlenme)}</b><span class="s">toplam izlenme</span></div><div class="kt"><b>${sayi(videolar.length)}</b><span class="s">kısa video</span></div></div>
    <h2>Hangi tür tutuyor?</h2><div class="kt">${l.map((x) => `<div style="padding:7px 0"><div class="r"><span class="b">${k(FORMAT[x.f] || x.f)} <span class="s">${x.n} video</span></span><b class="sy">${sayi(x.o)}</b></div><div class="cubuk"><i style="width:${Math.max(1, (x.o / enc) * 100)}%"></i></div>${x.n > 2 ? `<div class="s">Ortadaki video ${sayi(x.m)} izlendi</div>` : '<div class="s">Karar vermek için henüz az video var</div>'}</div>`).join('') || '<div class="bos">Henüz yeterli video yok</div>'}</div>
    <p class="s">Video başına ortalama izlenme. Son 24 saatte çıkanlar sayılmaz. Güncelleme: ${zaman(v.saat)}.</p>
    <h2>Yayın gününe göre<span class="s">son 14 gün, video başına</span></h2><div class="kt"><div class="sutunlar">${gunler.map((g) => `<div title="${gunYaz(g.d)}: ${g.o == null ? 'video yok' : g.n + ' video, ortalama ' + g.o}"><span>${g.o == null ? '' : g.o}</span><i style="height:${g.o == null ? 0 : (g.o / enG) * 78}%"></i><span>${g.d.getDate()}</span></div>`).join('')}</div></div>
    <h2>En çok izlenenler</h2><div class="kt liste">${iyi.map((x) => `<div class="ln"><span class="b">${dis(x.y.adres, k(x.c.baslik))}<div class="s">${k(x.u.ad.split(':')[0])} · ${gunYaz(x.y.t)}</div></span><b class="sy">${sayi(x.n)}</b></div>`).join('')}</div>`;
}
/** Bir uygulamanın gün gün birleşik verisi: Play + iOS (iOS indirme satış raporundan, yoksa analizden). */
function magazaGunluk(m, id) {
  const p = m.play?.uygulamalar?.[id] || [], a = m.iosAnaliz?.uygulamalar?.[id] || [], s = m.iosSatis?.uygulamalar?.[id] || [], gunler = {};
  const g = (t) => (gunler[t] ??= { gun: t, pI: null, pS: null, pA: null, iI: null, iS: null, iA: null });
  for (const x of p) Object.assign(g(x.gun), { pI: x.indirme, pS: x.silme, pA: x.aktif });
  for (const x of a) Object.assign(g(x.gun), { iI: x.indirme ?? null, iS: x.silme ?? null, iA: x.aktif ?? null });
  for (const x of s) g(x.gun).iI = x.indirme + (x.yeniden || 0);
  // kaynaklar farklı günlere kadar gelir: hepsinin verisi olan son güne kadar göster
  const sinir = [p, a.length ? a : s].filter((l) => l.length).map((l) => l.at(-1).gun).sort()[0] || '99';
  return Object.values(gunler).filter((x) => x.gun <= sinir).sort((x, y) => x.gun.localeCompare(y.gun));
}
function magazaGrafik(gunluk) {
  const l = gunluk.slice(-30), ind = l.map((x) => (x.pI || 0) + (x.iI || 0)), sil = l.map((x) => (x.pS || 0) + (x.iS || 0)), enc = Math.max(1, ...ind, ...sil), w = 600 / l.length;
  return `<svg viewBox="0 0 600 140" preserveAspectRatio="none" class="mg-grafik" role="img" aria-label="Son ${l.length} gün indirme ve silme">${l.map((x, i) => `<g><title>${kisaGun(x.gun)}: ${ind[i]} indirme, ${sil[i]} silme</title>
      <rect x="${i * w + 1}" y="${90 - (ind[i] / enc) * 82}" width="${Math.max(1, w - 2)}" height="${(ind[i] / enc) * 82}" fill="var(--vurgu)"/><rect x="${i * w + 1}" y="92" width="${Math.max(1, w - 2)}" height="${(sil[i] / enc) * 46}" fill="var(--uyari)"/></g>`).join('')}</svg>
    <div class="mg-eksen s"><span>${kisaGun(l[0].gun)}</span><span><i style="background:var(--vurgu)"></i>indirme <i style="background:var(--uyari)"></i>silme, en çok ${enc}</span><span>${kisaGun(l.at(-1).gun)}</span></div>`;
}
function magazaCiz() {
  const d = D.magaza;
  if (!d || !d.v) return `<h2>Uygulamalar</h2>${d && d.hata ? `<div class="kt bos">${k(d.hata)}</div>` : '<div class="iskelet"></div>'}`;
  const m = d.v;
  if (!m.guncellendi) return '<h2>Uygulamalar</h2><div class="kt bos">Sayılar ilk kez toplanıyor.</div>';
  const sayac = (id) => (id === 'muezzin' ? m.muezzin : m.sayaclar?.uygulamalar?.[id]);
  const s = m.uygulamalar.map((u) => { const g = magazaGunluk(m, u.id), y = g.slice(-7), v = sayac(u.id); return { u, g, a: (v && v.active) || {}, ind: toplam(y.map((x) => (x.pI || 0) + (x.iI || 0))), sil: toplam(y.map((x) => (x.pS || 0) + (x.iS || 0))), akt: [...g].reverse().find((x) => x.pA != null)?.pA }; })
    .sort((a, b) => (b.a.d7 || 0) - (a.a.d7 || 0));
  const sorun = [['Google Play', m.play], ['App Store satış', m.iosSatis], ['App Store analiz', m.iosAnaliz], ['Müezzin sayacı', m.muezzin], ['Uygulama sayaçları', m.sayaclar]].filter(([, v]) => v && v.durum !== 'tamam');
  return `<h2>Uygulamayı açanlar</h2><div class="kt tablo"><table><thead><tr><th>Uygulama</th><th class="sy">Bugün</th><th class="sy">Dün</th><th class="sy">7 gün</th></tr></thead><tbody>
      ${s.map((x) => `<tr><td>${k(x.u.ad)}</td><td class="sy">${sayi(x.a.today)}</td><td class="sy">${sayi(x.a.yesterday)}</td><td class="sy"><b>${sayi(x.a.d7)}</b></td></tr>`).join('')}</tbody></table></div>
    <p class="s">Uygulama içi sayaç: o gün en az bir kez açan kurulum.</p>
    <h2>Mağaza<span class="s">son 7 gün</span></h2><div class="kt tablo"><table><thead><tr><th>Uygulama</th><th class="sy">İndirme</th><th class="sy">Silme</th><th class="sy">Aktif cihaz</th></tr></thead><tbody>
      ${s.map((x) => `<tr><td>${k(x.u.ad)}</td><td class="sy"><b>${x.g.length ? sayi(x.ind) : '–'}</b></td><td class="sy">${x.g.length ? sayi(x.sil) : '–'}</td><td class="sy">${sayi(x.akt)}</td></tr>`).join('')}</tbody></table></div>
    <p class="s">İndirme Play ve App Store toplamı; silme ve aktif cihaz yalnız Play. Mağazalar 1–3 gün geriden gelir.</p>
    <div class="kt" style="padding:0 14px">${s.filter((x) => x.g.length).map((x) => `<details class="acilir" data-ac="mg-${k(x.u.id)}"><summary><span class="b">${k(x.u.ad)}, son 30 gün</span>${ikon('ok', 'ok-isareti')}</summary>${magazaGrafik(x.g)}</details>`).join('')}</div>
    ${sorun.length ? `<div class="kt"><b>Eksik kaynaklar</b>${sorun.map(([ad, v]) => `<div class="s">${ad}: ${k(v.not || 'son denemede alınamadı')}</div>`).join('')}</div>` : ''}
    <div class="r s" style="margin-top:12px"><span class="b">Mağaza verisi ${zaman(m.guncellendi)} toplandı${m.calisiyor?.includes('hepsi') ? ', şu an yenileniyor' : ''}</span><button class="dg kc" data-is="magaza-yenile">Şimdi topla</button></div>`;
}
function sonuclarCiz() { return izlenmeCiz() + magazaCiz(); }

// ---------------------------------------------------------------- Arşiv
function arsivOgeler() {
  const ara = suz.ara.toLocaleLowerCase('tr');
  return D.katalog.v.uygulamalar.flatMap((u) => u.icerikler.map((c) => ({ u, c }))).filter(({ u, c }) => (!suz.uyg || u.id === suz.uyg)
    && (suz.tur === 'reklam' ? c.tur !== 'video' : suz.tur === 'cikmadi' ? c.tur === 'video' && !(c.paylasimlar || []).some((p) => p.gizlilik !== 'gizlendi') : suz.tur ? c.format === suz.tur : true)
    && (!ara || ((c.baslik || '') + ' ' + u.ad).toLocaleLowerCase('tr').includes(ara)))
    .map((x) => ({ ...x, t: Date.parse(x.c.slot ? x.c.slot.tarih + 'T' + x.c.slot.saat + ':00+03:00' : x.c.olusturma || 0) || 0 })).sort((a, b) => b.t - a.t);
}
function arsivListe() {
  const l = arsivOgeler();
  return (l.length ? `<div class="izgara">${l.slice(0, suz.adet).map(({ u, c, t }) => {
    const a = c.adresler || {}, res = a.kucuk || a.kapak, y = ytId(c), n = y && izl(y.id);
    return `<button class="oge" data-is="icerik" data-u="${k(u.id)}" data-c="${k(c.id)}"><div class="res">${res ? `<img src="${k(API + res.adres)}" alt="" loading="lazy">` : ikon(c.tur === 'video' ? 'oynat' : 'paket')}${n && y.t < Date.now() ? `<span class="izl">${sayi(n.izlenme)} izlenme</span>` : ''}</div><div class="ad">${k(c.baslik || c.id)}</div><div class="s">${t ? kisaGun(new Date(t).toLocaleDateString('en-CA')) : ''}</div></button>`;
  }).join('')}</div>` : '<div class="bos">Bu süzgece uyan içerik yok</div>') + (l.length > suz.adet ? `<button class="dg" style="width:100%;margin-top:16px" data-is="arsiv-daha">Daha fazla göster (${l.length - suz.adet})</button>` : '');
}
function arsivCiz() {
  const v = D.katalog.v, turler = [...new Set(v.uygulamalar.flatMap((u) => u.icerikler.map((c) => c.format)).filter(Boolean))].sort((a, b) => (FORMAT[a] || a).localeCompare(FORMAT[b] || b, 'tr'));
  const sec = (d, ad) => `<option value="${d}" ${suz.tur === d ? 'selected' : ''}>${k(ad)}</option>`;
  return `<div class="suzgec" role="group" aria-label="Uygulama">${[{ id: '', ad: 'Hepsi' }, ...v.uygulamalar].map((u) => `<button data-is="suz-uyg" data-v="${k(u.id)}" aria-pressed="${suz.uyg === u.id}">${u.ikon ? `<img src="${k(API + u.ikon)}" alt="">` : ''}${k(u.ad.split(':')[0])}</button>`).join('')}</div>
    <div class="arama"><input id="ara" type="search" placeholder="Başlıkta ara" aria-label="Başlıkta ara" value="${k(suz.ara)}"><select id="tur" aria-label="Tür">${sec('', 'Bütün türler')}${turler.map((f) => sec(f, FORMAT[f] || f)).join('')}${sec('reklam', 'Reklam paketleri')}${sec('cikmadi', 'Yayınlanmayanlar')}</select></div>
    <div id="arsivListe">${arsivListe()}</div>`;
}
const listeYenile = () => { const a = el('arsivListe'); if (a) a.innerHTML = arsivListe(); };
document.addEventListener('input', (e) => { if (e.target.id === 'ara') { suz.ara = e.target.value.trim(); suz.adet = 24; listeYenile(); } });
document.addEventListener('change', (e) => { if (e.target.id === 'tur') { suz.tur = e.target.value; suz.adet = 24; listeYenile(); } });

// ---------------------------------------------------------------- pencere
const pencere = el('pencere');
function pencereAc(baslik, icerik) {
  pencere.innerHTML = `<div class="pn"><div class="pn-ust"><span class="b" id="pnBaslik">${k(baslik)}</span><button class="ikonlu" data-is="kapat" aria-label="Kapat">${ikon('kapat')}</button></div>${icerik}</div>`;
  if (!pencere.open) pencere.showModal();
  pencere.scrollTop = 0;
}
pencere.addEventListener('close', () => { pencere.innerHTML = ''; });
pencere.addEventListener('click', (e) => { if (e.target === pencere) pencere.close(); });
/** Onay ya da not penceresi; tamam(not) hata verirse pencere açık kalır ve hatayı gösterir. */
function sor({ baslik, metin, dugme, not, zorunlu, tehlikeli, tamam }) {
  pencereAc(baslik, `<p style="margin:0">${k(metin)}</p>${not ? `<textarea class="metin-gir" id="sorNot" maxlength="600" aria-label="${k(not)}" placeholder="${k(not)}"></textarea>` : ''}<div class="uyari-s" role="alert" id="sorHata"></div>
    <div class="dgler"><button class="dg" data-is="kapat">Vazgeç</button><button class="dg ${tehlikeli ? 'teh' : 'ana'}" id="sorTamam">${k(dugme)}</button></div>`);
  if (not) el('sorNot').focus();
  el('sorTamam').onclick = async (e) => {
    const n = not ? el('sorNot').value.trim() : '';
    if (zorunlu && !n) { el('sorHata').textContent = 'Kısa bir not yaz.'; return; }
    e.target.disabled = true;
    try { await tamam(n); pencere.close(); } catch (er) { const h = el('sorHata'); if (h) { h.textContent = er.message; e.target.disabled = false; } }
  };
}
const kopyaDugme = (metin) => `<button class="dg kc" data-is="kopyala" data-v="${k(metin)}">Kopyala</button>`;
const alan = (ad, metin) => `<div class="alan"><div class="r"><span class="b s">${k(ad)}</span>${kopyaDugme(metin)}</div><pre>${k(metin)}</pre></div>`;
const ALAN_AD = { aciklama: 'Açıklama', baslik: 'Başlık' };
const bolme = (ad, ic) => `<details class="acilir"><summary><span class="b">${k(ad)}</span>${ikon('ok', 'ok-isareti')}</summary>${ic}</details>`;
function icerikAc(uid, cid) {
  const u = D.katalog.v.uygulamalar.find((x) => x.id === uid), c = u && u.icerikler.find((x) => x.id === cid); if (!c) return;
  const a = c.adresler || {}, ad = `${u.id}-${c.id}`, m = c.metinler || {}, y = ytId(c), n = y && izl(y.id);
  const indir = (x, dosya, yazi) => (x ? `<a class="dg" href="${k(API + x.adres)}&indir=${encodeURIComponent(dosya)}">${yazi} (${mb(x.boyut)})</a>` : '');
  const cevap = c.cevap && (typeof c.cevap === 'string' ? c.cevap : c.cevap.metin);
  let ust;
  if (c.tur === 'video') ust = a.video ? `<video src="${k(API + a.video.adres)}" ${a.kapak ? `poster="${k(API + (a.kucuk || a.kapak).adres)}"` : ''} controls playsinline preload="none"></video>` : '<div class="bos">Video dosyası sunucuda yok</div>';
  else ust = a.meta || a.onizleme ? `<iframe src="${k(API + (a.meta || a.onizleme).adres)}" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" title="Oynanabilir reklam önizlemesi"></iframe>` : '';
  const kayit = (p) => (c.paylasimlar || []).filter((x) => x.platform === p).pop();
  const durum = c.tur !== 'video' ? '' : `<div class="kt liste">${['youtube', 'instagram', 'facebook', 'tiktok'].filter((p) => kayit(p) || p === 'youtube').map((p) => { const x = kayit(p);
    const yazi = !x ? '<span class="cip">Yayınlanmadı</span>' : x.gizlilik === 'gizlendi' ? '<span class="cip">Geri çekildi</span>' : Date.parse(x.tarih) > Date.now() ? `<span class="cip zm">${zaman(x.tarih)}</span>` : x.adres ? dis(x.adres, 'Aç') : '<span class="cip ok">Paylaşıldı</span>';
    return `<div class="ln"><span class="b">${PLATFORM[p]}${x && x.gizlilik !== 'gizlendi' && Date.parse(x.tarih) <= Date.now() ? `<div class="s">${zaman(x.tarih)}${p === 'youtube' && n ? ` · ${sayi(n.izlenme)} izlenme, ${sayi(n.begeni)} beğeni, ${sayi(n.yorum)} yorum` : ''}</div>` : ''}</span>${yazi}${p === 'tiktok' && x ? `<button class="dg kc" data-is="tiktok-geri" data-v="${k(JSON.stringify({ uygulama: u.id, icerik: c.id, tarih: x.tarih }))}">Geri al</button>` : ''}</div>`; }).join('')}</div>`;
  const tt = c.tur === 'video' && a.video && m.tiktok && !c.red && c.durum !== 'gizli' && !kayit('tiktok');
  const metin = Object.entries(m).filter(([p]) => PLATFORM[p]).map(([p, v]) => bolme(PLATFORM[p] + ' metni', Object.entries(v).map(([x, y_]) => alan(ALAN_AD[x] || x, String(y_))).join(''))).join('');
  pencereAc(c.baslik || c.id, `${ust}<p class="s">${k(u.ad.split(':')[0])}${c.format ? ' · ' + k(FORMAT[c.format] || c.format) : c.tur !== 'video' ? ' · Oynanabilir reklam' : ''} · ${k((c.dil || '').toUpperCase())}</p>
    ${c.red ? `<div class="serit bk">Reddedildi: ${k(c.red.not)}</div>` : ''}${durum}
    ${tt ? `<div class="dgler"><button class="dg" id="ttGonder" data-is="tiktok" data-u="${k(u.id)}" data-c="${k(c.id)}">TikTok’a gönder</button><button class="dg" data-is="tiktok-isaret" data-v="${k(JSON.stringify({ uygulama: u.id, icerik: c.id, platform: 'tiktok', adres: '' }))}">TikTok’ta paylaştım</button></div>` : ''}
    <div class="dgler" style="flex-wrap:wrap">${c.tur === 'video' ? indir(a.video, ad + '.mp4', 'Videoyu indir') : indir(a.meta, ad + '-meta.html', 'Meta paketi') + indir(a.google, ad + '-google.zip', 'Google Ads paketi') + indir(a.video, ad + '.mp4', 'Önizleme videosu')}</div>
    <div style="margin-top:14px">${cevap ? bolme('Cevap', alan('Yorum metni', cevap)) : ''}${metin}${c.reklam ? bolme('Reklam kurulumu', Object.entries(c.reklam).map(([x, y_]) => alan(x, typeof y_ === 'string' ? y_ : JSON.stringify(y_))).join('')) : ''}${c.not ? `<p class="s">${k(c.not)}</p>` : ''}</div>`);
}
function ayarlarAc() {
  const b = { acik: ['Açık. Bot hatası, onay bekleyen video ve 21:00 özeti gelir.', `<div class="dgler"><button class="dg" data-is="bildirim-dene">Deneme gönder</button><button class="dg" data-is="bildirim-kapat">Kapat</button></div>`],
    kapali: ['Kapalı. Açarsan bot hatası, onay bekleyen video ve 21:00 özeti telefona gelir.', '<div class="dgler"><button class="dg ana" data-is="bildirim-ac">Bildirimleri aç</button></div>'],
    yok: ['Bu tarayıcı bildirimi desteklemiyor. Paneli ana ekrana ekleyip oradan açarsan çalışır.', ''] }[bildirimDurum];
  pencereAc('Ayarlar', `<b>Bildirimler</b><div class="s">${b[0]}</div>${b[1]}<div style="border-top:1px solid var(--cizgi);margin-top:18px"></div><div class="dgler"><button class="dg teh" data-is="cikis">Çıkış yap</button></div>`);
}

// ---------------------------------------------------------------- TikTok'a elle gönderme (Arşiv)
/* Telefonda video dosyası paylaşım menüsüne verilir; menü dokunuştan hemen sonra açılmalı, bu yüzden ilk dokunuş indirir,
   ikinci dokunuş menüyü açar. Bilgisayarda video iner ve TikTok yükleme sayfası açılır. Açıklama panoya kopyalanır. */
const videoHazir = {};
async function tiktokGonder(d) {
  const u = D.katalog.v.uygulamalar.find((x) => x.id === d.dataset.u), c = u.icerikler.find((x) => x.id === d.dataset.c), adres = API + c.adresler.video.adres, ad = `${u.id}-${c.id}.mp4`;
  try { await navigator.clipboard.writeText((c.metinler.tiktok || {}).aciklama || ''); } catch (e) { /* pano izni yok */ }
  const paylasir = navigator.canShare && navigator.canShare({ files: [new File([''], 'a.mp4', { type: 'video/mp4' })] });
  if (!paylasir) {
    window.open('https://www.tiktok.com/tiktokstudio/upload', '_blank', 'noopener');
    const b = document.createElement('a'); b.href = adres + '&indir=' + encodeURIComponent(ad); document.body.appendChild(b); b.click(); b.remove();
    return haber('Açıklama kopyalandı, video iniyor');
  }
  if (videoHazir[ad]) { try { await navigator.share({ files: [videoHazir[ad]] }); } catch (e) { if (e.name !== 'AbortError') haber('Paylaşım menüsü açılamadı'); } return; }
  d.disabled = true;
  try {
    const y = await fetch(adres); if (!y.ok) throw new Error('Video alınamadı');
    const boy = +y.headers.get('content-length') || 0, o = y.body.getReader(), parca = []; let n = 0;
    for (;;) { const { done, value } = await o.read(); if (done) break; parca.push(value); n += value.length; d.textContent = boy ? 'İniyor %' + Math.round((n / boy) * 100) : 'İniyor'; }
    videoHazir[ad] = new File(parca, ad, { type: 'video/mp4' }); d.textContent = 'Hazır, göndermek için dokun';
  } catch (e) { d.textContent = 'TikTok’a gönder'; haber(e.message); }
  d.disabled = false;
}

// ---------------------------------------------------------------- olaylar
const ozetTazele = async () => { await al('ozet', true); if (D.takvim) D.takvim.t = 0; if (D.katalog) D.katalog.t = 0; govdeCiz(); };
const yavasTazele = () => [20, 60, 120].forEach((sn) => setTimeout(() => { if (jeton && !document.hidden) ozetTazele(); }, sn * 1000)); // yükleme arka planda sürer
const katalogTazele = async () => { await al('katalog', true); listeYenile(); };
const IS = {
  ayarlar: ayarlarAc,
  kapat: () => pencere.close(),
  tekrar: () => bolumYukle(true),
  cikis: () => cikis(),
  oynat: (d) => pencereAc(d.dataset.ad, `<video class="${d.dataset.yatay ? 'yatay' : ''}" src="${k(API + d.dataset.adres)}" controls autoplay playsinline></video>`),
  icerik: (d) => icerikAc(d.dataset.u, d.dataset.c),
  'takvim-hepsi': () => { takvimHepsi = true; govdeCiz(); },
  'suz-uyg': (d) => { suz.uyg = d.dataset.v; suz.adet = 24; document.querySelectorAll('[data-is="suz-uyg"]').forEach((x) => x.setAttribute('aria-pressed', x === d)); listeYenile(); },
  'arsiv-daha': () => { suz.adet += 24; listeYenile(); },
  kopyala: async (d) => { try { await navigator.clipboard.writeText(d.dataset.v); haber('Kopyalandı'); } catch (e) { haber('Kopyalanamadı'); } },
  'slot-onay': async (d) => { d.disabled = true; d.textContent = 'Onaylanıyor'; await api('/slot/onayla', { method: 'POST', body: d.dataset.v }).catch((e) => { d.disabled = false; d.textContent = 'Onayla'; throw e; }); haber('Onaylandı, YouTube’a yükleniyor'); await ozetTazele(); yavasTazele(); },
  'slot-hepsi': (d) => { const l = JSON.parse(d.dataset.v); sor({ baslik: 'Hepsini onayla', metin: l.length + ' video onaylanacak, her biri kendi saatine zamanlanacak.', dugme: 'Onayla', tamam: async () => { for (const b of l) await gonder('/slot/onayla', b); await ozetTazele(); yavasTazele(); haber(l.length + ' video onaylandı'); } }); },
  'slot-red': (d) => sor({ baslik: 'Videoyu reddet', metin: `“${d.dataset.ad}” yayınlanmayacak. Vakit varsa o saat için yenisi üretilir.`, not: 'Neden? (isteğe bağlı)', dugme: 'Reddet', tehlikeli: true, tamam: async (not) => { await gonder('/slot/reddet', { ...JSON.parse(d.dataset.v), not }); await ozetTazele(); haber('Reddedildi'); } }),
  'rehber-onay': (d) => sor({ baslik: 'Rehberi yükle', metin: 'Video kapağı ve listeleriyle YouTube’a yüklenecek.', dugme: 'Yükle', tamam: async () => { await gonder('/rehber/onayla', { klasor: d.dataset.v }); await ozetTazele(); yavasTazele(); haber('Yükleme başladı'); } }),
  'rehber-red': (d) => sor({ baslik: 'Rehberi reddet', metin: `“${d.dataset.ad}” yüklenmeyecek, notuna göre yeniden kaydedilecek.`, not: 'Ne değişsin?', zorunlu: true, dugme: 'Reddet', tehlikeli: true, tamam: async (not) => { await gonder('/rehber/reddet', { klasor: d.dataset.v, not }); await ozetTazele(); haber('Not kaydedildi'); } }),
  'magaza-yenile': async (d) => { d.disabled = true; await gonder('/magaza/yenile', {}); haber('Toplanıyor, birkaç dakika sürer'); },
  tiktok: tiktokGonder,
  'tiktok-isaret': async (d) => { d.disabled = true; const v = JSON.parse(d.dataset.v); await gonder('/paylasim', v); await katalogTazele(); icerikAc(v.uygulama, v.icerik); haber('İşaretlendi'); },
  'tiktok-geri': async (d) => { d.disabled = true; const v = JSON.parse(d.dataset.v); await gonder('/paylasim', v, 'DELETE'); await katalogTazele(); icerikAc(v.uygulama, v.icerik); haber('Kayıt geri alındı'); },
  'bildirim-ac': bildirimAc, 'bildirim-kapat': bildirimKapat,
  'bildirim-dene': async () => { const v = await gonder('/bildirim/dene', {}); haber(v.gonderilen ? 'Gönderildi, birkaç saniye içinde gelir' : 'Kayıtlı cihaz yok'); },
};
document.addEventListener('click', async (e) => {
  const d = e.target.closest('[data-is]'); if (!d || d.disabled) return;
  try { await IS[d.dataset.is](d); } catch (er) { if (d.isConnected) d.disabled = false; haber(er.message); }
});

// ---------------------------------------------------------------- bildirim (Web Push) ve kurulabilir uygulama
const b64Bayt = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));
async function bildirimAc() {
  if ((await Notification.requestPermission()) !== 'granted') return haber('Bildirim izni verilmedi');
  const r = await navigator.serviceWorker.ready, { anahtar } = await api('/bildirim/anahtar');
  const a = (await r.pushManager.getSubscription()) || (await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64Bayt(anahtar) }));
  await gonder('/bildirim/abone', { abonelik: a.toJSON() });
  bildirimDurum = 'acik'; haber('Bildirimler açık'); ayarlarAc();
}
async function bildirimKapat() {
  const a = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
  if (a) { await gonder('/bildirim/abone', { endpoint: a.endpoint }, 'DELETE').catch(() => {}); await a.unsubscribe(); }
  bildirimDurum = 'kapali'; haber('Bildirimler kapatıldı'); ayarlarAc();
}
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(async (r) => {
    if (!('PushManager' in window) || !('Notification' in window)) return;
    bildirimDurum = (await r.pushManager.getSubscription()) && Notification.permission === 'granted' ? 'acik' : 'kapali';
  }).catch(() => {});
}

if (jeton) basla(); else girisCiz();
