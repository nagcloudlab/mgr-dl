/* ===========================================================
   NN deck — presentation engine (dependency-free, works from file://)
   Slide API and lifecycle: see AUTHORING.md and INTERACTION-STANDARDS.md
   =========================================================== */
(function () {
  'use strict';
  const D = window.Deck = { parts: {}, chapters: [], slides: [] };
  let curChapter = null;

  /* ---------------- registry ---------------- */
  D.part = (num, title) => { D.parts[num] = title; };
  D.chapter = (c) => { c.slides = []; D.chapters.push(c); curChapter = c; };
  D.slide = (s) => {
    s.chapter = curChapter;
    curChapter.slides.push(s);
    s.id = s.id || `${curChapter.id}-${String(curChapter.slides.length).padStart(2, '0')}`;
    s.state = s.state || {};
    D.slides.push(s);
    return s;
  };

  const W = 1600, H = 900, MAX_MOUNTED = 10;
  /* KaTeX: \( … \) inline, \[ … \] display. \htmlClass{kw}{w} colours a symbol by concept
     (classes kx kw kb ka ky kl kg kt). Errors are rendered visibly in red AND counted, so the
     browser tests can fail on any malformed formula. */
  D.KATEX_OPTS = {
    delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }],
    throwOnError: false, errorColor: '#C81E1E', strict: 'ignore',
    trust: (ctx) => ctx.command === '\\htmlClass',
    macros: { '\\vx': '\\mathbf{x}', '\\vw': '\\mathbf{w}', '\\vb': '\\mathbf{b}', '\\vz': '\\mathbf{z}', '\\vy': '\\mathbf{y}',
      '\\mX': '\\mathbf{X}', '\\mW': '\\mathbf{W}', '\\mZ': '\\mathbf{Z}', '\\yhat': '\\hat{y}',
      '\\cw': '\\htmlClass{kw}{#1}', '\\cx': '\\htmlClass{kx}{#1}', '\\cb': '\\htmlClass{kb}{#1}', '\\ca': '\\htmlClass{ka}{#1}',
      '\\cy': '\\htmlClass{ky}{#1}', '\\cl': '\\htmlClass{kl}{#1}', '\\cg': '\\htmlClass{kg}{#1}', '\\ct': '\\htmlClass{kt}{#1}' },
  };
  /** typeset a TeX string into an element (used by live calculators) */
  D.tex = (el, tex, display) => { if (window.katex) katex.render(tex, el, Object.assign({}, D.KATEX_OPTS, { displayMode: !!display })); else el.textContent = tex; };
  const pad = (n) => String(n).padStart(2, '0');
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const q = new URLSearchParams(location.search);
  const reduced = q.has('reduced') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  D.reducedMotion = reduced;

  let idx = 0, step = 0, stage, footer, progress, chprogress, notesbar, readpanel, gotoBox, notesWin = null, t0 = Date.now(), digits = '';
  const overlays = {};
  const mountedOrder = [];
  D.chapLabel = (c) => (c.num === 0 ? 'Course introduction' : c.num == null ? 'For review' : `Part ${c.part} · Chapter ${pad(c.num)}`);

  /* ---------------- per-slide context: owns listeners, timers, hooks ---------------- */
  const live = { listeners: 0, timers: 0, contexts: 0 };   // lifecycle counters (leak tests: Deck._stats())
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
    const tag = s.tag || s.scene;
    return `<div class="kicker">${D.chapLabel(s.chapter)} — ${s.chapter.title}${tag ? `<span class="scene">${tag}</span>` : ''}</div><h2>${s.title}</h2>${s.subtitle ? `<p class="subtitle">${s.subtitle}</p>` : ''}`;
  }
  function mount(s) {
    if (s.el) return s;
    const i = D.slides.indexOf(s);
    const sec = el('section', 'slide' + (s.layout ? ' layout-' + s.layout : ''));
    sec.dataset.i = i; sec.dataset.id = s.id;
    sec.innerHTML = headerHtml(s) + `<div class="body${s.valign === 'center' ? ' vcenter' : ''}${s.bodyClass ? ' ' + s.bodyClass : ''}">${typeof s.html === 'function' ? s.html() : (s.html || '')}</div>` +
      `<div class="objective-line">Objective: ${esc(s.objective || '')}</div>` +
      `<div class="print-footer"><span>${D.chapLabel(s.chapter)} — ${esc(s.chapter.title)}</span><span>${i + 1} / ${D.slides.length}</span></div>`;
    stage.insertBefore(sec, footer);
    s.el = sec;
    const ctx = s.ctx = makeCtx(s);
    let ret = {};
    try { ret = (s.mount && s.mount(sec.querySelector('.body'), ctx)) || {}; } catch (err) { console.error('mount failed:', s.id, err); }
    if (ret.step) ctx.onStep(ret.step);
    if (ret.enter) ctx.onEnter(ret.enter);
    if (ret.leave) ctx.onLeave(ret.leave);
    if (ret.destroy) ctx.onDestroy(ret.destroy);
    if (window.renderMathInElement) {
      renderMathInElement(sec, D.KATEX_OPTS);
    }
    sec.querySelectorAll('[data-step]').forEach((e) => e.classList.add('frag'));
    const auto = Math.max(0, ...[...sec.querySelectorAll('[data-step]')].map((e) => +e.dataset.step));
    s.nsteps = s.steps != null ? s.steps : auto;
    // SVG redrawn by sliders or step players obeys the minimum text size too (while the slide is shown)
    if (window.MutationObserver && window.Plot && Plot.enforceMinText) {
      const mo = new MutationObserver(() => { if (s.el && s.el.classList.contains('active')) Plot.enforceMinText(s.el, 20, D.scale); });
      mo.observe(sec.querySelector('.body'), { childList: true, subtree: true });
      ctx.onDestroy(() => mo.disconnect());
    }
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
    s.el.querySelectorAll('svg').forEach((svg) => {
      if (!svg.pauseAnimations) return;
      if (paused || reduced) svg.pauseAnimations(); else svg.unpauseAnimations();
    });
  }
  D.mounted = () => mountedOrder.map((s) => s.id);
  D._stats = () => Object.assign({ mounted: mountedOrder.length, domNodes: document.getElementsByTagName('*').length }, live);

  /* ---------------- navigation ---------------- */
  function applyStep(s) {
    s.el.querySelectorAll('[data-step]').forEach((e) => {
      const n = +e.dataset.step, u = e.dataset.until;
      const on = step >= n && (u == null || step < +u);
      e.classList.toggle('on', on);
      e.inert = !on; // unrevealed controls cannot be focused or clicked
    });
    s.el.querySelectorAll('[data-dim]').forEach((e) => e.classList.toggle('dim', step >= +e.dataset.dim));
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
      // keep it most-recently-used
      const k = mountedOrder.indexOf(s); mountedOrder.splice(k, 1); mountedOrder.push(s);
      s.el.classList.add('active');
      pauseSvg(s, false);
      s.ctx._hooks.enter.forEach((f) => f());
      if (window.Plot && Plot.enforceMinText) Plot.enforceMinText(s.el, 20, D.scale);
      // pre-mount neighbours so stepping back lands on the right step count
      if (D.slides[i + 1]) mount(D.slides[i + 1]);
      if (D.slides[i - 1]) mount(D.slides[i - 1]);
    }
    step = Math.max(0, Math.min(st, s.nsteps));
    applyStep(s);
    if (window.Plot && Plot.enforceMinText) Plot.enforceMinText(s.el, 20, D.scale);
    chrome();
    try { localStorage.setItem('nn-deck-pos', JSON.stringify({ id: s.id, s: step })); } catch (e) { /* storage may be blocked */ }
  }
  const next = () => { const s = D.slides[idx]; if (step < s.nsteps) show(idx, step + 1); else if (idx < D.slides.length - 1) show(idx + 1, 0); };
  const prev = () => { if (step > 0) show(idx, step - 1); else if (idx > 0) { const p = mount(D.slides[idx - 1]); show(idx - 1, p.nsteps); } };
  D.go = show; D.next = next; D.prev = prev;
  D.pos = () => ({ index: idx, step, id: D.slides[idx].id, nsteps: D.slides[idx].nsteps });
  D.resetSlide = (i = idx) => { const s = D.slides[i]; s.state = {}; const wasActive = i === idx; if (s.el) { leave(s); unmount(s); } if (wasActive) { idx = -1; show(i, 0); } };
  D.resetAll = () => { D.slides.forEach((s, i) => { s.state = {}; if (s.el && i !== idx) unmount(s); }); D.resetSlide(idx); try { localStorage.removeItem('nn-deck-pos'); } catch (e) { /* ignore */ } };

  /* progress: never above 100% */
  function progressFraction(i, st, n, total) { if (total <= 1) return 1; const within = n ? st / n : 1; return Math.min(1, Math.max(0, (i + within) / total)); }
  D._progressFraction = progressFraction;
  /** slide index for a stable id; -1 if unknown */
  D.indexOf = (id) => D.slides.findIndex((s) => s.id === id);
  /** parse '#/c01-11/2' (stable id) or legacy '#/12.3' (1-based number) → {i, s} or null */
  D.parseHash = (h) => {
    let m = /^#\/([a-z][\w-]*)(?:\/(\d+))?$/i.exec(h || '');
    if (m) { const i = D.indexOf(m[1]); return i < 0 ? null : { i, s: m[2] ? +m[2] : 0 }; }
    m = /^#\/(\d+)(?:\.(\d+))?$/.exec(h || '');
    return m ? { i: +m[1] - 1, s: m[2] ? +m[2] : 0 } : null;
  };

  function chrome() {
    const s = D.slides[idx], c = s.chapter;
    const inCh = c.slides.indexOf(s);
    const dots = s.nsteps ? `<span class="stepdots">${Array.from({ length: s.nsteps }, (_, k) => `<i class="${k < step ? 'on' : ''}"></i>`).join('')}</span>` : '';
    footer.querySelector('.where').innerHTML = `${c.num === 0 ? 'Introduction' : c.num == null ? esc(c.title) : 'Ch ' + pad(c.num) + ' · ' + esc(c.title)} &nbsp;·&nbsp; slide ${inCh + 1} of ${c.slides.length}${dots}`;
    footer.querySelector('.count').textContent = `${idx + 1} / ${D.slides.length}`;
    // course progress counts PRODUCTION slides only (review/sample chapters do not move it)
    const prod = D.slides.filter((x) => !x.chapter.review), pi = prod.indexOf(s);
    if (pi >= 0) progress.style.width = (100 * progressFraction(pi, step, s.nsteps, prod.length)) + '%';
    chprogress.style.width = (100 * progressFraction(inCh, step, s.nsteps, c.slides.length)) + '%';
    history.replaceState(null, '', location.pathname + location.search + '#/' + s.id + (step ? '/' + step : ''));
    notesbar.innerHTML = `<div class="label">Speaker notes · ${esc(s.title || '')}</div>${notesHtml(s)}`;
    renderRead(s);
    updateNotesWin();
    if (overlays.menu.classList.contains('open')) buildMenu();
  }

  /* ---------------- reading mode: a narration panel under the slide (for learners reading on their own) ----------------
     Slide field `read`: HTML (KaTeX allowed); or an array, one entry per reveal step (the latest defined entry is shown).
     Chapter field `question`: the chapter's driving question, shown as the panel's thread line. */
  let reading = (() => { if (q.has('read')) return q.get('read') !== '0'; try { return localStorage.getItem('nn-deck-read') !== '0'; } catch (e) { return true; } })();
  function readText(s) {
    const r = s.read;
    if (Array.isArray(r)) { for (let k = Math.min(step, r.length - 1); k >= 0; k--) if (r[k]) return r[k]; return ''; }
    return r || '';
  }
  D.readText = readText;
  function renderRead(s) {
    if (!readpanel) return;
    const c = s.chapter, where = c.num == null ? esc(c.title) : c.num === 0 ? 'Introduction' : `Chapter ${pad(c.num)} · ${esc(c.title)}`;
    const t = readText(s), had = document.documentElement.classList.contains('has-read');
    document.documentElement.classList.toggle('has-read', !!t);   // panel only where the slide has reading text
    if (had !== !!t) requestAnimationFrame(fit);
    readpanel.innerHTML = `<div class="rp-in"><div class="rp-h">${where}${c.question ? `<span class="rp-q">${c.question}</span>` : ''}</div>
      <div class="rp-t">${t || '<span class="rp-none">(No reading text for this slide.)</span>'}</div></div>`;
    if (window.renderMathInElement && D.KATEX_OPTS) { try { renderMathInElement(readpanel, D.KATEX_OPTS); } catch (e) { /* leave raw */ } }
  }
  function setReading(on) {
    reading = on; document.documentElement.classList.toggle('reading', on);
    try { localStorage.setItem('nn-deck-read', on ? '1' : '0'); } catch (e) { /* ignore */ }
    const b = footer && footer.querySelector('[data-a="read"]'); if (b) { b.textContent = on ? 'Reading: on' : 'Reading: off'; b.setAttribute('aria-pressed', on); }
    fit();
  }
  D.setReading = setReading; D.reading = () => reading;

  /* ---------------- speaker notes ---------------- */
  const NOTE_FIELDS = [
    ['objective', 'Objective'], ['explain', 'Explain'], ['why', 'Why it matters'], ['prereq', 'Prerequisite'],
    ['math', 'Maths detail'], ['action', 'Trainer action'], ['experiments', 'Experiments'], ['ask', 'Ask'],
    ['expect', 'Expected answer'], ['misconception', 'Misconception'], ['mistakes', 'Common mistakes'], ['whiteboard', 'Whiteboard activity'], ['next', 'Transition'],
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
    notesWin = window.open('', 'nn-speaker', 'width=1100,height=780');
    if (!notesWin) { notesbar.classList.add('open'); return; }
    const d = notesWin.document;
    d.open();
    d.write(`<!DOCTYPE html><html><head><title>Speaker notes</title><style>
      body{margin:0;font-family:"Avenir Next","Segoe UI",Arial,sans-serif;background:#fff;color:#2B2F36;display:grid;grid-template-rows:auto 1fr auto;height:100vh}
      header{display:flex;justify-content:space-between;align-items:center;padding:14px 28px;border-bottom:2px solid #14213D;font-size:19px}
      #timer{font-family:Menlo,monospace;font-size:32px;color:#14213D;cursor:pointer}
      main{padding:20px 32px;overflow:auto;font-size:22px;line-height:1.5}
      .t{font-size:14px;letter-spacing:.14em;text-transform:uppercase;color:#4B5563;font-weight:700}
      h1{font-size:30px;margin:6px 0 16px;color:#14213D}
      .notes-sec{margin-bottom:10px} b.k{display:inline-block;min-width:160px;color:#14213D;font-size:14px;letter-spacing:.08em;text-transform:uppercase}
      footer{padding:12px 28px;border-top:1px solid #E3E6EB;font-size:18px;color:#4B5563}
      ol{margin:4px 0 4px 20px;padding-left:20px}
    </style></head><body><header><span id="pos"></span><span id="step"></span><span id="timer" title="Click to reset">00:00</span></header>
    <main><div class="t" id="ch"></div><h1 id="title"></h1><div id="notes"></div></main>
    <footer>Next: <span id="next"></span></footer></body></html>`);
    d.close();
    d.getElementById('timer').onclick = () => { t0 = Date.now(); };
    d.addEventListener('keydown', onKey);
    updateNotesWin();
  }
  D.openNotes = openNotes;
  D._notesWin = () => notesWin;
  function updateNotesWin() {
    if (!notesWin || notesWin.closed) return;
    const d = notesWin.document, s = D.slides[idx], nx = D.slides[idx + 1];
    const set = (id, h) => { const e = d.getElementById(id); if (e) e.innerHTML = h; };
    set('pos', `Slide ${idx + 1} / ${D.slides.length}`);
    set('step', s.nsteps ? `Step ${step} / ${s.nsteps}` : '');
    set('ch', `${D.chapLabel(s.chapter)} — ${esc(s.chapter.title)}`);
    set('title', esc(s.title || ''));
    set('notes', notesHtml(s));
    set('next', nx ? esc(nx.title) : '— end —');
  }
  setInterval(() => {
    if (!notesWin || notesWin.closed) return;
    const e = notesWin.document.getElementById('timer'); if (!e) return;
    const t = Math.floor((Date.now() - t0) / 1000);
    e.textContent = pad(Math.floor(t / 60)) + ':' + pad(t % 60);
  }, 1000);

  /* ---------------- overlays ---------------- */
  function overlay(id, html) { const o = el('div', 'overlay'); o.id = id; o.innerHTML = html || ''; stage.appendChild(o); overlays[id] = o; return o; }
  function closeOverlays() { Object.values(overlays).forEach((o) => o.classList.remove('open')); gotoBox.classList.remove('open'); digits = ''; }
  function toggle(id) { const o = overlays[id]; const open = !o.classList.contains('open'); closeOverlays(); if (open) { if (id === 'menu') buildMenu(); if (id === 'overview') buildOverview(); if (id === 'glossary') buildGlossary(); o.classList.add('open'); if (id === 'search') { const inp = o.querySelector('input'); inp.value = ''; runSearch(''); setTimeout(() => inp.focus(), 0); } } }
  D.toggle = toggle;

  function curriculumParts() {
    const C = window.NN && NN.curriculum;
    const built = new Map(D.chapters.filter((c) => c.num != null).map((c) => [c.id, c]));
    if (!C) return [{ part: '', title: 'Chapters', chapters: D.chapters.map((c) => ({ id: c.id, number: c.num, title: c.title, status: 'built' })) }];
    const parts = [{ part: 0, title: 'Start here', chapters: D.chapters.filter((c) => c.num === 0).map((c) => ({ id: c.id, number: 0, title: c.title })) }];
    C.parts.forEach((p) => parts.push({ part: p.part, title: p.title, chapters: p.chapters.map((ch) => Object.assign({}, ch, { builtCh: built.get(ch.id) })) }));
    const extra = D.chapters.filter((c) => c.num == null);
    if (extra.length) parts.push({ part: 'S', title: 'Prototype samples (for review — not final chapters)', chapters: extra.map((c) => ({ id: c.id, title: c.title, builtCh: c })) });
    parts.forEach((p) => p.chapters.forEach((ch) => { ch.builtCh = ch.builtCh || D.chapters.find((c) => c.id === ch.id); }));
    return parts;
  }
  function buildMenu() {
    const o = overlays.menu, cur = D.slides[idx].chapter;
    const openParts = o._open || new Set([String(cur.part ?? 'S')]);
    o._open = openParts;
    let h = `<button class="btn close" data-a="close">Close (Esc)</button><h3>Course map</h3>
      <div class="tools"><button class="btn" data-a="search">Search ( / )</button><button class="btn" data-a="overview">Slide overview (O)</button>
      <button class="btn" data-a="glossary">Glossary &amp; notation (G)</button><button class="btn" data-a="resetall">Reset all interactives</button></div>
      <div class="tools"><span class="label" style="margin:0 6px 0 0">Export PDF</span>
        <a class="btn" target="_blank" href="?print&chapter=${encodeURIComponent(cur.id)}">This chapter</a>
        ${cur.part != null && cur.part !== 'S' && cur.part !== 0 ? `<a class="btn" target="_blank" href="?print&part=${encodeURIComponent(cur.part)}">Part ${esc(cur.part)}</a>` : ''}
        <a class="btn" target="_blank" href="?print&production">Whole course (no samples)</a>
        <a class="btn" target="_blank" href="?print=notes&production">Trainer notes</a></div>`;
    const essential = !!o._essential;
    h += `<div class="tools"><label><input type="checkbox" data-a="essential" ${essential ? 'checked' : ''}> Essential path only (CORE chapters)</label></div>`;
    curriculumParts().forEach((p) => {
      const key = String(p.part);
      const builtN = p.chapters.filter((c) => c.builtCh).length;
      h += `<div class="part ${openParts.has(key) ? 'open' : ''}" data-part="${key}"><div class="part-h"><span class="pn">${p.part === 0 ? '—' : p.part === 'S' ? 'S' : pad(p.part)}</span>${esc(p.title)}<span class="pc">${builtN}/${p.chapters.length} built</span></div><div class="chaps">`;
      p.chapters.forEach((ch) => {
        if (essential && ch.depth && ch.depth !== 'CORE') return;
        const b = ch.builtCh, isCur = b && b === cur;
        const first = b ? D.slides.indexOf(b.slides[0]) : -1;
        h += `<div class="chap ${b ? 'built' : ''} ${isCur ? 'cur' : ''}" ${b ? `data-go="${first}"` : ''}><span class="n">${ch.number != null && ch.number !== 0 ? pad(ch.number) : '·'}</span><span>${esc(ch.title)}${ch.depth ? `<span class="depth">${esc(ch.depth.replace('_', ' '))}</span>` : ''}</span><span class="st">${b ? b.slides.length + ' slides' : 'planned'}</span></div>`;
      });
      h += '</div></div>';
    });
    o.innerHTML = h;
  }
  function buildOverview() {
    const o = overlays.overview;
    let h = '<button class="btn close" data-a="close">Close (Esc)</button><h3>Slide overview</h3><div class="grid">';
    let lastC = null;
    D.slides.forEach((s, i) => {
      if (s.chapter !== lastC) { h += `<div class="ch">${D.chapLabel(s.chapter)} — ${esc(s.chapter.title)}</div>`; lastC = s.chapter; }
      h += `<div class="tile ${i === idx ? 'cur' : ''}" data-go="${i}"><div class="n">${i + 1}</div><div class="t">${esc(s.title)}</div><div class="ty">${esc(s.type || '')}</div></div>`;
    });
    o.innerHTML = h + '</div>';
    setTimeout(() => { const c = o.querySelector('.tile.cur'); if (c) c.scrollIntoView({ block: 'center' }); }, 0);
  }
  function buildGlossary(tab) {
    const o = overlays.glossary, G = window.NN && NN.glossary;
    tab = tab || o._tab || 'terms'; o._tab = tab;
    let h = `<button class="btn close" data-a="close">Close (Esc)</button><h3>${tab === 'terms' ? 'Glossary' : 'Mathematical notation'}</h3>
      <div class="tabs"><button class="btn ${tab === 'terms' ? 'primary' : ''}" data-tab="terms">Terms</button><button class="btn ${tab === 'notation' ? 'primary' : ''}" data-tab="notation">Notation</button></div><table>`;
    if (G && tab === 'terms') h += G.terms.map((t) => `<tr><td>${esc(t.term)}</td><td>${esc(t.def)}</td><td class="ch">Ch ${pad(t.ch)}</td></tr>`).join('');
    if (G && tab === 'notation') h += G.notation.map((t) => `<tr><td class="sym">${esc(t.sym)}</td><td>${esc(t.meaning)}</td><td class="ch">Ch ${pad(t.ch)}</td></tr>`).join('');
    o.innerHTML = h + '</table>';
  }
  /* search over chapters (incl. planned), slides, concepts and glossary */
  function searchIndex() {
    if (D._index) return D._index;
    const items = [];
    D.slides.forEach((s, i) => items.push({ kind: 'Slide ' + (i + 1), text: s.title, extra: [s.chapter.title, s.type, ...(s.concepts || [])].join(' '), go: i }));
    curriculumParts().forEach((p) => p.chapters.forEach((ch) => {
      const b = ch.builtCh;
      items.push({ kind: ch.number ? 'Ch ' + pad(ch.number) : 'Chapter', text: ch.title + (b ? '' : ' (planned)'), extra: (ch.concepts || []).join(' '), go: b ? D.slides.indexOf(b.slides[0]) : null });
    }));
    const G = window.NN && NN.glossary;
    if (G) { G.terms.forEach((t) => items.push({ kind: 'Glossary', text: t.term, extra: t.def, gloss: 'terms' })); G.notation.forEach((t) => items.push({ kind: 'Notation', text: t.sym + ' — ' + t.meaning, extra: '', gloss: 'notation' })); }
    return (D._index = items);
  }
  function runSearch(qs) {
    const o = overlays.search, res = o.querySelector('.res');
    const t = qs.trim().toLowerCase();
    const hits = !t ? [] : searchIndex().filter((it) => (it.text + ' ' + it.extra).toLowerCase().includes(t)).slice(0, 40);
    res.innerHTML = hits.map((h, k) => `<div class="${k === 0 ? 'sel' : ''}" data-k="${k}"><span class="k">${esc(h.kind)}</span><span>${esc(h.text)}</span></div>`).join('') || (t ? '<p class="muted">No matches.</p>' : '<p class="muted">Type a chapter, slide title or concept — e.g. "bias", "dot", "gradient".</p>');
    o._hits = hits;
  }
  D.search = (t) => { runSearch(t); return (overlays.search._hits || []).map((h) => h.text); };
  function pickHit(h) { if (!h) return; if (h.gloss) { closeOverlays(); overlays.glossary._tab = h.gloss; toggle('glossary'); } else if (h.go != null) { closeOverlays(); show(h.go, 0); } }

  /* ---------------- print / PDF ---------------- */
  function enterPrint(mode) {
    const root = document.documentElement;
    if (mode === 'notes') {
      root.classList.add('print-notes');
      const doc = el('div'); doc.id = 'notes-doc';
      doc.innerHTML = '<h1>Trainer notes — ' + esc(document.title) + '</h1>' + D.slides.map((s, i) =>
        `<h2>${i + 1}. ${esc(s.title)}</h2><div class="meta">${D.chapLabel(s.chapter)} — ${esc(s.chapter.title)} · ${esc(s.type || '')}</div>${notesHtml(s)}`).join('');
      document.body.appendChild(doc);
      return;
    }
    root.classList.add('print');
    D.slides.forEach((s) => { mount(s); s.el.classList.add('active'); pauseSvg(s, true); });
    D.slides.forEach((s) => {
      s.el.querySelectorAll('[data-step]').forEach((e) => { e.classList.add('on'); e.inert = false; });
      s.el.querySelectorAll('[data-until]').forEach((e) => e.classList.remove('on'));
      s.el.querySelectorAll('[data-dim]').forEach((e) => e.classList.remove('dim'));
      s.ctx._hooks.step.forEach((f) => f(s.nsteps));
      s.ctx._hooks.leave.forEach((f) => f());
      s.ctx.clearTimers();
      if (window.Plot && Plot.enforceMinText) Plot.enforceMinText(s.el, 20, 1);
    });
  }
  D.enterPrint = enterPrint;

  /* ---------------- input ---------------- */
  function onKey(e) {
    const t = e.target, tag = t && t.tagName;
    const k = e.key;
    if (k === 'PageDown') { blur(); next(); e.preventDefault(); return; } // presentation clickers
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
    if (inField) { if (k === 'Escape') blur(); return; } // fields keep their own keys (arrows change sliders/numbers)
    if (tag === 'BUTTON' && (k === ' ' || k === 'Enter')) return; // let focused buttons activate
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
      case 'm': case 'M': toggle('menu'); break;
      case 'o': case 'O': toggle('overview'); break;
      case 'g': case 'G': toggle('glossary'); break;
      case '/': toggle('search'); break;
      case 's': case 'S': openNotes(); break;
      case 'n': case 'N': notesbar.classList.toggle('open'); break;
      case 'l': case 'L': setReading(!reading); break;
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
  /* Fill the whole window: the canvas keeps its 1600×900 design area and grows in
     the window's spare direction (taller on 16:10 laptops, wider on ultrawide), so
     there are no letterbox bands. Extra width is split evenly as side margin. */
  function fit() {
    if (document.documentElement.classList.contains('print')) { stage.style.width = stage.style.height = stage.style.transform = ''; return; }
    const ph = reading && readpanel && document.documentElement.classList.contains('has-read') ? readpanel.offsetHeight : 0, IH = Math.max(200, innerHeight - ph);
    stage.style.top = ph ? IH / 2 + 'px' : '';
    const a = innerWidth / IH;
    const w = a > W / H ? Math.round(H * a) : W, h = a > W / H ? H : Math.round(W / a);
    stage.style.width = w + 'px'; stage.style.height = h + 'px';
    stage.style.setProperty('--xextra', (w - W) / 2 + 'px');
    const k = innerWidth / w;
    stage.style.transform = `translate(-50%,-50%) scale(${k})`; D.scale = k;
  }
  const syncFsBtn = () => { const b = footer && footer.querySelector('[data-a="fs"]'); if (b) b.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; };

  /* ---------------- build chrome ---------------- */
  function buildChrome() {
    stage = document.getElementById('stage');
    footer = el('div'); footer.id = 'footer';
    footer.innerHTML = `<div class="where"></div><div class="navbtns">
      <button data-a="menu" title="Course map (M)">Course map</button>
      <button data-a="search" title="Search (/)">Search</button>
      <button data-a="overview" title="Overview (O)">Overview</button>
      <button data-a="glossary" title="Glossary (G)">Glossary</button>
      <button data-a="read" title="Reading text under the slide (L)" aria-pressed="false">Reading</button>
      <button data-a="notes" title="Speaker window (S)">Notes</button>
      <button data-a="fs" title="Full screen (F)">Full screen</button>
      <button data-a="prev" title="Back (←)">‹</button><span class="count"></span><button data-a="next" title="Next (→)">›</button></div>`;
    progress = el('div'); progress.id = 'progress';
    chprogress = el('div'); chprogress.id = 'chprogress';
    notesbar = el('div'); notesbar.id = 'notesbar';
    gotoBox = el('div'); gotoBox.id = 'goto';
    stage.append(footer, progress, chprogress, notesbar, gotoBox);
    readpanel = el('aside'); readpanel.id = 'readpanel'; readpanel.setAttribute('aria-label', 'Reading text'); document.body.appendChild(readpanel);
    overlay('menu'); overlay('overview'); overlay('glossary');
    overlay('search', '<button class="btn close" data-a="close">Close (Esc)</button><h3>Search</h3><input type="text" placeholder="Search chapters, slides, concepts, glossary…" aria-label="Search"><div class="res"></div>');
    overlay('help', `<button class="btn close" data-a="close">Close (Esc)</button><h3>Keyboard</h3><table>
      <tr><td>→ ↓ Space PgDn</td><td>Next step / slide</td></tr><tr><td>← ↑ PgUp</td><td>Previous step / slide</td></tr>
      <tr><td>Shift + → / ←</td><td>Skip whole slide</td></tr><tr><td>Home / End</td><td>First / last slide</td></tr>
      <tr><td>12 Enter</td><td>Go to slide 12</td></tr><tr><td>M</td><td>Course map (expandable parts)</td></tr>
      <tr><td>/ or Ctrl+K</td><td>Search</td></tr><tr><td>O</td><td>Slide overview</td></tr><tr><td>G</td><td>Glossary and notation</td></tr>
      <tr><td>S</td><td>Speaker window (notes, next slide, timer)</td></tr><tr><td>N</td><td>Notes on this screen</td></tr>
      <tr><td>R</td><td>Reset this slide's calculator</td></tr><tr><td>F</td><td>Fullscreen</td></tr><tr><td>B</td><td>Blank screen</td></tr>
      <tr><td>?print / ?print=notes</td><td>Printable slides / trainer notes (add to the URL, then Print → PDF)</td></tr>
      <tr><td>Esc</td><td>Close overlays</td></tr></table>`);
    overlays.search.querySelector('input').addEventListener('input', (e) => runSearch(e.target.value));
    stage.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]');
      if (a && (a.closest('#footer') || a.closest('.overlay'))) {
        const act = a.dataset.a; a.blur();
        ({ close: closeOverlays, menu: () => toggle('menu'), search: () => toggle('search'), overview: () => toggle('overview'), glossary: () => toggle('glossary'),
          notes: openNotes, read: () => setReading(!reading), fs: fullscreen, prev, next, resetall: () => { D.resetAll(); closeOverlays(); }, essential: () => { overlays.menu._essential = !overlays.menu._essential; buildMenu(); } })[act]();
        return;
      }
      const tab = e.target.closest('#glossary [data-tab]'); if (tab) { buildGlossary(tab.dataset.tab); return; }
      const ph = e.target.closest('#menu .part-h');
      if (ph) { const key = ph.parentNode.dataset.part, set = overlays.menu._open; set.has(key) ? set.delete(key) : set.add(key); ph.parentNode.classList.toggle('open'); return; }
      const g = e.target.closest('.overlay [data-go]'); if (g) { closeOverlays(); show(+g.dataset.go, 0); return; }
      const hk = e.target.closest('#search .res [data-k]'); if (hk) pickHit(overlays.search._hits[+hk.dataset.k]);
    });
    stage.addEventListener('mousedown', (e) => { if (!e.target.closest('input,button,select,textarea,.overlay')) blur(); });
  }

  /* URL filters (presentation AND print):
       ?production        leave out review/sample chapters (production training sequence)
       ?chapter=c01,c02   only these chapters      ?part=1,2   only these parts
       ?synthetic=500     append N simulated slides (performance / lifecycle tests only)            */
  function applyFilters() {
    const n = +q.get('synthetic') || 0;
    if (n > 0) {
      D.chapter({ id: 'synthetic', part: 'T', num: null, title: 'Synthetic performance slides', review: true });
      for (let i = 1; i <= n; i++) {
        D.slide({
          id: 'synthetic-' + i, type: 'graph-exploration', title: 'Synthetic slide ' + i, objective: 'Performance test.',
          html: '<svg viewBox="0 0 600 200" style="width:600px"></svg><div class="calc"></div><p data-step="1">Reveal</p>',
          mount(body, ctx) {
            const svg = body.querySelector('svg');
            for (let k = 0; k < 20; k++) Plot.el('circle', { cx: 15 + k * 29, cy: 100, r: 10, fill: '#2563EB' }, svg);
            if (window.UI) UI.controls(body.querySelector('.calc'), [{ key: 'a', name: 'Value', min: 0, max: 10, step: 1, value: 5 }], ctx, () => {});
            ctx.onEnter(() => ctx.every(1000, () => {}));
          },
        });
      }
    }
    const list = (k) => (q.get(k) || '').split(',').map((x) => x.trim()).filter(Boolean);
    const chs = list('chapter'), parts = list('part');
    const keep = (c) => (!q.has('production') || !c.review) && (!chs.length || chs.includes(c.id)) && (!parts.length || parts.includes(String(c.part)));
    if (q.has('production') || chs.length || parts.length) {
      D.chapters = D.chapters.filter(keep);
      D.slides = D.slides.filter((s) => keep(s.chapter));
      D.filtered = { production: q.has('production'), chapters: chs, parts };
    }
    if (!D.slides.length) { document.body.textContent = 'No slides match this filter.'; return false; }
    return true;
  }

  D.start = function () {
    if (!applyFilters()) return;
    buildChrome();
    document.documentElement.classList.toggle('reading', reading);
    fit();
    addEventListener('resize', fit);
    document.addEventListener('fullscreenchange', () => { syncFsBtn(); fit(); });
    addEventListener('keydown', onKey);
    addEventListener('beforeunload', () => { if (notesWin && !notesWin.closed) notesWin.close(); });
    if (reduced) document.documentElement.classList.add('reduced-motion');
    const pm = q.get('print');
    if (pm !== null) { document.documentElement.classList.remove('reading'); reading = false; enterPrint(pm === 'notes' ? 'notes' : 'slides'); return; }
    addEventListener('beforeprint', () => { if (!document.documentElement.classList.contains('print')) enterPrint('slides'); });
    addEventListener('afterprint', () => location.reload());
    // deep link (stable slide id, or legacy number) → else resume by stable id → else the first slide
    let start = D.parseHash(location.hash);
    if (!start) {
      try { const r = JSON.parse(localStorage.getItem('nn-deck-pos') || 'null'); if (r && r.id && D.indexOf(r.id) >= 0) start = { i: D.indexOf(r.id), s: r.s || 0 }; } catch (e) { /* ignore */ }
    }
    start = start || { i: 0, s: 0 };
    addEventListener('hashchange', () => { const h = D.parseHash(location.hash); if (h && (h.i !== idx || h.s !== step)) show(h.i, h.s); });
    idx = Math.max(0, Math.min(D.slides.length - 1, start.i));
    show(idx, start.s);
    setReading(reading);
  };
})();
