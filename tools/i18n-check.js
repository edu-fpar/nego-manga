#!/usr/bin/env node
/*
 * Nego Manga — contrôle des traductions : node tools/i18n-check.js
 * Compare data/manga.<l>.json et data/game.<l>.json (en, es) au français :
 * mêmes clés, mêmes longueurs de listes, mêmes valeurs non textuelles, mêmes règles du moteur,
 * mêmes {variables} dans les textes, onomatopées courtes, pas de texte resté identique au français (sauf noms et sigles).
 */
'use strict';
var fs = require('fs'), path = require('path');
var DATA = path.join(__dirname, '../data');
var LANGS = ['en', 'es'];
var errors = [], warns = [];
var load = function (n) { return JSON.parse(fs.readFileSync(path.join(DATA, n), 'utf8')); };
// chemins dont la valeur texte peut rester identique (noms propres, emojis, pseudos, onomatopées universelles…)
var SAME_OK = /(\.name$|\.emoji$|^moods|viewers|tipName|\.id$|\.lang$|homeTitle|title$|\.sfx$|sceneSfx|\.deal$|samples\.sfx|languages\.|^format$|\.color$|\.icon$|coachName|\.live$)/;

function walk(fr, other, p, lang, file) {
  if (Array.isArray(fr)) {
    if (!Array.isArray(other)) return errors.push(file + ' ' + p + ' : liste attendue');
    if (fr.length !== other.length) errors.push(file + ' ' + p + ' : ' + fr.length + ' éléments en français, ' + other.length);
    fr.forEach(function (v, i) { walk(v, other[i], p + '[' + i + ']', lang, file); });
    return;
  }
  if (fr && typeof fr === 'object') {
    if (!other || typeof other !== 'object') return errors.push(file + ' ' + p + ' : objet attendu');
    Object.keys(fr).forEach(function (k) { if (!(k in other)) errors.push(file + ' ' + p + '.' + k + ' : clé manquante'); else walk(fr[k], other[k], p ? p + '.' + k : k, lang, file); });
    Object.keys(other).forEach(function (k) { if (!(k in fr)) warns.push(file + ' ' + p + '.' + k + ' : clé en trop'); });
    return;
  }
  if (typeof fr === 'string') {
    if (typeof other !== 'string') return errors.push(file + ' ' + p + ' : texte attendu');
    var vf = (fr.match(/\{\w+\}/g) || []).sort().join(), vo = (other.match(/\{\w+\}/g) || []).sort().join();
    if (vf !== vo) errors.push(file + ' ' + p + ' : variables ' + vf + ' ≠ ' + vo);
    if (/ /.test(fr) && /[a-zà-ü]{3}/i.test(fr) && fr === other && !SAME_OK.test(p) && fr.length > 8) warns.push(file + ' ' + p + ' : identique au français « ' + fr.slice(0, 40) + ' »');
    if (/\.sfx$|sfx"?$/.test(p) && other.length > 12) warns.push(file + ' ' + p + ' : onomatopée longue « ' + other + ' »');
    if (lang !== 'fr' && /[a-z]·[a-z]/i.test(other)) warns.push(file + ' ' + p + ' : point médian « ' + other.slice(0, 40) + ' »');
    if (lang === 'en' && /\b(he|she|him|her|his|hers)\b/i.test(other) && !/\.desc$/.test(p)) warns.push(file + ' ' + p + ' : pronom genré « ' + other.slice(0, 60) + ' »');
    if (lang === 'es' && /\b(él|ella)\b/i.test(other) && !/\.desc$/.test(p)) warns.push(file + ' ' + p + ' : pronom genré « ' + other.slice(0, 60) + ' »');
    return;
  }
  if (fr !== other && !(p === 'lang')) errors.push(file + ' ' + p + ' : ' + JSON.stringify(fr) + ' ≠ ' + JSON.stringify(other));
}

['manga', 'game'].forEach(function (name) {
  var fr = load(name + '.fr.json');
  LANGS.forEach(function (l) {
    var file = name + '.' + l + '.json', other;
    try { other = load(file); } catch (e) { errors.push(file + ' : ' + e.message); return; }
    if (other.lang !== l) errors.push(file + ' : "lang" doit valoir "' + l + '"');
    walk(fr, other, '', l, file);
    if (name === 'game') {
      fr.moves.forEach(function (m, i) {
        var o = other.moves[i] || {};
        if (JSON.stringify([m.id, m.register, m.once, m.always, m.rules]) !== JSON.stringify([o.id, o.register, o.once, o.always, o.rules])) errors.push(file + ' moves[' + i + '] : règles différentes du français');
      });
      if (JSON.stringify(fr.situations.map(function (s) { var c = Object.assign({}, s); delete c.label; return c; })) !==
          JSON.stringify(other.situations.map(function (s) { var c = Object.assign({}, s); delete c.label; return c; }))) errors.push(file + ' : situations différentes du français');
    }
  });
});

console.log('Langues contrôlées : fr → ' + LANGS.join(', '));
if (warns.length) console.log('⚠ ' + warns.length + ' remarque(s) :\n  ' + warns.slice(0, 60).join('\n  ') + (warns.length > 60 ? '\n  …' : ''));
if (errors.length) { console.log('✗ ' + errors.length + ' erreur(s) :\n  ' + errors.slice(0, 60).join('\n  ')); process.exit(1); }
console.log('✓ Mêmes clés, mêmes règles, mêmes variables dans toutes les langues.');
