#!/usr/bin/env node
/*
 * Nego Manga — prépare la skill pour les IA : node tools/build-skill.js
 * Copie dans skill/nego-manga-scenario/ : références (format FR/EN/ES), exemples (scenarios/<langue>/),
 * vérificateur autonome (scripts/verifier.js + scripts/lib : moteur, réalisateur, lecteur, données),
 * puis crée l'archive skill/nego-manga-scenario.skill (zip) à installer dans Claude ou une autre IA.
 */
'use strict';
var fs = require('fs'), path = require('path');
var ROOT = path.join(__dirname, '..'), SK = path.join(ROOT, 'skill', 'nego-manga-scenario');
var Z = require(path.join(ROOT, 'js/scorm.js')).NegoScormExport;

function rm(d) { if (fs.existsSync(d)) fs.rmSync(d, { recursive: true, force: true }); }
function cp(from, to) { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); }

['references', 'scripts'].forEach(function (d) { rm(path.join(SK, d)); });
// références
cp(path.join(ROOT, 'docs/format-scenario.md'), path.join(SK, 'references/format-scenario.fr.md'));
cp(path.join(ROOT, 'docs/format-scenario.en.md'), path.join(SK, 'references/format-scenario.en.md'));
cp(path.join(ROOT, 'docs/format-scenario.es.md'), path.join(SK, 'references/format-scenario.es.md'));
['fr', 'en', 'es'].forEach(function (l) {
  fs.readdirSync(path.join(ROOT, 'scenarios', l)).filter(function (f) { return /\.md$/.test(f); }).forEach(function (f) {
    cp(path.join(ROOT, 'scenarios', l, f), path.join(SK, 'references/exemples', l, f));
  });
});
// vérificateur autonome
['scenario', 'engine', 'director', 'checker'].forEach(function (n) { cp(path.join(ROOT, 'js', n + '.js'), path.join(SK, 'scripts/lib/js', n + '.js')); });
['game', 'manga'].forEach(function (n) { ['fr', 'en', 'es'].forEach(function (l) { cp(path.join(ROOT, 'data', n + '.' + l + '.json'), path.join(SK, 'scripts/lib/data', n + '.' + l + '.json')); }); });
var cli = fs.readFileSync(path.join(__dirname, 'check-scenario.js'), 'utf8')
  .replace("var ROOT = path.join(__dirname, '..');", "var ROOT = path.join(__dirname, 'lib');   // copie autonome (tools/build-skill.js)")
  .replace('node tools/check-scenario.js', 'node scripts/verifier.js');
fs.writeFileSync(path.join(SK, 'scripts/verifier.js'), cli);

// archive .skill
function walk(d, base) {
  return fs.readdirSync(d).reduce(function (acc, f) {
    var p = path.join(d, f), rel = path.posix.join(base, f);
    return fs.statSync(p).isDirectory() ? acc.concat(walk(p, rel)) : acc.concat([{ name: rel, data: new Uint8Array(fs.readFileSync(p)) }]);
  }, []);
}
var files = walk(SK, 'nego-manga-scenario');
Z.zip(files).then(function (blob) { return blob.arrayBuffer(); }).then(function (buf) {
  fs.writeFileSync(path.join(ROOT, 'skill', 'nego-manga-scenario.skill'), Buffer.from(buf));
  console.log('✓ skill/nego-manga-scenario/ (' + files.length + ' fichiers) et skill/nego-manga-scenario.skill (' + Math.round(buf.byteLength / 1024) + ' Ko)');
});
