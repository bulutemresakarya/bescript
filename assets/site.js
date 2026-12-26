/* BeScript ortak davranış: menü, belirme, sayaç, süreç çizgisi, ışık, mıknatıs.
   Dış kitaplık yok. Bu dosya yüklenmezse içerik yine görünür (sayfa başındaki emniyet satırı). */
(function(){
  "use strict";
  var html = document.documentElement,
      az = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      ince = window.matchMedia("(pointer:fine)").matches;

  /* süreli duyurular günü gelince kalkar */
  document.querySelectorAll("[data-son]").forEach(function(el){ if (new Date() >= new Date(el.dataset.son + "T00:00:00+03:00")) el.remove(); });

  /* menü */
  var nav = document.getElementById("nav"), burger = document.getElementById("burger");
  if (nav && burger){
    var menu = function(acik){
      nav.classList.toggle("open", acik);
      burger.setAttribute("aria-expanded", acik ? "true" : "false");
    };
    burger.addEventListener("click", function(){ menu(!nav.classList.contains("open")); });
    nav.querySelectorAll("#links a").forEach(function(a){ a.addEventListener("click", function(){ menu(false); }); });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape") menu(false); });
  }

  /* kaydırmaya bağlı işler: karede bir kez */
  var tl = document.getElementById("tl"), dolgu = document.getElementById("tlFill"),
      stage = document.getElementById("stage"), hero = document.querySelector(".hero"), sirada = false;
  function kaydir(){
    sirada = false;
    var y = window.scrollY, vh = window.innerHeight;
    if (nav) nav.classList.toggle("scrolled", y > 24);
    if (az) return;
    if (tl && dolgu){
      var r = tl.getBoundingClientRect(), p = (vh * .7 - r.top) / (r.height + vh * .05);
      dolgu.style.transform = "scaleY(" + Math.max(0, Math.min(1, p)).toFixed(3) + ")";
    }
    if (stage && hero)
      stage.style.transform = window.innerWidth > 1080
        ? "translateY(" + (-10 * Math.min(1, y / (hero.offsetTop + hero.offsetHeight))).toFixed(2) + "%)" : "";
  }
  function iste(){ if (!sirada){ sirada = true; requestAnimationFrame(kaydir); } }
  iste();
  window.addEventListener("scroll", iste, {passive:true});
  window.addEventListener("resize", iste, {passive:true});

  /* sayaç: kutusu belirince sıfırdan sayar */
  function say(el){
    var hedef = +el.dataset.count, ek = el.dataset.suffix || "", t0 = 0;
    requestAnimationFrame(function kare(t){
      t0 = t0 || t;
      var p = Math.min((t - t0) / 1600, 1);
      el.textContent = Math.round(hedef * (1 - Math.pow(1 - p, 3))) + ek;
      if (p < 1) requestAnimationFrame(kare);
    });
  }

  /* kaydırınca belirme */
  if (az || !("IntersectionObserver" in window)) html.classList.remove("js");
  else {
    var goz = new IntersectionObserver(function(kayitlar){
      var i = 0;
      kayitlar.forEach(function(k){
        if (!k.isIntersecting) return;
        /* görünenler sırayla, atlanıp yukarıda kalanlar beklemeden belirir */
        var el = k.target, d = k.boundingClientRect.bottom > 0 ? 80 * i++ : 0;
        goz.unobserve(el);
        el.style.setProperty("--d", d + "ms");
        el.classList.add("gor");
        el.querySelectorAll("[data-count]").forEach(say);
        setTimeout(function(){
          el.removeAttribute("data-reveal"); el.classList.remove("gor"); el.style.removeProperty("--d");
        }, d + 1000);
      });
    }, {rootMargin:"99999px 0px -12% 0px"});
    document.querySelectorAll("[data-reveal]").forEach(function(el){ goz.observe(el); });
  }
  window.bsHazir = true;

  if (!ince) return;

  /* imleci takip eden ışık */
  document.addEventListener("pointermove", function(e){
    var el = e.target.closest && e.target.closest(".spot");
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (e.clientX - r.left) + "px");
    el.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, {passive:true});

  if (az) return;

  /* telefonun imlece göre eğilmesi */
  var tel = document.getElementById("telKatman");
  if (hero && tel) hero.addEventListener("pointermove", function(e){
    tel.style.setProperty("--ry", ((e.clientX / innerWidth - .5) * 12).toFixed(2) + "deg");
    tel.style.setProperty("--rx", ((.5 - e.clientY / innerHeight) * 8).toFixed(2) + "deg");
  }, {passive:true});

  /* mıknatıs butonlar */
  var renk = "background .25s,border-color .25s,box-shadow .25s,transform ";
  document.querySelectorAll(".magnet").forEach(function(b){
    b.addEventListener("pointermove", function(e){
      var r = b.getBoundingClientRect();
      b.style.transition = renk + ".4s cubic-bezier(.165,.84,.44,1)";
      b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + "px," +
        ((e.clientY - r.top - r.height / 2) * .25).toFixed(1) + "px)";
    });
    b.addEventListener("pointerleave", function(){
      b.style.transition = renk + ".6s cubic-bezier(.34,1.56,.64,1)";
      b.style.transform = "";
    });
  });
})();
