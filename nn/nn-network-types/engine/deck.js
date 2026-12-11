/* ===========================================================
   Deck engine — presentation engine (no dependencies, works from file://)
   Authoring: docs/AUTHORING.md · Look: docs/DESIGN-SYSTEM.md

   A page loads:  engine/icons.js → engine/deck.js → engine/diagram.js → engine/chart.js
                  → engine/ui.js → engine/templates.js → its own slide files → Deck.start()
   =========================================================== */
(function () {
  'use strict';
  const D = window.Deck = { chapters: [], slides: [], cfg: {}, terms: [] };
  let curChapter = null;

  /* ---------------- configuration and registry ---------------- */
  /** Deck.config({ course, session, title, unit, storageKey, sessions:[{id,label,href}], minutes }) */
  D.config = (c) => { Object.assign(D.cfg, c); };
  /** Deck.glossary([{ term, def, where, example, aka:[...] }]) — may be called more than once */
  D.glossary = (list) => { D.terms.push(...list); D._index = null; };
  D.chapter = (c) => { c.slides = []; c.num = c.num != null ? c.num : D.chapters.length + 1; c.id = c.id || 'ch' + c.num; D.chapters.push(c); curChapter = c; return c; };
  D.slide = (s) => {
    if (!curChapter) D.chapter({ title: D.cfg.session || 'Slides' });
    s.chapter = curChapter;
    s.title = s.title || curChapter.title;
    curChapter.slides.push(s);
    s.id = s.id || `${curChapter.id}-${String(curChapter.slides.length).padStart(2, '0')}`;
    s.state = s.state || {};
    D.slides.push(s);
    return s;
  };

  const W = 1600, H = 900, MAX_MOUNTED = 12;
  const pad = (n) => String(n).padStart(2, '0');
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  D.esc = esc;
  const q = new URLSearchParams(location.search);
  const reduced = q.has('reduced') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  D.reducedMotion = reduced;
  const key = (k) => (D.cfg.storageKey || 'nn-deck:' + location.pathname) + ':' + k;
  const store = { get(k, d) { try { const v = localStorage.getItem(key(k)); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(key(k), JSON.stringify(v)); } catch (e) { /* storage blocked */ } } };

  let idx = 0, step = 0, stage, footer, progress, chprogress, notesbar, gotoBox, notesWin = null, digits = '';
  const overlays = {};
  const mountedOrder = [];
  D.chapLabel = (c) => `${D.cfg.unit || 'Chapter'} ${c.num}`;

  /* ---------------- timing: notes.time ("2 min", "30 s", "1.5 h") → plan per slide ---------------- */
  const minutes = (t) => { const m = /([\d.]+)\s*(h|min|m|s)/i.exec(t || ''); if (!m) return 0; const v = +m[1], u = m[2].toLowerCase(); return u === 'h' ? v * 60 : u === 's' ? v / 60 : v; };
  D.minutes = minutes;
  D.planAt = (i) => D.slides.slice(0, i).reduce((a, s) => a + minutes(s.notes && s.notes.time), 0);
  D.planTotal = () => D.planAt(D.slides.length);

  /* ---------------- per-slide context: owns listeners, timers, hooks ---------------- */
  const live = { listeners: 0, timers: 0, contexts: 0 };
  function makeCtx(s) {
    const offs = [], timers = new Set(), hooks = { enter: [], leave: [], step: [], destroy: [] };
    live.contexts++;
    const ctx = {
      slide: s, state: s.state, reducedMotion: reduced,
      get print() { return document.documentElement.classList.contains('print'); },
      get step() { return s === D.slides[idx] ? step : 0; },
      on(target, ev, fn, opt) { target.addEventListener(ev, fn, opt); live.listeners++; offs.push(() => { target.removeEventListener(ev, fn, opt); live.listeners--; }); return fn; },
      after(ms, fn) { const t = setTimeout(() => { if (timers.delete(t)) live.timers--; fn(); }, ms); timers.add(t); live.timers++; return t; },
      every(ms, fn) { const t = setInterval(fn, ms); timers.add(t); live.timers++; return t; },
      clear(t) { clearTimeout(t); clearInterval(t); if (timers.delete(t)) live.timers--; },
      clearTimers() { timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); live.timers -= timers.size; timers.clear(); },
      onEnter: (f) => hooks.enter.push(f), onLeave: (f) => hooks.leave.push(f),
      onStep: (f) => hooks.step.push(f), onDestroy: (f) => hooks.destroy.push(f),
      _hooks: hooks,
      _destroy() { hooks.destroy.forEach((f) => f()); ctx.clearTimers(); offs.forEach((f) => f()); offs.length = 0; live.contexts--; },
    };
    return ctx;
  }

  /* ---------------- lazy mounting ---------------- */
  function headerHtml(s) {
    if (s.layout) return '';
    // Nothing above the title: the footer already shows where you are.
    return `<h2>${s.title}</h2>${s.subtitle ? `<p class="subtitle">${s.subtitle}</p>` : ''}`;
  }
  function mount(s) {
    if (s.el) return s;
    const i = D.slides.indexOf(s);
    const sec = el('section', 'slide' + (s.layout ? ' layout-' + s.layout : ''));
    sec.dataset.i = i; sec.dataset.id = s.id; if (s.type) sec.dataset.type = s.type;
    sec.innerHTML = headerHtml(s) + `<div class="body${s.valign === 'center' ? ' vcenter' : ''}${s.bodyClass ? ' ' + s.bodyClass : ''}">${typeof s.html === 'function' ? s.html(s) : (s.html || '')}</div>` +
      `<div class="print-footer"><span>${esc(D.cfg.course || '')}${D.cfg.session ? ' · ' + esc(D.cfg.session) : ''} — ${D.chapLabel(s.chapter)} ${esc(s.chapter.title)}</span><span>${i + 1} / ${D.slides.length}</span></div>`;
    stage.insertBefore(sec, footer);
    s.el = sec;
    const ctx = s.ctx = makeCtx(s);
    let ret = {};
    try { ret = (s.mount && s.mount(sec.querySelector('.body'), ctx)) || {}; } catch (err) { console.error('mount failed:', s.id, err); }
    if (ret.step) ctx.onStep(ret.step);
    if (ret.enter) ctx.onEnter(ret.enter);
    if (ret.leave) ctx.onLeave(ret.leave);
    if (ret.destroy) ctx.onDestroy(ret.destroy);
    if (window.renderMathInElement && D.KATEX_OPTS) renderMathInElement(sec, D.KATEX_OPTS);   // optional, only if a page loads KaTeX
    sec.querySelectorAll('[data-step]').forEach((e) => e.classList.add('frag'));
    const all = [...sec.querySelectorAll('[data-step],[data-dim],[data-hl]')].map((e) => Math.max(+e.dataset.step || 0, +e.dataset.dim || 0, +e.dataset.hl || 0));
    s.nsteps = s.steps != null ? s.steps : Math.max(0, ...all);
    sec.querySelectorAll('.term-g[data-term]').forEach((t) => ctx.on(t, 'click', () => openGlossary(t.dataset.term)));
    pauseSvg(s, true);
    mountedOrder.push(s);
    trimMounted();
    return s;
  }
  function unmount(s) {
    if (!s.el) return;
    s.ctx && s.ctx._destroy();
    s.el.remove(); s.el = null; s.ctx = null;
    const k = mountedOrder.indexOf(s); if (k >= 0) mountedOrder.splice(k, 1);
  }
  function trimMounted() {
    if (document.documentElement.classList.contains('print')) return;
    while (mountedOrder.length > MAX_MOUNTED) {
      const victim = mountedOrder.find((s) => s !== D.slides[idx]);
      if (!victim) break;
      unmount(victim);
    }
  }
  function pauseSvg(s, paused) {
    if (!s.el) return;
    s.el.querySelectorAll('svg').forEach((svg) => { if (svg.pauseAnimations) { if (paused || reduced) svg.pauseAnimations(); else svg.unpauseAnimations(); } });
  }
  D.mounted = () => mountedOrder.map((s) => s.id);
  D._stats = () => Object.assign({ mounted: mountedOrder.length, domNodes: document.getElementsByTagName('*').length }, live);

  /* ---------------- navigation ---------------- */
  function applyStep(s) {
    s.el.querySelectorAll('[data-step]').forEach((e) => {
      const n = +e.dataset.step, u = e.dataset.until;
      const on = step >= n && (u == null || step < +u);
      e.classList.toggle('on', on);
      if (e.tagName !== 'g' && e.tagName !== 'path') e.inert = !on;
    });
    s.el.querySelectorAll('[data-dim]').forEach((e) => e.classList.toggle('dim', step >= +e.dataset.dim && (e.dataset.dimUntil == null || step < +e.dataset.dimUntil)));
    s.el.querySelectorAll('[data-hl]').forEach((e) => e.classList.toggle('hl-on', step >= +e.dataset.hl && (e.dataset.hlUntil == null || step < +e.dataset.hlUntil)));
    s.ctx._hooks.step.forEach((f) => f(step));
  }
  function leave(s) {
    if (!s || !s.el) return;
    s.ctx._hooks.leave.forEach((f) => f());
    s.ctx.clearTimers();
    pauseSvg(s, true);
    s.el.classList.remove('active');
  }
  function show(i, st) {
    i = Math.max(0, Math.min(D.slides.length - 1, i | 0));
    const s = D.slides[i];
    const prev = D.slides[idx];
    const entering = i !== idx || !(s.el && s.el.classList.contains('active'));
    if (entering) {
      if (prev && prev !== s) leave(prev);
      if (s.resetOnEnter && s.el) { s.state = {}; unmount(s); }
      idx = i;
      mount(s);
      const k = mountedOrder.indexOf(s); mountedOrder.splice(k, 1); mountedOrder.push(s);
      s.el.classList.add('active');
      pauseSvg(s, false);
      s.ctx._hooks.enter.forEach((f) => f());
      if (D.slides[i + 1]) mount(D.slides[i + 1]);
      if (D.slides[i - 1]) mount(D.slides[i - 1]);
    }
    step = Math.max(0, Math.min(st, s.nsteps));
    applyStep(s);
    chrome();
    store.set('pos', { id: s.id, s: step });
  }
  const next = () => { const s = D.slides[idx]; if (step < s.nsteps) show(idx, step + 1); else if (idx < D.slides.length - 1) show(idx + 1, 0); };
  const prev = () => { if (step > 0) show(idx, step - 1); else if (idx > 0) { const p = mount(D.slides[idx - 1]); show(idx - 1, p.nsteps); } };
  D.go = show; D.next = next; D.prev = prev;
  D.pos = () => ({ index: idx, step, id: D.slides[idx].id, nsteps: D.slides[idx].nsteps });
  D.resetSlide = (i = idx) => { const s = D.slides[i]; s.state = {}; const wasActive = i === idx; if (s.el) { leave(s); unmount(s); } if (wasActive) { idx = -1; show(i, 0); } };
  D.indexOf = (id) => D.slides.findIndex((s) => s.id === id);
  D.parseHash = (h) => {
    let m = /^#\/([a-z][\w-]*)(?:\/(\d+))?$/i.exec(h || '');
    if (m) { const i = D.indexOf(m[1]); return i < 0 ? null : { i, s: m[2] ? +m[2] : 0 }; }
    m = /^#\/?(\d+)(?:\.(\d+))?$/.exec(h || '');
    return m ? { i: +m[1] - 1, s: m[2] ? +m[2] : 0 } : null;
  };
  const frac = (i, st, n, total) => { if (total <= 1) return 1; return Math.min(1, Math.max(0, (i + (n ? st / n : 1)) / total)); };

  function chrome() {
    const s = D.slides[idx], c = s.chapter;
    const inCh = c.slides.indexOf(s);
    const dots = s.nsteps ? `<span class="stepdots">${Array.from({ length: s.nsteps }, (_, k) => `<i class="${k < step ? 'on' : ''}"></i>`).join('')}</span>` : '';
    footer.querySelector('.where').innerHTML = `${D.cfg.session ? esc(D.cfg.session) + ' · ' : ''}${D.chapLabel(c)} · ${esc(c.title)} &nbsp;·&nbsp; slide ${inCh + 1} of ${c.slides.length}${dots}<span class="timer"></span>`;
    footer.querySelector('.count').textContent = `${idx + 1} / ${D.slides.length}`;
    progress.style.width = (100 * frac(idx, step, s.nsteps, D.slides.length)) + '%';
    chprogress.style.width = (100 * frac(inCh, step, s.nsteps, c.slides.length)) + '%';
    history.replaceState(null, '', location.pathname + location.search + '#/' + s.id + (step ? '/' + step : ''));
    notesbar.innerHTML = `<div class="label">Speaker notes · ${esc(stripTags(s.title))}</div>${notesHtml(s)}`;
    tick();
    updateNotesWin();
    if (overlays.menu.classList.contains('open')) buildMenu();
  }
  const stripTags = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

  /* ---------------- session clock (T): elapsed vs. the plan at this slide ---------------- */
  const clock = { running: false, start: 0, acc: 0 };
  const elapsedMin = () => (clock.acc + (clock.running ? Date.now() - clock.start : 0)) / 60000;
  const mmss = (m) => pad(Math.floor(m)) + ':' + pad(Math.floor((m * 60) % 60));
  function toggleClock() { if (clock.running) { clock.acc += Date.now() - clock.start; clock.running = false; } else { clock.start = Date.now(); clock.running = true; } tick(); }
  function tick() {
    const t = footer && footer.querySelector('.timer'); if (!t) return;
    if (!clock.running && !clock.acc) { t.textContent = ''; return; }
    const e = elapsedMin(), plan = D.planAt(idx);
    t.textContent = ` · ${mmss(e)} (plan ${Math.round(plan)} min)${clock.running ? '' : ' ‖'}`;
    t.classList.toggle('over', e - plan > 5);
  }
  setInterval(tick, 1000);
  D.clock = () => ({ running: clock.running, elapsed: elapsedMin(), plan: D.planAt(idx) });

  /* ---------------- speaker notes ---------------- */
  const NOTE_FIELDS = [
    ['time', 'Time'], ['objective', 'Objective'], ['say', 'Say'], ['explain', 'Explain'], ['internals', 'Under the hood'], ['demo', 'Demo'],
    ['ask', 'Ask'], ['expect', 'Expected answer'], ['misconception', 'Misconception'], ['action', 'Trainer action'], ['next', 'Transition'],
  ];
  function notesHtml(s) {
    const n = s.notes;
    if (!n) return '<i>No notes.</i>';
    if (typeof n === 'string') return n;
    const obj = Object.assign({ objective: s.objective }, n);
    return NOTE_FIELDS.filter(([k]) => obj[k]).map(([k, label]) => {
      const v = Array.isArray(obj[k]) ? '<ol>' + obj[k].map((x) => `<li>${x}</li>`).join('') + '</ol>' : obj[k];
      return `<div class="notes-sec"><b class="k">${label}</b> ${v}</div>`;
    }).join('');
  }
  D.notesHtml = notesHtml;

  function openNotes() {
    if (notesWin && !notesWin.closed) { notesWin.focus(); return; }
    notesWin = window.open('', 'nn-speaker', 'width=1180,height=800');
    if (!notesWin) { notesbar.classList.add('open'); return; }
    const d = notesWin.document;
    d.open();
    d.write(`<!DOCTYPE html><html><head><title>Speaker notes</title><style>
      body{margin:0;font-family:Inter,"Segoe UI",Arial,sans-serif;background:#fff;color:#2B2F36;display:grid;grid-template-rows:auto 1fr auto;height:100vh}
      header{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:14px 28px;border-bottom:2px solid #14213D;font-size:19px}
      #timer{font-family:Menlo,monospace;font-size:30px;color:#14213D;cursor:pointer} #timer.over{color:#C81E1E}
      main{padding:20px 32px;overflow:auto;font-size:22px;line-height:1.5}
      .t{font-size:14px;letter-spacing:.14em;text-transform:uppercase;color:#4B5563;font-weight:700}
      h1{font-size:30px;margin:6px 0 16px;color:#14213D}
      .notes-sec{margin-bottom:10px} b.k{display:inline-block;min-width:170px;color:#14213D;font-size:14px;letter-spacing:.08em;text-transform:uppercase}
      footer{padding:12px 28px;border-top:1px solid #E3E6EB;font-size:18px;color:#4B5563}
      ol{margin:4px 0 4px 20px;padding-left:20px}
    </style></head><body><header><span id="pos"></span><span id="step"></span><span id="timer" title="Click to start or pause the session clock (also T)">--:--</span></header>
    <main><div class="t" id="ch"></div><h1 id="title"></h1><div id="notes"></div></main>
    <footer>Next: <span id="next"></span></footer></body></html>`);
    d.close();
    d.getElementById('timer').onclick = toggleClock;
    d.addEventListener('keydown', onKey);
    updateNotesWin();
  }
  D.openNotes = openNotes;
  function updateNotesWin() {
    if (!notesWin || notesWin.closed) return;
    const d = notesWin.document, s = D.slides[idx], nx = D.slides[idx + 1];
    const set = (id, h) => { const e = d.getElementById(id); if (e) e.innerHTML = h; };
    set('pos', `Slide ${idx + 1} / ${D.slides.length}`);
    set('step', s.nsteps ? `Step ${step} / ${s.nsteps}` : '');
    set('ch', `${D.chapLabel(s.chapter)} — ${esc(s.chapter.title)}`);
    set('title', s.title || '');
    set('notes', notesHtml(s));
    set('next', nx ? stripTags(nx.title) : '— end —');
  }
  setInterval(() => {
    if (!notesWin || notesWin.closed) return;
    const e = notesWin.document.getElementById('timer'); if (!e) return;
    const m = elapsedMin(), plan = D.planAt(idx);
    e.textContent = clock.running || clock.acc ? `${mmss(m)} · plan ${Math.round(plan)} min` : 'start clock';
    e.classList.toggle('over', m - plan > 5);
  }, 1000);

  /* ---------------- overlays: menu, overview, glossary, search, help ---------------- */
  function overlay(id, html) { const o = el('div', 'overlay'); o.id = id; o.innerHTML = html || ''; stage.appendChild(o); overlays[id] = o; return o; }
  function closeOverlays() { Object.values(overlays).forEach((o) => o.classList.remove('open')); gotoBox.classList.remove('open'); digits = ''; }
  function toggle(id) {
    const o = overlays[id]; const open = !o.classList.contains('open'); closeOverlays();
    if (!open) return;
    if (id === 'menu') buildMenu(); if (id === 'overview') buildOverview(); if (id === 'glossary') buildGlossary('');
    o.classList.add('open');
    const inp = o.querySelector('input[type=text]'); if (inp) { inp.value = ''; if (id === 'search') runSearch(''); setTimeout(() => inp.focus(), 0); }
  }
  D.toggle = toggle;

  function buildMenu() {
    const o = overlays.menu, cur = D.slides[idx].chapter;
    const total = Math.round(D.planTotal());
    let h = `<button class="btn close" data-a="close">Close (Esc)</button><h3>${esc(D.cfg.session || D.cfg.course || 'Contents')}</h3>
      <div class="tools"><button class="btn" data-a="search">Search ( / )</button><button class="btn" data-a="overview">Slide overview (O)</button>
      <button class="btn" data-a="glossary">Glossary (G)</button><button class="btn" data-a="resetall">Reset all interactives</button>
      <span class="label" style="margin:0 0 0 18px">Export PDF</span><a class="btn" target="_blank" href="?print">Slides</a><a class="btn" target="_blank" href="?print=notes">Trainer notes</a></div>`;
    if (D.cfg.sessions && D.cfg.sessions.length) {
      h += `<h4>Sessions</h4><div class="links">${D.cfg.sessions.map((x) => `<a href="${esc(x.href)}" class="${x.id === D.cfg.sessionId ? 'cur' : ''}">${esc(x.label)}</a>`).join('')}</div>`;
    }
    h += `<h4>Chapters${total ? ` · planned ${total} min` : ''}</h4>`;
    D.chapters.forEach((c) => {
      if (!c.slides.length) return;
      const first = D.slides.indexOf(c.slides[0]);
      const m = Math.round(c.slides.reduce((a, s) => a + minutes(s.notes && s.notes.time), 0));
      h += `<div class="chap ${c === cur ? 'cur' : ''}" data-go="${first}"><span class="n">${pad(c.num)}</span><span>${esc(c.title)}</span><span class="st">${c.slides.length} slides${m ? ' · ' + m + ' min' : ''}</span></div>`;
    });
    o.innerHTML = h;
  }
  function buildOverview() {
    const o = overlays.overview;
    let h = '<button class="btn close" data-a="close">Close (Esc)</button><h3>Slide overview</h3><div class="grid">';
    let lastC = null;
    D.slides.forEach((s, i) => {
      if (s.chapter !== lastC) { h += `<div class="ch">${D.chapLabel(s.chapter)} — ${esc(s.chapter.title)}</div>`; lastC = s.chapter; }
      h += `<div class="tile ${i === idx ? 'cur' : ''}" data-go="${i}"><div class="n">${i + 1}</div><div class="t">${esc(stripTags(s.title))}</div><div class="ty">${esc(s.type || '')}</div></div>`;
    });
    o.innerHTML = h + '</div>';
    setTimeout(() => { const c = o.querySelector('.tile.cur'); if (c) c.scrollIntoView({ block: 'center' }); }, 0);
  }
  /* glossary: filterable; terms tied to the current chapter (where === chapter id or title) are marked */
  function buildGlossary(filter) {
    const o = overlays.glossary;
    if (!o.querySelector('input')) {
      o.innerHTML = `<button class="btn close" data-a="close">Close (Esc)</button><h3>Glossary</h3><input type="text" placeholder="Filter terms…" aria-label="Filter glossary"><table></table>`;
      o.querySelector('input').addEventListener('input', (e) => buildGlossary(e.target.value));
    }
    const cur = D.slides[idx].chapter, f = (filter || '').trim().toLowerCase();
    const rows = D.terms.slice().sort((a, b) => a.term.localeCompare(b.term)).filter((t) => !f || (t.term + ' ' + t.def + ' ' + (t.aka || []).join(' ')).toLowerCase().includes(f));
    o.querySelector('table').innerHTML = rows.map((t) => {
      const here = t.where && (t.where === cur.id || t.where === cur.title || String(t.where) === String(cur.num));
      return `<tr class="${here ? 'here' : ''}" data-term="${esc(t.term)}"><td>${esc(t.term)}</td><td>${t.def}${t.example ? `<span class="ex">e.g. ${t.example}</span>` : ''}</td><td class="where">${esc(t.whereLabel || t.where || '')}</td></tr>`;
    }).join('') || '<tr><td colspan="3" class="muted">No matching terms.</td></tr>';
  }
  function openGlossary(term) { closeOverlays(); overlays.glossary.classList.add('open'); buildGlossary(term); const i = overlays.glossary.querySelector('input'); if (i) i.value = term; }
  D.openGlossary = openGlossary;
  D.term = (name) => { const t = D.terms.find((x) => x.term.toLowerCase() === String(name).toLowerCase()); return t ? t.def : null; };

  function searchIndex() {
    if (D._index) return D._index;
    const items = [];
    D.slides.forEach((s, i) => items.push({ kind: 'Slide ' + (i + 1), text: stripTags(s.title), extra: [s.chapter.title, s.type, ...(s.concepts || [])].join(' '), go: i }));
    D.chapters.forEach((c) => c.slides.length && items.push({ kind: D.chapLabel(c), text: c.title, extra: '', go: D.slides.indexOf(c.slides[0]) }));
    D.terms.forEach((t) => items.push({ kind: 'Glossary', text: t.term, extra: stripTags(t.def) + ' ' + (t.aka || []).join(' '), gloss: t.term }));
    return (D._index = items);
  }
  function runSearch(qs) {
    const o = overlays.search, res = o.querySelector('.res');
    const t = qs.trim().toLowerCase();
    const hits = !t ? [] : searchIndex().filter((it) => (it.text + ' ' + it.extra).toLowerCase().includes(t)).slice(0, 40);
    res.innerHTML = hits.map((h, k) => `<div class="${k === 0 ? 'sel' : ''}" data-k="${k}"><span class="k">${esc(h.kind)}</span><span>${esc(h.text)}</span></div>`).join('') || (t ? '<p class="muted">No matches.</p>' : '<p class="muted">Type a slide title, chapter or term — e.g. "token", "RAG", "MCP".</p>');
    o._hits = hits;
  }
  D.search = (t) => { runSearch(t); return (overlays.search._hits || []).map((h) => h.text); };
  function pickHit(h) { if (!h) return; if (h.gloss) openGlossary(h.gloss); else if (h.go != null) { closeOverlays(); show(h.go, 0); } }

  /* ---------------- print / PDF ---------------- */
  function enterPrint(mode) {
    const root = document.documentElement;
    if (mode === 'notes') {
      root.classList.add('print-notes');
      const doc = el('div'); doc.id = 'notes-doc';
      doc.innerHTML = `<h1>Trainer notes — ${esc(D.cfg.course || '')} ${esc(D.cfg.session || '')}</h1><p>Planned: ${Math.round(D.planTotal())} min · ${D.slides.length} slides</p>` + D.slides.map((s, i) =>
        `<h2>${i + 1}. ${esc(stripTags(s.title))}</h2><div class="meta">${D.chapLabel(s.chapter)} — ${esc(s.chapter.title)} · ${esc(s.type || '')} · at ${Math.round(D.planAt(i))} min</div>${notesHtml(s)}`).join('');
      stage.appendChild(doc);
      return;
    }
    root.classList.add('print');
    D.slides.forEach((s) => { mount(s); s.el.classList.add('active'); pauseSvg(s, true); });
    D.slides.forEach((s) => {
      s.el.querySelectorAll('[data-step]').forEach((e) => { e.classList.add('on'); e.inert = false; });
      s.el.querySelectorAll('[data-until]').forEach((e) => e.classList.remove('on'));
      s.el.querySelectorAll('[data-dim]').forEach((e) => e.classList.remove('dim'));
      s.el.querySelectorAll('[data-hl]').forEach((e) => e.classList.remove('hl-on'));
      s.ctx._hooks.step.forEach((f) => f(s.nsteps));
      s.ctx._hooks.leave.forEach((f) => f());
      s.ctx.clearTimers();
    });
  }
  D.enterPrint = enterPrint;

  /* ---------------- input ---------------- */
  function onKey(e) {
    const t = e.target, tag = t && t.tagName;
    const k = e.key;
    if (k === 'PageDown') { blur(); next(); e.preventDefault(); return; }    // presentation clickers
    if (k === 'PageUp') { blur(); prev(); e.preventDefault(); return; }
    const searching = overlays.search.classList.contains('open');
    if (searching) {
      const o = overlays.search, hits = o._hits || [];
      if (k === 'Escape') { closeOverlays(); e.preventDefault(); return; }
      if (k === 'Enter') { const sel = o.querySelector('.res .sel'); pickHit(hits[sel ? +sel.dataset.k : 0]); e.preventDefault(); return; }
      if (k === 'ArrowDown' || k === 'ArrowUp') {
        const all = [...o.querySelectorAll('.res div')]; let c = all.findIndex((d) => d.classList.contains('sel'));
        if (all[c]) all[c].classList.remove('sel'); c = Math.max(0, Math.min(all.length - 1, c + (k === 'ArrowDown' ? 1 : -1)));
        if (all[c]) { all[c].classList.add('sel'); all[c].scrollIntoView({ block: 'nearest' }); } e.preventDefault();
      }
      return;
    }
    const inField = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA';
    if (inField) { if (k === 'Escape') { blur(); closeOverlays(); } return; }
    if (tag === 'BUTTON' && (k === ' ' || k === 'Enter')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) { if ((e.metaKey || e.ctrlKey) && k.toLowerCase() === 'k') { toggle('search'); e.preventDefault(); } return; }
    if (/^[0-9]$/.test(k)) { digits += k; gotoBox.textContent = 'Go to slide ' + digits; gotoBox.classList.add('open'); e.preventDefault(); return; }
    if (k === 'Enter' && digits) { const n = +digits; closeOverlays(); show(n - 1, 0); e.preventDefault(); return; }
    if (k === 'Backspace' && digits) { digits = digits.slice(0, -1); gotoBox.textContent = 'Go to slide ' + digits; if (!digits) gotoBox.classList.remove('open'); e.preventDefault(); return; }
    switch (k) {
      case 'ArrowRight': case 'ArrowDown': case ' ':
        if (e.shiftKey && k === 'ArrowRight') show(idx + 1, 0); else next(); break;
      case 'ArrowLeft': case 'ArrowUp':
        if (e.shiftKey && k === 'ArrowLeft') show(idx - 1, 0); else prev(); break;
      case 'Home': show(0, 0); break;
      case 'End': show(D.slides.length - 1, 0); break;
      case 'm': case 'M': case 'c': case 'C': toggle('menu'); break;
      case 'o': case 'O': toggle('overview'); break;
      case 'g': case 'G': toggle('glossary'); break;
      case '/': toggle('search'); break;
      case 's': case 'S': openNotes(); break;
      case 'n': case 'N': notesbar.classList.toggle('open'); break;
      case 't': case 'T': toggleClock(); break;
      case 'f': case 'F': fullscreen(); break;
      case 'r': case 'R': D.resetSlide(); break;
      case 'b': case 'B': case '.': stage.style.visibility = stage.style.visibility === 'hidden' ? '' : 'hidden'; break;
      case '?': toggle('help'); break;
      case 'Escape': closeOverlays(); notesbar.classList.remove('open'); stage.style.visibility = ''; break;
      default: return;
    }
    e.preventDefault();
  }
  const blur = () => { const a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); };
  function fullscreen() {
    if (!document.fullscreenElement) { const p = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); }
    else if (document.exitFullscreen) document.exitFullscreen();
  }
  /* fill the window: 1600×900 design area grows in the spare direction; no letterbox bands */
  function fit() {
    if (document.documentElement.classList.contains('print')) { stage.style.width = stage.style.height = stage.style.transform = ''; return; }
    const a = innerWidth / innerHeight;
    const w = a > W / H ? Math.round(H * a) : W, h = a > W / H ? H : Math.round(W / a);
    stage.style.width = w + 'px'; stage.style.height = h + 'px';
    stage.style.setProperty('--xextra', (w - W) / 2 + 'px');
    const k = innerWidth / w;
    stage.style.transform = `translate(-50%,-50%) scale(${k})`; D.scale = k;
  }
  const syncFsBtn = () => { const b = footer && footer.querySelector('[data-a="fs"]'); if (b) b.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; };

  /* ---------------- chrome ---------------- */
  function buildChrome() {
    stage = document.getElementById('stage') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'stage' }));
    footer = el('div'); footer.id = 'footer';
    footer.innerHTML = `<div class="where"></div><div class="navbtns">
      <button data-a="menu" title="Contents (M)">Contents</button>
      <button data-a="search" title="Search (/)">Search</button>
      <button data-a="overview" title="Overview (O)">Overview</button>
      <button data-a="glossary" title="Glossary (G)">Glossary</button>
      <button data-a="notes" title="Speaker window (S)">Notes</button>
      <button data-a="clock" title="Session clock (T)">Clock</button>
      <button data-a="fs" title="Full screen (F)">Full screen</button>
      <button data-a="prev" title="Back (←)">‹</button><span class="count"></span><button data-a="next" title="Next (→)">›</button></div>`;
    progress = el('div'); progress.id = 'progress';
    chprogress = el('div'); chprogress.id = 'chprogress';
    notesbar = el('div'); notesbar.id = 'notesbar';
    gotoBox = el('div'); gotoBox.id = 'goto';
    stage.append(footer, progress, chprogress, notesbar, gotoBox);
    // Presenter buttons stay hidden while presenting; moving the mouse shows them for a moment.
    let uiT; document.addEventListener('mousemove', () => { document.documentElement.classList.add('ui'); clearTimeout(uiT); uiT = setTimeout(() => document.documentElement.classList.remove('ui'), 2500); });
    overlay('menu'); overlay('overview'); overlay('glossary');
    overlay('search', '<button class="btn close" data-a="close">Close (Esc)</button><h3>Search</h3><input type="text" placeholder="Search slides, chapters, glossary…" aria-label="Search"><div class="res"></div>');
    overlay('help', `<button class="btn close" data-a="close">Close (Esc)</button><h3>Keyboard</h3><table>
      <tr><td>→ ↓ Space PgDn</td><td>Next step / slide</td></tr><tr><td>← ↑ PgUp</td><td>Previous step / slide</td></tr>
      <tr><td>Shift + → / ←</td><td>Skip whole slide</td></tr><tr><td>Home / End</td><td>First / last slide</td></tr>
      <tr><td>12 Enter</td><td>Go to slide 12</td></tr><tr><td>M or C</td><td>Contents: chapters, sessions, PDF export</td></tr>
      <tr><td>/ or Ctrl+K</td><td>Search</td></tr><tr><td>O</td><td>Slide overview</td></tr><tr><td>G</td><td>Glossary</td></tr>
      <tr><td>S</td><td>Speaker window (notes, next slide, clock)</td></tr><tr><td>N</td><td>Notes on this screen</td></tr>
      <tr><td>T</td><td>Start / pause the session clock (elapsed vs plan)</td></tr>
      <tr><td>R</td><td>Reset this slide's interactive</td></tr><tr><td>F</td><td>Full screen</td></tr><tr><td>B</td><td>Blank screen</td></tr>
      <tr><td>?print · ?print=notes</td><td>Printable slides / trainer notes (then Print → Save as PDF)</td></tr>
      <tr><td>Esc</td><td>Close overlays</td></tr></table>`);
    overlays.search.querySelector('input').addEventListener('input', (e) => runSearch(e.target.value));
    stage.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]');
      if (a && (a.closest('#footer') || a.closest('.overlay'))) {
        const act = a.dataset.a; a.blur();
        const fn = ({ close: closeOverlays, menu: () => toggle('menu'), search: () => toggle('search'), overview: () => toggle('overview'), glossary: () => toggle('glossary'),
          notes: openNotes, clock: toggleClock, fs: fullscreen, prev, next, resetall: () => { D.slides.forEach((s, i) => { s.state = {}; if (s.el && i !== idx) unmount(s); }); D.resetSlide(idx); closeOverlays(); } })[act];
        if (fn) fn();
        return;
      }
      const g = e.target.closest('.overlay [data-go]'); if (g) { closeOverlays(); show(+g.dataset.go, 0); return; }
      const hk = e.target.closest('#search .res [data-k]'); if (hk) pickHit(overlays.search._hits[+hk.dataset.k]);
    });
    stage.addEventListener('mousedown', (e) => { if (!e.target.closest('input,button,select,textarea,.overlay,a')) blur(); });
  }

  /* ?chapter=ch1,ch2 — only these chapters (presentation and print) */
  function applyFilters() {
    const chs = (q.get('chapter') || '').split(',').map((x) => x.trim()).filter(Boolean);
    if (chs.length) { D.chapters = D.chapters.filter((c) => chs.includes(c.id) || chs.includes(String(c.num))); D.slides = D.slides.filter((s) => D.chapters.includes(s.chapter)); }
    if (!D.slides.length) { document.body.textContent = 'No slides match this filter.'; return false; }
    return true;
  }

  D.start = function () {
    if (D.cfg.title) document.title = D.cfg.title;
    const theme = q.get('theme') || D.cfg.theme; if (theme) document.documentElement.dataset.theme = theme;
    if (!applyFilters()) return;
    buildChrome();
    fit();
    addEventListener('resize', fit);
    document.addEventListener('fullscreenchange', () => { syncFsBtn(); fit(); });
    addEventListener('keydown', onKey);
    addEventListener('beforeunload', () => { if (notesWin && !notesWin.closed) notesWin.close(); });
    if (reduced) document.documentElement.classList.add('reduced-motion');
    const pm = q.get('print');
    if (pm !== null) { enterPrint(pm === 'notes' ? 'notes' : 'slides'); return; }
    addEventListener('beforeprint', () => { if (!document.documentElement.classList.contains('print')) enterPrint('slides'); });
    addEventListener('afterprint', () => location.reload());
    let start = D.parseHash(location.hash);
    if (!start) { const r = store.get('pos', null); if (r && r.id && D.indexOf(r.id) >= 0) start = { i: D.indexOf(r.id), s: r.s || 0 }; }
    start = start || { i: 0, s: 0 };
    addEventListener('hashchange', () => { const h = D.parseHash(location.hash); if (h && (h.i !== idx || h.s !== step)) show(h.i, h.s); });
    idx = Math.max(0, Math.min(D.slides.length - 1, start.i));
    show(idx, start.s);
  };
})();
