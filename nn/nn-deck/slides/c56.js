/* ===========================================================
   Chapter 56 — Momentum                              (Part 8 · CORE)
   Story: Ravi's training run crawls. With two weights on very different slopes,
   plain gradient descent bounces across a narrow valley and creeps along it.
   Momentum keeps a running sum of past gradients: flipping gradients cancel,
   consistent ones add up.
   Numbers: NN.ex.p08 (ravine L = ½(w₁² + 20w₂²), start (−9, 1); the bowl (w − 3)² from Ch 21).
   Maths: NN.optimizer.sgd / momentum, run by NN.part08.trace.
   =========================================================== */
(function () {
  const E = NN.ex.p08, C = E.ch56, RV = E.ravine, B = E.bowl, S = NN.scalar, P8 = NN.part08;
  const Q = P8.quad2(RV.c1, RV.c2);
  const tex = (v) => String(v).replace(/−/g, '-');
  const f2 = (v) => S.fmt(v, 2), f3 = (v) => S.fmt(v, 3), f4 = (v) => S.fmt(v, 4);
  const gd = P8.trace('sgd', { lr: C.lr }, Q.f, Q.grad, RV.start, C.steps);
  const mo = P8.trace('momentum', { lr: C.lr, beta: C.beta }, Q.f, Q.grad, RV.start, C.steps);
  const H1 = P8.trace('momentum', { lr: B.lr, beta: C.hand1d.beta }, B.fv, B.gv, [B.w0], C.hand1d.steps);
  const G1 = P8.trace('sgd', { lr: B.lr }, B.fv, B.gv, [B.w0], C.hand1d.steps);

  /* contour plot of the ravine: exact ellipses, minimum marked */
  const ravineGraph = (svg, box) => {
    const G = Plot.graph(svg, { x: RV.plot.x, y: RV.plot.y, box, xticks: RV.plot.xticks, yticks: RV.plot.yticks, xlabel: 'weight w₁ (gentle direction)', ylabel: 'weight w₂ (steep)' });
    const gc = G.layer();
    RV.levels.forEach((c) => {
      const d = Q.level(c).map((p, i) => `${i ? 'L' : 'M'}${G.sx(p[0]).toFixed(1)},${G.sy(p[1]).toFixed(1)}`).join('') + 'Z';
      Plot.el('path', { d, fill: 'none', stroke: Plot.C.loss[0], 'stroke-opacity': 0.28, 'stroke-width': 2 }, gc);
    });
    Plot.el('path', { d: `M${G.sx(0) - 9},${G.sy(0)} L${G.sx(0) + 9},${G.sy(0)} M${G.sx(0)},${G.sy(0) - 9} L${G.sx(0)},${G.sy(0) + 9}`, stroke: Plot.C.target[0], 'stroke-width': 3 }, G.plot);
    return G;
  };
  const pathD = (G, rows) => rows.map((r, i) => `${i ? 'L' : 'M'}${G.sx(r.w[0]).toFixed(1)},${G.sy(r.w[1]).toFixed(1)}`).join('');
  const drawPath = (G, layer, rows, style) => {
    Plot.el('path', { d: pathD(G, rows), fill: 'none', stroke: style.color, 'stroke-width': style.width || 3.5, 'stroke-dasharray': style.dash || null, 'stroke-linejoin': 'round' }, layer);
    rows.forEach((r) => Plot.el('circle', { cx: G.sx(r.w[0]), cy: G.sy(r.w[1]), r: style.r || 5, fill: style.fill || style.color }, layer));
  };
  /* display a loss that may be tiny or huge: 0.141, 1.7 × 10⁻⁷, 5.6 × 10⁵ */
  const sci = (v) => {
    if (v === 0 || (Math.abs(v) >= 1e-3 && Math.abs(v) < 1e4)) return f3(v);
    const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e;
    return `${S.fmt(m, 1)} × 10${String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`;
  };
  const GDS = { color: Plot.C.op[0], dash: '9 6', fill: '#fff' }, MOS = { color: Plot.C.navy[0] };
  const legendGM = (svg, x, y) => Plot.legend(svg, x, y, [{ kind: 'line', color: Plot.C.op[0], dash: '9 6', label: 'gradient descent' }, { kind: 'line', color: Plot.C.navy[0], label: 'momentum' }, { kind: 'line', color: Plot.C.loss[0], label: 'loss contour' }], 22);

  Deck.chapter({ id: 'c56', part: 8, num: 56, title: 'Momentum', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 56, part: 8, partTitle: 'Optimization and stable learning', chapterTitle: 'Momentum', questionStep: 1,
    question: 'Gradient descent only looks at the slope under its feet. What if it also remembered the direction it has been travelling?',
    spec: {
      id: 'c56-01', objective: 'Pose the chapter question: can remembering past gradients make descent faster and steadier?',
      notes: {
        prereq: 'Chapters 21–23 (gradient descent on L(w) = (w − 3)², learning rates), Chapter 54 (batches and epochs), Chapter 55 (the training loop: forward → loss → backward → update).',
        explain: 'Part 8 is about the UPDATE step of the training loop. Backpropagation gives us the gradient; the optimizer decides how to move. Today: the first improvement on plain gradient descent.',
        ask: '"A ball rolling down a hill — does it stop the moment the ground flattens?"',
        expect: 'No, it keeps rolling: it has momentum. Hold on to that picture.',
        next: 'What learners will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'See why plain descent struggles', d: 'zig-zag across a narrow valley, crawl along it', c: 'loss' },
      { h: 'Velocity is a running sum', d: 'v = β·v + g remembers past gradients', c: 'grad' },
      { h: 'Compute momentum updates', d: 'by hand, step by step', c: 'weight' },
      { h: 'Explain the damping', d: 'flipping gradients cancel, steady ones add up', c: 'pred' },
    ],
    footnote: 'Backpropagation still computes the gradient. Momentum only changes how we use it.',
    spec: {
      id: 'c56-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them in order.', prereq: 'Gradient descent update w ← w − η·g (Ch 21).', next: 'Ravi’s training run.' },
    },
  }));

  /* 3 ─ problem: the ravine (Layout B) */
  Deck.slide({
    id: 'c56-03', type: 'problem-statement', scene: 'Scene 1', title: 'Ravi’s training run zig-zags',
    subtitle: 'A small made-up loss with two weights, shaped like Ravi’s problem. Each red ellipse joins points of equal loss.',
    objective: 'See plain gradient descent bounce across a narrow valley and crawl along it.',
    concepts: ['Limits of plain gradient descent', 'Oscillation'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.45"><svg viewBox="0 0 900 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">The valley is <b>steep</b> across (w₂) and <b>gentle</b> along (w₁).</p>
        <p class="lead" data-step="1">Each step overshoots across the valley…</p>
        <p class="lead" data-step="2">…and moves only a little along it.</p>
        <div class="statement" data-step="3" style="margin-top:30px">After ${C.steps} steps the loss is still ${f2(gd[C.steps].loss)}.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = ravineGraph(svg, [110, 60, 760, 370]);
      drawPath(G, G.layer(), gd, GDS);
      Plot.legend(svg, 110, 22, [{ kind: 'line', color: Plot.C.op[0], dash: '9 6', label: 'gradient descent, η = ' + C.lr }, { kind: 'line', color: Plot.C.loss[0], label: 'equal-loss contour' }], 22);
      Plot.el('text', { x: G.sx(0) + 14, y: G.sy(0) + 32, 'font-size': 22, 'font-weight': 700, fill: Plot.C.target[0], text: 'minimum' }, svg);
      Plot.el('text', { x: G.sx(RV.start[0]) + 14, y: G.sy(RV.start[1]) - 10, 'font-size': 22, 'font-weight': 700, fill: Plot.C.op[0], text: 'start' }, svg);
    },
    notes: {
      objective: 'Feel the problem before naming it.',
      explain: `A toy loss for two weights, L(w₁, w₂) = ½(w₁² + 20 w₂²). The ellipses are contour lines: every point on one ellipse has the same loss, like height lines on a map. The minimum is at (0, 0). Start (${RV.start.join(', ')}), loss ${f2(gd[0].loss)}. Plain gradient descent with η = ${C.lr} for ${C.steps} steps.`,
      why: 'In real networks some weights sit on steep slopes and others on gentle ones (Chapter 59 shows that unscaled house features cause exactly this). One learning rate must suit both.',
      math: 'Steep across means a large second derivative in w₂ (20); gentle along means a small one in w₁ (1). The ratio 20 is the elongation of the valley.',
      ask: 'Why does the path cross the valley floor again and again instead of going straight to the minimum?',
      expect: `Each step is too long in w₂ and too short in w₁. Loss after ${C.steps} steps: ${f3(gd[C.steps].loss)} (start ${f2(gd[0].loss)}).`,
      whiteboard: 'Draw a long thin valley and a zig-zag path down it.',
      next: 'Look at the numbers of the first steps.',
    },
  });

  /* 4 ─ the numbers behind the zig-zag (Layout B) */
  Deck.slide({
    id: 'c56-04', type: 'numerical-example', title: 'Across the valley, the gradient keeps flipping sign',
    subtitle: `The valley from the last slide, gradient descent with η = ${C.lr}. For this loss, g₁ = w₁ and g₂ = 20 w₂.`,
    objective: 'Read oscillation from the signs of the gradient in the steep direction.',
    concepts: ['Oscillation', 'Direction consistency'],
    html: `<style>[data-id="c56-04"] table.data th{text-transform:none;letter-spacing:.02em;font-size:22px}</style>
    <table class="data" style="width:100%">
      <tr><th style="text-align:left">Step</th><th>w₁</th><th>gradient g₁</th><th>w₂</th><th>gradient g₂</th></tr>
      ${gd.slice(0, 4).map((r, i) => `<tr ${i ? `data-step="${i}"` : ''}><td style="text-align:left">${r.t}</td><td class="c-weight">${f2(r.w[0])}</td><td class="c-grad">${f2(Q.grad(r.w)[0])}</td><td class="c-weight">${f2(r.w[1])}</td><td class="c-grad b">${f2(Q.grad(r.w)[1])}</td></tr>`).join('')}
    </table>
    <div class="row" style="gap:60px;margin-top:40px">
      <p class="lead col" data-step="4"><b>w₂</b>: the sign flips every step. <span class="c-loss">Oscillation.</span></p>
      <p class="lead col" data-step="5"><b>w₁</b>: always the same sign, small steps. <span class="c-loss">Crawling.</span></p>
    </div>`,
    notes: {
      objective: 'Connect the picture to numbers.',
      explain: 'Reveal one step per click. In w₂ the gradient goes +20, −16, +12.8, −10.24: each step jumps across the valley floor and lands on the other side. In w₁ the gradient is −9, −8.19, −7.45: same direction every time.',
      math: 'g₁ = ∂L/∂w₁ = w₁; g₂ = ∂L/∂w₂ = 20 w₂. Update: w ← w − η g, η = 0.09. Example: w₂ = 1 − 0.09 × 20 = −0.8.',
      mistakes: 'Writing w₂ = 1 − 0.09 × 1 (forgetting the factor 20 in the gradient).',
      expect: 'w₂: 1, −0.8, 0.64, −0.51. w₁: −9, −8.19, −7.45, −6.78.',
      ask: 'Which direction would you like bigger steps in? Which smaller?',
      next: 'Why can’t we simply pick a better learning rate?',
    },
  });

  /* 5 ─ why one learning rate cannot fix it (Layout C) */
  Deck.slide(T.derive({
    title: 'One learning rate cannot suit both directions',
    intro: 'Each weight is multiplied by a fixed factor every step:',
    rows: [
      { lhs: '\\text{new }\\cw{w_2}', rhs: '\\cw{w_2} - \\eta\\cdot\\cg{20\\,w_2} = (1 - 20\\eta)\\,\\cw{w_2}', why: 'steep direction: gradient 20 w₂' },
      { lhs: '', rhs: `(1 - 20 \\times ${C.lr})\\,\\cw{w_2} = ${S.fmt(1 - 20 * C.lr, 2).replace('−', '-')}\\,\\cw{w_2}`, why: 'flips sign, shrinks slowly' },
      { lhs: '\\text{new }\\cw{w_1}', rhs: `\\cw{w_1} - \\eta\\cdot\\cg{w_1} = (1 - ${C.lr})\\,\\cw{w_1} = ${S.fmt(1 - C.lr, 2)}\\,\\cw{w_1}`, why: 'gentle direction: 9% per step' },
      { lhs: '\\eta', rel: '<', rhs: `\\dfrac{2}{20} = ${S.fmt(Q.maxLr, 2)}`, why: 'else the w₂ factor is below −1: w₂ grows and explodes' },
    ],
    result: 'The steep direction caps η; the gentle direction then crawls.',
    spec: {
      id: 'c56-05', objective: 'Show that the steepest direction limits the learning rate for every direction.',
      concepts: ['Limits of plain gradient descent'],
      notes: {
        objective: 'Understand the trade-off exactly.',
        prereq: 'Ch 23: too large a learning rate makes descent oscillate and diverge.',
        explain: 'Substitute the gradient into the update. The factor (1 − 20η) is −0.8 for η = 0.09: the sign flips (oscillation) and the size shrinks by only 20% per step. The gentle direction shrinks by (1 − η) = 0.91, only 9% per step.',
        math: 'If |1 − 20η| > 1, i.e. η > 0.1, w₂ grows every step: divergence. So η < 2/20. With η just under 0.1, w₁ still moves only about 10% of the way per step.',
        mistakes: 'Thinking a smaller η fixes the zig-zag for free: it does, but w₁ then crawls even more slowly.',
        expect: 'Factors −0.8 and 0.91. Limit η < 0.1.',
        ask: 'With η = 0.05, what are the two factors? (0 for w₂, a single jump to the floor; 0.95 for w₁, even slower.)',
        whiteboard: 'Two number lines: w₂ hopping −0.8× each step; w₁ creeping 0.91× each step.',
        next: 'An idea from physics.',
      },
    },
  }));

  /* 6 ─ the idea: velocity (Layout A) */
  Deck.slide(T.concept({
    title: 'Velocity: keep some of the previous step',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: 'β (keep 90%)', val: S.fmt(C.hand1d.beta, 1), c: 'z' },
        { lbl: 'old velocity', val: S.fmt(H1[1].state.v[0], 0), c: 'g' },
        { lbl: 'new gradient', val: S.fmt(H1[2].g[0], 0), c: 'g', step: 1 },
        { lbl: 'new velocity', val: S.fmt(H1[2].state.v[0], 0), c: 'g', step: 2 },
      ],
      ops: ['×', '+', '='],
      name: 'Velocity = a running sum of gradients', tex: '\\cg{v_t} = \\beta\\,\\cg{v_{t-1}} + \\cg{g_t}', capStep: 3,
    })}</div>`,
    takeaway: 'The step now follows the velocity, not just today’s gradient.', takeawayStep: 4,
    spec: {
      id: 'c56-06', subtitle: 'A rolling ball keeps its speed. Numbers: step 2 on the bowl L(w) = (w − 3)² from Chapter 21.', objective: 'Define velocity as β times the old velocity plus the new gradient.',
      concepts: ['Velocity'],
      notes: {
        objective: 'One new quantity: the velocity v.',
        explain: `Numbers from the bowl L(w) = (w − 3)² that learners know from Chapter 21. After step 1 the velocity is ${S.fmt(H1[1].state.v[0], 0)}. At step 2 the gradient is ${S.fmt(H1[2].g[0], 0)}. Keep 90% of the old velocity and add the new gradient: 0.9 × (−10) + (−8) = −17.`,
        why: 'If gradients keep pointing the same way, the velocity grows: we accelerate along the valley. If they flip, old and new partly cancel: the zig-zag is damped.',
        math: 'β (beta, the momentum coefficient) is between 0 and 1; 0.9 is common. g_t is the gradient at step t. v_t is the velocity after step t, starting from v₀ = 0. The velocity has the same units as the gradient.',
        mistakes: 'Multiplying the new gradient by β instead of the old velocity.',
        expect: '0.9 × (−10) + (−8) = −17.',
        ask: 'What happens with β = 0? (v = g: plain gradient descent.)',
        next: 'The complete update rule.',
      },
    },
  }));

  /* 7 ─ formula */
  Deck.slide(T.formula({
    title: 'The momentum update',
    tex: '\\cg{v_t} = \\beta\\,\\cg{v_{t-1}} + \\cg{g_t} \\qquad \\cw{w_t} = \\cw{w_{t-1}} - \\eta\\,\\cg{v_t}',
    legend: [
      { tex: '\\cg{g_t}', meaning: 'gradient at step t, from backpropagation' },
      { tex: '\\cg{v_t}', meaning: 'velocity: running sum of gradients, v₀ = 0' },
      { tex: '\\beta', meaning: 'momentum coefficient, 0 ≤ β < 1 (often 0.9)' },
      { tex: '\\eta', meaning: 'learning rate, as before' },
      { tex: '\\cw{w_t}', meaning: 'weight after step t' },
    ],
    reveal: true,
    spec: {
      id: 'c56-07', objective: 'Write the two momentum update equations and name every symbol.',
      concepts: ['Momentum update equations'],
      notes: {
        objective: 'Two lines: update the velocity, then step along it.',
        explain: 'Reveal one symbol per click. The only change from gradient descent: the step uses v_t instead of g_t.',
        math: 'This is the "heavy-ball" form used by NN.optimizer.momentum. Some libraries write v_t = β v_{t−1} + (1 − β) g_t; that version scales v by (1 − β), so the same behaviour needs a learning rate 1/(1 − β) times larger. With several weights, every weight has its own velocity, updated with the same rule.',
        mistakes: 'Updating w with the old velocity v_{t−1}. Compute v_t first, then w_t.',
        ask: 'Set β = 0. What do the two lines become? (w_t = w_{t−1} − η g_t.)',
        next: 'What exactly does the velocity remember?',
      },
    },
  }));

  /* 8 ─ unrolling: a weighted sum of past gradients (Layout C) */
  Deck.slide(T.derive({
    title: 'Velocity remembers every past gradient, fading',
    rows: [
      { lhs: '\\cg{v_t}', rhs: '\\cg{g_t} + \\beta\\,\\cg{v_{t-1}}', why: 'definition' },
      { lhs: '', rhs: '\\cg{g_t} + \\beta\\,\\cg{g_{t-1}} + \\beta^2\\,\\cg{v_{t-2}}', why: 'apply the rule again to v at t − 1' },
      { lhs: '', rhs: '\\cg{g_t} + 0.9\\,\\cg{g_{t-1}} + 0.81\\,\\cg{g_{t-2}} + 0.729\\,\\cg{g_{t-3}} + \\cdots', why: 'β = 0.9: older gradients count less' },
      { lhs: '\\cg{v}', rel: '\\to', rhs: '\\dfrac{\\cg{g}}{1-\\beta} = 10\\,\\cg{g}', why: 'if every gradient is the same g' },
    ],
    result: 'Steady gradients add up to a step up to 10× larger. Flipping gradients cancel.',
    spec: {
      id: 'c56-08', objective: 'Expand the velocity into a fading sum of past gradients.',
      concepts: ['Velocity', 'Direction consistency'],
      notes: {
        objective: 'See why momentum both accelerates and damps.',
        explain: 'Substitute the rule into itself. Each gradient is weighted by a power of β: 1, 0.9, 0.81, 0.729, … A gradient from 10 steps ago still counts 0.9¹⁰ ≈ 0.35.',
        math: 'Geometric series: 1 + β + β² + … = 1/(1 − β). With β = 0.9 that is 10; with β = 0.8 it is 5. 0.9³ = 0.729. If gradients alternate +g, −g, the sum is g(1 − β + β² − …) = g/(1 + β) ≈ 0.53 g: the oscillating part shrinks.',
        mistakes: 'Believing momentum always multiplies the step by 1/(1 − β). That holds only when gradients agree.',
        expect: 'Constant gradient: v → 10g (β = 0.9). Alternating ±g: |v| → g/1.9 ≈ 0.53 g.',
        ask: 'With β = 0.5, how much larger can the steady step become? (2×.)',
        whiteboard: 'Bar chart of the weights 1, 0.9, 0.81, 0.73 … fading to the left.',
        next: 'Compute momentum by hand on the bowl from Chapter 21.',
      },
    },
  }));

  /* 9 ─ step player: momentum on (w − 3)², operation by operation (Layout D) */
  const ops1 = [];
  for (let t = 1; t <= C.hand1d.steps; t++) {
    const r = H1[t], p = H1[t - 1], vPrev = p.state.v ? p.state.v[0] : 0;
    const tx = (v) => String(v).replace(/−/g, '-');
    ops1.push({ t, kind: 'g', txt: `\\(\\cg{g_${t}} = 2(${tx(S.paren(p.w[0], 3))} - 3) = \\cg{${tx(f2(r.g[0]))}}\\)` });
    ops1.push({ t, kind: 'v', txt: `\\(\\cg{v_${t}} = ${C.hand1d.beta} \\times ${tx(S.paren(vPrev, 2))} + ${tx(S.paren(r.g[0], 2))} = \\cg{${tx(f2(r.state.v[0]))}}\\)` });
    ops1.push({ t, kind: 'w', txt: `\\(\\cw{w_${t}} = ${tx(S.paren(p.w[0], 3))} - ${B.lr} \\times ${tx(S.paren(r.state.v[0], 2))} = \\cw{${tx(f3(r.w[0]))}}\\)` });
  }
  Deck.slide({
    id: 'c56-09', type: 'animation', tag: 'Step through', title: 'Momentum by hand, one operation at a time',
    subtitle: `The bowl L(w) = (w − 3)² from Chapter 21. Start w₀ = ${S.fmt(B.w0)}, η = ${B.lr}, β = ${C.hand1d.beta}. Subscript = step number.`,
    objective: 'Compute four momentum steps by hand: gradient, then velocity, then weight.',
    concepts: ['Momentum update equations', 'Comparison with gradient descent'],
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.05"><svg viewBox="0 0 820 500" style="width:100%"></svg><div class="pl" style="margin-top:8px"></div></div>
      <div class="col"><div class="oplist ops" style="font-size:22px;font-family:var(--font);line-height:1.38"></div>
        <div class="result" style="margin-top:20px">Momentum: weight <b class="wv c-weight"></b> · loss <b class="lv c-loss"></b></div></div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-3, 6], y: [0, 26], box: [90, 64, 690, 346], xticks: [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6], yticks: [0, 5, 10, 15, 20, 25], xlabel: 'weight w', ylabel: 'loss L(w)' });
      G.curve(B.f, { stroke: Plot.C.loss[0] });
      Plot.legend(svg, 90, 24, [{ kind: 'line', color: Plot.C.op[0], dash: '9 6', label: 'gradient descent' }, { kind: 'line', color: Plot.C.navy[0], label: 'momentum' }, { kind: 'line', color: Plot.C.loss[0], label: 'loss L(w)' }], 22);
      const gG = G.layer(), gM = G.layer();
      const list = body.querySelector('.ops');
      list.innerHTML = ops1.map((o) => `<div>${o.txt}</div>`).join('');
      const items = list.querySelectorAll('div');
      const render = (k) => {
        items.forEach((d, i) => { d.className = i < k - 1 ? 'done' : i === k - 1 ? 'cur' : ''; });
        const t = Math.floor(k / 3);                    // completed momentum steps
        gG.innerHTML = ''; gM.innerHTML = '';
        for (let s = 0; s <= t; s++) {
          if (s) Plot.el('line', { x1: G.sx(G1[s - 1].w[0]), y1: G.sy(G1[s - 1].loss), x2: G.sx(G1[s].w[0]), y2: G.sy(G1[s].loss), stroke: Plot.C.op[0], 'stroke-width': 2.5, 'stroke-dasharray': '9 6' }, gG);
          Plot.el('circle', { cx: G.sx(G1[s].w[0]), cy: G.sy(G1[s].loss), r: 9, fill: '#fff', stroke: Plot.C.op[0], 'stroke-width': 2.5 }, gG);
        }
        for (let s = 0; s <= t; s++) {
          if (s) Plot.el('line', { x1: G.sx(H1[s - 1].w[0]), y1: G.sy(H1[s - 1].loss), x2: G.sx(H1[s].w[0]), y2: G.sy(H1[s].loss), stroke: Plot.C.navy[0], 'stroke-width': 2.5 }, gM);
          Plot.el('circle', { cx: G.sx(H1[s].w[0]), cy: G.sy(H1[s].loss), r: s === t ? 11 : 7, fill: Plot.C.navy[0], stroke: '#fff', 'stroke-width': 2 }, gM);
        }
        body.querySelector('.wv').textContent = f3(H1[t].w[0]);
        body.querySelector('.lv').textContent = f3(H1[t].loss);
      };
      UI.player(body.querySelector('.pl'), ops1.length, render, ctx);
    },
    notes: {
      objective: 'Practise the three operations of one momentum step, in order.',
      explain: 'Each step is three operations: gradient at the current weight, then the new velocity, then the weight update. The navy line and filled dots are momentum; the grey dashed line with hollow circles is plain gradient descent with the same η. Subscripts here count steps (g₁ is the gradient at step 1).',
      math: `Momentum: w = ${H1.map((r) => f3(r.w[0])).join(', ')}. Gradient descent: w = ${G1.map((r) => f3(r.w[0])).join(', ')}. Velocities: ${H1.slice(1).map((r) => f2(r.state.v[0])).join(', ')}.`,
      expect: `After step 3 momentum reaches w = ${f3(H1[3].w[0])} (loss ${f3(H1[3].loss)}) while gradient descent is at ${f3(G1[3].w[0])} (loss ${f3(G1[3].loss)}). Step 4 overshoots to ${f3(H1[4].w[0])}: the ball rolls past the bottom.`,
      mistakes: 'Using the old velocity in the weight update; dropping the bracket around negative numbers: −2 − 0.1 × (−10) = −1, not −3.',
      ask: 'Before operation 11: will the weight pass 3? (Yes: the velocity is still large and negative.)',
      whiteboard: 'Three columns g, v, w; fill one row per step with the class.',
      experiments: ['Press Next slowly; ask for each number before revealing it.', 'Note the overshoot at step 4: momentum is not free.'],
      next: 'Now the valley with two weights.',
    },
  });

  /* 10 ─ direction consistency on the ravine (Layout B) */
  const mrow = (r) => `<td class="c-grad">${f2(r.g[0])}</td><td class="c-grad b">${f2(r.state.v[0])}</td><td class="c-grad">${f2(r.g[1])}</td><td class="c-grad b">${f2(r.state.v[1])}</td>`;
  Deck.slide({
    id: 'c56-10', type: 'step-calculation', title: 'In the valley: flips cancel, agreement adds up',
    subtitle: `Momentum on the two-weight valley, η = ${C.lr}, β = ${C.beta}. Each weight has its own velocity, starting at 0.`,
    objective: 'Compute two momentum steps on the valley and see the steep velocity cancel while the gentle one grows.',
    concepts: ['Direction consistency', 'Velocity'],
    html: `<style>[data-id="c56-10"] table.data th{text-transform:none;letter-spacing:.02em;font-size:22px}</style>
    <table class="data" style="width:100%">
      <tr><th style="text-align:left">Step</th><th>gradient for w₁</th><th>velocity for w₁</th><th>gradient for w₂</th><th>velocity for w₂</th></tr>
      <tr><td style="text-align:left">1</td>${mrow(mo[1])}</tr>
      <tr data-step="1"><td style="text-align:left">2</td>${mrow(mo[2])}</tr>
    </table>
    <div style="margin-top:28px;font-size:30px;line-height:1.8">
      <div data-step="2">w₂, step 2: \\(\\cg{v} = ${C.beta} \\times ${tex(f2(mo[1].state.v[1]))} + ${tex(S.paren(mo[2].g[1], 2))} = \\mathbf{\\cg{${tex(f2(mo[2].state.v[1]))}}}\\) <span class="muted" style="font-size:26px">  opposite pushes cancel: 16 shrinks to 6</span></div>
      <div data-step="3">w₁, step 2: \\(\\cg{v} = ${C.beta} \\times ${tex(S.paren(mo[1].state.v[0], 2))} + ${tex(S.paren(mo[2].g[0], 2))} = \\mathbf{\\cg{${tex(f2(mo[2].state.v[0]))}}}\\) <span class="muted" style="font-size:26px">  same direction: 8.19 grows to 12.69</span></div>
    </div>
    <div class="statement" data-step="4" style="margin-top:30px">Momentum damps the zig-zag and speeds up the crawl.</div>`,
    notes: {
      objective: 'The key mechanism, with numbers.',
      explain: 'Careful: on this slide the subscripts 1 and 2 name the two weights, not steps. Step 1 is identical to gradient descent (v = g). At step 2 the steep gradient has flipped to −16: 0.5 × 20 − 16 = −6, so the push across the valley is 6 instead of 16. Along the valley the gradient is still negative: the velocity grows from −9 to −12.69 instead of −8.19.',
      math: `Gradients come from g = (w₁, 20 w₂). After step 1: w = (${f2(mo[1].w[0])}, ${f2(mo[1].w[1])}). After step 2: w = (${f3(mo[2].w[0])}, ${f2(mo[2].w[1])}); compare gradient descent (${f3(gd[2].w[0])}, ${f2(gd[2].w[1])}). With β = 0.8 the cancellation would be exact: 0.8 × 20 − 16 = 0.`,
      expect: `v₂ = −6, v₁ = −12.69. In step 2 momentum’s w₁ moved ${f2(mo[1].w[0] - mo[2].w[0]).replace('−', '')}; gradient descent’s only ${f2(gd[1].w[0] - gd[2].w[0]).replace('−', '')}. Momentum’s w₂ jumped only ${f2(mo[1].w[1] - mo[2].w[1]).replace('−', '')} across the valley; gradient descent’s ${f2(gd[2].w[1] - gd[1].w[1])}.`,
      mistakes: 'Forgetting that each weight has its own velocity; mixing v₁ and v₂.',
      ask: 'Which β would make v₂ exactly 0 here? (β = 0.8: 0.8 × 20 = 16.)',
      next: 'Watch the whole race and turn the knobs.',
    },
  });

  /* 11 ─ experiment: GD vs momentum race (Layout D) */
  const X = C.explore;
  Deck.slide({
    id: 'c56-11', type: 'graph-exploration', tag: 'Try it', title: 'Optimizer race: gradient descent vs momentum',
    subtitle: 'Same start, same loss, same learning rate. Change η, β and the number of steps.',
    objective: 'Explore how β and η change the momentum path compared with plain gradient descent.',
    concepts: ['Comparison with gradient descent', 'Oscillation'],
    resetOnEnter: false,
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.5"><svg viewBox="0 0 900 540" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 24px">
        <div class="calc"></div>
        <div class="io-out" style="margin-top:12px">
          <div class="label">Loss after <span class="nst"></span> steps</div>
          <div class="row" style="gap:24px">
            <div class="readout"><div class="small muted">gradient descent</div><div class="v lg c-loss"></div></div>
            <div class="readout"><div class="small muted">momentum</div><div class="v lm c-loss"></div></div>
          </div>
        </div>
        <div class="btns no-print" style="margin-top:12px;justify-content:space-between"><span class="small muted msg"></span><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = ravineGraph(svg, [110, 64, 760, 380]);
      legendGM(svg, 110, 24);
      const gl = G.layer(), off = G.layer(G.over);
      UI.controls(body.querySelector('.calc'), [
        { key: 'lr', name: 'Learning rate η', min: X.lr.min, max: X.lr.max, step: X.lr.step, value: X.lr.value, color: 'navy', decimals: 3 },
        { key: 'beta', name: 'Momentum β', min: X.beta.min, max: X.beta.max, step: X.beta.step, value: X.beta.value, color: 'grad', decimals: 2 },
        { key: 'n', name: 'Steps shown', min: 0, max: X.steps, step: 1, value: X.steps, color: 'op', decimals: 0 },
      ], ctx, ({ lr, beta, n }) => {
        n = Math.round(n);
        const a = P8.trace('sgd', { lr }, Q.f, Q.grad, RV.start, n), m = P8.trace('momentum', { lr, beta }, Q.f, Q.grad, RV.start, n);
        gl.innerHTML = ''; off.innerHTML = '';
        drawPath(G, gl, a, GDS); drawPath(G, gl, m, MOS);
        const out = [a[n], m[n]].some((r) => !G.inside(r.w[0], r.w[1]));
        body.querySelector('.nst').textContent = n;
        const fl = (v) => sci(v);
        body.querySelector('.lg').textContent = fl(a[n].loss);
        body.querySelector('.lm').textContent = fl(m[n].loss);
        body.querySelector('.msg').textContent = out ? 'A path has left the chart: it is diverging.' : '';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Let learners discover the effect of β and η.',
      explain: 'Grey dashed: gradient descent. Navy: momentum. Both start at (−9, 1) with the same η; β only affects momentum.',
      experiments: [
        `Defaults (η = ${C.lr}, β = ${C.beta}, 30 steps): gradient descent loss ${f3(gd[30].loss)}, momentum ${sci(mo[30].loss)}.`,
        'Set β = 0: the two paths coincide exactly (momentum with β = 0 is gradient descent).',
        'Set β = 0.8 or 0.95: the path overshoots the minimum along w₁ and swings back: too much memory.',
        'Set η = 0.11 (above 2/20): gradient descent diverges across the valley; momentum with β = 0.5 still converges (its limit is 2(1 + β)/20 = 0.15).',
        'Steps shown = 2: compare with the table on the previous slide.',
      ],
      math: 'For a quadratic valley, momentum is stable while η·(curvature) < 2(1 + β); plain descent needs η·(curvature) < 2.',
      ask: 'Which β gives the lowest loss after 30 steps for η = 0.09? (Around 0.5; 0.8 overshoots.)',
      mistakes: 'Judging only by the loss at one step: momentum’s loss can go up for a step while it is still converging faster overall.',
      next: 'A common misunderstanding.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Is momentum just a bigger learning rate?',
    myth: 'Momentum simply multiplies every step by 1/(1 − β).',
    fact: 'Only where gradients <b>agree</b>. Where they flip sign, they <b>cancel</b> inside the velocity and the step shrinks.',
    why: 'A bigger η would make the steep direction explode (η > 0.1). Momentum speeds up the gentle direction while calming the steep one: it is selective, not a scale factor.',
    spec: {
      id: 'c56-12', objective: 'Distinguish momentum from simply raising the learning rate.',
      notes: {
        explain: 'Belief, then fact (step 1), then why (step 2). Point back to the table: the push across the valley fell from 16 to 6 while v₁ grew to −12.69.',
        ask: 'Can momentum ever hurt? (Yes: too large a β overshoots, as in step 4 of the bowl, or the wide loops at β = 0.95.)',
        mistakes: 'Doubling η and β together "for speed" — the effects multiply.',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  const K = { v: 4, g: 2, beta: 0.5, lr: 0.1, w: 1 };
  const Kopt = NN.optimizer.momentum({ lr: K.lr, beta: K.beta }); Kopt.state.v = [K.v];
  const Kw = Kopt.step([K.w], [K.g])[0], Kv = Kopt.state.v[0];
  Deck.slide(T.check({
    question: `A weight is w = ${K.w}. Its velocity is v = ${K.v}. The new gradient is g = ${K.g}. With β = ${K.beta} and η = ${K.lr}, what are the new v and w?`,
    work: `<span class="math-sm" style="font-family:var(--font)">\\(\\cg{v} \\leftarrow \\beta\\,\\cg{v} + \\cg{g}\\)<br>\\(\\cw{w} \\leftarrow \\cw{w} - \\eta\\,\\cg{v}\\)</span>`,
    answer: `v = ${K.beta} × ${K.v} + ${K.g} = <b class="c-grad">${S.fmt(Kv, 2)}</b><br>w = ${K.w} − ${K.lr} × ${S.fmt(Kv, 2)} = <b class="c-weight">${S.fmt(Kw, 2)}</b>`,
    spec: {
      id: 'c56-13', objective: 'Compute one momentum update from given values.',
      notes: {
        explain: 'Give 30 seconds, then reveal.',
        expect: `v = ${S.fmt(Kv, 2)}, w = ${S.fmt(Kw, 2)}. Plain gradient descent would give w = ${S.fmt(K.w - K.lr * K.g, 2)}.`,
        mistakes: 'Updating w with the old v = 4 (gives 0.6).',
        ask: 'Is the gradient agreeing with the velocity here? (Yes, both positive, so the step grew.)',
        next: 'The new words.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the rolling ball to the symbols',
    rows: [
      ['the ball’s speed and direction', 'velocity', 'v', 'c-grad', 'this chapter'],
      ['how much speed is kept', 'momentum coefficient', 'β', '', 'this chapter'],
      ['bouncing across the valley', 'oscillation', '—', 'c-loss', 'this chapter'],
      ['lines of equal loss', 'contour lines', '—', 'c-loss', 'this chapter'],
      ['step length', 'learning rate', 'η', '', 'Chapter 21'],
    ],
    spec: {
      id: 'c56-14', objective: 'Map the physical picture to optimizer vocabulary and symbols.',
      notes: { explain: 'One row per click. "Heavy-ball method" is the name in optimisation books (Polyak, 1964).', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 56 in four takeaways',
    lines: [
      { h: 'Narrow valleys zig-zag', d: 'the steep direction caps η; the gentle one crawls', c: 'loss' },
      { h: 'Velocity = running sum', d: 'v = β·v + g, then w = w − η·v', c: 'grad' },
      { h: 'Three operations per step', d: 'gradient, velocity, weight', c: 'weight' },
      { h: 'Selective speed-up', d: 'flips cancel; agreement adds up (up to 10× for β = 0.9)', c: 'pred' },
    ],
    next: { num: 57, title: 'Adaptive optimizers', text: 'Give every weight its own step size: AdaGrad, RMSProp and Adam.' },
    spec: {
      id: 'c56-15', objective: 'Consolidate the chapter and preview Chapter 57.',
      notes: {
        explain: 'Reveal the four takeaways — the same four outcomes as the objectives.',
        ask: '"Momentum uses one β for all weights. Could each weight get its own step size instead?"',
        next: 'Chapter 57: adaptive optimizers scale each weight’s step by the size of its recent gradients.',
      },
    },
  }));
})();
