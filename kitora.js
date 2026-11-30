/* Kitora web: idioma (es/en) y tarjetas de programas y packs a partir de catalog.json (el mismo catálogo firmado que usan los programas). */
(function () {
  var KEY = "kitora.lang";
  function detect() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q === "es" || q === "en") return q;
    try { var s = localStorage.getItem(KEY); if (s === "es" || s === "en") return s; } catch (e) {}
    var ls = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < ls.length; i++) if (/^(es|ca|gl|eu)\b/i.test(ls[i] || "")) return "es";
    return "en";
  }
  var lang = detect();
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-en]").forEach(function (el) {
      if (!el.hasAttribute("data-es")) el.setAttribute("data-es", el.innerHTML);
      el.innerHTML = el.getAttribute(lang === "en" ? "data-en" : "data-es");
    });
    var sel = document.getElementById("lang");
    if (sel) sel.value = lang;
  }
  window.kitoraSetLang = function (l) {
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) {}
    applyLang();
    render();
  };
  var T = {
    es: { buy: "Comprar", soon: "Próximamente", alt: "Alternativa a ", more: "Ver más", free: "Probar gratis", save: "Ahorras ", pay: "Pago único · tuyo para siempre", launch: "Oferta de lanzamiento", buysoon: "Compra disponible muy pronto" },
    en: { buy: "Buy", soon: "Coming soon", alt: "Alternative to ", more: "Learn more", free: "Try free", save: "Save ", pay: "One-time payment · yours forever", launch: "Launch offer", buysoon: "Available to buy very soon" }
  };
  var cat = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function safeUrl(u) { return /^https:\/\//.test(u || "") ? u : ""; }
  function eur(n) { return lang === "en" ? "€" + n : n + " €"; }
  function price(p) {
    if (!p.price) return "";
    var t = T[lang];
    if (p.launch_price && p.launch_price < p.price)
      return '<div class="price">' + eur(p.launch_price) + '<s>' + eur(p.price) + '</s> <span class="offer">' + t.launch + '</span></div><div class="muted small">' + t.pay + "</div>";
    return '<div class="price">' + eur(p.price) + '</div><div class="muted small">' + t.pay + "</div>";
  }
  function card(p) {
    var t = T[lang];
    var acts = "";
    if (p.status === "available") {
      if (safeUrl(p.page)) acts += '<a class="btn ghost" href="' + esc(p.page) + '">' + t.more + "</a>";
      if (safeUrl(p.buy)) acts += '<a class="btn" href="' + esc(p.buy) + '">' + t.buy + "</a>";
      else if (p.price) acts += '<span class="badge-k">' + t.buysoon + "</span>";
    }
    return '<div class="pcard ' + esc(p.status) + '" data-c="' + esc(p.color || "#333") + '">' +
      '<div class="ico">' + esc(p.icon) + "</div><h3>" + esc(p.name) + (p.status === "soon" ? ' <span class="badge-k">' + t.soon + "</span>" : "") + "</h3>" +
      "<p>" + esc((p.tagline || {})[lang] || (p.tagline || {}).es) + "</p>" +
      (p.replaces ? '<div class="alt">' + t.alt + esc(p.replaces) + "</div>" : "") +
      (p.status === "available" ? price(p) : "") + '<div class="acts">' + acts + "</div></div>";
  }
  function render() {
    if (!cat) return;
    var byId = {};
    cat.products.forEach(function (p) { byId[p.id] = p; });
    var box = document.getElementById("sections");
    if (box) {
      box.innerHTML = cat.sections.map(function (s) {
        var items = cat.products.filter(function (p) { return p.section === s.id; });
        if (!items.length) return "";
        return '<section id="' + esc(s.id) + '"><div class="wrap"><div class="sec-head"><h2>' + esc(s.name[lang] || s.name.es) + '</h2><span class="muted">' +
          esc(s.desc[lang] || s.desc.es) + '</span></div><div class="cards">' + items.map(card).join("") + "</div></div></section>";
      }).join("");
    }
    var pk = document.getElementById("packs-cards");
    if (pk) {
      var t = T[lang];
      pk.innerHTML = cat.packs.map(function (k) {
        var launch = !!k.launch_price;
        var sum = k.products.reduce(function (a, x) { var q = byId[x] || {}; return a + ((launch ? (q.launch_price || q.price) : q.price) || 0); }, 0);
        var pr = k.launch_price || k.price;
        return '<div class="pcard"><div class="ico">' + k.products.map(function (x) { return esc((byId[x] || {}).icon); }).join("") + "</div><h3>" +
          esc(k.name[lang] || k.name.es) + "</h3><p>" + esc(k.tagline[lang] || k.tagline.es) + '</p><div class="alt">' +
          k.products.map(function (x) { return esc((byId[x] || {}).name); }).join(" + ") + "</div>" + price(k) +
          (sum > pr ? '<div class="save">' + t.save + eur(sum - pr) + "</div>" : "") +
          '<div class="acts">' + (safeUrl(k.buy) ? '<a class="btn" href="' + esc(k.buy) + '">' + t.buy + "</a>" : '<span class="badge-k">' + t.buysoon + "</span>") + "</div></div>";
      }).join("");
    }
    // Color de cada tarjeta por CSSOM (la CSP no permite atributos style).
    document.querySelectorAll(".pcard[data-c]").forEach(function (el) {
      var c = el.getAttribute("data-c");
      if (/^#[0-9a-fA-F]{3,8}$/.test(c)) el.style.setProperty("--c", c);
    });
    document.querySelectorAll("[data-dl]").forEach(function (a) {
      var parts = a.getAttribute("data-dl").split(".");
      var src = parts[0] === "panel" ? cat.panel : byId[parts[0]];
      var u = src && src.downloads && src.downloads[parts[1]];
      if (safeUrl(u)) a.href = u;
    });
    document.querySelectorAll("[data-buy-of]").forEach(function (a) {
      var p = byId[a.getAttribute("data-buy-of")];
      if (p && safeUrl(p.buy)) { a.href = p.buy; a.hidden = false; } else a.hidden = true;
    });
  }
  applyLang();
  var sel = document.getElementById("lang");
  if (sel) sel.addEventListener("change", function () { window.kitoraSetLang(this.value); });
  fetch("catalog.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (c) { cat = c; render(); }).catch(function () {});
})();
