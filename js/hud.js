/*!
 * Nego Manga — HUD (jauges qui suivent la lecture) et main de jetons (glisser-lancer, toucher + « Lancer », clavier).
 * Aucun texte ici : libellés dans data/manga.fr.json (ui) et data/game.fr.json (coups, registres, profil).
 */
(function (root) {
  'use strict';
  var doc = root.document;
  var G, M, o, hudEl, handEl, shown = null, reg = null, sel = null, state = { locked: false, away: false, ended: false, g: null };
  var drag = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(s, r) { return (r || doc).querySelector(s); }
  function fxOn() { return !doc.documentElement.classList.contains('no-fx'); }

  // ---------- HUD ----------
  function buildHud() {
    var u = M.ui;
    hudEl.innerHTML =
      '<div class="h-emo" title="' + esc(u.hudEmotion) + '"><span class="h-mood" aria-hidden="true"></span><span class="pips">' + '<i></i><i></i><i></i><i></i><i></i>' + '</span><b class="num" data-k="emotion">0</b></div>' +
      '<div class="h-cell" title="' + esc(u.hudPatience) + '"><span aria-hidden="true">⏳</span><b class="num" data-k="patience">0</b></div>' +
      '<div class="h-cell" title="' + esc(u.hudPower) + '"><span aria-hidden="true">💪</span><b class="num" data-k="power">0</b></div>' +
      '<div class="h-gap" title="' + esc(u.hudGap) + '"><div class="rail"><span class="zone"></span><i class="theirs" title="' + esc(u.hudTheirs) + '"></i><i class="mine" title="' + esc(u.hudMine) + '"></i></div><b class="num" data-k="gap">0</b></div>' +
      '<button type="button" class="h-btn" data-act="profile" aria-label="' + esc(u.hudProfile) + '" title="' + esc(u.hudProfile) + '">🕵️</button>' +
      '<button type="button" class="h-btn" data-act="settings" aria-label="' + esc(u.settings) + '" title="' + esc(u.settings) + '">⚙️</button>' +
      '<button type="button" class="h-btn" data-act="quit" aria-label="' + esc(u.quit) + '" title="' + esc(u.quit) + '">✕</button>';
    hudEl.onclick = function (e) { var b = e.target.closest('[data-act]'); if (b && o['on' + b.dataset.act]) o['on' + b.dataset.act](); };
  }

  function setNum(k, v, animate) {
    var el = $('.num[data-k="' + k + '"]', hudEl);
    if (!el) return;
    var old = +el.textContent;
    el.textContent = v;
    var cell = el.parentNode;
    cell.setAttribute('aria-label', (cell.getAttribute('title') || '') + ' ' + v);
    if (animate && old !== v && fxOn()) {
      el.classList.remove('roll'); void el.offsetWidth; el.classList.add('roll');
      var f = doc.createElement('span');
      f.className = 'fly ' + (v > old ? 'up' : 'down');
      f.textContent = (v > old ? '+' : '') + (v - old);
      cell.appendChild(f);
      setTimeout(function () { f.remove(); }, 1100);
    }
  }

  /** Affiche un instantané (animé si différent du précédent). */
  function show(s) {
    if (!s) return;
    var first = !shown;
    var gap = Math.max(0, s.mine - s.theirs);
    setNum('emotion', s.emotion, !first); setNum('patience', s.patience, !first); setNum('power', s.power, !first); setNum('gap', gap, !first);
    var pips = hudEl.querySelectorAll('.pips i');
    for (var i = 0; i < pips.length; i++) pips[i].className = i < s.emotion ? 'on' : '';
    $('.h-mood', hudEl).textContent = G.moods[s.emotion] || '';
    hudEl.dataset.emo = s.emotion;
    var max = G.scale.max;
    $('.h-gap .theirs', hudEl).style.left = (s.theirs / max * 100) + '%';
    $('.h-gap .mine', hudEl).style.left = (s.mine / max * 100) + '%';
    $('.h-gap .zone', hudEl).style.cssText = 'left:' + (Math.min(s.theirs, s.mine) / max * 100) + '%;width:' + (gap / max * 100) + '%';
    hudEl.classList.toggle('low', s.patience <= 2);
    shown = s;
  }

  // ---------- main de jetons ----------
  function moveOk(m) { return state.g && root.DuelEngine.available(G, state.g, m.id); }

  function buildHand() {
    var u = M.ui;
    if (state.ended) { handEl.hidden = true; return; }
    handEl.hidden = false;
    handEl.classList.toggle('locked', state.locked);
    if (state.away) {
      handEl.innerHTML = '<div class="hand-away"><button type="button" class="big-btn" data-act="wait">⌛ ' + esc(u.wait) + '</button></div>' + lockBar();
      handEl.onclick = function (e) { var b = e.target.closest('[data-act]'); if (!b || state.locked) return; if (b.dataset.act === 'wait') o.onwait(); else if (b.dataset.act === 'more') o.onmore(); };
      return;
    }
    reg = reg || G.registers[0].id;
    var tabs = G.registers.map(function (r) {
      return '<button type="button" role="tab" class="tab" data-reg="' + r.id + '" aria-selected="' + (r.id === reg) + '" style="--reg:' + r.color + '">' + esc(r.label) + '</button>';
    }).join('');
    var toks = G.moves.filter(function (m) { return m.register === reg; }).map(function (m) {
      var ok = moveOk(m), r = G.registers.filter(function (x) { return x.id === m.register; })[0];
      return '<button type="button" class="tok' + (ok ? '' : ' used') + (sel === m.id ? ' sel' : '') + '" data-move="' + m.id + '" style="--reg:' + r.color + '"' +
        (ok ? '' : ' aria-disabled="true"') + ' aria-pressed="' + (sel === m.id) + '" aria-describedby="tok-desc-' + m.id + '">' +
        '<span class="emo" aria-hidden="true">' + m.emoji + '</span><span class="lbl">' + esc(m.label) + '</span>' +
        '<span class="sr" id="tok-desc-' + m.id + '">' + esc((M.moves[m.id] || {}).desc || '') + (ok ? '' : ' (' + esc(u.used) + ')') + '</span></button>';
    }).join('');
    handEl.innerHTML =
      '<div class="tabs" role="tablist" aria-label="' + esc(u.handLabel) + '">' + tabs + '</div>' +
      '<div class="row"><div class="toks">' + toks + '</div>' +
      '<button type="button" class="launch" data-act="launch"' + (sel ? '' : ' disabled') + '>' + esc(u.launch) + ' ➚</button></div>' +
      '<div class="tip" role="status"></div>' + lockBar();
    handEl.onclick = onHandClick;
  }
  function lockBar() { return '<div class="lockbar"><span>' + esc(M.ui.locked) + '</span><button type="button" data-act="more">↓ ' + esc(M.ui.seeMore) + '</button></div>'; }

  function onHandClick(e) {
    var t = e.target.closest('.tab'), b = e.target.closest('[data-act]'), k = e.target.closest('.tok');
    if (b && b.dataset.act === 'more') { o.onmore(); return; }
    if (state.locked) return;
    if (t) { reg = t.dataset.reg; sel = null; buildHand(); $('.tab[aria-selected="true"]', handEl).focus(); return; }
    if (b && b.dataset.act === 'launch' && sel) { launch(sel, $('.tok.sel', handEl)); return; }
    if (k) {
      if (drag && drag.moved) return;
      if (k.classList.contains('used')) return;
      if (sel === k.dataset.move) { launch(sel, k); return; }
      sel = k.dataset.move; buildHand();
      var nk = $('.tok[data-move="' + sel + '"]', handEl); if (nk) nk.focus();
      tip(sel);
    }
  }
  function tip(id) {
    var el = $('.tip', handEl), m = G.moves.filter(function (x) { return x.id === id; })[0];
    if (el && m) { el.textContent = m.emoji + ' ' + m.label + ' — ' + ((M.moves[id] || {}).desc || ''); el.classList.add('on'); clearTimeout(tip.t); tip.t = setTimeout(function () { el.classList.remove('on'); }, 2600); }
  }

  function launch(id, fromEl) {
    var rect = fromEl ? fromEl.getBoundingClientRect() : null;
    sel = null;
    o.onlaunch(id, rect);
  }

  // glisser-lancer (souris, doigt, stylet)
  function onDown(e) {
    var k = e.target.closest('.tok');
    if (!k || state.locked || k.classList.contains('used') || e.button > 0) return;
    drag = { el: k, id: k.dataset.move, x: e.clientX, y: e.clientY, moved: false, ghost: null, pid: e.pointerId };
    drag.long = setTimeout(function () { if (drag && !drag.moved) tip(drag.id); }, 550);
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved) {
      if (dy > -14 || Math.abs(dx) > Math.abs(dy)) return; // vers le haut seulement : le balayage horizontal reste au défilement de la main
      drag.moved = true; clearTimeout(drag.long);
      var r = drag.el.getBoundingClientRect();
      var g = drag.el.cloneNode(true); g.classList.add('ghost'); g.removeAttribute('id');
      g.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
      doc.body.appendChild(g); drag.ghost = g; drag.r = r;
      try { drag.el.setPointerCapture(e.pointerId); } catch (err) { /* rien */ }
      doc.documentElement.classList.add('dragging');
    }
    e.preventDefault();
    drag.ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (dx / 12) + 'deg)';
    var under = doc.elementFromPoint(e.clientX, e.clientY);
    var tgt = under && under.closest('.panel.target');
    var cur = $('.panel.target');
    if (cur) cur.classList.toggle('hover', !!tgt);
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    clearTimeout(drag.long);
    var d = drag;
    if (d.moved) {
      doc.documentElement.classList.remove('dragging');
      var under = doc.elementFromPoint(e.clientX, e.clientY);
      var tgt = under && under.closest('.panel.target');
      var cur = $('.panel.target'); if (cur) cur.classList.remove('hover');
      var gr = d.ghost.getBoundingClientRect();
      d.ghost.remove();
      if (tgt) { sel = null; o.onlaunch(d.id, gr); }
      setTimeout(function () { drag = null; }, 0);
    } else drag = null;
  }

  function init(opts) {
    o = opts; G = opts.game; M = opts.manga; hudEl = opts.hud; handEl = opts.hand;
    buildHud();
    handEl.addEventListener('pointerdown', onDown);
    root.addEventListener('pointermove', onMove, { passive: false });
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', onUp);
  }
  function setHand(s) { Object.keys(s).forEach(function (k) { state[k] = s[k]; }); buildHand(); }
  function reset() { shown = null; sel = null; reg = null; }

  // ---------- fiche « profil caché » ----------
  function profileSheet(g, onChange) {
    var u = M.ui;
    return '<h2>' + esc(u.profileTitle) + '</h2><p>' + esc(u.profileHelp) + '</p>' + G.dims.map(function (d) {
      var b = '';
      for (var v = 1; v <= 5; v++) b += '<button type="button" class="dot' + (g.guess[d.id] === v ? ' on' : '') + '" data-dim="' + d.id + '" data-v="' + v + '" aria-pressed="' + (g.guess[d.id] === v) + '" aria-label="' + esc(d.label) + ' ' + v + '">' + v + '</button>';
      return '<div class="prow"><span class="pl">' + esc(d.label) + (g.revealed[d.id] ? ' <em>👁 ' + esc(u.revealed) + '</em>' : '') + '</span><div class="dots">' + b + '</div></div>';
    }).join('');
  }

  root.Hud = { setData: function (g, m) { G = g; M = m; buildHud(); }, init: init, show: show, setHand: setHand, reset: reset, profileSheet: profileSheet, current: function () { return shown; } };
})(typeof self !== 'undefined' ? self : this);
