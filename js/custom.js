/*!
 * Nego Manga — gabarits personnels créés dans le lab (lab.html), gardés dans le navigateur (localStorage).
 * { characters: [], styles: [{ id, label, desc, vars: {…}, chr: 'color'|'bw' }], situations: [{ …situation, opening }], recipes: { id: recette } }
 * apply(game, manga) → copies des données avec les gabarits ajoutés ; injectCss() → styles personnels dans la page.
 * Rien n'est envoyé : pour partager un gabarit, l'exporter (JSON, CSS ou markdown) depuis le lab.
 */
(function (root) {
  'use strict';
  var KEY = 'nego-manga.custom';
  function empty() { return { characters: [], styles: [], situations: [], recipes: {} }; }
  function load() {
    try { var v = JSON.parse(root.localStorage.getItem(KEY) || 'null'); if (v) { var e = empty(); Object.keys(e).forEach(function (k) { if (!v[k]) v[k] = e[k]; }); return v; } } catch (e) { /* rien */ }
    return empty();
  }
  function save(v) { try { root.localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function apply(game, manga, v) {
    v = v || load();
    var g = clone(game), m = clone(manga);
    v.characters.forEach(function (c) { m.characters = m.characters.filter(function (x) { return x.id !== c.id; }).concat([c]); });
    v.styles.forEach(function (s) { m.styles = m.styles.filter(function (x) { return x.id !== s.id; }).concat([{ id: s.id, label: s.label, desc: s.desc || '' }]); });
    v.situations.forEach(function (s) {
      var sit = clone(s); delete sit.opening;
      g.situations = g.situations.filter(function (x) { return x.id !== s.id; }).concat([sit]);
      if (s.opening) m.openings[s.id] = s.opening;
    });
    Object.keys(v.recipes).forEach(function (id) { if (m.recipes[id]) m.recipes[id] = v.recipes[id]; });
    return { game: g, manga: m };
  }

  /** Bloc CSS d'un style (mêmes variables que css/styles.css). */
  function css(s) {
    var vars = Object.keys(s.vars).map(function (k) { return '  --' + k + ': ' + s.vars[k] + ';'; }).join('\n');
    var chr = s.chr === 'bw' ? '{ --skin: var(--c-skin-bw); --hair: var(--c-hair-bw); }' : '{ --skin: var(--c-skin); --hair: var(--c-hair); --shirt: var(--c-shirt); }';
    return '[data-style="' + s.id + '"] {\n' + vars + '\n}\n[data-style="' + s.id + '"] .chr ' + chr + '\n';
  }
  function injectCss(v) {
    v = v || load();
    var el = root.document.getElementById('custom-styles');
    if (!el) { el = root.document.createElement('style'); el.id = 'custom-styles'; root.document.head.appendChild(el); }
    el.textContent = v.styles.map(css).join('\n');
  }

  root.Custom = { KEY: KEY, load: load, save: save, apply: apply, css: css, injectCss: injectCss, empty: empty };
})(typeof self !== 'undefined' ? self : this);
