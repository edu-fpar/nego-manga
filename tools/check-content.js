#!/usr/bin/env node
/*
 * Checks a Nego Trainer content file by running the engine on it.
 * Usage: node tools/check-content.js content/fr.json [more files…]
 * Exit code 0 if every file is valid, 1 otherwise.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const E = require(path.join(__dirname, '..', 'js', 'engine.js'));

const files = process.argv.slice(2);
if (!files.length) {
  console.log('Usage : node tools/check-content.js <fichier.json> [autres fichiers…]');
  process.exit(2);
}
let allOk = true;
for (const f of files) {
  let content;
  try {
    content = JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) {
    console.log(`✗ ${f}\n  Le fichier n'est pas un JSON valide : ${e.message}`);
    allOk = false;
    continue;
  }
  const lang = content.lang || 'fr';
  const r = E.validate(content, lang);
  console.log(`${r.ok ? '✓' : '✗'} ${f}`);
  r.errors.forEach(m => console.log('  ERREUR    ' + m));
  r.warnings.forEach(m => console.log('  attention ' + m));
  if (r.ok) {
    for (const scn of content.scenarios) {
      const run = E.expertRun(content, scn);
      const st = run.state;
      const unit = scn.issue.unit || '';
      const replay = E.buildReplay(content, scn, {}, lang);
      console.log(`  · ${scn.id} : solution jouée de bout en bout, accord à ${st.deal} ${unit} ` +
        `(limite de l'autre partie ${scn.counterpart.reservation}, votre plancher ${run.prep.walkaway}), ` +
        `${replay.frames.length} étapes de relecture, ordre ${replay.frames.map(f => f.stage).join('-')}`);
    }
  }
  if (!r.ok) allOk = false;
}
process.exit(allOk ? 0 : 1);
