/* ===========================================================
   Chapter 21 — Gradient descent               (Part 4 · How a neuron learns · CORE)
   Story: Ravi stops guessing. He measures the slope and steps against it, a little
   at a time: w ← w − η ∂L/∂w. First on L(w) = (w − 3)² from w = 0 (the design
   reference walkthrough: −6, 0.6, 9 → 5.76), then on his own (w, b) from (1, 5).
   Numbers: NN.ex.p04.ch21. Steps: NN.optimizer.sgd / trajectory1D.
   =========================================================== */
(function () {
  const S = NN.scalar, Opt = NN.optimizer, P4E = NN.ex.p04, E = P4E.ch21, Q = P4E.q, P4 = window.P4;
  const ONE = E.one, TWO = E.two, MANY = E.many, OTH = E.other;
  const f2 = (v) => S.fmt(v, 2), f4 = (v) => S.fmt(v, 4);

  Deck.chapter({ id: 'c21', part: 4, num: 21, title: 'Gradient descent', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 21, part: 4, partTitle: 'How a neuron learns', chapterTitle: 'Gradient descent', questionStep: 1,
    question: 'Ravi now knows which way is downhill. How far should he step — and how does a machine repeat that until the loss is small?',
    spec: {
      id: 'c21-01', objective: 'Pose the chapter question: how do we turn the gradient into a rule that improves the parameters?',
      notes: {
        prereq: 'Chapter 20: ∂L/∂w, ∂L/∂b, ∇L; −∇L is the steepest way down. At (1, 5): ∇L = (−700, −40).',
        explain: 'Today the course\'s central learning algorithm: gradient descent. Everything a neural network does while training is this rule, repeated.',
        ask: '"Blindfolded on a hill, you feel the ground tilt down to the right. What do you do?"',
        expect: 'Step right — a small step — then feel again. That is the algorithm.',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Why not guess?', d: 'trying values explodes with more parameters', c: 'loss' },
      { h: 'Step against the slope', d: 'and know why the minus sign is there', c: 'grad' },
      { h: 'w ← w − η ∂L/∂w', d: 'every symbol, by hand', c: 'weight' },
      { h: 'Repeat until it settles', d: 'many steps, convergence', c: 'pred' },
    ],
    footnote: 'Outcome: you can perform gradient-descent updates by hand and explain each symbol.',
    spec: {
      id: 'c21-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Derivative and gradient (Chapters 19–20).', next: 'Why we need an algorithm at all.' },
    },
  }));

  /* 3 ─ manual search is inefficient (Layout A) */
  const GRID = E.grid;
  Deck.slide({
    id: 'c21-03', type: 'problem-statement', scene: 'Scene 1', title: 'Why manual search does not scale',
    subtitle: `Try ${GRID.perKnob} values for every number we must find (Chapter 16), and count the tries.`,
    objective: 'Recognise that grid or trial-and-error search grows exponentially with the number of parameters.',
    concepts: ['Why manual search is inefficient'],
    html: `
    <table class="data" style="width:72%;margin:20px auto 0;font-size:34px">
      <tr><th>Numbers to find (parameters)</th><th>Tries (loss calculations)</th></tr>
      ${GRID.knobs.map((k, i) => `<tr ${i ? `data-step="${i}"` : ''}><td>${k}</td><td class="b">${(GRID.perKnob ** k).toLocaleString('en-IN')}</td></tr>`).join('')}
      <tr data-step="${GRID.knobs.length}"><td>1,000 (a small network)</td><td class="b c-loss">100<sup>1000</sup></td></tr>
    </table>
    <div class="statement" data-step="${GRID.knobs.length + 1}" style="margin-top:50px">Instead: measure the slope where you stand, and step downhill.</div>`,
    notes: {
      objective: 'Create the need for a smarter search.',
      explain: 'One knob: 100 tries. Two knobs: every pair, 100 × 100 = 10,000. Three: 1,000,000. A small network has thousands of parameters: 100¹⁰⁰⁰ is beyond any computer.',
      why: 'Gradient descent needs ONE gradient per step, whatever the number of parameters — and backpropagation (Part 7) computes all of a network\'s partial derivatives in roughly the cost of two forward passes.',
      math: 'Grid search with m values per parameter and k parameters costs mᵏ loss evaluations: exponential in k.',
      ask: 'How many tries for 10 knobs? (100¹⁰ = 10²⁰.)',
      next: 'Which way to step.',
    },
  });

  /* 4 ─ move opposite the slope (Layout A, graph) */
  Deck.slide({
    id: 'c21-04', type: 'concept', title: 'Step against the slope',
    objective: 'Choose the direction of a step from the sign of the derivative.',
    concepts: ['Moving opposite the gradient'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.15"><svg viewBox="0 0 780 520" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">At \\(\\cw{w}=${ONE.w}\\): slope \\(\\cg{${f2(ONE.g)}}\\) → step <b>right</b>.</p>
        <p class="lead" data-step="1">At \\(\\cw{w}=${OTH.w}\\): slope \\(\\cg{+${f2(OTH.g)}}\\) → step <b>left</b>.</p>
        <div class="statement" data-step="2" style="margin-top:36px">Always move opposite to the sign of the slope.</div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = P4.qGraph(svg, [100, 20, 640, 420]);
      const arrow = (w, dir, step) => {
        const id = Plot.arrowMarker(svg, Plot.C.pred[0]), g = Plot.el('g', {}, G.over);
        Plot.el('line', { x1: G.sx(w), y1: G.sy(Q.f(w)) + 34, x2: G.sx(w + dir * 1.4), y2: G.sy(Q.f(w)) + 34, stroke: Plot.C.pred[0], 'stroke-width': 5, 'marker-end': `url(#${id})` }, g);
        P4.dot(G, w, Q.f(w), Plot.C.weight[0], 11, g);
        P4.text(g, G.sx(w), G.sy(Q.f(w)) - 22, `slope ${Q.df(w) > 0 ? '+' : ''}${S.fmt(Q.df(w))}`, { fill: Plot.C.grad[2] });
        g.dataset.s = step; return g;
      };
      const a = arrow(ONE.w, 1, 0), b = arrow(OTH.w, -1, 1);
      ctx.onStep((s) => { b.style.opacity = ctx.print || s >= 1 ? 1 : 0; a.style.opacity = 1; });
    },
    notes: {
      objective: 'Direction from the sign.',
      explain: 'At w = 0 the slope of (w − 3)² is 2(0 − 3) = −6: the loss falls to the right, so go right. At w = 5 the slope is 2(5 − 3) = +4: the loss rises to the right, so go left.',
      why: 'This is the "minus" in gradient descent: the step has the opposite sign to the slope.',
      ask: 'At w = 3, which way? (Neither: the slope is 0.)',
      mistakes: 'Moving in the direction of the slope: that climbs the hill.',
      next: 'How far? Introduce the learning rate.',
    },
  });

  /* 5 ─ the update in words (open composition) */
  Deck.slide(T.concept({
    title: 'New weight = old weight − adjustment',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: 'new weight', val: 'w<sub style="font-size:.42em">new</sub>', c: 'w' },
        { lbl: 'old weight', val: 'w', c: 'w' },
        { lbl: 'learning rate', val: 'η', c: 'z', step: 1 },
        { lbl: 'slope', val: '∂L/∂w', c: 'g', step: 1 },
      ],
      ops: ['=', '−', '×'],
      name: 'adjustment = learning rate × slope', capStep: 2,
    })}</div>`,
    takeaway: 'η (eta) is a small positive number we choose: how boldly to follow the slope.', takeawayStep: 3,
    spec: {
      id: 'c21-05', objective: 'State the update rule in words and name the learning rate η.',
      concepts: ['Learning rate η', 'New weight = old weight − adjustment', 'Update direction and magnitude'],
      notes: {
        objective: 'The rule in words before symbols.',
        explain: 'Step 1: the adjustment is η times the slope. Step 2: name it. Step 3: η is chosen by us — a hyperparameter, not learned.',
        math: 'η (Greek "eta") > 0. The adjustment η·∂L/∂w carries the sign of the slope; subtracting it moves w the opposite way. Its size is η × |slope|: big where steep, small where flat.',
        ask: 'If η = 0, what happens? (Nothing ever changes.) Chapter 23 explores η.',
        mistakes: 'Thinking η is the distance moved. The distance is η × |slope|.',
        next: 'One complete update, every operation on its own.',
      },
    },
  }));

  /* 6 ─ one update (design reference p09, Layout C with graph) */
  Deck.slide({
    id: 'c21-06', type: 'step-calculation', scene: 'Scene 2', title: 'One gradient descent update',
    subtitle: 'Loss function: L(w) = (w − 3)²',
    objective: 'Carry out one gradient-descent update with every operation shown.',
    concepts: ['w ← w − η ∂L/∂w', 'One step and many steps'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.1"><svg viewBox="0 0 760 520" style="width:100%"></svg></div>
      <div class="col upd" style="font-size:36px;line-height:1.35">
        <div class="b" style="color:var(--navy)">Current weight = ${f2(ONE.w)}</div>
        <div class="c-grad" data-step="1" style="margin-top:22px">Gradient = 2(${f2(ONE.w)} − 3) = ${f2(ONE.g)}</div>
        <div data-step="2" style="margin-top:22px">Learning rate = ${S.fmt(ONE.lr)}</div>
        <div data-step="3" style="margin-top:22px">New weight = ${f2(ONE.w)} − ${S.fmt(ONE.lr)} × (${f2(ONE.g)})</div>
        <div data-step="3" class="c-pred b" style="font-size:96px;line-height:1.05">${f2(ONE.next)}</div>
        <div data-step="4" class="c-loss" style="margin-top:10px">Loss: ${f2(ONE.L)} → ${f2(ONE.newL)}</div>
      </div>
    </div>
    <div class="statement" data-step="5" style="margin-top:18px">One small step downhill: the loss fell by more than a third.</div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = P4.qGraph(svg, [100, 20, 620, 420]);
      const id = Plot.arrowMarker(svg, Plot.C.grad[0]);
      const step = Plot.el('g', {}, G.over);
      Plot.el('line', { x1: G.sx(ONE.w), y1: G.sy(ONE.L), x2: G.sx(ONE.next) - 6, y2: G.sy(ONE.newL) - 8, stroke: Plot.C.grad[0], 'stroke-width': 3.5, 'marker-end': `url(#${id})` }, step);
      P4.dot(G, ONE.next, ONE.newL, Plot.C.pred[0], 11, step);
      P4.text(step, G.sx(ONE.next) + 18, G.sy(ONE.newL) + 26, `new w = ${f2(ONE.next)}`, { anchor: 'start', fill: Plot.C.pred[2], fs: 22 });
      P4.dot(G, ONE.w, ONE.L, Plot.C.grad[0], 12, G.over);
      P4.text(G.over, G.sx(ONE.w) + 20, G.sy(ONE.L) - 14, `start w = ${f2(ONE.w)}`, { anchor: 'start', fill: Plot.C.grad[2], fs: 22 });
      ctx.onStep((s) => { step.style.opacity = ctx.print || s >= 3 ? 1 : 0; });
    },
    notes: {
      objective: 'The reference walkthrough: one update, one operation per click.',
      prereq: 'dL/dw = 2(w − 3) (Chapter 19).',
      explain: 'Start: w = 0, loss (0 − 3)² = 9. Click 1: gradient 2(0 − 3) = −6. Click 2: we choose η = 0.1. Click 3: new weight 0 − 0.1 × (−6) = 0 + 0.6 = 0.6; the point moves on the graph. Click 4: new loss (0.6 − 3)² = (−2.4)² = 5.76. Click 5: the takeaway.',
      math: 'w_new = w − η·dL/dw. Subtracting a negative adjustment (−0.6) ADDS 0.6. Loss 9 → 5.76 is a 36% drop.',
      expect: '−6; 0.6; 5.76.',
      mistakes: '0 − 0.1 × (−6) = −0.6 (sign error with the double negative). Computing the new loss with the old weight.',
      whiteboard: 'Draw the bowl, mark w = 0 at height 9, draw the arrow to 0.6 at height 5.76.',
      ask: 'What would the next step be? (Gradient 2(0.6 − 3) = −4.8; w = 0.6 + 0.48 = 1.08.)',
      next: 'Why exactly a minus sign?',
    },
  });

  /* 7 ─ why minus (comparison) */
  Deck.slide({
    id: 'c21-07', type: 'comparison-table', title: 'Why the minus sign',
    subtitle: `L(w) = (w − 3)², slope 2(w − 3), learning rate η = ${S.fmt(ONE.lr)}. The lowest loss is at w = 3.`,
    objective: 'Explain why subtracting η times the slope always moves towards lower loss.',
    concepts: ['Moving opposite the gradient', 'Update direction and magnitude'],
    html: `
    <table class="data" style="width:100%">
      <tr><th>Where</th><th>Slope</th><th>−η × slope</th><th>New w</th><th style="text-align:left">Moves</th></tr>
      <tr><td>\\(\\cw{w} = ${ONE.w}\\)</td><td class="c-grad b">${f2(ONE.g)}</td><td>${S.fmtTerm(-ONE.lr * ONE.g)}</td><td class="c-pred b">${f2(ONE.next)}</td><td style="text-align:left">right, towards 3</td></tr>
      <tr data-step="1"><td>\\(\\cw{w} = ${OTH.w}\\)</td><td class="c-grad b">+${f2(OTH.g)}</td><td>${S.fmtTerm(-ONE.lr * OTH.g)}</td><td class="c-pred b">${f2(OTH.next)}</td><td style="text-align:left">left, towards 3</td></tr>
      <tr data-step="2"><td>\\(\\cw{w} = 3\\)</td><td class="c-grad b">0</td><td>0</td><td class="c-pred b">3</td><td style="text-align:left">stays</td></tr>
    </table>
    <div class="statement" data-step="3" style="margin-top:46px">The minus turns “uphill” into “downhill”, whichever side we are on.</div>`,
    notes: {
      objective: 'The sign logic, both sides of the minimum.',
      explain: 'Row by row with η = 0.1. Left of the minimum the slope is negative; −η × slope is positive; w increases. Right of it the slope is positive; w decreases. At the bottom, nothing changes.',
      math: 'With a plus sign, w ← w + η·slope would climb (gradient ASCENT). For a small enough η, L(w − η·slope) < L(w) whenever slope ≠ 0, because the change in loss is about −η·slope² < 0.',
      ask: 'Why is −η·slope² always negative? (A square is positive and η > 0.)',
      expect: '0 → 0.6; 5 → 4.6; 3 → 3.',
      mistakes: 'Writing + instead of −. Forgetting that the gradient is evaluated at the OLD weight.',
      next: 'The rule in symbols, for both of Ravi\'s knobs.',
    },
  });

  /* 8 ─ the update rule (formula) */
  Deck.slide(T.formula({
    title: 'The gradient descent update',
    tex: '\\cw{w} \\leftarrow \\cw{w} - \\eta\\,\\cg{\\frac{\\partial L}{\\partial w}} \\qquad \\cb{b} \\leftarrow \\cb{b} - \\eta\\,\\cg{\\frac{\\partial L}{\\partial b}}',
    legend: [
      { tex: '\\leftarrow', meaning: '“becomes”: replace the old value with the new one' },
      { tex: '\\eta', meaning: 'learning rate: a small positive number we choose' },
      { tex: '\\cg{\\partial L/\\partial w}', meaning: 'slope of the loss along w, at the CURRENT w and b' },
      { tex: '\\eta\\,\\cg{\\partial L/\\partial w}', meaning: 'the adjustment, subtracted from the old value' },
    ],
    reveal: true,
    spec: {
      id: 'c21-08', objective: 'Read the two update rules and explain every symbol.',
      concepts: ['w ← w − η ∂L/∂w', 'b ← b − η ∂L/∂b', 'Learning rate η'],
      notes: {
        objective: 'Symbols, each one named.',
        explain: 'One symbol per click. Both updates use gradients computed at the same old point; only then are w and b replaced together.',
        math: 'In vector form: θ ← θ − η ∇L(θ), with θ = (w, b). ← is assignment, not equality: "w = w − …" would be false as an equation.',
        mistakes: 'Updating w first and then computing ∂L/∂b with the NEW w. Compute both gradients first, then update both.',
        next: 'Ravi\'s first real update.',
      },
    },
  }));

  /* 9 ─ Ravi's first two-parameter step (Layout C) */
  Deck.slide(T.derive({
    title: 'Ravi’s first update: w and b at once',
    intro: `From \\((\\cw{w}, \\cb{b}) = (${TWO.w}, ${TWO.b})\\) with \\(\\cg{\\nabla L} = (${f2(TWO.g.dw)}, ${f2(TWO.g.db)})\\) and \\(\\eta = ${TWO.lr}\\):`,
    rows: [
      { lhs: '\\cw{w}', rhs: `${TWO.w} - ${TWO.lr} \\times (${f2(TWO.g.dw)}) = ${TWO.w} + ${S.fmt(-TWO.lr * TWO.g.dw)} = \\cw{${S.fmt(TWO.next[0])}}`, why: 'weight update' },
      { lhs: '\\cb{b}', rhs: `${TWO.b} - ${TWO.lr} \\times (${f2(TWO.g.db)}) = ${TWO.b} + ${S.fmt(-TWO.lr * TWO.g.db)} = \\cb{${S.fmt(TWO.next[1])}}`, why: 'bias update' },
      { lhs: '\\cl{L}', rhs: `${f2(TWO.g.loss)} \\;\\to\\; \\cl{${f2(TWO.newLoss)}}`, why: `MSE at (${S.fmt(TWO.next[0])}, ${S.fmt(TWO.next[1])}) ≈ ${f4(TWO.newLoss)}` },
    ],
    result: 'One step cut the loss from 450 to about 94.',
    spec: {
      id: 'c21-09', objective: 'Apply one gradient-descent update to both parameters of Ravi’s neuron.',
      concepts: ['w ← w − η ∂L/∂w', 'b ← b − η ∂L/∂b'],
      notes: {
        objective: 'The rule on real data.',
        explain: 'The gradient (−700, −40) comes from Chapter 20. η = 0.001 is small because the slope is large: an adjustment of η × 700 = 0.7 is already a sizeable change of w.',
        math: 'w: 1 − 0.001 × (−700) = 1.7. b: 5 − 0.001 × (−40) = 5.04. New MSE (NN.gradient.linear) = 93.9916 ≈ 93.99.',
        expect: '1.7, 5.04, ≈ 93.99.',
        ask: 'Which parameter moved more? (w by 0.7, b by only 0.04 — the gradient is much bigger along w.)',
        mistakes: 'Using η = 0.1 here: w would jump by 70 and the loss would explode (Chapter 23).',
        next: 'Watch many steps, one operation at a time.',
      },
    },
  }));

  /* 10 ─ gradient descent player (Layout D, UI.player) */
  const NIT = 5, OPS = 3;
  Deck.slide({
    id: 'c21-10', type: 'animation', tag: 'Try it', title: 'Gradient descent, operation by operation',
    subtitle: 'Each iteration: gradient → adjustment → update. Change the start or η to explore.',
    objective: 'Follow repeated gradient-descent iterations operation by operation and see the steps shrink.',
    concepts: ['One step and many steps', 'w ← w − η ∂L/∂w', 'Update direction and magnitude'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.05"><svg viewBox="0 0 740 520" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 24px">
        <div class="calc"></div>
        <div class="label it" style="margin-top:8px;text-transform:none;letter-spacing:.02em;font-size:22px"></div>
        <div class="oplist ops" style="font-size:25px"></div>
        <div class="pl" style="margin-top:12px"></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), G = P4.qGraph(svg, [100, 20, 600, 420]);
      const trail = G.layer(G.over), off = G.layer(G.over);
      let rows = [], v = null, player = null;
      const render = (k) => {
        trail.innerHTML = ''; off.innerHTML = '';
        const it = k === 0 ? 0 : Math.floor((k - 1) / OPS), op = k === 0 ? -1 : (k - 1) % OPS, done = op === OPS - 1 ? it + 1 : it;
        for (let t = 0; t <= done; t++) {
          const p = rows[t];
          if (t > 0) { const a = rows[t - 1]; if (G.inside(a.w, a.loss) && G.inside(p.w, p.loss)) P4.seg(G, a.w, a.loss, p.w, p.loss, Plot.C.grad[0], { w: 2.5, dash: '6 5', parent: trail }); }
          if (G.inside(p.w, p.loss)) P4.dot(G, p.w, p.loss, t === done ? Plot.C.grad[0] : Plot.C.grad[0], t === done ? 11 : 6, trail, t !== done);
          else if (t === done) Plot.offscreen(G, Math.max(-3, Math.min(9, p.w)), p.loss, off);
        }
        const p = rows[it], g = p.grad, adj = v.eta * g, nx = rows[it + 1];
        body.querySelector('.it').textContent = `Iteration ${it + 1} of ${NIT} · w = ${f4(p.w)}, L = ${f4(p.loss)}`;
        const lines = [
          `gradient  2(${f4(p.w)} − 3) = ${f4(g)}`,
          `adjust    ${S.fmt(v.eta, 3)} × ${S.paren(g, 4)} = ${f4(adj)}`,
          `update    w = ${f4(nx.w)}, L = ${f4(nx.loss)}`,
        ];
        body.querySelector('.ops').innerHTML = lines.map((l, j) => `<div class="${j < op ? 'done' : j === op ? 'cur' : ''}">${l}</div>`).join('');
      };
      const recompute = (vals) => { v = vals; rows = Opt.trajectory1D(Q.f, Q.df, vals.w0, vals.eta, NIT); if (player) { player.pause(); player.go(0); } };
      UI.controls(body.querySelector('.calc'), [
        { key: 'w0', name: 'Start weight', hint: 'w₀', min: -2, max: 8, step: 0.5, value: ONE.w, color: 'weight', decimals: 2 },
        { key: 'eta', name: 'Learning rate', hint: 'η', min: 0.01, max: 0.9, step: 0.01, value: ONE.lr, color: 'op', decimals: 3 },
      ], ctx, recompute);
      player = UI.player(body.querySelector('.pl'), NIT * OPS, render, ctx);
    },
    notes: {
      objective: 'Repetition: the same three operations, again and again.',
      explain: 'Next ›: one operation at a time (3 per iteration, 5 iterations = 15). Play runs it. The orange trail shows each step on the bowl; the current point is filled.',
      experiments: [
        'Default (w₀ = 0, η = 0.1): w = 0 → 0.6 → 1.08 → 1.464 → 1.7712 → 2.01696. Each step is 0.8 × the previous one.',
        'w₀ = 6: approaches 3 from the right; gradients positive, w decreases.',
        'η = 0.5: the first step lands exactly on 3; later gradients are 0.',
        'η = 0.01: barely moves — preview of Chapter 23.',
        'η = 0.9: overshoots to the other side every step (zig-zag) but still converges.',
      ],
      math: 'Here w_new − 3 = (1 − 2η)(w − 3), so with η = 0.1 the distance to 3 is multiplied by 0.8 each iteration: the steps shrink automatically as the slope flattens.',
      ask: 'Why do the steps get smaller although η is fixed? (The slope gets smaller near the bottom.)',
      next: 'Many steps: when do we stop?',
    },
  });

  /* 11 ─ the training loop (architecture diagram, one animated edge) */
  Deck.slide({
    id: 'c21-11', type: 'architecture-diagram', title: 'One step, then many: the training loop',
    objective: 'Describe gradient descent as a loop of predict, measure, differentiate and update.',
    concepts: ['One step and many steps'],
    html: `<svg viewBox="0 0 1420 520" style="width:100%"></svg>
      <div class="takeaway" data-step="1" style="margin-top:6px">Every neural network trains with this loop.</div>`,
    mount(body) {
      const N = Plot.flow(body.querySelector('svg'), {
        nodes: [
          { id: 'p', x: 190, y: 150, w: 290, h: 120, label: 'Predict', sub: 'ŷ = wx + b', color: 'pred' },
          { id: 'l', x: 540, y: 150, w: 290, h: 120, label: 'Measure', sub: 'L = MSE', color: 'loss' },
          { id: 'g', x: 890, y: 150, w: 290, h: 120, label: 'Slopes', sub: '∂L/∂w, ∂L/∂b', color: 'grad' },
          { id: 'u', x: 1240, y: 150, w: 290, h: 120, label: 'Update', sub: 'w ← w − η ∂L/∂w', color: 'weight' },
        ],
        edges: [{ from: 'p', to: 'l' }, { from: 'l', to: 'g' }, { from: 'g', to: 'u' },
          { from: 'u', to: 'p', d: 'M1240,210 C1240,420 190,420 190,214', label: 'repeat with the new w and b', lx: 715, ly: 462, fs: 26, animate: true, color: 'op' }],
      });
      void N;
    },
    notes: {
      objective: 'The loop, as a picture.',
      explain: 'Predict with the current knobs, measure the loss, compute its slopes, update the knobs — then go round again with the new values. The single moving dot marks the repetition itself (the only animation on this slide).',
      math: 'One pass round the loop = one iteration = one parameter update. Chapter 24 counts these carefully.',
      ask: 'Which box will backpropagation (Part 7) replace? ("Slopes" — it is the efficient way to compute them for a whole network.)',
      next: 'When does the loop stop?',
    },
  });

  /* 12 ─ convergence (Layout B) */
  const SHOW = [0, 1, 2, 5, 10, 20];
  Deck.slide({
    id: 'c21-12', type: 'numerical-example', title: 'Convergence: the changes fade away',
    subtitle: 'L(w) = (w − 3)², start w = 0, η = 0.1.',
    objective: 'Recognise convergence as parameters and loss that stop changing appreciably.',
    concepts: ['Convergence'],
    html: `
    <div class="row" style="gap:60px;align-items:center">
      <table class="data" style="flex:1.2">
        <tr><th>Step</th><th>w</th><th>Distance to 3</th><th>Loss</th></tr>
        ${SHOW.map((t, i) => `<tr ${i > 2 ? `data-step="${i - 2}"` : ''}><td>${t}</td><td class="c-weight">${f4(MANY[t].w)}</td><td>${f4(3 - MANY[t].w)}</td><td class="c-loss">${S.fmt(MANY[t].loss, 4)}</td></tr>`).join('')}
      </table>
      <div class="col">
        <p class="lead" data-step="1">Each step keeps <b>80%</b> of the distance.</p>
        <div class="statement" data-step="4" style="margin-top:30px">Stop when the updates become negligible.</div>
      </div>
    </div>`,
    notes: {
      objective: 'What "converged" means in practice.',
      explain: 'The distance to the minimum shrinks by the factor 0.8 every step: 3, 2.4, 1.92, …, 0.32 after 10 steps, 0.035 after 20. It never reaches exactly 0, but it stops mattering.',
      math: 'w_t − 3 = (1 − 2η)ᵗ (w₀ − 3) = 0.8ᵗ × (−3). Stopping rules used in practice: a fixed number of steps; the loss improves by less than a tolerance; or the gradient size falls below a tolerance. (Validation-based stopping: Part 10.)',
      expect: 'Step 10: w ≈ 2.6779, loss ≈ 0.1038. Step 20: w ≈ 2.9654, loss ≈ 0.0012.',
      ask: 'How many steps to get within 0.01 of 3? (0.8ᵗ × 3 < 0.01 → t ≥ 26.)',
      mistakes: 'Expecting the loss to hit exactly 0. With noisy data (Stage 2) the minimum itself is above 0.',
      next: 'A common misunderstanding about η.',
    },
  });

  /* 13 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Is the learning rate the step size?',
    myth: 'η is how far the weight moves each step.',
    fact: `The step is <b>η × slope</b>. With η = ${ONE.lr}: ${f2(-ONE.lr * ONE.g)} at w = 0, but only ${f4(-ONE.lr * MANY[10].grad)} after 10 steps, where the slope is flatter.`,
    why: 'The same η gives big steps where the loss is steep and tiny steps near the bottom — which is why gradient descent slows down as it arrives.',
    spec: {
      id: 'c21-13', objective: 'Distinguish the learning rate from the actual step size.',
      notes: {
        explain: 'Belief, fact (step 1), why (step 2).',
        math: `At step 10, w ≈ ${f4(MANY[10].w)}, slope 2(w − 3) ≈ ${f4(MANY[10].grad)}, step = 0.1 × that ≈ ${f4(-0.1 * MANY[10].grad)}.`,
        ask: 'What happens to the step size if we double the loss function (2(w − 3)²) but keep η? (Slopes double, so steps double.)',
        mistakes: 'Comparing learning rates across different losses or data scales as if they meant the same thing.',
        next: 'Check yourself.',
      },
    },
  }));

  /* 14 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `On <span style="white-space:nowrap">\\(\\cl{L(w)} = (w-3)^2\\)</span> with <span style="white-space:nowrap">\\(\\cw{w} = ${K.w}\\)</span> and <span style="white-space:nowrap">\\(\\eta = ${K.lr}\\),</span> compute the gradient and the new weight.`,
    work: `\\(\\text{gradient} = 2(${K.w} - 3) = \\,?\\)<br>\\(\\cw{w_{\\text{new}}} = ${K.w} - ${K.lr} \\times \\text{gradient} = \\,?\\)`,
    answer: `<div class="math-md" style="line-height:1.7">\\(\\text{gradient} = \\cg{${S.fmt(K.g)}}\\)<br>\\(\\cw{w_{\\text{new}}} = ${K.w} - ${K.lr} \\times ${S.fmt(K.g)} = \\cw{${S.fmt(K.next)}}\\)</div><div class="small" style="margin-top:8px">Positive slope → w decreases, towards 3.</div>`,
    spec: {
      id: 'c21-14', objective: 'Perform one gradient-descent update by hand from a new starting point.',
      notes: {
        expect: '2(5 − 3) = 4; 5 − 0.25 × 4 = 4.',
        mistakes: 'Adding instead of subtracting (6). Using η as the step (4.75).',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 15 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['walk downhill using the slope', 'gradient descent', '\\(w \\leftarrow w - \\eta\\, \\partial L/\\partial w\\)', 'c-grad', 'this chapter'],
      ['how boldly to step', 'learning rate', '\\(\\eta\\)', '', 'this chapter'],
      ['how much a parameter changes', 'adjustment (update)', '\\(\\eta\\, \\partial L / \\partial w\\)', 'c-grad', 'this chapter'],
      ['one trip round the loop', 'iteration (counted by t)', '\\(t = 1, 2, 3, \\dots\\)', '', 'this chapter'],
      ['nothing changes any more', 'convergence', '\\(\\Delta w \\approx 0,\\; \\Delta b \\approx 0\\)', '', 'this chapter'],
    ],
    spec: {
      id: 'c21-15', objective: 'Map story words to gradient-descent vocabulary.',
      notes: { explain: 'One row per click. The first row shows the rule for w; b is updated the same way. Later chapters write θ ("theta") for all the parameters together.', next: 'Summary.' },
    },
  }));

  /* 16 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 21 in four takeaways',
    lines: [
      { h: 'Guessing does not scale', d: '3 parameters, 100 values each → 1,000,000 tries', c: 'loss' },
      { h: 'Step against the slope', d: 'the minus turns uphill into downhill', c: 'grad' },
      { h: 'w ← w − η ∂L/∂w', d: '0 − 0.1 × (−6) = 0.6; loss 9 → 5.76', c: 'weight' },
      { h: 'Repeat', d: 'steps shrink as the slope flattens', c: 'pred' },
    ],
    next: { num: 22, title: 'Gradient descent: complete walkthrough', text: 'Every intermediate value of a training iteration on Ravi’s data, from prediction to new loss.' },
    spec: {
      id: 'c21-16', objective: 'Consolidate the chapter and preview Chapter 22.',
      notes: {
        explain: 'Same four outcomes as the objectives.',
        ask: '"Write the update for b in symbols." (b ← b − η ∂L/∂b.)',
        next: 'Chapter 22: the complete walkthrough — the reference table from w₀ = −2, one sample end to end, and Ravi\'s full-batch training.',
      },
    },
  }));
})();
