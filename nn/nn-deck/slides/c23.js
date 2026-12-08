/* ===========================================================
   Chapter 23 — Understanding learning rate     (Part 4 · How a neuron learns · EXPERIMENT)
   Same bowl L(w) = (w − 3)², same start w0 = −2, five learning rates:
   0.01 slow · 0.1 good · 0.5 one step · 1.0 oscillation · 1.1 divergence.
   Everything follows from w_new − 3 = (1 − 2η)(w − 3): converges iff |1 − 2η| < 1.
   Then Ravi's raw data: stable only below η ≈ 0.0036.
   Numbers: NN.ex.p04.ch23. Paths: NN.optimizer.trajectory1D. Kinds: NN.part04.rateBehaviour.
   =========================================================== */
(function () {
  const S = NN.scalar, Opt = NN.optimizer, P = NN.part04, P4E = NN.ex.p04, E = P4E.ch23, Q = P4E.q, P4 = window.P4;
  const RUN = (lr) => E.runs.find((r) => r.lr === lr), W0 = E.w0;
  const f3 = (v) => S.fmt(v, 3), f4 = (v) => S.fmt(v, 4);
  const KIND = { stuck: 'never moves', 'one-step': 'lands in one step', converges: 'converges', 'zigzag-converges': 'zig-zags, converges', oscillates: 'oscillates for ever', diverges: 'diverges' };
  const COL = { stuck: 'op', 'one-step': 'pred', converges: 'pred', 'zigzag-converges': 'grad', oscillates: 'grad', diverges: 'loss' };
  const label = (lr) => (lr === 0.01 ? 'slow' : lr === 0.1 ? 'good' : lr === 0.5 ? 'one step' : lr === 1 ? 'oscillation' : 'divergence');

  Deck.chapter({ id: 'c23', part: 4, num: 23, title: 'Understanding learning rate', complete: true });

  /* path of w on the bowl; clipped points become off-screen markers */
  const drawPath = (G, rows, parent, upto) => {
    const n = upto == null ? rows.length - 1 : upto;
    for (let t = 1; t <= n; t++) {
      const a = rows[t - 1], p = rows[t];
      if (G.inside(a.w, a.loss) && G.inside(p.w, p.loss)) P4.seg(G, a.w, a.loss, p.w, p.loss, Plot.C.grad[0], { w: 2.5, dash: '6 5', parent });
    }
    for (let t = 0; t <= n; t++) {
      const p = rows[t];
      if (G.inside(p.w, p.loss)) P4.dot(G, p.w, p.loss, Plot.C.grad[0], t === n ? 10 : 6, parent, t !== n && t !== 0);
      else if (t === n) Plot.offscreen(G, Math.max(-3, Math.min(9, p.w)), p.loss, parent);
    }
  };

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 23, part: 4, partTitle: 'How a neuron learns', chapterTitle: 'Understanding learning rate', questionStep: 1,
    question: 'η = 0.1 worked nicely. What if Ravi had picked 0.01, or 1.1? Could a single number make learning crawl, bounce or explode?',
    spec: {
      id: 'c23-01', objective: 'Pose the chapter question: how does the learning rate change the behaviour of gradient descent?',
      notes: {
        prereq: 'Chapters 21–22: w ← w − η ∂L/∂w; the table −2, −1, −0.2, 0.44, 0.952 with η = 0.1; the factor 1 − 2η.',
        explain: 'An experiment chapter: same loss, same start, only η changes. Learners predict, then we run it.',
        ask: '"Guess: what happens with η = 1.1?" Collect guesses before revealing.',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Five learning rates', d: 'slow, good, one step, oscillation, divergence', c: 'weight' },
      { h: 'One factor explains all', d: 'distance × (1 − 2η) every step', c: 'grad' },
      { h: 'Predict before running', d: 'converge, oscillate or diverge?', c: 'pred' },
      { h: 'Real data', d: 'Ravi’s safe range is tiny', c: 'loss' },
    ],
    footnote: 'Outcome: you can predict whether a learning rate will converge, oscillate or diverge on a simple loss.',
    spec: {
      id: 'c23-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes, revisited in the summary.', next: 'The experiment set-up.' },
    },
  }));

  /* 3 ─ the experiment set-up (Layout A) */
  Deck.slide({
    id: 'c23-03', type: 'problem-statement', scene: 'Experiment', title: 'Same bowl, same start, five learning rates',
    subtitle: `L(w) = (w − 3)², start w₀ = ${S.fmt(W0)}, ${E.steps} steps each.`,
    objective: 'Set up a controlled experiment in which only the learning rate changes.',
    concepts: ['Very small learning rate', 'Appropriate learning rate', 'Large learning rate'],
    html: `
    <div style="margin-top:40px">${T.compose({
      terms: E.rates.map((lr, i) => ({ lbl: `learner ${i + 1}: η`, val: S.fmt(lr), c: 'z', step: i ? i : undefined })),
      ops: ['', '', '', ''],
    })}</div>
    <div class="statement" data-step="${E.rates.length}" style="margin-top:70px">Predict first: which ones reach w = 3?</div>`,
    notes: {
      objective: 'A fair experiment: one variable.',
      explain: 'Five learners run gradient descent on the same bowl from the same start. Only η differs. Ask for predictions before every reveal.',
      why: 'Controlled comparison is how practitioners tune η: change one thing, watch the loss.',
      ask: 'Which η do you expect to be fastest? Most learners say the largest — the experiment will surprise them.',
      next: 'One formula that predicts all five.',
    },
  });

  /* 4 ─ the factor (Layout C) */
  Deck.slide(T.derive({
    title: 'One factor decides everything',
    rows: [
      { lhs: 'w_{\\text{new}}', rhs: '\\cw{w} - \\eta \\cdot 2(\\cw{w}-3)', why: 'the update on (w − 3)²' },
      { lhs: 'w_{\\text{new}} - 3', rhs: '(1-2\\eta)\\,(\\cw{w}-3)', why: 'subtract 3, factor' },
      { lhs: '\\text{new distance}', rhs: '|1-2\\eta| \\times \\text{old distance}', why: 'distance ignores the sign: |−0.5| = 0.5' },
    ],
    result: 'Below 1: distance shrinks. Exactly 1: stays. Above 1: grows.',
    spec: {
      id: 'c23-04', objective: 'Derive the factor 1 − 2η that multiplies the distance to the minimum each step.',
      concepts: ['Overshooting', 'Oscillation', 'Divergence'],
      notes: {
        objective: 'A one-line theory for the whole experiment.',
        explain: 'Chapter 22 showed this for η = 0.1 (factor 0.8). Now keep η general. The SIGN of 1 − 2η says whether we stay on the same side (positive) or jump across the minimum (negative: overshooting).',
        math: 'Convergence condition: |1 − 2η| < 1 ⇔ 0 < η < 1. η = 0.5 gives factor 0: one step to the minimum. η = 1 gives factor −1: the distance never shrinks. η > 1 gives |factor| > 1: divergence. (For a general smooth loss the threshold is 2 / (curvature); here the curvature L″ = 2.)',
        ask: 'Fill in: η = 0.01 → factor ? (0.98). η = 1.1 → ? (−1.2).',
        next: 'Run the five learners, one by one.',
      },
    },
  }));

  /* 5 ─ zero and very small (Layout B) */
  const SM = RUN(0.01), SHOWN = [0, 1, 2, 5, 10];
  Deck.slide({
    id: 'c23-05', type: 'graph-exploration', title: 'η = 0.01: correct, but painfully slow',
    subtitle: `Factor 1 − 2η = ${S.fmt(SM.behaviour.factor)}: each step removes only 2% of the distance.`,
    objective: 'Recognise the behaviour of a very small and a zero learning rate.',
    concepts: ['Zero learning rate', 'Very small learning rate'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.05"><svg viewBox="0 0 740 500" style="width:100%"></svg></div>
      <div class="col">
        <table class="data compact"><tr><th>Step</th><th>w</th><th>Loss</th></tr>
          ${SHOWN.map((t) => `<tr><td>${t}</td><td class="c-weight b">${f4(SM.rows[t].w)}</td><td class="c-loss">${f4(SM.rows[t].loss)}</td></tr>`).join('')}</table>
        <div class="statement" data-step="1" style="margin-top:30px">η = 0 is worse: w never moves.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg'), G = P4.qGraph(svg, [100, 20, 600, 400]);
      drawPath(G, SM.rows, G.over);
    },
    notes: {
      objective: 'Too small: safe but wasteful.',
      explain: 'Ten steps from −2 only reach about −1.08: the dots crowd together near the start. With η = 0 (rateBehaviour(0) = "stuck") the update is w − 0 × slope = w: nothing is ever learned.',
      math: 'Distance after t steps: 5 × 0.98ᵗ. To get within 0.01 of the minimum: 0.98ᵗ < 0.002 → t ≥ 308 steps (versus 28 with η = 0.1).',
      expect: 'Step 10: w ≈ −1.0854, loss ≈ 16.69.',
      ask: 'If each step cost one second of computer time, how long for η = 0.01 vs 0.1?',
      next: 'The good choices.',
    },
  });

  /* 6 ─ appropriate and one-step (two graphs) */
  const GOOD = RUN(0.1), ONE = RUN(0.5);
  Deck.slide({
    id: 'c23-06', type: 'graph-exploration', title: 'η = 0.1 and η = 0.5: steady, then perfect',
    objective: 'Compare an appropriate learning rate with the one-step rate η = 0.5.',
    concepts: ['Appropriate learning rate'],
    html: `
    <div class="row" style="gap:40px">
      <div class="col" style="align-items:center"><div class="b" style="font-size:30px;color:var(--navy)">η = 0.1 · factor 0.8</div><svg class="ga" viewBox="0 0 700 470" style="width:100%"></svg></div>
      <div class="col" data-step="1" style="align-items:center"><div class="b" style="font-size:30px;color:var(--navy)">η = 0.5 · factor 0</div><svg class="gb" viewBox="0 0 700 470" style="width:100%"></svg></div>
    </div>
    <div class="takeaway" data-step="2" style="margin-top:10px">0.5 is perfect only for this bowl. Real losses never allow it.</div>`,
    mount(body) {
      const A = P4.qGraph(body.querySelector(".ga"), [100, 20, 560, 370]); drawPath(A, GOOD.rows, A.over);
      const B = P4.qGraph(body.querySelector(".gb"), [100, 20, 560, 370]); drawPath(B, ONE.rows, B.over);
    },
    notes: {
      objective: 'What "good" looks like.',
      explain: 'Left: the familiar walk, steps shrinking by 0.8 each time. Right: with η = 0.5 the first update is −2 − 0.5 × (−10) = 3: the minimum in one step, after which the gradient is 0.',
      math: 'η = 0.5 = 1 / L″: it is Newton\'s method for this quadratic. For a real network the curvature differs in every direction and changes as we move, so no single η does this.',
      expect: 'η = 0.1: w₁₀ ≈ 2.4631. η = 0.5: w₁ = 3 exactly.',
      next: 'Push η higher.',
    },
  });

  /* 7 ─ oscillation (Layout B) */
  const OSC = RUN(1);
  Deck.slide({
    id: 'c23-07', type: 'graph-exploration', title: 'η = 1.0: overshoot, and bounce for ever',
    subtitle: 'Factor 1 − 2η = −1: same distance, opposite side, every step.',
    objective: 'Recognise oscillation caused by overshooting the minimum.',
    concepts: ['Overshooting', 'Oscillation'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.05"><svg viewBox="0 0 740 500" style="width:100%"></svg></div>
      <div class="col" style="font-size:34px;line-height:1.5">
        ${[0, 1, 2, 3].map((t) => `<div ${t ? `data-step="${t}"` : ''}>step ${t}: <b class="c-weight">w = ${S.fmt(OSC.rows[t].w)}</b>, loss <span class="c-loss">${S.fmt(OSC.rows[t].loss)}</span></div>`).join('')}
        <div class="statement" data-step="4" style="margin-top:26px">The loss is stuck at 25.</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = P4.qGraph(svg, [100, 20, 600, 400]), gs = [];
      for (let t = 0; t <= 3; t++) { const g = Plot.el('g', {}, G.over); drawPath(G, OSC.rows, g, t); gs.push(g); }
      ctx.onStep((s) => gs.forEach((g, t) => { g.style.display = (ctx.print ? t === 3 : t === Math.min(3, s)) ? '' : 'none'; }));
    },
    notes: {
      objective: 'Overshooting in its purest form.',
      explain: 'From −2 the slope is −10; η × slope = −10; w jumps to −2 + 10 = 8. There the slope is +10; w jumps back to 8 − 10 = −2. And so on, for ever.',
      math: '(1 − 2 × 1)(w − 3) = −(w − 3): the reflection of w in 3. Both −2 and 8 are 5 away from 3, both have loss 25.',
      expect: '−2, 8, −2, 8.',
      mistakes: 'Thinking oscillation means "converging slowly". The distance here never shrinks at all.',
      next: 'Just a little more.',
    },
  });

  /* 8 ─ divergence */
  const DIV = RUN(1.1);
  Deck.slide({
    id: 'c23-08', type: 'graph-exploration', title: 'η = 1.1: every bounce gets bigger',
    subtitle: 'Factor 1 − 2η = −1.2: the distance grows by 20% each step.',
    objective: 'Recognise divergence: the loss grows without bound.',
    concepts: ['Divergence'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.05"><svg viewBox="0 0 740 500" style="width:100%"></svg></div>
      <table class="data compact" style="flex:0.9"><tr><th>Step</th><th>w</th><th>Loss</th></tr>
        ${[0, 1, 2, 3, 5, 10].map((t, i) => `<tr ${i > 1 ? `data-step="${i - 1}"` : ''}><td>${t}</td><td class="c-weight b">${S.fmt(DIV.rows[t].w, 2)}</td><td class="c-loss">${S.fmt(DIV.rows[t].loss, 1)}</td></tr>`).join('')}
      </table>
    </div>
    <div class="statement" data-step="5" style="margin-top:14px">Too large a learning rate: training explodes.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-6, 14], y: [0, 120], box: [100, 20, 600, 400], xticks: [-5, 0, 5, 10], yticks: [0, 40, 80, 120], xlabel: 'weight w', ylabel: 'loss L(w)', fs: 24 });
      G.curve(Q.f, { stroke: Plot.C.loss[0], 'stroke-width': 4 });
      drawPath(G, DIV.rows, G.over, 3);
    },
    notes: {
      objective: 'The failure everyone meets in practice.',
      explain: '−2 → 9 → −4.2 → 11.64: each jump lands further from 3 than the last. After 10 steps the loss is about 958; after 50 it is about 2 × 10⁹. In real training this shows up as a loss of "NaN" or "inf".',
      math: 'Distance 5 × 1.2ᵗ; loss 25 × 1.44ᵗ.',
      expect: 'Loss 25, 36, 51.84, 74.6496, …',
      ask: 'What is the first thing to try when the loss explodes? (Divide η by 10.)',
      next: 'All five side by side.',
    },
  });

  /* 9 ─ five small multiples (w against step) */
  Deck.slide({
    id: 'c23-09', type: 'comparison-table', title: 'Five learning rates, side by side',
    subtitle: 'w against step; the dashed line is the minimum w = 3.',
    objective: 'Compare the five behaviours on the same axes.',
    concepts: ['Very small learning rate', 'Appropriate learning rate', 'Oscillation', 'Divergence'],
    html: `<svg viewBox="0 0 1720 590" style="width:100%"></svg>
      <div class="takeaway" data-step="1" style="margin-top:4px">Larger is faster only up to a point; then it backfires.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      E.runs.forEach((r, i) => {
        const x0 = 20 + i * 340, G = Plot.graph(svg, { x: [0, 10], y: [-6, 12], box: [x0 + 70, 70, 250, 380], xticks: [0, 5, 10], yticks: i ? [] : [-5, 0, 5, 10], xlabel: 'step', ylabel: i ? '' : 'w', fs: 22 });
        P4.seg(G, 0, 3, 10, 3, Plot.C.pred[0], { w: 2, dash: '7 6' });
        const pts = r.rows.filter((p) => G.inside(p.step, p.w));
        Plot.el('path', { d: pts.map((p, k) => `${k ? 'L' : 'M'}${G.sx(p.step).toFixed(1)},${G.sy(p.w).toFixed(1)}`).join(''), fill: 'none', stroke: Plot.C.weight[0], 'stroke-width': 3 }, G.plot);
        pts.forEach((p) => P4.dot(G, p.step, p.w, Plot.C.weight[0], 5, G.over));
        P4.text(svg, x0 + 195, 36, `η = ${S.fmt(r.lr)}`, { fs: 26 });
        P4.text(svg, x0 + 195, 574, label(r.lr), { fs: 24, fill: Plot.C[COL[r.behaviour.kind]][2] });
      });
    },
    notes: {
      objective: 'One picture of the whole experiment.',
      explain: 'Left to right: 0.01 creeps up; 0.1 curves smoothly to 3; 0.5 jumps straight onto the line; 1.0 bounces between −2 and 8; 1.1 bounces wider and leaves the panel after about five steps.',
      math: 'All five are w_t = 3 + (1 − 2η)ᵗ (−5).',
      ask: 'Where would η = 0.75 sit? (Between 0.5 and 1.0: zig-zag with shrinking bounces — the knowledge check.)',
      next: 'Your turn: the learning-rate experiment.',
    },
  });

  /* 10 ─ learning-rate experiment (Layout D) */
  Deck.slide({
    id: 'c23-10', type: 'interactive-calculator', tag: 'Try it', title: 'Learning-rate experiment',
    subtitle: 'Predict the behaviour from the factor, then check the path.',
    objective: 'Experiment with η and the start point and predict convergence, oscillation or divergence.',
    concepts: ['Zero learning rate', 'Very small learning rate', 'Appropriate learning rate', 'Large learning rate', 'Overshooting', 'Oscillation', 'Divergence'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.05"><svg viewBox="0 0 740 520" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 24px">
        <div class="calc"></div>
        <table class="data compact out" style="width:100%;margin-top:6px"></table>
        <div class="btns no-print" style="margin-top:8px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = P4.qGraph(svg, [100, 20, 600, 420]), lay = G.layer(G.over), out = body.querySelector('.out');
      UI.controls(body.querySelector('.calc'), [
        { key: 'eta', name: 'Learning rate', hint: 'η', min: 0, max: 1.2, step: 0.01, value: 0.1, color: 'op', decimals: 3 },
        { key: 'w0', name: 'Start weight', hint: 'w₀', min: -2, max: 8, step: 0.5, value: W0, color: 'weight', decimals: 2 },
        { key: 'n', name: 'Steps', hint: '1–20', min: 1, max: 20, step: 1, value: E.steps, color: 'input', decimals: 0 },
      ], ctx, ({ eta, w0, n }) => {
        const N = Math.round(n), rows = eta > 0 ? Opt.trajectory1D(Q.f, Q.df, w0, eta, N) : Array.from({ length: N + 1 }, (_, t) => ({ step: t, w: w0, loss: Q.f(w0), grad: Q.df(w0) })) /* η = 0: w never changes (trajectory1D requires η > 0) */, b = P.rateBehaviour(eta), last = rows[N];
        lay.innerHTML = ''; drawPath(G, rows, lay);
        const c = COL[b.kind];
        out.innerHTML = `<tr><td>factor 1 − 2η</td><td class="b">${f3(b.factor)}</td></tr>
          <tr><td>behaviour</td><td class="b c-${c}">${KIND[b.kind]}</td></tr>
          <tr><td>w after ${N}</td><td class="b c-weight">${Math.abs(last.w) < 1e6 ? f4(last.w) : last.w.toExponential(2)}</td></tr>
          <tr><td>loss after ${N}</td><td class="b c-loss">${Math.abs(last.loss) < 1e6 ? f4(last.loss) : last.loss.toExponential(2)}</td></tr>`;
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Hands-on: the experiment chapter\'s core.',
      explain: 'The table predicts (factor and behaviour, from NN.part04.rateBehaviour); the graph confirms (path from NN.optimizer.trajectory1D). Off-screen points appear as markers at the edge with their loss.',
      experiments: [
        'η = 0 → "never moves".',
        'η = 0.01, 0.1, 0.5, 1.0, 1.1 → the five behaviours of this chapter.',
        'η = 0.75 → zig-zags but converges (factor −0.5).',
        'η = 0.99 → zig-zags very slowly (factor −0.98) — almost as slow as 0.01, from the other side.',
        'Start at w₀ = 3 → nothing moves for any η: the gradient is 0.',
        'η = 1.2, 20 steps → loss in the millions.',
      ],
      math: 'Convergence condition on this loss: |1 − 2η| < 1, i.e. 0 < η < 1. The fastest rate is η = 0.5 (factor 0).',
      ask: 'Find two different η values that converge equally fast. (Any pair with the same |1 − 2η|, e.g. 0.25 and 0.75.)',
      next: 'The rule in one line.',
    },
  });

  /* 11 ─ convergence condition (formula) */
  Deck.slide(T.formula({
    title: 'When does gradient descent converge here?',
    tex: '\\bigl|\\,1 - 2\\eta\\,\\bigr| < 1 \\quad\\text{means}\\quad 0 < \\eta < 1',
    legend: [
      { tex: '{0 < \\eta < 0.5}', meaning: 'same side every step: smooth approach' },
      { tex: '\\eta = 0.5', meaning: 'one step to the minimum' },
      { tex: '{0.5 < \\eta < 1}', meaning: 'overshoots, but the zig-zag shrinks' },
      { tex: '\\eta \\ge 1', meaning: 'oscillates (= 1) or diverges (> 1)' },
    ],
    reveal: true,
    spec: {
      id: 'c23-11', objective: 'State the convergence condition for gradient descent on L(w) = (w − 3)².',
      concepts: ['Overshooting', 'Oscillation', 'Divergence'],
      notes: {
        objective: 'The theory, compact.',
        explain: 'Each legend line is one region of the η axis. Ask learners to place 0.01, 0.1, 0.5, 1.0, 1.1 and 0.75 in the right region.',
        math: 'Convergence condition |1 − 2η| < 1. In general, for a loss with curvature (second derivative) L″, the factor is 1 − η L″ and gradient descent converges for 0 < η < 2 / L″. With several parameters, the largest curvature direction sets the limit — next slide.',
        mistakes: 'Applying "η < 1" to every problem. The limit depends on the loss and on the scale of the data.',
        next: 'Ravi\'s real data.',
      },
    },
  }));

  /* 12 ─ Ravi's data (Layout B) */
  const R = E.ravi;
  Deck.slide({
    id: 'c23-12', type: 'data-table', title: 'Ravi’s data: the safe range is tiny',
    subtitle: 'Gradient descent on Ravi’s five sales (all five every step), from (1, 5). Table: the loss (MSE) after each step.',
    objective: 'See that the stable learning rate depends on the data and can be very small.',
    concepts: ['Large learning rate', 'Divergence'],
    html: `
    <table class="data compact" style="width:100%">
      <tr><th style="text-transform:none">η</th>${R.at.slice(1).map((k) => `<th>step ${k}</th>`).join('')}<th style="text-align:left">behaviour</th></tr>
      ${R.runs.map((r, i) => {
        const bad = r.lr > R.limit;
        return `<tr ${i ? `data-step="${i}"` : ''}><td class="b">${S.fmt(r.lr, 4)}</td>${R.at.slice(1).map((k) => `<td class="c-loss">${r.rows[k].loss < 1e4 ? S.fmt(r.rows[k].loss, 1) : Math.round(r.rows[k].loss).toLocaleString('en-IN')}</td>`).join('')}<td style="text-align:left" class="b c-${bad ? 'loss' : 'pred'}">${bad ? 'diverges' : 'converges'}</td></tr>`;
      }).join('')}
    </table>
    <div class="statement" data-step="${R.runs.length}" style="margin-top:40px">The limit here is about η = ${S.fmt(R.limit, 4)}, not 1.</div>`,
    notes: {
      objective: 'Connect the toy to reality.',
      explain: 'Same experiment on Ravi\'s raw data (sizes 5–25, prices in lakh). 0.001 and 0.003 converge (0.003 starts faster but its b-direction is close to the edge). 0.0037 and 0.004 explode, although they differ from 0.003 by a hair.',
      math: `Here the loss curves much more steeply along w than along b. The steepest curvature is the largest eigenvalue of the MSE Hessian 2·[[mean x², mean x], [mean x, 1]] = 2·[[275, 15], [15, 1]]: λmax ≈ ${S.fmt(R.lmax, 2)}. Stability needs η < 2/λmax ≈ ${S.fmt(R.limit, 5)}. This is why b crawled in Chapter 22: an η small enough for w is tiny for b.`,
      ask: 'What would happen if sizes were in square feet (500–2,500) instead of hundreds? (mean x² is 10,000 times bigger, so the safe η is about 10,000 times smaller.)',
      next: 'Practitioners do not keep η fixed — a preview.',
    },
  });

  /* 13 ─ schedules preview (concept) */
  Deck.slide(T.concept({
    title: 'Preview: change η while training',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: 'early', val: 'big η', c: 'z' },
        { lbl: 'later', val: 'smaller η', c: 'z', step: 1 },
        { lbl: 'near the end', val: 'tiny η', c: 'z', step: 2 },
      ],
      ops: ['→', '→'],
      name: 'a learning-rate schedule', capStep: 2,
    })}</div>`,
    takeaway: 'Move fast while far away, carefully when close. Chapter 61 computes schedules.', takeawayStep: 3,
    spec: {
      id: 'c23-13', objective: 'Preview the idea of a learning-rate schedule.',
      concepts: ['Learning rate schedules (preview)'],
      notes: {
        objective: 'Plant the idea; no formulas yet.',
        explain: 'A fixed η is a compromise. Schedules start larger for fast progress, then shrink η so the final steps settle instead of bouncing (especially with noisy mini-batch gradients, Chapter 25).',
        math: 'Examples for Chapter 61: step decay (halve η every k epochs), exponential decay η₀·γᵗ, warm-up then decay.',
        next: 'A tempting belief.',
      },
    },
  }));

  /* 14 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Bigger learning rate, faster learning?',
    myth: 'Doubling η always halves the training time.',
    fact: `Only while |1 − 2η| keeps shrinking. η = ${S.fmt(1)} never converges and η = ${S.fmt(1.1)} explodes, though both are bigger than 0.5.`,
    why: 'Past the sweet spot, a bigger η overshoots more. Speed depends on the factor |1 − 2η|, not on η alone.',
    spec: {
      id: 'c23-14', objective: 'Correct the belief that a larger learning rate always trains faster.',
      notes: {
        explain: 'Belief, fact (step 1), why (step 2).',
        math: 'Speed factor |1 − 2η|: 0.98 (η 0.01), 0.8 (0.1), 0 (0.5), 0.5 (0.75), 1 (1.0), 1.2 (1.1). It falls, hits 0 at η = 0.5, then rises again.',
        mistakes: 'Raising η when training is slow without watching the loss for oscillation.',
        next: 'Check yourself.',
      },
    },
  }));

  /* 15 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `\\(\\cl{L(w)} = (w-3)^2\\), \\(\\cw{w_0} = ${S.fmt(W0)}\\), \\(\\eta = ${K.lr}\\). Compute three steps. Does it converge, oscillate or diverge?`,
    work: '\\(1 - 2\\eta = \\,?\\)<br>\\(\\cw{w_1}, \\cw{w_2}, \\cw{w_3} = \\,?\\)',
    answer: `<div class="math-md">\\(1 - 2\\eta = \\cg{${S.fmt(K.behaviour.factor)}}\\)<br>\\(\\cw{w}: ${K.rows.map((r) => S.fmt(r.w, 3)).join(' \\to ')}\\)</div><div class="b c-pred" style="margin-top:12px">Zig-zags, but converges: \\(|{-0.5}| < 1\\)</div>`,
    spec: {
      id: 'c23-15', objective: 'Predict and verify the behaviour of gradient descent for a new learning rate.',
      notes: {
        expect: 'Gradient at −2 is −10; w₁ = −2 + 7.5 = 5.5; gradient 5; w₂ = 5.5 − 3.75 = 1.75; gradient −2.5; w₃ = 1.75 + 1.875 = 3.625. Distances 5, 2.5, 1.25, 0.625: halving, alternating sides.',
        mistakes: 'Calling it "oscillation" because it alternates sides: it alternates but shrinks.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 16 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['the step jumps past the bottom', 'overshooting', '\\(1 - 2\\eta < 0\\)', 'c-grad', 'this chapter'],
      ['bouncing without settling', 'oscillation', '\\(|1 - 2\\eta| = 1\\)', 'c-grad', 'this chapter'],
      ['bouncing further each time', 'divergence', '\\(|1 - 2\\eta| > 1\\)', 'c-loss', 'this chapter'],
      ['getting closer and settling', 'convergence', '\\(|1 - 2\\eta| < 1\\)', 'c-pred', 'Chapter 21'],
      ['η changed during training', 'learning-rate schedule', '\\(\\eta_t\\)', '', 'Chapter 61'],
    ],
    spec: {
      id: 'c23-16', objective: 'Map experiment observations to learning-rate vocabulary.',
      notes: { explain: 'One row per click. The conditions in the third column are for this bowl; for other losses the threshold changes (2 / curvature).', next: 'Summary.' },
    },
  }));

  /* 17 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 23 in four takeaways',
    lines: [
      { h: 'Five behaviours', d: '0.01 slow · 0.1 good · 0.5 one step · 1.0 bounces · 1.1 explodes', c: 'weight' },
      { h: 'One factor', d: 'distance × (1 − 2η) each step', c: 'grad' },
      { h: 'Converge: |1 − 2η| < 1', d: 'here: 0 < η < 1', c: 'pred' },
      { h: 'Data sets the limit', d: 'Ravi’s raw data: η < 0.0036', c: 'loss' },
    ],
    next: { num: 24, title: 'Samples, batches, iterations and epochs', text: 'How many examples feed each update, and how to count steps per epoch and total updates.' },
    spec: {
      id: 'c23-17', objective: 'Consolidate the chapter and preview Chapter 24.',
      notes: {
        explain: 'Four takeaways matching the objectives.',
        ask: '"Your loss is NaN after 3 steps. What do you change first?" (Lower η by 10×.)',
        next: 'Chapter 24: so far every update used all the data or one house. Next we count samples, batches, iterations and epochs.',
      },
    },
  }));
})();
