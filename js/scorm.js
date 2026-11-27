/*!
 * Nego Manga — export SCORM (1.2 ou 2004 4e édition), fabriqué dans le navigateur, sans bibliothèque.
 * scormPackage({ version, lang, md, scenarioId, situation, title }) → Promise<Blob> (zip)
 * Le paquet contient le jeu (index.html, js/, css/, data/, fonts/), le scénario embarqué (js/embed-data.js)
 * et le dialogue avec la plateforme (js/scorm-runtime.js). Même démarche que contract-lab (js/scorm.js).
 */
(function (root) {
  'use strict';

  // ---------- zip (CRC32, deflate-raw par CompressionStream, sinon stockage) ----------
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function deflate(bytes) {
    if (typeof CompressionStream === 'undefined') return Promise.resolve(null);
    return new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer().then(function (b) { return new Uint8Array(b); }).catch(function () { return null; });
  }
  /** files : [{ name, data: Uint8Array|string }] → Promise<Blob> */
  function zip(files) {
    var enc = new TextEncoder();
    return Promise.all(files.map(function (f) {
      var raw = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
      return deflate(raw).then(function (d) { var use = d && d.length < raw.length; return { name: enc.encode(f.name), raw: raw, data: use ? d : raw, method: use ? 8 : 0, crc: crc32(raw) }; });
    })).then(function (list) {
      var parts = [], central = [], off = 0;
      var now = new Date(), dt = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xFFFF, dd = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xFFFF;
      list.forEach(function (f) {
        var h = new DataView(new ArrayBuffer(30));
        h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, f.method, true);
        h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, f.crc, true); h.setUint32(18, f.data.length, true); h.setUint32(22, f.raw.length, true);
        h.setUint16(26, f.name.length, true); h.setUint16(28, 0, true);
        parts.push(new Uint8Array(h.buffer), f.name, f.data);
        var c = new DataView(new ArrayBuffer(46));
        c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, f.method, true);
        c.setUint16(12, dt, true); c.setUint16(14, dd, true); c.setUint32(16, f.crc, true); c.setUint32(20, f.data.length, true); c.setUint32(24, f.raw.length, true);
        c.setUint16(28, f.name.length, true); c.setUint32(42, off, true);
        central.push(new Uint8Array(c.buffer), f.name);
        off += 30 + f.name.length + f.data.length;
      });
      var csize = central.reduce(function (s, p) { return s + p.length; }, 0);
      var e = new DataView(new ArrayBuffer(22));
      e.setUint32(0, 0x06054b50, true); e.setUint16(8, list.length, true); e.setUint16(10, list.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
      return new Blob(parts.concat(central, [new Uint8Array(e.buffer)]), { type: 'application/zip' });
    });
  }

  function xml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function manifest(o) {
    var id = 'nego-manga-' + Date.now().toString(36), files = o.files.map(function (f) { return '      <file href="' + xml(f) + '"/>'; }).join('\n');
    if (o.version === '2004') return '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<manifest identifier="' + id + '" version="1" xmlns="http://www.imsglobal.org/xsd/imscp_v1p1" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_v1p3" xmlns:adlseq="http://www.adlnet.org/xsd/adlseq_v1p3" xmlns:adlnav="http://www.adlnet.org/xsd/adlnav_v1p3" xmlns:imsss="http://www.imsglobal.org/xsd/imsss" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsglobal.org/xsd/imscp_v1p1 imscp_v1p1.xsd http://www.adlnet.org/xsd/adlcp_v1p3 adlcp_v1p3.xsd http://www.adlnet.org/xsd/adlseq_v1p3 adlseq_v1p3.xsd http://www.adlnet.org/xsd/adlnav_v1p3 adlnav_v1p3.xsd http://www.imsglobal.org/xsd/imsss imsss_v1p0.xsd">\n' +
      '  <metadata><schema>ADL SCORM</schema><schemaversion>2004 4th Edition</schemaversion></metadata>\n' +
      '  <organizations default="org"><organization identifier="org"><title>' + xml(o.title) + '</title>\n' +
      '    <item identifier="item" identifierref="res"><title>' + xml(o.title) + '</title></item>\n' +
      '  </organization></organizations>\n' +
      '  <resources>\n    <resource identifier="res" type="webcontent" adlcp:scormType="sco" href="index.html">\n' + files + '\n    </resource>\n  </resources>\n</manifest>\n';
    return '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<manifest identifier="' + id + '" version="1" xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">\n' +
      '  <metadata><schema>ADL SCORM</schema><schemaversion>1.2</schemaversion></metadata>\n' +
      '  <organizations default="org"><organization identifier="org"><title>' + xml(o.title) + '</title>\n' +
      '    <item identifier="item" identifierref="res"><title>' + xml(o.title) + '</title><adlcp:masteryscore>50</adlcp:masteryscore></item>\n' +
      '  </organization></organizations>\n' +
      '  <resources>\n    <resource identifier="res" type="webcontent" adlcp:scormtype="sco" href="index.html">\n' + files + '\n    </resource>\n  </resources>\n</manifest>\n';
  }

  // fichiers du jeu (chemins relatifs à la racine) en plus de ce que référence index.html
  var EXTRA = ['data/game.fr.json', 'data/game.en.json', 'data/game.es.json', 'data/manga.fr.json', 'data/manga.en.json', 'data/manga.es.json',
    'fonts/Bangers-Regular.ttf', 'fonts/ComicNeue-Regular.ttf', 'fonts/ComicNeue-Bold.ttf', 'fonts/ComicNeue-Italic.ttf', 'fonts/OFL-Bangers.txt', 'fonts/OFL-ComicNeue.txt',
    'vendor/LICENSE-qrcode.txt'];

  var BASE = '';
  function fetchBytes(u) { return fetch(BASE + u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.arrayBuffer(); }).then(function (b) { return new Uint8Array(b); }); }

  /** o : { version: '1.2'|'2004', lang, md, scenarioId, situation, title } → Promise<Blob> */
  function scormPackage(o) {
    BASE = o.base || '';   // Node (tools/export-scorm.js) : adresse du serveur local
    return fetch(BASE + 'index.html', { cache: 'no-cache' }).then(function (r) { return r.text(); }).then(function (page) {
      var refs = [];
      page.replace(/<(?:script|link)[^>]+(?:src|href)="([^"#?]+)"/g, function (_, u) { if (!/^(https?:)?\/\//.test(u)) refs.push(u); });
      var embed = { scorm: o.version, lang: o.lang, md: o.md || null, scenarioId: o.scenarioId || null, situation: o.situation || null, title: o.title };
      var html = page.replace('<html ', '<html class="embed" ')
        .replace('<script src="js/app.js"></script>', '<script src="js/embed-data.js"></script>\n<script src="js/scorm-runtime.js"></script>\n<script src="js/app.js"></script>');
      var list = refs.concat(EXTRA, ['js/scorm-runtime.js']).filter(function (v, i, a) { return a.indexOf(v) === i; });
      // un fichier après l'autre : les petits serveurs locaux refusent les rafales de connexions
      var files = [];
      return list.reduce(function (pr, f) { return pr.then(function () { return fetchBytes(f).then(function (d) { files.push({ name: f, data: d }); }); }); }, Promise.resolve()).then(function () {
        files.push({ name: 'index.html', data: html });
        files.push({ name: 'js/embed-data.js', data: '/* Scénario embarqué (export SCORM) */\nwindow.NEGO_EMBED = ' + JSON.stringify(embed, null, 1) + ';\n' });
        var names = files.map(function (f) { return f.name; });
        files.push({ name: 'imsmanifest.xml', data: manifest({ version: o.version, title: o.title, files: names }) });
        return zip(files);
      });
    });
  }

  root.NegoScormExport = { zip: zip, manifest: manifest, scormPackage: scormPackage, crc32: crc32 };
})(typeof self !== 'undefined' ? self : this);
