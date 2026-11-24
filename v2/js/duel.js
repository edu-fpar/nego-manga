/* Nego Duel — game board. Rules: js/duel-engine.js + data/game.fr.json. */
(function () {
  'use strict';
  var E = window.DuelEngine, I = window.icon;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var D = null;                 // game data
  var G = null;                 // current game state
  var cast = loadCast();        // { me: id, them: [ids] }
  var pick = { situation: null, me: null, them: [] };
  var last = null;              // last history entry (for the bubble)
  var openReg = {};             // open drawer per side

  function loadCast() { try { return JSON.parse(sessionStorage.getItem('duel.cast')) || null; } catch (e) { return null; } }
  function saveCast() { sessionStorage.setItem('duel.cast', JSON.stringify(cast)); }
  function char(id) { return D.characters.filter(function (c) { return c.id === id; })[0] || { avatar: '👤', name: '?' }; }
  function sit(id) { return E.find(D.situations, id || (G && G.situation)) || D.situations[0]; }
  function mv(id) { return E.find(D.moves, id); }
  function react(id) { return D.reactions[id] || { emoji: '•', label: id }; }
  function newSeed() { return Math.floor(Math.random() * 1e9); }

  /* ---------- theme & chrome ---------- */
  function setTheme(t) { document.documentElement.dataset.theme = t; localStorage.setItem('duel.theme', t); $('#btnTheme').innerHTML = I(t === 'dark' ? 'sun' : 'moon'); }
  function chrome() {
    $('#btnNew').innerHTML = I('dices');
    $('#btnSame').innerHTML = I('rotate-ccw');
    $('#btnLegend').innerHTML = I('circle-help');
    $('#btnV1').innerHTML = I('house');
    setTheme(document.documentElement.dataset.theme || 'light');
    $('#btnTheme').onclick = function () { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); };
    $('#btnNew').onclick = function () { location.hash = '#/'; };
    $('#btnSame').onclick = function () { if (G) start(G.situation, G.seed); };
    $('#btnLegend').onclick = legend;
  }
  function hud() {
    var h = $('#hud');
    if (!G) { h.innerHTML = ''; return; }
    var s = sit();
    h.innerHTML = '<span class="chip" title="' + esc(s.label) + '">' + s.emoji + ' ' + esc(s.label) + '</span><span class="chip" title="Tour">' + I('history') + ' ' + G.turn + '</span>';
  }

  /* ---------- setup ---------- */
  function renderSetup(preSit) {
    G = null; hud();
    if (preSit) pick.situation = preSit;
    var s = pick.situation ? sit(pick.situation) : null;
    var n = s ? s.group : 1;
    if (pick.them.length > n) pick.them = pick.them.slice(0, n);
    var grid = function (role) {
      return '<div class="avatars">' + D.characters.map(function (c) {
        var selMe = pick.me === c.id, selThem = pick.them.indexOf(c.id) >= 0;
        var sel = role === 'me' ? selMe : selThem;
        var taken = role === 'me' ? selThem : selMe;
        return '<button type="button" class="av' + (sel ? ' sel' : '') + '" data-role="' + role + '" data-id="' + c.id + '"' + (taken ? ' disabled' : '') + ' title="' + esc(c.name + ' — ' + c.desc) + '"><span class="face">' + c.avatar + '</span><span class="nm">' + esc(c.name.split(' ')[0]) + '</span></button>';
      }).join('') + '</div>';
    };
    var ok = s && pick.me && pick.them.length === n;
    $('#app').innerHTML =
      '<section class="setup">' +
      '<div class="srow"><div class="slabel">' + I('drama') + '</div><div class="sits">' + D.situations.map(function (x) {
        return '<button type="button" class="sit' + (pick.situation === x.id ? ' sel' : '') + '" data-sit="' + x.id + '"><span class="big">' + x.emoji + '</span><span class="nm">' + esc(x.label) + '</span><span class="mini">' + '👤'.repeat(x.group) + '</span></button>';
      }).join('') + '<button type="button" class="sit dice" id="rndSit" title="Au hasard">' + I('dices', 'big') + '</button></div></div>' +
      '<div class="srow"><div class="slabel" title="Moi">' + I('user') + '</div>' + grid('me') + '</div>' +
      '<div class="srow"><div class="slabel" title="L\'autre partie">' + I('users') + '<span class="cnt">' + pick.them.length + '/' + n + '</span></div>' + grid('them') + '</div>' +
      '<div class="go"><button type="button" class="play" id="goBtn"' + (ok ? '' : ' disabled') + '>' + I('play') + '</button></div>' +
      '</section>';
    $$('.sit[data-sit]').forEach(function (b) { b.onclick = function () { pick.situation = b.dataset.sit; renderSetup(); }; });
    $('#rndSit').onclick = function () { pick.situation = D.situations[Math.floor(Math.random() * D.situations.length)].id; renderSetup(); };
    $$('.av').forEach(function (b) {
      b.onclick = function () {
        var id = b.dataset.id;
        if (b.dataset.role === 'me') pick.me = id;
        else {
          var i = pick.them.indexOf(id);
          if (i >= 0) pick.them.splice(i, 1); else { pick.them.push(id); if (pick.them.length > n) pick.them.shift(); }
        }
        renderSetup();
      };
    });
    $('#goBtn').onclick = function () {
      cast = { me: pick.me, them: pick.them.slice() }; saveCast();
      location.hash = '#/play/' + pick.situation + '/' + newSeed();
    };
  }

  /* ---------- game ---------- */
  function start(situationId, seed) {
    var s = sit(situationId);
    if (!cast || !cast.me || !cast.them || cast.them.length < s.group) { pick.situation = s.id; pick.me = cast && cast.me; pick.them = (cast && cast.them || []).slice(0, s.group); return renderSetup(); }
    G = E.newGame(D, s.id, seed);
    last = null;
    closeOverlay();
    var h = '#/play/' + s.id + '/' + seed;
    if (location.hash !== h) history.replaceState(null, '', h);
    renderBoard();
  }

  function drawer(r) {
    var moves = D.moves.filter(function (m) { return m.register === r.id; });
    var open = openReg[r.side] === r.id;
    return '<div class="drawer' + (open ? ' open' : '') + '" style="--c:' + r.color + '">' +
      '<button type="button" class="tab" data-reg="' + r.id + '" data-side="' + r.side + '" aria-expanded="' + open + '" title="' + esc(r.label) + '">' + I(r.icon) + '<span>' + esc(r.label) + '</span></button>' +
      '<div class="tokens">' + moves.map(function (m) {
        var ok = E.available(D, G, m.id);
        return '<button type="button" class="token' + (ok ? '' : ' locked') + '" data-move="' + m.id + '" draggable="' + ok + '"' + (ok ? '' : ' disabled') + ' title="' + esc(m.label) + '"><span class="emo">' + m.emoji + '</span><span class="lbl">' + esc(m.label) + '</span>' + (ok ? '' : '<span class="lk">' + I('lock') + '</span>') + '</button>';
      }).join('') + '</div></div>';
  }
  function sideHTML(side) {
    var regs = D.registers.filter(function (r) { return r.side === side; });
    if (!openReg[side]) openReg[side] = regs[0].id;
    return regs.map(drawer).join('');
  }

  function flames() {
    var s = '';
    for (var i = 1; i <= 5; i++) s += '<span class="fl' + (i <= G.emotion ? ' on l' + i : '') + '">' + I('flame') + '</span>';
    return '<div class="meter flames" title="Émotion ' + G.emotion + '/5">' + s + '</div>';
  }
  function hourglass() {
    var s = '';
    for (var i = 1; i <= Math.max(G.maxPatience, G.patience); i++) s += '<i class="pip' + (i <= G.patience ? ' on' : '') + (G.patience <= 2 && i <= G.patience ? ' low' : '') + '"></i>';
    return '<div class="meter patience" title="Patience ' + G.patience + '">' + I('hourglass') + '<span class="pips">' + s + '</span></div>';
  }
  function powerMeter() {
    var s = '';
    for (var i = 1; i <= 10; i++) s += '<i class="seg' + (i <= G.power ? ' on' : '') + (i >= 7 && i <= G.power ? ' hi' : '') + '"></i>';
    return '<div class="meter power" title="Mon rapport de force ' + G.power + '/10">' + I('biceps-flexed') + '<span class="segs">' + s + '</span></div>';
  }

  function seats() {
    var mood = D.moods[G.emotion];
    var people = cast.them.slice(0, G.group).map(function (id) { return char(id); });
    var html = '';
    if (G.presence === 'away') {
      return '<div class="seats away"><div class="door">' + I('door-closed', 'huge') + '<span class="back">' + G.awayTurns + '</span></div>' +
        '<button type="button" class="waitbtn" id="waitBtn" title="Attendre">' + I('hourglass') + '</button></div>';
    }
    if (G.presence === 'gone') {
      return '<div class="seats gone"><div class="door">' + I('door-open', 'huge') + I('heart-crack', 'broken') + '</div></div>';
    }
    people.forEach(function (c, i) {
      if (i > 0) html += G.framed ? '<span class="link ok" title="Alignés">' + I('link-2') + '</span>' : '<span class="link bad" title="Désaccord">' + I('arrow-left-right') + '</span>';
      html += '<div class="seat' + (G.emotion >= 4 ? ' hot' : '') + '" title="' + esc(c.name) + '"><span class="face">' + c.avatar + '</span><span class="mood">' + mood + '</span>' + (i === 0 && G.group > 1 && G.framed ? '<span class="badge spk">☝️</span>' : '') + '</div>';
    });
    if (G.deciderPresent) html += '<span class="link boss">' + I('crown') + '</span><div class="seat boss" title="Décideur"><span class="face">🧑‍💼</span><span class="badge">👑</span></div>';
    return '<div class="seats">' + html + '</div>';
  }

  function profileCard() {
    return '<div class="profile" title="Profil caché">' + D.dims.map(function (d) {
      var dots = '';
      for (var v = 1; v <= 5; v++) {
        var cls = 'dot';
        if (G.guess[d.id] === v) cls += ' guess';
        if ((G.revealed[d.id] || G.status !== 'play') && G.profile[d.id] === v) cls += ' truth';
        dots += '<button type="button" class="' + cls + '" data-dim="' + d.id + '" data-v="' + v + '" title="' + esc(d.label) + ' : ' + v + '"></button>';
      }
      return '<div class="prow" style="--dc:var(--d-' + d.id + ')"><span class="pi" title="' + esc(d.label) + '">' + I(d.icon) + '</span>' + dots + '<span class="pq">' + (G.revealed[d.id] ? I('eye') : '?') + '</span></div>';
    }).join('') + '</div>';
  }

  function shareBar() {
    var max = D.scale.max, pct = function (v) { return (100 * v / max) + '%'; };
    var t = G.theirs, m = G.mine, b = sit().batna;
    var ticks = '';
    for (var i = 0; i <= max; i++) ticks += '<span class="tk" style="left:' + pct(i) + '">' + i + '</span>';
    return '<div class="share" title="Ma part">' +
      '<div class="track">' +
      '<div class="seg secured" style="width:' + pct(Math.min(t, m)) + '"></div>' +
      '<div class="seg gap" style="left:' + pct(Math.min(t, m)) + ';width:' + pct(Math.max(0, m - t)) + '"></div>' +
      (b != null ? '<div class="batna" style="left:' + pct(b) + '" title="Mon alternative">' + I('door-open') + '</div>' : '') +
      '<div class="mk them" style="left:' + pct(t) + '"><span>' + char(cast.them[0]).avatar + '</span></div>' +
      '<div class="mk me" style="left:' + pct(m) + '"><span>' + char(cast.me).avatar + '</span></div>' +
      '</div><div class="ticks">' + ticks + '</div></div>';
  }

  function deltaChips(d) {
    var out = [];
    var chip = function (ic, v, good, title) { out.push('<span class="dc ' + (good ? 'good' : 'bad') + '" title="' + title + '">' + I(ic) + (v > 0 ? '+' : '') + v + '</span>'); };
    if (d.theirs) chip('hand-coins', d.theirs, d.theirs > 0, 'Leur offre');
    if (d.mine) chip('target', d.mine, d.mine > 0, 'Ma demande');
    if (d.emotion) chip('flame', d.emotion, d.emotion < 0, 'Émotion');
    if (d.power) chip('biceps-flexed', d.power, d.power > 0, 'Mon rapport de force');
    if (d.patience) chip('hourglass', d.patience, d.patience > 0, 'Patience');
    return out.join('');
  }
  function bubble() {
    if (!last) { var s = sit(); return '<div class="bubble idle"><span class="r1">' + s.emoji + '</span></div>'; }
    var ev = last.events.map(function (e) { var r = react(e); return '<span class="r" title="' + esc(r.label) + '">' + r.emoji + '</span>'; });
    var m = last.move === 'wait' ? { emoji: '⏳', label: 'Attendre' } : mv(last.move);
    return '<div class="bubble pop"><span class="played" title="' + esc(m.label) + '">' + m.emoji + '</span>' + I('play', 'arr') + '<span class="r1">' + ev[0] + '</span>' + ev.slice(1).join('') + '<span class="dcs">' + deltaChips(last.delta) + '</span></div>';
  }

  function historyHTML() {
    var cols = G.history.map(function (h) {
      var m = h.move === 'wait' ? { emoji: '⏳', label: 'Attendre' } : mv(h.move);
      var d = h.delta, marks = '';
      if (d.theirs > 0) marks += '<i class="hp good">▲' + d.theirs + '</i>';
      if (d.theirs < 0) marks += '<i class="hp bad">▼' + (-d.theirs) + '</i>';
      if (d.mine < 0) marks += '<i class="hp bad">◀' + (-d.mine) + '</i>';
      if (d.emotion > 0) marks += '<i class="hp hot">' + '•'.repeat(d.emotion) + '</i>';
      return '<div class="hcol" title="' + esc(m.label + ' → ' + h.events.map(function (e) { return react(e).label; }).join(', ')) + '"><span class="hn">' + h.turn + '</span><span class="hm">' + m.emoji + '</span><span class="hr">' + h.events.map(function (e) { return react(e).emoji; }).join('') + '</span><span class="hmk">' + marks + '</span></div>';
    }).join('');
    var empty = '';
    for (var i = G.history.length; i < Math.max(G.history.length + 1, G.maxPatience); i++) empty += '<div class="hcol empty"><span class="hn">' + (i + 1) + '</span></div>';
    return '<div class="hist"><span class="hicon">' + I('history') + '</span><div class="hrow" id="hrow">' + cols + empty + '</div></div>';
  }

  function renderBoard() {
    hud();
    $('#app').innerHTML =
      '<div class="board">' +
      '<aside class="side left">' + sideHTML('left') + '</aside>' +
      '<section class="table" id="table">' +
      '<div class="themzone">' + seats() + bubble() + '<div class="meters">' + flames() + hourglass() + '</div>' + profileCard() + '</div>' +
      '<div class="mid">' + shareBar() + '</div>' +
      '<div class="mezone"><div class="seat me" title="' + esc(char(cast.me).name) + '"><span class="face">' + char(cast.me).avatar + '</span></div>' + powerMeter() + '</div>' +
      '</section>' +
      '<aside class="side right">' + sideHTML('right') + '</aside>' +
      '</div>' + historyHTML();
    bindBoard();
    var hr = $('#hrow'); if (hr) hr.scrollLeft = hr.scrollWidth;
    if (G.status !== 'play') setTimeout(endScreen, reduced ? 0 : 900);
  }

  function bindBoard() {
    $$('.tab').forEach(function (b) { b.onclick = function () { openReg[b.dataset.side] = b.dataset.reg; renderBoard(); }; });
    $$('.token').forEach(function (b) {
      b.onclick = function () { doMove(b.dataset.move); };
      b.ondragstart = function (e) { e.dataTransfer.setData('text/plain', b.dataset.move); e.dataTransfer.effectAllowed = 'move'; $('#table').classList.add('dropping'); };
      b.ondragend = function () { $('#table').classList.remove('dropping', 'over'); };
    });
    var t = $('#table');
    t.ondragover = function (e) { e.preventDefault(); t.classList.add('over'); };
    t.ondragleave = function () { t.classList.remove('over'); };
    t.ondrop = function (e) { e.preventDefault(); t.classList.remove('over', 'dropping'); var id = e.dataTransfer.getData('text/plain'); if (id) doMove(id); };
    $$('.profile .dot').forEach(function (b) {
      b.onclick = function () { var d = b.dataset.dim, v = Number(b.dataset.v); G.guess[d] = G.guess[d] === v ? null : v; renderBoard(); };
    });
    var w = $('#waitBtn'); if (w) w.onclick = function () { last = E.wait(D, G); renderBoard(); };
  }

  function doMove(id) {
    var e = E.play(D, G, id);
    if (!e) return;
    last = e;
    renderBoard();
    var t = $('#table');
    if (!reduced && t) {
      if (e.delta.emotion > 0) t.classList.add('shake');
      if (e.events.indexOf('deal') >= 0) t.classList.add('win');
    }
  }

  /* ---------- end ---------- */
  function pie(share, max) {
    var a = 2 * Math.PI * share / max, r = 46, cx = 50, cy = 50;
    var x = cx + r * Math.sin(a), y = cy - r * Math.cos(a), large = share / max > 0.5 ? 1 : 0;
    var slice = share >= max ? '<circle cx="50" cy="50" r="46" class="pmine"/>' : share <= 0 ? '' : '<path class="pmine" d="M50,50 L50,4 A46,46 0 ' + large + ',1 ' + x.toFixed(2) + ',' + y.toFixed(2) + ' Z"/>';
    return '<svg viewBox="0 0 100 100" class="pie"><circle cx="50" cy="50" r="46" class="pthem"/>' + slice + '<text x="50" y="58" text-anchor="middle">' + share + '/' + max + '</text></svg>';
  }
  function endScreen() {
    if (!G || G.status === 'play') return;
    var won = G.status === 'won';
    var b = sit().batna;
    var good = won && (b == null || G.deal >= b);
    var pg = E.pegs(D, G);
    var pegIcon = { exact: '●', near: '◐', miss: '○', none: '·' };
    var rows = D.dims.map(function (d) {
      var dots = '';
      for (var v = 1; v <= 5; v++) dots += '<i class="dot' + (G.profile[d.id] === v ? ' truth' : '') + (G.guess[d.id] === v ? ' guess' : '') + '"></i>';
      return '<div class="prow" style="--dc:var(--d-' + d.id + ')"><span class="pi" title="' + esc(d.label) + '">' + I(d.icon) + '</span>' + dots + '<span class="peg ' + pg[d.id] + '">' + pegIcon[pg[d.id]] + '</span></div>';
    }).join('');
    var head = won
      ? '<div class="res ' + (good ? 'good' : 'meh') + '"><span class="big">' + (good ? '🤝' : '😬') + '</span>' + I(good ? 'trophy' : 'door-open', 'resi') + '</div>' + pie(G.deal, D.scale.max)
      : '<div class="res bad"><span class="big">🚪</span>' + I('heart-crack', 'resi') + '</div>' + pie(0, D.scale.max);
    openOverlay('<div class="endcard">' + head +
      '<div class="profile end">' + rows + '</div>' +
      '<div class="endbtns"><button type="button" class="ib big" id="eSame" title="Même profil">' + I('rotate-ccw') + '</button>' +
      '<button type="button" class="ib big" id="eNew" title="Nouvelle partie">' + I('dices') + '</button>' +
      '<button type="button" class="ib big" id="eLook" title="Voir le plateau">' + I('eye') + '</button></div></div>');
    $('#eSame').onclick = function () { start(G.situation, G.seed); };
    $('#eNew').onclick = function () { closeOverlay(); start(G.situation, newSeed()); };
    $('#eLook').onclick = closeOverlay;
    if (good && !reduced) confetti();
  }
  function confetti() {
    var box = document.createElement('div'); box.className = 'confetti';
    for (var i = 0; i < 40; i++) { var p = document.createElement('i'); p.style.left = Math.random() * 100 + '%'; p.style.animationDelay = Math.random() * .4 + 's'; p.style.background = ['#4dabf7', '#ffa94d', '#63e6be', '#f783ac', '#b197fc'][i % 5]; box.appendChild(p); }
    document.body.appendChild(box); setTimeout(function () { box.remove(); }, 2200);
  }

  /* ---------- legend (icons only, one word each) ---------- */
  function legend() {
    var item = function (vis, word) { return '<div class="lg"><span class="lv">' + vis + '</span><span>' + word + '</span></div>'; };
    openOverlay('<div class="endcard legend">' +
      item(I('flame'), 'Émotion') + item(I('hourglass'), 'Patience') + item(I('biceps-flexed'), 'Mon rapport de force') +
      item('<span class="sw secured"></span>', 'Acquis') + item('<span class="sw gap"></span>', 'Écart') + item(I('door-open'), 'Mon alternative') +
      D.dims.map(function (d) { return item(I(d.icon), d.label); }).join('') +
      item('●', 'Exact') + item('◐', 'À 1 près') + item('○', 'Faux') +
      item(I('arrow-left-right'), 'Désaccord') + item(I('link-2'), 'Alignés') + item(I('crown'), 'Décideur') +
      '<div class="endbtns"><button type="button" class="ib big" id="lgClose">' + I('x') + '</button></div></div>');
    $('#lgClose').onclick = closeOverlay;
  }

  function openOverlay(html) { var o = $('#overlay'); o.innerHTML = html; o.hidden = false; o.onclick = function (e) { if (e.target === o) closeOverlay(); }; }
  function closeOverlay() { var o = $('#overlay'); o.hidden = true; o.innerHTML = ''; }

  /* ---------- routing ---------- */
  function route() {
    var p = location.hash.replace(/^#\/?/, '').split('/');
    if (p[0] === 'play' && p[1]) {
      var seed = parseInt(p[2], 10);
      if (!isNaN(seed) && G && G.situation === p[1] && G.seed === seed) return renderBoard();
      return start(p[1], isNaN(seed) ? newSeed() : seed);
    }
    closeOverlay();
    renderSetup();
  }

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeOverlay(); });
  document.addEventListener('DOMContentLoaded', function () {
    chrome();
    fetch('data/game.fr.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
      D = d;
      window.addEventListener('hashchange', route);
      route();
    }, function () { $('#app').innerHTML = '<p class="err">' + I('x') + ' data/game.fr.json</p>'; });
  });
  window.NegoDuel = { get: function () { return G; } };
})();
