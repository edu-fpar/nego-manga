/*!
 * Nego Manga — dessin d'une case : spec (js/director.js) → élément DOM.
 * Ne décide rien du récit : cadrage, forme, fond, textes et créneaux d'animation viennent de la spec.
 * setP(élément, p) applique la progression p (0 → 1) à chaque élément animé (data-at="effet début durée").
 */
(function (root) {
  'use strict';
  var P = root.Puppet, B = root.Backgrounds;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function at(slot) { var a = String(slot || 'fade 0 .3').split(/\s+/); return { fx: a[0], start: +a[1] || 0, dur: +a[2] || 0.3 }; }
  function anim(slot) { var a = at(slot); return ' fx-' + a.fx + '" data-at="' + a.start + ' ' + a.dur; }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }

  function expr(e) {
    if (typeof e === 'string') return e;
    var base = P.EXPR[e.base] || P.EXPR.neutral, o = {};
    Object.keys(base).forEach(function (k) { o[k] = base[k]; });
    Object.keys(e).forEach(function (k) { if (k !== 'base') o[k] = e[k]; });
    return o;
  }
  function charOf(ctx, who) {
    if (who === 'them') return find(ctx.manga.characters, ctx.who) || ctx.manga.characters[0];
    if (who === 'decider') return ctx.manga.decider;
    return find(ctx.manga.characters, who) || ctx.manga.characters[0];
  }
  function label(ctx, c, e) { return c.name ? c.name + (typeof e === 'string' && ctx.manga.expressions[e] ? ', ' + ctx.manga.expressions[e] : '') : ''; }

  /** Position du pantin selon le cadrage (variables lues par css/manga.css). */
  function place(shot, side) {
    var r = side !== 'l';
    switch (shot) {
      case 'gros':  return '--cx:' + (r ? '28%' : '-28%') + ';--cw:100%;--ch:100%;';
      case 'yeux':  return '--cx:0;--cw:100%;--ch:100%;';
      case 'large': return '--cx:' + (r ? '30%' : '0%') + ';--cw:70%;--ch:100%;';
      default:      return '--cx:' + (r ? '34%' : '-4%') + ';--cw:70%;--ch:96%;';
    }
  }

  function textBlock(t, s, i, ctx) {
    var r = s.side !== 'l', y, x, style = '', cls = t.type, inner = esc(t.text);
    var mw = s.long ? 'calc(100% - 24px)' : s.shot === 'gros' ? '48%' : '58%';
    if (t.type === 'caption') return '<div class="caption cap-' + (s.capPos || 'tl') + anim(t.at) + '" style="--x:10px;--y:10px">' + inner + '</div>';
    if (s.fromPlayer) {
      // réplique du joueur : au-dessus de sa silhouette de dos (à gauche), la pointe descend vers lui
      return '<div class="bubble player' + anim(t.at) + '" style="--x:10px;--y:10px;--mw:52%;--tail:18%">' + inner + '</div>';
    }
    x = r ? '12px' : (s.shot === 'gros' ? '52%' : '42%');
    if (!r && s.shot === 'gros') mw = '45%';
    var capTop = s.texts.some(function (k) { return k.type === 'caption'; }) && !/^b/.test(s.capPos || 'tl');
    y = s.sfx ? '44%' : capTop ? '30%' : '18%';
    if (s.shot === 'yeux' || s.height < 160) y = '20%';
    if (t.type === 'shout') {
      return '<div class="shout outline' + anim(t.at) + '" style="--x:' + (r ? '0px' : '38%') + ';--y:' + y + ';--spiky:' + B.spiky(s.bgSeed % 97 + i) + '"><div>' + inner + '</div></div>';
    }
    if (t.type === 'think') {
      return '<div class="think outline' + anim(t.at) + '" style="--x:' + x + ';--y:8%;--cloud:' + B.cloud(s.bgSeed % 89 + 2) + '"><div>' + inner + '</div></div>';
    }
    style = '--x:' + x + ';--y:' + y + ';--mw:' + mw + ';';
    return '<div class="' + cls + (r ? '' : ' tail-left') + anim(t.at) + '" style="' + style + '">' + inner + '</div>';
  }

  function gaugeRows(s) {
    return '<div class="gauges">' + s.gauges.map(function (g) {
      var up = g.delta > 0;
      return '<div class="gauge g-' + g.key + (up ? ' up' : ' down') + '" style="--from:' + g.from + ';--to:' + g.to + ';--max:' + g.max + '">' +
        '<b>' + esc(g.label) + '</b><div class="track"><div class="fill' + anim(s.gaugeAt) + '"></div></div>' +
        '<span class="count" data-count="' + g.from + ' ' + g.to + '">' + g.to + '</span>' +
        '<span class="delta' + anim('pop .55 .25') + '">' + (up ? '+' : '') + g.delta + '</span></div>';
    }).join('') + '</div>';
  }

  /** spec → HTMLElement */
  function render(s, ctx) {
    var el = document.createElement('div');
    var W = 390, H = s.height === 'full' ? 700 : s.height;
    el.className = 'panel sh-' + s.shape + ' k-' + s.kind + (s.target ? ' target' : '') + (s.end ? ' end-' + s.end : '');
    el.dataset.id = s.id;
    var style = s.height === 'full' ? '' : '--h:' + s.height + 'px;';
    if (s.shape === 'eclat') style += '--burst:' + B.burst(s.bgSeed % 13 + 1) + ';';
    el.setAttribute('style', style);

    var art = '';
    if (s.shot === 'jauge') art += '<div class="gauge-bg"></div>';
    else art += B.bg(s.bg, s.bgSeed, W, H, s.shot === 'gros' || s.shot === 'yeux' ? { cx: W * (s.side === 'l' ? 0.35 : 0.62), cy: H * 0.45 } : null);

    var cls = s.at ? anim(s.at) : '';
    if (s.who && s.shot !== 'duo' && s.shot !== 'objet' && s.shot !== 'vide' && s.shot !== 'jauge') {
      var c = charOf(ctx, s.who), e = expr(s.expr);
      var svg = P.face(c, e, { shot: s.shot, flip: s.side === 'l', silhouette: s.silhouette || s.who === 'decider', label: label(ctx, c, s.expr), style: place(s.shot, s.side) });
      if (s.exit) svg = '<div class="mover' + anim(s.exitAt) + '">' + svg + '</div>';
      art += '<div class="actor' + cls + '">' + svg + '</div>';
    }
    if (s.shot === 'duo') {
      var a = charOf(ctx, 'them');
      var them = P.face(a, expr(s.expr), { shot: 'moyen', label: label(ctx, a, s.expr), style: '--cx:40%;--cw:66%;--ch:94%;' });
      var other;
      if (s.who2 === 'player') other = P.face(ctx.manga.decider, 'neutral', { shot: 'dos', flip: true, label: '', cls: 'player-back', style: '--cx:-14%;--cw:68%;--ch:118%;--cy:-26%;' });
      else { var b2 = charOf(ctx, s.who2); other = P.face(b2, expr(s.expr2 || s.expr), { shot: 'moyen', flip: true, label: label(ctx, b2, s.expr2), style: '--cx:-6%;--cw:60%;--ch:86%;' }); }
      art += '<div class="actor' + cls + '">' + (s.who2 === 'player' ? them + other : other + them) + '</div>';
      if (s.spark) art += '<svg class="duel-spark" viewBox="0 0 100 60" aria-hidden="true"><path d="M8,30 L34,22 L30,32 L58,20 L52,34 L92,26 L50,44 L56,32 L26,42 L32,32Z"/></svg>';
    }
    if (s.shot === 'objet') art += '<div class="actor' + cls + '" style="--pw:' + (s.shape === 'bande' ? '78%' : '62%') + '">' + B.prop(s.prop) + '</div>';
    if (s.token) art += '<div class="token' + anim(s.token.at) + '" style="--reg:' + esc(s.token.color || '#888') + '"><span>' + esc(s.token.emoji) + '</span>' + esc(s.token.label) + '</div>';
    if (s.gauges) art += gaugeRows(s);
    (s.fx || []).forEach(function (f) { if (f.name === 'flash') art += '<div class="flash' + anim(f.at) + '"></div>'; });

    var texts = '';
    if (s.badge) texts += '<div class="badge' + anim(s.badge.at) + '" style="--y:10px">' + esc(s.badge.text) + ' ' + esc(s.badge.emoji) + '</div>';
    if (s.sfx) {
      var r = s.side !== 'l', big = s.shot === 'objet' && s.shape === 'bande';
      if (s.token) { big = false; r = true; }
      var len = s.sfx.text.length, capt = (s.texts || []).some(function (k) { return k.type === 'caption'; });
      var fs = big ? (len > 6 ? 38 : 52) : (len > 7 ? 40 : 56);
      texts += '<div class="sfx' + anim(s.sfx.at) + '" style="--x:' + (big ? '58%' : s.token ? '56%' : r ? '10px' : '52%') + ';--y:' + (big ? '30%' : s.token ? '6%' : capt ? '38%' : '12%') + ';--fs:' + fs + 'px;--rot:' + (r ? '-12deg' : '9deg') + (s.shape === 'pleine-page' ? ';--fs:96px;--x:18%;--y:38%' : '') + '">' + esc(s.sfx.text) + '</div>';
    }
    (s.texts || []).forEach(function (t, i) { texts += textBlock(t, s, i, ctx); });

    var shake = (s.fx || []).filter(function (f) { return f.name === 'shake'; })[0];
    el.innerHTML = '<div class="art' + (shake ? anim(shake.at) : '') + '">' + art + '</div><div class="texts">' + texts + '</div>';
    return el;
  }

  /** Applique la progression p (0 → 1) de la case à chaque élément animé. */
  function setP(el, p) {
    var list = el.querySelectorAll('[data-at]');
    for (var i = 0; i < list.length; i++) {
      var a = list[i].getAttribute('data-at').split(' ');
      var q = Math.max(0, Math.min(1, (p - a[0]) / a[1]));
      list[i].style.setProperty('--p', q.toFixed(3));
    }
    if (el.classList.contains('art')) return;
    var counts = el.querySelectorAll('[data-count]');
    for (var j = 0; j < counts.length; j++) {
      var c = counts[j].getAttribute('data-count').split(' '), fill = counts[j].parentNode.querySelector('.fill');
      var fp = fill ? +fill.style.getPropertyValue('--p') : p;
      counts[j].textContent = Math.round(+c[0] + (c[1] - c[0]) * fp);
    }
  }

  root.Panels = { render: render, setP: setP, expr: expr };
})(typeof self !== 'undefined' ? self : this);
