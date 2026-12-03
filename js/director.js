/*!
 * Nego Manga — le réalisateur (SANS DOM).
 * Traduit une entrée d'historique du moteur (js/engine.js) en liste de « specs » de cases,
 * à partir des recettes de data/manga.fr.json. Aucun texte ici : tout vient des données.
 *
 * Spec de case :
 * { id, kind, shape, height, bg, bgSeed, shot, who, who2, expr, expr2, side, prop, exit, spark,
 *   texts:[{ type, text, at }], sfx:{ text, at }, badge, fx:[…], at, hud, gauges, token, target }
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Director = factory();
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
  function pick(r, list) { return list && list.length ? list[Math.floor(r() * list.length)] : ''; }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }

  var SHAPES = ['droite', 'biseau-bas', 'biseau-haut', 'penchee', 'eclat', 'bande', 'pleine-page'];
  var SHOTS = ['large', 'moyen', 'gros', 'yeux', 'dos', 'objet', 'duo', 'vide', 'jauge'];
  var TEXTS = ['bubble', 'shout', 'think', 'whisper', 'caption'];
  var HEIGHT = { large: 230, moyen: 250, gros: 270, yeux: 150, dos: 250, objet: 200, duo: 250, vide: 180, jauge: 110 };
  // créneaux par défaut « effet début durée », en fraction de p (0 → 1)
  var AT = {
    art: 'fade 0 .35', zoom: 'zoom 0 .5', exit: 'exit .35 .55', sfx: 'pop .2 .3', badge: 'slide .1 .25',
    bubble: 'pop .4 .3', shout: 'pop .4 .3', think: 'fade .45 .3', whisper: 'fade .45 .3', caption: 'slide 0 .3',
    shake: 'shake .2 .45', gauge: 'wipe .15 .5', token: 'pop 0 .25'
  };

  function tableExpr(emotion) { return emotion <= 1 ? 'neutral' : emotion === 2 ? 'cold' : emotion === 3 ? 'angry' : 'furious'; }
  function snapshot(g) {
    return { turn: g.turn, emotion: g.emotion, patience: g.patience, maxPatience: g.maxPatience, power: g.power,
      mine: g.mine, theirs: g.theirs, presence: g.presence, status: g.status, deciderPresent: g.deciderPresent };
  }
  function fill(tpl, o) { return String(tpl || '').replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ''; }); }

  /** Second membre du groupe : un autre personnage, toujours le même pour une graine donnée. */
  function groupMate(ctx) {
    var others = ctx.manga.characters.filter(function (c) { return c.id !== ctx.who; });
    return others[Math.floor(rng(ctx.seed * 7 + 3)() * others.length)].id;
  }

  /** Recette (panneau de données) → spec complète. */
  function build(ctx, p, r, extra) {
    extra = extra || {};
    var shot = p.shot || 'moyen';
    var shape = p.shape || 'droite';
    var s = {
      id: extra.id, kind: extra.kind || 'reaction', shape: shape,
      height: shape === 'pleine-page' ? 'full' : shape === 'bande' ? (shot === 'objet' || shot === 'yeux' ? 130 : 100) : (HEIGHT[shot] || 240) + (shape === 'eclat' ? 30 : 0),
      bg: p.bg || 'blanc', bgSeed: Math.floor(r() * 1e6), shot: shot,
      who: p.who || (shot === 'vide' || shot === 'objet' ? null : 'them'),
      expr: p.expr || extra.expr || 'neutral', side: r() < 0.7 ? 'r' : 'l',
      texts: [], fx: [], at: (shot === 'gros' || shot === 'yeux') ? AT.zoom : AT.art
    };
    if (p.silhouette) s.silhouette = true;
    if (shot === 'duo') { s.who2 = p.who2 === 'group' ? groupMate(ctx) : (p.who2 || 'player'); s.expr2 = p.expr2 || s.expr; }
    if (p.prop) s.prop = p.prop;
    if (p.exit) { s.exit = true; s.exitAt = AT.exit; }
    if (p.spark) s.spark = true;
    if (p.long) s.long = true;
    if (p.caption) s.texts.push({ type: 'caption', text: p.caption, at: AT.caption });
    if (p.sfx) s.sfx = { text: p.sfx, at: AT.sfx };
    var line = extra.line;
    if (p.text != null) line = Array.isArray(p.text) ? pick(r, p.text) : p.text;
    if (p.say && line) s.texts.push({ type: p.say, text: line, at: AT[p.say] || AT.bubble });
    if (shape === 'eclat') s.fx.push({ name: 'shake', at: AT.shake });
    return s;
  }

  function recipePanels(ctx, key, r, kind, startId) {
    var rec = ctx.manga.recipes[key];
    if (!rec) throw new Error('Recette manquante : ' + key);
    var line = pick(r, rec.lines);
    var said = false;
    return rec.panels.map(function (p, i) {
      var useLine = !said && p.say && p.text == null ? line : null;
      if (useLine) said = true;
      var s = build(ctx, p, r, { kind: kind, id: startId + '-' + key + '-' + i, line: useLine });
      if (i === 0) {
        var re = ctx.game.reactions[key];
        if (re) s.badge = { text: (ctx.manga.badges || {})[key] || re.label, emoji: re.emoji, tone: rec.tone, at: AT.badge };
      }
      return s;
    });
  }

  /** Case « table » : l'interlocuteur attend votre coup. */
  function table(ctx, g) {
    var away = g.presence === 'away';
    return {
      id: 't' + g.turn + '-table', kind: 'table', target: !away, shape: 'droite', height: 260,
      bg: 'bureau', bgSeed: ctx.seed + g.turn, shot: away ? 'vide' : 'moyen', who: away ? null : 'them',
      expr: tableExpr(g.emotion), side: 'r', at: AT.art, fx: [],
      texts: [{ type: 'caption', text: away ? ctx.manga.ui.waitTable : ctx.manga.ui.yourTurn, at: AT.caption }],
      hud: snapshot(g)
    };
  }

  function end(ctx, g) {
    var p = ctx.manga.ends[g.status === 'won' ? 'won' : 'lost'];
    var s = build(ctx, p, rng(ctx.seed + 99), { kind: 'end', id: 'end' });
    s.end = g.status; s.hud = snapshot(g);
    return s;
  }

  function opening(ctx, g) {
    var o = ctx.manga.openings[g.situation] || ctx.manga.openings.angry;
    var r = rng(ctx.seed * 13 + 1);
    if (o.panels && o.panels.length) {   // ouverture écrite par un scénario (cases explicites)
      var POS = ['tl', 'br', 'tr', 'bl'];
      var ps = o.panels.map(function (p, i) { var s = build(ctx, p, r, { kind: 'opening', id: 'o-' + i, line: p.text }); s.capPos = POS[i % 4]; return s; });
      ps.push(table(ctx, g));
      var cap = o.panels.filter(function (p) { return p.caption; })[0];
      return { panels: ps, aria: fill(ctx.manga.ui.aria, { badge: cap ? cap.caption : '', emotion: g.emotion, patience: g.patience, theirs: g.theirs, mine: g.mine }) };
    }
    var a = build(ctx, { shot: 'large', expr: 'neutral', bg: 'bureau', shape: 'biseau-bas', caption: o.caption }, r, { kind: 'opening', id: 'o-0' });
    var bp = o.duo ? { shot: 'duo', who2: 'group', expr: o.expr, expr2: o.expr2, bg: 'trame', shape: 'droite', say: o.say }
                   : { shot: 'moyen', expr: o.expr, bg: o.expr === 'angry' ? 'vitesse' : 'trame', shape: 'droite', say: o.say };
    var b = build(ctx, bp, r, { kind: 'opening', id: 'o-1', line: pick(r, o.lines) });
    return { panels: [a, b, table(ctx, g)], aria: fill(ctx.manga.ui.aria, { badge: o.caption, emotion: g.emotion, patience: g.patience, theirs: g.theirs, mine: g.mine }) };
  }

  /** Une entrée d'historique (après moteur.play / moteur.wait) → cases du tour. g = état APRÈS le coup. */
  function turn(ctx, entry, g) {
    var r = rng((ctx.seed ^ Math.imul(entry.turn + 1, 2654435761)) >>> 0);
    var id = 't' + entry.turn;
    var panels = [];
    var before = {};
    Object.keys(entry.delta).forEach(function (k) { before[k] = g[k] - entry.delta[k]; });
    var emoBefore = before.emotion != null ? before.emotion : g.emotion;

    // 1. le coup du joueur
    if (entry.move !== 'wait') {
      var mv = find(ctx.game.moves, entry.move), md = ctx.manga.moves[entry.move] || {};
      var reg = find(ctx.game.registers, mv.register) || {};
      var act = build(ctx, { shot: 'duo', who2: 'player', expr: tableExpr(emoBefore), bg: 'vitesse', shape: 'biseau-bas', say: md.say || 'bubble' }, r,
        { kind: 'action', id: id + '-action', line: pick(r, md.lines) });
      act.side = 'r';
      act.sfx = { text: md.sfx || ctx.manga.action.sfx, at: AT.sfx };
      act.token = { emoji: mv.emoji, label: mv.label, color: reg.color, at: AT.token };
      act.fromPlayer = true;
      act.fx.push({ name: 'shake', at: AT.shake }, { name: 'flash', at: 'flash 0 .25' });
      panels.push(act);
    }

    // 2. réaction puis événements du moteur
    var react = entry.events[0];
    var rec = ctx.manga.recipes[react] || {};
    var tone = rec.tone || 'neutral', concept = rec.concept && tone === 'good' ? rec.concept : null;
    var coach = rec.coach;
    entry.events.forEach(function (ev, i) {
      panels = panels.concat(recipePanels(ctx, ev, r, i === 0 ? 'reaction' : 'event', id));
      var er = ctx.manga.recipes[ev];
      if (i > 0 && er) {
        if (er.tone === 'bad') tone = 'bad';
        if (er.tone === 'good' && er.concept) concept = er.concept;
        coach = er.coach; // l'événement le plus récent a le dernier mot
      }
    });

    // 3. case jauge si le moteur a changé des valeurs
    var keys = Object.keys(entry.delta).filter(function (k) { return k !== 'patience' || entry.delta[k] !== -1; });
    if (keys.length) {
      var gauges = keys.map(function (k) {
        var max = k === 'emotion' ? 5 : k === 'patience' ? g.maxPatience : ctx.game.scale.max;
        return { key: k, label: ctx.manga.gauges[k] || k, from: before[k], to: g[k], delta: entry.delta[k], max: max };
      });
      panels.push({ id: id + '-gauge', kind: 'gauge', shape: 'bande', height: 70 + 34 * gauges.length, shot: 'jauge', bg: 'blanc', bgSeed: 0,
        texts: [], fx: [], at: AT.art, gauges: gauges, gaugeAt: AT.gauge });
    }
    panels[panels.length - 1].hud = snapshot(g);

    // 4. suite : table ou fin
    if (g.status !== 'play') panels.push(end(ctx, g));
    else panels.push(table(ctx, g));

    var re = ctx.game.reactions[react] || {};
    var aria = fill(ctx.manga.ui.aria, { badge: (ctx.manga.badges || {})[react] || re.label || react, emotion: g.emotion, patience: g.patience, theirs: g.theirs, mine: g.mine });
    if (g.status !== 'play') aria += ' ' + fill(ctx.manga.ui.ariaEnd, { end: g.status === 'won' ? ctx.manga.ui.endWon : ctx.manga.ui.endLost });
    return {
      panels: panels, react: react, events: entry.events.slice(), tone: tone, concept: concept,
      coach: { text: coach, expr: tone === 'good' ? 'happy' : tone === 'bad' ? 'worried' : 'thinking' },
      aria: aria, ended: g.status !== 'play'
    };
  }

  /** Démonstration d'une recette seule (planche de contrôle). */
  function demo(ctx, key, seed) {
    return recipePanels(ctx, key, rng(seed || 1), 'reaction', 'demo');
  }

  return { rng: rng, opening: opening, turn: turn, table: table, end: end, demo: demo, tableExpr: tableExpr, snapshot: snapshot,
    SHAPES: SHAPES, SHOTS: SHOTS, TEXTS: TEXTS, AT: AT };
});
