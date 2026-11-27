/*! Copie de archive/v2/js/duel-engine.js (Nego Duel), le 2026-11-27, pour la v3 « Nego Manga ». Règles inchangées. */
/*!
 * Nego Duel — engine (no DOM). The rules (moves, conditions, effects) come from data/game.*.json.
 * Hidden profile of the other party: one value from 1 to 5 per dimension (stress, power, decision).
 * Scale: "mine" = what I ask, "theirs" = what they offer me (0..10). Deal when theirs reaches mine.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DuelEngine = factory();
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
  var clamp = function (a, b, v) { return Math.max(a, Math.min(b, v)); };
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }

  function newGame(data, situationId, seed) {
    var sit = find(data.situations, situationId) || data.situations[0];
    var r = rng(seed);
    var profile = {};
    data.dims.forEach(function (d) { profile[d.id] = 1 + Math.floor(r() * 5); });
    var group = sit.group || 1;
    return {
      seed: seed, situation: sit.id, profile: profile,
      group: group, framed: group <= 1, deciderPresent: false,
      emotion: sit.emotion || 0, patience: sit.patience || 8, maxPatience: sit.patience || 8,
      power: 5, mine: sit.mine != null ? sit.mine : 9, theirs: sit.theirs != null ? sit.theirs : 2,
      presence: 'here', awayTurns: 0, used: {}, revealed: {}, turn: 0,
      history: [], status: 'play', deal: null, guess: {}
    };
  }

  function unframedGroup(g) { return g.group > 1 && !g.framed; }

  function matches(cond, g) {
    for (var k in cond) {
      if (!Object.prototype.hasOwnProperty.call(cond, k)) continue;
      var c = cond[k];
      if (k === 'group') { if (unframedGroup(g) !== c) return false; continue; }
      if (k === 'decider') { if (g.deciderPresent !== c) return false; continue; }
      var v = k === 'emotion' ? g.emotion : g.profile[k];
      if (v === undefined || v < c[0] || v > c[1]) return false;
    }
    return true;
  }

  function available(data, g, moveId) {
    var m = find(data.moves, moveId);
    if (!m || g.status !== 'play' || g.presence !== 'here') return false;
    if (m.once && g.used[m.id]) return false;
    return true;
  }

  function snap(g) { return { emotion: g.emotion, mine: g.mine, theirs: g.theirs, power: g.power, patience: g.patience }; }
  function diff(a, b) { var d = {}; Object.keys(a).forEach(function (k) { if (b[k] !== a[k]) d[k] = b[k] - a[k]; }); return d; }

  function leave(g, kind, n, events) {
    if (kind === 'forever') { g.presence = 'gone'; g.status = 'lost'; }
    else { g.presence = 'away'; g.awayTurns = n || 2; events.push('away'); }
  }

  function afterTurn(data, g, events) {
    if (g.status !== 'play' || g.presence !== 'here') return;
    if (g.emotion >= 5) {
      events.push('outburst');
      return leave(g, g.profile.power >= 3 ? 'forever' : 'return', 2, events);
    }
    if (g.theirs >= g.mine) {
      if (g.profile.decision <= 2 && !g.deciderPresent) {
        g.deciderPresent = true;
        g.theirs = Math.max(0, g.theirs - 2);
        events.push('veto');
      } else {
        g.status = 'won'; g.deal = g.mine; events.push('deal');
        return;
      }
    }
    if (g.patience <= 0) { events.push('timeout'); leave(g, 'forever', 0, events); }
  }

  /** Plays a move. Returns the history entry { turn, move, events, delta, rule } or null. */
  function play(data, g, moveId) {
    if (!available(data, g, moveId)) return null;
    var m = find(data.moves, moveId);
    var rule = null;
    for (var i = 0; i < m.rules.length; i++) if (matches(m.rules[i].if || {}, g)) { rule = m.rules[i]; break; }
    var eff = {};
    [m.always || {}, rule ? rule.then : {}].forEach(function (src) {
      Object.keys(src).forEach(function (k) {
        if (typeof src[k] === 'number' && typeof eff[k] === 'number') eff[k] += src[k]; else eff[k] = src[k];
      });
    });
    var before = snap(g);
    var events = [eff.react || 'note'];
    g.turn++; g.used[m.id] = true;
    if (eff.theirs > 0 && unframedGroup(g)) { eff.theirs = 0; events.push('cacophony'); }
    if (eff.theirs > 0 && g.power >= 7) eff.theirs += 1;
    g.emotion = clamp(0, 5, g.emotion + (eff.emotion || 0));
    g.power = clamp(0, 10, g.power + (eff.power || 0));
    g.mine = clamp(data.scale.min, data.scale.max, g.mine + (eff.mine || 0));
    g.theirs = clamp(data.scale.min, data.scale.max, g.theirs + (eff.theirs || 0));
    g.patience = Math.max(0, g.patience + (eff.patience || 0) - 1);
    if (eff.reveal) g.revealed[eff.reveal] = true;
    if (eff.framed) g.framed = true;
    if (eff.deciderJoins) g.deciderPresent = true;
    if (eff.deal) g.theirs = Math.max(g.theirs, g.mine);
    if (eff.leave) leave(g, eff.leave, eff.returnIn, events);
    else afterTurn(data, g, events);
    var entry = { turn: g.turn, move: m.id, events: events, delta: diff(before, snap(g)), rule: rule ? m.rules.indexOf(rule) : -1 };
    g.history.push(entry);
    return entry;
  }

  /** While the other party is away: wait one turn. */
  function wait(data, g) {
    if (g.status !== 'play' || g.presence !== 'away') return null;
    var before = snap(g);
    var events = ['away'];
    g.turn++;
    g.awayTurns--;
    g.patience = Math.max(0, g.patience - 1);
    if (g.awayTurns <= 0) {
      g.presence = 'here';
      g.emotion = Math.max(1, g.emotion - 2);
      events = ['back'];
      if (g.patience <= 0) { events.push('timeout'); leave(g, 'forever', 0, events); }
    }
    var entry = { turn: g.turn, move: 'wait', events: events, delta: diff(before, snap(g)), rule: -1 };
    g.history.push(entry);
    return entry;
  }

  /** Mastermind-style pegs: 'exact', 'near' (off by one), 'miss' or 'none' (no guess). */
  function pegs(data, g) {
    var out = {};
    data.dims.forEach(function (d) {
      var gu = g.guess[d.id], v = g.profile[d.id];
      out[d.id] = gu == null ? 'none' : gu === v ? 'exact' : Math.abs(gu - v) === 1 ? 'near' : 'miss';
    });
    return out;
  }

  return { rng: rng, newGame: newGame, play: play, wait: wait, available: available, matches: matches, pegs: pegs, find: find };
});
