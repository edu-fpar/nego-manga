#!/usr/bin/env node
/*
 * Nego Manga — vérificateur d'un scénario markdown : node scripts/verifier.js fichier.md [--games 300] [--lang fr|en|es]
 * Module : require('./check-scenario.js')(md, { lang, games }) → { scenario, errors, warnings, summary }.
 * La logique est dans js/checker.js (partagée avec la page enseignant et la skill).
 */
'use strict';
var fs = require('fs'), path = require('path');
var ROOT = path.join(__dirname, 'lib');   // copie autonome (tools/build-skill.js)
var Checker = require(path.join(ROOT, 'js/checker.js'));

function loadData(lang) {
  var one = function (name) {
    var f = path.join(ROOT, 'data', name + '.' + lang + '.json');
    if (!fs.existsSync(f)) f = path.join(ROOT, 'data', name + '.fr.json');
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  };
  return { game: one('game'), manga: one('manga') };
}
function check(md, opt) { opt = opt || {}; opt.load = loadData; return Checker.check(md, opt); }
module.exports = check;
if (require.main === module) {
  var args = process.argv.slice(2), file = args.filter(function (a) { return /\.md$/i.test(a); })[0];
  if (!file) { console.log('Usage : node tools/check-scenario.js scenario.md [--games 300] [--lang fr|en|es]'); process.exit(2); }
  var gi = args.indexOf('--games'), li = args.indexOf('--lang');
  var r = check(fs.readFileSync(file, 'utf8'), { games: gi >= 0 ? +args[gi + 1] : 300, lang: li >= 0 ? args[li + 1] : null });
  console.log((r.errors.length ? '✗ ' : '✓ ') + (r.scenario.title || file) + (r.summary ? ' — ' + r.summary : ''));
  r.errors.forEach(function (e) { console.log('  ✗ ' + e); });
  r.warnings.forEach(function (w) { console.log('  ⚠ ' + w); });
  process.exit(r.errors.length ? 1 : 0);
}
