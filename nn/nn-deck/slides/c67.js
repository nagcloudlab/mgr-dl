/* ===========================================================
   Chapter 67 — Output activation and loss selection        (Part 9 · CORE)
   Story: Ravi now has four different questions about a listing. Each answer has a different shape:
   a number, a yes/no, one-of-K, any-of-K. One decision table chooses the output units, the output
   activation, the loss (computed from logits) and the target format.
   Numbers: NN.ex.p09.ch67 (logits z = (2, −1, 0.5) for Parking, Garden, Lift; t = (1, 0, 1)).
   =========================================================== */
(function () {
  const E = NN.ex.p09.ch67, S = NN.scalar, P9 = NN.part09, Act = NN.activation, C = Plot.C;
  const f3 = (v) => S.fmt(v, 3), f2 = (v) => S.fmt(v, 2);
  const LB = E.labels, z = E.z, t = E.t, MU = E.multi, SO = E.soft;
  const vec = (a, f = f3) => `(${a.map(f).join(',\\ ')})`;

  Deck.chapter({ id: 'c67', part: 9, num: 67, title: 'Output activation and loss selection', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 67, part: 9, partTitle: 'Output layers and loss selection', chapterTitle: 'Output activation and loss selection', questionStep: 1,
    question: 'Given a new prediction task, how do you choose the last layer and the loss?',
    spec: {
      id: 'c67-01', objective: 'Pose the chapter question: how do the task and the target choose the output layer and the loss?',
      notes: {
        explain: 'Chapters 63–66 each covered one kind of output. This chapter adds the fourth kind (multilabel) and turns everything into one decision table.',
        prereq: 'Chapters 63 (regression), 64 (binary), 65 (multiclass), 66 (cross-entropy).',
        ask: '"What is the first question you ask about a new task?" (What does one answer look like?)',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Four task types', d: 'number, yes/no, one-of-K, any-of-K', c: 'input' },
      { h: 'Multilabel', d: 'K independent sigmoids, BCE summed', c: 'act' },
      { h: 'Decision table', d: 'units, activation, loss, target format', c: 'loss' },
      { h: 'Losses from logits', d: 'one gradient: prediction − target', c: 'grad' },
    ],
    footnote: 'Outcome: you can choose the output layer and loss for a new task, and justify the choice.',
    spec: {
      id: 'c67-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', next: 'Ravi’s four questions.' },
    },
  }));

  /* 3 ─ problem: four tasks */
  const shapes = ['one number, e.g. 52.4', 'yes or no', 'exactly one of 3', 'any of 3 (0 to 3 true)'];
  Deck.slide({
    id: 'c67-03', type: 'problem-statement', scene: 'Scene 1', title: 'Four questions about one listing',
    objective: 'Classify prediction tasks by the shape of one answer: regression, binary, multiclass, multilabel.',
    concepts: ['Task types'],
    html: `<table class="data" style="width:100%;font-size:34px"><tr><th>Ravi asks</th><th style="text-align:left">One answer looks like</th><th style="text-align:left">Task type</th></tr>
      ${E.tasks.map((r, i) => `<tr data-step="${i}"><td>${r.task}</td><td style="text-align:left">${shapes[i]}</td><td style="text-align:left" class="b" data-step="${i + 4}">${r.kind}</td></tr>`).join('')}</table>
      <div class="statement" data-step="8" style="margin-top:30px">The shape of one answer decides the output layer.</div>`,
    notes: {
      objective: 'Name the four task types.',
      explain: 'Steps 0–3: the four questions and what one answer looks like. Steps 4–7: the names. Step 8: the rule of the chapter.',
      why: 'Choosing the output and loss is not a matter of taste: it follows from what a single target value is.',
      ask: 'Which one is new? (Multilabel: several labels can be true at the same time.)',
      mistakes: 'Calling “Parking? Garden? Lift?” multiclass because there are three labels. Multiclass means exactly one is true.',
      next: 'The new case.',
    },
  });

  /* 4 ─ multilabel target */
  Deck.slide({
    id: 'c67-04', type: 'concept', title: 'Multilabel: each label is its own yes/no question',
    objective: 'Write a multilabel target as a multi-hot vector and distinguish it from one-hot.',
    concepts: ['Multilabel classification'],
    html: `<div class="row" style="gap:90px;justify-content:center;margin-top:24px">
      ${LB.map((l, k) => `<div style="text-align:center"><div class="label">${l}</div><div style="font-size:130px;font-weight:700;line-height:1.05;color:var(--navy)">${t[k]}</div><div class="small muted">${t[k] ? 'has it' : 'does not'}</div></div>`).join('')}
      </div>
      <div class="row" data-step="1" style="gap:60px;justify-content:center;margin-top:30px">
        <div class="math-md">\\(\\ct{\\mathbf t} = (1,\\ 0,\\ 1)\\)</div>
        <p class="lead">“multi-hot”: the 1s need not sum to 1.</p></div>
      <div class="statement" data-step="2" style="margin-top:30px">Three labels, three independent questions.</div>`,
    notes: {
      objective: 'The target format for multilabel tasks.',
      explain: 'A listing can have parking AND a lift. Step 1: the target vector has a 1 for every label that applies. Step 2: the labels do not compete.',
      math: 't ∈ {0, 1}^K. Σ tₖ can be anything from 0 to K. Compare one-hot (Chapter 65), where Σ tₖ = 1 exactly.',
      ask: 'What is the target for a listing with none of the three? ((0, 0, 0) — allowed.)',
      next: 'What output layer fits independent questions?',
    },
  });

  /* 5 ─ multilabel head by hand (Layout C) */
  Deck.slide(T.derive({
    title: 'One sigmoid and one BCE per label',
    intro: `Illustrative logits \\(z = (${z.join(',\\ ')})\\) for parking, garden, lift; target \\(\\ct{\\mathbf t} = (${t.join(',\\ ')})\\).`,
    rows: [
      { lhs: '\\cy{p_k}', rhs: `\\sigma(z_k) = \\cy{${vec(MU.probs)}}`, why: 'each label separately' },
      { lhs: '\\cl{\\ell_k}', rhs: `-\\ln ${f3(MU.probs[0])},\\ \\ -\\ln(1 - ${f3(MU.probs[1])}),\\ \\ -\\ln ${f3(MU.probs[2])}`, why: 'BCE per label: −ln p if t = 1, −ln(1 − p) if t = 0' },
      { lhs: '\\cl{\\ell}', rhs: `${MU.losses.map(f3).join(' + ')} = \\cl{${f3(MU.loss)}}`, why: 'sum over labels' },
    ],
    result: `The three probabilities sum to ${f2(MU.sum)}, not 1, and that is correct.`,
    spec: {
      id: 'c67-05', objective: 'Compute multilabel probabilities and the summed binary cross-entropy.',
      concepts: ['Multilabel classification', 'Binary cross-entropy'],
      notes: {
        objective: 'A complete multilabel calculation.',
        explain: `σ(2) ≈ ${f3(MU.probs[0])}, σ(−1) ≈ ${f3(MU.probs[1])}, σ(0.5) ≈ ${f3(MU.probs[2])}. Losses ${MU.losses.map(f3).join(', ')}; total ${f3(MU.loss)}.`,
        math: 'ℓ = Σₖ BCE(tₖ, zₖ), each computed from logits (NN.loss.bceWithLogits). Over n samples: mean over samples of this per-sample sum — exactly what NN.network loss "bce" does (tested). Some libraries average over labels instead (÷K): the minimiser is the same, the scale differs. Gradient: ∂ℓ/∂zₖ = σ(zₖ) − tₖ.',
        expect: `ℓ ≈ ${f3(MU.loss)}; probabilities sum ≈ ${f2(MU.sum)}.`,
        mistakes: 'Normalising the sigmoids so they sum to 1 — that turns independent questions into a competition.',
        next: 'Same logits, softmax instead.',
      },
    },
  }));

  /* 6 ─ softmax vs sigmoids on the same logits (graph) */
  Deck.slide({
    id: 'c67-06', type: 'graph-exploration', title: 'Same logits: softmax shares 100 %, sigmoids do not',
    objective: 'Compare softmax and independent sigmoids applied to the same logits.',
    concepts: ['Multilabel classification', 'Logits and softmax'],
    html: `<div class="row" style="gap:40px;align-items:center">
      <div style="flex:1.5"><svg viewBox="0 0 880 500" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1"><b style="color:var(--act)">Softmax</b>: sum = 1. One winner.</p>
        <p class="lead" data-step="2" style="margin-top:18px"><b class="c-pred">Sigmoids</b>: sum = ${f2(MU.sum)}. Each label decided alone.</p>
      </div></div>
      <div class="statement" data-step="3" style="margin-top:6px">Exclusive classes → softmax. Independent labels → sigmoids.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 3], y: [0, 1], box: [90, 60, 760, 360], yticks: [0, 0.25, 0.5, 0.75, 1], ylabel: 'probability' });
      LB.forEach((l, k) => {
        const g1 = Plot.el('g', { 'data-step': 1 }, svg), g2 = Plot.el('g', { 'data-step': 2 }, svg);
        const bar = (g, a, b, v, col) => {
          Plot.el('rect', { x: G.sx(k + a), width: G.sx(k + b) - G.sx(k + a), y: G.sy(v), height: G.sy(0) - G.sy(v), fill: col[1], stroke: col[0], 'stroke-width': 3 }, g);
          Plot.el('text', { x: G.sx(k + (a + b) / 2), y: G.sy(v) - 10, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: col[2], text: f3(v) }, g);
        };
        bar(g1, 0.12, 0.46, SO.probs[k], C.act); bar(g2, 0.54, 0.88, MU.probs[k], C.pred);
        Plot.el('text', { x: G.sx(k + 0.5), y: G.T + G.H + 34, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 600, fill: '#2B2F36', text: `${l} (z = ${S.fmt(z[k])})` }, svg);
      });
      Plot.legend(svg, 100, 24, [{ kind: 'line', color: C.act[0], label: 'softmax(z)' }, { kind: 'line', color: C.pred[0], label: 'σ(z) for each label' }], 20);
    },
    notes: {
      objective: 'See the structural difference on identical inputs.',
      explain: `Softmax: (${SO.probs.map(f3).join(', ')}) — parking takes most of the 100 %, so the lift (truly present) gets only ${f2(SO.probs[2])}. Sigmoids: (${MU.probs.map(f3).join(', ')}) — parking and lift are both above 0.5.`,
      why: 'Softmax encodes "exactly one is true". When that assumption is false, the model is forced to under-predict every label but one.',
      math: 'softmax: pₖ = e^{zₖ}/Σⱼe^{zⱼ}, Σ pₖ = 1. sigmoid: pₖ = 1/(1 + e^{−zₖ}), each in (0, 1), no constraint across k. For K = 2 classes, softmax on (z₁, z₂) = sigmoid on z₁ − z₂.',
      ask: 'With the threshold 0.5, which labels does the sigmoid head predict? (Parking and lift — matching t = (1, 0, 1).)',
      next: 'Put all four cases in one table.',
    },
  });

  /* 7 ─ decision table */
  Deck.slide(T.compare({
    title: 'The decision table',
    cols: ['Task', 'Output units', 'Output activation', 'Loss', 'Target', 'Prediction'],
    rows: [
      ['Regression', 'one per number', 'identity', 'MSE (or MAE)', 'real number(s)', 'ŷ itself'],
      ['Binary', '1', 'sigmoid', 'BCE', '0 or 1', 'p ≥ 0.5'],
      ['Multiclass', 'K', 'softmax', 'categorical CE', 'index or one-hot', 'argmax p'],
      ['Multilabel', 'K', 'sigmoid each', 'BCE per label, summed', 'multi-hot', 'each pₖ ≥ 0.5'],
    ],
    reveal: true,
    statement: 'Classification losses take the logits; the activation is applied for reading, not twice.',
    spec: {
      id: 'c67-07', objective: 'Choose the output units, output activation, loss, target format and prediction rule for each task type.',
      concepts: ['Task types', 'Output activation', 'Loss selection'],
      notes: {
        objective: 'The reference table of the Part.',
        explain: 'One row per click. Each row is a chapter: 63, 64, 65, and this one. The statement links to the next slide.',
        math: 'Reductions (MATHEMATICS-STANDARDS): MSE — sum over outputs, mean over samples ("sample-mean"); BCE — sum over outputs per sample, mean over samples; CCE — per-sample −ln p_true, mean over samples. NN.network rejects "bce"/"cce" unless the output layer is identity (logits).',
        why: 'The pairs are not arbitrary: each loss is the negative log-likelihood of the matching distribution — Gaussian ↔ MSE, Bernoulli ↔ BCE, categorical ↔ CCE (Chapter 66).',
        mistakes: 'Regression with a sigmoid output (prices are not between 0 and 1); multiclass with K sigmoids (probabilities do not sum to 1); multilabel with softmax (next slides).',
        ask: 'Predicting tomorrow’s temperature AND humidity: which row? (Regression with two outputs.)',
        next: 'What “the loss takes the logits” means in practice.',
      },
    },
  }));

  /* 8 ─ losses that accept logits (flow) */
  Deck.slide({
    id: 'c67-08', type: 'architecture-diagram', title: 'Losses that accept logits',
    subtitle: 'The network ends in an identity layer. The loss applies the activation inside, stably.',
    objective: 'Explain why classification losses are computed from logits, and where the probabilities come from.',
    concepts: ['Loss selection', 'Logits and softmax'],
    html: `<svg viewBox="0 0 1420 460" style="width:100%"></svg>
      <div class="statement" data-step="3" style="margin-top:4px">Training uses the logit path. Probabilities are for reading.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      Plot.flow(svg, {
        nodes: [
          { id: 'net', x: 170, y: 230, w: 250, h: 120, label: 'network', sub: 'last layer: identity', color: 'op', fs: 32 },
          { id: 'z', x: 520, y: 230, w: 200, h: 110, label: 'logits z', sub: 'any real numbers', color: 'op', fs: 32 },
          { id: 'loss', x: 990, y: 100, w: 520, h: 120, label: 'loss from logits: BCE or CCE', sub: 'applies σ or softmax inside; gradient p − t', color: 'loss', step: 1, fs: 28 },
          { id: 'prob', x: 990, y: 370, w: 520, h: 120, label: 'σ(z) or softmax(z)', sub: 'probabilities to read', color: 'pred', step: 2, fs: 30 },
        ],
        edges: [{ from: 'net', to: 'z' }, { from: 'z', to: 'loss', step: 1 }, { from: 'z', to: 'prob', step: 2 }],
      });
    },
    notes: {
      objective: 'Make the logits-in convention concrete.',
      explain: 'Step 1: the training path — the loss function takes logits and combines the activation with the log, so it never evaluates ln 0 or e^1000 (Chapters 64 and 66). Step 2: the display path — probabilities only when a person needs them. Step 3: the rule.',
      why: 'Libraries follow the same convention: e.g. a "with logits" BCE, or cross-entropy that expects raw scores. Adding a sigmoid/softmax layer before such a loss applies the activation twice — a silent bug: the model still trains, badly.',
      math: 'bceWithLogits(y, z) = max(z, 0) − yz + ln(1 + e^{−|z|}). cceWithLogits(t, z) = LSE(z) − z_t. Both have gradient (activation(z) − target).',
      mistakes: 'Putting softmax in the model and also using a from-logits CCE.',
      next: 'The same gradient for every row of the table.',
    },
  });

  /* 9 ─ one gradient (Layout C) */
  const reg = NN.part09.identityOutput([1.2, 0.6], [0.7, 0.6], 0.2, 3);
  Deck.slide(T.derive({
    title: 'One pattern for the output gradient', size: 36,
    rows: [
      { lhs: '\\text{regression}', rhs: `\\dfrac{\\partial \\cl{\\ell}}{\\partial z} = 2(\\cy{\\hat y} - \\ct{y})`, why: 'MSE', rel: ':' },
      { lhs: '\\text{binary}', rhs: `\\dfrac{\\partial \\cl{\\ell}}{\\partial z} = \\cy{\\sigma(z)} - \\ct{y}`, why: 'BCE', rel: ':' },
      { lhs: '\\text{multiclass}', rhs: `\\dfrac{\\partial \\cl{\\ell}}{\\partial z_k} = \\cy{p_k} - \\ct{t_k}`, why: 'CCE', rel: ':' },
      { lhs: '\\text{multilabel}', rhs: `\\dfrac{\\partial \\cl{\\ell}}{\\partial z_k} = \\cy{\\sigma(z_k)} - \\ct{t_k}`, why: 'BCE each', rel: ':' },
      { lhs: '', rhs: `\\cy{${vec(MU.probs, f2)}} - (1,\\ 0,\\ 1) = \\cg{${vec(MU.grad, f2)}}`, why: 'multilabel example' },
    ],
    result: 'Matched pairs give prediction − target at the logits (×2 for squared error).',
    spec: {
      id: 'c67-09', objective: 'Recognise prediction − target as the output-layer gradient of every matched activation–loss pair.',
      concepts: ['Loss selection', 'Output gradient'],
      notes: {
        objective: 'Unify backpropagation’s starting point.',
        explain: `Each matched pair has the same form. Regression example from Chapter 63: 2(1.4 − 3) = ${S.fmt(reg.dyhat)}. Multilabel here: (${MU.grad.map(f3).join(', ')}).`,
        why: 'This is not a coincidence: identity/sigmoid/softmax are the canonical links of the Gaussian, Bernoulli and categorical distributions, and their negative log-likelihoods all have gradient (mean − target) at the natural parameter.',
        math: 'Per sample. With a mean over n samples, each is divided by n. The factor 2 in MSE comes from the square; some texts use ½(ŷ − y)² to remove it.',
        mistakes: 'Mixing pairs (sigmoid + MSE) loses this clean form and gains a factor σ′(z) that can vanish (Chapter 66).',
        next: 'Experiment with the three heads.',
      },
    },
  }));

  /* 10 ─ interactive: same logits, two heads (Layout D) */
  Deck.slide({
    id: 'c67-10', type: 'interactive-calculator', tag: 'Try it', title: 'Same logits, different heads',
    objective: 'Explore how the same logits give different probabilities, predictions and losses under softmax and sigmoid heads.',
    concepts: ['Multilabel classification', 'Output activation'],
    html: `<div class="row" style="gap:36px">
      <div style="flex:1.25"><svg viewBox="0 0 800 540" style="width:100%"></svg></div>
      <div class="col card" style="padding:14px 24px">
        <div class="calc"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;column-gap:18px;margin-top:8px">
          <div><div class="label">Softmax predicts</div><div class="ps" style="font-size:32px;font-weight:700;color:var(--pred);line-height:1.2"></div></div>
          <div><div class="label">Sigmoids predict</div><div class="pm" style="font-size:32px;font-weight:700;color:var(--pred);line-height:1.2"></div></div>
          <div style="margin-top:6px"><div class="label">Softmax sum</div><div class="ss" style="font-size:30px;font-weight:700;color:var(--navy)"></div></div>
          <div style="margin-top:6px"><div class="label">Multilabel BCE</div><div class="lm" style="font-size:30px;font-weight:700;color:var(--loss)"></div></div></div>
        <p class="note" style="margin:4px 0 0">Target (1, 0, 1): parking and lift.</p>
        <div class="btns" style="margin-top:6px"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 3], y: [0, 1], box: [90, 60, 690, 380], yticks: [0, 0.25, 0.5, 0.75, 1], ylabel: 'probability' });
      Plot.el('line', { x1: G.sx(0), x2: G.sx(3), y1: G.sy(0.5), y2: G.sy(0.5), stroke: C.pred[0], 'stroke-width': 2, 'stroke-dasharray': '6 6' }, svg);
      const mk = (k, a, b, col) => ({
        r: Plot.el('rect', { x: G.sx(k + a), width: G.sx(k + b) - G.sx(k + a), fill: col[1], stroke: col[0], 'stroke-width': 3 }, svg),
        v: Plot.el('text', { x: G.sx(k + (a + b) / 2), 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: col[2] }, svg),
      });
      const bars = LB.map((l, k) => {
        Plot.el('text', { x: G.sx(k + 0.5), y: G.T + G.H + 34, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 600, fill: '#2B2F36', text: l + (t[k] ? ' ✓' : '') }, svg);
        return { s: mk(k, 0.12, 0.46, C.act), m: mk(k, 0.54, 0.88, C.pred) };
      });
      Plot.legend(svg, 100, 24, [{ kind: 'line', color: C.act[0], label: 'softmax(z)' }, { kind: 'line', color: C.pred[0], label: 'σ(z) each' }, { kind: 'line', color: C.pred[0], dash: '6 6', label: 'threshold 0.5' }], 20);
      const set = (b, v) => { b.r.setAttribute('y', G.sy(v)); b.r.setAttribute('height', G.sy(0) - G.sy(v)); b.v.setAttribute('y', G.sy(v) - 8); b.v.textContent = f2(v); };
      UI.controls(body.querySelector('.calc'), LB.map((l, k) => ({ key: 'z' + k, name: `Logit z (${l})`, min: -5, max: 5, step: 0.1, value: z[k], color: 'op', decimals: 2 })), ctx, (v) => {
        const zz = [v.z0, v.z1, v.z2], sp = Act.softmax(zz), ml = P9.multilabelCase(zz, t);
        bars.forEach((b, k) => { set(b.s, sp[k]); set(b.m, ml.probs[k]); });
        body.querySelector('.ps').textContent = LB[sp.indexOf(Math.max(...sp))];
        const on = LB.filter((_, k) => ml.probs[k] >= 0.5);
        body.querySelector('.pm').textContent = on.length ? on.join(' + ') : 'none';
        body.querySelector('.ss').textContent = f2(sp.reduce((s, x) => s + x, 0));
        body.querySelector('.lm').textContent = f3(ml.loss);
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Feel the difference between "one of" and "any of".',
      explain: 'Teal: softmax of the three logits. Green: one sigmoid per label, with the 0.5 threshold. The card: what each head predicts, the softmax sum (always 1), and the multilabel BCE against t = (1, 0, 1). Computed by NN.activation.softmax and NN.part09.multilabelCase.',
      experiments: [
        `Start z = (2, −1, 0.5): softmax picks Parking only; sigmoids pick Parking + Lift; BCE ≈ ${f3(MU.loss)}.`,
        'Raise the lift logit to 2: sigmoids give both labels 0.88; softmax must split, 0.49 each.',
        'Raise all three logits to 4: every sigmoid → 0.98 (all labels on); softmax stays at 1/3 each.',
        'Lower all three to −4: sigmoids predict none; softmax still names a winner — it cannot say “none”.',
        'Set z = (5, −5, 5): BCE ≈ 0.02, the best fit to t = (1, 0, 1).',
      ],
      ask: 'Which head can say “none of the labels”? (Only the sigmoids.)',
      next: 'The tempting mistake.',
    },
  });

  /* 11 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Softmax works for any classification?',
    myth: 'Parking, garden, lift: three classes, so use softmax and cross-entropy.',
    fact: 'Labels that can be true together need <b>K sigmoids + BCE</b>. Softmax assumes exactly one is true.',
    why: `With two true labels, softmax can at best give each 0.5: the loss never drops below ln 2 ≈ ${f3(E.softBestForTwo)}, however good the model.`,
    spec: {
      id: 'c67-11', objective: 'Reject softmax for multilabel tasks.',
      notes: {
        explain: 'Belief, fact, why.',
        math: `Soft target (0.5, 0, 0.5) with logits (10, −10, 10): cceWithLogits ≈ ${S.fmt(E.softBestForTwo, 4)} = ln 2 = H(t), the entropy of the target (Chapter 66). The model can never be confident about both labels at once.`,
        ask: 'When IS softmax right for amenities? (If you redefine the task as "which ONE amenity is the main selling point" — exactly one answer.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 12 ─ knowledge check */
  Deck.slide(T.check({
    question: `Ravi wants a model that reads a listing photo and tags every room type visible: kitchen, bedroom, bathroom, balcony, garden.
      <p style="margin-top:16px">Choose the output units, output activation, loss and target format.</p>`,
    answer: `<div class="lead" style="line-height:1.45;font-size:29px"><b>Multilabel</b>: several rooms per photo<br>5 output units (logits)<br>activation: <b class="c-act">sigmoid on each</b>, applied inside the loss<br><b class="c-loss">BCE from logits</b>, summed over the 5 labels<br>target: multi-hot, e.g. (1, 0, 1, 0, 0) = kitchen and bathroom</div>`,
    spec: {
      id: 'c67-12', objective: 'Apply the decision table to a new task.',
      notes: {
        explain: 'Start from the shape of one answer: any subset of five tags.',
        expect: 'Multilabel; 5 outputs; sigmoid per label (applied inside a logits loss); BCE summed over labels; multi-hot target.',
        mistakes: 'Softmax with 5 classes (forces exactly one room per photo). Follow-up: “which ONE room is this photo mainly of?” → multiclass, softmax, CCE.',
        next: 'Words and symbols of this chapter.',
      },
    },
  }));

  /* 13 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['what one answer looks like', 'task type', '—', '', 'this chapter'],
      ['several tags can be true', 'multilabel classification', 't ∈ {0, 1}ᴷ', '', 'this chapter'],
      ['the tags as a vector', 'multi-hot target', 't = (1, 0, 1)', '', 'this chapter'],
      ['the last layer’s squashing', 'output activation', 'identity, σ, softmax', 'c-act', 'Chapters 63–65'],
      ['raw scores into the loss', 'loss from logits', 'BCE, CCE from z', 'c-loss', 'Chapters 64–65'],
      ['where backpropagation starts', 'output gradient', 'prediction − target', 'c-grad', 'this chapter'],
    ],
    spec: {
      id: 'c67-13', objective: 'Map story words to output-layer terms and symbols.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 14 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 67 in four takeaways',
    lines: [
      { h: 'Shape of one answer', d: 'decides the task type', c: 'input' },
      { h: 'Multilabel', d: 'K sigmoids, BCE summed; sums ≠ 1', c: 'act' },
      { h: 'Decision table', d: 'units, activation, loss, target', c: 'loss' },
      { h: 'Logits in, p − t out', d: 'never apply the activation twice', c: 'grad' },
    ],
    next: { num: 68, title: 'Training, validation and testing', text: 'A low training loss is not the goal. How do we know the model works on houses it has never seen?' },
    spec: {
      id: 'c67-14', objective: 'Consolidate Part 9 and preview Chapter 68.',
      notes: {
        explain: 'Same four outcomes as the objectives. This closes Part 9: every output layer and loss in the course is now in the table.',
        ask: '"Our models fit the training data well. Is that enough?" Part 10 answers no.',
        next: 'Chapter 68: training, validation and test sets.',
      },
    },
  }));
})();
