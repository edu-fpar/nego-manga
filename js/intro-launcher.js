/*!
 * Nego Manga — l'intro animée (intro.html) dans le jeu.
 * - Bouton « 🎬 Revoir l'intro » (data-act="intro") sur l'accueil et dans les réglages.
 * - Première visite : l'intro s'ouvre d'elle-même, une seule fois (clé nego-manga.introSeen).
 *   Jamais sur un lien précis (?scenario=, ?md=, ?z=, #/play/…, #/choose), ni dans un paquet SCORM,
 *   ni avec ?intro=0, ni sous un navigateur piloté (captures, tests).
 * - L'intro est affichée dans une iframe (intro.html?embed=app), dans la langue du jeu, en 9:16 sur un
 *   téléphone tenu droit. Elle demande sa fermeture par postMessage ({ negoManga: "intro-close" }) :
 *   bouton « Passer », « Jouer » à la fin, ou Échap.
 * Chargé après js/app.js.
 */
(function (root) {
  'use strict';
  var doc = root.document;
  if (root.NEGO_EMBED || doc.documentElement.classList.contains('embed')) return; // paquet SCORM : pas d'intro

  var KEY = 'nego-manga.introSeen', overlay = null, opener = null;
  function lang() { return (root.I18n && root.I18n.detect()) || doc.documentElement.lang || 'fr'; }

  function open(from) {
    if (overlay) return;
    opener = from || doc.activeElement;
    try { root.localStorage.setItem(KEY, '1'); } catch (e) { /* stockage indisponible */ }
    var title = (doc.querySelector('[data-act="intro"]') || {}).textContent || 'Intro';
    overlay = doc.createElement('div');
    overlay.className = 'intro-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', title.replace(/^🎬\s*/, ''));
    var portrait = root.innerHeight > root.innerWidth * 1.15;
    var f = doc.createElement('iframe');
    f.src = 'intro.html?embed=app&lang=' + lang() + (portrait ? '&format=9x16' : '');
    f.title = overlay.getAttribute('aria-label');
    f.allow = 'autoplay; fullscreen';
    f.addEventListener('load', function () { try { f.contentWindow.focus(); } catch (e) { /* rien */ } });
    overlay.appendChild(f);
    doc.body.appendChild(overlay);
    doc.documentElement.style.overflow = 'hidden';
  }
  function close() {
    if (!overlay) return;
    overlay.remove(); overlay = null;
    doc.documentElement.style.overflow = '';
    if (opener && opener.focus) opener.focus();
  }

  root.addEventListener('message', function (e) {
    var same = e.origin === root.location.origin || (root.location.protocol === 'file:' && e.origin === 'null');
    if (same && e.data && e.data.negoManga === 'intro-close') close();
  });
  root.addEventListener('keydown', function (e) { if (overlay && e.key === 'Escape') close(); });
  doc.addEventListener('click', function (e) { var b = e.target.closest('[data-act="intro"]'); if (b) { e.preventDefault(); open(b); } });

  function shouldAutoOpen() {
    try { if (root.localStorage.getItem(KEY)) return false; } catch (e) { return false; }
    if (root.navigator.webdriver || /Headless/i.test(root.navigator.userAgent || '')) return false;
    var h = root.location.hash;
    if (h && h !== '#' && h !== '#/') return false;
    var p = new URLSearchParams(root.location.search);
    return !['scenario', 'md', 'z'].some(function (k) { return p.has(k); }) && p.get('intro') !== '0';
  }
  function start() { if (shouldAutoOpen()) open(); }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();

  root.NegoIntro = { open: open, close: close };
})(window);
