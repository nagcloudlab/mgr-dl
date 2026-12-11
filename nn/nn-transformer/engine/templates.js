/* ===========================================================
   Deck engine — slide templates (T). Each returns a slide spec for Deck.slide(...).
   Every template accepts: id, objective, notes, tag, subtitle (passed through).
   HTML helpers (T.points, T.callout, T.term, …) return strings for use inside any slide.
   Catalogue with screenshots: sample/index.html · rules: docs/AUTHORING.md
   =========================================================== */
(function () {
  'use strict';
  const T = window.T = {};
  /** icon name from Icons, otherwise treated as an emoji / literal text */
  const ico = (x) => (!x ? '' : (window.Icons && Icons.names.includes(x)) ? Icons.html(x) : `<span class="emoji">${x}</span>`);
  T.ico = ico;
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const st = (n) => (n != null && n !== false ? ` data-step="${n}"` : '');
  /* Characters: simple line-drawn people from characters/*.svg (see characters/README.md for the list).
     Any template takes  character: 'thinking'  or  character: { name, pos: 'right' | 'left', h }. */
  const BASE = ((document.currentScript && document.currentScript.src) || '').replace(/engine\/templates\.js.*$/, '');
  T.charSrc = (name) => `${BASE}characters/${name}.svg`;
  T.sketchSrc = (name) => `${BASE}sketch/${name}.svg`;   // e.g. 'arch/database' (see sketch/README.md)
  /** Sketch flow: a left-to-right chain of sketch icons with labelled arrows, one item per click.
      o: { title, items: [{ img: 'arch/users', h, d }], links: ['label', …] (between items), caption } */
  T.flow = (o) => pass(o, { type: 'flow', title: o.title,
    html: `<div class="sflow">${o.items.map((x, i) => (i ? `<div class="sarrow"${st(o.reveal !== false ? i + 1 : null)}><span>${(o.links || [])[i - 1] || ''}</span><i></i></div>` : '') +
      `<div class="snode"${st(o.reveal !== false ? i + 1 : null)}><img src="${T.sketchSrc(x.img)}" alt=""><div class="h">${x.h}</div>${x.d ? `<div class="d">${x.d}</div>` : ''}</div>`).join('')}</div>${o.caption ? `<p class="sflow-cap"${st(o.reveal !== false ? o.items.length + 1 : null)}>${o.caption}</p>` : ''}` });
  T.character = (c) => { const x = typeof c === 'string' ? { name: c } : c;
    return `<img class="chr ${x.pos === 'left' ? 'chr-l' : 'chr-r'}" src="${T.charSrc(x.name)}" alt="" style="height:${x.h || 300}px"${x.step != null ? ` data-step="${x.step}"` : ''}>`; };
  const pass = (o, spec) => {
    if (o.character && spec.html != null) spec.html += T.character(o.character);
    ['id', 'objective', 'notes', 'tag', 'subtitle', 'concepts', 'read'].forEach((k) => { if (o[k] != null) spec[k] = o[k]; });
    if (typeof o.steps === 'number' && spec.steps == null) spec.steps = o.steps;   // explicit step count only (process/lab use `steps` for content)
    return spec;
  };
  T.TYPES = ['title', 'chapter-opening', 'objectives', 'statement', 'concept', 'points', 'comparison', 'versus', 'diagram', 'code',
    'metrics', 'chart', 'timeline', 'cards', 'chat', 'interactive', 'misconception', 'knowledge-check', 'terminology', 'journey', 'summary', 'end',
    'bullets', 'section', 'agenda', 'stats', 'image', 'gallery', 'hotspots', 'quote', 'process', 'matrix', 'checklist', 'poll', 'lab', 'cheatsheet', 'faq', 'funnel', 'raci'];

  /* ---------------- HTML helpers ---------------- */
  /** Open points: [{ h, d, kind, icon }] or strings. o: { cols, reveal (1 item per step), from (first step) } */
  T.points = (items, o = {}) => `<div class="points" style="--cols:${o.cols || 2}">${items.map((it, i) => {
    const p = typeof it === 'string' ? { h: it } : it;
    return `<div class="pt ${p.kind ? 'c-' + p.kind : ''}"${st(o.reveal !== false ? (o.from || 1) + i : p.step)}><div class="n">${p.icon ? ico(p.icon) : i + 1}</div><div><div class="h">${p.h}</div>${p.d ? `<div class="d">${p.d}</div>` : ''}</div></div>`;
  }).join('')}</div>`;
  /** Bullets, one per click (default). items: strings or { t, sub, em (icon/emoji), kind }. o: { reveal (default true), from, lg } */
  T.bullets = (items, o = {}) => `<ul class="bullets ${o.lg ? 'lg' : ''}">${items.map((it, i) => {
    const b = typeof it === 'string' ? { t: it } : it;
    return `<li class="${b.em ? 'has-em ' : ''}${b.kind ? 'c-' + b.kind : ''}"${st(o.reveal !== false ? (o.from || 1) + i : b.step)}>${b.em ? `<span class="em">${ico(b.em)}</span>` : ''}${b.t}${b.sub ? `<small>${b.sub}</small>` : ''}</li>`;
  }).join('')}</ul>`;
  /** Callout with a coloured rule. kind: tip | warn | rule | fail | ok */
  T.callout = (kind, label, text, step) => `<div class="callout ${kind}"${st(step)}><div class="label">${label}</div><p>${text}</p></div>`;
  /** Inline glossary term: dotted underline; click opens the glossary at that term. */
  T.term = (name, shown) => `<span class="term-g" data-term="${esc(name)}">${shown || name}</span>`;
  /** Open data table. head: [..]; rows: [[..]]; o: { cls ('compact'|'big'), reveal, rowCls: [..], num: [col indexes right-aligned], from } */
  T.table = (head, rows, o = {}) => `<table class="data ${o.cls || ''}"><thead><tr>${head.map((h, j) => `<th class="${(o.num || []).includes(j) ? 'num' : ''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) =>
    `<tr class="${(o.rowCls || [])[i] || ''}"${st(o.reveal ? (o.from || 1) + i : null)}>${r.map((c, j) => `<td class="${(o.num || []).includes(j) ? 'num' : ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  /** Code / terminal / log block. lines: strings (HTML allowed) or { t, cls: 'hl'|'bad', step }. */
  T.codeBlock = (lines, o = {}) => {
    if (typeof lines === 'string') lines = o.lang && window.Hl ? Hl.lines(lines, o.lang) : lines.split('\n').map(esc);
    else if (o.lang && window.Hl) lines = lines.map((l) => (typeof l === 'string' ? Hl.lines(l, o.lang)[0] : { ...l, t: Hl.lines(l.t, o.lang)[0] }));
    return `<div class="code ${o.cls || ''}"${st(o.step)}>${o.title ? `<span class="title">${o.title}</span>` : ''}${lines.map((l) => {
      const x = typeof l === 'string' ? { t: l } : l; return `<span class="ln ${x.cls || ''}"${st(x.step)}>${x.t || ' '}</span>`; }).join('')}</div>`;
  };
  /** Metric tile row. tiles: [{ l, v, s, kind (ok|fail|warn|ai|data), spark: [values], step }] */
  T.tiles = (tiles, o = {}) => `<div class="metrics" style="--cols:${o.cols || tiles.length}">${tiles.map((m) =>
    `<div class="metric ${m.kind || ''}"${st(m.step)}><div class="l">${m.l}</div><div class="v">${m.v}</div>${m.s ? `<div class="s">${m.s}</div>` : ''}${m.spark ? Ch.spark(m.spark, { kind: m.kind === 'fail' ? 'fail' : m.kind === 'ok' ? 'ok' : 'tel' }) : ''}</div>`).join('')}</div>`;

  /* ---------------- slides ---------------- */
  /** Opening slide: kicker, title, one-line sub and facts on the left; "Today" cards on the right.
      o: { kicker, title, sub, facts: [[value, label]], today: [{ icon (name or emoji), h, d }], todayLabel } */
  T.title = (o) => pass(o, {
    type: 'title', layout: 'title', title: String(o.title).replace(/<[^>]+>/g, ' '),
    html: `<div class="title-grid ${o.today ? '' : 'solo'}"><div><div class="t-kicker">${o.kicker || ''}</div><div class="t-h1">${o.title}</div>${o.sub ? `<div class="t-sub">${o.sub}</div>` : ''}
      ${o.facts ? `<div class="t-facts">${o.facts.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>` : ''}</div>
      ${o.today ? `<div class="today"><div class="th">${o.todayLabel || 'Today'}</div>${o.today.map((c) => `<div class="tcard"><div class="ti">${ico(c.icon)}</div><div><b>${c.h}</b>${c.d ? `<span>${c.d}</span>` : ''}</div></div>`).join('')}</div>` : ''}</div>`,
  });

  /** Chapter opener: big number, title, the driving question; a map of all chapters with this one marked. o: { question } */
  T.opener = (o = {}) => pass(o, {
    type: 'chapter-opening', layout: 'opener', title: o.title,
    html: (s) => {
      const c = s.chapter, all = Deck.chapters.filter((x) => x.slides.length);
      if (!s.title) s.title = c.title;
      return `<div class="opener"><div>
        <div class="op-num">${String(c.num).padStart(2, '0')}</div><div class="op-title">${c.title}</div>${o.question ? `<div class="op-q">${o.question}</div>` : ''}</div>
        <div class="chapmap">${all.map((x) => `<div class="${x === c ? 'cur' : x.num < c.num ? 'done' : ''}"><b>${String(x.num).padStart(2, '0')}</b>${esc(x.title)}</div>`).join('')}</div></div>`;
    },
  });

  /** Objectives: what learners will be able to DO. o: { title, items, cols } */
  T.objectives = (o) => pass(o, { type: 'objectives', title: o.title || 'By the end of this session you can…', html: T.points(o.items, { cols: o.cols || 2, reveal: o.reveal }) });

  /** One big idea. o: { big, sub, title (for menus) } */
  T.statement = (o) => pass(o, { type: 'statement', layout: 'statement', title: o.title || String(o.big).replace(/<[^>]+>/g, ''),
    html: `<div class="statement" style="font-size:52px;max-width:1300px">${o.big}</div>${o.sub ? `<p class="lead muted" style="margin-top:28px;max-width:1200px"${st(o.subStep)}>${o.sub}</p>` : ''}` });

  /** Concept: one dominant visual (hero), one line, one takeaway. */
  T.concept = (o) => pass(o, { type: 'concept', title: o.title, bodyClass: 'lay-a',
    html: `<div class="hero">${o.hero}</div>${o.line ? `<p class="lead" style="text-align:center;margin:16px 0 0"${st(o.lineStep)}>${o.line}</p>` : ''}${o.takeaway ? `<div class="takeaway"${st(o.takeawayStep)}>${o.takeaway}</div>` : ''}` });

  /** Points slide. o: { title, items, cols, reveal, statement } */
  T.pointsSlide = (o) => pass(o, { type: 'points', title: o.title,
    html: T.points(o.items, { cols: o.cols, reveal: o.reveal }) + (o.statement ? `<div class="statement" style="margin-top:40px"${st(o.reveal ? o.items.length + 1 : null)}>${o.statement}</div>` : '') });

  /** Comparison table. o: { title, cols, rows, reveal, rowCls, cls, num, statement, intro } */
  T.compare = (o) => pass(o, { type: 'comparison', title: o.title,
    html: (o.intro ? `<p class="lead" style="margin-bottom:24px">${o.intro}</p>` : '') + T.table(o.cols, o.rows, o) +
      (o.statement ? `<div class="statement" style="margin-top:36px"${st(o.reveal ? o.rows.length + 1 : o.statementStep)}>${o.statement}</div>` : '') });

  /** Two sides: two white tiles, each with an icon, heading, one-line sub and short items (one per click),
      then a takeaway band. o: { title, left: { title, sub, icon, kind, items }, right: {...}, statement, reveal } */
  T.versus = (o) => {
    const L = o.left.items.length, R = o.right.items.length, rev = o.reveal !== false;
    return pass(o, { type: 'versus', title: o.title,
      html: `<div class="vs2">${[o.left, o.right].map((x, i) => `<div class="side c-${x.kind || 'navy'}"${st(!rev && i ? o.rightStep : null)}>
        <div class="top">${x.icon ? `<span class="ic">${ico(x.icon)}</span>` : ''}<div><h3>${x.title}</h3>${x.sub ? `<div class="sub">${x.sub}</div>` : ''}</div></div>
        <ul>${x.items.map((t, k) => `<li${st(rev ? 1 + k + (i ? L : 0) : null)}>${t}</li>`).join('')}</ul></div>`).join('')}</div>` +
        (o.statement ? `<div class="vs-take"${st(rev ? L + R + 1 : o.statementStep)}><span class="ic">${ico(o.statementIcon || 'user')}</span>${o.statement}</div>` : '') });
  };

  /** Diagram slide. o: { title, svg (Dg.svg …), side (HTML column), sideW = 480, caption } */
  T.diagram = (o) => pass(o, { type: 'diagram', title: o.title,
    html: o.side ? `<div class="row" style="height:100%;gap:56px"><div class="col" style="height:100%;flex:1">${o.svg}</div><div style="width:${o.sideW || 480}px;flex:none">${o.side}</div></div>`
      : `<div style="height:100%;display:flex;flex-direction:column">${o.svg}${o.caption ? `<p class="note" style="margin:12px 0 0">${o.caption}</p>` : ''}</div>` });

  /** Code / terminal / log. o: { title, blocks: [{ title, lines, cls, step }], side, cols } */
  T.code = (o) => pass(o, { type: 'code', title: o.title,
    html: `<div class="row" style="gap:44px">${o.blocks.map((b) => `<div class="col">${T.codeBlock(b.lines, b)}</div>`).join('')}${o.side ? `<div style="width:${o.sideW || 440}px;flex:none">${o.side}</div>` : ''}</div>` });

  /** Dashboard row of metric tiles, optional charts below. o: { title, tiles, charts: [Ch.line …], cols, below } */
  T.metrics = (o) => pass(o, { type: 'metrics', title: o.title,
    html: T.tiles(o.tiles, o) + (o.charts ? `<div class="grid2" style="margin-top:34px">${o.charts.join('')}</div>` : '') + (o.below || '') });

  /** Charts. o: { title, charts: [Ch.line …], cols = 2, below } */
  T.chart = (o) => pass(o, { type: 'chart', title: o.title,
    html: `<div style="display:grid;grid-template-columns:repeat(${o.cols || Math.min(2, o.charts.length)},1fr);gap:26px 48px">${o.charts.join('')}</div>${o.below || ''}` });

  /** Incident / change timeline. o: { title, events: [{ t, e, kind (fail|ok|warn|ai|data) }], reveal, side } */
  T.timeline = (o) => pass(o, { type: 'timeline', title: o.title,
    html: `<div class="row"><div class="col"><div class="timeline">${o.events.map((x, i) => `<div class="tl ${x.kind || ''}"${st(o.reveal ? i + 1 : x.step)}><div class="t">${x.t}</div><div class="e">${x.e}</div></div>`).join('')}</div></div>${o.side ? `<div style="width:${o.sideW || 480}px;flex:none">${o.side}</div>` : ''}</div>` });

  /** Cards. Plain cards show heading + detail in a grid. Hypothesis cards (any card with `struck` or `yes`) become a
      list of white rows that play out: each starts as a heading only; on its step a ruled-out row gets a ✕ and its
      evidence, and the `yes` row gets a ✓, its evidence and a green outline. cards: [{ h, d, struck: step, yes: step, step }]. o: { title, cols, statement } */
  T.cards = (o) => {
    const hyp = o.cards.some((c) => c.struck != null || c.yes != null);
    return pass(o, { type: 'cards', title: o.title,
      html: (o.intro ? `<p class="lead" style="margin-bottom:24px">${o.intro}</p>` : '') + (hyp
        ? `<div class="cards hyplist">${o.cards.map((c, i) => `<div class="cardx" data-i="${i}"${st(c.step)}><span class="mk"></span><div class="h">${c.h}</div><div class="d">${c.d || ''}</div></div>`).join('')}</div>`
        : `<div class="cards" style="--cols:${o.cols || 3}">${o.cards.map((c, i) => `<div class="cardx" data-i="${i}"${st(c.step)}><div class="h">${c.h}</div>${c.d ? `<div class="d">${c.d}</div>` : ''}</div>`).join('')}</div>`) +
        (o.statement ? `<div class="statement" style="margin-top:36px"${st(o.statementStep)}>${o.statement}</div>` : ''),
      steps: o.steps != null ? o.steps : Math.max(0, ...o.cards.flatMap((c) => [c.struck || 0, c.yes || 0, c.step || 0]), o.statementStep || 0),
      mount(body, ctx) {
        const box = body.querySelector('.cards');
        ctx.onStep((s) => {
          let solved = false;
          o.cards.forEach((c, i) => {
            const e = body.querySelector(`.cardx[data-i="${i}"]`);
            e.classList.toggle('struck', c.struck != null && s >= c.struck);
            const y = c.yes != null && s >= c.yes; e.classList.toggle('yes', y); solved = solved || y;
          });
          box.classList.toggle('solved', solved);
        });
      } });
  };

  /** Conversation. turns: [{ who, text, side: 'q'|'a', bad, step }]. o: { title, side (HTML column) } */
  T.chat = (o) => pass(o, { type: 'chat', title: o.title,
    html: `<div class="row" style="align-items:center;height:100%"><div class="col"><div class="chat">${o.turns.map((x) => `<div class="who ${x.side === 'a' ? 'r' : ''}"${st(x.step)}>${x.who}</div><div class="msg ${x.side || 'q'} ${x.bad ? 'bad' : ''}"${st(x.step)}>${x.text}</div>`).join('')}</div></div>${o.side ? `<div class="col">${o.side}</div>` : ''}</div>` });

  /** Interactive (simulator / demo). o: { title, html, mount(body, ctx), resetOnEnter } */
  T.interactive = (o) => pass(o, { type: 'interactive', tag: o.tag || 'Try it', title: o.title, html: o.html, mount: o.mount, resetOnEnter: o.resetOnEnter });

  /** Misconception: the belief, then (click) what is true. Explanations go in the notes. o: { title, myth, fact } */
  T.misconception = (o) => pass(o, { type: 'misconception', tag: 'Misconception', title: o.title,
    html: `<div class="mc"><div class="mc-row myth"><span class="mk">✕</span><div><div class="lab">A common belief</div><div class="tx">${o.myth}</div></div></div>
      <div class="mc-row fact" data-step="1"><span class="mk">✓</span><div><div class="lab">What is actually true</div><div class="tx">${o.fact}</div></div></div></div>` });

  /** Knowledge check: the question, four answer tiles; one click marks the right tile and shows why.
      o: { title, question, options, correct, answer, trap } */
  T.check = (o) => pass(o, { type: 'knowledge-check', title: o.title || 'Check your understanding',
    html: `<div class="qz"><div class="qz-q">${o.question}</div>
      <div class="qz-opts">${(o.options || []).map((t, i) => `<div class="qz-o${i === o.correct ? ' right' : ''}"><span class="L">${String.fromCharCode(65 + i)}</span><span class="t">${t}</span></div>`).join('')}</div>
      <div class="qz-why" data-step="1"><span class="ok">✓</span><div><b>${o.options ? String.fromCharCode(65 + o.correct) + '. ' : ''}${o.answer}</b>${o.trap ? `<div class="trap">Common trap: ${o.trap}</div>` : ''}</div></div></div>`,
    mount(body, ctx) { ctx.onStep((s) => body.querySelector('.qz').classList.toggle('shown', s >= 1)); } });

  /** Terminology from the deck glossary (single source): one tile per term with its short meaning, one per click.
      The full definition stays in the glossary panel (G). o: { title, terms: ['Token', …], reveal (default true), cols } */
  T.terminology = (o) => pass(o, { type: 'terminology', title: o.title || 'Terms you will use',
    html: () => `<div class="terms" style="--cols:${o.cols || 3}">${o.terms.map((n, i) => {
      const t = Deck.terms.find((x) => x.term.toLowerCase() === n.toLowerCase());
      if (!t) console.error('terminology: term not in glossary:', n);
      return `<div class="term"${st(o.reveal !== false ? i + 1 : null)}><div class="tn">${t ? t.term : n}</div><div class="ts">${t ? (t.short || t.def) : '<span class="c-fail">missing from glossary</span>'}</div></div>`;
    }).join('')}</div>`, steps: o.reveal !== false ? o.terms.length : 0 });

  /** Journey across weeks or sessions. stops: [{ n, t, m, state: 'done'|'now' }]. o: { title, cols } */
  T.journey = (o) => pass(o, { type: 'journey', title: o.title,
    html: `<div class="journey" style="--cols:${o.cols || Math.min(5, o.stops.length)}">${o.stops.map((x) => `<div class="stop ${x.state || ''}"><div class="track"><div class="dot"></div></div><div class="n">${x.n}</div><div class="t">${x.t}</div>${x.m ? `<div class="m">${x.m}</div>` : ''}</div>`).join('')}</div>${o.below || ''}` });

  /** Summary: points revealed one by one, then what comes next. o: { title, items, next: { label, title, text } } */
  T.summary = (o) => pass(o, { type: 'summary', title: o.title || 'What to take away',
    html: `<div class="row" style="gap:48px;align-items:stretch"><div class="col" style="flex:2.2">${T.points(o.items.map((it) => (typeof it === 'string' ? it : { ...it, kind: null })), { cols: o.cols || 2, reveal: true })}</div>
      ${o.next ? `<div class="col next-tile" data-step="${o.items.length + 1}"><div class="lab">${o.next.label || 'Next'}</div><div class="h">${o.next.title}</div><div class="d">${o.next.text || ''}</div></div>` : ''}</div>` });

  /** End slide. */
  T.end = (o) => pass(o, { type: 'end', layout: 'end', title: o.title,
    html: `<div class="t-kicker">${o.kicker || ''}</div><div class="t-h1" style="margin:18px auto 14px">${o.title}</div>${o.lead ? `<div class="t-desc" style="margin:0 auto">${o.lead}</div>` : ''}` });

  /* ---------------- minimal-text slides ---------------- */
  /** Bullets slide: one point per click. o: { title, items, lg, side (HTML/visual on the right), sideW } */
  T.bulletsSlide = (o) => pass(o, { type: 'bullets', title: o.title,
    html: o.side ? `<div class="row" style="align-items:center;height:100%;gap:72px"><div class="col">${T.bullets(o.items, o)}</div><div style="width:${o.sideW || 620}px;flex:none">${o.side}</div></div>` : T.bullets(o.items, o) });

  /** Section divider: big emoji or icon, title, one line. o: { icon, title, sub } */
  T.section = (o) => pass(o, { type: 'section', layout: 'section', title: o.title,
    html: `<div class="section">${o.icon ? `<div class="sec-ic">${ico(o.icon)}</div>` : ''}<h1>${o.title}</h1>${o.sub ? `<p>${o.sub}</p>` : ''}</div>` });

  /** Agenda with minutes; `now` marks the current item. o: { title, items: [{ h, d, min, now }] } */
  T.agenda = (o) => pass(o, { type: 'agenda', title: o.title || 'Agenda',
    html: `<div class="agenda${o.items.length > 6 ? ' two' : ''}">${o.items.map((x, i) => `<div class="no ${x.now ? 'now' : ''}">${String(i + 1).padStart(2, '0')}</div><div class="it ${x.now ? 'now' : ''}"><b>${x.h}</b>${x.d ? `<span>${x.d}</span>` : ''}</div>`).join('')}</div>` });

  /** Big numbers. o: { title, items: [{ v, l, d, kind }], reveal (default true), cols } */
  T.stats = (o) => pass(o, { type: 'stats', title: o.title,
    html: `<div class="stats ${o.items.length === 1 ? 'one' : ''}" style="--cols:${o.cols || o.items.length}">${o.items.map((x, i) => `<div class="stat ${x.kind || ''}"${st(o.reveal !== false && o.items.length > 1 ? i + 1 : null)}><div class="v">${x.v}</div><div class="l">${x.l}</div>${x.d ? `<div class="d">${x.d}</div>` : ''}</div>`).join('')}</div>${o.below || ''}` });

  /** Figure helper: image or video file (relative to the deck). Missing files show a labelled placeholder. */
  T.figure = (src, o = {}) => `<figure class="img ${o.shadow !== false ? 'shadow' : ''} ${o.cover ? 'cover' : ''}"${st(o.step)}><div class="frame">${
    /\.(mp4|webm)$/i.test(src) ? `<video src="${src}" ${o.autoplay ? 'autoplay muted loop' : 'controls'} playsinline></video>` : `<img src="${src}" alt="${esc(o.alt || o.caption || '')}" onerror="this.outerHTML='<div class=missing>Image not found<br><code>${esc(src)}</code></div>'">`
  }${o.hot || ''}</div>${o.caption ? `<figcaption>${o.caption}</figcaption>` : ''}</figure>`;

  /** Image slide. o: { title, src, caption, alt, side (bullets/HTML on the right), sideW, cover } */
  T.image = (o) => pass(o, { type: 'image', title: o.title,
    html: o.side ? `<div class="row" style="height:100%;gap:64px;align-items:center"><div class="col" style="height:100%">${T.figure(o.src, o)}</div><div style="width:${o.sideW || 560}px;flex:none">${o.side}</div></div>` : T.figure(o.src, o) });

  /** Gallery. o: { title, items: [{ src, caption }], cols, h, reveal } */
  T.gallery = (o) => pass(o, { type: 'gallery', title: o.title,
    html: `<div class="gallery" style="--cols:${o.cols || Math.min(3, o.items.length)};--gh:${o.h || 300}px">${o.items.map((x, i) => T.figure(x.src, { ...x, step: o.reveal ? i + 1 : null })).join('')}</div>` });

  /** Annotated screenshot: numbered hotspots appear one per click with their explanation.
      o: { title, src, spots: [{ x, y (percent), t, kind }], sideW } */
  /* Place each spot in empty space next to what it marks (x, y in % of the image), never on top of text. */
  T.hotspots = (o) => pass(o, { type: 'hotspots', title: o.title,
    html: `<div class="row" style="height:100%;gap:56px;align-items:center"><div class="col" style="height:100%">${T.figure(o.src, { ...o, hot: o.spots.map((p, i) => `<div class="hot ${p.kind || ''}" style="left:${p.x}%;top:${p.y}%"${st(i + 1)}>${i + 1}</div>`).join('') })}</div>
      <div class="hotlist" style="width:${o.sideW || 520}px;flex:none">${o.spots.map((p, i) => `<div class="hi ${p.kind || ''}"${st(i + 1)}><b class="k">${i + 1}</b><span>${p.t}</span></div>`).join('')}</div></div>` });

  /** Quote. o: { text, cite, title (menus) } */
  T.quote = (o) => pass(o, { type: 'quote', layout: 'statement', title: o.title || 'Quote', html: `<blockquote class="bigquote">${o.text}${o.cite ? `<cite>${o.cite}</cite>` : ''}</blockquote>` });

  /** Process: vertical steps, one per click. o: { title, steps: [{ h, d, icon (name or emoji), kind }], reveal (default true), side, sideW } */
  T.process = (o) => pass(o, { type: 'process', title: o.title,
    html: `<div class="row" style="align-items:center;width:100%;gap:72px"><div class="col"><div class="vsteps">${o.steps.map((x, i) => `<div class="vs ${x.kind ? 'c-' + x.kind : ''}"${st(o.reveal !== false ? i + 1 : null)}><div class="k">${i + 1}</div>${x.icon ? `<div class="pic">${ico(x.icon)}</div>` : '<div></div>'}<div><div class="h">${x.h}</div>${x.d ? `<div class="d">${x.d}</div>` : ''}</div></div>`).join('')}</div></div>${o.side ? `<div style="width:${o.sideW || 560}px;flex:none">${o.side}</div>` : ''}</div>` });

  /** 2×2 matrix. o: { title, x: 'axis label →', y: 'axis label →', q: [topLeft, topRight, bottomLeft, bottomRight] each { h, d, items, kind }, reveal } */
  T.matrix = (o) => pass(o, { type: 'matrix', title: o.title,
    html: `<div class="matrix"><div class="ylab">${o.y || ''}</div>${o.q.map((x, i) => `<div class="q ${x.kind || ''}"${st(o.reveal !== false ? i + 1 : null)}><div class="h">${x.h}</div>${x.d ? `<div class="d">${x.d}</div>` : ''}${(x.items || []).map((t) => `<div class="it">${t}</div>`).join('')}</div>`).join('')}<div></div><div class="xlab">${o.x || ''}</div></div>` });

  /** Checklist learners tick live (state kept per slide). o: { title, items: [{ t, sub }] or strings } */
  T.checklist = (o) => pass(o, { type: 'checklist', title: o.title,
    html: `<div class="checklist">${o.items.map((x) => { const c = typeof x === 'string' ? { t: x } : x; return `<label><input type="checkbox"><span>${c.t}${c.sub ? `<small>${c.sub}</small>` : ''}</span></label>`; }).join('')}</div>`,
    mount(body, ctx) { body.querySelectorAll('.checklist input').forEach((i) => ctx.on(i, 'change', () => i.closest('label').classList.toggle('done', i.checked))); } });

  /** Poll: count hands with + / − (buttons show on mouse move), then one click reveals the answer.
      o: { title, question, options, correct, why } */
  T.poll = (o) => pass(o, { type: 'poll', title: o.title || 'Quick poll',
    html: `<div class="qz">${o.question ? `<div class="qz-q">${o.question}</div>` : ''}<div class="poll2">${o.options.map((t, i) => `<div class="opt" data-i="${i}"><span class="L">${String.fromCharCode(65 + i)}</span><span class="t">${t}</span><div class="bar"><i style="width:0"></i></div><span class="c">0</span><div class="btns"><button class="btn" data-d="-1" aria-label="minus">−</button><button class="btn" data-d="1" aria-label="plus">+</button></div></div>`).join('')}</div>
      ${o.correct != null ? `<div class="qz-why" data-step="1"><span class="ok">✓</span><div><b>${String.fromCharCode(65 + o.correct)}. ${o.options[o.correct]}</b>${o.why ? `<div class="trap">${o.why}</div>` : ''}</div></div>` : ''}</div>`,
    mount(body, ctx) {
      const n = o.options.map(() => 0), draw = () => { const m = Math.max(1, ...n); body.querySelectorAll('.opt').forEach((e, i) => { e.querySelector('.c').textContent = n[i]; e.querySelector('.bar i').style.width = (100 * n[i] / m) + '%'; }); };
      body.querySelectorAll('.opt').forEach((e) => e.querySelectorAll('button').forEach((b) => ctx.on(b, 'click', () => { const i = +e.dataset.i; n[i] = Math.max(0, n[i] + +b.dataset.d); draw(); })));
      if (o.correct != null) ctx.onStep((s) => { body.querySelector('.qz').classList.toggle('shown', s >= 1); body.querySelectorAll('.opt').forEach((e, i) => e.classList.toggle('right', i === o.correct)); });
    } });

  /** Lab brief: steps on the left (one per click), each with an optional terminal command; goal and the question to answer on the right.
      o: { title, goal, steps: [{ h, d, cmd, phase, check }], reveal (default true) } — a step with `check` is the question learners answer. */
  T.lab = (o) => {
    const steps = o.steps.filter((x) => !x.check), q = o.steps.find((x) => x.check), rev = o.reveal !== false;
    let ph = null;
    const rows = steps.map((x, i) => {
      const head = x.phase && x.phase !== ph ? `<div class="lphase"${st(rev ? i + 1 : null)}>${(ph = x.phase)}</div>` : '';
      return head + `<div class="ls"${st(rev ? i + 1 : null)}><div class="k">${i + 1}</div><div class="lb"><div class="h">${x.h}${x.d ? `<span class="d">${x.d}</span>` : ''}</div>${x.cmd ? `<div class="term"><span class="pr">$</span><span class="cm">${window.Hl ? Hl.code(x.cmd, x.lang || 'bash') : esc(x.cmd)}</span></div>` : ''}</div></div>`;
    }).join('');
    return pass(o, { type: 'lab', title: o.title,
      html: `<div class="lab2"><div class="lsteps">${rows}</div><div class="lside">
        ${o.goal ? `<div class="lgoal"><div class="lab-l">Goal</div><div class="tx">${o.goal}</div></div>` : ''}
        ${q ? `<div class="lq"${st(rev ? steps.length + 1 : null)}><div class="lab-l">Then answer</div><div class="tx">${q.h}</div>${q.d ? `<div class="d">${q.d}</div>` : ''}</div>` : ''}</div></div>` });
  };

  /** Cheat sheet (reference, no reveal). o: { title, cols, groups: [{ h, rows: [[code, meaning]] }] } */
  T.cheatsheet = (o) => pass(o, { type: 'cheatsheet', title: o.title,
    html: `<div class="cheat" style="--cols:${o.cols || 3}">${o.groups.map((g) => `<div class="cs"><h4>${g.h}</h4>${g.rows.map(([c, m]) => `<div><code>${esc(c)}</code><span>${m}</span></div>`).join('')}</div>`).join('')}</div>` });

  /** FAQ: question shown, answer on click. o: { title, items: [{ q, a }] } */
  T.faq = (o) => pass(o, { type: 'faq', title: o.title || 'Questions you may have',
    html: `<div class="faq">${o.items.map((x, i) => `<div><div class="fq">${x.q}</div><div class="fa"${st(i + 1)}>${x.a}</div></div>`).join('')}</div>` });

  /** Funnel: a real funnel shape, one level per click; labels and values on the right.
      Grey by default; give the level that matters a `kind` (e.g. 'fail'). o: { title, unit, levels: [{ t, v, kind }] } */
  T.funnel = (o) => {
    const n = o.levels.length, bh = 96, gap = 10, W = 1400, fw = 700, H = n * bh + (n - 1) * gap;
    const C = { fail: '#C81E1E', ok: '#15803D', ai: '#7C3AED', data: '#2563EB', ctl: '#965B0B' };
    const grey = (i) => ['#14213D', '#4B5563', '#9CA3AF', '#C9CED6', '#E5E7EB'][Math.min(i, 4)];
    const wAt = (y) => fw - (fw * 0.72) * (y / H);
    const fmt = (v) => (typeof v === 'number' ? v.toLocaleString('en-IN') : v);
    const body = o.levels.map((x, i) => {
      const y0 = i * (bh + gap), y1 = y0 + bh, w0 = wAt(y0), w1 = wAt(y1), cx = fw / 2;
      const fill = x.kind ? C[x.kind] : grey(i), tc = x.kind ? C[x.kind] : '#14213D';
      return `<g${st(o.reveal !== false ? i + 1 : null)}><path d="M${cx - w0 / 2} ${y0}H${cx + w0 / 2}L${cx + w1 / 2} ${y1}H${cx - w1 / 2}Z" fill="${fill}"/>` +
        `<line x1="${cx + w0 / 2 + 24}" y1="${y0 + bh / 2}" x2="${fw + 70}" y2="${y0 + bh / 2}" stroke="#E5E7EB" stroke-width="2"/>` +
        `<text x="${fw + 90}" y="${y0 + bh / 2 + 11}" style="font-size:31px;fill:${tc}">${x.t}</text>` +
        `<text x="${W}" y="${y0 + bh / 2 + 12}" text-anchor="end" style="font-size:36px;font-weight:600;fill:${tc}">${fmt(x.v)}${o.unit ? `<tspan style="font-size:22px;font-weight:400;fill:#4B5563"> ${o.unit}</tspan>` : ''}</text></g>`;
    }).join('');
    return pass(o, { type: 'funnel', title: o.title,
      html: `<svg class="dg funnel3" viewBox="0 0 ${W} ${H}" style="width:100%;max-height:600px" role="img" aria-label="${esc(String(o.title || 'Funnel').replace(/<[^>]+>/g, ''))}">${body}</svg>` });
  };

  /** RACI / responsibility table. o: { title, roles: [..], rows: [[task, 'R','A','C','I' …]] } */
  T.raci = (o) => pass(o, { type: 'raci', title: o.title,
    html: `<table class="data raci"><thead><tr><th>${o.taskLabel || 'Activity'}</th>${o.roles.map((r) => `<th style="text-align:center">${r}</th>`).join('')}</tr></thead><tbody>${o.rows.map((r, i) => `<tr${st(o.reveal ? i + 1 : null)}><td>${r[0]}</td>${r.slice(1).map((m) => `<td class="mk ${m}">${m || '·'}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <p class="note" style="margin-top:20px">R responsible · A accountable · C consulted · I informed</p>` });

  /* ---------------- explainer templates (added for "AI world for Ops/Infra") ---------------- */
  /** Translate: what they already know → the new idea, one row per click.
      o: { title, left='You already know', right='In the AI world', rows: [{ icon, from, to, d }], reveal (default true) } */
  T.translate = (o) => pass(o, { type: 'translate', title: o.title,
    html: `<div class="xl"><div class="xl-hd"><span>${o.left || 'You already know'}</span><span></span><span>${o.right || 'In the AI world'}</span></div>${o.rows.map((r, i) =>
      `<div class="xl-row"${st(o.reveal !== false ? i + 1 : null)}><div class="xl-a">${r.icon ? `<span class="xl-ic">${ico(r.icon)}</span>` : ''}${r.from}</div><div class="xl-ar">→</div><div class="xl-b">${r.to}${r.d ? `<small>${r.d}</small>` : ''}</div></div>`).join('')}</div>` });

  /** Analogy: a familiar thing ≈ the new thing, then a few points. o: { title, from: { icon, label, t }, to: { icon, label, t }, points: [..], caption } */
  T.analogy = (o) => {
    const box = (b, cls) => `<div class="an-box ${cls}"><div class="an-l">${b.icon ? `<span class="an-ic">${ico(b.icon)}</span>` : ''}${b.label}</div><div class="an-t">${b.t}</div></div>`;
    const pts = o.points || [];
    return pass(o, { type: 'analogy', title: o.title,
      html: `<div class="an">${box(o.from, 'from')}<div class="an-eq">≈</div><div${st(1)} style="display:contents">${box(o.to, 'to')}</div></div>` +
        (pts.length ? `<ul class="an-pts">${pts.map((t, i) => `<li${st(i + 2)}>${t}</li>`).join('')}</ul>` : '') +
        (o.caption ? `<p class="an-cap"${st(pts.length + 2)}>${o.caption}</p>` : '') });
  };

  /** Nested map: each ring sits inside the one before (outer → inner, one per click). o: { title, rings: [{ h, d }], side } */
  T.nested = (o) => {
    const ring = (i) => i >= o.rings.length ? '' : `<div class="nr${i === o.rings.length - 1 ? ' core' : ''}"${st(i + 1)}><div class="nr-h">${o.rings[i].h}${o.rings[i].d ? `<small>${o.rings[i].d}</small>` : ''}</div>${ring(i + 1)}</div>`;
    return pass(o, { type: 'nested', title: o.title,
      html: `<div class="row" style="gap:64px;align-items:center;height:100%"><div class="nest">${ring(0)}</div>${o.side ? `<div class="col">${o.side}</div>` : ''}</div>` });
  };

  /** Ladder: rungs from the bottom up, one per click. o: { title, rungs: [{ h, d, like }] } (rungs[0] is the bottom rung) */
  T.ladder = (o) => pass(o, { type: 'ladder', title: o.title,
    html: `<div class="ldr">${o.rungs.map((r, i) => ({ r, i })).reverse().map(({ r, i }) =>
      `<div class="ldr-r"${st(o.reveal !== false ? i + 1 : null)}><span class="ldr-n">${i}</span><span class="ldr-h">${r.h}</span><span class="ldr-d">${r.d || ''}</span>${r.like ? `<span class="ldr-like">${r.like}</span>` : ''}</div>`).join('')}</div>` });

  /** Stack: layers drawn top (apps) to bottom (hardware), revealed bottom-up. o: { title, head: ['Layer','You know it as'], layers: [{ h, d, like, icon }] } */
  T.stack = (o) => pass(o, { type: 'stack', title: o.title,
    html: `<div class="stk">${o.head ? `<div class="stk-hd"><span>${o.head[0]}</span><span>${o.head[1] || ''}</span></div>` : ''}${o.layers.map((l, i) =>
      `<div class="stk-l"${st(o.reveal !== false ? o.layers.length - i : null)}><div class="stk-a">${l.icon ? `<span class="xl-ic">${ico(l.icon)}</span>` : ''}<div><div class="stk-h">${l.h}</div>${l.d ? `<div class="stk-d">${l.d}</div>` : ''}</div></div><div class="stk-like">${l.like || ''}</div></div>`).join('')}</div>` });

  /** Groups: a few columns of plain lists, one column per click. o: { title, groups: [{ h, icon, items: [..] }], caption } */
  T.groups = (o) => pass(o, { type: 'groups', title: o.title,
    html: `<div class="grp" style="--cols:${o.groups.length}">${o.groups.map((g, i) => `<div class="grp-c"${st(o.reveal !== false ? i + 1 : null)}><div class="grp-h">${g.icon ? `<span class="xl-ic">${ico(g.icon)}</span>` : ''}${g.h}</div><ul>${g.items.map((t) => `<li>${t}</li>`).join('')}</ul></div>`).join('')}</div>${o.caption ? `<p class="an-cap"${st(o.reveal !== false ? o.groups.length + 1 : null)}>${o.caption}</p>` : ''}` });

  /** Tokens: a sentence split into tokens, pieces revealed one click, then a caption. o: { title, pieces: ['What', ' is', …], caption, count } */
  T.tokens = (o) => pass(o, { type: 'tokens', title: o.title,
    html: `<div class="toks-wrap"><div class="toks-src">${o.pieces.join('')}</div><div class="toks"${st(1)}>${o.pieces.map((t) => `<span>${t.replace(/ /g, '·')}</span>`).join('')}</div>${o.count ? `<div class="toks-n"${st(2)}>${o.count}</div>` : ''}${o.caption ? `<p class="an-cap"${st(o.count ? 3 : 2)}>${o.caption}</p>` : ''}</div>` });

  /** Define: a concept and its meaning, then points one per click. o: { title, term, icon, def, points: [..], caption } */
  T.define = (o) => { const pts = o.points || [];
    return pass(o, { type: 'define', title: o.title,
      html: `<div class="df">${o.icon ? `<span class="df-ic">${ico(o.icon)}</span>` : ''}<div><div class="df-term">${o.term}</div><div class="df-def">${o.def}</div></div></div>` +
        (pts.length ? `<ul class="an-pts">${pts.map((t, i) => `<li${st(i + 1)}>${t}</li>`).join('')}</ul>` : '') +
        (o.caption ? `<p class="an-cap"${st(pts.length + 1)}>${o.caption}</p>` : '') }); };

  /** Next token: a sentence, its candidate next tokens (click 1), the pick (click 2), a caption (click 3).
      o: { title, prefix, options: [{ t, p }], pick (index), caption } */
  T.nextToken = (o) => pass(o, { type: 'next-token', title: o.title,
    html: `<div class="nt"><div class="nt-s">${o.prefix} <span class="nt-gap"><span class="nt-blank">?</span><span class="nt-fill" data-step="2">${o.options[o.pick].t}</span></span></div>
      <div class="nt-opts" data-step="1">${o.options.map((x, i) => `<div class="nt-o${i === o.pick ? ' pick' : ''}"><span class="nt-t">${x.t}</span><span class="nt-bar"><i style="width:${x.p}%"></i></span><span class="nt-p">${x.p}%</span></div>`).join('')}</div>
      ${o.caption ? `<p class="an-cap" data-step="3">${o.caption}</p>` : ''}</div>`,
    mount(body, ctx) { ctx.onStep((k) => body.querySelector('.nt').classList.toggle('picked', k >= 2)); } });

  /** Dashboard: a monitoring screen with panels (value, unit, trend line, target), one panel per click.
      o: { title, name, range, status, panels: [{ l, v, u, s, data: [..], state: 'ok'|'warn'|'fail' }], reveal (default true) } */
  T.dashboard = (o) => {
    const line = (vals) => { const W = 300, H = 70, mn = Math.min(...vals), mx = Math.max(...vals), n = vals.length;
      const pts = vals.map((v, i) => [(W * i / (n - 1)).toFixed(1), (H - 6 - (H - 16) * ((v - mn) / ((mx - mn) || 1))).toFixed(1)]);
      const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join('');
      return `<svg class="db-line" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${d}L${W} ${H}L0 ${H}Z" class="a"/><path d="${d}" class="l"/></svg>`; };
    return pass(o, { type: 'dashboard', title: o.title,
      html: `<div class="db"><div class="db-top"><span class="db-name">${o.name || ''}</span><span class="db-pill">${o.range || 'Last 12 hours'}</span>${o.status ? `<span class="db-status"><i></i>${o.status}</span>` : ''}</div>
        <div class="db-grid" style="--cols:${o.cols || Math.min(4, o.panels.length)}">${o.panels.map((p, i) => `<div class="db-p ${p.state || 'ok'}"${st(o.reveal !== false ? i + 1 : null)}>
          <div class="db-l"><i></i>${p.l}</div><div class="db-v">${p.v}<span>${p.u || ''}</span></div>${p.data ? line(p.data) : ''}<div class="db-s">${p.s || ''}</div></div>`).join('')}</div></div>` });
  };

  /** Question: one big question, an optional hint, then the answer on the next click. o: { title, q, hint, answer, why } */
  T.question = (o) => pass(o, { type: 'question', layout: 'question', title: o.title || o.q,
    html: `<div class="qq"><div class="qq-badge">?</div><div class="qq-q">${o.q}</div>${o.hint ? `<div class="qq-hint">${o.hint}</div>` : ''}
      <div class="qq-a"${st(1)}><div class="qq-l">Answer</div><div class="qq-at">${o.answer}</div>${o.why ? `<div class="qq-why">${o.why}</div>` : ''}</div></div>` });

  /** Problem → solution: the problem first, the solution on the next click. o: { title, problem, pd, solution, sd, icon } */
  T.problem = (o) => pass(o, { type: 'problem', title: o.title,
    html: `<div class="ps"><div class="ps-c prob"><div class="ps-tag">Problem</div><div class="ps-t">${o.problem}</div>${o.pd ? `<div class="ps-d">${o.pd}</div>` : ''}</div>
      <div class="ps-ar"${st(1)}>→</div>
      <div class="ps-c sol"${st(1)}><div class="ps-tag">Solution</div><div class="ps-t">${o.solution}</div>${o.sd ? `<div class="ps-d">${o.sd}</div>` : ''}</div></div>` });

})();
