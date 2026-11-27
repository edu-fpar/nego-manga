/*!
 * Nego Manga — lab des gabarits : recettes de cases, personnages, styles, situations.
 * Formulaire à gauche, aperçu en direct à droite (mêmes fonctions que le jeu : Puppet, Panels, Director).
 * Enregistrer = localStorage (js/custom.js, le jeu s'en sert sur ce navigateur). Exporter = JSON, CSS ou bloc de scénario.
 * Démarche reprise du Format Lab de micro-learning-app.
 */
(function (root) {
  'use strict';
  var doc = root.document, D = root.Director, P = root.Panels, PU = root.Puppet, B = root.Backgrounds, E = root.DuelEngine, C = root.Custom;
  var LANG = root.I18n.detect(), G0, M0, G, M, T, CUSTOM, STYLE_SRC = '';
  var tab = 'recipe', pv = { style: null, who: 'mei' }, drafts = {}, out = '';
  var HAIRS = Object.keys(PU.HAIR), GLASSES = ['', 'rect', 'round', 'tinted'], BEARDS = ['', 'short', 'full'], EXTRAS = ['freckles', 'hearingAid', 'earrings', 'wrinkles', 'chair', 'cane'];
  var SAYS = ['', 'bubble', 'shout', 'think', 'whisper'], FLAGS = ['exit', 'long', 'spark'];

  function $(s, r) { return (r || doc).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function opt(list, cur, labels) { return list.map(function (v) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(labels && labels[v] != null ? labels[v] : (v === '' ? T.none_ : v)) + '</option>'; }).join(''); }
  function field(label, html) { return '<label class="lf"><span>' + esc(label) + '</span>' + html + '</label>'; }
  function refreshData() { CUSTOM = C.load(); var d = C.apply(G0, M0, CUSTOM); G = d.game; M = d.manga; C.injectCss(CUSTOM); }

  // ---------- variables des styles (lues dans css/styles.css) ----------
  function styleVars(base) {
    var m = STYLE_SRC.match(new RegExp('\\[data-style="' + base + '"\\]\\s*\\{([^}]*)\\}'));
    var vars = {};
    if (m) m[1].replace(/--([\w-]+)\s*:\s*([^;]+);/g, function (_, k, v) { vars[k] = v.trim(); });
    return vars;
  }

  // ---------- brouillons ----------
  function draft(kind) {
    if (drafts[kind]) return drafts[kind];
    if (kind === 'recipe') drafts.recipe = { key: 'escalate', r: clone(M.recipes.escalate) };
    if (kind === 'character') drafts.character = { id: 'perso-1', name: 'Alex Moreau', desc: '', hair: 'short', skin: '#c68a5a', hairColor: '#2b1b12', shirt: '#2a9d8f' };
    if (kind === 'style') drafts.style = { id: 'mon-style', label: 'Mon style', desc: '', base: 'webtoon', chr: 'color', vars: styleVars('webtoon') };
    if (kind === 'situation') drafts.situation = { id: 'ma-situation', label: M.lab.situation, emoji: '🗂️', group: 1, emotion: 2, patience: 8, mine: 9, theirs: 2, batna: 4,
      opening: { caption: (M.openings.wait || {}).caption || '', expr: 'cold', say: 'bubble', lines: ((M.openings.wait || {}).lines || []).slice(0, 2), duo: false, expr2: 'neutral' } };
    return drafts[kind];
  }

  // ---------- formulaires ----------
  function formRecipe() {
    var d = draft('recipe'), r = d.r, exprs = Object.keys(PU.EXPR);
    var keys = Object.keys(M.recipes), lbl = {};
    keys.forEach(function (k) { var re = G.reactions[k] || {}; lbl[k] = (re.emoji || '') + ' ' + ((M.badges || {})[k] || re.label || k) + ' · ' + k; });
    var concepts = [''].concat(Object.keys(M.concepts)), cl = { '': T.none_ }; Object.keys(M.concepts).forEach(function (k) { cl[k] = k + ' · ' + M.concepts[k]; });
    var h = field(T.reaction, '<select data-k="key">' + opt(keys, d.key, lbl) + '</select>') +
      '<div class="lrow">' + field(T.tone, '<select data-k="tone">' + opt(['good', 'neutral', 'bad'], r.tone, T.tones) + '</select>') +
      field(T.concept, '<select data-k="concept">' + opt(concepts, r.concept || '', cl) + '</select>') + '</div>' +
      field(T.lines, '<textarea data-k="lines" rows="3">' + esc((r.lines || []).join('\n')) + '</textarea>') +
      field(T.coach, '<textarea data-k="coach" rows="2">' + esc(r.coach || '') + '</textarea>') +
      '<h3>' + esc(T.panels) + '</h3>';
    r.panels.forEach(function (p, i) {
      var ex = typeof p.expr === 'object' ? p.expr.base : (p.expr || '');
      h += '<fieldset class="lpanel" data-i="' + i + '"><legend>#' + (i + 1) + ' <button type="button" data-p="up">' + T.up + '</button><button type="button" data-p="down">' + T.down + '</button><button type="button" data-p="del">' + T.del + '</button></legend>' +
        '<div class="lrow">' + field(T.shot, '<select data-pk="shot">' + opt(D.SHOTS.filter(function (s) { return s !== 'jauge'; }), p.shot, M.shots) + '</select>') +
        field(T.expr, '<select data-pk="expr">' + opt([''].concat(exprs), ex, M.expressions) + '</select>') +
        field(T.bg, '<select data-pk="bg">' + opt(B.KINDS, p.bg, M.backgrounds) + '</select>') +
        field(T.shape, '<select data-pk="shape">' + opt(D.SHAPES, p.shape) + '</select>') + '</div>' +
        '<div class="lrow">' + (p.shot === 'objet' ? field(T.prop, '<select data-pk="prop">' + opt(B.PROPS, p.prop, M.props) + '</select>') : '') +
        (p.shot === 'duo' ? field('who2', '<select data-pk="who2">' + opt(['player', 'group'], p.who2 || 'player') + '</select>') + field(T.expr + ' 2', '<select data-pk="expr2">' + opt([''].concat(exprs), p.expr2 || '', M.expressions) + '</select>') : '') +
        field(T.say, '<select data-pk="say">' + opt(SAYS, p.say || '', M.planche.textTypes) + '</select>') +
        field(T.sfx, '<input type="text" data-pk="sfx" value="' + esc(p.sfx || '') + '">') + '</div>' +
        field(T.text, '<input type="text" data-pk="text" value="' + esc(Array.isArray(p.text) ? p.text.join(' | ') : (p.text || '')) + '">') +
        field(T.caption, '<input type="text" data-pk="caption" value="' + esc(p.caption || '') + '">') +
        '<div class="lflags">' + FLAGS.map(function (f) { return '<label><input type="checkbox" data-pf="' + f + '"' + (p[f] ? ' checked' : '') + '> ' + f + '</label>'; }).join('') + '</div></fieldset>';
    });
    if (r.panels.length < 4) h += '<button type="button" class="chip" data-act="addPanel">' + esc(T.addPanel) + '</button>';
    return h;
  }
  function formCharacter() {
    var c = draft('character');
    return '<p class="lhelp">' + esc(T.charHelp) + '</p>' +
      field(T.id, '<input type="text" data-k="id" value="' + esc(c.id) + '">') +
      '<div class="lrow">' + field(T.name, '<input type="text" data-k="name" value="' + esc(c.name) + '">') + field(T.hair, '<select data-k="hair">' + opt(HAIRS, c.hair) + '</select>') + '</div>' +
      field(T.desc, '<input type="text" data-k="desc" value="' + esc(c.desc) + '">') +
      '<div class="lrow">' + ['skin', 'hairColor', 'shirt'].map(function (k) { return field(T[k], '<input type="color" data-k="' + k + '" value="' + esc(c[k]) + '">'); }).join('') + '</div>' +
      '<div class="lrow">' + field(T.glasses, '<select data-k="glasses">' + opt(GLASSES, c.glasses || '') + '</select>') + field(T.beard, '<select data-k="beard">' + opt(BEARDS, c.beard || '') + '</select>') + '</div>' +
      '<div class="lflags"><b>' + esc(T.extras) + '</b> ' + EXTRAS.map(function (f) { return '<label><input type="checkbox" data-kf="' + f + '"' + (c[f] ? ' checked' : '') + '> ' + esc(T.extrasList[f]) + '</label>'; }).join('') + '</div>';
  }
  function formStyle() {
    var s = draft('style'), bases = M0.styles.map(function (x) { return x.id; });
    var h = '<p class="lhelp">' + esc(T.styleHelp) + '</p>' +
      '<div class="lrow">' + field(T.id, '<input type="text" data-k="id" value="' + esc(s.id) + '">') + field(T.label, '<input type="text" data-k="label" value="' + esc(s.label) + '">') + '</div>' +
      '<div class="lrow">' + field(T.base, '<select data-k="base">' + opt(bases, s.base) + '</select>') +
      field(T.chrMode, '<select data-k="chr">' + opt(['color', 'bw'], s.chr, { color: T.chrColor, bw: T.chrBw }) + '</select>') + '</div><h3>' + esc(T.vars) + '</h3><div class="lvars">';
    Object.keys(s.vars).forEach(function (k) {
      var v = s.vars[k], hex = /^#[0-9a-f]{6}$/i.test(v) ? v : /^#[0-9a-f]{3}$/i.test(v) ? '#' + v.slice(1).split('').map(function (c) { return c + c; }).join('') : null;
      h += '<label class="lvar"><code>--' + esc(k) + '</code>' + (hex ? '<input type="color" data-v="' + k + '" value="' + hex + '">' : '<span class="nocolor"></span>') + '<input type="text" data-v="' + k + '" value="' + esc(v) + '"></label>';
    });
    return h + '</div>';
  }
  function formSituation() {
    var s = draft('situation'), o = s.opening, exprs = Object.keys(PU.EXPR);
    return '<p class="lhelp">' + esc(T.situationHelp) + '</p>' +
      '<div class="lrow">' + field(T.id, '<input type="text" data-k="id" value="' + esc(s.id) + '">') + field(T.label, '<input type="text" data-k="label" value="' + esc(s.label) + '">') + field(T.emoji, '<input type="text" data-k="emoji" value="' + esc(s.emoji) + '" size="3">') + '</div>' +
      '<div class="lrow">' + ['emotion', 'patience', 'mine', 'theirs', 'group'].map(function (k) { return field(T[k], '<input type="number" data-k="' + k + '" value="' + s[k] + '" min="0" max="' + (k === 'patience' ? 20 : k === 'group' ? 3 : k === 'emotion' ? 5 : 10) + '">'); }).join('') + '</div>' +
      field(T.openCaption, '<input type="text" data-o="caption" value="' + esc(o.caption) + '">') +
      '<div class="lrow">' + field(T.openExpr, '<select data-o="expr">' + opt(exprs, o.expr, M.expressions) + '</select>') + field(T.openSay, '<select data-o="say">' + opt(SAYS.slice(1), o.say, M.planche.textTypes) + '</select>') +
      '<label class="lf"><span>' + esc(T.duo) + '</span><input type="checkbox" data-o="duo"' + (o.duo ? ' checked' : '') + '></label>' + (o.duo ? field(T.expr + ' 2', '<select data-o="expr2">' + opt(exprs, o.expr2, M.expressions) + '</select>') : '') + '</div>' +
      field(T.openLines, '<textarea data-o="lines" rows="3">' + esc(o.lines.join('\n')) + '</textarea>');
  }

  // ---------- aperçu ----------
  function strip(specs, ctx) { var s = doc.createElement('div'); s.className = 'strip'; specs.forEach(function (sp) { s.appendChild(P.render(sp, ctx)); }); return s; }
  function preview() {
    var box = $('#lpreview'); box.innerHTML = '';
    var style = tab === 'style' ? draft('style').id : (pv.style || 'encre');
    box.setAttribute('data-style', style);
    if (tab === 'style') { var el = $('#lab-style') || doc.head.appendChild(Object.assign(doc.createElement('style'), { id: 'lab-style' })); el.textContent = C.css(draft('style')); }
    var who = pv.who;
    try {
      if (tab === 'recipe') {
        var d = draft('recipe'), m = clone(M); m.recipes[d.key] = d.r;
        box.appendChild(strip(D.demo({ game: G, manga: m, who: who, seed: 7 }, d.key, 7), { manga: m, who: who }));
      } else if (tab === 'character') {
        var c = draft('character'), wrap = doc.createElement('div'); wrap.className = 'lcells';
        Object.keys(PU.EXPR).forEach(function (e) { wrap.insertAdjacentHTML('beforeend', '<figure class="lcell">' + B.bg('blanc', 3, 110, 125) + PU.face(c, e, { label: c.name + ', ' + M.expressions[e] }) + '<figcaption>' + esc(M.expressions[e]) + '</figcaption></figure>'); });
        M.styles.forEach(function (st) { wrap.insertAdjacentHTML('beforeend', '<figure class="lcell" data-style="' + st.id + '">' + B.bg('bureau', 4, 110, 125) + PU.face(c, 'neutral', { label: '' }) + '<figcaption>' + esc(st.label) + '</figcaption></figure>'); });
        wrap.insertAdjacentHTML('beforeend', '<figure class="lcell wide">' + B.bg('bureau', 9, 230, 125) + PU.face(c, 'happy', { shot: 'large', label: '' }) + '<figcaption>' + esc(M.shots.large) + '</figcaption></figure>');
        box.appendChild(wrap);
      } else if (tab === 'style') {
        var g = E.newGame(G, 'wait', 1234); g.profile = { stress: 5, power: 4, decision: 4 }; g.emotion = 1;
        var ctx = { game: G, manga: M, who: who, seed: 1234 };
        var specs = D.opening(ctx, g).panels.slice(0, 2).concat(D.turn(ctx, E.play(G, g, 'anger'), g).panels);
        box.appendChild(strip(specs, ctx));
      } else {
        var s = draft('situation'), g2 = clone(G), m2 = clone(M), sit = clone(s); delete sit.opening;
        g2.situations.push(sit); m2.openings[s.id] = s.opening;
        var ctx2 = { game: g2, manga: m2, who: who, seed: 99 };
        box.appendChild(strip(D.opening(ctx2, E.newGame(g2, s.id, 99)).panels, ctx2));
      }
    } catch (err) { box.innerHTML = '<p class="lerr">✗ ' + esc(err.message) + '</p>'; }
  }

  // ---------- exports ----------
  function caseLine(p) {
    var w = [p.shot];
    if (p.shot === 'objet' && p.prop) w = ['objet:' + p.prop];
    var ex = typeof p.expr === 'object' ? p.expr.base : p.expr;
    if (ex) w.push(ex);
    w.push(p.bg, p.shape);
    if (p.expr2) w.push('expr2:' + p.expr2);
    if (p.who2) w.push('who2:' + p.who2);
    if (p.who) w.push('who:' + p.who);
    if (p.sfx) w.push('sfx:' + (/\s/.test(p.sfx) ? '"' + p.sfx + '"' : p.sfx));
    FLAGS.forEach(function (f) { if (p[f]) w.push(f); });
    var lines = [w.join(' ')];
    if (p.caption) lines.push('caption: "' + p.caption + '"');
    if (p.say) lines.push(p.say + ':' + (p.text ? ' "' + (Array.isArray(p.text) ? p.text[0] : p.text) + '"' : ''));
    return '```case\n' + lines.join('\n') + '\n```';
  }
  function recipeMd(key, r) {
    return '### ' + key + '\n' + (r.lines || []).map(function (l) { return '- ' + l; }).join('\n') + '\n' + r.panels.map(caseLine).join('\n') + '\n' + (r.coach ? 'coach: ' + r.coach + '\n' : '');
  }
  function situationMd(s) {
    var o = s.opening;
    return '---\nformat: nego-manga/1\nlang: ' + LANG + '\ntitle: ' + s.label + '\nsituation: ' + (s.group > 1 ? 'duo' : 'wait') + '\nemotion: ' + s.emotion + '\npatience: ' + s.patience + '\nmine: ' + s.mine + '\ntheirs: ' + s.theirs + '\ngroup: ' + s.group + '\nprofile: random\n---\n\n# ' + s.label + '\n\n## Opening\n\n' +
      caseLine({ shot: 'large', expr: 'neutral', bg: 'bureau', shape: 'biseau-bas', caption: o.caption }) + '\n\n' +
      caseLine(o.duo ? { shot: 'duo', expr: o.expr, expr2: o.expr2, who2: 'group', bg: 'trame', shape: 'droite', say: o.say, text: o.lines[0] } : { shot: 'moyen', expr: o.expr, bg: 'trame', shape: 'droite', say: o.say, text: o.lines[0] }) + '\n';
  }
  function exportText(kind) {
    var gen = { generator: 'Nego Manga Lab', lang: LANG };
    if (tab === 'recipe') { var d = draft('recipe'); return kind === 'md' ? recipeMd(d.key, d.r) : JSON.stringify(Object.assign(gen, { type: 'recipe', id: d.key, item: d.r }), null, 1); }
    if (tab === 'character') return JSON.stringify(Object.assign(gen, { type: 'character', item: draft('character') }), null, 1);
    if (tab === 'style') return kind === 'css' ? C.css(draft('style')) : JSON.stringify(Object.assign(gen, { type: 'style', item: draft('style') }), null, 1);
    return kind === 'md' ? situationMd(draft('situation')) : JSON.stringify(Object.assign(gen, { type: 'situation', item: draft('situation') }), null, 1);
  }

  function validId(id, list, mine) { return /^[a-z0-9][a-z0-9-]{1,30}$/.test(id) && !list.some(function (x) { return x.id === id; }) || mine.some(function (x) { return x.id === id; }); }
  function saveDraft() {
    var c = C.load(), msg = T.saved;
    if (tab === 'recipe') { var d = draft('recipe'); c.recipes[d.key] = d.r; }
    else {
      var kind = tab === 'character' ? 'characters' : tab === 'style' ? 'styles' : 'situations';
      var base = kind === 'characters' ? M0.characters : kind === 'styles' ? M0.styles : G0.situations, it = clone(draft(tab));
      if (!validId(it.id, base, c[kind])) return setMsg('✗ ' + T.invalidId);
      c[kind] = c[kind].filter(function (x) { return x.id !== it.id; }).concat([it]);
    }
    C.save(c); refreshData(); setMsg('✓ ' + msg); renderMine();
  }
  function setMsg(t) { $('#lmsg').textContent = t; }
  function testInGame() {
    var md;
    if (tab === 'recipe') { var d = draft('recipe'); md = '---\nformat: nego-manga/1\nlang: ' + LANG + '\ntitle: Lab · ' + d.key + '\nsituation: angry\n---\n\n# Lab · ' + d.key + '\n\n## Reactions\n\n' + recipeMd(d.key, d.r); }
    else if (tab === 'situation') md = situationMd(draft('situation'));
    if (md) root.Scenario.pack(md).then(function (z) { root.open('index.html?lang=' + LANG + '&z=' + z + '#/choose/scenario', '_blank'); });
    else { saveDraft(); root.open('index.html?lang=' + LANG + '#/choose', '_blank'); }
  }

  // ---------- mes gabarits ----------
  function renderMine() {
    var c = C.load(), items = [];
    Object.keys(c.recipes).forEach(function (k) { items.push({ t: 'recipe', id: k, label: T.tabs.recipe + ' · ' + k }); });
    c.characters.forEach(function (x) { items.push({ t: 'character', id: x.id, label: T.tabs.character + ' · ' + (x.name || x.id) }); });
    c.styles.forEach(function (x) { items.push({ t: 'style', id: x.id, label: T.tabs.style + ' · ' + (x.label || x.id) }); });
    c.situations.forEach(function (x) { items.push({ t: 'situation', id: x.id, label: T.tabs.situation + ' · ' + (x.label || x.id) }); });
    $('#lmine').innerHTML = '<h3>' + esc(T.mine) + '</h3>' + (items.length ? '<ul>' + items.map(function (x) {
      return '<li><button type="button" class="chip" data-edit="' + x.t + ':' + esc(x.id) + '">✎ ' + esc(x.label) + '</button> <button type="button" class="chip" data-rm="' + x.t + ':' + esc(x.id) + '">' + T.del + '</button></li>'; }).join('') + '</ul>' : '<p>' + esc(T.none) + '</p>') +
      '<div class="lrow"><label class="chip">⬆ ' + esc(T.import) + '<input type="file" accept=".json,application/json" hidden id="limport"></label>' + (items.length ? '<button type="button" class="chip" data-act="resetAll">' + esc(T.resetAll) + '</button>' : '') + '</div>';
    $('#limport').onchange = function () {
      var f = this.files[0]; if (!f) return;
      var r = new FileReader(); r.onload = function () {
        try {
          var o = JSON.parse(r.result), c2 = C.load(), kind = { character: 'characters', style: 'styles', situation: 'situations' }[o.type];
          if (o.type === 'recipe') c2.recipes[o.id] = o.item; else if (kind) c2[kind] = c2[kind].filter(function (x) { return x.id !== o.item.id; }).concat([o.item]); else throw new Error('type');
          C.save(c2); refreshData(); renderMine(); setMsg('✓ ' + T.saved);
        } catch (e) { setMsg('✗ ' + e.message); }
      }; r.readAsText(f);
    };
  }

  // ---------- page ----------
  function render() {
    var forms = { recipe: formRecipe, character: formCharacter, style: formStyle, situation: formSituation };
    $('#ltabs').innerHTML = Object.keys(T.tabs).map(function (k) { return '<button type="button" role="tab" class="chip" data-tab="' + k + '" aria-selected="' + (k === tab) + '">' + esc(T.tabs[k]) + '</button>'; }).join('');
    $('#lform').innerHTML = forms[tab]();
    var stylePick = tab === 'style' ? '' : '<div class="lrow">' + M.styles.map(function (s) { return '<button type="button" class="chip" data-pvstyle="' + s.id + '" aria-pressed="' + (s.id === (pv.style || 'encre')) + '">' + esc(s.label) + '</button>'; }).join('') + '</div>';
    var whoPick = tab === 'character' ? '' : field(T.who, '<select id="pvwho">' + opt(M.characters.map(function (c) { return c.id; }), pv.who, M.characters.reduce(function (o, c) { o[c.id] = c.name; return o; }, {})) + '</select>');
    $('#lpvctl').innerHTML = stylePick + whoPick;
    var exp = tab === 'style' ? [['css', T.exportCss], ['json', T.exportJson]] : tab === 'character' ? [['json', T.exportJson]] : [['md', T.exportMd], ['json', T.exportJson]];
    $('#lactions').innerHTML = '<button type="button" class="big-btn" data-act="save">💾 ' + esc(T.save) + '</button>' +
      exp.map(function (e) { return '<button type="button" class="chip" data-exp="' + e[0] + '">⬇ ' + esc(e[1]) + '</button>'; }).join('') +
      '<button type="button" class="chip" data-act="test">▶ ' + esc(T.test) + '</button><p id="lmsg" role="status"></p>' +
      (out ? '<textarea class="lout" rows="8" readonly>' + esc(out) + '</textarea>' : '');
    preview();
  }

  function onInput(e) {
    var t = e.target, d = draft(tab);
    if (tab === 'recipe') {
      if (t.dataset.k === 'key') { drafts.recipe = { key: t.value, r: clone(M.recipes[t.value]) }; render(); return; }
      if (t.dataset.k === 'lines') d.r.lines = t.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      else if (t.dataset.k === 'concept') { if (t.value) d.r.concept = t.value; else delete d.r.concept; }
      else if (t.dataset.k) d.r[t.dataset.k] = t.value;
      var fs = t.closest('.lpanel');
      if (fs) {
        var p = d.r.panels[+fs.dataset.i];
        if (t.dataset.pk) {
          var v = t.value;
          if (t.dataset.pk === 'text') { if (v) p.text = v; else delete p.text; }
          else if (v === '') delete p[t.dataset.pk]; else p[t.dataset.pk] = v;
          if (t.dataset.pk === 'shot') { if (v === 'objet' && !p.prop) p.prop = 'telephone'; if (v === 'duo' && !p.who2) p.who2 = 'player'; render(); return; }
        }
        if (t.dataset.pf) { if (t.checked) p[t.dataset.pf] = true; else delete p[t.dataset.pf]; }
      }
    } else if (tab === 'character') {
      if (t.dataset.k) { if (t.value === '' && (t.dataset.k === 'glasses' || t.dataset.k === 'beard')) delete d[t.dataset.k]; else d[t.dataset.k] = t.value; }
      if (t.dataset.kf) { if (t.checked) d[t.dataset.kf] = true; else delete d[t.dataset.kf]; }
    } else if (tab === 'style') {
      if (t.dataset.k === 'base') { d.base = t.value; d.vars = styleVars(t.value); render(); return; }
      if (t.dataset.k) d[t.dataset.k] = t.value;
      if (t.dataset.v) { d.vars[t.dataset.v] = t.value; var twin = doc.querySelectorAll('[data-v="' + t.dataset.v + '"]'); [].forEach.call(twin, function (x) { if (x !== t && x.type !== t.type) x.value = t.type === 'color' ? t.value : (/^#[0-9a-f]{6}$/i.test(t.value) ? t.value : x.value); }); }
    } else {
      if (t.dataset.k) d[t.dataset.k] = t.type === 'number' ? +t.value : t.value;
      if (t.dataset.o) {
        var o = d.opening;
        if (t.dataset.o === 'lines') o.lines = t.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
        else if (t.dataset.o === 'duo') { o.duo = t.checked; render(); return; }
        else o[t.dataset.o] = t.value;
      }
    }
    out = ''; preview();
  }
  function onClick(e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tab) { tab = b.dataset.tab; out = ''; render(); return; }
    if (b.dataset.pvstyle) { pv.style = b.dataset.pvstyle; render(); return; }
    var d = draft(tab);
    if (b.dataset.p) {
      var i = +b.closest('.lpanel').dataset.i, ps = d.r.panels;
      if (b.dataset.p === 'del' && ps.length > 1) ps.splice(i, 1);
      if (b.dataset.p === 'up' && i > 0) ps.splice(i - 1, 0, ps.splice(i, 1)[0]);
      if (b.dataset.p === 'down' && i < ps.length - 1) ps.splice(i + 1, 0, ps.splice(i, 1)[0]);
      render(); return;
    }
    if (b.dataset.act === 'addPanel') { d.r.panels.push({ shot: 'moyen', expr: 'neutral', bg: 'bureau', shape: 'droite' }); render(); return; }
    if (b.dataset.act === 'save') return saveDraft();
    if (b.dataset.act === 'test') return testInGame();
    if (b.dataset.exp) {
      out = exportText(b.dataset.exp); render();
      if (root.navigator.clipboard) root.navigator.clipboard.writeText(out).then(function () { setMsg('✓ ' + T.copied); }, function () {});
      return;
    }
    if (b.dataset.edit || b.dataset.rm) {
      var parts = (b.dataset.edit || b.dataset.rm).split(':'), kind = parts[0], id = parts.slice(1).join(':'), c = C.load();
      var key = { character: 'characters', style: 'styles', situation: 'situations' }[kind];
      if (b.dataset.rm) { if (kind === 'recipe') delete c.recipes[id]; else c[key] = c[key].filter(function (x) { return x.id !== id; }); C.save(c); refreshData(); renderMine(); render(); return; }
      tab = kind;
      if (kind === 'recipe') drafts.recipe = { key: id, r: clone(c.recipes[id]) }; else drafts[kind] = clone(c[key].filter(function (x) { return x.id === id; })[0]);
      render(); return;
    }
    if (b.dataset.act === 'resetAll') { C.save(C.empty()); refreshData(); renderMine(); render(); }
  }

  Promise.all([root.I18n.load(LANG), fetch('css/styles.css').then(function (r) { return r.text(); })]).then(function (d) {
    G0 = d[0].game; M0 = d[0].manga; STYLE_SRC = d[1]; T = M0.lab;
    refreshData();
    doc.documentElement.lang = LANG; doc.title = T.title;
    $('#defs').innerHTML = PU.defs();
    $('#lhead').innerHTML = '<div class="t-top"><a href="index.html?lang=' + LANG + '">← ' + esc(T.back) + '</a><div class="langs">' + root.I18n.LANGS.map(function (l) {
      return '<a class="chip" href="?lang=' + l + '" aria-pressed="' + (l === LANG) + '">' + esc(M0.ui.languages[l]) + '</a>'; }).join('') + '</div></div><h1>' + esc(T.title) + '</h1><p class="lead">' + esc(T.lead) + '</p>';
    $('#lpvtitle').textContent = T.preview;
    var page = $('#lab');
    page.addEventListener('input', function (e) { if (e.target.closest('#lform') || e.target.id === 'pvwho') { if (e.target.id === 'pvwho') { pv.who = e.target.value; preview(); } else onInput(e); } });
    page.addEventListener('click', onClick);
    render(); renderMine();
  });
})(typeof self !== 'undefined' ? self : this);
