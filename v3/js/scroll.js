/*!
 * Nego Manga — le défilement pilote le temps.
 * Pour chaque case visible : p = clamp((hauteurÉcran − haut) / (hauteurCase + 0,35 × hauteurÉcran), 0, 1),
 * appliqué par Panels.setP. Remonter = rembobiner.
 * Le HUD suit la lecture : la dernière case porteuse d'un instantané dont le milieu a passé le milieu de l'écran
 * fixe les valeurs affichées (onHud). Un seul requestAnimationFrame, seulement pour les cases dans l'écran.
 */
(function (root) {
  'use strict';
  var visible = new Set(), all = [], huds = [], io = null, queued = false;
  var opts = { onHud: null, onFrame: null, still: false };
  var lastHud = null;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function frame() {
    queued = false;
    var vh = root.innerHeight;
    visible.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = opts.still ? 1 : clamp((vh - r.top) / (r.height + 0.35 * vh));
      if (el._p !== p) { el._p = p; root.Panels.setP(el, p); }
    });
    // HUD : dernier instantané dont la case a passé le milieu de l'écran
    var cur = null;
    for (var i = 0; i < huds.length; i++) {
      var b = huds[i].getBoundingClientRect();
      if (b.top + b.height / 2 < vh / 2 || (i === 0)) cur = huds[i]; else break;
    }
    if (cur && cur !== lastHud) { lastHud = cur; if (opts.onHud) opts.onHud(cur._hud, cur); }
    if (opts.onFrame) opts.onFrame(vh);
  }
  function request() { if (!queued) { queued = true; root.requestAnimationFrame(frame); } }

  function init(o) {
    Object.keys(o || {}).forEach(function (k) { opts[k] = o[k]; });
    if (io) return;
    io = new root.IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) visible.add(e.target);
        else {
          visible.delete(e.target);
          // hors écran : figer à l'état cohérent (au-dessus = fini, en dessous = pas commencé)
          var p = opts.still ? 1 : e.boundingClientRect.top < 0 ? 1 : 0;
          if (e.target._p !== p) { e.target._p = p; root.Panels.setP(e.target, p); }
        }
      });
      request();
    }, { rootMargin: '10% 0px 10% 0px' });
    root.addEventListener('scroll', request, { passive: true });
    root.addEventListener('resize', request);
  }

  /** Ajoute des cases (éléments déjà dans le DOM). */
  function add(els) {
    els.forEach(function (el) {
      all.push(el);
      el._p = -1;
      root.Panels.setP(el, opts.still ? 1 : 0);
      if (el._hud) huds.push(el);
      io.observe(el);
    });
    request();
  }
  function reset() { all.forEach(function (el) { io.unobserve(el); }); all = []; huds = []; visible.clear(); lastHud = null; }
  function setStill(v) { opts.still = !!v; all.forEach(function (el) { el._p = -1; }); visible.forEach(function () {}); all.forEach(function (el) { if (!visible.has(el)) root.Panels.setP(el, v ? 1 : (el.getBoundingClientRect().top < 0 ? 1 : 0)); }); request(); }

  root.Scroll = { init: init, add: add, reset: reset, refresh: request, setStill: setStill };
})(typeof self !== 'undefined' ? self : this);
