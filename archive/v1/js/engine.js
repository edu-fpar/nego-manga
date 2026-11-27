/*!
 * Nego Trainer — engine (no DOM). Runs in the browser (window.NegoEngine) and in Node (require).
 * All course content comes from a content file (see docs/FORMAT.md). Nothing about negotiation is hard-coded here,
 * except the four automatically detected traps, whose texts still come from the content file.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NegoEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FORMAT = 'nego-trainer/1';
  var AUTO_ERRORS = ['free-concession', 'anchor-too-close', 'beyond-mandate', 'positions'];
  var STEP_TYPES = ['choice', 'offer', 'end'];
  var QUALITIES = ['best', 'ok', 'trap'];
  var PREP_FIELDS = ['anchor', 'target', 'walkaway'];

  /* ---------- messages of the engine itself (validation, replay narration) ---------- */
  var MSG = {
    fr: {
      notObject: "Le contenu n'est pas un objet JSON.",
      format: "Le champ « format » doit valoir « {{f}} ».",
      missing: "Il manque le champ « {{field}} ».",
      emptyList: "La liste « {{field}} » est vide.",
      dupId: "L'identifiant « {{id}} » est utilisé deux fois dans « {{where}} ».",
      autoError: "Le catalogue « errors » doit contenir le piège « {{id}} » (il est détecté automatiquement par le moteur).",
      errorFields: "Le piège « {{id}} » doit avoir un titre (title), un message et une piste (tryNext).",
      fewChars: "Il faut au moins 4 personnages pour que l'apprenant ait le choix.",
      charFields: "Le personnage n°{{n}} doit avoir id, name, avatar et desc.",
      categoryFields: "La catégorie n°{{n}} doit avoir id, label et rule.",
      stageFields: "L'étape de séquence n°{{n}} doit avoir stage (nombre) et label.",
      gaugeFields: "La jauge n°{{n}} doit avoir id et label.",
      issueRange: "Scénario « {{s}} » : issue.min doit être inférieur à issue.max, et issue.step positif.",
      issueSide: "Scénario « {{s}} » : issue.side doit valoir « buy » (l'apprenant achète : plus bas = mieux) ou « sell » (l'apprenant vend : plus haut = mieux).",
      outOfRange: "Scénario « {{s}} » : la valeur « {{field}} » ({{v}}) sort de la réglette ({{min}} à {{max}}).",
      noZopa: "Scénario « {{s}} » : le prix limite de l'interlocuteur ({{r}}) est hors du mandat ({{m}}) : aucun accord n'est possible. Est-ce voulu ?",
      openingSide: "Scénario « {{s}} » : l'ouverture de l'interlocuteur ({{o}}) devrait être plus favorable pour lui que son prix limite ({{r}}).",
      rate: "Scénario « {{s}} » : counterpart.concessionRate doit être compris entre 0 et 1.",
      roles: "Scénario « {{s}} » : il faut roles.me et au moins un rôle dans roles.them.",
      roleFields: "Scénario « {{s}} » : chaque rôle de roles.them doit avoir key et label.",
      noStart: "Scénario « {{s}} » : l'étape de départ « {{id}} » n'existe pas.",
      stepType: "Scénario « {{s}} », étape « {{id}} » : type inconnu « {{t}} » (choice, offer ou end).",
      badNext: "Scénario « {{s}} », étape « {{id}} » : la suite « {{next}} » n'existe pas.",
      noNext: "Scénario « {{s}} », étape « {{id}} » : il manque la suite (next).",
      badCat: "Scénario « {{s}} », étape « {{id}} » : la catégorie « {{c}} » n'existe pas dans « categories ».",
      badStage: "Scénario « {{s}} », étape « {{id}} » : le stage « {{st}} » n'existe pas dans « sequence ».",
      noOptions: "Scénario « {{s}} », étape « {{id}} » : une étape de choix doit proposer au moins deux options.",
      noBest: "Scénario « {{s}} », étape « {{id}} » : aucune option n'a la qualité « best ».",
      badQuality: "Scénario « {{s}} », étape « {{id}} », option {{n}} : quality doit valoir best, ok ou trap.",
      trapError: "Scénario « {{s}} », étape « {{id}} », option {{n}} : un piège (trap) doit citer un identifiant de « errors » (trouvé : « {{e}} »).",
      trapReply: "Scénario « {{s}} », étape « {{id}} », option {{n}} : un piège doit avoir une réaction de l'interlocuteur (reply).",
      badWho: "Scénario « {{s}} », étape « {{id}} » : l'auteur « {{who}} » n'existe pas (me, narrator ou une clé de roles.them).",
      noTrades: "Scénario « {{s}} », étape « {{id}} » : une étape de concession doit avoir des objets d'échange (trades) dans le scénario.",
      noEnd: "Scénario « {{s}} » : aucune étape de type « end ».",
      noFinal: "Scénario « {{s}} » : aucune étape d'offre n'est finale (final: true) : l'accord ne pourra jamais être conclu.",
      unreachable: "Scénario « {{s}} » : l'étape « {{id}} » n'est jamais atteinte.",
      noSolution: "Scénario « {{s}} » : il manque solution.anchor (l'ancre de l'expert), nécessaire pour la relecture.",
      solPrep: "Scénario « {{s}} » : la préparation de la solution déclenche le piège « {{e}} ».",
      solOffer: "Scénario « {{s}} » : il manque l'offre de l'expert pour l'étape « {{id}} » dans solution.offers.",
      solTrap: "Scénario « {{s}} » : la solution tombe dans le piège « {{e}} » à l'étape « {{id}} ».",
      solRefused: "Scénario « {{s}} » : l'offre finale de la solution ({{v}}) est refusée par l'interlocuteur (prix limite {{r}}).",
      solTrade: "Scénario « {{s}} » : l'objet d'échange « {{t}} » de la solution n'existe pas dans trades.",
      solNoEnd: "Scénario « {{s}} » : la solution n'atteint pas la fin du scénario.",
      solLoop: "Scénario « {{s}} » : le chemin de la solution tourne en boucle.",
      prepFields: "Scénario « {{s}} » : prep ne peut contenir que anchor, target, walkaway, et doit contenir anchor et walkaway.",
      replayMandate: "Avant toute chose : votre limite est {{limit}} {{unit}} ({{from}}). {{stake}}",
      replayStake: "En interne, chacun a ses attentes : {{list}}.",
      replayBatna: "Votre alternative : {{me}} ({{mev}} {{unit}}). Celle de l'autre partie : {{them}} ({{themv}} {{unit}}). Son prix limite réel était {{r}} {{unit}}.",
      replayObjectives: "L'expert ouvre à {{a}} {{unit}}, vise {{t}} {{unit}} et ne dépasse pas {{w}} {{unit}}.",
      replayOffer: "L'expert propose {{v}} {{unit}}.",
      replayOfferTrade: "L'expert propose {{v}} {{unit}}, en échange de : {{trade}}.",
      replayAccepted: "Accord conclu à {{v}} {{unit}}.",
      replayCounter: "L'interlocuteur répond {{v}} {{unit}}."
    },
    en: {
      notObject: 'The content is not a JSON object.',
      format: 'The "format" field must be "{{f}}".',
      missing: 'The field "{{field}}" is missing.',
      emptyList: 'The list "{{field}}" is empty.',
      dupId: 'The id "{{id}}" is used twice in "{{where}}".',
      autoError: 'The "errors" catalogue must contain the trap "{{id}}" (the engine detects it automatically).',
      errorFields: 'The trap "{{id}}" needs a title, a message and a tryNext hint.',
      fewChars: 'At least 4 characters are needed so that learners have a choice.',
      charFields: 'Character #{{n}} needs id, name, avatar and desc.',
      categoryFields: 'Category #{{n}} needs id, label and rule.',
      stageFields: 'Sequence step #{{n}} needs stage (a number) and label.',
      gaugeFields: 'Gauge #{{n}} needs id and label.',
      issueRange: 'Scenario "{{s}}": issue.min must be lower than issue.max, and issue.step positive.',
      issueSide: 'Scenario "{{s}}": issue.side must be "buy" (the learner buys: lower is better) or "sell" (the learner sells: higher is better).',
      outOfRange: 'Scenario "{{s}}": the value "{{field}}" ({{v}}) is outside the scale ({{min}} to {{max}}).',
      noZopa: 'Scenario "{{s}}": the other party\'s limit ({{r}}) is outside the mandate ({{m}}): no agreement is possible. Is that intended?',
      openingSide: 'Scenario "{{s}}": the other party\'s opening ({{o}}) should be better for them than their limit ({{r}}).',
      rate: 'Scenario "{{s}}": counterpart.concessionRate must be between 0 and 1.',
      roles: 'Scenario "{{s}}": roles.me and at least one role in roles.them are required.',
      roleFields: 'Scenario "{{s}}": each role in roles.them needs key and label.',
      noStart: 'Scenario "{{s}}": the start step "{{id}}" does not exist.',
      stepType: 'Scenario "{{s}}", step "{{id}}": unknown type "{{t}}" (choice, offer or end).',
      badNext: 'Scenario "{{s}}", step "{{id}}": the next step "{{next}}" does not exist.',
      noNext: 'Scenario "{{s}}", step "{{id}}": the next step is missing.',
      badCat: 'Scenario "{{s}}", step "{{id}}": category "{{c}}" does not exist in "categories".',
      badStage: 'Scenario "{{s}}", step "{{id}}": stage "{{st}}" does not exist in "sequence".',
      noOptions: 'Scenario "{{s}}", step "{{id}}": a choice step needs at least two options.',
      noBest: 'Scenario "{{s}}", step "{{id}}": no option has quality "best".',
      badQuality: 'Scenario "{{s}}", step "{{id}}", option {{n}}: quality must be best, ok or trap.',
      trapError: 'Scenario "{{s}}", step "{{id}}", option {{n}}: a trap must name an id from "errors" (found: "{{e}}").',
      trapReply: 'Scenario "{{s}}", step "{{id}}", option {{n}}: a trap needs the other party\'s reaction (reply).',
      badWho: 'Scenario "{{s}}", step "{{id}}": speaker "{{who}}" does not exist (me, narrator or a key of roles.them).',
      noTrades: 'Scenario "{{s}}", step "{{id}}": a concession step needs trades in the scenario.',
      noEnd: 'Scenario "{{s}}": no step of type "end".',
      noFinal: 'Scenario "{{s}}": no offer step is final (final: true): the deal can never be closed.',
      unreachable: 'Scenario "{{s}}": step "{{id}}" is never reached.',
      noSolution: 'Scenario "{{s}}": solution.anchor (the expert\'s anchor) is missing; the replay needs it.',
      solPrep: 'Scenario "{{s}}": the solution\'s preparation triggers the trap "{{e}}".',
      solOffer: 'Scenario "{{s}}": the expert offer for step "{{id}}" is missing in solution.offers.',
      solTrap: 'Scenario "{{s}}": the solution falls into trap "{{e}}" at step "{{id}}".',
      solRefused: 'Scenario "{{s}}": the solution\'s final offer ({{v}}) is refused by the other party (limit {{r}}).',
      solTrade: 'Scenario "{{s}}": the solution\'s trade "{{t}}" does not exist in trades.',
      solNoEnd: 'Scenario "{{s}}": the solution does not reach the end of the scenario.',
      solLoop: 'Scenario "{{s}}": the solution path loops.',
      prepFields: 'Scenario "{{s}}": prep may only contain anchor, target, walkaway, and must contain anchor and walkaway.',
      replayMandate: 'First of all: your limit is {{limit}} {{unit}} ({{from}}). {{stake}}',
      replayStake: 'Internally, everyone has expectations: {{list}}.',
      replayBatna: 'Your alternative: {{me}} ({{mev}} {{unit}}). The other party\'s: {{them}} ({{themv}} {{unit}}). Their real limit was {{r}} {{unit}}.',
      replayObjectives: 'The expert opens at {{a}} {{unit}}, aims for {{t}} {{unit}} and never goes beyond {{w}} {{unit}}.',
      replayOffer: 'The expert offers {{v}} {{unit}}.',
      replayOfferTrade: 'The expert offers {{v}} {{unit}}, in exchange for: {{trade}}.',
      replayAccepted: 'Deal closed at {{v}} {{unit}}.',
      replayCounter: 'The other party answers {{v}} {{unit}}.'
    }
  };

  function fill(text, vars) {
    return String(text == null ? '' : text).replace(/\{\{\s*([\w.-]+)\s*\}\}/g, function (m, k) {
      return vars && vars[k] !== undefined && vars[k] !== null ? vars[k] : m;
    });
  }
  function msg(lang, key, vars) {
    var d = MSG[lang] || MSG.fr;
    return fill(d[key] || MSG.fr[key] || key, vars);
  }

  /* ---------- value helpers ---------- */
  // utility for the learner: higher is better
  function u(issue, x) { return issue.side === 'sell' ? x : -x; }
  function better(issue, a, b) { return u(issue, a) > u(issue, b); }
  function roundTo(issue, x) {
    var s = issue.step || 1;
    var r = Math.round(x / s) * s;
    var dec = (String(s).split('.')[1] || '').length;
    return Number(r.toFixed(dec));
  }
  function clamp(issue, x) { return Math.min(issue.max, Math.max(issue.min, x)); }

  function findStep(scn, id) {
    for (var i = 0; i < scn.steps.length; i++) if (scn.steps[i].id === id) return scn.steps[i];
    return null;
  }
  function stepType(s) { return s.type || 'choice'; }
  function prepFields(scn) { return scn.prep || PREP_FIELDS.slice(); }
  function anchorGap(scn) {
    var g = scn.anchorMinGap !== undefined ? scn.anchorMinGap : 0.1;
    return g * (scn.issue.max - scn.issue.min);
  }
  function agreementStep(scn) {
    if (scn.onAgreement) return scn.onAgreement;
    for (var i = 0; i < scn.steps.length; i++) {
      var s = scn.steps[i];
      if (stepType(s) === 'offer' && s.final) return s.next;
    }
    return null;
  }

  /* ---------- preparation ---------- */
  function expertPrep(scn) {
    var sol = scn.solution || {};
    var issue = scn.issue;
    var walk = sol.walkaway;
    if (walk === undefined) {
      walk = scn.mandate.limit;
      if (scn.batna && scn.batna.me && better(issue, scn.batna.me.value, walk)) walk = scn.batna.me.value;
    }
    var p = { anchor: sol.anchor, walkaway: walk };
    if (prepFields(scn).indexOf('target') >= 0) {
      p.target = sol.target !== undefined ? sol.target : roundTo(issue, (sol.anchor + walk) / 2);
    }
    return p;
  }

  /** Returns { ok, order, errors: [errorId] } */
  function checkPrep(scn, prep) {
    var issue = scn.issue, f = prepFields(scn), errors = [];
    var order = false;
    if (f.indexOf('target') >= 0 && prep.target !== undefined) {
      if (u(issue, prep.anchor) < u(issue, prep.target) || u(issue, prep.target) < u(issue, prep.walkaway)) order = true;
    } else if (u(issue, prep.anchor) < u(issue, prep.walkaway)) order = true;
    if (better(issue, scn.mandate.limit, prep.walkaway)) errors.push('beyond-mandate');
    if (Math.abs(prep.anchor - prep.walkaway) < anchorGap(scn)) errors.push('anchor-too-close');
    return { ok: !order && errors.length === 0, order: order, errors: errors };
  }

  /* ---------- session state ---------- */
  function newState(content, scn, prep) {
    var g = {};
    (content.gauges || []).forEach(function (x) { g[x.id] = x.start !== undefined ? x.start : 50; });
    return {
      scenario: scn.id,
      prep: { anchor: prep.anchor, target: prep.target, walkaway: prep.walkaway },
      step: scn.start || scn.steps[0].id,
      gauges: g,
      myLast: null,
      theirPos: scn.counterpart.opening,
      history: [{ by: 'them', value: scn.counterpart.opening, step: null, trade: null }],
      log: [],
      fails: {},
      traps: [],
      concepts: [],
      trades: [],
      deal: null,
      ended: false,
      walkedAway: false
    };
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function applyEffects(content, state, effects) {
    var changed = {};
    if (!effects) return changed;
    Object.keys(effects).forEach(function (k) {
      if (state.gauges[k] === undefined) return;
      var v = Math.max(0, Math.min(100, state.gauges[k] + Number(effects[k] || 0)));
      if (v !== state.gauges[k]) { changed[k] = v - state.gauges[k]; state.gauges[k] = v; }
    });
    return changed;
  }

  function failure(content, state, step, errorId, extra) {
    state.fails[step.id] = (state.fails[step.id] || 0) + 1;
    state.traps.push({ step: step.id, error: errorId });
    var r = { kind: 'trap', error: errorId, info: (content.errors || {})[errorId] || null, fails: state.fails[step.id], hint: state.fails[step.id] >= 3 ? (step.hint || null) : null };
    if (extra) Object.keys(extra).forEach(function (k) { r[k] = extra[k]; });
    return r;
  }

  function addConcept(state, concept, category) {
    if (!concept) return;
    for (var i = 0; i < state.concepts.length; i++) if (state.concepts[i].name === concept) return;
    state.concepts.push({ name: concept, category: category || null });
  }

  /** A choice step: returns { kind: 'best'|'ok'|'trap', ... } and advances the state unless trap. */
  function choose(content, scn, state, index) {
    var step = findStep(scn, state.step);
    var opt = step.options[index];
    var q = opt.quality || 'ok';
    if (q === 'trap') return failure(content, state, step, opt.error, { feedback: opt.feedback || null, reply: opt.reply || null, option: index });
    var changed = applyEffects(content, state, opt.effects);
    addConcept(state, opt.concept, step.category);
    state.log.push({ step: step.id, option: index, quality: q, firstTry: !state.fails[step.id] });
    state.step = opt.next || step.next;
    enter(scn, state);
    return { kind: q, feedback: opt.feedback || null, concept: opt.concept || null, reply: opt.reply || null, changed: changed, next: state.step, option: index };
  }

  function tradeById(scn, id) {
    var list = scn.trades || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /** An offer step. offer = { value, trade } */
  function makeOffer(content, scn, state, offer) {
    var step = findStep(scn, state.step);
    var issue = scn.issue, cp = scn.counterpart;
    var value = roundTo(issue, clamp(issue, Number(offer.value)));
    var trade = offer.trade ? tradeById(scn, offer.trade) : null;

    if (better(issue, scn.mandate.limit, value) || better(issue, state.prep.walkaway, value)) {
      return failure(content, state, step, 'beyond-mandate', { value: value });
    }
    var isFirst = state.myLast === null;
    if (step.anchor || isFirst) {
      if (Math.abs(value - state.prep.walkaway) < anchorGap(scn)) return failure(content, state, step, 'anchor-too-close', { value: value });
    }
    if (step.concession && !isFirst) {
      var moved = better(issue, state.myLast, value); // moved towards the other party
      if (moved && !trade) return failure(content, state, step, 'free-concession', { value: value });
      if (!moved) return failure(content, state, step, 'positions', { value: value });
    }

    // accepted move
    var changed = applyEffects(content, state, step.effects);
    if (trade) {
      var c2 = applyEffects(content, state, trade.effects);
      Object.keys(c2).forEach(function (k) { changed[k] = (changed[k] || 0) + c2[k]; });
      if (state.trades.indexOf(trade.id) < 0) state.trades.push(trade.id);
    }
    addConcept(state, step.concept, step.category);
    state.myLast = value;
    state.history.push({ by: 'me', value: value, step: step.id, trade: trade ? trade.id : null });
    state.log.push({ step: step.id, offer: value, trade: trade ? trade.id : null, quality: 'best', firstTry: !state.fails[step.id] });

    var res = { kind: 'best', value: value, trade: trade ? trade.id : null, changed: changed, concept: step.concept || null, feedback: step.feedback || null };
    var goodForThem = function (a, b) { return u(issue, a) <= u(issue, b); }; // a at least as good for them as b

    if (goodForThem(value, state.theirPos) || (step.final && goodForThem(value, cp.reservation))) {
      state.deal = value;
      res.accepted = true;
      res.deal = value;
      state.step = step.final ? step.next : (agreementStep(scn) || step.next);
      enter(scn, state);
      res.next = state.step;
      return res;
    }
    if (step.final) {
      // refused: the learner stays on this step
      res.kind = 'refused';
      res.refused = true;
      state.log[state.log.length - 1].quality = 'refused';
      return res;
    }
    var rate = cp.concessionRate !== undefined ? cp.concessionRate : 0.3;
    if (trade) rate = Math.min(1, rate * (cp.reciprocity !== undefined ? cp.reciprocity : 1.5));
    var np = state.theirPos + (value - state.theirPos) * rate;
    if (!goodForThem(np, cp.reservation)) np = cp.reservation;
    np = roundTo(issue, np);
    if (!goodForThem(np, cp.reservation)) np = cp.reservation;
    res.firm = np === state.theirPos;
    state.theirPos = np;
    state.history.push({ by: 'them', value: np, step: step.id, trade: null });
    res.counter = np;
    state.step = step.next;
    enter(scn, state);
    res.next = state.step;
    return res;
  }

  function walkAway(content, scn, state) {
    var issue = scn.issue;
    state.walkedAway = true;
    state.ended = true;
    var possible = !better(issue, state.prep.walkaway, scn.counterpart.reservation);
    return { kind: 'walkaway', dealWasPossible: possible };
  }

  function enter(scn, state) {
    var s = findStep(scn, state.step);
    if (!s || stepType(s) === 'end') state.ended = true;
  }

  /* ---------- expert run & replay ---------- */
  function expertRun(content, scn) {
    var issues = [];
    var prep = expertPrep(scn);
    var pc = checkPrep(scn, prep);
    var st = newState(content, scn, prep);
    var frames = [];
    var guard = 0;
    var seen = {};
    while (guard++ < 200) {
      var step = findStep(scn, st.step);
      if (!step) { issues.push({ key: 'solNoEnd' }); break; }
      var ty = stepType(step);
      if (ty === 'end') { st.ended = true; frames.push({ step: step, kind: 'end', state: clone(st) }); break; }
      var visitKey = step.id + ':' + st.history.length;
      if (seen[visitKey]) { issues.push({ key: 'solLoop' }); break; }
      seen[visitKey] = true;
      var before = clone(st);
      if (ty === 'choice') {
        var idx = -1;
        for (var i = 0; i < step.options.length; i++) if (step.options[i].quality === 'best') { idx = i; break; }
        if (idx < 0) { issues.push({ key: 'noBest', id: step.id }); break; }
        var r = choose(content, scn, st, idx);
        frames.push({ step: step, kind: 'choice', option: step.options[idx], result: r, before: before, state: clone(st) });
      } else if (ty === 'offer') {
        var so = ((scn.solution || {}).offers || {})[step.id];
        if (!so) { issues.push({ key: 'solOffer', id: step.id }); break; }
        if (so.trade && !tradeById(scn, so.trade)) { issues.push({ key: 'solTrade', t: so.trade }); break; }
        var r2 = makeOffer(content, scn, st, { value: so.value, trade: so.trade });
        if (r2.kind === 'trap') { issues.push({ key: 'solTrap', e: r2.error, id: step.id }); break; }
        if (r2.kind === 'refused') { issues.push({ key: 'solRefused', v: so.value, r: scn.counterpart.reservation }); break; }
        frames.push({ step: step, kind: 'offer', offer: so, result: r2, before: before, state: clone(st) });
      }
    }
    if (!st.ended && !issues.length) issues.push({ key: 'solNoEnd' });
    return { prep: prep, prepCheck: pc, state: st, frames: frames, issues: issues };
  }

  /** Who answers a choice: option.replyWho, else the last other-party speaker of the step, else the counterpart's speaker. */
  function replyWho(scn, step, option) {
    if (option && option.replyWho) return option.replyWho;
    var say = step.say || [];
    for (var i = say.length - 1; i >= 0; i--) if (say[i].who !== 'me' && say[i].who !== 'narrator') return say[i].who;
    return step.speaker || scn.counterpart.speaker || (scn.roles.them[0] && scn.roles.them[0].key) || 'them';
  }

  /**
   * Builds the step-by-step replay, ordered as an expert reasons (content.sequence), not as the dialogue unfolded.
   * vars: placeholder values (names, theme, unit). Returns an array of frames.
   */
  function buildReplay(content, scn, vars, lang) {
    lang = lang || content.lang || 'fr';
    var run = expertRun(content, scn);
    var issue = scn.issue;
    var unit = issue.unit || '';
    var V = function (extra) { var o = {}; Object.keys(vars || {}).forEach(function (k) { o[k] = vars[k]; }); Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; }); return o; };
    var seq = content.sequence || [];
    var stageOf = function (prepKey) { for (var i = 0; i < seq.length; i++) if (seq[i].prep === prepKey) return seq[i].stage; return null; };
    var stageLabel = function (st) { for (var i = 0; i < seq.length; i++) if (seq[i].stage === st) return seq[i].label; return ''; };
    var stageCats = function (st) { for (var i = 0; i < seq.length; i++) if (seq[i].stage === st) return seq[i].categories || []; return []; };
    var notes = (scn.solution && scn.solution.notes) || {};
    var initial = newState(content, scn, run.prep);
    var frames = [];
    var order = 0;
    var noted = {};
    var push = function (f) { f.order = order++; f.stageLabel = stageLabel(f.stage); if (!f.category) f.category = stageCats(f.stage)[0] || null; frames.push(f); };

    var sM = stageOf('mandate');
    if (sM !== null) {
      var stake = (scn.mandate.stakeholders || []).map(function (s) { return s.who + ' : ' + s.need; }).join(' ; ');
      push({ stage: sM, kind: 'prep', focus: 'mandate', title: '', lines: [],
        explain: msg(lang, 'replayMandate', { limit: scn.mandate.limit, unit: unit, from: fill(scn.mandate.from || '', V()), stake: stake ? msg(lang, 'replayStake', { list: fill(stake, V()) }) : '' }),
        history: initial.history.slice(0, 1), gauges: clone(initial.gauges), prep: null });
    }
    var sB = stageOf('batna');
    if (sB !== null && scn.batna) {
      push({ stage: sB, kind: 'prep', focus: 'batna', title: '', lines: [],
        explain: msg(lang, 'replayBatna', { me: fill(scn.batna.me.label, V()), mev: scn.batna.me.value, them: fill(scn.batna.them.label, V()), themv: scn.batna.them.value, r: scn.counterpart.reservation, unit: unit }),
        history: initial.history.slice(0, 1), gauges: clone(initial.gauges), prep: null });
    }
    var sO = stageOf('objectives');
    if (sO !== null) {
      push({ stage: sO, kind: 'prep', focus: 'objectives', title: '', lines: [],
        explain: msg(lang, 'replayObjectives', { a: run.prep.anchor, t: run.prep.target !== undefined ? run.prep.target : '—', w: run.prep.walkaway, unit: unit }),
        history: initial.history.slice(0, 1), gauges: clone(initial.gauges), prep: clone(run.prep) });
    }
    run.frames.forEach(function (fr) {
      var step = fr.step;
      if (fr.kind === 'end') return;
      var lines = (step.say || []).map(function (l) { return { who: l.who, text: fill(l.text, V({ value: fr.before.theirPos, unit: unit, deal: fr.before.deal })) }; });
      var explain = '';
      var concept = null;
      if (fr.kind === 'choice') {
        lines.push({ who: 'me', text: fill(fr.option.text, V({ value: fr.before.theirPos, unit: unit, deal: fr.before.deal })) });
        if (fr.option.reply) lines.push({ who: replyWho(scn, step, fr.option), text: fill(fr.option.reply, V({ unit: unit, deal: fr.state.deal })) });
        explain = fill(fr.option.feedback || '', V({ unit: unit }));
        concept = fr.option.concept || null;
      } else {
        var tr = fr.offer.trade ? tradeById(scn, fr.offer.trade) : null;
        explain = tr ? msg(lang, 'replayOfferTrade', { v: fr.offer.value, unit: unit, trade: fill(tr.label, V()) }) : msg(lang, 'replayOffer', { v: fr.offer.value, unit: unit });
        if (fr.result.accepted) explain += ' ' + msg(lang, 'replayAccepted', { v: fr.result.deal, unit: unit });
        else if (fr.result.counter !== undefined) explain += ' ' + msg(lang, 'replayCounter', { v: fr.result.counter, unit: unit });
        if (step.feedback) explain += ' ' + fill(step.feedback, V({ unit: unit }));
        concept = step.concept || null;
      }
      push({ stage: step.stage, kind: fr.kind, stepId: step.id, category: step.category || null, title: fill(step.prompt || '', V()), lines: lines, explain: explain, concept: concept,
        history: fr.state.history, gauges: fr.state.gauges, prep: clone(run.prep), deal: fr.state.deal });
    });
    frames.sort(function (a, b) { return (a.stage - b.stage) || (a.order - b.order); });
    // a teacher's note on a stage is shown once, on the first frame of that stage
    frames.forEach(function (f) { if (notes[f.stage] && !noted[f.stage]) { noted[f.stage] = true; f.explain = (f.explain ? f.explain + ' ' : '') + fill(notes[f.stage], V()); } });
    return { frames: frames, run: run };
  }

  /* ---------- validation ---------- */
  function validate(content, lang) {
    lang = lang || (content && content.lang) || 'fr';
    var errors = [], warnings = [];
    var E = function (k, v) { errors.push(msg(lang, k, v)); };
    var W = function (k, v) { warnings.push(msg(lang, k, v)); };
    if (!content || typeof content !== 'object' || Array.isArray(content)) { E('notObject'); return { ok: false, errors: errors, warnings: warnings }; }
    if (content.format !== FORMAT) E('format', { f: FORMAT });
    ['title', 'lang', 'gauges', 'categories', 'sequence', 'errors', 'characters', 'scenarios'].forEach(function (f) { if (content[f] === undefined) E('missing', { field: f }); });
    if (errors.length) return { ok: false, errors: errors, warnings: warnings };

    var dup = function (list, where, key) {
      key = key || 'id';
      var seen = {};
      list.forEach(function (x) { if (x && x[key] !== undefined) { if (seen[x[key]]) E('dupId', { id: x[key], where: where }); seen[x[key]] = true; } });
    };
    (content.gauges || []).forEach(function (g, i) { if (!g.id || !g.label) E('gaugeFields', { n: i + 1 }); });
    (content.categories || []).forEach(function (c, i) { if (!c.id || !c.label || !c.rule) E('categoryFields', { n: i + 1 }); });
    (content.sequence || []).forEach(function (s, i) { if (typeof s.stage !== 'number' || !s.label) E('stageFields', { n: i + 1 }); });
    dup(content.categories, 'categories'); dup(content.gauges, 'gauges'); dup(content.sequence, 'sequence', 'stage'); dup(content.characters, 'characters'); dup(content.scenarios, 'scenarios');
    AUTO_ERRORS.forEach(function (id) { if (!content.errors[id]) E('autoError', { id: id }); });
    Object.keys(content.errors).forEach(function (id) { var e = content.errors[id]; if (!e || !e.title || !e.message || !e.tryNext) E('errorFields', { id: id }); });
    if (!Array.isArray(content.characters) || content.characters.length < 4) E('fewChars');
    (content.characters || []).forEach(function (c, i) { if (!c.id || !c.name || !c.avatar || !c.desc) E('charFields', { n: i + 1 }); });
    if (!Array.isArray(content.scenarios) || !content.scenarios.length) { E('emptyList', { field: 'scenarios' }); return { ok: false, errors: errors, warnings: warnings }; }

    var cats = {}; (content.categories || []).forEach(function (c) { cats[c.id] = true; });
    var stages = {}; (content.sequence || []).forEach(function (s) { stages[s.stage] = true; });

    content.scenarios.forEach(function (scn) {
      var s = scn.id || '?';
      ['id', 'title', 'roles', 'issue', 'mandate', 'counterpart', 'steps'].forEach(function (f) { if (scn[f] === undefined) E('missing', { field: s + '.' + f }); });
      if (!scn.issue || !scn.mandate || !scn.counterpart || !Array.isArray(scn.steps) || !scn.roles) return;
      var issue = scn.issue;
      if (!(issue.min < issue.max) || !(issue.step > 0)) E('issueRange', { s: s });
      if (issue.side !== 'buy' && issue.side !== 'sell') E('issueSide', { s: s });
      var inRange = function (field, v) { if (typeof v !== 'number' || v < issue.min || v > issue.max) E('outOfRange', { s: s, field: field, v: v, min: issue.min, max: issue.max }); };
      inRange('mandate.limit', scn.mandate.limit);
      inRange('counterpart.opening', scn.counterpart.opening);
      inRange('counterpart.reservation', scn.counterpart.reservation);
      if (scn.batna) { if (scn.batna.me) inRange('batna.me.value', scn.batna.me.value); if (scn.batna.them) inRange('batna.them.value', scn.batna.them.value); }
      if (better(issue, scn.mandate.limit, scn.counterpart.reservation)) W('noZopa', { s: s, r: scn.counterpart.reservation, m: scn.mandate.limit });
      if (!better(issue, scn.counterpart.reservation, scn.counterpart.opening)) W('openingSide', { s: s, o: scn.counterpart.opening, r: scn.counterpart.reservation });
      var rate = scn.counterpart.concessionRate;
      if (rate !== undefined && !(rate > 0 && rate <= 1)) E('rate', { s: s });
      var pf = prepFields(scn);
      if (pf.indexOf('anchor') < 0 || pf.indexOf('walkaway') < 0 || pf.some(function (f) { return PREP_FIELDS.indexOf(f) < 0; })) E('prepFields', { s: s });
      if (!scn.roles.me || !Array.isArray(scn.roles.them) || !scn.roles.them.length) { E('roles', { s: s }); return; }
      var who = { me: true, narrator: true };
      scn.roles.them.forEach(function (r) { if (!r.key || !r.label) E('roleFields', { s: s }); else who[r.key] = true; });
      dup(scn.steps, s + '.steps');
      dup(scn.trades || [], s + '.trades');
      var ids = {}; scn.steps.forEach(function (st) { ids[st.id] = st; });
      var start = scn.start || (scn.steps[0] && scn.steps[0].id);
      if (!ids[start]) E('noStart', { s: s, id: start });
      var checkLines = function (st, lines) { (lines || []).forEach(function (l) { if (!who[l.who]) E('badWho', { s: s, id: st.id, who: l.who }); }); };
      (scn.intro || []).forEach(function (l) { if (!who[l.who]) E('badWho', { s: s, id: 'intro', who: l.who }); });
      var hasEnd = false, hasFinal = false;
      var edges = {};
      scn.steps.forEach(function (st) {
        var ty = stepType(st);
        edges[st.id] = [];
        if (STEP_TYPES.indexOf(ty) < 0) { E('stepType', { s: s, id: st.id, t: ty }); return; }
        checkLines(st, st.say);
        if (ty === 'end') { hasEnd = true; return; }
        if (st.category && !cats[st.category]) E('badCat', { s: s, id: st.id, c: st.category });
        if (st.stage === undefined || !stages[st.stage]) E('badStage', { s: s, id: st.id, st: st.stage });
        var nx = function (n) { if (!n) E('noNext', { s: s, id: st.id }); else if (!ids[n]) E('badNext', { s: s, id: st.id, next: n }); else edges[st.id].push(n); };
        if (ty === 'choice') {
          if (!Array.isArray(st.options) || st.options.length < 2) { E('noOptions', { s: s, id: st.id }); return; }
          var best = false;
          st.options.forEach(function (o, i) {
            var q = o.quality || 'ok';
            if (QUALITIES.indexOf(q) < 0) E('badQuality', { s: s, id: st.id, n: i + 1 });
            if (q === 'best') best = true;
            if (q === 'trap') {
              if (!o.error || !content.errors[o.error]) E('trapError', { s: s, id: st.id, n: i + 1, e: o.error });
              if (!o.reply) E('trapReply', { s: s, id: st.id, n: i + 1 });
            } else nx(o.next || st.next);
            if (o.replyWho && !who[o.replyWho]) E('badWho', { s: s, id: st.id, who: o.replyWho });
          });
          if (!best) E('noBest', { s: s, id: st.id });
        } else if (ty === 'offer') {
          if (st.final) hasFinal = true;
          if (st.concession && !(scn.trades && scn.trades.length)) E('noTrades', { s: s, id: st.id });
          nx(st.next);
          if (scn.onAgreement && ids[scn.onAgreement]) edges[st.id].push(scn.onAgreement);
        }
      });
      if (!hasEnd) E('noEnd', { s: s });
      if (!hasFinal) E('noFinal', { s: s });
      if (scn.onAgreement && !ids[scn.onAgreement]) E('badNext', { s: s, id: 'onAgreement', next: scn.onAgreement });
      // reachability
      if (ids[start]) {
        var reach = {}, queue = [start];
        while (queue.length) { var c = queue.shift(); if (reach[c]) continue; reach[c] = true; (edges[c] || []).forEach(function (n) { queue.push(n); }); }
        scn.steps.forEach(function (st) { if (!reach[st.id]) W('unreachable', { s: s, id: st.id }); });
      }
      // solution, run through the engine
      if (!scn.solution || typeof scn.solution.anchor !== 'number') { E('noSolution', { s: s }); return; }
      if (errors.length) return;
      var run;
      try { run = expertRun(content, scn); } catch (ex) { E('solNoEnd', { s: s }); return; }
      run.prepCheck.errors.forEach(function (e) { E('solPrep', { s: s, e: e }); });
      run.issues.forEach(function (is) { var v = { s: s }; Object.keys(is).forEach(function (k) { if (k !== 'key') v[k] = is[k]; }); E(is.key, v); });
    });
    return { ok: errors.length === 0, errors: errors, warnings: warnings };
  }

  return {
    FORMAT: FORMAT,
    AUTO_ERRORS: AUTO_ERRORS,
    fill: fill,
    u: u,
    better: better,
    roundTo: roundTo,
    clamp: clamp,
    findStep: findStep,
    stepType: stepType,
    prepFields: prepFields,
    anchorGap: anchorGap,
    expertPrep: expertPrep,
    checkPrep: checkPrep,
    newState: newState,
    choose: choose,
    makeOffer: makeOffer,
    walkAway: walkAway,
    tradeById: tradeById,
    replyWho: replyWho,
    expertRun: expertRun,
    buildReplay: buildReplay,
    validate: validate,
    clone: clone
  };
});
