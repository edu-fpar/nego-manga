#!/usr/bin/env node
/*
 * Produit intro/data.js : les données du jeu (règles et textes, FR/EN/ES) dont l'intro animée a besoin.
 * L'intro dessine ses cases avec le vrai code du jeu (pantin, réalisateur, cases), mais le moteur anim-kit
 * doit trouver ses scènes dès le chargement de la page : les données sont donc chargées par une balise
 * <script>, pas par fetch. À relancer après une modification de data/*.json :
 *   node tools/build-intro.js
 */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const out = {};
for (const l of ['fr', 'en', 'es']) {
  out[l] = {
    game: JSON.parse(fs.readFileSync(path.join(root, 'data', 'game.' + l + '.json'), 'utf8')),
    manga: JSON.parse(fs.readFileSync(path.join(root, 'data', 'manga.' + l + '.json'), 'utf8'))
  };
}
const file = path.join(root, 'intro', 'data.js');
fs.writeFileSync(file, '/* Généré par tools/build-intro.js à partir de data/*.json : ne pas modifier à la main. */\nwindow.NEGO_INTRO = ' + JSON.stringify(out) + ';\n');
console.log('intro/data.js : ' + Math.round(fs.statSync(file).size / 1024) + ' Ko');
