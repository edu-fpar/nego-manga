#!/usr/bin/env node
/*
 * Nego Manga — test du réalisateur : node tools/test-director.js [parties=1000] [--lang fr|en|es]
 * Sans --lang : lance le test dans chaque langue disponible (data/manga.<l>.json).
 * 1. Contrôle statique : chaque coup et chaque réaction du fichier de règles a sa recette, et chaque recette est bien formée.
 * 2. 1000 parties aléatoires (toutes situations) : aucune exception, chaque événement atteint a une recette,
 *    chaque spec est valide, une même graine redonne exactement les mêmes cases.
 */
'use strict';
var path = require('path');
var Engine = require(path.join(__dirname, '../js/engine.js'));
var Director = require(path.join(__dirname, '../js/director.js'));
var fs = require('fs');
var args = process.argv.slice(2), li = args.indexOf('--lang');
var LANG = li >= 0 ? args[li + 1] : null;
var N = +args.filter(function (a, i) { return /^\d+$/.test(a) && (li < 0 || i !== li + 1); })[0] || 1000;
if (!LANG) {   // une passe par langue, dans des processus séparés
  var code = 0;
  ['fr', 'en', 'es'].forEach(function (l) {
    if (!fs.existsSync(path.join(__dirname, '../data/manga.' + l + '.json'))) return;
    console.log('— ' + l.toUpperCase() + ' —');
    var r = require('child_process').spawnSync(process.execPath, [__filename, String(N), '--lang', l], { stdio: 'inherit' });
    if (r.status) code = r.status;
  });
  process.exit(code);
}
var game = require(path.join(__dirname, '../data/game.' + LANG + '.json'));
var manga = require(path.join(__dirname, '../data/manga.' + LANG + '.json'));

var errors = [];
var fail = function (m) { if (errors.length < 30) errors.push(m); else if (errors.length === 30) errors.push('…'); };

var BGS = ['blanc', 'noir', 'trame', 'vitesse', 'eclairs', 'fleurs', 'bureau', 'couloir', 'porte'];
var PROPS = ['telephone', 'porte', 'tasse', 'carnet', 'montre'];
var EXPRS = Object.keys(manga.expressions);

// ---------- 1. contrôle statique ----------
var engineEvents = ['cacophony', 'veto', 'deal', 'outburst', 'timeout', 'away', 'back'];
var reacts = {};
game.moves.forEach(function (m) {
  if (!manga.moves[m.id] || !manga.moves[m.id].lines || !manga.moves[m.id].lines.length) fail('coup sans réplique : ' + m.id);
  [m.always || {}].concat(m.rules.map(function (r) { return r.then; })).forEach(function (t) { if (t.react) reacts[t.react] = true; });
});
Object.keys(game.reactions).concat(engineEvents).forEach(function (k) { reacts[k] = true; });
Object.keys(reacts).forEach(function (k) { if (!manga.recipes[k]) fail('réaction sans recette : ' + k); });
Object.keys(game.situations.reduce(function (o, s) { o[s.id] = 1; return o; }, {})).forEach(function (s) { if (!manga.openings[s]) fail('situation sans ouverture : ' + s); });

function checkExpr(e, where) {
  if (e == null) return;
  if (typeof e === 'string') { if (EXPRS.indexOf(e) < 0) fail(where + ' : expression inconnue ' + e); }
  else if (e.base && EXPRS.indexOf(e.base) < 0) fail(where + ' : expression de base inconnue ' + e.base);
}
Object.keys(manga.recipes).forEach(function (k) {
  var rec = manga.recipes[k];
  if (!rec.coach) fail(k + ' : ligne du coach manquante');
  if (['good', 'bad', 'neutral'].indexOf(rec.tone) < 0) fail(k + ' : tone invalide');
  if (rec.concept && !manga.concepts[rec.concept]) fail(k + ' : concept inconnu ' + rec.concept);
  if (!rec.panels || rec.panels.length < 1 || rec.panels.length > 4) fail(k + ' : 1 à 4 cases attendues');
  rec.panels.forEach(function (p, i) {
    var w = k + '[' + i + ']';
    if (Director.SHOTS.indexOf(p.shot) < 0) fail(w + ' : cadrage inconnu ' + p.shot);
    if (Director.SHAPES.indexOf(p.shape) < 0) fail(w + ' : forme inconnue ' + p.shape);
    if (BGS.indexOf(p.bg) < 0) fail(w + ' : fond inconnu ' + p.bg);
    if (p.shot === 'objet' && PROPS.indexOf(p.prop) < 0) fail(w + ' : objet inconnu ' + p.prop);
    if (p.say && Director.TEXTS.indexOf(p.say) < 0) fail(w + ' : type de texte inconnu ' + p.say);
    if (p.say && p.text == null && !rec.lines.length) fail(w + ' : bulle sans réplique');
    checkExpr(p.expr, w); checkExpr(p.expr2, w);
  });
});

// ---------- 2. parties aléatoires ----------
function checkSpec(s, where) {
  if (!s.id) fail(where + ' : spec sans id');
  if (Director.SHAPES.indexOf(s.shape) < 0) fail(where + ' : forme ' + s.shape);
  if (Director.SHOTS.indexOf(s.shot) < 0) fail(where + ' : cadrage ' + s.shot);
  if (!(s.height === 'full' || s.height > 0)) fail(where + ' : hauteur ' + s.height);
  (s.texts || []).forEach(function (t) { if (!t.text) fail(where + ' : texte vide (' + t.type + ')'); if (!t.at) fail(where + ' : créneau manquant'); });
  if (s.shot === 'duo' && !s.who2) fail(where + ' : duo sans second personnage');
}

var reached = {}, stats = { won: 0, lost: 0, play: 0, turns: 0, panels: 0 };
var cast = manga.characters.map(function (c) { return c.id; });
for (var n = 0; n < N; n++) {
  var sit = game.situations[n % game.situations.length].id;
  var seed = 1 + n * 7919;
  var r = Engine.rng(seed ^ 0xabc);
  var ctx = { game: game, manga: manga, who: cast[n % cast.length], seed: seed };
  try {
    var g = Engine.newGame(game, sit, seed);
    var trace = [];
    Director.opening(ctx, g).panels.forEach(function (s) { checkSpec(s, 'ouverture ' + sit); trace.push(s.id); });
    var moves = [];
    for (var t = 0; t < 40 && g.status === 'play'; t++) {
      var entry;
      if (g.presence === 'away') { entry = Engine.wait(game, g); moves.push('wait'); }
      else {
        var av = game.moves.filter(function (m) { return Engine.available(game, g, m.id); });
        var m = av[Math.floor(r() * av.length)].id;
        moves.push(m);
        entry = Engine.play(game, g, m);
      }
      var out = Director.turn(ctx, entry, g);
      entry.events.forEach(function (e) { reached[e] = (reached[e] || 0) + 1; });
      if (!out.coach.text) fail('partie ' + n + ' : coach muet pour ' + out.react);
      if (!out.aria) fail('partie ' + n + ' : aria vide');
      out.panels.forEach(function (s) { checkSpec(s, 'partie ' + n + ' tour ' + entry.turn); trace.push(s.id + ':' + s.bgSeed + ':' + (s.texts || []).map(function (x) { return x.text; }).join('|')); });
      if (!out.panels.some(function (s) { return s.hud; })) fail('partie ' + n + ' : aucun instantané HUD');
      stats.panels += out.panels.length;
      stats.turns++;
    }
    stats[g.status]++;
    // rejouabilité : même graine, mêmes coups → mêmes cases
    if (n % 50 === 0) {
      var g2 = Engine.newGame(game, sit, seed), trace2 = [];
      Director.opening(ctx, g2).panels.forEach(function (s) { trace2.push(s.id); });
      moves.forEach(function (m) {
        var e2 = m === 'wait' ? Engine.wait(game, g2) : Engine.play(game, g2, m);
        Director.turn(ctx, e2, g2).panels.forEach(function (s) { trace2.push(s.id + ':' + s.bgSeed + ':' + (s.texts || []).map(function (x) { return x.text; }).join('|')); });
      });
      if (trace.join('\n') !== trace2.join('\n')) fail('partie ' + n + ' : la relecture diffère');
    }
  } catch (e) { fail('partie ' + n + ' (' + sit + ') : ' + e.stack.split('\n').slice(0, 2).join(' ')); }
}

var never = Object.keys(manga.recipes).filter(function (k) { return !reached[k]; });
console.log(N + ' parties · ' + stats.turns + ' tours · ' + stats.panels + ' cases · accords ' + stats.won + ' · ruptures ' + stats.lost + ' · non finies ' + stats.play);
console.log('Réactions atteintes : ' + Object.keys(reached).length + '/' + Object.keys(manga.recipes).length + (never.length ? ' (jamais : ' + never.join(', ') + ')' : ''));
if (errors.length) { console.log('✗ ' + errors.length + ' problème(s) :\n  ' + errors.join('\n  ')); process.exit(1); }
console.log('✓ Toutes les réactions atteintes ont une recette, aucune exception, relecture identique.');
