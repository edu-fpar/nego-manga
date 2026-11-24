/* Nego Trainer — user interface. Course content comes only from the content file; the rules come from js/engine.js. */
(function () {
  'use strict';
  var E = window.NegoEngine;
  var I18N = window.NEGO_I18N;
  var VERSION = '0.1.0';

  /* ---------------- helpers ---------------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var load = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : Object.assign({}, d, v); } catch (e) { return d; } };
  var save = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var S = {
    lang: (localStorage.getItem('nego.lang') || (navigator.language || 'fr').slice(0, 2)) === 'en' ? 'en' : 'fr',
    content: null,
    source: 'example',
    settings: load('nego.settings', { tts: false, voice: '', effects: true, expert: false }),
    session: null,
    replay: null,
    lastCelebration: -1
  };
  function T(k, v) { var d = I18N[S.lang] || I18N.fr; return E.fill(d[k] !== undefined ? d[k] : (I18N.fr[k] !== undefined ? I18N.fr[k] : k), v); }
  function effectsOn() { return S.settings.effects && !reducedMotion; }
  function num(v) { return Number(v).toLocaleString(S.lang === 'en' ? 'en-GB' : 'fr-FR'); }
  function hashStr(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

  /* ---------------- content loading & sharing ---------------- */
  var encodeShare = window.NegoShare.encode, decodeShare = window.NegoShare.decode;

  function useContent(content, source) {
    var r = E.validate(content, S.lang);
    if (!r.ok) { showErrors(r.errors); return false; }
    S.content = content;
    S.source = source;
    if (S.session) {
      var scn = findScenario(S.session.scn.id);
      if (scn) S.session.scn = scn; else S.session = null;
    }
    return true;
  }
  function fetchJSON(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function loadExample() { return fetchJSON('content/' + S.lang + '.json').then(function (c) { useContent(c, 'example'); }); }
  function loadContent() {
    var p = new URLSearchParams(location.search);
    if (p.get('c')) return decodeShare(p.get('c')).then(function (t) { if (!useContent(JSON.parse(t), 'link')) return loadExample(); });
    if (p.get('src')) return fetchJSON(p.get('src')).then(function (c) { if (!useContent(c, 'src')) return loadExample(); });
    var saved = localStorage.getItem('nego.custom');
    if (saved) { try { if (useContent(JSON.parse(saved), 'custom')) return Promise.resolve(); } catch (e) { /* ignore */ } }
    return loadExample();
  }
  function findScenario(id) { return (S.content.scenarios || []).filter(function (s) { return s.id === id; })[0] || null; }

  /* ---------------- speech ---------------- */
  function voices() { return window.speechSynthesis ? speechSynthesis.getVoices().filter(function (v) { return v.lang && v.lang.slice(0, 2) === S.lang; }) : []; }
  function speak(text) {
    if (!S.settings.tts || !window.speechSynthesis || !text) return;
    var u = new SpeechSynthesisUtterance(String(text).replace(/[()«»]/g, ''));
    u.lang = S.lang === 'en' ? 'en-GB' : 'fr-FR';
    var v = voices().filter(function (x) { return x.name === S.settings.voice; })[0];
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  }
  function hush() { if (window.speechSynthesis) speechSynthesis.cancel(); }

  /* ---------------- linked highlighting (data-link) ---------------- */
  function lit(key, on) { if (!key) return; $$('[data-link~="' + key + '"]').forEach(function (el) { el.classList.toggle('lit', on); }); }
  function linkKeys(el) { var t = el && el.closest && el.closest('[data-link]'); return t ? t.getAttribute('data-link').split(' ') : []; }
  ['mouseover', 'focusin'].forEach(function (ev) { document.addEventListener(ev, function (e) { linkKeys(e.target).forEach(function (k) { lit(k, true); }); }); });
  ['mouseout', 'focusout'].forEach(function (ev) { document.addEventListener(ev, function (e) { linkKeys(e.target).forEach(function (k) { lit(k, false); }); }); });

  /* ---------------- session vars ---------------- */
  function charById(id) { return (S.content.characters || []).filter(function (c) { return c.id === id; })[0] || null; }
  function roleInfo(scn, key) {
    if (key === 'me') return { label: scn.roles.me.label };
    return scn.roles.them.filter(function (r) { return r.key === key; })[0] || { label: key };
  }
  function themeOf(scn, id) { var th = scn.themes || []; return th.filter(function (t) { return t.id === id; })[0] || th[0] || null; }
  function varsFor(scn, cast, themeId, state, extra) {
    var v = { unit: scn.issue.unit || '' };
    var th = themeOf(scn, themeId);
    if (th) Object.keys(th.vars || {}).forEach(function (k) { v[k] = th.vars[k]; });
    var nm = function (key) { var c = cast && charById(cast[key]); return c ? c.name : roleInfo(scn, key).label; };
    v.me = nm('me');
    scn.roles.them.forEach(function (r) { v[r.key] = nm(r.key); });
    if (state) { v.value = num(state.theirPos); v.deal = state.deal != null ? num(state.deal) : ''; }
    Object.keys(extra || {}).forEach(function (k) { v[k] = extra[k]; });
    return v;
  }
  function V(extra) { var s = S.session; return varsFor(s.scn, s.cast, s.theme, s.state, extra); }
  function F(text, extra) { return E.fill(text, V(extra)); }
  function speakerOf(scn, key, cast) {
    if (key === 'narrator') return { avatar: '📖', name: T('narrator') };
    var c = cast && charById(cast[key]);
    if (c) return { avatar: c.avatar, name: c.name };
    return { avatar: key === 'me' ? '🙂' : '👤', name: key === 'me' ? T('you') : roleInfo(scn, key).label };
  }

  /* ---------------- chat with lines appearing one by one ---------------- */
  var Typer = {
    queue: [], timer: null, paused: false,
    reset: function () { clearTimeout(this.timer); this.timer = null; this.queue = []; this.paused = false; this.syncButtons(); },
    say: function (items, cb) { var self = this; items.forEach(function (i) { self.queue.push({ item: i }); }); if (cb) this.queue.push({ cb: cb }); this.pump(); },
    pump: function () {
      var self = this;
      if (this.timer || this.paused) return;
      while (this.queue.length && this.queue[0].cb) this.queue.shift().cb();
      if (!this.queue.length) { this.syncButtons(); return; }
      var it = this.queue.shift().item;
      appendMsg(it);
      speak(it.text);
      var delay = effectsOn() ? Math.min(2600, 600 + it.text.length * 22) : 0;
      if (!delay) { this.pump(); return; }
      this.syncButtons();
      this.timer = setTimeout(function () { self.timer = null; self.pump(); }, delay);
    },
    togglePause: function () { this.paused = !this.paused; if (!this.paused) this.pump(); this.syncButtons(); },
    flush: function () { clearTimeout(this.timer); this.timer = null; this.paused = false; var q = this.queue; this.queue = []; q.forEach(function (x) { if (x.cb) x.cb(); else appendMsg(x.item); }); this.syncButtons(); },
    busy: function () { return this.queue.some(function (x) { return x.item; }); },
    syncButtons: function () {
      var bar = $('#typerBar'); if (!bar) return;
      bar.hidden = !this.busy() && !this.timer;
      var p = $('#typerPause'); if (p) p.textContent = this.paused ? '▶ ' + T('play') : '⏸ ' + T('pause');
    }
  };
  function typerBar() { return '<div class="typer-bar" id="typerBar" hidden><button type="button" class="btn small" id="typerPause">⏸ ' + T('pause') + '</button><button type="button" class="btn small" id="typerAll">⏭ ' + T('showAll') + '</button></div>'; }
  function bindTyperBar() {
    var p = $('#typerPause'), a = $('#typerAll');
    if (p) p.onclick = function () { Typer.togglePause(); };
    if (a) a.onclick = function () { Typer.flush(); };
  }

  function msgHTML(scn, cast, m) {
    var sp = speakerOf(scn, m.who, cast);
    var cls = 'msg ' + (m.who === 'me' ? 'from-me' : m.who === 'narrator' ? 'narrator' : 'from-them') + (m.ghost ? ' ghost' : '');
    var links = [];
    if (m.hist != null) links.push('h' + m.hist);
    if (m.cat) links.push('cat-' + m.cat);
    return '<div class="' + cls + '"' + (links.length ? ' data-link="' + links.join(' ') + '"' : '') + (m.hist != null ? ' tabindex="0"' : '') + '>' +
      '<span class="avatar" aria-hidden="true">' + esc(sp.avatar) + '</span>' +
      '<div class="bubble">' + (m.ghost ? '<span class="ghost-tag">' + esc(m.ghostLabel || T('likelyReaction')) + '</span>' : '') +
      '<b class="who">' + esc(sp.name) + '</b><p>' + esc(m.text) + '</p></div></div>';
  }
  function appendMsg(m) {
    var chat = $('#chat'); if (!chat) return;
    var s = S.session;
    chat.insertAdjacentHTML('beforeend', msgHTML(s.scn, s.cast, m));
    var last = chat.lastElementChild;
    if (effectsOn()) last.classList.add('pop');
    chat.scrollTop = chat.scrollHeight;
  }

  /* ---------------- number line (the main manipulable representation) ---------------- */
  var LW = 640, LH = 224, LL = 34, LR = 34, LY = 112;
  function lx(issue, v) { return LL + (v - issue.min) / (issue.max - issue.min) * (LW - LL - LR); }
  function lv(issue, px) { return issue.min + (px - LL) / (LW - LL - LR) * (issue.max - issue.min); }
  function zoneRange(issue, a, b) { var x1 = lx(issue, a), x2 = lx(issue, b); return [Math.min(x1, x2), Math.abs(x2 - x1)]; }

  /**
   * o: { scn, prep, history, reveal, handles: [{key, short, label, value}], showPrep }
   */
  function lineSVG(o) {
    var scn = o.scn, is = scn.issue, buy = is.side !== 'sell', lim = scn.mandate.limit;
    var s = '<svg viewBox="0 0 ' + LW + ' ' + LH + '" class="nline" role="group" aria-label="' + esc(T('line') + ' — ' + is.label) + '">';
    s += '<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" class="hatch-bg"/><line x1="0" y1="0" x2="0" y2="8" class="hatch-line"/></pattern></defs>';
    s += '<text x="' + (buy ? LL : LW - LR) + '" y="14" class="lbl better" text-anchor="' + (buy ? 'start' : 'end') + '">' + esc(buy ? '← ' + T('betterForYou') : T('betterForYou') + ' →') + '</text>';
    s += '<text x="' + (LW / 2) + '" y="14" class="lbl issue" text-anchor="middle">' + esc(is.label + ' (' + (is.unit || '') + ')') + '</text>';
    // forbidden zone
    var fz = buy ? zoneRange(is, lim, is.max) : zoneRange(is, is.min, lim);
    s += '<g data-link="mandate"><rect class="z-forbid" x="' + fz[0] + '" y="' + (LY - 44) + '" width="' + fz[1] + '" height="88"><title>' + esc(T('forbiddenZone')) + '</title></rect>';
    s += '<text class="lbl forbid" x="' + (fz[0] + fz[1] / 2) + '" y="' + (LY - 52) + '" text-anchor="middle">' + esc(T('forbiddenShort')) + '</text></g>';
    // outside walkaway zone (updated live during preparation)
    s += '<rect id="zOut" class="z-out" data-link="walkaway" x="0" y="' + (LY - 44) + '" width="0" height="88"><title>' + esc(T('outsideZone')) + '</title></rect>';
    // ZOPA (revealed at the end and in the replay)
    if (o.reveal && o.prep) {
      var res = scn.counterpart.reservation, w = o.prep.walkaway;
      if (!E.better(is, w, res)) {
        var zz = zoneRange(is, res, w);
        s += '<g data-link="zopa"><rect class="z-zopa" x="' + zz[0] + '" y="' + (LY - 10) + '" width="' + Math.max(2, zz[1]) + '" height="20"><title>' + esc(T('zopa')) + '</title></rect>';
        s += '<text class="lbl zopa" x="' + (zz[0] + zz[1] / 2) + '" y="' + (LY + 90) + '" text-anchor="middle">' + esc(T('zopa')) + '</text></g>';
      }
      var rx = lx(is, res);
      s += '<g data-link="reservation"><line class="l-res" x1="' + rx + '" x2="' + rx + '" y1="' + (LY - 40) + '" y2="' + (LY + 40) + '"/><text class="lbl res" x="' + rx + '" y="' + (LY - 70) + '" text-anchor="middle">' + esc(T('theirLimit') + ' ' + num(res)) + '</text></g>';
    }
    // axis + ticks
    s += '<line class="axis" x1="' + LL + '" x2="' + (LW - LR) + '" y1="' + LY + '" y2="' + LY + '"/>';
    for (var i = 0; i <= 5; i++) {
      var tv = E.roundTo(is, is.min + (is.max - is.min) * i / 5), tx = lx(is, tv);
      s += '<line class="tick" x1="' + tx + '" x2="' + tx + '" y1="' + (LY - 4) + '" y2="' + (LY + 4) + '"/><text class="lbl tickl" x="' + tx + '" y="' + (LH - 6) + '" text-anchor="middle">' + num(tv) + '</text>';
    }
    // mandate line
    var mx = lx(is, lim);
    s += '<g data-link="mandate"><line class="l-mandate" x1="' + mx + '" x2="' + mx + '" y1="' + (LY - 44) + '" y2="' + (LY + 44) + '"/><text class="lbl mandate" x="' + mx + '" y="' + (LY + 76) + '" text-anchor="middle">' + esc(T('mandate') + ' ' + num(lim)) + '</text></g>';
    // BATNA
    if (scn.batna && scn.batna.me) {
      var bx = lx(is, scn.batna.me.value);
      s += '<g data-link="batna" tabindex="0"><path class="m-batna" d="M' + bx + ',' + (LY - 8) + ' l8,8 l-8,8 l-8,-8 z"/><title>' + esc(T('yourAlt') + ' : ' + num(scn.batna.me.value)) + '</title></g>';
      if (o.reveal && scn.batna.them) {
        var tbx = lx(is, scn.batna.them.value);
        s += '<g data-link="batnaThem"><path class="m-batna-them" d="M' + tbx + ',' + (LY - 8) + ' l8,8 l-8,8 l-8,-8 z"/><title>' + esc(T('theirAlt') + ' : ' + num(scn.batna.them.value)) + '</title></g>';
      }
    }
    // planned markers (read only)
    if (o.showPrep && o.prep) {
      ['anchor', 'target', 'walkaway'].forEach(function (k) {
        if (o.prep[k] == null) return;
        var px = lx(is, o.prep[k]);
        s += '<g data-link="' + k + '"><line class="l-plan" x1="' + px + '" x2="' + px + '" y1="' + (LY - 30) + '" y2="' + (LY + 30) + '"/><text class="lbl plan" x="' + px + '" y="' + (LY + 60) + '" text-anchor="middle">' + esc(T(k + 'Short')) + '</text><title>' + esc(T(k + 'Long') + ' : ' + num(o.prep[k])) + '</title></g>';
      });
    }
    // history
    (o.history || []).forEach(function (h, idx) {
      var hx = lx(is, h.value);
      if (h.by === 'them') s += '<g class="hm them" data-link="h' + idx + '" tabindex="0"><path d="M' + hx + ',' + (LY - 14) + ' l-8,-13 l16,0 z"/><text x="' + hx + '" y="' + (LY - 31) + '" text-anchor="middle" class="lbl hn">' + num(h.value) + '</text><title>' + esc(T('theirOffer') + ' : ' + num(h.value)) + '</title></g>';
      else s += '<g class="hm me" data-link="h' + idx + '" tabindex="0"><circle cx="' + hx + '" cy="' + (LY + 18) + '" r="7"/><text x="' + hx + '" y="' + (LY + 40) + '" text-anchor="middle" class="lbl hn">' + num(h.value) + '</text><title>' + esc(T('myOffer') + ' : ' + num(h.value)) + '</title></g>';
    });
    // editable handles
    (o.handles || []).forEach(function (h) {
      s += '<g class="handle h-' + h.key + '" data-key="' + h.key + '" data-link="' + h.key + '" tabindex="0" role="slider" aria-label="' + esc(h.label) + '" aria-valuemin="' + is.min + '" aria-valuemax="' + is.max + '" aria-valuenow="' + h.value + '" transform="translate(' + lx(is, h.value) + ',' + LY + ')">' +
        '<line class="h-stem" x1="0" x2="0" y1="-34" y2="0"/><circle r="13"/><text class="h-letter" y="5" text-anchor="middle">' + esc(h.short) + '</text>' +
        '<text class="h-val" y="-40" text-anchor="middle">' + num(h.value) + '</text></g>';
    });
    s += '</svg>';
    return s;
  }

  function updateOutZone(svg, scn, walk) {
    var r = svg && svg.querySelector('#zOut'); if (!r) return;
    var is = scn.issue, lim = scn.mandate.limit;
    if (walk == null || !E.better(is, walk, lim)) { r.setAttribute('width', 0); return; }
    var z = zoneRange(is, walk, lim);
    r.setAttribute('x', z[0]); r.setAttribute('width', z[1]);
  }

  /** Makes handles draggable (pointer) and keyboard-operable. get/set work on values; constrain(key, v) returns allowed v. */
  function bindHandles(svg, scn, values, constrain, onChange) {
    var is = scn.issue;
    var place = function (g, key) {
      var v = values[key];
      g.setAttribute('transform', 'translate(' + lx(is, v) + ',' + LY + ')');
      g.setAttribute('aria-valuenow', v);
      g.querySelector('.h-val').textContent = num(v);
    };
    var setVal = function (g, key, v) {
      v = constrain(key, E.roundTo(is, E.clamp(is, v)));
      if (v === values[key]) return;
      values[key] = v; place(g, key); onChange(key, v);
    };
    $$('.handle', svg).forEach(function (g) {
      var key = g.getAttribute('data-key');
      g.addEventListener('pointerdown', function (e) {
        e.preventDefault(); g.setPointerCapture(e.pointerId); g.classList.add('drag'); g.focus();
        var move = function (ev) { var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; var p = pt.matrixTransform(svg.getScreenCTM().inverse()); setVal(g, key, lv(is, p.x)); };
        var up = function () { g.classList.remove('drag'); g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up); };
        g.addEventListener('pointermove', move); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
      });
      g.addEventListener('keydown', function (e) {
        var d = 0, st = is.step * (e.shiftKey ? 10 : 1);
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') d = st;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') d = -st;
        else if (e.key === 'PageUp') d = is.step * 10; else if (e.key === 'PageDown') d = -is.step * 10;
        if (!d) return;
        e.preventDefault(); setVal(g, key, values[key] + d);
      });
    });
    return { set: function (key, v) { var g = svg.querySelector('.handle[data-key="' + key + '"]'); if (g) setVal(g, key, v); } };
  }

  /* ---------------- side panels ---------------- */
  function gaugesHTML(gauges, changed) {
    return '<div class="gauges" aria-label="' + esc(T('gauges')) + '">' + (S.content.gauges || []).map(function (g) {
      var v = gauges[g.id], d = changed && changed[g.id];
      return '<div class="gauge' + (d ? (d > 0 ? ' up' : ' down') : '') + '" data-link="g-' + g.id + '"><span class="g-label">' + esc(g.label) + '</span><span class="g-bar"><span style="width:' + v + '%"></span></span><span class="g-val">' + v + (d ? ' <em>' + (d > 0 ? '+' : '') + d + '</em>' : '') + '</span></div>';
    }).join('') + '</div>';
  }
  function catMapHTML(now, done) {
    done = done || {};
    return '<div class="catmap" aria-label="' + esc(T('categories')) + '">' + (S.content.categories || []).map(function (c) {
      return '<button type="button" class="cat' + (now === c.id ? ' now' : '') + (done[c.id] ? ' done' : '') + '" data-cat="' + esc(c.id) + '" data-link="cat-' + esc(c.id) + '" title="' + esc(T('rule')) + '"><b>' + esc(c.id) + '</b> ' + esc(c.label) + (done[c.id] ? ' <span class="cnt">' + done[c.id] + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function bindCatMap(root) { $$('.cat', root).forEach(function (b) { b.onclick = function () { openRule(b.getAttribute('data-cat')); }; }); }
  function openRule(catId) {
    var c = (S.content.categories || []).filter(function (x) { return x.id === catId; })[0]; if (!c) return;
    var d = $('#ruleDialog');
    $('#ruleTitle').textContent = c.id + ' — ' + c.label;
    $('#ruleText').textContent = c.rule;
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    speak(c.rule);
  }
  function doneCats(state, scn) {
    var d = {};
    (state.log || []).forEach(function (l) { if (l.quality === 'refused') return; var st = E.findStep(scn, l.step); if (st && st.category) d[st.category] = (d[st.category] || 0) + 1; });
    return d;
  }
  function dossierHTML(scn) {
    var is = scn.issue, v = V();
    var st = (scn.mandate.stakeholders || []).map(function (x) { return '<li><b>' + esc(E.fill(x.who, v)) + '</b> : ' + esc(E.fill(x.need, v)) + '</li>'; }).join('');
    return '<details class="dossier" open><summary>' + esc(T('dossier')) + '</summary>' +
      '<p data-link="mandate" tabindex="0"><span class="dot d-mandate"></span><b>' + esc(T('mandate')) + '</b> — ' + esc(T('mandateFrom', { from: E.fill(scn.mandate.from, v), limit: num(scn.mandate.limit), unit: is.unit })) + '</p>' +
      (st ? '<p class="small"><b>' + esc(T('stakeholders')) + '</b></p><ul class="small">' + st + '</ul>' : '') +
      (scn.batna && scn.batna.me ? '<p data-link="batna" tabindex="0"><span class="dot d-batna"></span><b>' + esc(T('batnaMe')) + '</b> — ' + esc(E.fill(scn.batna.me.label, v)) + ' (' + num(scn.batna.me.value) + ' ' + esc(is.unit) + ')</p>' : '') +
      '<p data-link="h0" tabindex="0"><span class="dot d-them"></span><b>' + esc(T('theirOpening')) + '</b> — ' + num(scn.counterpart.opening) + ' ' + esc(is.unit) + '</p>' +
      '</details>';
  }

  /* ---------------- screens ---------------- */
  function mount(html) { hush(); Typer.reset(); stopReplay(); $('#app').innerHTML = html; window.scrollTo(0, 0); }
  function setHash(h) { if (location.hash !== h) history.replaceState(null, '', h); }

  function renderHome() {
    S.session = S.session && S.session.state && !S.session.state.ended ? S.session : null;
    var c = S.content;
    var cards = c.scenarios.map(function (scn, i) {
      return '<article class="card scn"><div class="scn-head"><h3>' + esc(scn.title) + '</h3><span class="lvl" title="' + esc(T('level', { n: scn.difficulty || i + 1 })) + '">' + '●'.repeat(scn.difficulty || 1) + '<span class="off">' + '●'.repeat(Math.max(0, 3 - (scn.difficulty || 1))) + '</span></span></div>' +
        '<p>' + esc(scn.summary || '') + '</p><p class="small muted">' + esc(scn.roles.me.label) + ' · ' + esc(scn.roles.them.map(function (r) { return r.label; }).join(', ')) + '</p>' +
        '<div class="row"><a class="btn primary" href="#/play/' + encodeURIComponent(scn.id) + '">' + esc(T('start')) + '</a><a class="btn" href="#/replay/' + encodeURIComponent(scn.id) + '/1">' + esc(T('replay')) + '</a></div></article>';
    }).join('');
    mount('<section class="hero"><h1>' + esc(T('appName')) + '</h1><p>' + esc(T('tagline')) + '</p><p class="small muted">' + esc(c.title) + (c.author ? ' — ' + esc(c.author) : '') + '</p></section>' +
      '<section class="grid">' + cards + '</section>' +
      '<p class="center small"><a href="teacher.html">' + esc(T('teacherLink')) + '</a></p>');
    setHash('#/');
  }

  function openPlay(sid, stepId) {
    var scn = findScenario(sid);
    if (!scn) return renderHome();
    var s = S.session;
    if (s && s.scn.id === sid && s.cast && s.ready) {
      if (stepId && s.state && stepId !== s.state.step && stepId !== 'end') return jumpTo(stepId);
      if (s.phase === 'prep' || !s.state) return renderPrep();
      if (s.phase === 'end') return renderEnd();
      return renderNego(true);
    }
    S.session = { scn: scn, cast: {}, theme: null, state: null, phase: 'setup', pending: stepId || null, ready: false, prepFails: 0 };
    renderSetup();
  }

  function renderSetup() {
    var s = S.session, scn = s.scn;
    var roles = [{ key: 'me', label: scn.roles.me.label }].concat(scn.roles.them);
    var grid = function (role) {
      return '<div class="char-grid" role="radiogroup" aria-label="' + esc(role.label) + '">' + S.content.characters.map(function (c) {
        return '<button type="button" class="char" role="radio" aria-checked="false" data-role="' + esc(role.key) + '" data-id="' + esc(c.id) + '"><span class="avatar big" aria-hidden="true">' + esc(c.avatar) + '</span><b>' + esc(c.name) + '</b><small>' + esc(c.desc) + '</small><small class="taken">' + esc(T('taken')) + '</small></button>';
      }).join('') + '</div>';
    };
    var themes = (scn.themes || []).length ? '<fieldset class="themes"><legend>' + esc(T('chooseTheme')) + '</legend>' + scn.themes.map(function (t) {
      return '<label class="chip"><input type="radio" name="theme" value="' + esc(t.id) + '"> ' + esc(t.label) + '</label>';
    }).join('') + '</fieldset>' : '';
    mount('<section class="card setup"><p class="crumb"><a href="#/">' + esc(T('home')) + '</a> › ' + esc(scn.title) + '</p><h2>' + esc(scn.title) + '</h2><p>' + esc(scn.summary || '') + '</p>' +
      '<h3>' + esc(T('chooseCast')) + '</h3><p class="small muted">' + esc(T('chooseCastHelp')) + '</p>' +
      roles.map(function (r) { return '<fieldset class="role"><legend>' + esc(r.label) + (r.temperament ? ' <span class="tag">' + esc(T('temperament')) + ' : ' + esc(r.temperament) + '</span>' : '') + '</legend>' + grid(r) + '</fieldset>'; }).join('') +
      themes + '<p class="small muted" id="pickMsg">' + esc(T('pickAll')) + '</p><button type="button" class="btn primary" id="goSetup" disabled>' + esc(T('continue')) + ' →</button></section>');
    var refresh = function () {
      var used = {}; Object.keys(s.cast).forEach(function (k) { used[s.cast[k]] = k; });
      $$('.char').forEach(function (b) {
        var role = b.getAttribute('data-role'), id = b.getAttribute('data-id');
        var mine = s.cast[role] === id;
        b.setAttribute('aria-checked', mine ? 'true' : 'false');
        b.classList.toggle('sel', mine);
        b.disabled = !!used[id] && used[id] !== role;
      });
      var ok = roles.every(function (r) { return s.cast[r.key]; }) && (!(scn.themes || []).length || s.theme);
      $('#goSetup').disabled = !ok;
      $('#pickMsg').hidden = ok;
    };
    $$('.char').forEach(function (b) { b.onclick = function () { s.cast[b.getAttribute('data-role')] = b.getAttribute('data-id'); refresh(); }; });
    $$('input[name=theme]').forEach(function (r) { r.onchange = function () { s.theme = r.value; refresh(); }; });
    $('#goSetup').onclick = function () {
      s.ready = true;
      var p = s.pending; s.pending = null;
      if (p && p !== 'prep') return jumpTo(p);
      renderPrep();
    };
  }

  function layout(chatTitle, aside) {
    return '<div class="crumb"><a href="#/">' + esc(T('home')) + '</a> › ' + esc(S.session.scn.title) + '</div>' +
      '<div class="layout"><section class="chat-col"><div class="chat" id="chat" aria-live="polite"></div>' + typerBar() + '<div class="panel action" id="action"></div></section>' +
      '<aside class="viz-col">' + aside + '</aside></div>';
  }

  /* ----- preparation ----- */
  function renderPrep() {
    var s = S.session, scn = s.scn, is = scn.issue, buy = is.side !== 'sell';
    s.phase = 'prep';
    var fields = E.prepFields(scn);
    if (!s.prepValues) {
      var span = is.max - is.min, mid = is.min + span / 2, d = span * 0.05;
      var pos = { anchor: buy ? mid - d : mid + d, target: mid, walkaway: buy ? mid + d : mid - d };
      s.prepValues = {};
      fields.forEach(function (f) { s.prepValues[f] = E.roundTo(is, pos[f]); });
    }
    var vals = s.prepValues;
    mount(layout('', '<div class="panel"><div id="lineBox"></div><p class="small muted">' + esc(T('keyboard')) + '</p></div>' + dossierHTML(scn) +
      '<div class="panel">' + catMapHTML('A') + '</div>'));
    bindTyperBar(); bindCatMap(document);
    var handles = fields.map(function (f) { return { key: f, short: T(f + 'Short'), label: T(f + 'Long'), value: vals[f] }; });
    $('#lineBox').innerHTML = lineSVG({ scn: scn, handles: handles, history: [{ by: 'them', value: scn.counterpart.opening }] });
    var svg = $('#lineBox svg');
    // keep markers in order: anchor ≥ target ≥ walkaway in the learner's utility (forbidden to cross)
    var order = fields.slice();
    var constrain = function (key, v) {
      var i = order.indexOf(key);
      var prev = order[i - 1], next = order[i + 1];
      if (prev !== undefined && E.better(is, v, vals[prev])) v = vals[prev];
      if (next !== undefined && E.better(is, vals[next], v)) v = vals[next];
      return v;
    };
    var sync = function () {
      fields.forEach(function (f) { var inp = $('#in-' + f); if (inp && Number(inp.value) !== vals[f]) inp.value = vals[f]; });
      updateOutZone(svg, scn, vals.walkaway);
    };
    var hb = bindHandles(svg, scn, vals, constrain, function () { sync(); });
    var form = '<h3>' + esc(T('prepTitle')) + '</h3><p class="small">' + esc(T('prepHelp')) + '</p><div class="prep-fields">' + fields.map(function (f) {
      return '<label class="pf" data-link="' + f + '"><span class="pf-letter h-' + f + '">' + esc(T(f + 'Short')) + '</span> ' + esc(T(f + 'Long')) + '<input type="number" id="in-' + f + '" min="' + is.min + '" max="' + is.max + '" step="' + is.step + '" value="' + vals[f] + '"> ' + esc(is.unit) + '</label>';
    }).join('') + '</div><div class="row"><button type="button" class="btn primary" id="prepOk">' + esc(T('validatePrep')) + '</button>' + toolsHTML('A', s.prepFails) + '</div><div id="feedback" class="feedback" aria-live="polite"></div>';
    $('#action').innerHTML = form;
    fields.forEach(function (f) { $('#in-' + f).onchange = function () { hb.set(f, Number(this.value)); sync(); }; });
    sync();
    bindTools('A', function () { return scn.prepHint ? F(scn.prepHint) : null; }, function () { return s.prepFails; });
    $('#prepOk').onclick = function () {
      var r = E.checkPrep(scn, vals);
      if (r.order) return showFeedback({ kind: 'trap', html: '<p>' + esc(T('prepOrder')) + '</p>' });
      if (!r.ok) {
        s.prepFails++;
        var info = S.content.errors[r.errors[0]];
        showFeedback({ kind: 'trap', html: trapHTML(info) });
        refreshHint(s.prepFails);
        return;
      }
      s.prep = { anchor: vals.anchor, target: vals.target, walkaway: vals.walkaway };
      s.state = E.newState(S.content, scn, s.prep);
      var seq = (S.content.sequence || []).filter(function (x) { return x.prep === 'objectives'; })[0];
      if (seq) s.state.concepts.push({ name: seq.label, category: 'A' });
      s.phase = 'nego';
      var go = function () { renderNego(false); };
      if (S.settings.expert) return go();
      showFeedback({ kind: 'best', html: conceptHTML(seq ? seq.label : '', scn.prepFeedback ? F(scn.prepFeedback) : '') }, go);
    };
    setHash('#/play/' + scn.id + '/prep');
    Typer.say((scn.intro || []).map(function (l) { return { who: l.who, text: F(l.text) }; }));
  }

  function toolsHTML(cat, fails) {
    return '<button type="button" class="btn small ghostbtn" id="ruleBtn">📘 ' + esc(T('rule')) + '</button>' +
      (S.settings.expert ? '' : '<button type="button" class="btn small ghostbtn" id="hintBtn"' + (fails >= 3 ? '' : ' disabled title="' + esc(T('hintLocked')) + '"') + '>💡 ' + esc(T('hint')) + '</button>');
  }
  function bindTools(cat, hintText) {
    var rb = $('#ruleBtn'); if (rb) rb.onclick = function () { openRule(cat); };
    var hb = $('#hintBtn');
    if (hb) hb.onclick = function () { var h = hintText(); if (h) { var f = $('#hintBox'); if (!f) { $('#action').insertAdjacentHTML('beforeend', '<div class="hint" id="hintBox"></div>'); f = $('#hintBox'); } f.innerHTML = '💡 ' + esc(h); speak(h); } };
  }
  function refreshHint(fails) { var hb = $('#hintBtn'); if (hb && fails >= 3) { hb.disabled = false; hb.removeAttribute('title'); hb.classList.add('ready'); } }
  function trapHTML(info) {
    if (!info) return '';
    return '<p class="fb-title">⚠ ' + esc(info.title) + '</p><p><b>' + esc(T('whatWrong')) + ' :</b> ' + esc(F(info.message)) + '</p><p><b>' + esc(T('tryNext')) + ' :</b> ' + esc(F(info.tryNext)) + '</p><p class="small muted">' + esc(T('rewind')) + '</p>';
  }
  function conceptHTML(concept, feedback) {
    return (concept ? '<p><span class="muted">' + esc(T('thatIs')) + '</span> <b class="concept">' + esc(concept) + '</b></p>' : '') + (feedback ? '<p>' + esc(feedback) + '</p>' : '');
  }
  function showFeedback(o, onContinue) {
    var box = $('#feedback'); if (!box) return;
    box.className = 'feedback show ' + o.kind;
    box.innerHTML = o.html + (onContinue ? '<button type="button" class="btn primary" id="contBtn">' + esc(T('continue')) + ' →</button>' : '');
    var text = box.textContent;
    speak(text.replace(T('continue'), ''));
    if (onContinue) { var b = $('#contBtn'); b.onclick = onContinue; b.focus(); }
    box.scrollIntoView({ block: 'nearest', behavior: effectsOn() ? 'smooth' : 'auto' });
  }

  /* ----- negotiation ----- */
  function asideNego(reveal) {
    var s = S.session;
    return '<div class="panel"><div id="lineBox"></div></div><div class="panel" id="cadreBox"></div><div class="panel"><h4>' + esc(T('gauges')) + '</h4><div id="gaugeBox"></div></div><div class="panel"><h4>' + esc(T('categories')) + '</h4><div id="catBox"></div></div>' + dossierHTML(s.scn);
  }
  function drawLine(extraHandles, reveal) {
    var s = S.session;
    $('#lineBox').innerHTML = lineSVG({ scn: s.scn, prep: s.state.prep, showPrep: true, history: s.state.history, handles: extraHandles || [], reveal: reveal });
    updateOutZone($('#lineBox svg'), s.scn, s.state.prep.walkaway);
  }
  function drawSide(changed, nowCat) {
    var s = S.session;
    $('#gaugeBox').innerHTML = gaugesHTML(s.state.gauges, changed);
    $('#catBox').innerHTML = catMapHTML(nowCat, doneCats(s.state, s.scn));
    bindCatMap($('#catBox'));
  }

  function renderNego(resume) {
    var s = S.session, scn = s.scn;
    s.phase = 'nego';
    mount(layout('', asideNego(false)));
    bindTyperBar();
    drawLine();
    drawSide(null, null);
    // rebuild the conversation so far
    var past = (scn.intro || []).map(function (l) { return { who: l.who, text: F(l.text) }; });
    if (s.transcript && s.transcript.length) past = s.transcript.slice();
    s.transcript = past;
    $('#chat').innerHTML = past.map(function (m) { return msgHTML(scn, s.cast, m); }).join('');
    $('#chat').scrollTop = 1e9;
    enterStep();
  }
  function record(m) { S.session.transcript.push(m); }
  function sayAndRecord(items, cb) { items.forEach(record); Typer.say(items, cb); }

  function enterStep() {
    var s = S.session, scn = s.scn, st = s.state;
    var step = E.findStep(scn, st.step);
    if (!step) return finish();
    setHash('#/play/' + scn.id + '/' + step.id);
    var lines = (step.say || []).map(function (l) { return { who: l.who, text: F(l.text), cat: step.category }; });
    if (s.saidStep === step.id) lines = []; // already in the transcript (e.g. after a language change)
    s.saidStep = step.id;
    if (E.stepType(step) === 'end') { st.ended = true; return sayAndRecord(lines, function () { finish(); }); }
    $('#action').innerHTML = '';
    drawSide(null, step.category);
    renderCadre(step);
    sayAndRecord(lines, function () { renderAction(step); });
  }

  function renderCadre(step) {
    var box = $('#cadreBox'); if (!box) return;
    if (S.settings.expert) { box.hidden = true; return; }
    var s = S.session, scn = s.scn, is = scn.issue, v = V();
    var allowed = (step.allowed || []).map(function (x) { return E.fill(x, v); });
    var forbidden = (step.forbidden || []).map(function (x) { return E.fill(x, v); });
    if (E.stepType(step) === 'offer') {
      allowed.push(T('offerPossible', { w: num(s.state.prep.walkaway), unit: is.unit }));
      if (step.concession) allowed.push(T('offerTrade'));
      if (step.final) allowed.push(T('offerLeave'));
      forbidden.push(T('offerForbidWalk', { w: num(s.state.prep.walkaway), unit: is.unit }));
      if (s.state.prep.walkaway !== scn.mandate.limit) forbidden.push(T('offerForbidMandate', { m: num(scn.mandate.limit), unit: is.unit }));
    }
    box.hidden = !allowed.length && !forbidden.length;
    box.innerHTML = '<div class="cadre"><div><h4 class="ok">✓ ' + esc(T('possible')) + '</h4><ul>' + allowed.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></div>' +
      '<div data-link="mandate"><h4 class="no">⛔ ' + esc(T('forbidden')) + '</h4><ul>' + forbidden.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul></div></div>';
  }

  function counterpartKey(step) { var scn = S.session.scn; return step.speaker || scn.counterpart.speaker || scn.roles.them[0].key; }

  function renderAction(step) {
    var s = S.session, scn = s.scn;
    var ty = E.stepType(step);
    var fails = s.state.fails[step.id] || 0;
    var head = '<p class="prompt">' + esc(F(step.prompt || '')) + '</p>';
    var tools = '<div class="row tools">' + toolsHTML(step.category, fails) + '</div>';
    var fb = '<div id="feedback" class="feedback" aria-live="polite"></div>';
    if (ty === 'choice') {
      var idx = step.options.map(function (o, i) { return i; }).sort(function (a, b) { return hashStr(step.id + a) - hashStr(step.id + b); });
      $('#action').innerHTML = head + '<div class="options">' + idx.map(function (i) {
        return '<button type="button" class="opt" data-i="' + i + '">' + esc(F(step.options[i].text)) + '</button>';
      }).join('') + '</div>' + tools + fb;
      $$('.opt').forEach(function (b) { b.onclick = function () { onChoice(step, Number(b.getAttribute('data-i')), b); }; });
    } else {
      var is = scn.issue;
      var start = s.state.myLast != null ? s.state.myLast : s.state.prep.anchor;
      s.offerVal = { offer: start };
      var trades = step.concession ? '<label class="trade">' + esc(T('inExchange')) + ' <select id="tradeSel"><option value="">' + esc(T('nothing')) + '</option>' + (scn.trades || []).map(function (t) {
        return '<option value="' + esc(t.id) + '">' + esc(F(t.label)) + '</option>';
      }).join('') + '</select></label>' : '';
      $('#action').innerHTML = head + '<div class="offer-row"><label data-link="offer">' + esc(T('myOffer')) + ' <input type="number" id="offerIn" min="' + is.min + '" max="' + is.max + '" step="' + is.step + '" value="' + start + '"> ' + esc(is.unit) + '</label>' + trades +
        '<button type="button" class="btn primary" id="proposeBtn">' + esc(T('propose')) + '</button></div>' +
        (step.final ? '<p><button type="button" class="btn small ghostbtn" id="walkBtn">🚪 ' + esc(T('walkAway')) + '</button></p>' : '') + tools + fb;
      drawLine([{ key: 'offer', short: '€', label: T('myOffer'), value: start }]);
      var svg = $('#lineBox svg');
      var hb = bindHandles(svg, scn, s.offerVal, function (k, v) { return v; }, function (k, v) { $('#offerIn').value = v; });
      $('#offerIn').onchange = function () { hb.set('offer', Number(this.value)); };
      $('#proposeBtn').onclick = function () { onOffer(step); };
      var wb = $('#walkBtn'); if (wb) wb.onclick = function () { onWalk(); };
    }
    bindTools(step.category, function () { return step.hint ? F(step.hint) : null; });
    var first = $('#action .opt, #action #offerIn'); if (first && !('ontouchstart' in window)) first.focus({ preventScroll: true });
  }

  function onChoice(step, i, btn) {
    var s = S.session, scn = s.scn;
    if (Typer.busy()) Typer.flush();
    var opt = step.options[i];
    var r = E.choose(S.content, scn, s.state, i);
    var replyWho = E.replyWho(scn, step, opt);
    if (r.kind === 'trap') {
      btn.disabled = true; btn.classList.add('tried');
      Typer.say([{ who: 'me', text: F(opt.text), ghost: true, ghostLabel: '↺' }, { who: replyWho, text: F(opt.reply || ''), ghost: true }]);
      showFeedback({ kind: 'trap', html: trapHTML(r.info) + (opt.feedback ? '<p>' + esc(F(opt.feedback)) + '</p>' : '') });
      refreshHint(r.fails);
      return;
    }
    $$('.opt').forEach(function (b) { b.disabled = true; });
    var items = [{ who: 'me', text: F(opt.text), cat: step.category }];
    if (opt.reply) items.push({ who: replyWho, text: F(opt.reply), cat: step.category });
    drawSide(r.changed, step.category);
    lit('cat-' + step.category, true); setTimeout(function () { lit('cat-' + step.category, false); }, 1200);
    sayAndRecord(items, function () {
      if (S.settings.expert) return enterStep();
      showFeedback({ kind: r.kind, html: conceptHTML(r.concept, F(r.feedback || '')) }, enterStep);
    });
  }

  function offerLine(v, tradeId) {
    var scn = S.session.scn, t = tradeId ? E.tradeById(scn, tradeId) : null;
    return t ? T('offerLineTrade', { v: num(v), unit: scn.issue.unit, trade: F(t.label) }) : T('offerLine', { v: num(v), unit: scn.issue.unit });
  }

  function onOffer(step) {
    var s = S.session, scn = s.scn, cp = scn.counterpart;
    if (Typer.busy()) Typer.flush();
    var value = Number($('#offerIn').value);
    var trade = $('#tradeSel') ? $('#tradeSel').value : '';
    var r = E.makeOffer(S.content, scn, s.state, { value: value, trade: trade || null });
    var who = counterpartKey(step);
    if (r.kind === 'trap') {
      var items = [{ who: 'me', text: offerLine(r.value, trade), ghost: true, ghostLabel: '↺' }];
      if (r.info && r.info.reply) items.push({ who: r.error === 'beyond-mandate' ? 'narrator' : who, text: F(r.info.reply), ghost: true });
      Typer.say(items);
      showFeedback({ kind: 'trap', html: trapHTML(r.info) });
      refreshHint(r.fails);
      return;
    }
    var hi = s.state.history.length - (r.counter !== undefined ? 2 : 1);
    var mine = { who: 'me', text: offerLine(r.value, r.trade), hist: hi, cat: step.category };
    var resp;
    if (r.accepted) resp = { who: who, text: F(cp.acceptText || '{{deal}}', { deal: num(r.deal) }), cat: step.category };
    else if (r.refused) resp = { who: who, text: F(cp.refuseText || ''), cat: step.category };
    else resp = { who: who, text: F((r.firm ? (step.firmText || cp.firmText) : (step.counterText || cp.counterText)) || '{{value}}', { value: num(r.counter) }), hist: hi + 1, cat: step.category };
    $('#proposeBtn').disabled = true;
    drawLine([]);
    drawSide(r.changed, step.category);
    sayAndRecord([mine, resp], function () {
      if (r.refused) {
        showFeedback({ kind: 'ok', html: '<p>' + esc(T('refusedNote')) + '</p>' }, function () { renderAction(step); drawLine([{ key: 'offer', short: '€', label: T('myOffer'), value: s.state.myLast }]); });
        return;
      }
      if (S.settings.expert) return enterStep();
      showFeedback({ kind: 'best', html: conceptHTML(r.concept, F(r.feedback || '')) }, enterStep);
    });
  }

  function onWalk() {
    var s = S.session;
    s.walk = E.walkAway(S.content, s.scn, s.state);
    finish();
  }

  /* ----- end, celebration, next challenge ----- */
  function finish() {
    var s = S.session; s.phase = 'end'; s.state.ended = true;
    renderEnd();
  }
  function renderEnd() {
    var s = S.session, scn = s.scn, st = s.state, is = scn.issue, cp = scn.counterpart;
    setHash('#/play/' + scn.id + '/end');
    var outcome = '';
    var success = st.deal != null || (s.walk && !s.walk.dealWasPossible);
    if (st.deal != null) {
      outcome = '<p class="big">' + esc(T('dealAt', { v: num(st.deal), unit: is.unit })) + '</p>';
      var span = Math.abs(st.prep.walkaway - cp.reservation);
      if (span > 0) {
        var p = Math.round(100 * Math.abs(st.prep.walkaway - st.deal) / span);
        outcome += '<p data-link="zopa">' + esc(T('capture', { p: Math.max(0, Math.min(100, p)) })) + '</p>';
      }
    } else {
      outcome = '<p class="big">' + esc(T('noDeal')) + '</p><p>' + esc(s.walk && s.walk.dealWasPossible ? T('walkPossible', { r: num(cp.reservation), unit: is.unit }) : T('walkWise')) + '</p>';
    }
    outcome += '<p class="small" data-link="reservation">' + esc(T('zopaWas', { r: num(cp.reservation), w: num(st.prep.walkaway), unit: is.unit })) + '</p>';
    var stepsDone = {}, first = 0;
    st.log.forEach(function (l) { if (stepsDone[l.step] === undefined) { stepsDone[l.step] = l.firstTry; } });
    var total = Object.keys(stepsDone).length; Object.keys(stepsDone).forEach(function (k) { if (stepsDone[k]) first++; });
    var trapIds = []; st.traps.forEach(function (t) { if (trapIds.indexOf(t.error) < 0) trapIds.push(t.error); });
    var catLabel = function (id) { var c = (S.content.categories || []).filter(function (x) { return x.id === id; })[0]; return c ? c.id : ''; };
    var concepts = st.concepts.map(function (c) { return c.name; });
    var celeb = '';
    if (success && concepts.length) {
      var list = S.content.celebrations || ['{{concepts}}'];
      var k = Math.floor(Math.random() * list.length);
      if (list.length > 1 && k === S.lastCelebration) k = (k + 1) % list.length;
      S.lastCelebration = k;
      celeb = '<div class="celebrate" role="status"><span class="burst" aria-hidden="true">🎉</span> ' + esc(E.fill(list[k], { concepts: concepts.slice(-3).join(', ') })) + '</div>';
    }
    var idx = S.content.scenarios.indexOf(scn);
    var nextScn = S.content.scenarios[idx + 1];
    mount('<div class="crumb"><a href="#/">' + esc(T('home')) + '</a> › ' + esc(scn.title) + '</div>' + celeb +
      '<div class="layout end"><section class="chat-col"><div class="panel"><h2>' + esc(T('endTitle')) + '</h2>' + outcome +
      '<div class="row">' + (nextScn ? '<a class="btn primary" id="nextBtn" href="#/play/' + encodeURIComponent(nextScn.id) + '">' + esc(T('nextChallenge')) + ' : ' + esc(nextScn.title) + ' →</a>' : '<span class="muted">' + esc(T('allDone')) + '</span>') +
      '<a class="btn" href="#/replay/' + encodeURIComponent(scn.id) + '/1">▶ ' + esc(T('replay')) + '</a><button type="button" class="btn" id="againBtn">↺ ' + esc(T('again')) + '</button></div>' +
      '<p>' + esc(T('firstTry', { n: first, t: total })) + '</p>' +
      '<h3>' + esc(T('conceptsSeen')) + '</h3><ul class="concepts">' + st.concepts.map(function (c) { return '<li data-link="cat-' + esc(c.category || '') + '"><span class="catb">' + esc(catLabel(c.category)) + '</span> ' + esc(c.name) + '</li>'; }).join('') + '</ul>' +
      '<h3>' + esc(T('trapsSeen')) + '</h3>' + (trapIds.length ? '<ul>' + trapIds.map(function (id) { var e = S.content.errors[id]; return '<li>' + esc(e ? e.title : id) + '</li>'; }).join('') + '</ul>' : '<p>' + esc(T('noTraps')) + '</p>') +
      '</div></section><aside class="viz-col"><div class="panel"><div id="lineBox"></div></div><div class="panel"><h4>' + esc(T('gauges')) + '</h4>' + gaugesHTML(st.gauges) + '</div><div class="panel">' + catMapHTML(null, doneCats(st, scn)) + '</div></aside></div>');
    $('#lineBox').innerHTML = lineSVG({ scn: scn, prep: st.prep, showPrep: true, history: st.history, reveal: true });
    updateOutZone($('#lineBox svg'), scn, st.prep.walkaway);
    bindCatMap(document);
    $('#againBtn').onclick = function () { var c = s.cast, th = s.theme; S.session = { scn: scn, cast: c, theme: th, phase: 'prep', ready: true, prepFails: 0 }; renderPrep(); };
    var nb = $('#nextBtn'); if (nb) nb.focus({ preventScroll: true });
    if (celeb) { speak($('.celebrate').textContent); if (effectsOn()) confetti(); }
  }
  function confetti() {
    var box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 36; i++) { var p = document.createElement('i'); p.style.left = (Math.random() * 100) + '%'; p.style.animationDelay = (Math.random() * 0.4) + 's'; p.style.background = ['#2f6fed', '#f0a020', '#1aa179', '#d6336c', '#7048e8'][i % 5]; box.appendChild(p); }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 2200);
  }

  /* ----- deep link: open any step directly (earlier steps are played as the expert would) ----- */
  function jumpTo(stepId) {
    var s = S.session, scn = s.scn;
    if (!E.findStep(scn, stepId)) return renderPrep();
    var prep = E.expertPrep(scn);
    var st = E.newState(S.content, scn, prep);
    var guard = 0;
    while (st.step !== stepId && !st.ended && guard++ < 200) {
      var step = E.findStep(scn, st.step);
      if (E.stepType(step) === 'choice') { var bi = step.options.map(function (o) { return o.quality; }).indexOf('best'); E.choose(S.content, scn, st, bi); }
      else if (E.stepType(step) === 'offer') { var so = scn.solution.offers[step.id]; var r = E.makeOffer(S.content, scn, st, so); if (r.kind === 'trap' || r.kind === 'refused') break; }
      else break;
    }
    st.fails = {}; st.traps = [];
    s.prep = prep; s.state = st; s.phase = 'nego';
    s.transcript = (scn.intro || []).map(function (l) { return { who: l.who, text: varsFill(scn, s, l.text) }; });
    s.transcript.push({ who: 'narrator', text: T('ffNote') });
    s.saidStep = null;
    if (st.ended) return finish();
    renderNego(true);
  }
  function varsFill(scn, s, text) { return E.fill(text, varsFor(scn, s.cast, s.theme, s.state)); }

  /* ----- replay ----- */
  function stopReplay() { if (S.replay && S.replay.timer) { clearTimeout(S.replay.timer); S.replay.timer = null; S.replay.playing = false; } }
  function openReplay(sid, n) {
    var scn = findScenario(sid); if (!scn) return renderHome();
    var s = S.session && S.session.scn.id === sid ? S.session : null;
    var cast = s ? s.cast : null, theme = s ? s.theme : null;
    var built = E.buildReplay(S.content, scn, varsFor(scn, cast, theme, null), S.lang);
    var frames = built.frames;
    var pace = (S.replay && S.replay.pace) || 'normal';
    mount('<div class="crumb"><a href="#/">' + esc(T('home')) + '</a> › ' + esc(scn.title) + '</div>' +
      '<h2>' + esc(T('replayTitle')) + ' — ' + esc(scn.title) + '</h2><p class="small muted">' + esc(T('replayHelp')) + '</p>' +
      '<div class="layout"><section class="chat-col"><ol class="timeline" id="timeline">' + frames.map(function (f, i) {
        return '<li><a href="#/replay/' + encodeURIComponent(sid) + '/' + (i + 1) + '" data-i="' + i + '" title="' + esc(f.stageLabel) + '">' + f.stage + '</a></li>';
      }).join('') + '</ol>' +
      '<div class="replay-ctrl row"><button type="button" class="btn small" id="rFirst">⏮ ' + esc(T('first')) + '</button><button type="button" class="btn small" id="rPrev">◀ ' + esc(T('prev')) + '</button><button type="button" class="btn small primary" id="rPlay">▶ ' + esc(T('play')) + '</button><button type="button" class="btn small" id="rNext">' + esc(T('next')) + ' ▶</button><button type="button" class="btn small" id="rAll">☰ ' + esc(T('showAll')) + '</button>' +
      '<label class="small">' + esc(T('pace')) + ' <select id="rPace"><option value="slow">' + esc(T('slow')) + '</option><option value="normal">' + esc(T('normal')) + '</option><option value="fast">' + esc(T('fast')) + '</option></select></label><span class="small muted" id="rPos"></span></div>' +
      '<div class="panel replay-card" id="frame" aria-live="polite"></div><div id="allFrames" hidden></div>' +
      '<p class="row"><a class="btn" href="#/play/' + encodeURIComponent(sid) + '">' + esc(T('playScenario')) + '</a></p></section>' +
      '<aside class="viz-col"><div class="panel"><div id="lineBox"></div></div><div class="panel"><h4>' + esc(T('gauges')) + '</h4><div id="gaugeBox"></div></div><div class="panel"><div id="catBox"></div></div></aside></div>');
    S.replay = { sid: sid, scn: scn, frames: frames, i: Math.max(0, Math.min(frames.length - 1, (n || 1) - 1)), playing: false, timer: null, pace: pace, cast: cast };
    $('#rPace').value = pace;
    $('#rPace').onchange = function () { S.replay.pace = this.value; };
    $('#rFirst').onclick = function () { showFrame(0); };
    $('#rPrev').onclick = function () { showFrame(S.replay.i - 1); };
    $('#rNext').onclick = function () { showFrame(S.replay.i + 1); };
    $('#rPlay').onclick = function () { togglePlay(); };
    $('#rAll').onclick = function () { stopReplay(); syncPlay(); var a = $('#allFrames'); a.hidden = !a.hidden; if (!a.hidden) a.innerHTML = frames.map(function (f, i) { return '<div class="panel replay-card">' + frameHTML(f, i) + '</div>'; }).join(''); };
    $$('#timeline a').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); showFrame(Number(a.getAttribute('data-i'))); }; });
    showFrame(S.replay.i);
  }
  function frameHTML(f, i) {
    var R = S.replay;
    var cat = (S.content.categories || []).filter(function (c) { return c.id === f.category; })[0];
    return '<p class="stage-badge">' + esc(T('stage', { n: f.stage })) + ' · ' + esc(f.stageLabel) + (cat ? ' <span class="catb" data-link="cat-' + esc(cat.id) + '">' + esc(cat.id + ' ' + cat.label) + '</span>' : '') + '</p>' +
      (f.title ? '<p class="prompt">' + esc(f.title) + '</p>' : '') +
      '<div class="chat mini">' + (f.lines || []).map(function (l) { return msgHTML(R.scn, R.cast, { who: l.who, text: l.text, cat: f.category }); }).join('') + '</div>' +
      '<p class="explain">' + esc(f.explain) + '</p>' + (f.concept ? '<p><span class="muted">' + esc(T('concept')) + ' :</span> <b class="concept">' + esc(f.concept) + '</b></p>' : '');
  }
  function showFrame(i) {
    var R = S.replay; if (!R) return;
    i = Math.max(0, Math.min(R.frames.length - 1, i));
    R.i = i;
    var f = R.frames[i];
    $('#frame').innerHTML = frameHTML(f, i);
    $('#rPos').textContent = T('stepOf', { n: i + 1, t: R.frames.length });
    $$('#timeline a').forEach(function (a, k) { a.classList.toggle('cur', k === i); a.classList.toggle('seen', k < i); a.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    var focus = f.focus;
    $('#lineBox').innerHTML = lineSVG({ scn: R.scn, prep: f.prep || { walkaway: E.expertPrep(R.scn).walkaway }, showPrep: !!f.prep, history: f.history, reveal: focus !== 'mandate' });
    updateOutZone($('#lineBox svg'), R.scn, f.prep ? f.prep.walkaway : null);
    if (focus) lit(focus === 'objectives' ? 'anchor' : focus, true);
    if (focus === 'objectives') { lit('target', true); lit('walkaway', true); }
    if (focus === 'batna') lit('batnaThem', true);
    $('#gaugeBox').innerHTML = gaugesHTML(f.gauges);
    $('#catBox').innerHTML = catMapHTML(f.category, null);
    bindCatMap($('#catBox'));
    setHash('#/replay/' + encodeURIComponent(R.sid) + '/' + (i + 1));
    hush(); speak((f.lines || []).map(function (l) { return l.text; }).join(' ') + ' ' + f.explain);
    if (R.playing) {
      clearTimeout(R.timer);
      if (i >= R.frames.length - 1) { R.playing = false; syncPlay(); return; }
      var d = { slow: 11000, normal: 7000, fast: 4000 }[R.pace] || 7000;
      R.timer = setTimeout(function () { showFrame(R.i + 1); }, d);
    }
  }
  function togglePlay() { var R = S.replay; R.playing = !R.playing; if (!R.playing) { clearTimeout(R.timer); R.timer = null; } else if (R.i >= R.frames.length - 1) R.i = -1; syncPlay(); if (R.playing) showFrame(R.i + 1); }
  function syncPlay() { var b = $('#rPlay'); if (b && S.replay) b.textContent = S.replay.playing ? '⏸ ' + T('pause') : '▶ ' + T('play'); }

  /* ---------------- settings, chrome ---------------- */
  function showErrors(list) {
    var d = $('#msgDialog');
    $('#msgTitle').textContent = T('contentErrors');
    $('#msgBody').innerHTML = '<ul>' + list.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>';
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
  function toast(t) { var el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(el._t); el._t = setTimeout(function () { el.hidden = true; }, 3500); }
  function chrome() {
    document.documentElement.lang = S.lang;
    $$('[data-i18n]').forEach(function (el) { el.textContent = T(el.getAttribute('data-i18n')); });
    $('#langSel').value = S.lang;
    $('#setTts').checked = S.settings.tts;
    $('#setFx').checked = S.settings.effects;
    $('#setExpert').checked = S.settings.expert;
    $('#version').textContent = 'v' + VERSION;
    document.body.classList.toggle('no-fx', !effectsOn());
    fillVoices();
  }
  function fillVoices() {
    var sel = $('#setVoice'); if (!sel) return;
    var vs = voices();
    sel.innerHTML = '<option value="">' + esc(T('voiceDefault')) + '</option>' + vs.map(function (v) { return '<option' + (v.name === S.settings.voice ? ' selected' : '') + '>' + esc(v.name) + '</option>'; }).join('');
    sel.disabled = !S.settings.tts;
  }
  function saveSettings() { save('nego.settings', S.settings); chrome(); }

  function bindChrome() {
    $('#langSel').onchange = function () {
      S.lang = this.value; localStorage.setItem('nego.lang', S.lang);
      var after = function () { chrome(); route(); };
      if (S.source === 'example') loadExample().then(after, after); else after();
    };
    $('#setTts').onchange = function () { S.settings.tts = this.checked; if (!this.checked) hush(); saveSettings(); };
    $('#setVoice').onchange = function () { S.settings.voice = this.value; saveSettings(); speak(T('appName')); };
    $('#setFx').onchange = function () { S.settings.effects = this.checked; saveSettings(); };
    $('#setExpert').onchange = function () { S.settings.expert = this.checked; saveSettings(); };
    $('#fileIn').onchange = function () {
      var f = this.files[0]; if (!f) return;
      f.text().then(function (t) {
        var c; try { c = JSON.parse(t); } catch (e) { return showErrors([e.message]); }
        if (useContent(c, 'custom')) { localStorage.setItem('nego.custom', t); S.session = null; toast(T('contentLoaded', { t: c.title })); renderHome(); }
      });
      this.value = '';
    };
    $('#resetContent').onclick = function () { localStorage.removeItem('nego.custom'); history.replaceState(null, '', location.pathname + '#/'); S.session = null; loadExample().then(function () { renderHome(); }); };
    $('#shareBtn').onclick = function () {
      var base = location.origin + location.pathname;
      var p = (S.source === 'example' || S.source === 'src') ? Promise.resolve(location.search) : encodeShare(JSON.stringify(S.content)).then(function (c) { return '?c=' + c; });
      p.then(function (q) {
        var url = base + q + location.hash;
        (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { toast(T('shared')); }, function () { window.prompt(T('shareFail'), url); });
      });
    };
    $('#settingsBtn').onclick = function () { var p = $('#settingsPanel'); p.hidden = !p.hidden; this.setAttribute('aria-expanded', String(!p.hidden)); };
    $$('dialog .close').forEach(function (b) { b.onclick = function () { b.closest('dialog').close(); }; });
    if (window.speechSynthesis) speechSynthesis.onvoiceschanged = fillVoices;
    window.addEventListener('hashchange', route);
  }

  function route() {
    if (!S.content) return;
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/').map(function (x) { return decodeURIComponent(x); });
    if (parts[0] === 'play' && parts[1]) return openPlay(parts[1], parts[2]);
    if (parts[0] === 'replay' && parts[1]) {
      if (S.replay && S.replay.sid === parts[1] && $('#frame')) return showFrame((parseInt(parts[2], 10) || 1) - 1);
      return openReplay(parts[1], parseInt(parts[2], 10) || 1);
    }
    renderHome();
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindChrome();
    chrome();
    $('#app').innerHTML = '<p class="center muted">' + esc(T('loading')) + '</p>';
    loadContent().then(function () { chrome(); route(); }, function () { $('#app').innerHTML = '<div class="panel feedback show trap"><p>' + esc(T('loadError')) + '</p></div>'; });
  });

  // exposed for automated checks
  window.NegoApp = { state: S, route: route };
})();
