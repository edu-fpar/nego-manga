/*!
 * Nego Manga — partage : liens (scénario, partie, situation) dans la langue choisie, copie, QR code.
 * QR : vendor/qrcode.js (Kazuhiko Arase, licence MIT, vendor/LICENSE-qrcode.txt).
 * Pas d'adresse publique : les liens partent de l'adresse où le jeu est ouvert.
 */
(function (root) {
  'use strict';
  var doc = root.document;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function base() { return root.location.origin + root.location.pathname; }

  /** URL complète. q : paramètres (objet), hash : route. */
  function url(q, hash) {
    var p = new URLSearchParams();
    Object.keys(q).forEach(function (k) { if (q[k] != null && q[k] !== '') p.set(k, q[k]); });
    var s = p.toString();
    return base() + (s ? '?' + s : '') + (hash || '');
  }

  function qrSvg(text) {
    if (!root.qrcode) return '';
    try {
      root.qrcode.stringToBytes = root.qrcode.stringToBytesFuncs['UTF-8'];
      var q = root.qrcode(0, text.length > 600 ? 'L' : 'M');
      q.addData(text); q.make();
      var n = q.getModuleCount(), cell = Math.max(2, Math.floor(232 / (n + 8)));
      return q.createSvgTag({ cellSize: cell, margin: cell * 4, scalable: true });
    } catch (e) { return ''; }   // trop long pour un QR code
  }

  /**
   * o : { ui, lang, langs, links: [{ key, label, url(lang) }], sheet(html, onClick) }
   */
  function dialog(o) {
    var lang = o.lang, cur = 0;
    function render() {
      var u = o.ui, link = o.links[cur], href = link.url(lang);
      var qr = qrSvg(href);
      var html = '<h2>🔗 ' + esc(u.shareTitle) + '</h2>' +
        '<div class="setrow"><span>' + esc(u.shareLinkLang) + '</span><div class="langs">' + o.langs.map(function (l) {
          return '<button type="button" class="chip" data-share-lang="' + l + '" aria-pressed="' + (l === lang) + '">' + esc(u.languages[l]) + '</button>'; }).join('') + '</div></div>' +
        (o.links.length > 1 ? '<div class="share-tabs" role="tablist">' + o.links.map(function (l, i) {
          return '<button type="button" role="tab" class="chip" data-share-i="' + i + '" aria-selected="' + (i === cur) + '">' + esc(l.label) + '</button>'; }).join('') + '</div>' : '') +
        (link.note ? '<p class="share-note">' + esc(link.note) + '</p>' : '') +
        '<div class="share-row"><input type="text" readonly value="' + esc(href) + '" aria-label="' + esc(link.label) + '">' +
        '<button type="button" class="chip" data-share-copy>📋 ' + esc(u.copy) + '</button>' +
        '<a class="chip" href="' + esc(href) + '" target="_blank" rel="noopener">↗ ' + esc(u.open) + '</a></div>' +
        '<div class="share-qr">' + (qr ? '<figure>' + qr + '<figcaption>' + esc(u.qrTitle) + '</figcaption></figure><button type="button" class="chip" data-share-svg>⬇ ' + esc(u.downloadQr) + '</button>'
          : '<p class="share-note">' + esc(u.qrTooLong) + '</p>') + '</div>';
      o.sheet(html, function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.shareLang) { lang = b.dataset.shareLang; render(); }
        else if (b.dataset.shareI) { cur = +b.dataset.shareI; render(); }
        else if (b.hasAttribute('data-share-copy')) {
          var inp = doc.querySelector('.share-row input');
          var done = function () { b.textContent = '✓ ' + u.copied; };
          if (root.navigator.clipboard) root.navigator.clipboard.writeText(href).then(done, function () { inp.select(); doc.execCommand('copy'); done(); });
          else { inp.select(); doc.execCommand('copy'); done(); }
        } else if (b.hasAttribute('data-share-svg')) {
          var a = doc.createElement('a');
          a.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(qr.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
          a.download = 'nego-manga-qr-' + lang + '.svg'; doc.body.appendChild(a); a.click(); a.remove();
        }
      });
    }
    render();
  }

  root.Share = { url: url, dialog: dialog, qrSvg: qrSvg };
})(typeof self !== 'undefined' ? self : this);
