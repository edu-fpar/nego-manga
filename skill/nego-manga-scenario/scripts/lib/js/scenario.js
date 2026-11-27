/*!
 * Nego Manga — scénarios en markdown (format « nego-manga/1 »), navigateur et Node.
 * parse(md)            → { scenario, errors, warnings }   (aucune dépendance)
 * apply(game, manga, s)→ { game, manga }                   (copies des données, enrichies du scénario)
 * pack(md) / unpack(z) → texte compressé pour un lien (?z=…)
 *
 * Format (voir docs/format-scenario.md) :
 *   ---  front-matter « clé: valeur » (format, lang, title, situation, profile, emotion, patience, mine, theirs, group, style, who, concepts)
 *   # Titre  puis  > description
 *   ## Ouverture | Opening | Apertura         blocs ```case
 *   ## Réactions | Reactions | Reacciones     ### <réaction> : - répliques, blocs ```case, coach: …
 *   ## Coach                                   - <réaction> : ligne du coach
 *   ## Bilan | Debrief | Balance               texte libre affiché à la fin
 * Les mots-clés des blocs case existent en français, anglais et espagnol.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Scenario = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function strip(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
  function map(groups) { var m = {}; Object.keys(groups).forEach(function (k) { groups[k].forEach(function (w) { m[strip(w)] = k; }); m[k] = k; }); return m; }

  var SHOTS = map({ large: ['large', 'plan-large', 'wide', 'amplio', 'general'], moyen: ['moyen', 'medium', 'medio', 'mid'], gros: ['gros', 'gros-plan', 'close', 'closeup', 'close-up', 'primer-plano', 'cerca'],
    yeux: ['yeux', 'eyes', 'ojos'], dos: ['dos', 'back', 'espalda', 'silhouette', 'silueta'], objet: ['objet', 'object', 'objeto'], duo: ['duo', 'dúo'], vide: ['vide', 'empty', 'vacio', 'vacío'] });
  var BGS = map({ bureau: ['bureau', 'office', 'oficina'], trame: ['trame', 'tone', 'screentone', 'trama'], vitesse: ['vitesse', 'speed', 'velocidad'], eclairs: ['éclairs', 'eclairs', 'lightning', 'rayos'],
    fleurs: ['fleurs', 'flowers', 'flores'], couloir: ['couloir', 'corridor', 'hallway', 'pasillo'], porte: ['porte', 'door', 'puerta'], noir: ['noir', 'black', 'negro'], blanc: ['blanc', 'white', 'blanco'] });
  var SHAPES = map({ droite: ['droite', 'straight', 'recta'], 'biseau-bas': ['biseau', 'biseau-bas', 'bevel', 'bevel-down', 'bisel', 'bisel-abajo'], 'biseau-haut': ['biseau-haut', 'bevel-up', 'bisel-arriba'],
    penchee: ['penchée', 'penchee', 'tilted', 'inclinada'], eclat: ['éclat', 'eclat', 'burst', 'estallido'], bande: ['bande', 'strip', 'band', 'banda'], 'pleine-page': ['pleine-page', 'full-page', 'pagina-completa', 'página-completa'] });
  var PROPS = map({ telephone: ['téléphone', 'telephone', 'phone', 'teléfono', 'telefono'], porte: ['porte', 'door', 'puerta'], tasse: ['tasse', 'cup', 'coffee', 'taza'], carnet: ['carnet', 'notebook', 'notes', 'cuaderno'], montre: ['montre', 'watch', 'clock', 'reloj'] });
  var EXPRS = map({ neutral: ['neutre', 'neutral'], angry: ['colère', 'colere', 'fâché', 'angry', 'enfado', 'enfadado', 'enojo'], furious: ['furieux', 'furious', 'furia', 'furioso'],
    happy: ['content', 'joie', 'happy', 'alegria', 'alegría', 'contento'], worried: ['inquiet', 'worried', 'preocupado', 'preocupacion', 'preocupación'], shock: ['choqué', 'choque', 'choc', 'shock', 'shocked', 'sorpresa'],
    smug: ['narquois', 'smug', 'burlon', 'burlón'], cold: ['froid', 'cold', 'frio', 'frío'], relieved: ['soulagé', 'soulage', 'relieved', 'alivio', 'aliviado'],
    suspicious: ['méfiant', 'mefiant', 'suspicious', 'desconfianza', 'desconfiado'], thinking: ['pensif', 'thinking', 'pensativo'] });
  var TEXTS = map({ bubble: ['bulle', 'bubble', 'burbuja', 'globo', 'dit', 'says', 'dice'], shout: ['hurlée', 'hurlee', 'crie', 'shout', 'grito', 'grita'], think: ['pensée', 'pensee', 'think', 'thought', 'pensamiento', 'piensa'],
    whisper: ['chuchote', 'whisper', 'susurro', 'susurra'], caption: ['récit', 'recit', 'caption', 'narration', 'narracion', 'narración'] });
  var SECTIONS = map({ opening: ['ouverture', 'opening', 'apertura'], reactions: ['réactions', 'reactions', 'reacciones'], coach: ['coach', 'entrenador', 'entraineur'], debrief: ['bilan', 'debrief', 'balance', 'resumen'] });
  var FLAGS = { exit: 'exit', sortie: 'exit', salida: 'exit', long: 'long', larga: 'long', spark: 'spark', etincelle: 'spark', chispa: 'spark', silhouette: 'silhouette', silueta: 'silhouette' };
  var CASE_FENCES = ['case', 'cases', 'panel', 'panels', 'vineta', 'viñeta', 'cuadro'];

  function unquote(s) { return String(s).trim().replace(/^[«"“'‘]\s*/, '').replace(/\s*[»"”'’]$/, '').trim(); }

  /** Un bloc ```case → panneau de recette ({ shot, expr, bg, shape, … }). */
  function parseCase(lines, where, errors, warnings) {
    var p = {}, texts = [];
    lines.forEach(function (raw) {
      var line = raw.trim();
      if (!line || /^#|^\/\//.test(line)) return;
      var m = line.match(/^([^\s:"«“]+)\s*:\s*(.*)$/);
      if (m && TEXTS[strip(m[1])]) {               // type: "texte"  (sans texte : la case porte une des répliques de la liste)
        var type = TEXTS[strip(m[1])], txt = unquote(m[2]);
        if (type === 'caption') { if (txt) p.caption = txt; } else texts.push({ say: type, text: txt || null });
        return;
      }
      // ligne de mots-clés : ordre libre, + attributs clé:valeur
      var toks = line.match(/[^\s"«“]+:("[^"]*"|«[^»]*»|“[^”]*”|\S+)|\S+/g) || [];
      toks.forEach(function (t) {
        var kv = t.match(/^([^:]+):(.+)$/), k = strip(t);
        if (kv) {
          var key = strip(kv[1]), val = unquote(kv[2]);
          if (key === 'sfx' || key === 'onomatopee' || key === 'onomatopeya') p.sfx = val;
          else if (key === 'expr' || key === 'them' || key === 'autre' || key === 'otro') p.expr = EXPRS[strip(val)] || val;
          else if (key === 'expr2') p.expr2 = EXPRS[strip(val)] || val;
          else if (key === 'who' || key === 'qui' || key === 'quien') p.who = strip(val) === 'decideur' || strip(val) === 'decider' || strip(val) === 'decisor' ? 'decider' : strip(val);
          else if (key === 'who2' || key === 'qui2' || key === 'quien2') p.who2 = { joueur: 'player', player: 'player', jugador: 'player', groupe: 'group', group: 'group', grupo: 'group' }[strip(val)] || strip(val);
          else if (key === 'bg' || key === 'fond' || key === 'fondo') p.bg = BGS[strip(val)] || val;
          else if (key === 'forme' || key === 'shape' || key === 'forma') p.shape = SHAPES[strip(val)] || val;
          else if (key === 'objet' || key === 'object' || key === 'objeto' || key === 'prop') { p.shot = 'objet'; p.prop = PROPS[strip(val)] || val; }
          else warnings.push(where + ' : attribut inconnu « ' + t + ' »');
          return;
        }
        if (SHOTS[k] && !p.shot) { p.shot = SHOTS[k]; return; }
        if (p.shot === 'objet' && !p.prop && PROPS[k]) { p.prop = PROPS[k]; return; }
        if (EXPRS[k] && !p.expr) { p.expr = EXPRS[k]; return; }
        if (EXPRS[k] && p.shot === 'duo' && !p.expr2) { p.expr2 = EXPRS[k]; return; }
        if (BGS[k] && !p.bg) { p.bg = BGS[k]; return; }
        if (SHAPES[k] && !p.shape) { p.shape = SHAPES[k]; return; }
        if (FLAGS[k]) { p[FLAGS[k]] = true; return; }
        if (k === 'decideur' || k === 'decider' || k === 'decisor') { p.who = 'decider'; return; }
        errors.push(where + ' : mot inconnu « ' + t + ' »');
      });
    });
    if (texts.length) { p.say = texts[0].say; if (texts[0].text) p.text = texts[0].text; }
    if (texts.length > 1) warnings.push(where + ' : une seule réplique par case (les suivantes sont ignorées)');
    if (!p.shot) p.shot = p.prop ? 'objet' : 'moyen';
    if (!p.bg) p.bg = p.shot === 'objet' ? 'blanc' : 'bureau';
    if (!p.shape) p.shape = 'droite';
    if (p.shot === 'objet' && !p.prop) errors.push(where + ' : objet sans nom (téléphone, porte, tasse, carnet, montre)');
    if (p.shot === 'duo' && !p.who2) p.who2 = 'player';
    return p;
  }

  function frontMatter(src, sc, warnings) {
    var m = src.match(/^﻿?---\s*\n([\s\S]*?)\n---\s*\n?/);
    if (!m) return src;
    m[1].split('\n').forEach(function (l) {
      var kv = l.replace(/\s+#.*$/, '').match(/^\s*([\w-]+)\s*:\s*(.*)$/);
      if (!kv) return;
      var k = strip(kv[1]), v = unquote(kv[2]);
      var alias = { titre: 'title', titulo: 'title', profil: 'profile', perfil: 'profile', langue: 'lang', idioma: 'lang', emocion: 'emotion', paciencia: 'patience', groupe: 'group', grupo: 'group', estilo: 'style', qui: 'who', quien: 'who', situacion: 'situation' }[k] || k;
      sc.meta[alias] = v;
    });
    return src.slice(m[0].length);
  }

  function parse(md) {
    var errors = [], warnings = [];
    var src = String(md || '').replace(/\r\n?/g, '\n');
    var wrap = src.match(/^\s*```(?:markdown|md)\s*\n([\s\S]*?)\n```\s*$/); if (wrap) src = wrap[1];   // réponse d'IA entourée d'un bloc
    var sc = { meta: {}, title: '', description: '', opening: [], recipes: {}, debrief: '' };
    src = frontMatter(src, sc, warnings);
    var lines = src.split('\n'), section = null, reaction = null, fence = null, buf = [], fenceLine = 0, debrief = [];
    function rec(id) { return sc.recipes[id] || (sc.recipes[id] = {}); }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i], n = i + 1;
      if (fence) {
        if (/^\s*(```|~~~)\s*$/.test(line)) {
          var where = 'ligne ' + fenceLine;
          if (fence === 'case') {
            var panel = parseCase(buf, where, errors, warnings);
            if (section === 'opening') sc.opening.push(panel);
            else if (section === 'reactions' && reaction) (rec(reaction).panels = rec(reaction).panels || []).push(panel);
            else warnings.push(where + ' : bloc case hors des sections Ouverture ou Réactions');
          }
          fence = null; buf = [];
        } else buf.push(line);
        continue;
      }
      var f = line.match(/^\s*(```|~~~)\s*([\wñÑ]*)\s*$/);
      if (f) { fence = CASE_FENCES.indexOf(strip(f[2])) >= 0 ? 'case' : 'other'; fenceLine = n; continue; }
      var h1 = line.match(/^#\s+(.+)$/); if (h1) { sc.title = sc.title || h1[1].trim(); continue; }
      var h2 = line.match(/^##\s+(.+)$/);
      if (h2) { section = SECTIONS[strip(h2[1])] || null; reaction = null; if (!section) warnings.push('ligne ' + n + ' : section inconnue « ' + h2[1].trim() + ' »'); continue; }
      var h3 = line.match(/^###\s+(.+)$/);
      if (h3) { if (section === 'reactions') reaction = h3[1].trim().replace(/[^\w].*$/, ''); continue; }
      if (section === 'debrief') { debrief.push(line); continue; }
      var quote = line.match(/^>\s?(.*)$/);
      if (quote && !section) { sc.description += (sc.description ? ' ' : '') + quote[1].trim(); continue; }
      var item = line.match(/^\s*[-*]\s+(.+)$/);
      if (item && section === 'reactions' && reaction) {
        var c = item[1].match(/^(coach|entrenador)\s*:\s*(.+)$/i);
        if (c) rec(reaction).coach = unquote(c[2]); else (rec(reaction).lines = rec(reaction).lines || []).push(unquote(item[1]));
        continue;
      }
      if (item && section === 'coach') {
        var kv = item[1].match(/^([\w]+)\s*:\s*(.+)$/);
        if (kv) rec(kv[1]).coach = unquote(kv[2]); else warnings.push('ligne ' + n + ' : ligne de coach sans réaction (« - réaction : texte »)');
        continue;
      }
      var cl = line.match(/^\s*(coach|entrenador)\s*:\s*(.+)$/i);
      if (cl && section === 'reactions' && reaction) { rec(reaction).coach = unquote(cl[2]); continue; }
    }
    if (fence) errors.push('ligne ' + fenceLine + ' : bloc ``` non fermé');
    sc.debrief = debrief.join('\n').trim();
    // métadonnées
    var M = sc.meta;
    sc.lang = (M.lang || 'fr').slice(0, 2).toLowerCase();
    sc.title = M.title || sc.title;
    if (!sc.title) errors.push('titre manquant (« # Titre » ou « title: » dans l\'en-tête)');
    sc.situation = strip(M.situation || 'angry');
    ['emotion', 'patience', 'mine', 'theirs', 'group'].forEach(function (k) {
      if (M[k] == null || M[k] === '') return;
      var v = +M[k]; if (isNaN(v)) errors.push('en-tête : ' + k + ' doit être un nombre'); else sc[k] = v;
    });
    if (M.profile && strip(M.profile) !== 'random' && strip(M.profile) !== 'aleatoire' && strip(M.profile) !== 'aleatorio') {
      sc.profile = {};
      M.profile.replace(/[{}]/g, '').split(/[\s,;]+/).forEach(function (kv) {
        var m2 = kv.match(/^(\w+)\s*[=:]\s*(\d)$/); if (!m2) return;
        var key = { stress: 'stress', power: 'power', pouvoir: 'power', force: 'power', poder: 'power', decision: 'decision', decideur: 'decision' }[strip(m2[1])];
        if (key) sc.profile[key] = Math.max(1, Math.min(5, +m2[2])); else warnings.push('profil : dimension inconnue « ' + m2[1] + ' »');
      });
    }
    if (M.style) sc.style = strip(M.style);
    if (M.who) sc.who = strip(M.who);
    if (M.concepts) sc.concepts = M.concepts.split(/[\s,;]+/).filter(Boolean).map(function (c) { return c.toUpperCase(); });
    if (M.format && !/^nego-manga\/1/.test(M.format)) warnings.push('format « ' + M.format + ' » : attendu nego-manga/1');
    return { scenario: sc, errors: errors, warnings: warnings };
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /** Données du jeu enrichies du scénario : une situation « scenario », ses cases d'ouverture, ses recettes. */
  function apply(game, manga, sc) {
    var g = clone(game), m = clone(manga), errs = [];
    var base = g.situations.filter(function (s) { return s.id === sc.situation; })[0];
    if (!base) { errs.push('situation inconnue « ' + sc.situation + ' »'); base = g.situations[0]; }
    var sit = clone(base);
    sit.id = 'scenario'; sit.label = sc.title; sit.emoji = '📖';
    ['emotion', 'patience', 'mine', 'theirs', 'group'].forEach(function (k) { if (sc[k] != null) sit[k] = sc[k]; });
    g.situations.push(sit);
    var o = clone(m.openings[base.id] || m.openings.angry);
    if (sc.opening.length) o.panels = sc.opening;
    if (sc.description && !sc.opening.length) o.caption = sc.description;
    m.openings.scenario = o;
    Object.keys(sc.recipes).forEach(function (id) {
      var r = sc.recipes[id];
      if (!m.recipes[id]) { errs.push('réaction inconnue « ' + id + ' »'); return; }
      if (r.lines && r.lines.length) m.recipes[id].lines = r.lines;
      if (r.panels && r.panels.length) m.recipes[id].panels = r.panels;
      if (r.coach) m.recipes[id].coach = r.coach;
    });
    return { game: g, manga: m, errors: errs };
  }

  // ---------- lien compressé (?z=…) : deflate-raw + base64url (navigateur) ----------
  function b64u(bytes) { var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); var bin = atob(s), out = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; }
  function pack(md) {
    var bytes = new TextEncoder().encode(md);
    if (typeof CompressionStream === 'undefined') return Promise.resolve('b' + b64u(bytes));
    var cs = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Response(cs).arrayBuffer().then(function (buf) { return 'z' + b64u(new Uint8Array(buf)); });
  }
  function unpack(z) {
    var kind = z.charAt(0), bytes = unb64u(z.slice(1));
    if (kind === 'b') return Promise.resolve(new TextDecoder().decode(bytes));
    var ds = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Response(ds).text();
  }

  return { parse: parse, apply: apply, pack: pack, unpack: unpack, parseCase: parseCase,
    KEYWORDS: { shots: SHOTS, bgs: BGS, shapes: SHAPES, props: PROPS, exprs: EXPRS, texts: TEXTS, sections: SECTIONS } };
});
