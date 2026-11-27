#!/usr/bin/env node
/*
 * Nego Manga — bibliothèque de scénarios : node tools/build-scenarios.js
 * Lit scenarios/<langue>/*.md, vérifie chaque fichier (lecture, données du jeu, parties jouées),
 * puis écrit scenarios/index.json : [{ id, lang, file, title, description, situation }].
 * Le même identifiant (nom de fichier) relie les versions d'un scénario dans les trois langues.
 */
'use strict';
var fs = require('fs'), path = require('path');
var ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'scenarios');
var Scenario = require(path.join(ROOT, 'js/scenario.js'));
var check = require(path.join(__dirname, 'check-scenario.js'));

var list = [], bad = 0;
fs.readdirSync(DIR).filter(function (d) { return fs.statSync(path.join(DIR, d)).isDirectory(); }).sort().forEach(function (lang) {
  fs.readdirSync(path.join(DIR, lang)).filter(function (f) { return /\.md$/.test(f); }).sort().forEach(function (f) {
    var file = path.join(DIR, lang, f), md = fs.readFileSync(file, 'utf8');
    var r = check(md, { lang: lang, games: 200 });
    var id = f.replace(/\.md$/, '');
    console.log((r.errors.length ? '✗ ' : '✓ ') + lang + '/' + f + (r.summary ? ' — ' + r.summary : ''));
    r.errors.forEach(function (e) { console.log('    ✗ ' + e); });
    r.warnings.forEach(function (w) { console.log('    ⚠ ' + w); });
    if (r.errors.length) { bad++; return; }
    var sc = r.scenario;
    if (sc.lang !== lang) console.log('    ⚠ « lang: ' + sc.lang + ' » dans un dossier ' + lang);
    list.push({ id: id, lang: lang, file: 'scenarios/' + lang + '/' + f, title: sc.title, description: sc.description, situation: sc.situation });
  });
});
fs.writeFileSync(path.join(DIR, 'index.json'), JSON.stringify({ generator: 'tools/build-scenarios.js', scenarios: list }, null, 1) + '\n');
console.log(list.length + ' scénario(s) dans scenarios/index.json' + (bad ? ' · ' + bad + ' refusé(s)' : ''));
process.exit(bad ? 1 : 0);
