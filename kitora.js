/* Kitora web: idioma (es/en) y tarjetas de programas y packs a partir de catalog.json (el mismo catálogo firmado que usan los programas). */
(function () {
  var KEY = "kitora.lang";
  function detect() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q === "es" || q === "en") { try { localStorage.setItem(KEY, q); } catch (e) {} return q; }
    try { var s = localStorage.getItem(KEY); if (s === "es" || s === "en") return s; } catch (e) {}
    return (navigator.language || "es").toLowerCase().indexOf("es") === 0 ? "es" : "en";
  }
  var lang = detect();
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-en]").forEach(function (el) {
      if (!el.hasAttribute("data-es")) el.setAttribute("data-es", el.innerHTML);
      el.innerHTML = el.getAttribute(lang === "en" ? "data-en" : "data-es");
    });
    document.querySelectorAll("[data-href-en]").forEach(function (a) {
      if (!a.hasAttribute("data-href-es")) a.setAttribute("data-href-es", a.getAttribute("href"));
      a.setAttribute("href", a.getAttribute(lang === "en" ? "data-href-en" : "data-href-es"));
    });
    /* título de la pestaña en el idioma elegido (<meta name="title-en">) */
    var te = document.querySelector('meta[name="title-en"]');
    if (te) {
      if (!document.documentElement.hasAttribute("data-title-es")) document.documentElement.setAttribute("data-title-es", document.title);
      document.title = lang === "en" ? te.getAttribute("content") : document.documentElement.getAttribute("data-title-es");
    }
    var sel = document.getElementById("lang");
    if (sel) sel.value = lang;
  }
  window.kitoraSetLang = function (l) {
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) {}
    applyLang();
    render();
    if (cat) reviews();
  };
  var T = {
    es: { linux_only: "Solo Linux", buy: "Comprar", soon: "Próximamente", more_coming: "Y mucho más: Kitora no para de crecer con programas nuevos.", alt: "Alternativa a ", more: "Ver más", free: "Probar gratis", save: "Ahorras ", pay: "Pago único · tuyo para siempre", launch: "Oferta de lanzamiento hasta el 31-ene", buysoon: "Compra disponible muy pronto",
      b_pick: "Marca los programas que quieres", b_your: "Tu pack", b_sep: "Por separado", b_save: "Ahorras ", b_buy_pack: "Comprar mi pack", b_buy_one: "Comprar ",
      b_standalone: "Se vende aparte · no incluido en el pack", b_free: "Gratis; no necesitas añadirlo al pack", b_unavailable: "Próximamente",
      b_one: "Añade otro programa y ahorras un {d} %", b_add_all: "Por {d} más añade {x}: todos por {p}",
      b_add_next: "Añade otro y el descuento sube al {d} %", b_have: "¿Ya tienes alguno de estos programas?", b_have_sub: "Márcalo: es una estimación; confirmaremos el descuento con tu compra anterior.",
      b_own: "Ya lo tengo", b_owned_all: "Ya tienes todo lo que has marcado.", b_up_title: "Tu precio estimado con lo que ya pagaste (estimación con los precios de hoy)",
      b_up_note: "Estimación; confirmaremos el descuento con tu compra anterior. Te mandamos un enlace de pago con ese descuento y una sola clave nueva para todos.", b_up_btn: "Pedir mi enlace con descuento",
      b_up_subject: "Crea tu pack: ya tengo {have}", b_up_body: "Hola:\n\nYa tengo {have} y quiero añadir {want}.\nCorreo con el que compré: \n\nGracias.",
      b_approx: "aprox.", b_key: "Una sola clave para todos tus programas", b_rule_n: "{n} programas: −{d} %", b_rule_more: "{n} o más: −{d} %",
      b_off: "−{d} %", gift_free: "🎁 Gratis con cualquier otra compra hasta el 31-ene", gift_plus: "🎁 + {x} gratis de regalo",
      gift_pack: "🎁 {x} va de regalo con cualquier compra hasta el 31-ene: no hace falta marcarlo.", gift_word: "Gratis", soon_line: "Próximamente: {x}.", b_calc: "Por separado {a} = {s} · con el −{d} % del pack: {p}" },
    en: { linux_only: "Linux only", buy: "Buy", soon: "Coming soon", more_coming: "And much more: Kitora keeps growing with new programs.", alt: "Alternative to ", more: "Learn more", free: "Try free", save: "Save ", pay: "One-time payment · yours forever", launch: "Launch offer until 31 Jan", buysoon: "Available to buy very soon",
      b_pick: "Tick the programs you want", b_your: "Your bundle", b_sep: "Separately", b_save: "You save ", b_buy_pack: "Buy my bundle", b_buy_one: "Buy ",
      b_standalone: "Sold separately · not included in the bundle", b_free: "Free; you do not need to add it to the bundle", b_unavailable: "Coming soon",
      b_one: "Add another program and save {d}%", b_add_all: "Add {x} for just {d} more: all of them for {p}",
      b_add_next: "Add another one and the discount goes up to {d}%", b_have: "Already own one of these programs?", b_have_sub: "Tick it: this is an estimate; we will confirm the discount with your previous purchase.",
      b_own: "I own it", b_owned_all: "You already own everything you ticked.", b_up_title: "Your estimated price after what you already paid (estimate at today's prices)",
      b_up_note: "Estimate; we will confirm the discount with your previous purchase. We send you a payment link with that discount and one new key for all of them.", b_up_btn: "Get my discounted link",
      b_up_subject: "Build your bundle: I already own {have}", b_up_body: "Hi,\n\nI already own {have} and want to add {want}.\nEmail I bought with: \n\nThanks.",
      b_approx: "approx.", b_key: "One single key for all your programs", b_rule_n: "{n} programs: −{d}%", b_rule_more: "{n} or more: −{d}%",
      b_off: "−{d}%", gift_free: "🎁 Free with any other purchase until 31 Jan", gift_plus: "🎁 + {x} free as a gift",
      gift_pack: "🎁 {x} comes free with any purchase until 31 Jan: no need to tick it.", gift_word: "Free", soon_line: "Coming soon: {x}.", b_calc: "Separately {a} = {s} · with the pack's −{d}%: {p}" }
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
  /* Oferta del catálogo (polar_oferta.py): solo mientras está puesta en Polar (on) y no ha pasado su fecha. */
  function offer() {
    var o = cat && cat.offer;
    if (!o || !o.on || !o.free || !(Date.now() < Date.parse(o.until))) return null;
    var f = (cat.products || []).filter(function (p) { return p.id === o.free; })[0];
    return f ? { o: o, free: f } : null;
  }
  function giftNote(p) {
    var of = offer(), t = T[lang];
    if (!of || p.status !== "available" || !p.price || !safeUrl(p.buy)) return "";   // sin enlace de compra aún no hay regalo que prometer
    var txt = p.id === of.free.id ? t.gift_free : fmt(t.gift_plus, { x: of.free.name });
    return '<div class="gift-k" style="margin:6px 0;font-weight:600;color:#ffd23f">' + esc(txt) + "</div>";
  }
  function offerBar() {
    var of = offer(), bar = document.getElementById("offer-bar");
    if (!of) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement("a");
      bar.id = "offer-bar";
      bar.setAttribute("style", "display:block;text-align:center;padding:10px 16px;background:#ffd23f;color:#14110f;font-weight:600;text-decoration:none;font-size:15px");
      document.body.insertBefore(bar, document.body.firstChild);
    }
    if (document.getElementById("crea-pack")) bar.removeAttribute("href");   // ya estás en «Crea tu pack»
    else bar.href = "crea-tu-pack.html" + (lang === "en" ? "?lang=en" : "");
    bar.textContent = (of.o.short || {})[lang] || (of.o.short || {}).es || "";
  }
  function rep(p) { var r = p.replaces_txt || {}; return r[lang] || r.es || p.replaces || ""; }
  function symbol(p) {
    if (!/^kit[a-z]+$/.test(p.id)) return esc(p.icon);
    return '<span class="kt-symbol" aria-hidden="true" data-symbol="' + esc(p.id) + '"></span>';
  }
  function card(p) {
    var t = T[lang];
    var acts = "";
    if (p.status === "available") {
      if (safeUrl(p.page)) acts += '<a class="btn ghost" href="' + esc(p.page) + '">' + t.more + "</a>";
      if (safeUrl(p.buy)) acts += '<a class="btn" href="' + esc(p.buy) + '">' + t.buy + "</a>" + (p.module && p.module.linux && !p.module.windows ? ' <span class="badge-k">' + t.linux_only + "</span>" : "");
      else if (p.price) acts += '<span class="badge-k">' + t.buysoon + "</span>";
      else if (p.id === "kitmomentos" || p.free) acts += '<span class="badge-k">' + t.gift_word + "</span>";
    }
    return '<div class="pcard ' + esc(p.status) + '" style="--c:' + esc(p.color || "#333") + '">' +
      '<div class="ico">' + symbol(p) + "</div><h3>" + esc(p.name) + (p.status === "soon" ? ' <span class="badge-k">' + t.soon + "</span>" : "") + "</h3>" +
      "<p>" + esc((p.tagline || {})[lang] || (p.tagline || {}).es) + "</p>" +
      (rep(p) ? '<div class="alt">' + t.alt + esc(rep(p)) + "</div>" : "") +
      (p.status === "available" ? price(p) + giftNote(p) : "") + '<div class="acts">' + acts + "</div></div>";
  }

  /* «Crea tu pack»: el cliente marca programas y el precio sale del pack de esa combinación en el catálogo firmado. */
  var picked = null, owned = {};
  function fmt(s, o) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return o[k] == null ? "" : o[k]; }); }
  function nowPrice(p) { return p.launch_price && p.launch_price < p.price ? p.launch_price : p.price; }
  /* Todos los programas de Kitora entran en el pack, de cualquier sección (también los que salgan). */
  function sellable() {
    var of = offer();   // con la oferta, el programa regalado no se marca: va gratis con cualquier compra
    // solo lo que ya se puede comprar: un programa sin enlace de compra (aún en pruebas) no entra en ningún pack
    // y solo los que aparecen en algún pack del catálogo: KitDocs y KitCourse se venden aparte y no entran en el configurador
    var inPack = {};
    (cat.packs || []).forEach(function (k) { k.products.forEach(function (id) { inPack[id] = true; }); });
    return cat.products.filter(function (p) { return p.status === "available" && p.price && safeUrl(p.buy) && inPack[p.id] && !(of && p.id === of.free.id); });
  }
  /* Descuento de un pack de n programas: el de su tramo o, por encima del último, el último («5 o más»). */
  function discTiers() {
    var d = (cat.bundle || {}).discount || {};
    return Object.keys(d).map(Number).filter(function (n) { return n > 1 && d[n]; }).sort(function (a, b) { return a - b; })
      .map(function (n) { return [n, d[n]]; });
  }
  function discFor(n) {
    var out = 0;
    discTiers().forEach(function (t) { if (n >= t[0]) out = t[1]; });
    return n > 1 ? out : 0;
  }
  function packFor(ids) {
    var key = ids.slice().sort().join(",");
    return (cat.packs || []).filter(function (k) { return k.products.slice().sort().join(",") === key; })[0] || null;
  }
  function packPrice(k) { return k.launch_price || k.price; }
  function ruleText() {
    var t = T[lang], tiers = discTiers();
    return tiers.map(function (x, i) {
      return fmt(i === tiers.length - 1 && tiers.length > 1 ? t.b_rule_more : t.b_rule_n, { n: x[0], d: x[1] });
    }).join(" · ");
  }
  function names(list) { return list.map(function (p) { return p.name; }).join(" + "); }
  function syncUrl() {
    if (!document.getElementById("crea-pack") || !history.replaceState) return;
    var q = new URLSearchParams(location.search);
    var ids = Object.keys(picked).filter(function (k) { return picked[k]; });
    if (ids.length) q.set("p", ids.join(",")); else q.delete("p");
    var own = Object.keys(owned).filter(function (k) { return owned[k]; });
    if (own.length) q.set("own", own.join(",")); else q.delete("own");
    var s = q.toString();
    history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + location.hash);
  }
  /* Hasta que los packs existen en Polar (bundle.ready), se enseñan los packs de antes. */
  function bundleReady() { return !!(cat && cat.bundle && cat.bundle.ready); }
  function builder(byId) {
    var box = document.getElementById("crea-pack");
    if (!box) return;
    var t = T[lang], prods = sellable();
    if (picked === null) {
      picked = {};
      var q = (new URLSearchParams(location.search).get("p") || "").split(",");
      prods.forEach(function (p) { picked[p.id] = q.indexOf(p.id) >= 0; });
      (new URLSearchParams(location.search).get("own") || "").split(",").forEach(function (x) { if (byId[x]) { owned[x] = true; picked[x] = false; } });
      if (!q.some(function (x) { return !!byId[x]; }) && box.hasAttribute("data-default")) {
        box.getAttribute("data-default").split(",").forEach(function (x) { if (byId[x]) picked[x] = true; });
      }
    }
    var rows = prods.map(function (p) {
      var on = !!picked[p.id] && !owned[p.id], own = !!owned[p.id];
      var np = nowPrice(p);
      return '<label class="b-item' + (on ? " on" : "") + (own ? " own" : "") + '" style="--c:' + esc(p.color || "#333") + '">' +
        '<input type="checkbox" data-pick="' + esc(p.id) + '"' + (on ? " checked" : "") + (own ? " disabled" : "") + ">" +
        '<span class="b-ico">' + esc(p.icon) + '</span><span class="b-txt"><b>' + esc(p.name) + "</b><span>" +
        esc((p.tagline || {})[lang] || (p.tagline || {}).es) + '</span></span><span class="b-pr">' +
        (own ? '<span class="badge-k">✓ ' + t.b_own + "</span>" : eur(np) + (np < p.price ? "<s>" + eur(p.price) + "</s>" : "")) + "</span></label>";
    }).join("");
    /* Mostrar el catálogo completo sin alterar elegibilidad, cálculo ni selección de packs. */
    var listed = {};
    prods.forEach(function (p) { listed[p.id] = true; });
    var activeOffer = offer();
    if (activeOffer) listed[activeOffer.free.id] = true;
    (cat.products || []).forEach(function (p) {
      if (p.status !== "available") return; // omite marcadores de catálogo que aún no son programas
      if (listed[p.id]) return;

      var label = p.price ? t.b_standalone : t.b_free;
      rows += '<div class="b-item b-item--info" aria-disabled="true" style="--c:' + esc(p.color || "#333") + '">' +
        '<span class="b-ico" aria-hidden="true">' + esc(p.icon) + '</span><span class="b-txt"><b>' + esc(p.name) + "</b><span>" +
        esc((p.tagline || {})[lang] || (p.tagline || {}).es) + '</span><span class="b-note">' + esc(label) + '</span></span><span class="b-pr">' +
        (p.price ? eur(nowPrice(p)) : "") + '</span></div>';
    });
    var have = prods.filter(function (p) { return owned[p.id]; });
    var want = prods.filter(function (p) { return picked[p.id] && !owned[p.id]; });
    var sep = want.reduce(function (a, p) { return a + nowPrice(p); }, 0);
    var sum = "", cta = "", hint = "";
    if (!want.length) {
      sum = '<div class="b-empty muted">' + (have.length && prods.some(function (p) { return picked[p.id]; }) ? t.b_owned_all : t.b_pick) + "</div>";
    } else if (have.length) {
      /* ya tiene alguno: el pack de todo lo que tendrá, menos lo que pagó (estimado con los precios de hoy) */
      var all = have.concat(want), k = all.length > 1 ? packFor(all.map(function (p) { return p.id; })) : null;
      var full = k ? packPrice(k) : sep + have.reduce(function (a, p) { return a + nowPrice(p); }, 0);
      var paid = have.reduce(function (a, p) { return a + nowPrice(p); }, 0);
      /* nunca por debajo de lo que costarían los que faltan con el descuento del pack: evita «0 € aprox.» */
      var allSep = sep + paid, share = allSep ? Math.round(full * sep / allSep) : sep;
      var est = Math.max(full - paid, share);
      sum = '<div class="b-names">' + esc(names(want)) + '</div><div class="b-price">' + eur(est) + (est < sep ? "<s>" + eur(sep) + "</s>" : "") +
        ' <span class="b-approx muted small">' + t.b_approx + "</span></div>" +
        (est < sep ? '<div class="save">' + t.b_save + eur(sep - est) + "</div>" : "") +
        '<div class="muted small">' + t.b_up_title + ". " + t.b_up_note + "</div>";
      var subj = fmt(t.b_up_subject, { have: names(have) });
      var body = fmt(t.b_up_body, { have: names(have), want: names(want) });
      cta = '<a class="btn b-cta" href="mailto:' + esc(cat.support_email || "") + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body) + '">' + t.b_up_btn + "</a>";
    } else if (want.length === 1) {
      var one = want[0];
      sum = '<div class="b-names">' + esc(one.name) + "</div>" + price(one);
      cta = safeUrl(one.buy) ? '<a class="btn b-cta" href="' + esc(one.buy) + '">' + t.b_buy_one + esc(one.name) + "</a>" : '<span class="badge-k">' + t.buysoon + "</span>";
      hint = fmt(t.b_one, { d: discFor(2) });
    } else {
      var pk = packFor(want.map(function (p) { return p.id; }));
      var pr = pk ? packPrice(pk) : sep;
      var off = sep ? Math.round(100 * (sep - pr) / sep) : 0;
      if (pk && pk.discount_pct) off = pk.discount_pct;
      var calc = pr < sep ? '<div class="muted small" style="margin:4px 0">' + esc(fmt(t.b_calc, { a: want.map(function (p) { return eur(nowPrice(p)); }).join(" + "), s: eur(sep), d: off, p: eur(pr) })) + "</div>" : "";
      sum = '<div class="b-names">' + esc(names(want)) + "</div>" + calc + '<div class="b-price">' + eur(pr) + (pr < sep ? "<s>" + eur(sep) + "</s>" : "") +
        (off ? ' <span class="b-off">' + fmt(t.b_off, { d: off }) + "</span>" : "") + "</div>" +
        (pr < sep ? '<div class="save">' + t.b_save + eur(sep - pr) + "</div>" : "") +
        '<div class="muted small"><span class="offer-k">' + t.launch + "</span> · " + t.pay + "</div>";
      cta = pk && safeUrl(pk.buy) ? '<a class="btn b-cta" href="' + esc(pk.buy) + '">' + t.b_buy_pack + " · " + eur(pr) + "</a>" : '<span class="badge-k">' + t.buysoon + "</span>";
    }
    /* empujoncito: con uno menos que todos, enseña lo que cuesta llevarse todos */
    if (!have.length && want.length >= 1 && want.length === prods.length - 1) {
      var miss = prods.filter(function (p) { return !picked[p.id]; })[0];
      var allPk = packFor(prods.map(function (p) { return p.id; }));
      var cur = want.length === 1 ? nowPrice(want[0]) : (packFor(want.map(function (p) { return p.id; })) ? packPrice(packFor(want.map(function (p) { return p.id; }))) : sep);
      if (miss && allPk) {
        var diff = packPrice(allPk) - cur;
        hint = '<button type="button" class="link-k" data-add="' + esc(miss.id) + '">' + fmt(t.b_add_all, { x: miss.name, p: eur(packPrice(allPk)), d: eur(Math.max(0, diff)) }) + "</button>";
      }
    } else if (!have.length && want.length >= 2 && want.length < prods.length - 1) {
      var nd = discFor(want.length + 1);
      if (nd > discFor(want.length)) hint = fmt(t.b_add_next, { d: nd });
    } else if (!have.length && want.length === 1) {
      var d2 = discFor(2);
      if (d2) hint = fmt(t.b_add_next, { d: d2 });
    }
    var owns = prods.map(function (p) {
      return '<label class="b-own"><input type="checkbox" data-own="' + esc(p.id) + '"' + (owned[p.id] ? " checked" : "") + "> " + esc(p.name) + "</label>";
    }).join("");
    var of = offer();
    if (of && want.length) sum += '<div class="gift-k" style="margin:6px 0;font-weight:600;color:#ffd23f">' + esc(fmt(t.gift_plus, { x: of.free.name })) + "</div>";
    /* el programa regalado sale en la lista ya marcado y sin poder quitarlo: se ve que va incluido gratis */
    if (of) rows += '<label class="b-item on own" style="--c:' + esc(of.free.color || "#ffd23f") + ';opacity:1">' +
      '<input type="checkbox" checked disabled><span class="b-ico">' + esc(of.free.icon) + '</span><span class="b-txt"><b>' + esc(of.free.name) +
      ' 🎁</b><span>' + esc(fmt(t.gift_pack, { x: of.free.name })) + '</span></span><span class="b-pr" style="color:#ffd23f">' + t.gift_word +
      (nowPrice(of.free) ? "<s>" + eur(nowPrice(of.free)) + "</s>" : "") + "</span></label>";
    box.innerHTML = '<div class="b-grid"><div class="b-list">' + rows + "</div>" +
      '<aside class="b-sum"><div class="b-head">' + t.b_your + '</div><div class="b-rule muted small">' + esc(ruleText()) + "</div>" + sum +
      (hint ? '<div class="b-hint">' + hint + "</div>" : "") + '<div class="b-acts">' + cta + "</div>" +
      '<div class="muted small">🔑 ' + t.b_key + "</div>" +
      "<details" + (have.length ? " open" : "") + '><summary>' + t.b_have + '</summary><p class="small">' + t.b_have_sub + '</p><div class="b-owns">' + owns + "</div></details></aside></div>";
    box.onchange = function (e) {
      var el = e.target;
      if (el.hasAttribute("data-pick")) picked[el.getAttribute("data-pick")] = el.checked;
      else if (el.hasAttribute("data-own")) { owned[el.getAttribute("data-own")] = el.checked; if (el.checked) picked[el.getAttribute("data-own")] = false; }
      else return;
      syncUrl(); builder(byId);
    };
    box.onclick = function (e) {
      var b = e.target.closest ? e.target.closest("[data-add]") : null;
      if (!b) return;
      picked[b.getAttribute("data-add")] = true; syncUrl(); builder(byId);
    };
  }
  function render() {
    if (!cat) return;
    offerBar();
    var byId = {};
    cat.products.forEach(function (p) { byId[p.id] = p; });
    var links = document.getElementById("program-links");
    if (links) {
      links.innerHTML = cat.products.filter(function (p) {
        return p.status === "available" && safeUrl(p.page);
      }).map(function (p) {
        return '<a class="kt-tile" style="--c:var(--kt-p-' + esc(p.id) + ',var(--kt-cyan))" href="' +
          esc(p.page) + '">' + symbol(p) + esc(p.name) + '</a>';
      }).join("");
      links.parentElement.hidden = !links.children.length;
    }
    var box = document.getElementById("sections");
    if (box) {
      box.innerHTML = cat.sections.map(function (s) {
        var items = cat.products.filter(function (p) { return p.section === s.id && p.status !== "soon"; });
        if (!items.length) return "";
        return '<section id="' + esc(s.id) + '"><div class="wrap"><div class="sec-head"><h2>' + esc(s.name[lang] || s.name.es) + '</h2><span class="muted">' +
          esc(s.desc[lang] || s.desc.es) + '</span></div><div class="cards">' + items.map(card).join("") + "</div></div></section>";
      }).join("");
      /* «Próximamente» enseña solo algunas categorías: que nadie piense que Kitora se queda ahí */
      /* lo que está por llegar va en una sola línea discreta (solo categorías, nunca nombres de programas) */
      var soonSecs = cat.sections.filter(function (s) { return cat.products.some(function (p) { return p.section === s.id && p.status === "soon"; }) && !cat.products.some(function (p) { return p.section === s.id && p.status === "available"; }); })
        .map(function (s) { return s.name[lang] || s.name.es; });
      box.innerHTML += '<section class="more-coming" style="padding-top:0;padding-bottom:0"><div class="wrap"><p class="muted" style="margin:0">✨ ' +
        (soonSecs.length ? esc(fmt(T[lang].soon_line, { x: soonSecs.join(" · ") })) + " " : "") + T[lang].more_coming + "</p></div></section>";
      /* Novedades: las 4 últimas del catálogo firmado (las mismas que ve el cliente en el panel) */
      var nb = document.getElementById("news-cards"), ns = document.getElementById("novedades");
      if (nb && ns) {
        var items = (cat.news || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 4);
        ns.hidden = !items.length;
        nb.innerHTML = items.map(function (n) {
          var p = n.product && byId[n.product];
          var link = p && safeUrl(p.page) ? '<div class="acts"><a class="btn ghost" href="' + esc(p.page) + '">' + T[lang].more + "</a></div>" : "";
          return '<div class="pcard"><div class="muted small">' + esc(n.date) + (p ? " · " + esc(p.icon) + " " + esc(p.name) : "") + "</div><h3>" +
            esc((n.title || {})[lang] || (n.title || {}).es) + "</h3><p>" + esc(((n.body || {})[lang]) || (n.body || {}).es || "") + "</p>" + link + "</div>";
        }).join("");
      }
      /* el menú no enlaza a secciones que aún no tienen programas */
      document.querySelectorAll('nav a[href^="#"]').forEach(function (l) {
        var id = l.getAttribute("href").slice(1);
        if (cat.sections.some(function (s) { return s.id === id; })) l.hidden = !document.getElementById(id);
      });
    }
    var pk = document.getElementById("packs-cards");
    if (pk) {
      var t = T[lang];
      pk.innerHTML = cat.packs.filter(function (k) { return bundleReady() ? !k.combo : !!safeUrl(k.buy); }).map(function (k) {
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
    /* Textos fijos de la oferta (p. ej. en la ficha del programa regalado): data-offer="on" solo mientras dura, "off" el resto del tiempo */
    var ofOn = !!offer();
    document.querySelectorAll("[data-offer]").forEach(function (el) { el.hidden = (el.getAttribute("data-offer") === "on") !== ofOn; });
    var on = bundleReady();
    document.querySelectorAll("[data-bundle]").forEach(function (el) { el.hidden = (el.getAttribute("data-bundle") === "on") !== on; });
    if (!on && document.body.hasAttribute("data-bundle-page")) { location.replace("index.html" + (lang === "en" ? "?lang=en" : "") + "#packs"); return; }
    if (on) builder(byId);
    document.querySelectorAll("[data-bundle-rule]").forEach(function (el) { el.textContent = ruleText(); });
    document.querySelectorAll("[data-dl]").forEach(function (a) {
      var parts = a.getAttribute("data-dl").split(".");
      var src = parts[0] === "panel" ? cat.panel : byId[parts[0]];
      var u = src && src.downloads && src.downloads[parts[1]];
      if (safeUrl(u)) a.href = u;
      else if (src && a.getAttribute("href") === "#") {
        // este sistema aún no tiene instalador (p. ej. Windows mientras no se compila): se dice, no se deja un botón muerto
        a.classList.add("dl-soon");
        a.setAttribute("aria-disabled", "true");
        a.removeAttribute("href");
        var sp = a.querySelector("span");
        if (sp) sp.textContent = T[lang].soon;
      }
    });
    document.querySelectorAll("[data-buy-of]").forEach(function (a) {
      var p = byId[a.getAttribute("data-buy-of")];
      if (p && safeUrl(p.buy)) { a.href = p.buy; a.style.display = ""; } else a.style.display = "none";
    });
    /* Ficha de cada programa: el recuadro de precio dice lo mismo que la portada (regalo de la oferta, o «compra muy pronto»
       si aún no tiene enlace de compra; entonces tampoco se ofrece meterlo en un pack). */
    var ofp = offer();
    document.querySelectorAll(".plan.main").forEach(function (box) {
      var a = box.querySelector("[data-buy-of]"), p = a && byId[a.getAttribute("data-buy-of")];
      if (!p) return;
      var amount = box.querySelector(".amount"), extra = box.querySelector(".plan-extra-k");
      // el precio sale siempre del catálogo firmado: así coincide con la portada, el pack y Polar
      if (amount && p.price) amount.innerHTML = p.launch_price && p.launch_price < p.price ? eur(p.launch_price) + " <s>" + eur(p.price) + "</s>" : eur(p.price);
      if (extra) extra.remove();
      var packLine = box.querySelector('a[href*="crea-tu-pack.html"]');
      packLine = packLine && packLine.closest("p");
      var html = "";
      if (!safeUrl(p.buy)) html = '<span class="badge-k">' + T[lang].buysoon + "</span>";
      else if (ofp && p.id !== ofp.free.id) html = giftNote(p);
      if (packLine && !packLine.hasAttribute("data-offer")) packLine.hidden = !safeUrl(p.buy);
      if (html && amount) {
        var d = document.createElement("div");
        d.className = "plan-extra-k";
        d.innerHTML = html;
        amount.insertAdjacentElement("afterend", d);
      }
    });
  }

  /* Opiniones: solo las aprobadas de compradores reales, que llegan dentro del catálogo FIRMADO (catalog.json → reviews).
     Sin opiniones se enseña un aviso, nunca nada inventado. <section data-reviews="programa"> (vacío = todas). */
  var RV = {
    es: { title: "Lo que opinan quienes usan Kitora", rated: "Valorado {a}/5 por {n} usuarios", rated1: "Valorado {a}/5 por 1 usuario",
      empty_t: "Aún no hay opiniones", empty: "Kitora acaba de estrenarse. Aquí verás lo que opinan quienes ya lo usan: siempre opiniones reales de compradores, revisadas antes de publicarse. Nunca inventadas.",
      how: "¿Ya lo usas? Escribe tu opinión desde la app Kitora, en «Comunidad».", verified: "Compra verificada", reply: "Respuesta de Kitora", prev: "Anterior", next: "Siguiente", more: "Leer entera", less: "Ver menos" },
    en: { title: "What people who use Kitora say", rated: "Rated {a}/5 by {n} users", rated1: "Rated {a}/5 by 1 user",
      empty_t: "No reviews yet", empty: "Kitora has just launched. Here you will see what people who use it think: always real reviews from buyers, checked before they are published. Never made up.",
      how: "Already using it? Write your review from the Kitora app, in “Community”.", verified: "Verified purchase", reply: "Reply from Kitora", prev: "Previous", next: "Next", more: "Read all", less: "Show less" }
  };
  function stars(n) {
    var r = Math.round(n * 2) / 2, h = "";
    for (var i = 1; i <= 5; i++) h += '<span class="' + (i <= r ? "on" : i - 0.5 === r ? "half" : "") + '">★</span>';
    return '<span class="rv-stars" aria-label="' + n + '/5">' + h + "</span>";
  }
  function n1(v) { return v.toLocaleString(lang === "es" ? "es-ES" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function reviews() {
    var byId = {};
    (cat.products || []).forEach(function (p) { byId[p.id] = p; });
    var all = (cat.reviews || []).filter(function (r) { return r && typeof r.text === "string" && r.stars >= 1 && r.stars <= 5; })
      .sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var t = RV[lang];
    document.querySelectorAll("[data-reviews]").forEach(function (sec) {
      var only = sec.getAttribute("data-reviews");
      var list = only ? all.filter(function (r) { return r.product === only; }) : all;
      var box = sec.querySelector(".rv-box");
      if (!box) return;
      if (!list.length) {
        box.innerHTML = '<div class="rv-empty"><div class="rv-empty-ic">💬</div><div><h3>' + t.empty_t + "</h3><p>" + t.empty + '</p><p class="rv-how">' + t.how + "</p></div></div>";
        return;
      }
      var avg = list.reduce(function (s, r) { return s + r.stars; }, 0) / list.length;
      var head = '<div class="rv-score"><span class="rv-avg">' + n1(avg) + "</span><div>" + stars(avg) + "<div>" +
        (list.length === 1 ? t.rated1.replace("{a}", n1(avg)) : t.rated.replace("{a}", n1(avg)).replace("{n}", list.length)) + "</div></div></div>";
      var cards = list.map(function (r) {
        var p = byId[r.product];
        var d = new Date(r.date + "T12:00:00");
        var date = isNaN(d) ? esc(r.date) : d.toLocaleDateString(lang === "es" ? "es-ES" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
        var long = r.text.length > 180;
        return '<article class="rv-card"' + (p ? ' style="--c:' + esc(p.color) + '"' : "") + '><div class="rv-top"><span class="rv-av">' + esc((r.name || "?").trim().charAt(0).toUpperCase()) +
          '</span><div><b>' + esc(r.name) + "</b><div>" + stars(r.stars) + "</div></div>" + (p && !only ? '<span class="rv-prod">' + esc(p.icon) + " " + esc(p.name) + "</span>" : "") +
          '</div><p class="rv-text' + (long ? " cut" : "") + '">' + esc(r.text) + "</p>" + (long ? '<button class="link-k rv-more" type="button">' + t.more + "</button>" : "") +
          (r.reply ? '<div class="rv-reply"><b>K · ' + t.reply + "</b><p>" + esc(r.reply) + "</p></div>" : "") +
          '<div class="rv-meta">✓ ' + t.verified + " · " + date + "</div></article>";
      }).join("");
      var nav = list.length > 2 ? '<button class="rv-nav prev" type="button" aria-label="' + t.prev + '">‹</button><button class="rv-nav next" type="button" aria-label="' + t.next + '">›</button>' : "";
      box.innerHTML = head + '<div class="rv-wrap">' + nav + '<div class="rv-track">' + cards + "</div></div>";
      var track = box.querySelector(".rv-track");
      box.querySelectorAll(".rv-nav").forEach(function (b) {
        b.onclick = function () { track.scrollBy({ left: (b.classList.contains("next") ? 1 : -1) * track.clientWidth * 0.9, behavior: "smooth" }); };
      });
      box.querySelectorAll(".rv-more").forEach(function (b) {
        b.onclick = function () { var p = b.previousElementSibling; p.classList.toggle("cut"); b.textContent = p.classList.contains("cut") ? t.more : t.less; };
      });
    });
  }
  applyLang();
  fetch("catalog.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (c) { cat = c; reviews(); render(); }).catch(function () {});
})();
