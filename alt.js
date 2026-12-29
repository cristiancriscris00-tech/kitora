/* Kitora: precios desde catalog.json (firmado) en las páginas de alternativas y calculadora de ahorro. Sin dependencias. */
(function () {
  "use strict";
  var lang = document.documentElement.lang === "en" ? "en" : "es";
  var root = document.body.getAttribute("data-root") || "";
  var T = {
    es: { pay: "Pago único · tuyo para siempre", launch: "Oferta de lanzamiento hasta el 31-ene", gift_free: "🎁 Gratis con cualquier otra compra hasta el 31-ene", gift_plus: "🎁 + {x} gratis de regalo" },
    en: { pay: "One-time payment · yours forever", launch: "Launch offer until 31 Jan", gift_free: "🎁 Free with any other purchase until 31 Jan", gift_plus: "🎁 + {x} free as a gift" }
  }[lang];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function safeUrl(u) { return /^https:\/\//.test(u || "") ? u : ""; }
  function num(v, dec) {
    var s = (Math.round(v * 100) / 100).toFixed(dec);
    var parts = s.split(".");
    var sep = lang === "en" ? "," : ".";
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, sep);
    return parts.join(lang === "en" ? "." : ",");
  }
  function money(v) {
    var dec = Math.round(v) === Math.round(v * 100) / 100 ? 0 : 2;
    return lang === "en" ? "€" + num(v, dec) : num(v, dec) + " €";
  }
  function eff(p) { return p.launch_price && p.launch_price < p.price ? p.launch_price : p.price; }
  function priceHtml(p, plain) {
    if (!p || !p.price) return "";
    var h = p.launch_price && p.launch_price < p.price
      ? '<span class="price">' + money(p.launch_price) + "<s>" + money(p.price) + "</s></span>" + (plain ? "" : ' <span class="offer">' + T.launch + "</span>")
      : '<span class="price">' + money(p.price) + "</span>";
    return plain ? h : h + '<div class="muted small">' + T.pay + "</div>";
  }
  try {
    document.querySelectorAll("[data-setlang]").forEach(function (a) {
      a.addEventListener("click", function () { try { localStorage.setItem("kitora.lang", a.getAttribute("data-setlang")); } catch (e) {} });
    });
  } catch (e) {}

  var byId = {}, cat = null;

  /* Oferta del catálogo (la misma regla que la portada): solo mientras está puesta en Polar (on) y no ha pasado su fecha. */
  function offer() {
    var o = cat && cat.offer;
    if (!o || !o.on || !o.free || !(Date.now() < Date.parse(o.until)) || !byId[o.free]) return null;
    return { o: o, free: byId[o.free] };
  }
  function giftHtml(p) {
    var of = offer();
    if (!of || !safeUrl(p.buy)) return "";
    var txt = p.id === of.free.id ? T.gift_free : T.gift_plus.replace("{x}", of.free.name);
    return '<div class="gift-k" style="margin:6px 0;font-weight:600;color:#ffd23f">' + esc(txt) + "</div>";
  }

  function fill() {
    document.querySelectorAll("[data-price-of]").forEach(function (el) {
      var p = byId[el.getAttribute("data-price-of")];
      if (p && p.status === "available" && p.price) el.innerHTML = priceHtml(p, el.hasAttribute("data-plain")) + (el.hasAttribute("data-plain") ? "" : giftHtml(p));
    });
    document.querySelectorAll("[data-buy-of]").forEach(function (a) {
      var p = byId[a.getAttribute("data-buy-of")];
      if (p && safeUrl(p.buy)) a.href = p.buy;
    });
  }

  /* Coste mínimo en Kitora para cubrir un conjunto de programas: un pack («Crea tu pack» o el de todos) + sueltos.
     Hay un pack para cada combinación, así que nunca compensa juntar dos packs. */
  function bestCost(ids) {
    var best = { cost: 0, packs: [], singles: [] };
    ids.forEach(function (x) { best.cost += eff(byId[x]); best.singles.push(byId[x]); });
    (cat.packs || []).forEach(function (k) {
      var pr = k.launch_price || k.price;
      if (!pr || !k.products || !k.products.some(function (x) { return ids.indexOf(x) >= 0; })) return;
      if (!(cat.bundle && cat.bundle.ready) && !safeUrl(k.buy)) return;   // packs que aún no se pueden comprar
      var cost = pr, singles = [];
      ids.forEach(function (x) { if (k.products.indexOf(x) < 0) { cost += eff(byId[x]); singles.push(byId[x]); } });
      var parts = 1 + singles.length, bestParts = best.packs.length + best.singles.length;
      if (cost < best.cost - 0.001 || (Math.abs(cost - best.cost) < 0.001 && parts < bestParts))
        best = { cost: cost, packs: [k], singles: singles };
    });
    return best;
  }

  var NAMES = { kitclips: "KitClips", kitaudio: "KitAudio", kitrec: "KitRec", kitthumb: "KitThumb" };
  function prettyId(m) { return (byId[m] && byId[m].name) || NAMES[m] || m; }

  function calc() {
    var box = document.getElementById("calc");
    if (!box) return;
    var L = {};
    try { L = JSON.parse(box.getAttribute("data-i18n")); } catch (e) {}
    var subs = box.querySelectorAll(".sub");
    var q = new URLSearchParams(location.search).get("s");
    if (q && box.querySelector('[data-sub="' + q.replace(/[^a-z]/g, "") + '"]')) {
      subs.forEach(function (s) { s.querySelector(".on").checked = s.getAttribute("data-sub") === q; });
    }
    function $(id) { return document.getElementById(id); }
    function run() {
      var monthly = 0, other = 0, ids = [], missing = [];
      subs.forEach(function (s) {
        if (!s.querySelector(".on").checked) return;
        var v = parseFloat(String(s.querySelector(".price").value).replace(",", "."));
        if (!(v > 0) || v > 10000) v = 0;
        var pid = s.getAttribute("data-product");
        if (!pid) { other += v; return; }   /* «Otra suscripción»: ningún programa la sustituye, no entra en el ahorro */
        monthly += v;
        var p = byId[pid];
        if (p && p.status === "available" && p.price) { if (ids.indexOf(pid) < 0) ids.push(pid); }
        else if (missing.indexOf(pid) < 0) missing.push(pid);
      });
      var otherNote = other > 0 ? (lang === "en" ? "“Other subscription” is not counted: no Kitora program replaces it." : "«Otra suscripción» no se cuenta: ningún programa de Kitora la sustituye.") : "";
      var gift = null, of0 = cat && offer();   /* KitThumb va de regalo con cualquier otra compra: no se cobra */
      if (of0 && ids.indexOf(of0.free.id) >= 0 && ids.length > 1) { gift = of0.free; ids = ids.filter(function (x) { return x !== gift.id; }); }
      if (!monthly || (cat && !ids.length)) {
        ["c-month", "c-kitora", "c-y1", "c-y3", "c-pay"].forEach(function (k) { $(k).textContent = "—"; });
        $("c-what").textContent = ""; $("c-buy").style.display = "none";
        if (monthly) $("c-month").textContent = money(monthly);
        $("c-note").textContent = !monthly ? (otherNote || L.pick || "") : missing.map(function (m) { return prettyId(m) + " " + (L.not_yet || ""); }).join(" · ");
        return;
      }
      var b = cat ? bestCost(ids) : { cost: 0, packs: [], singles: [] };
      $("c-month").textContent = money(monthly);
      $("c-kitora").textContent = cat ? money(b.cost) : "…";
      var names = b.packs.map(function (k) { return k.name[lang] || k.name.es; }).concat(b.singles.map(function (p) { return p.name; }));
      if (gift) names.push(gift.name + " " + (lang === "en" ? "(free gift)" : "(regalo)"));
      $("c-what").textContent = names.length ? (L.includes || "") + ": " + names.join(" + ") : "";
      $("c-y1").textContent = money(Math.max(0, monthly * 12 - b.cost));
      $("c-y3").textContent = money(Math.max(0, monthly * 36 - b.cost));
      var months = b.cost / monthly;
      $("c-pay").textContent = months < 1 ? (L.lt1 || "<1") : num(months, months < 10 ? 1 : 0) + " " + (L.months || "");
      $("c-note").textContent = missing.map(function (m) { return prettyId(m) + " " + (L.not_yet || ""); }).concat(otherNote ? [otherNote] : []).join(" · ");
      var buy = "";
      if (b.packs.length === 1 && !b.singles.length) buy = safeUrl(b.packs[0].buy);
      else if (!b.packs.length && b.singles.length === 1) buy = safeUrl(b.singles[0].buy);
      var btn = $("c-buy");
      if (buy) { btn.href = buy; btn.style.display = ""; }
      else if (ids.length) { btn.href = cat.bundle && cat.bundle.ready ? root + "crea-tu-pack.html?" + (lang === "en" ? "lang=en&" : "") + "p=" + ids.join(",") : root + "index.html#packs"; btn.style.display = ""; }
      else btn.style.display = "none";
    }
    box.addEventListener("input", run);
    box.addEventListener("change", run);
    run();
    box._run = run;
  }

  calc();
  fetch(root + "catalog.json", { cache: "no-cache" })
    .then(function (r) { return r.json(); })
    .then(function (c) {
      cat = c;
      (c.products || []).forEach(function (p) { byId[p.id] = p; });
      fill();
      var box = document.getElementById("calc");
      if (box && box._run) box._run();
    })
    .catch(function () {});
})();
