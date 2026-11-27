/*!
 * Nego Manga — dialogue avec la plateforme (SCORM 1.2 ou 2004), chargé seulement dans un paquet exporté (js/scorm.js),
 * avant app.js. Sans plateforme (paquet ouvert directement), le jeu fonctionne normalement.
 *  - reprise : la partie en cours (route, coups joués, hypothèses) est gardée dans suspend_data ;
 *  - achèvement : « terminé » à la fin d'une partie (accord ou rupture) ;
 *  - note sur 100 : 40 accord obtenu, 30 profil caché deviné (● = 1, ◐ = ½), 30 concepts mis en œuvre.
 * Même démarche que contract-lab (js/scorm-runtime.js).
 */
(function (root) {
  'use strict';
  var E = root.NEGO_EMBED || {};
  var v2004 = E.scorm === '2004';

  function findAPI(win) {
    var name = v2004 ? 'API_1484_11' : 'API';
    for (var w = win, n = 0; w && n < 12; n++) {
      try { if (w[name]) return w[name]; } catch (e) { /* cadre d'une autre origine */ }
      if (w.parent && w.parent !== w) w = w.parent; else break;
    }
    try { if (win.opener) return findAPI(win.opener); } catch (e) { /* rien */ }
    return null;
  }
  var api = findAPI(root);
  var K = v2004
    ? { init: 'Initialize', get: 'GetValue', set: 'SetValue', commit: 'Commit', finish: 'Terminate', status: 'cmi.completion_status', raw: 'cmi.score.raw', min: 'cmi.score.min', max: 'cmi.score.max', exit: 'cmi.exit', time: 'cmi.session_time' }
    : { init: 'LMSInitialize', get: 'LMSGetValue', set: 'LMSSetValue', commit: 'LMSCommit', finish: 'LMSFinish', status: 'cmi.core.lesson_status', raw: 'cmi.core.score.raw', min: 'cmi.core.score.min', max: 'cmi.core.score.max', exit: 'cmi.core.exit', time: 'cmi.core.session_time' };
  function call(fn) { var a = [].slice.call(arguments, 1); try { return api ? api[K[fn] || fn].apply(api, a) : ''; } catch (e) { return ''; } }
  function get(k) { return String(call('get', k) || ''); }
  function set(k, v) { return call('set', k, String(v)); }

  var on = false, done = false, finished = false, t0 = Date.now(), saved = null;
  if (api && String(call('init', '')) === 'true') {
    on = true;
    try { var s = get('cmi.suspend_data'); if (s) saved = JSON.parse(s); } catch (e) { saved = null; }
    var st = get(K.status);
    done = st === 'completed' || st === 'passed';
    if (!done) set(K.status, 'incomplete');
    call('commit', '');
  }

  function sessionTime() {
    var s = Math.round((Date.now() - t0) / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, sec = s % 60;
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return v2004 ? 'PT' + h + 'H' + m + 'M' + sec + 'S' : (h < 1000 ? ('000' + h).slice(-4) : h) + ':' + p(m) + ':' + p(sec);
  }

  /** Note sur 100 à partir de l'état final. */
  function scoreOf(info) {
    var won = info.status === 'won' ? 1 : 0;
    var pegs = info.pegs || {}, keys = Object.keys(pegs), prof = 0;
    keys.forEach(function (k) { prof += pegs[k] === 'exact' ? 1 : pegs[k] === 'near' ? 0.5 : 0; });
    prof = keys.length ? prof / keys.length : 0;
    var target = info.target && info.target.length ? info.target : null, got = info.concepts || [];
    var conc = target ? target.filter(function (c) { return got.indexOf(c) >= 0; }).length / target.length : Math.min(1, got.length / 3);
    return Math.round(40 * won + 30 * prof + 30 * conc);
  }

  root.NegoScorm = {
    active: function () { return on; },
    resume: function () { return saved; },
    save: function (data) { if (!on) return; set('cmi.suspend_data', JSON.stringify(data).slice(0, v2004 ? 64000 : 4000)); call('commit', ''); },
    /** Fin de partie : note + « terminé ». */
    complete: function (info) {
      if (!on) return;
      var sc = scoreOf(info);
      set(K.min, 0); set(K.max, 100); set(K.raw, sc);
      if (v2004) { set('cmi.score.scaled', (sc / 100).toFixed(2)); set('cmi.success_status', sc >= 50 ? 'passed' : 'failed'); }
      set(K.status, 'completed'); done = true;
      call('commit', '');
      return sc;
    },
    scoreOf: scoreOf
  };

  function finish() {
    if (!on || finished) return;
    finished = true;
    set(K.time, sessionTime());
    set(K.exit, done ? (v2004 ? 'normal' : '') : 'suspend');
    call('commit', ''); call('finish', '');
  }
  root.addEventListener('pagehide', finish);
  root.addEventListener('beforeunload', finish);
})(typeof self !== 'undefined' ? self : this);
