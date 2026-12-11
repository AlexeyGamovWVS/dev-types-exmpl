(function () {
  "use strict";

  var CONFIG = {
    fixed: {
      title: "FIXED · 1120 px",
      note: "размеры не меняются",
      points: []
    },
    fluid: {
      title: "FLUID",
      note: "%, vw · без медиазапросов",
      points: []
    },
    adaptive: {
      title: "ADAPTIVE",
      note: "px + брейкпоинты",
      points: [
        { min: 1025, label: "DESKTOP" },
        { min: 769, label: "TABLET" },
        { min: 481, label: "MOBILE" },
        { min: 0, label: "SMALL" }
      ]
    },
    responsive: {
      title: "RESPONSIVE",
      note: "grid + clamp + media",
      points: [
        { min: 901, label: "DESKTOP" },
        { min: 601, label: "STACK" },
        { min: 0, label: "NARROW" }
      ]
    }
  };

  var root = document.documentElement;
  var body = document.body;
  var mode = body.dataset.mode || "fixed";
  var conf = CONFIG[mode] || CONFIG.fixed;

  // Только внутри HUD: атрибут data-mode есть и у <body>, и у строки режима.
  var hud = document.querySelector(".hud");
  var nodes = {
    w: hud ? hud.querySelector("[data-w]") : null,
    h: hud ? hud.querySelector("[data-h]") : null,
    doc: hud ? hud.querySelector("[data-doc]") : null,
    mode: hud ? hud.querySelector("[data-mode]") : null,
    fill: hud ? hud.querySelector("[data-fill]") : null
  };

  function pointLabel(width) {
    for (var i = 0; i < conf.points.length; i++) {
      if (width >= conf.points[i].min) return conf.points[i].label;
    }
    return "";
  }

  var lastKey = "";

  function render() {
    var w = root.clientWidth;
    var h = window.innerHeight;
    var doc = root.scrollWidth;
    var key = w + "|" + h + "|" + doc;

    // Ничего не изменилось — не трогаем DOM.
    if (key === lastKey) return;
    lastKey = key;

    var overflow = doc - w > 1;

    if (nodes.w) nodes.w.textContent = w + " px";
    if (nodes.h) nodes.h.textContent = h + " px";
    if (nodes.doc) nodes.doc.textContent = doc + " px";

    if (nodes.mode) {
      var label = conf.points.length ? pointLabel(w) : "";
      nodes.mode.textContent = label ? conf.title + " · " + label : conf.title;
    }

    if (nodes.fill) {
      var ratio = doc > 0 ? Math.min(100, (w / doc) * 100) : 100;
      nodes.fill.style.width = ratio.toFixed(1) + "%";
    }

    body.classList.toggle("is-overflow", overflow);
  }

  render();
  window.addEventListener("resize", render);
  window.addEventListener("orientationchange", render);
  window.addEventListener("load", render);

  // Страховка: часть окружений (эмуляция метрик, панель разработчика)
  // меняет размер корня без события resize.
  if (typeof ResizeObserver === "function") {
    new ResizeObserver(render).observe(root);
  }

  // И совсем дешёвая страховка: если не пришло ни событие, ни наблюдатель.
  setInterval(render, 120);
})();
