/*!
 * Nego Manga — langues (FR, EN, ES).
 * Tout le texte est dans data/manga.<langue>.json et data/game.<langue>.json ; ce fichier ne fait que choisir la langue
 * et charger les fichiers. Ordre : ?lang=… → langue mémorisée → langue du navigateur (fr, es, sinon en).
 * Secours : si un fichier manque, on charge le français.
 */
(function (root) {
  'use strict';
  var LANGS = ['fr', 'en', 'es'], KEY = 'nego-manga.lang';

  function norm(l) { l = String(l || '').slice(0, 2).toLowerCase(); return LANGS.indexOf(l) >= 0 ? l : null; }
  function stored() { try { return norm(root.localStorage.getItem(KEY)); } catch (e) { return null; } }
  function remember(l) { try { root.localStorage.setItem(KEY, l); } catch (e) { /* stockage indisponible */ } }
  function fromNavigator() {
    var n = (root.navigator && (root.navigator.languages || [root.navigator.language])) || [];
    for (var i = 0; i < n.length; i++) { var l = String(n[i] || '').slice(0, 2).toLowerCase(); if (l === 'fr' || l === 'es') return l; if (l === 'en') return 'en'; }
    return 'en';
  }
  function detect() {
    var q = null;
    try { q = norm(new URLSearchParams(root.location.search).get('lang')); } catch (e) { /* rien */ }
    return q || stored() || fromNavigator();
  }
  function getJSON(u) { return root.fetch(u).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }); }
  /** Charge règles + contenu dans la langue demandée (secours : français). base = chemin vers la racine du jeu. */
  function load(lang, base) {
    base = base || '';
    var one = function (name) { return getJSON(base + 'data/' + name + '.' + lang + '.json').catch(function () { return getJSON(base + 'data/' + name + '.fr.json'); }); };
    return Promise.all([one('game'), one('manga')]).then(function (d) { return { lang: lang, game: d[0], manga: d[1] }; });
  }

  root.I18n = { LANGS: LANGS, detect: detect, remember: remember, load: load, norm: norm };
})(typeof self !== 'undefined' ? self : this);
