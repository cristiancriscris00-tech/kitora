/* Kitora: idioma (es/en) y enlaces de compra. Sin dependencias ni datos de terceros. */
(function () {
  var BUY_URL = "https://buy.polar.sh/polar_cl_mRewZu8PcBQ4SB1fHW4A4pyrwxzeyLnPCAGHD2EcMsq";
  var KEY = "kitora.lang";
  var html = document.documentElement;

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function prefersSpanish() {
    var ls = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < ls.length; i++) {
      if (/^(es|ca|gl|eu)\b/i.test(ls[i] || "")) return true;
    }
    return false;
  }

  // Solo las páginas en español con versión inglesa (data-en) redirigen, y solo la primera vez.
  var en = html.getAttribute("data-en");
  var choice = saved();
  if (en && !choice && !prefersSpanish()) {
    location.replace(en + location.hash);
    return;
  }

  function ready() {
    var buy = document.querySelectorAll("[data-buy]");
    for (var i = 0; i < buy.length; i++) buy[i].href = BUY_URL;
    var sw = document.querySelectorAll("[data-lang]");
    for (var j = 0; j < sw.length; j++) {
      sw[j].addEventListener("click", function () {
        try { localStorage.setItem(KEY, this.getAttribute("data-lang")); } catch (e) { /* sin almacenamiento */ }
      });
    }
    // Enlaces externos en pestaña nueva: sin acceso a esta página.
    var ext = document.querySelectorAll('a[target="_blank"]');
    for (var k = 0; k < ext.length; k++) ext[k].rel = "noopener noreferrer";
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
