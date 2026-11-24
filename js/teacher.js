/* Nego Trainer — teacher page: builds a ready-to-paste prompt and checks the content an AI returns, with the same engine. */
(function () {
  'use strict';
  var E = window.NegoEngine;
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var bases = {};
  var formatDoc = '';
  var checked = null;

  function getJSON(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(url); return r.json(); }); }
  function base(lang) { return bases[lang] ? Promise.resolve(bases[lang]) : getJSON('content/' + lang + '.json').then(function (c) { bases[lang] = c; return c; }); }

  function fillTraps(c) {
    $('#pTraps').innerHTML = Object.keys(c.errors).map(function (id) {
      return '<label class="small" style="display:block"><input type="checkbox" value="' + esc(id) + '" checked> ' + esc(c.errors[id].title) + ' <code>' + esc(id) + '</code></label>';
    }).join('');
  }

  function buildPrompt() {
    var lang = $('#pLang').value;
    return base(lang).then(function (c) {
      var example = c.scenarios.filter(function (s) { return s.id === 'fournisseur'; })[0] || c.scenarios[c.scenarios.length - 1];
      var traps = Array.prototype.slice.call(document.querySelectorAll('#pTraps input:checked')).map(function (i) { return i.value; });
      var lines = [];
      lines.push('Tu es un ou une spécialiste de la pédagogie de la négociation. Rédige UN scénario d\'entraînement pour l\'outil « Nego Trainer ».');
      lines.push('');
      lines.push('## Situation demandée');
      lines.push('- Langue du scénario : ' + (lang === 'en' ? 'anglais' : 'français'));
      lines.push('- Situation : ' + $('#pSituation').value);
      lines.push('- L\'apprenant ' + ($('#pSide').value === 'buy' ? 'achète : issue.side = "buy" (plus bas = mieux pour lui)' : 'vend : issue.side = "sell" (plus haut = mieux pour lui)'));
      lines.push('- Tempérament de l\'interlocuteur principal : ' + $('#pTemper').value + ' (les répliques doivent le montrer, et la bonne réponse doit s\'y adapter)');
      lines.push('- ' + ($('#pTwo').checked ? 'Deux interlocuteurs en face (roles.them contient "them" et "them2") ; un seul décide : une étape de cadrage (catégorie C) doit le faire apparaître.' : 'Un seul interlocuteur (roles.them contient seulement "them").'));
      lines.push('- Public : ' + $('#pAudience').value);
      lines.push('- Pièges à faire rencontrer (identifiants de "errors") : ' + traps.join(', '));
      if ($('#pExtra').value.trim()) lines.push('- Consigne supplémentaire : ' + $('#pExtra').value.trim());
      lines.push('');
      lines.push('## Règles impératives');
      lines.push('- Réponds UNIQUEMENT avec un objet JSON valide (un seul scénario), sans texte autour ni balises de code.');
      lines.push('- Utilise uniquement ces identifiants de catégories : ' + c.categories.map(function (x) { return x.id + ' (' + x.label + ')'; }).join(', ') + '.');
      lines.push('- Utilise uniquement ces numéros de "stage" (séquence experte) : ' + c.sequence.map(function (x) { return x.stage + ' = ' + x.label; }).join(' ; ') + '.');
      lines.push('- Jauges disponibles pour "effects" : ' + c.gauges.map(function (g) { return g.id; }).join(', ') + '.');
      lines.push('- Pièges disponibles pour les options "trap" (champ "error") : ' + Object.keys(c.errors).join(', ') + '.');
      lines.push('- N\'invente pas de personnages : les noms sont choisis par l\'apprenant. Dans les textes, désigne les personnes par {{me}}, {{them}}, {{them2}}, sans accord de genre qui dépende de la personne.');
      lines.push('- Chaque étape de choix a au moins une option "best", et chaque option "trap" a une réplique "reply" qui montre la conséquence.');
      lines.push('- Il faut au moins une étape "offer" avec "anchor": true, une étape "offer" avec "concession": true et "final": true, des "trades" (ce que l\'apprenant demande en échange), une étape de type "end".');
      lines.push('- Le bloc "solution" (anchor, target, walkaway, offers pour chaque étape offer du meilleur chemin) doit permettre au moteur de jouer le scénario sans tomber dans un piège : l\'offre finale doit être acceptable pour l\'interlocuteur (au moins aussi bonne pour lui que counterpart.reservation) et ne pas dépasser le plancher.');
      lines.push('- Vérifie le calcul : l\'interlocuteur répond à une offre non finale en faisant counterpart.concessionRate (× reciprocity si une contrepartie est demandée) du chemin entre sa position et l\'offre, sans dépasser sa limite (reservation).');
      lines.push('');
      if (formatDoc) { lines.push('## Documentation du format'); lines.push(formatDoc); lines.push(''); }
      lines.push('## Exemple complet de scénario valide');
      lines.push(JSON.stringify(example, null, 2));
      return lines.join('\n');
    });
  }

  function stripFences(t) { return t.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''); }

  function check(text) {
    var lang = $('#pLang').value;
    var rep = $('#report');
    $('#okActions').hidden = true;
    var data;
    try { data = JSON.parse(stripFences(text)); } catch (e) {
      rep.innerHTML = '<p class="err">Ce texte n\'est pas du JSON valide : ' + esc(e.message) + '. Vérifiez qu\'il commence par { et finit par }, sans texte autour.</p>';
      return;
    }
    var p;
    if (data && data.format) p = Promise.resolve(data);
    else {
      var list = Array.isArray(data) ? data : [data];
      p = base(data && data.lang ? data.lang : lang).then(function (b) {
        var full = JSON.parse(JSON.stringify(b));
        full.title = list.map(function (s) { return s.title; }).join(' · ') || full.title;
        full.scenarios = ($('#keepExamples').checked ? full.scenarios : []).concat(list);
        return full;
      });
    }
    p.then(function (content) {
      var r = E.validate(content, content.lang || lang);
      var html = '';
      if (r.ok) {
        html += '<p class="okk">✓ Le contenu est valide : le moteur joue chaque scénario de bout en bout.</p><ul>';
        content.scenarios.forEach(function (scn) {
          var run = E.expertRun(content, scn);
          var rp = E.buildReplay(content, scn, {}, content.lang);
          html += '<li><b>' + esc(scn.title) + '</b> : accord de la solution à ' + run.state.deal + ' ' + esc(scn.issue.unit) + ' ; ' + scn.steps.length + ' étapes ; relecture experte de ' + rp.frames.length + ' étapes.</li>';
        });
        html += '</ul>';
      } else {
        html += '<p class="err"><b>À corriger (' + r.errors.length + ')</b></p><ul>' + r.errors.map(function (m) { return '<li class="err">' + esc(m) + '</li>'; }).join('') + '</ul>';
        html += '<p class="small">Astuce : recopiez ces messages dans la conversation avec l\'IA en lui demandant de corriger le scénario.</p>';
      }
      if (r.warnings.length) html += '<p class="warn"><b>À vérifier</b></p><ul>' + r.warnings.map(function (m) { return '<li class="warn">' + esc(m) + '</li>'; }).join('') + '</ul>';
      rep.innerHTML = html;
      checked = r.ok ? content : null;
      if (r.ok) {
        $('#okActions').hidden = false;
        window.NegoShare.encode(JSON.stringify(content)).then(function (code) {
          var url = new URL('index.html', location.href); url.search = '?c=' + code; url.hash = '#/';
          $('#openBtn').href = url.href;
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    fetch('docs/FORMAT.md').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { formatDoc = t.split('## Exemple complet')[0].trim(); }, function () {});
    base('fr').then(fillTraps, function () { $('#report').innerHTML = '<p class="err">Impossible de charger content/fr.json : ouvrez cette page depuis un serveur web.</p>'; });
    $('#pLang').onchange = function () { base(this.value).then(fillTraps); };
    $('#genPrompt').onclick = function () { buildPrompt().then(function (t) { $('#promptOut').value = t; }); };
    $('#copyPrompt').onclick = function () {
      var go = function () { navigator.clipboard.writeText($('#promptOut').value).then(function () { $('#copyMsg').textContent = 'Prompt copié.'; }); };
      if (!$('#promptOut').value) buildPrompt().then(function (t) { $('#promptOut').value = t; go(); }); else go();
    };
    $('#checkBtn').onclick = function () { check($('#checkIn').value); };
    $('#checkFile').onchange = function () { var f = this.files[0]; if (f) f.text().then(function (t) { $('#checkIn').value = t; check(t); }); };
    $('#dlBtn').onclick = function () {
      if (!checked) return;
      var blob = new Blob([JSON.stringify(checked, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'nego-trainer-contenu.json'; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    };
    $('#linkBtn').onclick = function () { navigator.clipboard.writeText($('#openBtn').href).then(function () { $('#linkMsg').textContent = 'Lien copié.'; }); };
  });
})();
