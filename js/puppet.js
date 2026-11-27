/*!
 * Nego Manga — pantin SVG paramétré (aucun texte, aucune image).
 * face(character, expression, options) → chaîne SVG (viewBox 200 × 222, calques de l'arrière vers l'avant).
 * Le pantin n'utilise que des classes (.skin, .hair, .shirt, .ink, .line, .thin, .iris, .acc…) :
 * les couleurs viennent des packs de style (css/styles.css). Changer de style ne régénère rien.
 * Repris et généralisé de docs/conception/apercu-styles.html.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Puppet = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------- expressions : paramètres uniquement ----------
  // brow = [intérieur, extérieur] (décalage vertical, + = vers le bas) ou { l:[…], r:[…] } si asymétrique
  var EXPR = {
    neutral:    { brow: [0, 0],    eye: 'open',   mouth: 'line',   manpu: [] },
    angry:      { brow: [9, -5],   eye: 'narrow', mouth: 'shout',  manpu: ['vein'] },
    furious:    { brow: [13, -8],  eye: 'narrow', mouth: 'grit',   manpu: ['vein', 'vein2'], fury: true },
    happy:      { brow: [-5, -3],  eye: 'arc',    mouth: 'smile',  manpu: ['blush'] },
    worried:    { brow: [-9, 5],   eye: 'open',   mouth: 'wobble', manpu: ['sweat'] },
    shock:      { brow: [-11, -9], eye: 'tiny',   mouth: 'o',      manpu: ['gloom'] },
    smug:       { brow: [4, -1],   eye: 'half',   mouth: 'smirk',  manpu: ['sparkle'] },
    cold:       { brow: [2, 2],    eye: 'flat',   mouth: 'line',   manpu: [] },
    relieved:   { brow: [-5, -2],  eye: 'closed', mouth: 'smile',  manpu: ['puff'] },
    suspicious: { brow: { l: [8, -3], r: [-8, -6] }, eye: 'half', mouth: 'frown', manpu: ['question'] },
    thinking:   { brow: { l: [0, 0], r: [-9, -7] },  eye: 'up',   mouth: 'side',  manpu: ['dots'] }
  };

  // ---------- cadrages : même figure, autre fenêtre ----------
  var SHOTS = {
    large: { vb: [-70, -12, 340, 336], par: 'xMidYMax meet', body: true },
    moyen: { vb: [0, 6, 200, 216],     par: 'xMidYMax meet' },
    gros:  { vb: [34, 30, 132, 140],   par: 'xMidYMid meet' },
    yeux:  { vb: [46, 78, 108, 46],    par: 'xMidYMid slice' },
    dos:   { vb: [0, 6, 200, 216],     par: 'xMidYMax meet', sil: true }
  };

  // ---------- teintes encre (noir et blanc) calculées depuis la couleur ----------
  function lightness(hex) {
    var c = [1, 3, 5].map(function (i) { var v = parseInt(hex.substr(i, 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    var Y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    return Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y;
  }
  function skinBW(hex) { var l = lightness(hex); return l >= 78 ? '#fff' : l >= 55 ? 'url(#tn-light)' : 'url(#tn-mid)'; }
  function hairBW(hex) { var l = lightness(hex); return l >= 80 ? '#fff' : l >= 50 ? 'url(#tn-light)' : l >= 30 ? 'url(#tn-mid)' : 'url(#tn-dark)'; }

  // ---------- contour festonné (afro, boucles, nuages) ----------
  function scallop(cx, cy, rx, ry, n, a0, a1, bulge) {
    var pts = [], i, d = '';
    for (i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, a]); }
    d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
    for (i = 1; i < pts.length; i++) {
      var am = (pts[i - 1][2] + pts[i][2]) / 2;
      d += 'Q' + (cx + Math.cos(am) * rx * bulge).toFixed(1) + ',' + (cy + Math.sin(am) * ry * bulge).toFixed(1) + ' ' + pts[i][0].toFixed(1) + ',' + pts[i][1].toFixed(1);
    }
    return d;
  }

  // ---------- yeux (œil gauche autour de (0,0), côté intérieur = +x ; l'œil droit est son miroir) ----------
  function eye(kind, fury) {
    var iris = fury ? 'iris fury' : 'iris';
    switch (kind) {
      case 'narrow': return '<path class="white ink" d="M-13,-3 L12,2 Q8,9 -2,9 Q-11,7 -13,-3Z"/><circle class="' + iris + '" cx="0" cy="4" r="5.5"/><circle class="white" cx="2" cy="2" r="1.6"/><path class="line" d="M-15,-5 L14,1"/>';
      case 'arc':    return '<path class="line" d="M-12,4 Q0,-9 12,4"/>';
      case 'closed': return '<path class="line" d="M-13,0 Q0,8 13,0"/><path class="thin" d="M-14,-1 l-3,-2"/>';
      case 'tiny':   return '<ellipse class="white ink" cx="0" cy="0" rx="10" ry="12"/><circle fill="var(--ink)" cx="0" cy="1" r="2.3"/>';
      case 'half':   return '<path class="white ink" d="M-13,-1 L13,-1 Q10,10 0,10 Q-10,10 -13,-1Z"/><circle class="' + iris + '" cx="2" cy="4" r="6"/><circle class="white" cx="4" cy="2" r="1.6"/><path class="line" d="M-15,-2 L15,-2"/>';
      case 'flat':   return '<path class="white ink" d="M-13,1 L13,1 Q10,9 0,9 Q-10,9 -13,1Z"/><circle class="' + iris + '" cx="0" cy="5" r="5.5"/><path class="line" d="M-15,0 L15,0"/>';
      case 'up':     return '<path class="white ink" d="M-13,-4 Q0,-13 13,-4 Q11,10 0,11 Q-11,10 -13,-4Z"/><ellipse class="' + iris + '" cx="3" cy="-3" rx="7" ry="8"/><circle class="white" cx="5" cy="-6" r="2.4"/><path class="line" d="M-15,-5 Q0,-16 15,-6"/>';
      case 'teary':  return eye('open') + '<path class="tear" d="M-9,12 C-12,18 -12,22 -9,25 C-6,22 -6,18 -9,12Z"/><path class="white" opacity=".8" d="M-12,7 Q0,12 12,7"/>';
      default:       return '<path class="white ink" d="M-13,-4 Q0,-13 13,-4 Q11,10 0,11 Q-11,10 -13,-4Z"/><ellipse class="' + iris + '" cx="1" cy="1.5" rx="7.5" ry="9.5"/><ellipse fill="#000" opacity=".55" cx="1" cy="3" rx="3.6" ry="5"/><circle class="white" cx="4" cy="-3" r="2.8"/><circle class="white" cx="-2.5" cy="6" r="1.2"/><path class="line" d="M-15,-5 Q0,-16 15,-6"/><path class="thin" d="M-7,11.5 Q1,13.5 8,11"/>';
    }
  }
  function brow(b) {
    var bIn = b[0], bOut = b[1];
    return '<path class="line brow" d="M-15,' + (-21 + bOut) + ' Q-2,' + (-26 + (bIn + bOut) / 2) + ' 12,' + (-20 + bIn) + '"/>';
  }

  var MOUTH = {
    line:   '<path class="line mouth" d="M93,141 Q100,143 107,140"/>',
    shout:  '<path class="dark" d="M82,132 Q100,124 118,132 Q115,158 100,161 Q85,158 82,132Z"/><path class="white" d="M87,133 Q100,129 113,133 L112,139 Q100,136 88,139Z"/><path class="tongue" d="M91,153 Q100,146 109,153 Q100,159 91,153Z"/>',
    smile:  '<path class="dark" d="M86,135 Q100,137 114,135 Q110,152 100,153 Q90,152 86,135Z"/><path class="tongue" d="M91,146 Q100,141 109,146 Q104,152 100,152 Q95,152 91,146Z"/>',
    wobble: '<path class="line mouth" d="M87,144 q3,-4 6,0 t6,0 t6,0 t6,0"/>',
    o:      '<ellipse class="dark" cx="100" cy="146" rx="6.5" ry="9"/>',
    smirk:  '<path class="line mouth" d="M90,142 Q103,145 112,134"/><path class="thin" d="M110,131 L114,137"/>',
    grit:   '<path class="white ink" d="M84,135 Q100,131 116,135 L113,150 Q100,153 87,150Z"/><path class="thin" d="M85,142.5 Q100,140 115,142.5 M92,134 V151 M100,133 V152 M108,134 V151"/>',
    frown:  '<path class="line mouth" d="M90,146 Q100,137 110,146"/>',
    side:   '<path class="line mouth" d="M98,143 Q106,144 112,139"/>'
  };

  var Q_PATH = 'M-7,-8 Q-7,-17 1,-17 Q9,-17 9,-10 Q9,-5 3,-2 Q0,0 0,5';
  var MANPU = {
    vein:    '<g transform="translate(131,62) rotate(10)"><path class="acc" d="M-9,-2 Q-3,-3 -2,-9 M2,-9 Q3,-3 9,-2 M9,2 Q3,3 2,9 M-2,9 Q-3,3 -9,2"/></g>',
    vein2:   '<g transform="translate(160,92) rotate(-14) scale(.8)"><path class="acc" d="M-9,-2 Q-3,-3 -2,-9 M2,-9 Q3,-3 9,-2 M9,2 Q3,3 2,9 M-2,9 Q-3,3 -9,2"/></g>',
    sweat:   '<path class="sweat" d="M148,58 C156,71 158,79 148,86 C138,79 140,71 148,58Z"/><path class="sweat" transform="translate(70,58) scale(.55)" d="M148,58 C156,71 158,79 148,86 C138,79 140,71 148,58Z"/>',
    blush:   '<g class="acc blush"><path d="M65,121 l5,-7 M71,122 l5,-7 M77,123 l5,-7"/><path d="M118,123 l5,-7 M124,122 l5,-7 M130,121 l5,-7"/></g>',
    gloom:   (function () { var s = ''; for (var i = 0; i < 11; i++) s += '<line class="gloom" x1="' + (68 + i * 6.4) + '" y1="64" x2="' + (68 + i * 6.4) + '" y2="' + (76 + (i % 3) * 5) + '"/>'; return s; })(),
    sparkle: '<path class="spark" d="M160,48 L163,59 L174,62 L163,65 L160,76 L157,65 L146,62 L157,59Z"/><path class="spark" transform="translate(98,8) scale(.5)" d="M160,48 L163,59 L174,62 L163,65 L160,76 L157,65 L146,62 L157,59Z"/>',
    puff:    '<g class="puff"><circle cx="128" cy="152" r="6"/><circle cx="138" cy="148" r="8"/><circle cx="149" cy="152" r="6"/></g>',
    question:'<g transform="translate(166,40)"><path class="sym" d="' + Q_PATH + '"/><circle class="sym-dot" cx="0" cy="13" r="3.2"/></g>',
    exclaim: '<g transform="translate(166,40)"><path class="sym" d="M0,-18 L0,4"/><circle class="sym-dot" cx="0" cy="13" r="3.2"/></g>',
    dots:    '<g class="dots"><circle cx="150" cy="40" r="4"/><circle cx="163" cy="34" r="4"/><circle cx="176" cy="28" r="4"/></g>',
    smoke:   '<path class="puff" d="' + scallop(100, 14, 30, 11, 7, Math.PI, 2 * Math.PI, 1.35) + 'Q100,26 70,14Z"/>'
  };

  // ---------- coupes ----------
  var HAIR = {
    spiky: { back: '<path class="hair" d="M54,112 C40,48 76,20 102,22 C134,22 164,48 146,114 C144,92 140,74 132,64 L70,64 C62,76 58,94 54,112Z"/>',
             front: '<path class="hair" d="M55,98 C50,44 80,24 102,24 C128,24 154,42 147,98 L140,70 L131,86 L124,58 L113,82 L104,55 L93,83 L84,58 L73,82 L66,64Z"/><path class="hi" d="M78,38 Q92,30 106,32 L100,36 Q88,36 80,42Z"/>' },
    short: { back: '', front: '<path class="hair" d="M58,92 C54,48 80,30 102,30 C126,30 150,46 144,92 L140,72 Q120,58 100,60 Q80,58 62,72Z"/><path class="hi" d="M82,40 Q96,34 110,37 L104,40 Q92,40 84,45Z"/>' },
    swept: { back: '', front: '<path class="hair" d="M58,94 C52,48 80,28 102,28 C128,28 152,46 144,94 L140,74 Q132,62 118,60 C106,64 90,72 62,84Z"/><path class="hi" d="M84,38 Q98,32 112,36 L104,40 Q92,40 86,44Z"/>' },
    bob:   { back: '<path class="hair" d="M50,134 C38,44 78,20 100,20 C124,20 162,44 150,134 L136,134 C140,104 138,84 136,72 L64,72 C62,84 60,104 64,134Z"/>',
             front: '<path class="hair" d="M56,96 C52,44 80,24 100,24 C122,24 150,44 145,96 C142,80 140,76 138,72 L126,76 L122,68 L106,76 L100,66 L88,76 L80,68 L66,76 C62,80 58,86 56,96Z"/><path class="hi" d="M76,40 Q92,30 110,33 L102,38 Q88,38 78,46Z"/>' },
    bun:   { back: '<circle class="hair" cx="100" cy="24" r="17"/>',
             front: '<path class="hair" d="M58,94 C54,46 80,32 100,32 C124,32 150,46 143,94 C138,72 126,62 108,62 L100,68 L92,62 C76,62 62,72 58,94Z"/><path class="hi" d="M80,44 Q94,37 110,40 L102,44 Q90,44 82,49Z"/>' },
    long:  { back: '<path class="hair" d="M50,100 C40,40 78,22 100,22 C124,22 160,40 150,100 C154,140 160,176 156,198 L44,198 C40,176 46,140 50,100Z"/>',
             front: '<path class="hair" d="M56,104 C50,44 80,26 100,26 C122,26 150,44 144,104 C142,80 134,64 114,56 Q106,66 100,58 Q90,68 70,64 C62,74 58,88 56,104Z"/><path class="hi" d="M78,40 Q92,32 106,34 L100,38 Q88,38 80,44Z"/>' },
    hijab: { back: '<path class="hair" d="M42,112 C36,40 78,22 100,22 C124,22 166,40 158,112 C162,152 154,182 174,222 L26,222 C46,182 38,152 42,112Z"/>',
             front: '<path class="hair" d="M57,86 C60,46 140,46 143,86 C134,64 116,58 100,58 C84,58 66,64 57,86Z"/><path class="hi" d="M70,46 Q100,32 130,46 Q100,40 70,50Z"/>' },
    turban:{ back: '', front: '<path class="hair" d="M52,92 C40,20 160,20 148,92 C140,72 122,64 100,66 C78,64 60,72 52,92Z"/><path class="thin" d="M60,72 Q100,40 142,74 M62,56 Q100,34 136,58"/><path class="hair" d="M92,62 Q100,46 108,62 Q100,72 92,62Z"/>' },
    bald:  { back: '', front: '<path class="hair" d="M57,106 C53,88 57,78 66,70 C63,82 63,94 66,106Z"/><path class="hair" d="M143,106 C147,88 143,78 134,70 C137,82 137,94 134,106Z"/><path class="shine" d="M80,52 Q94,44 110,47"/>' },
    afro:  { back: '<path class="hair" d="' + scallop(100, 74, 70, 60, 16, Math.PI * 0.78, Math.PI * 2.22, 1.12) + 'Q100,150 46,112Z"/>',
             front: '<path class="hair" d="M58,92 C58,58 78,48 100,48 C122,48 142,58 142,92 C134,70 118,64 100,64 C82,64 66,70 58,92Z"/>' },
    curly: { back: '<path class="hair" d="' + scallop(100, 72, 54, 46, 12, Math.PI * 0.85, Math.PI * 2.15, 1.16) + 'Q100,120 52,94Z"/>',
             front: '<path class="hair" d="' + scallop(100, 82, 46, 44, 9, Math.PI, Math.PI * 2, 1.2) + 'L146,86 C130,64 70,64 54,86Z"/>' }
  };

  var GLASSES = {
    rect:   '<g class="thin glasses"><rect x="61" y="88" width="32" height="25" rx="7"/><rect x="107" y="88" width="32" height="25" rx="7"/><path d="M93,98 Q100,94 107,98 M61,96 L56,94 M139,96 L144,94"/></g>',
    round:  '<g class="thin glasses"><circle cx="78" cy="102" r="15"/><circle cx="122" cy="102" r="15"/><path d="M93,99 Q100,95 107,99 M63,98 L56,95 M137,98 L144,95"/></g>',
    tinted: '<g class="thin glasses"><path class="tint" d="M60,90 H94 Q94,114 78,114 Q60,114 60,90Z"/><path class="tint" d="M106,90 H140 Q140,114 122,114 Q106,114 106,90Z"/><path d="M94,95 Q100,92 106,95 M60,93 L55,91 M140,93 L145,91"/><path class="lens-hi" d="M66,94 L74,94 M112,94 L120,94"/></g>'
  };
  var BEARD = {
    short: '<path class="hair beard" d="M64,118 C66,140 80,158 100,162 C120,158 134,140 136,118 C132,132 124,138 116,138 Q100,132 84,138 C76,138 68,132 64,118Z"/>',
    full:  '<path class="hair beard" d="M62,110 C62,144 80,170 100,172 C120,170 138,144 138,110 C134,130 128,148 116,152 Q100,160 84,152 C72,148 66,130 62,110Z"/><path class="hair beard" d="M84,136 Q92,128 100,132 Q108,128 116,136 Q108,134 100,137 Q92,134 84,136Z"/>'
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /**
   * face(c, expr, opt) → SVG
   * c   : personnage (données manga.fr.json : hair, skin, hairColor, shirt, glasses, beard, …)
   * expr: clé de EXPR ou objet { brow, eye, mouth, manpu }
   * opt : { shot, flip, label, cls, style, headset, headScale, eyeScale, manpu (ajouts), noProps }
   */
  function face(c, expr, opt) {
    opt = opt || {};
    var e = typeof expr === 'string' ? (EXPR[expr] || EXPR.neutral) : expr;
    var shot = SHOTS[opt.shot || 'moyen'] || SHOTS.moyen;
    var sil = !!(shot.sil || opt.silhouette);
    var h = HAIR[c.hair] || HAIR.short;
    var bl = Array.isArray(e.brow) ? e.brow : e.brow.l, br = Array.isArray(e.brow) ? e.brow : e.brow.r;
    var hs = opt.headScale || 1, es = opt.eyeScale || 1;
    var vb = shot.vb.slice();
    if (hs > 1) { var grow = (hs - 1) * 170; vb[1] -= grow; vb[3] += grow; vb[0] -= grow / 2; vb[2] += grow; }
    var big = shot.body && !sil;

    var body = '<path class="shirt" d="M26,224 C30,188 60,172 100,172 C140,172 170,188 174,224Z"/>';
    if (shot.body) body += '<path class="shirt" d="M26,222 L20,330 L180,330 L174,222Z"/><path class="thin" d="M100,196 L100,330"/>';
    var chairBack = big && c.chair ? '<g class="chair"><path d="M30,168 L30,330 M170,168 L170,330"/><path d="M20,168 H38 M162,168 H180"/></g>' : '';
    var chairFront = big && c.chair ? '<g class="chair"><circle cx="176" cy="290" r="46"/><circle class="rim" cx="176" cy="290" r="37"/><path class="rim" d="M176,253 V327 M139,290 H213 M150,264 L202,316 M202,264 L150,316"/><circle cx="176" cy="290" r="6"/></g>' : '';
    var cane = big && c.cane ? '<g class="cane"><path class="cane-o" d="M200,330 L236,196"/><path class="cane-i" d="M200,330 L236,196"/><path class="cane-r" d="M203,318 L208,300"/></g>' : '';

    var head = '';
    head += '<path class="skin" d="M87,146 L87,178 Q100,186 113,178 L113,146Z"/>';
    head += '<ellipse class="skin" cx="58" cy="104" rx="7" ry="11"/><ellipse class="skin" cx="142" cy="104" rx="7" ry="11"/>';
    if (c.hearingAid && !sil) head += '<path class="aid" d="M147,92 C156,94 157,111 148,117 L145,113 C151,108 151,99 145,97Z"/>';
    if (c.earrings && !sil) head += '<circle class="gold" cx="57" cy="119" r="4"/><circle class="gold" cx="143" cy="119" r="4"/>';
    head += '<path class="skin" d="M58,92 C58,52 78,40 100,40 C122,40 142,52 142,92 C142,124 128,150 100,163 C72,150 58,124 58,92Z"/>';
    if (!sil) {
      head += '<path class="shade" d="M124,50 C142,64 146,96 140,122 C134,142 120,154 100,163 C122,140 132,98 124,50Z"/>';
      if (c.beard) head += BEARD[c.beard] || BEARD.short;
      if (c.wrinkles) head += '<path class="thin wr" d="M84,68 Q100,64 116,68 M88,75 Q100,72 112,75 M60,110 l-5,3 M140,110 l5,3"/>';
      if (c.freckles) head += '<g class="freck"><circle cx="72" cy="124" r="1.6"/><circle cx="78" cy="127" r="1.6"/><circle cx="68" cy="129" r="1.6"/><circle cx="128" cy="124" r="1.6"/><circle cx="122" cy="127" r="1.6"/><circle cx="132" cy="129" r="1.6"/></g>';
      head += '<path class="thin" d="M100,118 L97,128 L101,129"/>';
      head += '<g transform="translate(78,102) scale(' + es + ')">' + eye(e.eye, e.fury) + brow(bl) + '</g>';
      head += '<g transform="translate(122,102) scale(' + (-es) + ',' + es + ')">' + eye(e.eye, e.fury) + brow(br) + '</g>';
      head += MOUTH[e.mouth] || MOUTH.line;
    }
    head += h.front;
    if (!sil && c.glasses) head += GLASSES[c.glasses] || GLASSES.rect;
    if (opt.headset && !sil) head += '<g class="headset"><path class="band" d="M52,100 C44,24 156,24 148,100"/><rect class="cup" x="44" y="90" width="15" height="28" rx="6"/><rect class="cup" x="141" y="90" width="15" height="28" rx="6"/><path class="boom" d="M52,116 Q58,150 86,152"/><circle class="mic" cx="88" cy="152" r="5"/></g>';
    var manpu = '';
    if (!sil) (e.manpu || []).concat(opt.manpu || []).forEach(function (m) { manpu += MANPU[m] || ''; });

    var headG = hs !== 1 ? '<g transform="translate(100,170) scale(' + hs + ') translate(-100,-170)">' : '<g>';
    var inner = chairBack + (h.back || '') + body + chairFront + cane + headG + head + manpu + '</g>';
    if (opt.flip) inner = '<g transform="translate(200,0) scale(-1,1)">' + inner + '</g>';

    var vars = '--c-skin:' + c.skin + ';--c-skin-bw:' + (c.skinBW || skinBW(c.skin)) + ';--c-hair:' + c.hairColor + ';--c-hair-bw:' + (c.hairBW || hairBW(c.hairColor)) + ';--c-shirt:' + c.shirt + ';';
    var label = opt.label != null ? opt.label : c.name;
    return '<svg class="chr' + (sil ? ' sil' : '') + (opt.cls ? ' ' + opt.cls : '') + '" viewBox="' + vb.join(' ') + '" preserveAspectRatio="' + (opt.par || shot.par) + '" style="' + vars + (opt.style || '') + '"' +
      (label ? ' role="img" aria-label="' + esc(label) + '"' : ' aria-hidden="true"') + '>' + inner + '</svg>';
  }

  /** Trames et dégradés partagés : à insérer une seule fois dans la page. */
  function defs() {
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      '<pattern id="tn-light" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#fff"/><circle cx="2.5" cy="2.5" r=".9" fill="#111"/></pattern>' +
      '<pattern id="tn-mid" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#fff"/><circle cx="2.5" cy="2.5" r="1.5" fill="#111"/></pattern>' +
      '<pattern id="tn-dark" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="4" height="4" fill="#1a1a1a"/><circle cx="2" cy="2" r=".7" fill="#777"/></pattern>' +
      '<pattern id="tn-red" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#e10600"/><circle cx="3.5" cy="3.5" r="2.1" fill="#7a0000"/></pattern>' +
      '<pattern id="tn-black" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#0b0b0b"/><circle cx="3" cy="3" r="1.2" fill="#3a3a3a"/></pattern>' +
      '<pattern id="tn-pink" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#ffe3ec"/><circle cx="4.5" cy="4.5" r="1.8" fill="#ffc2d4"/></pattern>' +
      '<pattern id="tn-grey" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#e9e6ef"/><circle cx="2.5" cy="2.5" r="1.2" fill="#b9b4c6"/></pattern>' +
      '<linearGradient id="g-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>' +
      '<mask id="m-fade" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#g-fade)"/></mask>' +
      '<pattern id="tn-grad" width="400" height="400" patternUnits="userSpaceOnUse"><rect width="400" height="400" fill="#fff"/><rect width="400" height="400" fill="url(#tn-mid)" mask="url(#m-fade)"/></pattern>' +
      '</defs></svg>';
  }

  return { face: face, defs: defs, EXPR: EXPR, SHOTS: SHOTS, HAIR: HAIR, MANPU: MANPU, scallop: scallop, skinBW: skinBW, hairBW: hairBW };
});
