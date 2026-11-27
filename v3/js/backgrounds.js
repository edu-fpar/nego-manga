/*!
 * Nego Manga — fonds, objets et formes générés (SVG, graine aléatoire). Aucun texte, aucune image.
 * bg(kind, seed, w, h)  → <svg class="bg"> qui remplit la case
 * prop(kind)            → <svg class="prop"> (téléphone, porte, tasse, carnet, montre)
 * spiky(seed, n)        → clip-path polygon() d'une bulle hurlée
 * cloud(seed, n)        → clip-path polygon() d'une bulle pensée
 * burst(seed, n)        → clip-path polygon() d'une case « éclat »
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Backgrounds = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var f = function (n) { return n.toFixed(1); };
  function svg(w, h, body, cls) {
    return '<svg class="bg' + (cls ? ' ' + cls : '') + '" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">' + body + '</svg>';
  }

  // lignes de concentration vers (cx, cy)
  function focus(r, w, h, cx, cy, n, r0min) {
    var p = '', R = Math.hypot(w, h);
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + r() * 0.05, spread = 0.008 + r() * 0.018;
      var r0 = r0min + r() * r0min * 0.8;
      p += 'M' + f(cx + Math.cos(a) * r0) + ',' + f(cy + Math.sin(a) * r0) +
           'L' + f(cx + Math.cos(a - spread) * R) + ',' + f(cy + Math.sin(a - spread) * R) +
           'L' + f(cx + Math.cos(a + spread) * R) + ',' + f(cy + Math.sin(a + spread) * R) + 'Z';
    }
    return p;
  }
  function bolt(r, x, y, len, ang) {
    var pts = [[x, y]], cx = x, cy = y, seg = 5;
    for (var i = 1; i <= seg; i++) {
      cx += Math.cos(ang) * len / seg + (r() - 0.5) * 22; cy += Math.sin(ang) * len / seg + (r() - 0.5) * 22;
      pts.push([cx, cy]);
    }
    var left = pts.map(function (p, i) { var k = (seg - i) * 1.3; return f(p[0] - k) + ',' + f(p[1] + k); });
    var right = pts.slice().reverse().map(function (p, i) { var k = i * 1.3; return f(p[0] + k) + ',' + f(p[1] - k); });
    return 'M' + left.join('L') + 'L' + right.join('L') + 'Z';
  }
  function flower(x, y, s) {
    var p = '';
    for (var i = 0; i < 5; i++) { var a = i / 5 * Math.PI * 2; p += '<ellipse cx="' + f(x + Math.cos(a) * s) + '" cy="' + f(y + Math.sin(a) * s) + '" rx="' + f(s * 0.75) + '" ry="' + f(s * 0.75) + '"/>'; }
    return '<g class="petal">' + p + '</g><circle class="heart" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(s * 0.5) + '"/>';
  }
  function star(x, y, s) {
    return '<path class="spark" d="M' + f(x) + ',' + f(y - s) + 'L' + f(x + s * 0.25) + ',' + f(y - s * 0.25) + 'L' + f(x + s) + ',' + f(y) + 'L' + f(x + s * 0.25) + ',' + f(y + s * 0.25) + 'L' + f(x) + ',' + f(y + s) + 'L' + f(x - s * 0.25) + ',' + f(y + s * 0.25) + 'L' + f(x - s) + ',' + f(y) + 'L' + f(x - s * 0.25) + ',' + f(y - s * 0.25) + 'Z"/>';
  }

  var BG = {
    blanc: function (r, w, h) { return '<rect width="' + w + '" height="' + h + '" fill="var(--paper)"/>'; },
    noir: function (r, w, h) { return '<rect width="' + w + '" height="' + h + '" fill="var(--bg-dark)"/><rect width="' + w + '" height="' + h + '" fill="var(--bg-dark-tn)" opacity=".6"/>'; },
    trame: function (r, w, h) { return '<rect width="' + w + '" height="' + h + '" fill="var(--bg-a)"/><rect width="' + w + '" height="' + h + '" fill="var(--bg-tone)" mask="url(#m-fade)"/>'; },
    vitesse: function (r, w, h, o) {
      return '<rect width="' + w + '" height="' + h + '" fill="var(--bg-a)"/><path d="' + focus(r, w, h, o.cx != null ? o.cx : w * 0.6, o.cy != null ? o.cy : h * 0.45, 76, Math.min(w, h) * 0.28) + '" fill="var(--speed)"/>';
    },
    eclairs: function (r, w, h) {
      var p = '';
      for (var i = 0; i < 6; i++) p += bolt(r, r() * w, -10, h * (0.6 + r() * 0.5), Math.PI / 2 + (r() - 0.5) * 0.9);
      return '<rect width="' + w + '" height="' + h + '" fill="var(--bg-hot)"/><path d="' + focus(r, w, h, w / 2, h / 2, 40, Math.min(w, h) * 0.35) + '" fill="var(--bg-hot-lines)"/><path class="bolt" d="' + p + '"/>';
    },
    fleurs: function (r, w, h) {
      var s = '<rect width="' + w + '" height="' + h + '" fill="var(--bg-soft)"/>';
      for (var i = 0; i < 9; i++) s += flower(r() * w, r() * h, 9 + r() * 12);
      for (var j = 0; j < 8; j++) s += star(r() * w, r() * h, 5 + r() * 7);
      return s;
    },
    bureau: function (r, w, h) {
      var ww = Math.min(w * 0.62, 260), wh = h * 0.56, x0 = 14, y0 = h * 0.08, s = '';
      s += '<rect width="' + w + '" height="' + h + '" fill="var(--bg-b)"/>';
      s += '<rect x="' + x0 + '" y="' + f(y0) + '" width="' + f(ww) + '" height="' + f(wh) + '" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>';
      for (var i = 0; i < 8; i++) { var bx = x0 + 8 + i * (ww - 16) / 8 + r() * 4; var bh = wh * (0.35 + r() * 0.45); s += '<rect x="' + f(bx) + '" y="' + f(y0 + wh - bh) + '" width="' + f((ww - 16) / 10) + '" height="' + f(bh) + '" fill="var(--ink)" opacity=".16"/>'; }
      s += '<path d="M' + x0 + ',' + f(y0 + wh / 2) + 'H' + f(x0 + ww) + 'M' + f(x0 + ww / 2) + ',' + f(y0) + 'V' + f(y0 + wh) + '" stroke="var(--ink)" stroke-width="3"/>';
      s += '<rect x="0" y="' + f(h * 0.82) + '" width="' + w + '" height="' + f(h * 0.18) + '" fill="var(--desk)"/><path d="M0,' + f(h * 0.82) + 'H' + w + '" stroke="var(--ink)" stroke-width="3"/>';
      return s;
    },
    couloir: function (r, w, h) {
      var vx = w * (0.4 + r() * 0.2), vy = h * 0.42, dw = w * 0.14, dh = h * 0.34, s = '';
      s += '<rect width="' + w + '" height="' + h + '" fill="var(--bg-b)"/>';
      s += '<rect x="' + f(vx - dw / 2) + '" y="' + f(vy - dh / 2) + '" width="' + f(dw) + '" height="' + f(dh) + '" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>';
      var c = [[vx - dw / 2, vy - dh / 2, 0, 0], [vx + dw / 2, vy - dh / 2, w, 0], [vx - dw / 2, vy + dh / 2, 0, h], [vx + dw / 2, vy + dh / 2, w, h]];
      c.forEach(function (k) { s += '<path d="M' + f(k[0]) + ',' + f(k[1]) + 'L' + k[2] + ',' + k[3] + '" stroke="var(--ink)" stroke-width="2.5"/>'; });
      s += '<path d="M' + f(vx - dw * 0.25) + ',' + f(vy - dh / 2) + 'L' + f(w * 0.3) + ',0 M' + f(vx + dw * 0.25) + ',' + f(vy - dh / 2) + 'L' + f(w * 0.7) + ',0" stroke="var(--ink)" stroke-width="1.5" opacity=".6"/>';
      s += '<path d="M0,' + h + 'L' + f(vx - dw / 2) + ',' + f(vy + dh / 2) + 'H' + f(vx + dw / 2) + 'L' + w + ',' + h + 'Z" fill="var(--bg-tone)" opacity=".7"/>';
      return s;
    },
    porte: function (r, w, h) {
      var dw = Math.min(w * 0.4, 150), dh = h * 0.86, dx = w * 0.5 - dw / 2, dy = h - dh, s = '';
      s += '<rect width="' + w + '" height="' + h + '" fill="var(--bg-b)"/>';
      s += '<rect x="' + f(dx - 8) + '" y="' + f(dy - 8) + '" width="' + f(dw + 16) + '" height="' + f(dh + 8) + '" fill="var(--ink)"/>';
      s += '<rect x="' + f(dx) + '" y="' + f(dy) + '" width="' + f(dw) + '" height="' + f(dh) + '" fill="var(--door-light)"/>';
      s += '<path d="M' + f(dx) + ',' + f(dy) + 'L' + f(dx - dw * 0.55) + ',' + f(dy + 14) + 'L' + f(dx - dw * 0.55) + ',' + h + 'L' + f(dx) + ',' + h + 'Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/>';
      s += '<path d="M' + f(dx) + ',' + h + 'L' + f(dx - dw * 0.9) + ',' + h + 'L' + f(dx + dw * 1.6) + ',' + h + '" stroke="var(--ink)" stroke-width="3"/>';
      s += '<path d="M' + f(dx) + ',' + h + 'L' + f(dx + dw) + ',' + h + 'L' + f(dx + dw * 1.8) + ',' + f(h + 1) + 'L' + f(dx - dw * 0.3) + ',' + f(h + 1) + 'Z" fill="var(--door-light)" opacity=".6"/>';
      return s;
    }
  };

  function bg(kind, seed, w, h, o) {
    var fn = BG[kind] || BG.blanc;
    return svg(w, h, fn(rng(seed || 1), w, h, o || {}), 'bg-' + kind);
  }

  // ---------- objets (viewBox 0 0 200 200) ----------
  var PROPS = {
    telephone: '<g transform="rotate(-12 100 100)"><rect class="ink obj" x="68" y="34" width="64" height="122" rx="10"/><rect class="screen" x="75" y="48" width="50" height="90" rx="3"/><circle class="ink obj" cx="100" cy="147" r="4"/>' +
      '<path class="buzz" d="M52,60 q-8,10 0,20 M40,52 q-14,18 0,36 M148,60 q8,10 0,20 M160,52 q14,18 0,36"/></g><path class="acc" d="M92,74 l16,0 M92,84 l10,0"/>',
    porte: '<rect class="ink frame" x="44" y="18" width="112" height="170"/><rect class="obj" x="54" y="26" width="92" height="162"/><circle class="ink knob" cx="132" cy="110" r="6"/><path class="thin" d="M66,40 H134 V96 H66Z M66,116 H134 V176 H66Z"/>' +
      '<path class="motion" d="M24,40 L40,48 M18,90 L38,92 M22,140 L40,134"/>',
    tasse: '<path class="puff" d="M84,64 C74,50 94,42 84,26 M104,64 C94,50 114,42 104,26 M124,64 C114,50 134,42 124,26"/><path class="ink obj" d="M62,78 H146 L138,160 Q104,176 70,160Z"/><path class="ink handle" d="M144,94 C178,92 178,138 140,136"/><ellipse class="ink obj" cx="104" cy="78" rx="42" ry="9"/><ellipse class="coffee" cx="104" cy="79" rx="35" ry="6"/><path class="ink saucer" d="M40,168 Q104,192 168,168 Q104,182 40,168Z"/>',
    carnet: '<g transform="rotate(-6 100 100)"><rect class="ink obj" x="48" y="30" width="104" height="140" rx="4"/><path class="thin" d="M64,64 H138 M64,82 H138 M64,100 H132 M64,118 H138 M64,136 H112"/><path class="scribble" d="M64,64 q6,-8 12,0 t12,0 t12,0 t12,0 M64,82 q6,-8 12,0 t12,0 t12,0"/>' +
      '<g class="rings"><circle cx="64" cy="30" r="5"/><circle cx="88" cy="30" r="5"/><circle cx="112" cy="30" r="5"/><circle cx="136" cy="30" r="5"/></g></g><g transform="rotate(38 150 120)"><rect class="ink pen" x="142" y="60" width="14" height="96" rx="3"/><path class="ink" d="M142,156 L149,172 L156,156Z"/></g>',
    montre: '<rect class="ink strap" x="80" y="4" width="40" height="52" rx="6"/><rect class="ink strap" x="80" y="144" width="40" height="52" rx="6"/><circle class="ink obj" cx="100" cy="100" r="56"/><circle class="ink dial" cx="100" cy="100" r="46"/>' +
      (function () { var s = ''; for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; s += '<path class="thin" d="M' + f(100 + Math.cos(a) * 38) + ',' + f(100 + Math.sin(a) * 38) + 'L' + f(100 + Math.cos(a) * 44) + ',' + f(100 + Math.sin(a) * 44) + '"/>'; } return s; })() +
      '<path class="hand" d="M100,100 L100,64 M100,100 L124,112"/><path class="acc" d="M100,100 L86,130"/><circle class="ink" cx="100" cy="100" r="4"/><path class="motion" d="M30,60 L44,70 M24,100 H42 M30,140 L44,130 M170,60 L156,70 M176,100 H158 M170,140 L156,130"/>'
  };
  function prop(kind, o) {
    o = o || {};
    return '<svg class="prop prop-' + kind + '" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + (PROPS[kind] || '') + '</svg>';
  }

  // ---------- formes (clip-path) ----------
  function spiky(seed, spikes) {
    var r = rng(seed || 3), pts = [], n = (spikes || 14) * 2;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2, out = i % 2 === 0;
      var rx = out ? 50 : 39 + r() * 4, ry = out ? 50 : 36 + r() * 5;
      pts.push(f(50 + Math.cos(a) * rx) + '% ' + f(50 + Math.sin(a) * ry) + '%');
    }
    return 'polygon(' + pts.join(',') + ')';
  }
  function cloud(seed, bumps) {
    var r = rng(seed || 5), pts = [], n = bumps || 9, k = 6;
    for (var i = 0; i < n * k; i++) {
      var a = i / (n * k) * Math.PI * 2, ph = (i % k) / k;
      var b = Math.sin(ph * Math.PI);
      var rr = 43 + b * 7 + (i % k === 0 ? 0 : r() * 0.6);
      pts.push(f(50 + Math.cos(a) * rr) + '% ' + f(50 + Math.sin(a) * rr) + '%');
    }
    return 'polygon(' + pts.join(',') + ')';
  }
  function burst(seed, n) {
    var r = rng(seed || 7), pts = [], m = (n || 11) * 2;
    for (var i = 0; i < m; i++) {
      var a = (i / m) * Math.PI * 2 - Math.PI / 2, out = i % 2 === 0;
      var rad = out ? 72 + r() * 6 : 47 + r() * 6;
      pts.push(f(Math.max(0, Math.min(100, 50 + Math.cos(a) * rad))) + '% ' + f(Math.max(0, Math.min(100, 50 + Math.sin(a) * rad))) + '%');
    }
    return 'polygon(' + pts.join(',') + ')';
  }

  return { rng: rng, bg: bg, prop: prop, spiky: spiky, cloud: cloud, burst: burst, KINDS: Object.keys(BG), PROPS: Object.keys(PROPS) };
});
