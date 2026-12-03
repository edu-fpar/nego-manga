/*!
 * Nego Manga — écrans (accueil → choix → partie → fin), routage par #, réglages.
 * Routes : #/  ·  #/choose[/<situation>]  ·  #/play/<situation>/<graine>[/<interlocuteur>]
 * Scénarios : ?scenario=<id> (bibliothèque scenarios/index.json), ?md=<adresse d'un .md>, ?z=<texte compressé>, ou fichier ouvert / déposé.
 * Langue : ?lang=fr|en|es (js/i18n.js). Changer de langue recharge la page et rejoue les coups de la partie en cours.
 */
(function (root) {
  'use strict';
  var doc = root.document, html = doc.documentElement;
  var E = root.DuelEngine, D = root.Director, P = root.Panels, B = root.Backgrounds, PU = root.Puppet;
  var pending = [];
  var LANG = 'fr', RESUME = 'nego-manga.resume';
  var G0, M0, SC = null, LIB = [];   // données de base, scénario actif, bibliothèque
  var G, M, S = { style: 'encre', fx: true, who: null, coach: null, stream: true, chat: true, drama: true }, game = null, ctx = null, log = [], busy = false, waitFor = null, coachTimer = 0;
  var KEY = 'nego-manga-v3';

  function $(s, r) { return (r || doc).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { var v = JSON.parse(root.localStorage.getItem(KEY) || '{}'); Object.keys(v).forEach(function (k) { S[k] = v[k]; }); } catch (e) { /* stockage indisponible */ } }
  function save() { try { root.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* stockage indisponible */ } }
  function reduced() { return root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  // bascule dramatique : émotion ≥ 4 (au fil de la lecture) → style « choc », une seule case flash ; sinon style choisi
  var hot = false;
  function drama(snap) {
    var h = !!(S.drama && snap && snap.emotion >= 4 && snap.status !== 'won');
    if (h === hot) return;
    hot = h;
    if (h && !html.classList.contains('no-fx')) {
      var f = doc.createElement('div'); f.className = 'drama-flash'; doc.body.appendChild(f);
      setTimeout(function () { f.remove(); }, 400);   // un seul flash (≤ 3 par seconde)
    }
    html.dataset.style = h ? 'choc' : S.style;
  }
  var URL_STYLE = (new URLSearchParams(location.search).get('style') || '').replace(/[^\w-]/g, '');   // ?style=… (liens, captures) : sans l'enregistrer
  function applySettings() {
    if (URL_STYLE) { S.style = URL_STYLE; URL_STYLE = ''; }
    html.dataset.style = hot ? 'choc' : S.style;
    html.classList.toggle('no-fx', !S.fx || reduced());
    if (root.Scroll) root.Scroll.setStill(!S.fx || reduced());
    if (root.Stream && G) root.Stream.apply();
  }
  function charOf(id) { return M.characters.filter(function (c) { return c.id === id; })[0] || null; }
  function screen(id) { ['home', 'choose', 'play'].forEach(function (s) { $('#' + s).hidden = s !== id; }); html.dataset.screen = id; }
  function say(text) { var a = $('#live'); a.textContent = ''; setTimeout(function () { a.textContent = text; }, 30); }

  // ---------- accueil ----------
  function home() {
    screen('home'); hot = false; applySettings();
    var c = M.characters[Math.floor(Math.random() * M.characters.length)];
    $('#home').innerHTML =
      '<div class="cover"><div class="art">' + B.bg('vitesse', 7, 390, 600, { cx: 230, cy: 330 }) +
      '<div class="actor">' + PU.face(c, 'smug', { shot: 'gros', label: '', style: '--cx:6%;--cw:88%;--ch:58%' }) + '</div></div>' +
      '<h1 class="title">' + esc(M.ui.homeTitle) + '</h1>' +
      '<p class="sub">' + esc(M.ui.homeSub) + '</p>' +
      '<a class="big-btn" href="#/choose">' + esc(M.ui.play) + ' ▶</a>' + langChips('home-langs') + '<a class="home-teacher" href="teacher.html?lang=' + LANG + '">🎓 ' + esc(M.ui.teacherLink) + '</a>' +
      '<button type="button" class="home-teacher home-intro" data-act="intro">🎬 ' + esc(M.ui.introLink) + '</button></div>';
  }

  // ---------- choix ----------
  var pick = { sit: 'angry', who: null };
  function choose(sit) {
    screen('choose'); hot = false; applySettings();
    if (sit) pick.sit = sit;
    if (pick.who == null) pick.who = null; // rien par défaut : l'apprenant choisit
    var u = M.ui;
    if (!SC && pick.sit === 'scenario') pick.sit = 'angry';
    var libHtml = '<h2>' + esc(u.scenarios) + '</h2><p class="help">' + esc(u.scenariosHelp) + '</p>';
    var inLib = !!(SC && SC.id && LIB.some(function (x) { return x.id === SC.id && x.lang === LANG; }));
    if (SC && !inLib) libHtml += '<div class="sc-active"><b>📖 ' + esc(SC.sc.title) + '</b>' + (SC.sc.description ? '<p>' + esc(SC.sc.description) + '</p>' : '') +
      '<button type="button" class="chip" data-act="leave">✕ ' + esc(u.leaveScenario) + '</button></div>';
    if (scenarioErrors) libHtml += '<div class="sc-errors"><b>' + esc(u.scenarioErrors) + '</b><ul>' + scenarioErrors.slice(0, 8).map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul></div>';
    libHtml += '<div class="grid lib">' + LIB.filter(function (x) { return x.lang === LANG; }).map(function (x) {
      var cur = !!(SC && SC.id === x.id);
      return '<a class="card scen" href="?scenario=' + encodeURIComponent(x.id) + '&lang=' + LANG + '#/choose/scenario" aria-current="' + cur + '"><b>' + (cur ? '✓ ' : '') + esc(x.title) + '</b><small>' + esc(x.description) + '</small></a>';
    }).join('') + '</div>' +
      (inLib ? '<div class="sc-leave"><button type="button" class="chip" data-act="leave">✕ ' + esc(u.leaveScenario) + '</button></div>' : '') +
      '<div class="openfile"><label class="chip">📂 ' + esc(u.openFile) + '<input type="file" accept=".md,.markdown,.txt,text/markdown" hidden id="mdfile"></label><small>' + esc(u.dropHint) + '</small><button type="button" class="chip" data-act="share">🔗 ' + esc(u.share) + '</button><button type="button" class="chip" data-act="scorm">📦 SCORM</button></div>';
    var sits = G.situations.map(function (s) {
      return '<button type="button" class="card sit" data-sit="' + s.id + '" aria-pressed="' + (pick.sit === s.id) + '"><span class="emo">' + s.emoji + '</span>' + esc(s.label) + '</button>';
    }).join('');
    var cast = M.characters.map(function (c) {
      return '<button type="button" class="card who" data-who="' + c.id + '" aria-pressed="' + (pick.who === c.id) + '">' +
        '<span class="face">' + PU.face(c, 'neutral', { label: '' }) + '</span><b>' + esc(c.name) + '</b><small>' + esc(c.desc) + '</small></button>';
    }).join('');
    var styles = M.styles.map(function (s) {
      var spec = { id: 'v-' + s.id, kind: 'demo', shape: 'droite', height: 120, bg: 'vitesse', bgSeed: 3, shot: 'gros', who: 'them', expr: 'angry', side: 'r', texts: [], fx: [], sfx: { text: 'BAM!', at: 'pop 0 .1' } };
      var el = P.render(spec, { manga: M, who: pick.who || 'mei' });
      return '<button type="button" class="card sty" data-style="' + s.id + '" data-pick="' + s.id + '" aria-pressed="' + (S.style === s.id) + '">' + el.outerHTML + '<b>' + esc(s.label) + '</b></button>';
    }).join('');
    $('#choose').innerHTML =
      '<a class="back" href="#/">← ' + esc(u.back) + '</a>' +
      libHtml +
      '<h2>' + esc(SC ? u.freePlay : u.chooseSituation) + '</h2><div class="grid sits">' + sits + '</div>' +
      '<h2>' + esc(u.chooseWho) + '</h2><p class="help">' + esc(u.chooseWhoHelp) + '</p><div class="grid cast">' + cast + '</div>' +
      '<h2>' + esc(u.chooseCoach) + '</h2><div class="grid coaches">' + M.characters.map(function (c) {
        return '<button type="button" class="card coach" data-coach="' + c.id + '" aria-pressed="' + (S.coach === c.id) + '" title="' + esc(c.name) + '"><span class="face">' + PU.face(c, 'happy', { label: '', headset: true }) + '</span><small>' + esc(c.name.split(' ')[0]) + '</small></button>';
      }).join('') + '</div>' +
      '<h2>' + esc(u.chooseStyle) + '</h2><div class="grid styles">' + styles + '</div>' +
      '<div class="go"><button type="button" class="big-btn" id="start"' + (pick.who ? '' : ' disabled') + '>' + esc(u.start) + ' ▶</button></div>';
    $('#choose').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.act === 'leave') { deactivate(); scenarioErrors = null; history.replaceState(null, '', location.pathname + '?lang=' + LANG + '#/choose'); choose(); return; }
      if (b.dataset.sit) { if (b.dataset.sit !== 'scenario' && SC) { deactivate(); history.replaceState(null, '', location.pathname + '?lang=' + LANG + '#/choose'); } pick.sit = b.dataset.sit; }
      if (b.dataset.who) pick.who = b.dataset.who;
      if (b.dataset.coach) { S.coach = S.coach === b.dataset.coach ? null : b.dataset.coach; save(); }
      if (b.dataset.pick) { S.style = b.dataset.pick; save(); applySettings(); }
      if (b.id === 'start') { S.who = pick.who; save(); location.hash = '#/play/' + pick.sit + '/' + (1 + Math.floor(Math.random() * 99999)) + '/' + pick.who; return; }
      var y = root.scrollY; choose(); root.scrollTo(0, y);
    };
    var fi = $('#mdfile'); if (fi) fi.onchange = function () { readFile(fi.files[0]); };
  }

  // ---------- partie ----------
  function start(sit, seed, who, moves) {
    screen('play');
    root.scrollTo(0, 0);
    if (sit === 'scenario' && !SC) { choose(); return; }
    game = E.newGame(G, sit, seed);
    if (sit === 'scenario' && SC.sc.profile) Object.keys(SC.sc.profile).forEach(function (k) { game.profile[k] = SC.sc.profile[k]; });
    ctx = { game: G, manga: M, who: who, seed: seed };
    log = []; busy = false; waitFor = null; pending = [];
    $('#strip').innerHTML = '';
    root.Scroll.reset();
    root.Hud.reset();
    var op = D.opening(ctx, game);
    append(op.panels);
    root.Hud.show(D.snapshot(game));
    hot = false; drama(D.snapshot(game));
    root.Hud.setHand({ g: game, locked: false, away: false, ended: false });
    say(op.aria);
    root.Stream.start(game, ctx);
    if (moves && moves.length) replay(moves);
  }

  /** Rejoue des coups sans animation ni commentaires (changement de langue, reprise SCORM). */
  function replay(moves) {
    moves.forEach(function (m) {
      if (game.status !== 'play') return;
      var entry = m === 'wait' ? E.wait(G, game) : E.play(G, game, m);
      if (!entry) return;
      var out = D.turn(ctx, entry, game);
      log.push({ move: entry.move, react: out.react, tone: out.tone, concept: out.concept, events: out.events });
      append(out.panels);
    });
    var snap = D.snapshot(game);
    root.Hud.show(snap); root.Stream.band(snap); drama(snap);
    if (game.status !== 'play') { root.Hud.setHand({ g: game, ended: true, locked: false }); recap(); }
    else root.Hud.setHand({ g: game, away: game.presence === 'away', locked: false });
    var last = $('#strip').lastElementChild;
    if (last) setTimeout(function () { last.scrollIntoView({ block: 'center' }); }, 60);
  }
  function moveList() { return log.map(function (l) { return l.move; }); }

  function append(specs) {
    var strip = $('#strip'), els = [];
    var old = strip.querySelector('.panel.target'); if (old) old.classList.remove('target');
    [].forEach.call(strip.querySelectorAll('.k-table'), function (t) { t.classList.add('past'); });
    specs.forEach(function (s) {
      var el = P.render(s, ctx);
      if (s.hud) el._hud = s.hud;
      strip.appendChild(el); els.push(el);
    });
    root.Scroll.add(els);
    return els;
  }

  function fly(fromRect, done) {
    var tgt = $('#strip .panel.target');
    if (!fromRect || !tgt || html.classList.contains('no-fx')) return done();
    var t = tgt.getBoundingClientRect();
    var g = doc.createElement('div');
    g.className = 'tok ghost flying';
    g.style.cssText = 'left:' + fromRect.left + 'px;top:' + fromRect.top + 'px;width:' + fromRect.width + 'px;height:' + fromRect.height + 'px';
    doc.body.appendChild(g);
    var dx = t.left + t.width * 0.62 - (fromRect.left + fromRect.width / 2), dy = Math.max(t.top, 60) + Math.min(t.height, 200) * 0.4 - (fromRect.top + fromRect.height / 2);
    requestAnimationFrame(function () { g.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(18deg) scale(.4)'; g.style.opacity = '0.2'; });
    setTimeout(function () { g.remove(); tgt.classList.add('hit'); done(); }, 340);
  }

  function launch(moveId, rect) {
    if (busy || !game || game.status !== 'play') return;
    if (!E.available(G, game, moveId)) return;
    busy = true;
    root.Hud.setHand({ locked: true });
    fly(rect, function () { resolve(E.play(G, game, moveId)); });
  }
  function wait() {
    if (busy || !game || game.presence !== 'away') return;
    busy = true;
    root.Hud.setHand({ locked: true });
    resolve(E.wait(G, game));
  }

  function resolve(entry) {
    if (!entry) { busy = false; root.Hud.setHand({ locked: false }); return; }
    var out = D.turn(ctx, entry, game);
    log.push({ move: entry.move, react: out.react, tone: out.tone, concept: out.concept, events: out.events });
    var els = append(out.panels);
    say(out.aria);
    // le coach parle quand la case qui montre la conséquence passe le milieu de l'écran (pas avant : suspense)
    var first = els.filter(function (el) { return el._hud; })[0]; if (first) { first._coach = out; pending.push(first); }
    scormSave();
    if (out.ended) {
      root.Hud.setHand({ g: game, ended: true, locked: false });
      scormEnd();
      recap();
      busy = false;
    } else {
      waitFor = els[els.length - 1];
      root.Hud.setHand({ g: game, away: game.presence === 'away', locked: true });
    }
    invite(els[0]);
  }

  // petit défilement d'invitation (annulé dès que l'utilisateur touche l'écran)
  function invite(el) {
    var cancel = false, stop = function () { cancel = true; };
    root.addEventListener('touchstart', stop, { once: true, passive: true });
    root.addEventListener('wheel', stop, { once: true, passive: true });
    setTimeout(function () {
      if (cancel || !el) return;
      var r = el.getBoundingClientRect();
      var dy = Math.min(r.top - 70, root.innerHeight * 0.45);
      if (dy > 20) root.scrollBy({ top: dy, behavior: html.classList.contains('no-fx') ? 'auto' : 'smooth' });
    }, html.classList.contains('no-fx') ? 0 : 380);
  }

  function onFrame(vh) {
    if (!waitFor) return;
    var r = waitFor.getBoundingClientRect();
    // la case table a passé le milieu de l'écran : la conséquence (HUD, coach) a donc été lue
    if (r.top < vh * 0.48) {
      waitFor = null; busy = false;
      root.Hud.setHand({ locked: false });
    }
  }
  function more() { if (waitFor) waitFor.scrollIntoView({ behavior: html.classList.contains('no-fx') ? 'auto' : 'smooth', block: 'center' }); }

  // ---------- fin : récapitulatif ----------
  function recap() {
    var u = M.ui, won = game.status === 'won';
    var moves = log.map(function (l) {
      var mv = G.moves.filter(function (m) { return m.id === l.move; })[0];
      var re = G.reactions[l.react] || {};
      var lbl = (M.badges || {})[l.react] || re.label || l.react;
      return '<li class="tone-' + l.tone + '"><span>' + (mv ? mv.emoji + ' ' + esc(mv.label) : '⌛ ' + esc(u.wait)) + '</span> → <span>' + (re.emoji || '') + ' ' + esc(lbl) + '</span></li>';
    }).join('');
    var seen = {};
    log.forEach(function (l) { if (l.concept) seen[l.concept] = true; });
    var concepts = Object.keys(seen).sort().map(function (k) { return '<li><b>' + k + '</b> ' + esc(M.concepts[k]) + '</li>'; }).join('') || '<li>' + esc(u.recapNoConcept) + '</li>';
    var inSc = SC && game.situation === 'scenario';
    var target = inSc && SC.sc.concepts ? '<h3>' + esc(u.conceptsTarget) + '</h3><ul class="targets">' + SC.sc.concepts.map(function (k) {
      return '<li class="' + (seen[k] ? 'hit' : 'miss') + '">' + (seen[k] ? '✓' : '○') + ' <b>' + k + '</b> ' + esc(M.concepts[k] || '') + '</li>'; }).join('') + '</ul>' : '';
    var debrief = inSc && SC.sc.debrief ? '<h3>' + esc(u.recapDebrief) + '</h3><div class="debrief">' + mdInline(SC.sc.debrief) + '</div>' : '';
    var pegs = E.pegs(G, game), sym = { exact: '●', near: '◐', miss: '○', none: '–' };
    var prof = G.dims.map(function (d) {
      return '<tr><th>' + esc(d.label) + '</th><td>' + (game.guess[d.id] || '–') + '</td><td>' + game.profile[d.id] + '</td><td class="peg ' + pegs[d.id] + '">' + sym[pegs[d.id]] + '</td></tr>';
    }).join('');
    var box = doc.createElement('section');
    box.className = 'recap';
    box.innerHTML = '<h2>' + esc(won ? u.recapWon : u.recapLost) + '</h2>' +
      '<h3>' + esc(u.recapMoves) + '</h3><ol>' + moves + '</ol>' +
      '<h3>' + esc(u.recapConcepts) + '</h3><ul>' + concepts + '</ul>' + target + debrief +
      '<h3>' + esc(u.recapProfile) + '</h3><table><tr><th></th><td>' + esc(u.recapGuess) + '</td><td>' + esc(u.recapReal) + '</td><td></td></tr>' + prof + '</table><p class="legend">' + esc(u.pegsLegend) + '</p>' +
      '<div class="actions"><button type="button" class="big-btn" data-act="replay">↺ ' + esc(u.replay) + '</button><a class="big-btn ghost" href="#/choose">' + esc(u.newGame) + '</a><button type="button" class="big-btn ghost" data-act="share">🔗 ' + esc(u.share) + '</button></div>';
    box.onclick = function (e) { var b = e.target.closest('[data-act="replay"]'); if (b) start(game.situation, game.seed, ctx.who); };
    $('#strip').appendChild(box);
  }

  // ---------- fiches (profil, réglages) ----------
  function sheet(htmlStr, onClick) {
    var d = $('#sheet');
    d.innerHTML = '<div class="sheet-in" role="dialog" aria-modal="true">' + htmlStr + '<button type="button" class="big-btn close" data-act="close">' + esc(M.ui.close) + '</button></div>';
    d.hidden = false;
    d.onclick = function (e) {
      if (e.target === d || e.target.closest('[data-act="close"]')) { d.hidden = true; return; }
      onClick(e);
    };
    var f = d.querySelector('button'); if (f) f.focus();
  }
  function profile() {
    if (!game) return;
    sheet(root.Hud.profileSheet(game), function (e) {
      var b = e.target.closest('.dot'); if (!b) return;
      var v = +b.dataset.v; game.guess[b.dataset.dim] = game.guess[b.dataset.dim] === v ? null : v;
      profile();
    });
  }
  function toggle(label, key) {
    return '<div class="setrow"><span>' + esc(label) + '</span><div><button type="button" class="chip" data-opt="' + key + '" data-v="1" aria-pressed="' + !!S[key] + '">' + esc(M.ui.on) + '</button>' +
      '<button type="button" class="chip" data-opt="' + key + '" data-v="0" aria-pressed="' + !S[key] + '">' + esc(M.ui.off) + '</button></div></div>';
  }
  function settings() {
    var u = M.ui;
    var sty = M.styles.map(function (s) { return '<button type="button" class="chip" data-style-pick="' + s.id + '" aria-pressed="' + (S.style === s.id) + '">' + esc(s.label) + '</button>'; }).join('');
    sheet('<h2>' + esc(u.settingsTitle) + '</h2>' +
      '<div class="setrow"><span>' + esc(u.language) + '</span>' + langChips() + '</div>' +
      '<div class="setrow"><span>' + esc(u.style) + '</span><div>' + sty + '</div></div>' +
      '<div class="setrow"><span>' + esc(u.effects) + '</span><div><button type="button" class="chip" data-fx="1" aria-pressed="' + S.fx + '">' + esc(u.on) + '</button><button type="button" class="chip" data-fx="0" aria-pressed="' + !S.fx + '">' + esc(u.off) + '</button></div></div>' +
      toggle(u.drama, 'drama') + toggle(u.stream, 'stream') + toggle(u.chat, 'chat') +
      '<div class="setrow"><button type="button" class="chip" data-act="share">🔗 ' + esc(u.share) + '</button><button type="button" class="chip" data-act="scorm">📦 ' + esc(u.scormExport) + '</button><a class="chip" href="teacher.html?lang=' + LANG + '">🎓 ' + esc(u.teacherLink) + '</a><a class="chip" href="lab.html?lang=' + LANG + '">🧪 ' + esc(u.labLink) + '</a><button type="button" class="chip" data-act="intro">🎬 ' + esc(u.introLink) + '</button><a href="#/" class="chip">' + esc(u.quit) + '</a></div>', function (e) {
      var b = e.target.closest('button,a'); if (!b || b.dataset.act === 'share' || b.dataset.act === 'scorm' || b.dataset.act === 'intro' || b.dataset.lang) return;
      if (b.dataset.stylePick) S.style = b.dataset.stylePick;
      if (b.dataset.fx) S.fx = b.dataset.fx === '1';
      if (b.dataset.opt) S[b.dataset.opt] = b.dataset.v === '1';
      if (b.tagName === 'A') { $('#sheet').hidden = true; return; }
      save(); applySettings(); settings();
    });
  }

  // ---------- scénarios ----------
  function getText(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }); }
  function mdInline(t) {
    return String(t || '').split(/\n\s*\n/).map(function (para) {
      return '<p>' + esc(para.trim()).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }
  /** Active un scénario markdown : données enrichies (situation « scenario », ouverture, recettes). */
  function activate(md, id) {
    var r = root.Scenario.parse(md);
    var ap = r.errors.length ? null : root.Scenario.apply(G0, M0, r.scenario);
    var errs = r.errors.concat(ap ? ap.errors : []);
    if (errs.length) return errs;
    SC = { id: id || null, md: md, sc: r.scenario, warnings: r.warnings };
    G = ap.game; M = ap.manga;
    root.Hud.setData(G, M); root.Stream.setData(G, M);
    pick.sit = 'scenario';
    if (r.scenario.who && charOf(r.scenario.who)) pick.who = pick.who || r.scenario.who;
    return null;
  }
  function deactivate() { SC = null; G = G0; M = M0; root.Hud.setData(G, M); root.Stream.setData(G, M); if (pick.sit === 'scenario') pick.sit = 'angry'; }
  var scenarioErrors = null;
  function openMd(md) {
    var errs = activate(md, null);
    if (errs) { scenarioErrors = errs; choose(); return; }
    scenarioErrors = null;
    root.Scenario.pack(md).then(function (z) {   // lien partageable : le texte voyage dans l'adresse
      var q = new URLSearchParams(location.search); q.delete('scenario'); q.delete('md'); q.set('z', z); q.set('lang', LANG);
      history.replaceState(null, '', location.pathname + '?' + q.toString() + '#/choose/scenario');
      choose('scenario');
    });
  }
  function readFile(file) {
    if (!file || !/\.(md|markdown|txt)$/i.test(file.name)) return;
    var fr = new FileReader(); fr.onload = function () { openMd(String(fr.result)); }; fr.readAsText(file);
  }
  /** Au démarrage : scénario demandé par l'adresse. */
  function bootScenario() {
    if (EMB) {   // paquet SCORM : scénario embarqué, reprise de la partie en cours
      if (EMB.md) { var errs = activate(EMB.md, EMB.scenarioId); if (errs) scenarioErrors = errs; }
      else if (EMB.situation) pick.sit = EMB.situation;
      var saved = SCORM && SCORM.resume();
      if (saved && saved.hash && /^#\/play\//.test(saved.hash)) {
        try { root.sessionStorage.setItem(RESUME, JSON.stringify(saved)); } catch (e) { /* rien */ }
        if (location.hash !== saved.hash) history.replaceState(null, '', location.pathname + location.search + saved.hash);   // sans « hashchange »
      } else if (!/^#\/(play|choose)/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#/choose/' + (SC ? 'scenario' : pick.sit));
      return Promise.resolve();
    }
    var q = new URLSearchParams(location.search), id = q.get('scenario'), url = q.get('md'), z = q.get('z');
    var lib = fetch('scenarios/index.json').then(function (r) { return r.json(); }).then(function (d) { LIB = d.scenarios || []; }).catch(function () { LIB = []; });
    var src = null;
    if (z) src = root.Scenario.unpack(z);
    else if (url) src = getText(url);
    else if (id) src = lib.then(function () {
      var e = LIB.filter(function (x) { return x.id === id && x.lang === LANG; })[0] || LIB.filter(function (x) { return x.id === id; })[0];
      if (!e) throw new Error(id);
      return getText(e.file);
    });
    return lib.then(function () { return src; }).then(function (md) {
      if (md == null) return;
      var errs = activate(md, id); if (errs) scenarioErrors = errs;
    }).catch(function () { scenarioErrors = [M.ui.loadError]; });
  }

  // ---------- partage (liens + QR code) ----------
  function scenarioQuery(l) {
    var q = new URLSearchParams(location.search), o = { lang: l };
    if (SC && SC.id) o.scenario = SC.id;
    else if (SC && q.get('z')) o.z = q.get('z');
    else if (SC && q.get('md')) o.md = q.get('md');
    return o;
  }
  function share() {
    var u = M.ui, links = [];
    if (SC) links.push({ label: u.shareScenario, note: SC.id ? '' : u.shareFileNote, url: function (l) { return root.Share.url(scenarioQuery(l), '#/choose/scenario'); } });
    if (game && html.dataset.screen === 'play') links.push({ label: u.shareGame, note: u.shareGameNote, url: function (l) {
      return root.Share.url(SC ? scenarioQuery(l) : { lang: l }, '#/play/' + game.situation + '/' + game.seed + '/' + ctx.who); } });
    links.push({ label: u.shareChoose, url: function (l) { return root.Share.url({ lang: l }, '#/choose' + (pick.sit && pick.sit !== 'scenario' ? '/' + pick.sit : '')); } });
    root.Share.dialog({ ui: u, lang: LANG, langs: root.I18n.LANGS, links: links, sheet: sheet });
  }
  doc.addEventListener('click', function (e) { if (e.target.closest('[data-act="share"]')) share(); });

  // ---------- export SCORM (enseignant) ----------
  var EMB = root.NEGO_EMBED || null, SCORM = root.NegoScorm || null;
  function scormSheet(version) {
    var u = M.ui; version = version || '1.2';
    var sit = G.situations.filter(function (x) { return x.id === (SC ? 'scenario' : pick.sit); })[0] || G.situations[0];
    var title = SC ? SC.sc.title : fill(u.scormFree, { situation: sit.label });
    sheet('<h2>📦 ' + esc(u.scormTitle) + '</h2><p>' + esc(u.scormHelp) + '</p>' +
      '<div class="setrow"><span>' + esc(u.scormContent) + '</span><b>' + esc(title) + ' · ' + esc(u.languages[LANG]) + '</b></div>' +
      '<div class="setrow"><span>' + esc(u.scormVersion) + '</span><div><button type="button" class="chip" data-scorm-v="1.2" aria-pressed="' + (version === '1.2') + '">' + esc(u.scorm12) + '</button>' +
      '<button type="button" class="chip" data-scorm-v="2004" aria-pressed="' + (version === '2004') + '">' + esc(u.scorm2004) + '</button></div></div>' +
      '<button type="button" class="big-btn" data-scorm-build>⬇ ' + esc(u.scormBuild) + '</button><p class="share-note" id="scorm-msg" role="status"></p>', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.scormV) return scormSheet(b.dataset.scormV);
      if (!b.hasAttribute('data-scorm-build')) return;
      var msg = $('#scorm-msg'); msg.textContent = u.scormBuilding; b.disabled = true;
      root.NegoScormExport.scormPackage({ version: version, lang: LANG, md: SC ? SC.md : null, scenarioId: SC ? SC.id : null, situation: SC ? 'scenario' : sit.id, title: 'Nego Manga — ' + title }).then(function (blob) {
        var name = 'nego-manga-' + (SC ? (SC.id || 'scenario') : sit.id) + '-' + LANG + '-scorm' + version.replace('.', '') + '.zip';
        var a = doc.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; doc.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        msg.textContent = fill(u.scormDone, { file: name }); b.disabled = false;
      }).catch(function (err) { msg.textContent = '✗ ' + err.message; b.disabled = false; });
    });
  }
  function fill(t, o) { return String(t || '').replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ''; }); }
  function scormSave() { if (SCORM && game) SCORM.save({ hash: location.hash, moves: moveList(), guess: game.guess }); }
  function scormEnd() {
    if (!SCORM || !game) return;
    var seen = {}; log.forEach(function (l) { if (l.concept) seen[l.concept] = true; });
    SCORM.complete({ status: game.status, pegs: E.pegs(G, game), concepts: Object.keys(seen), target: SC && game.situation === 'scenario' ? SC.sc.concepts : null });
  }
  doc.addEventListener('click', function (e) { if (e.target.closest('[data-act="scorm"]')) scormSheet(); });

  // ---------- langue ----------
  function langChips(cls) {
    return '<div class="langs ' + (cls || '') + '" role="group" aria-label="' + esc(M.ui.language) + '">' + root.I18n.LANGS.map(function (l) {
      return '<button type="button" class="chip" data-lang="' + l + '" lang="' + l + '" aria-pressed="' + (l === LANG) + '">' + esc(M.ui.languages[l]) + '</button>';
    }).join('') + '</div>';
  }
  function setLang(l) {
    if (!root.I18n.norm(l) || l === LANG) return;
    root.I18n.remember(l);
    try { if (game && html.dataset.screen === 'play') root.sessionStorage.setItem(RESUME, JSON.stringify({ hash: location.hash, moves: moveList(), guess: game.guess })); } catch (e) { /* rien */ }
    var q = new URLSearchParams(location.search); q.set('lang', l);
    location.replace(location.pathname + '?' + q.toString() + location.hash);
  }
  function takeResume() {
    try {
      var r = JSON.parse(root.sessionStorage.getItem(RESUME) || 'null');
      root.sessionStorage.removeItem(RESUME);
      return r && r.hash === location.hash ? r : null;
    } catch (e) { return null; }
  }
  doc.addEventListener('click', function (e) { var b = e.target.closest('[data-lang]'); if (b) setLang(b.dataset.lang); });

  // ---------- routage ----------
  function route() {
    $('#sheet').hidden = true;
    var h = (location.hash || '#/').slice(2).split('/');
    if (h[0] === 'play' && h[1]) {
      var who = h[3] || S.who;
      if (!charOf(who)) { pick.sit = h[1]; choose(); return; }
      var res = takeResume();
      start(h[1], (+h[2] >>> 0) || 1, who, res && res.moves);
      if (res && res.guess) game.guess = res.guess;
    } else if (h[0] === 'choose') choose(h[1]);
    else if (EMB) choose(SC ? 'scenario' : pick.sit);   // paquet SCORM : pas d'accueil
    else home();
  }

  LANG = root.I18n.detect();
  if (EMB && !new URLSearchParams(location.search).get('lang') && root.I18n.norm(EMB.lang)) LANG = EMB.lang;
  root.I18n.load(LANG).then(function (d) {
    var cu = root.Custom ? root.Custom.apply(d.game, d.manga) : d;   // gabarits personnels du lab (lab.html)
    G = G0 = cu.game; M = M0 = cu.manga;
    if (root.Custom) root.Custom.injectCss();
    html.lang = LANG;
    load();
    doc.title = M.title;
    $('#hand').setAttribute('aria-label', M.ui.handLabel);
    $('#defs').innerHTML = PU.defs();
    root.Scroll.init({ onHud: function (s, el) {
      root.Hud.show(s);
      root.Stream.band(s);
      drama(s);
      // tous les tours dont la case conséquence est atteinte, même si un défilement rapide en a sauté
      while (pending.length && el && (pending[0] === el || (pending[0].compareDocumentPosition(el) & 4))) {
        var p = pending.shift(); root.Stream.turn(p._coach, log, game);
      }
    }, onFrame: onFrame });
    root.Stream.init({ game: G, manga: M, settings: function () { return S; } });
    root.Hud.init({ game: G, manga: M, hud: $('#hud'), hand: $('#hand'), onlaunch: launch, onwait: wait, onmore: more, onprofile: profile, onsettings: settings, onquit: function () { location.hash = '#/'; } });
    applySettings();
    if (root.matchMedia) root.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', applySettings);
    root.addEventListener('hashchange', route);
    root.addEventListener('dragover', function (e) { e.preventDefault(); });
    root.addEventListener('drop', function (e) { e.preventDefault(); var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) { if (location.hash.indexOf('#/choose') !== 0) location.hash = '#/choose/scenario'; readFile(f); } });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('#sheet').hidden = true; });
    bootScenario().then(route);
  });

  root.App = { state: function () { return { game: game, log: log, busy: busy, lang: LANG, moves: moveList(), scenario: SC }; } };
})(typeof self !== 'undefined' ? self : this);
