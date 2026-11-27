/*!
 * Nego Manga — habillage « stream » : bandeau LIVE, facecam du coach, chat de spectateurs fictifs, alertes.
 * Ordinateur (≥ 1024 px) : colonnes autour du manga. Mobile : petite bulle du coach et quelques messages éphémères.
 * Les 💡 « tuyaux » (indices) n'arrivent qu'après trois coups ratés (règle du cahier des charges, archive/v1/SPECS.md).
 * Tout le texte vient de data/manga.fr.json (ui, stream) ; le tirage des messages suit la graine de la partie.
 */
(function (root) {
  'use strict';
  var doc = root.document, html = doc.documentElement;
  var G, M, opts, game = null, ctx = null, rng = Math.random, fails = 0, missed = [], tipsUsed = {}, concepts = {}, nViewers = 0, timers = [];

  function $(s) { return doc.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fill(t, o) { return String(t || '').replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ''; }); }
  function pick(list) { return list && list.length ? list[Math.floor(rng() * list.length)] : ''; }
  function hue(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function later(fn, ms) { timers.push(setTimeout(fn, html.classList.contains('no-fx') ? Math.min(ms, 60) : ms)); }
  function wide() { return root.innerWidth >= 1024; }

  // ---------- coach ----------
  function coachChar() {
    var id = opts.settings().coach;
    var c = M.characters.filter(function (x) { return x.id === id; })[0];
    if (!c) { var others = M.characters.filter(function (x) { return !ctx || x.id !== ctx.who; }); c = others[(game ? game.seed : 3) % others.length]; }
    return c;
  }
  function coachSay(text, expr, tone) {
    var c = coachChar(), el = $('#cam');
    el.innerHTML = '<div class="cam-frame"><div class="cam-face">' + root.Puppet.face(c, expr || 'neutral', { shot: 'moyen', headset: true, label: '' }) + '</div>' +
      '<span class="cam-tag">● ' + esc(M.ui.coachName) + '</span></div>' +
      '<p class="cam-say tone-' + (tone || 'neutral') + '">' + esc(text) + '</p>';
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    clearTimeout(coachSay.t);
    if (!wide()) coachSay.t = setTimeout(function () { el.classList.remove('pop'); }, 5500);
  }

  // ---------- chat ----------
  function post(name, text, cls) {
    if (!opts.settings().chat) { if (cls === 'tip') coachSay(text, 'thinking', 'neutral'); return; }
    var box = $('#chat .msgs'), line = doc.createElement('div');
    line.className = 'msg ' + (cls || '');
    line.innerHTML = '<b style="--h:' + hue(name) + '">' + esc(name) + '</b> ' + esc(text);
    box.appendChild(line);
    while (box.children.length > 40) box.removeChild(box.firstChild);
    box.scrollTop = box.scrollHeight;
    if (!wide()) {   // mobile : message éphémère
      var f = doc.createElement('div'); f.className = 'float-msg ' + (cls || ''); f.innerHTML = line.innerHTML;
      $('#floats').appendChild(f);
      while ($('#floats').children.length > 2) $('#floats').removeChild($('#floats').firstChild);
      setTimeout(function () { f.remove(); }, cls === 'tip' ? 9000 : 4200);
    }
  }
  var lastViewer = '';
  function viewer() { var v = pick(M.stream.viewers); if (v === lastViewer) v = M.stream.viewers[(M.stream.viewers.indexOf(v) + 1) % M.stream.viewers.length]; lastViewer = v; return v; }

  // ---------- alertes ----------
  function alert(kind, text) {
    var a = doc.createElement('div');
    a.className = 'alert ' + kind;
    a.innerHTML = '<b>' + (kind === 'concept' ? '🔔 ' + esc(M.ui.alertConcept) : '⚠️ ' + esc(M.ui.alertTrap)) + '</b><span>' + esc(text) + '</span>';
    $('#alerts').appendChild(a);
    setTimeout(function () { a.classList.add('out'); }, 4800);
    setTimeout(function () { a.remove(); }, 5400);
  }

  // ---------- indices (3 coups ratés) ----------
  function tip(recent) {
    var list = M.stream.tips, i, j;
    // d'abord un tuyau lié aux réactions ratées récentes (de la plus récente à la plus ancienne), puis au profil
    for (j = recent.length - 1; j >= 0; j--)
      for (i = 0; i < list.length; i++)
        if (!tipsUsed[i] && list[i].react && list[i].react.indexOf(recent[j]) >= 0) { tipsUsed[i] = true; return list[i].text; }
    for (i = 0; i < list.length; i++)
      if (!tipsUsed[i] && !list[i].react && root.DuelEngine.matches(list[i]['if'] || {}, game)) { tipsUsed[i] = true; return list[i].text; }
    return null;
  }

  function band(snap) {
    snap = snap || game;
    var sit = G.situations.filter(function (s) { return s.id === game.situation; })[0] || {};
    $('#liveband').innerHTML = '<span class="live">● ' + esc(M.ui.live) + '</span><b>' + esc(fill(M.ui.liveTitle, { situation: sit.label })) + '</b>' +
      '<span>' + esc(fill(M.ui.liveTurn, { turn: snap.turn })) + '</span><span>⏳ ' + snap.patience + '</span><span class="viewers">👁 ' + esc(fill(M.ui.viewers, { n: nViewers })) + '</span>';
  }

  function init(o) { opts = o; G = o.game; M = o.manga; $('#chat .title').textContent = M.ui.chatTitle; apply(); root.addEventListener('resize', apply); }
  function apply() {
    var s = opts.settings();
    html.classList.toggle('stream', !!s.stream && wide());
    html.classList.toggle('no-chat', !s.chat);
  }

  function start(g, c) {
    timers.forEach(clearTimeout); timers = [];
    game = g; ctx = c; rng = root.DuelEngine.rng(g.seed * 101 + 7); fails = 0; missed = []; tipsUsed = {}; concepts = {};
    nViewers = 40 + Math.floor(rng() * 160);
    $('#chat .msgs').innerHTML = ''; $('#floats').innerHTML = ''; $('#alerts').innerHTML = '';
    band(); apply();
    coachSay(M.ui.coachHello, 'happy', 'neutral');
    later(function () { post(viewer(), pick(M.stream.start)); }, 600);
    later(function () { post(viewer(), pick(M.stream.start)); }, 1500);
  }

  /** Appelé quand la case qui montre la conséquence passe le milieu de l'écran. */
  function turn(out, log, g) {
    game = g; nViewers += Math.floor(rng() * 9) - 2;
    var end = out.ended;
    coachSay(end ? (g.status === 'won' ? M.ui.coachEndWon : M.ui.coachEndLost) + ' ' + (out.coach.text || '') : out.coach.text, out.coach.expr, out.tone);
    // spectateurs
    var lines = (M.stream.react[out.react] || []).concat(M.stream.react[out.events[out.events.length - 1]] || []);
    var n = 1 + Math.floor(rng() * 2);
    for (var i = 0; i < n; i++) (function (k) {
      later(function () { post(viewer(), k === 0 && lines.length ? pick(lines) : pick(M.stream.tones[out.tone] || M.stream.tones.neutral)); }, 350 + k * 700 + rng() * 400);
    })(i);
    // alertes : concept mis en œuvre, piège
    if (out.concept && !concepts[out.concept]) { concepts[out.concept] = true; alert('concept', out.concept + ' · ' + M.concepts[out.concept]); }
    var trap = M.stream.traps[out.react] || M.stream.traps[out.events[out.events.length - 1]];
    if (trap) alert('trap', trap);
    // indice après trois coups ratés
    if (out.tone === 'bad') { fails++; missed.push(out.react); }
    if (fails >= 3 && !end) {
      var t = tip(missed);
      fails = 0; missed = [];
      if (t) later(function () { post(M.ui.tipName, '💡 ' + t, 'tip'); }, 1800);
    }
  }

  root.Stream = { setData: function (g, m) { G = g; M = m; }, init: init, start: start, turn: turn, apply: apply, band: function (s) { if (game) band(s); } };
})(typeof self !== 'undefined' ? self : this);
