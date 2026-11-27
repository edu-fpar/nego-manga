#!/usr/bin/env node
/*
 * Nego Manga — export SCORM en ligne de commande (même code que le bouton du jeu, js/scorm.js).
 * Le jeu doit être servi (python -m http.server 4321 à la racine, ou UwAmp).
 * node tools/export-scorm.js --base http://127.0.0.1:4321/ [--scenario scenarios/fr/angry-supplier.md] [--situation angry]
 *        [--lang fr] [--version 1.2|2004] [--out paquet.zip]
 */
'use strict';
var fs = require('fs'), path = require('path');
var a = process.argv.slice(2), arg = function (k, d) { var i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : d; };
var X = require(path.join(__dirname, '../js/scorm.js')).NegoScormExport;
var Scenario = require(path.join(__dirname, '../js/scenario.js'));
var base = arg('base', 'http://127.0.0.1:4321/'), file = arg('scenario', null), lang = arg('lang', null), version = arg('version', '1.2');
var md = file ? fs.readFileSync(file, 'utf8') : null, sc = md ? Scenario.parse(md).scenario : null;
lang = lang || (sc && sc.lang) || 'fr';
var id = file ? path.basename(file, '.md') : null, situation = sc ? 'scenario' : arg('situation', 'angry');
var out = arg('out', 'nego-manga-' + (id || situation) + '-' + lang + '-scorm' + version.replace('.', '') + '.zip');
X.scormPackage({ base: base, version: version, lang: lang, md: md, scenarioId: id, situation: situation, title: 'Nego Manga — ' + (sc ? sc.title : situation) })
  .then(function (blob) { return blob.arrayBuffer(); })
  .then(function (buf) { fs.writeFileSync(out, Buffer.from(buf)); console.log('✓ ' + out + ' (' + Math.round(buf.byteLength / 1024) + ' Ko)'); })
  .catch(function (e) { console.error('✗ ' + e.message); process.exit(1); });
