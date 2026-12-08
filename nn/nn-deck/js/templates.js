/* ===========================================================
   Slide templates. Each returns a slide spec for Deck.slide(...).
   Template names = the `type` recorded in curriculum.json and DESIGN-SYSTEM.md.
   Free-form slides set `type` themselves (concept, graph-exploration, ...).
   =========================================================== */
(function () {
  'use strict';
  const T = window.T = {};
  const pad = (n) => String(n).padStart(2, '0');
  T.TYPES = ['chapter-opening', 'learning-objective', 'problem-statement', 'concept', 'architecture-diagram', 'numerical-example',
    'data-table', 'comparison-table', 'formula', 'step-calculation', 'interactive-calculator', 'graph-exploration',
    'animation', 'misconception', 'knowledge-check', 'answer-reveal', 'terminology-bridge', 'chapter-summary'];

  /** 1. Chapter opening (white, navy edge) */
  T.opener = (o) => Object.assign({
    type: 'chapter-opening', layout: 'opener', title: `Chapter ${pad(o.num)} — ${o.chapterTitle}`,
    html: `<div style="padding-top:34px">
      <div class="t-kicker">Part ${o.part} · ${o.partTitle}</div>
      <div class="op-num">${pad(o.num)}</div>
      <div class="op-title">${o.chapterTitle}</div>
      <div class="op-q" ${o.questionStep ? `data-step="${o.questionStep}"` : ''}>${o.question}</div></div>`,
  }, o.spec);

  /* A "point" is a catchy card: short bold headline + one-line detail.
     Item = 'text' or { h, d, c (concept colour: input|weight|bias|act|pred|loss|grad), icon } */
  const point = (it, i, step) => {
    const o = typeof it === 'string' ? { h: it } : it;
    return `<div class="pt ${o.c ? 'c-' + o.c : ''}" ${step != null ? `data-step="${step}"` : ''}><div class="ic">${o.icon || i + 1}</div>
      <div><div class="h">${o.h}</div>${o.d ? `<div class="d">${o.d}</div>` : ''}</div></div>`;
  };
  T.points = (items, o = {}) => `<div class="points" style="--cols:${o.cols || 2}">${items.map((it, i) => point(it, i, o.reveal ? i + 1 : null)).join('')}</div>`;

  /** 2. Learning objectives: what learners will be able to DO, as point cards */
  T.objectives = (o) => Object.assign({
    type: 'learning-objective', title: o.title || 'By the end of this chapter you can…',
    html: `${T.points(o.items, { cols: o.cols || 2 })}
      ${o.footnote ? `<p class="note" style="margin-top:34px;display:inline-block">${o.footnote}</p>` : ''}`,
  }, o.spec);

  /** 9. Formula (KaTeX): equation plus a symbol legend — no symbol left undefined.
      o.tex: TeX source; o.legend: [{ tex, meaning }] */
  T.formula = (o) => Object.assign({
    type: 'formula', title: o.title, valign: 'center',
    html: `<div class="math-lg" style="text-align:center;margin:0 0 56px">\\[${o.tex}\\]</div>
      <table class="data" style="margin:0 auto;font-size:30px">${o.legend.map((r, i) => `<tr ${o.reveal ? `data-step="${i + 1}"` : ''}><td style="min-width:150px;padding-right:28px;text-align:center;white-space:nowrap" class="math-md">\\(${r.tex}\\)</td><td style="text-align:left">${r.meaning}</td></tr>`).join('')}</table>`,
  }, o.spec);

  /** Open mathematical composition (Layout A hero): labelled terms with large coloured values.
      terms: [{ lbl, val, c: 'x'|'w'|'b'|'a'|'y'|'l'|'g'|'t'|'z', step }] interleaved with ops: ['×', '=']
      name/tex: optional caption under a hairline. Returns HTML (use inside any slide). */
  T.compose = (o) => {
    const parts = [];
    o.terms.forEach((t, i) => {
      if (i) parts.push(`<span class="opr" ${t.step != null ? `data-step="${t.step}"` : ''}>${o.ops[i - 1]}</span>`);
      parts.push(`<div class="term ${t.c || 'z'}" ${t.step != null ? `data-step="${t.step}"` : ''} ${t.id ? `data-k="${t.id}"` : ''}><span class="lbl">${t.lbl}</span><span class="val">${t.val}</span></div>`);
    });
    const cap = o.name || o.tex ? `<div class="expr-cap" ${o.capStep != null ? `data-step="${o.capStep}"` : ''}>${o.name ? `<div class="name">${o.name}</div>` : ''}${o.tex ? `<div class="f math-md">\\(${o.tex}\\)</div>` : ''}</div>` : '';
    return `<div class="expr" style="${o.scale ? `zoom:${o.scale}` : ''}">${parts.join('')}</div>${cap}`;
  };

  /** Layout A — concept introduction: one dominant visual (hero), optional one-line explanation, one takeaway */
  T.concept = (o) => {
    if (!o.hero) throw new Error(`T.concept "${o.title}": hero is required (accepted: hero, line, lineStep, takeaway, takeawayStep, spec)`);
    return Object.assign({
    type: 'concept', title: o.title, bodyClass: 'lay-a',
    html: `<div class="hero">${o.hero}</div>
      ${o.line ? `<p class="lead" style="text-align:center;margin:18px 0 0" ${o.lineStep ? `data-step="${o.lineStep}"` : ''}>${o.line}</p>` : ''}
      ${o.takeaway ? `<div class="takeaway" ${o.takeawayStep ? `data-step="${o.takeawayStep}"` : ''}>${o.takeaway}</div>` : ''}`,
    }, o.spec);
  };

  /** Layout C — mathematical walkthrough: one transformation per reveal, vertically aligned on the relation.
      rows: [{ lhs, rel = '=', rhs, why }] in TeX; the first row is visible, each further row is one step.
      The last row is the result (bold). general → substitution → intermediate → final. */
  T.derive = (o) => Object.assign({
    type: 'step-calculation', title: o.title,
    html: `${o.intro ? `<p class="lead" style="margin:0 0 30px">${o.intro}</p>` : ''}
      <div class="derive math-md${o.size ? ' sized' : ''}" style="${o.size ? `--dfs:${o.size}px` : ''}">${o.rows.map((r, i) => {
        const st = i ? `data-step="${i}"` : '', fin = i === o.rows.length - 1 ? ' final' : '';
        return `<div class="lhs${fin}" ${st}>${r.lhs ? `\\(${r.lhs}\\)` : ''}</div><div class="rel" ${st}>\\(${r.rel || '='}\\)</div><div class="rhs${fin}" ${st}>\\(${r.rhs}\\)</div><div class="why" ${st}>${r.why || ''}</div>`;
      }).join('')}</div>
      ${o.result ? `<div class="statement" data-step="${o.rows.length}" style="margin-top:44px">${o.result}</div>` : ''}`,
  }, o.spec);

  /** 10. Step-by-step calculation: one line per reveal */
  T.steps = (o) => Object.assign({
    type: 'step-calculation', title: o.title,
    html: `${o.intro ? `<p class="lead">${o.intro}</p>` : ''}<div class="calc-steps" style="margin-top:20px">${o.lines.map((l, i) => `<div data-step="${i + 1}">${l}</div>`).join('')}</div>
      ${o.result ? `<div class="statement" data-step="${o.lines.length + 1}" style="margin-top:40px">${o.result}</div>` : ''}`,
  }, o.spec);

  /** 8. Comparison table */
  T.compare = (o) => Object.assign({
    type: 'comparison-table', title: o.title,
    html: `<table class="data" style="width:100%;font-size:26px"><tr>${o.cols.map((c) => `<th style="text-align:left">${c}</th>`).join('')}</tr>
      ${o.rows.map((r, i) => `<tr ${o.reveal ? `data-step="${i + 1}"` : ''}>${r.map((c) => `<td style="text-align:left">${c}</td>`).join('')}</tr>`).join('')}</table>
      ${o.statement ? `<div class="statement" style="margin-top:44px" ${o.reveal ? `data-step="${o.rows.length + 1}"` : ''}>${o.statement}</div>` : ''}`,
  }, o.spec);

  /** 14. Common misconception */
  T.misconception = (o) => Object.assign({
    type: 'misconception', tag: 'Misconception', title: o.title,
    html: `<div class="row" style="gap:70px"><div class="col myth"><div class="label">Tempting belief</div><div class="lead">${o.myth}</div></div>
      <div class="col fact" data-step="1"><div class="label">What is actually true</div><div class="lead">${o.fact}</div></div></div>
      ${o.why ? `<p class="note" data-step="2" style="margin-top:56px;max-width:1250px">${o.why}</p>` : ''}`,
  }, o.spec);

  /** 15 + 16. Knowledge check with answer reveal (step 1 reveals the answer) */
  T.check = (o) => Object.assign({
    type: 'knowledge-check', tag: 'Check', title: o.title || 'Check your understanding',
    html: `<div class="qa row" style="gap:56px"><div class="col" style="flex:1">
        <div class="q">${o.question}</div>
        ${o.options ? `<div class="opts">${o.options.map((t, i) => `<div class="${i === o.correct ? 'correct' : ''}">${String.fromCharCode(65 + i)}. ${t}</div>`).join('')}</div>` : ''}
        ${o.work ? `<div class="calc-steps" style="margin-top:28px">${o.work}</div>` : ''}</div>
      <div class="col"><p class="muted small">${o.prompt || 'Think, then commit to an answer before the reveal.'}</p>
        <div class="answer" data-step="1" style="margin-top:24px"><div class="label">Answer</div>${o.answer}</div></div></div>`,
    mount(body, ctx) { ctx.onStep((s) => body.querySelectorAll('.opts .correct').forEach((e) => e.classList.toggle('on-answer', s >= 1))); },
  }, o.spec);

  /** Terminology bridge: everyday words → course terms → symbols */
  T.bridge = (o) => Object.assign({
    type: 'terminology-bridge', title: o.title,
    html: `<table class="data" style="width:100%;font-size:28px"><tr><th>${o.heads ? o.heads[0] : 'Story word'}</th><th style="text-align:left">${o.heads ? o.heads[1] : 'Course term'}</th><th>${o.heads ? o.heads[2] : 'Symbol'}</th><th style="text-align:left">${o.heads ? o.heads[3] : 'First used'}</th></tr>
      ${o.rows.map((r, i) => `<tr data-step="${i + 1}"><td>${r[0]}</td><td style="text-align:left" class="b ${r[3] || ''}">${r[1]}</td><td class="sym ${r[3] || ''}" style="font-size:30px">${r[2]}</td><td style="text-align:left" class="muted small">${r[4] || ''}</td></tr>`).join('')}</table>`,
  }, o.spec);

  /** 17. Chapter summary: point cards revealed one by one, then the bridge to the next chapter */
  T.summary = (o) => Object.assign({
    type: 'chapter-summary', title: o.title,
    html: `<div class="row" style="gap:44px;align-items:stretch"><div class="col" style="flex:2.3">${T.points(o.lines, { cols: o.cols || 2, reveal: true })}</div>
      <div class="col next-card" data-step="${o.lines.length + 1}"><div class="label">${o.next.label || `Next · Chapter ${pad(o.next.num)}`}</div><div style="font-size:38px;font-weight:700;color:var(--navy);margin:8px 0 14px;line-height:1.2">${o.next.title}</div><div class="small muted">${o.next.text}</div></div></div>`,
  }, o.spec);
})();
