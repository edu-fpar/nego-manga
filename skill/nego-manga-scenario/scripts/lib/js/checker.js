/*!
 * Nego Manga — vérification d'un scénario markdown (navigateur et Node).
 * check(md, { lang, games, load(lang) → { game, manga } }) → { scenario, errors, warnings, summary }
 * Lecture du format, mots-clés des cases, réactions et situation connues, profil, concepts,
 * longueur des textes, marques de genre à éviter, puis parties jouées avec le vrai moteur et le réalisateur.
 * Utilisé par tools/check-scenario.js, la skill (scripts/verifier.js) et la page enseignant.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./scenario.js'), require('./engine.js'), require('./director.js'));
  else root.Checker = factory(root.Scenario, root.DuelEngine, root.Director);
})(typeof self !== 'undefined' ? self : this, function (Scenario, Engine, Director) {
  'use strict';
  var EXPRS = ['neutral', 'angry', 'furious', 'happy', 'worried', 'shock', 'smug', 'cold', 'relieved', 'suspicious', 'thinking'];
  var BGS = ['blanc', 'noir', 'trame', 'vitesse', 'eclairs', 'fleurs', 'bureau', 'couloir', 'porte'];
  var LIMITS = { bubble: 110, shout: 60, think: 90, whisper: 90, caption: 100, sfx: 12, line: 110, coach: 160 };
  var GENDER = {
    fr: [/\b\w+·\w+/, /\bil\s*\/\s*elle\b|\belle\s*\/\s*il\b/i, /\w\(e\)/],
    en: [/\b(he|she|him|her|his|hers)\b/i, /\bhe\s*\/\s*she\b/i],
    es: [/\b(él|ella)\b/i, /\w+o\/a\b|\w+@\w/]
  };

  function check(md, opt) {
    opt = opt || {};
    var res = Scenario.parse(md), sc = res.scenario, errors = res.errors.slice(), warnings = res.warnings.slice();
    var lang = opt.lang || sc.lang || 'fr';
    var data = opt.load(lang), game = data.game, manga = data.manga;
    var ap = Scenario.apply(game, manga, sc);
    errors = errors.concat(ap.errors);
    var gx = GENDER[lang] || [];
    function text(where, t, kind) {
      if (!t) return;
      var lim = LIMITS[kind] || LIMITS.line;
      if (t.length > lim) warnings.push(where + ' : texte long (' + t.length + ' > ' + lim + ' caractères) « ' + t.slice(0, 40) + '… »');
      gx.forEach(function (re) { if (re.test(t)) warnings.push(where + ' : marque de genre à éviter (l\'apprenant choisit qui joue en face) « ' + t.slice(0, 60) + ' »'); });
    }
    function panel(p, where) {
      if (Director.SHOTS.indexOf(p.shot) < 0) errors.push(where + ' : cadrage inconnu « ' + p.shot + ' »');
      if (Director.SHAPES.indexOf(p.shape) < 0) errors.push(where + ' : forme inconnue « ' + p.shape + ' »');
      if (BGS.indexOf(p.bg) < 0) errors.push(where + ' : fond inconnu « ' + p.bg + ' »');
      [p.expr, p.expr2].forEach(function (e) { if (e && typeof e === 'string' && EXPRS.indexOf(e) < 0) errors.push(where + ' : expression inconnue « ' + e + ' »'); });
      if (p.who && p.who !== 'decider' && p.who !== 'them' && !manga.characters.some(function (c) { return c.id === p.who; })) errors.push(where + ' : personnage inconnu « ' + p.who + ' »');
      if (p.say && p.text) text(where, p.text, p.say);
      if (p.caption) text(where, p.caption, 'caption');
      if (p.sfx) text(where, p.sfx, 'sfx');
    }
    sc.opening.forEach(function (p, i) { panel(p, 'Ouverture, case ' + (i + 1)); });
    if (!sc.opening.length) warnings.push('pas de cases d\'ouverture : l\'ouverture de la situation « ' + sc.situation + ' » sera utilisée');
    Object.keys(sc.recipes).forEach(function (id) {
      var r = sc.recipes[id];
      (r.panels || []).forEach(function (p, i) { panel(p, id + ', case ' + (i + 1)); });
      if (r.panels && r.panels.length > 4) warnings.push(id + ' : plus de 4 cases');
      (r.lines || []).forEach(function (l, i) { text(id + ', réplique ' + (i + 1), l, 'line'); });
      if (r.coach) text(id + ', coach', r.coach, 'coach');
      if (r.panels && r.panels.some(function (p) { return p.say && !p.text; }) && !(r.lines && r.lines.length) && !(manga.recipes[id] && manga.recipes[id].lines.length)) errors.push(id + ' : une bulle sans réplique');
    });
    (sc.concepts || []).forEach(function (c) { if (!manga.concepts[c]) warnings.push('concept inconnu « ' + c + ' » (A à I)'); });
    if (sc.who && !manga.characters.some(function (c) { return c.id === sc.who; })) warnings.push('interlocuteur suggéré inconnu « ' + sc.who + ' »');
    if (sc.style && !manga.styles.some(function (s) { return s.id === sc.style; })) warnings.push('style inconnu « ' + sc.style + ' »');
    if (sc.debrief) gx.forEach(function (re) { if (re.test(sc.debrief)) warnings.push('Bilan : marque de genre à éviter'); });

    // parties jouées avec le vrai moteur
    var summary = '';
    if (!errors.length) {
      var G = ap.game, M = ap.manga, N = opt.games || 300, st = { won: 0, lost: 0, play: 0 }, reached = {};
      try {
        for (var n = 0; n < N; n++) {
          var seed = 1 + n * 7907, r = Engine.rng(seed ^ 0x5ce), g = Engine.newGame(G, 'scenario', seed);
          if (sc.profile) Object.keys(sc.profile).forEach(function (k) { g.profile[k] = sc.profile[k]; });
          var ctx = { game: G, manga: M, who: sc.who || M.characters[n % M.characters.length].id, seed: seed };
          Director.opening(ctx, g);
          for (var t = 0; t < 40 && g.status === 'play'; t++) {
            var e;
            if (g.presence === 'away') e = Engine.wait(G, g);
            else { var av = G.moves.filter(function (m) { return Engine.available(G, g, m.id); }); e = Engine.play(G, g, av[Math.floor(r() * av.length)].id); }
            Director.turn(ctx, e, g);
            e.events.forEach(function (ev) { reached[ev] = 1; });
          }
          st[g.status]++;
        }
        summary = N + ' parties : ' + Math.round(st.won / N * 100) + ' % d\'accords au hasard, ' + Object.keys(reached).length + ' réactions atteintes';
        Object.keys(sc.recipes).forEach(function (id) { if (!reached[id]) warnings.push('réaction « ' + id + ' » jamais atteinte dans cette situation (au hasard)'); });
      (sc.concepts || []).forEach(function (c) {
        var ok = Object.keys(reached).some(function (id) { var r = M.recipes[id]; return r && r.tone === 'good' && r.concept === c; });
        if (!ok && M.concepts[c]) warnings.push('concept visé « ' + c + ' » jamais mis en œuvre dans ces parties : vérifiez qu’il est atteignable avec ce profil');
      });
      } catch (ex) { errors.push('partie jouée : ' + ex.message); }
    }
    return { scenario: sc, errors: errors, warnings: warnings, summary: summary };
  }

  return { check: check };
});
