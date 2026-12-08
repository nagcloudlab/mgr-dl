/* ===========================================================
   Chapter 68 — Training, validation and testing        (Part 10 · CORE)
   Story: Ravi’s models fit the houses they learned from. Will they price NEXT month’s houses?
   Stage 6 (NN.caseStudy 'cs6-split'): 60 synthetic houses, shuffled, 36 train / 12 validation / 12 test.
   Four candidates: A size; B size + bedrooms; C size + bedrooms + age (least squares); M a memoriser.
   Numbers: NN.ex.p10.ch68.
   =========================================================== */
(function () {
  const E = NN.ex.p10.ch68, S = NN.scalar, C = Plot.C;
  const f1 = (v) => S.fmt(v, 1, false), f2 = (v) => S.fmt(v, 2, false);
  const Md = Object.fromEntries(E.models.map((m) => [m.id, m])), MC = Md.C, MM = Md.M;
  const PR = E.probe.row, wC = MC.model.w, bC = MC.model.b;
  const setCol = { train: C.target, validation: C.grad, test: C.navy };

  Deck.chapter({ id: 'c68', part: 10, num: 68, title: 'Training, validation and testing', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 68, part: 10, partTitle: 'Generalization and model quality', chapterTitle: 'Training, validation and testing', questionStep: 1,
    question: 'A model fits the houses it learned from. How do we know it will price next month’s houses?',
    spec: {
      id: 'c68-01', objective: 'Pose the chapter question: how do we measure performance on data the model has not seen?',
      notes: {
        explain: 'Part 10 opens. Until now every loss was computed on the training houses. Early in the course a model hit zero error on five houses — that proved nothing about a sixth.',
        prereq: 'MSE (Chapter 63); fitting a model by minimising a loss; Chapter 67’s output/loss table.',
        ask: '"A student memorises last year’s exam answers and scores 100 %. Does that tell you how they will do this year?"',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Generalization', d: 'performance on unseen data is the goal', c: 'pred' },
      { h: 'Three sets', d: 'train fits, validation chooses, test reports', c: 'input' },
      { h: 'Choose by validation', d: 'compare models fairly', c: 'loss' },
      { h: 'Data leakage', d: 'keep the test set unseen', c: 'grad' },
    ],
    footnote: 'Outcome: you can split data correctly and explain why test data must stay unseen.',
    spec: {
      id: 'c68-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', next: 'A model with a perfect score.' },
    },
  }));

  /* 3 ─ problem: the memoriser */
  Deck.slide({
    id: 'c68-03', type: 'problem-statement', scene: 'Scene 1', title: 'A perfect score that means nothing',
    subtitle: 'A “memoriser” stores every training price. For a new house it copies the price of the closest size.',
    objective: 'See why training performance alone cannot tell a good model from a memoriser.',
    concepts: ['Why training performance is insufficient'],
    html: `<div class="row" style="gap:70px;justify-content:center;margin-top:24px">
      <div class="col card" style="padding:26px 40px;text-align:center">
        <div class="label">${E.counts[0]} houses it learned from</div>
        <div style="font-size:120px;font-weight:700;color:var(--loss);line-height:1.05">${f1(MM.train)}</div>
        <div class="small muted">MSE (₹ lakh)²</div></div>
      <div class="col card" data-step="1" style="padding:26px 40px;text-align:center">
        <div class="label">${E.counts[1]} new houses</div>
        <div style="font-size:120px;font-weight:700;color:var(--loss);line-height:1.05">${f1(MM.validation)}</div>
        <div class="small muted">MSE (₹ lakh)²</div></div>
      </div>
      <div class="statement" data-step="2" style="margin-top:40px">Error on the training data says nothing about error on new data.</div>`,
    notes: {
      objective: 'Create the need for held-out data.',
      explain: `Stage 6: 60 synthetic houses (size, bedrooms, age → price). The memoriser has zero error on its 36 training houses — it simply looks them up. Step 1: on 12 houses it has not seen, MSE ${f1(MM.validation)}: an average miss of about √${f1(MM.validation)} ≈ ${S.fmt(Math.sqrt(MM.validation), 1)} lakh.`,
      why: 'Any model with enough capacity can drive training error to zero by remembering. What we want is a model that has learned the pattern, which only shows on new houses.',
      math: 'MSE = (1/n) Σ (ŷᵢ − yᵢ)², mean over the n houses of the set it is computed on. Units: (₹ lakh)².',
      ask: 'What would the memoriser predict for a 20.9-unit house? (The price of the training house closest in size.)',
      next: 'Name the goal.',
    },
  });

  /* 4 ─ generalization (Layout A) */
  Deck.slide(T.concept({
    title: 'Generalization: doing well on unseen data',
    hero: `<div style="text-align:center">
      <div class="row" style="justify-content:center;gap:60px;align-items:center">
        <div><div class="label">Seen</div><div style="font-size:64px;font-weight:700;color:var(--navy)">training houses</div></div>
        <div style="font-size:64px;color:var(--muted)">→</div>
        <div data-step="1"><div class="label">Unseen</div><div style="font-size:64px;font-weight:700;color:var(--pred)">tomorrow’s houses</div></div>
      </div>
      <p class="lead" data-step="2" style="margin-top:40px">We cannot see tomorrow’s houses, so we <b>hold some houses back</b> and pretend.</p></div>`,
    takeaway: 'Only error on held-back houses estimates error on future houses.', takeawayStep: 3,
    spec: {
      id: 'c68-04', objective: 'Define generalization as performance on unseen data drawn from the same source.',
      concepts: ['Generalization', 'Unseen data'],
      notes: {
        objective: 'The central idea of Part 10.',
        explain: 'Step 1: the houses that matter are the ones the model has never seen. Step 2: simulate them by setting aside houses the model never trains on. Step 3: the takeaway.',
        math: 'Generalization error = expected loss on a new (x, y) from the same distribution as the training data. Error on held-out data is an estimate of it; the more held-out houses, the less noisy the estimate.',
        why: 'Held-out data is only a fair stand-in if it comes from the same kind of houses (same city, same time period). If next month’s market changes, no split can warn you.',
        next: 'How to hold back.',
      },
    },
  }));

  /* 5 ─ the split (diagram) */
  const n = E.counts.reduce((s, v) => s + v, 0);
  Deck.slide({
    id: 'c68-05', type: 'architecture-diagram', title: 'One shuffle, three sets',
    subtitle: `Ravi’s ${E.counts.reduce((s, v) => s + v, 0)} synthetic stage-6 houses, shuffled into a random order, then cut into three sets.`,
    objective: 'Split a dataset into training, validation and test sets of 60 %, 20 % and 20 %.',
    concepts: ['Training set', 'Validation set', 'Test set'],
    html: `<svg viewBox="0 0 1420 330" style="width:100%"></svg>
      <div class="statement" data-step="3" style="margin-top:20px">Shuffle first, then split. Every house is in exactly one set.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const L = 40, W = 1340, y = 110, h = 120;
      const parts = [['Training', E.counts[0], C.target, 'fit the parameters'], ['Validation', E.counts[1], C.grad, 'choose the model'], ['Test', E.counts[2], C.navy, 'report once, at the end']];
      let x = L;
      parts.forEach(([name, k, col, role], i) => {
        const w = W * k / n, g = Plot.el('g', i ? { 'data-step': i + (i === 2 ? 0 : 0) } : {}, svg);
        if (i) g.setAttribute('data-step', i);
        Plot.el('text', { x: x + w / 2, y: y - 22, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 700, fill: col[2], text: name }, g);
        Plot.el('rect', { x: x + 4, y, width: w - 8, height: h, rx: 14, fill: col[1], stroke: col[0], 'stroke-width': 3 }, g);
        Plot.el('text', { x: x + w / 2, y: y + h / 2 + 12, 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 700, fill: col[2], text: `${k} · ${Math.round(100 * k / n)} %` }, g);
        Plot.el('text', { x: x + w / 2, y: y + h + 46, 'text-anchor': 'middle', 'font-size': 26, fill: '#2B2F36', text: role }, g);
        x += w;
      });
    },
    notes: {
      objective: 'The standard three-way split.',
      explain: `${E.note} Step 0: training (36). Step 1: validation (12). Step 2: test (12). Step 3: the rule.`,
      why: 'Shuffling first stops an ordering in the file (e.g. sorted by price or date) from putting all expensive houses in one set. When the data has a time order and you want to predict the future, split by time instead (train on the past, test on the most recent).',
      math: 'Proportions 60/20/20 are a common choice for small data; with millions of rows the validation and test sets can be a much smaller fraction. Seeded shuffle (seed 6068) makes the split reproducible.',
      mistakes: 'Splitting after a step that already used all the data (scaling, feature selection) — leakage, slide 12.',
      next: 'What each set is for.',
    },
  });

  /* 6 ─ roles (comparison) */
  Deck.slide(T.compare({
    title: 'Three sets, three jobs',
    cols: ['', 'Training set', 'Validation set', 'Test set'],
    rows: [
      ['Used for', 'fitting w and b', 'comparing models, settings', 'the final report'],
      ['Seen by gradient descent?', 'yes', 'no', 'no'],
      ['Error is an honest estimate?', 'no', 'no (used to choose)', 'yes'],
      ['How often looked at', 'every step', 'many times', 'once'],
    ],
    reveal: true,
    statement: 'Validation guides the choices. The test set grades them, once.',
    spec: {
      id: 'c68-06', objective: 'State the role of the training, validation and test sets.',
      concepts: ['Training set', 'Validation set', 'Test set'],
      notes: {
        objective: 'Who uses which set.',
        explain: 'One row per click. The key row is "honest estimate?": once a set has influenced a choice (parameters or model), its error is no longer an unbiased estimate of performance on new data.',
        why: 'The validation set is also “used up” gradually: pick among enough models and one will look good on 12 houses by luck. The untouched test set catches that.',
        ask: 'Is the learning rate chosen with the training or the validation set? (Validation — it is a choice, a hyperparameter, Chapter 74.)',
        next: 'Look at the houses.',
      },
    },
  }));

  /* 7 ─ data exploration: table + scatter (p07 style) */
  Deck.slide({
    id: 'c68-07', type: 'data-table', title: 'The same kind of houses in every set',
    subtitle: 'Left: six of the houses and the set each landed in. Right: all 60, price against size.',
    objective: 'Inspect a split: each set should cover the same range of houses.',
    concepts: ['Training set', 'Validation set', 'Test set'],
    html: `<div class="row" style="gap:40px;align-items:center">
      <table class="data" style="flex:0.9;font-size:28px"><tr><th>Id</th><th>Size<span class="unit">100 sq. ft.</span></th><th>Bed</th><th>Age<span class="unit">years</span></th><th>Price<span class="unit">₹ lakh</span></th><th>Set</th></tr>
        ${[E.train[0], E.train[1], E.train[2], E.validation[0], E.validation[1], E.test[0]].map((r) => { const s = E.train.includes(r) ? 'train' : E.validation.includes(r) ? 'validation' : 'test'; return `<tr><td>${r.id}</td><td class="c-input">${f1(r.size)}</td><td class="c-input">${r.bedrooms}</td><td class="c-input">${r.age}</td><td class="b">${f1(r.price)}</td><td style="color:${setCol[s][2]};font-weight:700">${s}</td></tr>`; }).join('')}
        <tr><td colspan="6" class="small muted" style="text-align:left">… ${n} houses in all</td></tr></table>
      <div style="flex:1.1"><svg viewBox="0 0 780 520" style="width:100%"></svg></div></div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 32], y: [0, 80], box: [100, 50, 640, 380], xticks: [0, 8, 16, 24, 32], yticks: [0, 20, 40, 60, 80], xlabel: 'size (100 sq. ft.)', ylabel: 'price (₹ lakh)' });
      E.train.forEach((r) => Plot.target(G, r.size, r.price, null, 8));
      const gv = Plot.el('g', { 'data-step': 1 }, G.plot), gt = Plot.el('g', { 'data-step': 2 }, G.plot);
      E.validation.forEach((r) => Plot.el('rect', { x: G.sx(r.size) - 8, y: G.sy(r.price) - 8, width: 16, height: 16, fill: '#fff', stroke: C.grad[0], 'stroke-width': 3 }, gv));
      E.test.forEach((r) => Plot.el('path', { d: `M${G.sx(r.size) - 8},${G.sy(r.price) - 8} l16,16 m0,-16 l-16,16`, stroke: C.navy[0], 'stroke-width': 3 }, gt));
      const lg = Plot.el('g', {}, svg);
      [['training', 0], ['validation', 1], ['test', 2]].forEach(([lab, i]) => {
        const g = Plot.el('g', i ? { 'data-step': i } : {}, lg), x = 120 + i * 200;
        if (i === 0) Plot.el('circle', { cx: x, cy: 20, r: 8, fill: C.target[0] }, g);
        if (i === 1) Plot.el('rect', { x: x - 8, y: 12, width: 16, height: 16, fill: '#fff', stroke: C.grad[0], 'stroke-width': 3 }, g);
        if (i === 2) Plot.el('path', { d: `M${x - 8},12 l16,16 m0,-16 l-16,16`, stroke: C.navy[0], 'stroke-width': 3 }, g);
        Plot.el('text', { x: x + 18, y: 27, 'font-size': 22, fill: '#2B2F36', text: lab }, g);
      });
    },
    notes: {
      objective: 'Data exploration of a split (reference page p07: table + scatter).',
      explain: 'Left: a few rows with the set each house landed in. Right: price against size for all 60. Step 1: validation houses (orange squares). Step 2: test houses (crosses). All three sets cover small to large houses.',
      why: 'If, say, all large houses had landed in the test set, the model would be tested on houses unlike anything it trained on — an unfair, pessimistic test. Shuffling makes that unlikely; looking confirms it.',
      math: `Training sizes: ${f1(E.leak.train.min)} to ${f1(E.leak.train.max)}; all 60: ${f1(E.leak.all.min)} to ${f1(E.leak.all.max)}.`,
      next: 'Four candidate models.',
    },
  });

  /* 8 ─ candidates: train vs validation */
  Deck.slide({
    id: 'c68-08', type: 'data-table', title: 'Choose with the validation set',
    subtitle: 'Each model was fitted on the 36 training houses only.',
    objective: 'Compare candidate models by validation error and choose one.',
    concepts: ['Validation set', 'Why training performance is insufficient'],
    html: `<table class="data" style="width:100%;font-size:34px"><tr><th style="text-align:left">Model</th><th style="text-align:left">Inputs</th><th>Training MSE</th><th>Validation MSE</th></tr>
      ${E.models.map((m, i) => `<tr data-step="${i}"><td style="text-align:left" class="b">${m.id}</td><td style="text-align:left">${m.name}</td><td>${f2(m.train)}</td><td class="c-loss ${m === E.chosen ? 'b' : ''}" data-step="4">${f2(m.validation)}</td></tr>`).join('')}</table>
      <div class="statement" data-step="5" style="margin-top:30px">Lowest validation error: model ${E.chosen.id}. The memoriser wins only on training.</div>`,
    notes: {
      objective: 'Model selection with a validation set.',
      explain: `Steps 0–3: the four candidates with their training MSE. The memoriser looks best (${f2(MM.train)}). Step 4: validation MSE — C is best at ${f2(MC.validation)}; the memoriser is worst at ${f2(MM.validation)}. Step 5: choose C.`,
      math: 'A, B, C are affine models ŷ = Σ wⱼxⱼ + b fitted by least squares (exact minimum of training MSE, NN.part09.fitAffine). Training MSE always falls when inputs are added (A ≥ B ≥ C): more parameters can only fit the training data better.',
      why: 'Here validation agrees that adding age helps (the true rule uses all three inputs). The validation set earns its keep by rejecting the memoriser.',
      ask: 'Why does training MSE never go up from A to C? (C can set the extra weights to 0 and become B.)',
      next: 'One validation house by hand.',
    },
  });

  /* 9 ─ manual calculation (Layout C) */
  Deck.slide(T.derive({
    title: 'One validation house through model C',
    intro: `House ${PR.id}: size ${f1(PR.size)}, ${PR.bedrooms} bedrooms, ${PR.age} years old, sold for ₹${f1(PR.price)} lakh. The model never saw it.`,
    rows: [
      { lhs: '\\cy{\\hat y}', rhs: `\\cw{${f2(wC[0])}}\\cdot\\cx{${f1(PR.size)}} + \\cw{${f2(wC[1])}}\\cdot\\cx{${PR.bedrooms}} \\cw{${f2(wC[2])}}\\cdot\\cx{${PR.age}} + \\cb{${f2(bC)}}`, why: 'weights fitted on training houses' },
      { lhs: '', rhs: `\\cy{${f2(E.probe.preds[2])}}`, why: 'prediction' },
      { lhs: '(\\cy{\\hat y} - \\ct{y})^2', rhs: `(${f2(E.probe.preds[2])} - ${f1(PR.price)})^2 \\approx \\cl{${f1((E.probe.preds[2] - PR.price) ** 2)}}`, why: 'squared error' },
      { lhs: '\\cl{\\text{MSE}_{\\text{val}}}', rhs: `\\dfrac{1}{12}\\textstyle\\sum (\\cy{\\hat y_i} - \\ct{y_i})^2 = \\cl{${f2(MC.validation)}}`, why: 'mean over the 12 validation houses' },
    ],
    result: 'Validation error is ordinary MSE, on houses kept out of training.',
    spec: {
      id: 'c68-09', objective: 'Compute a prediction and squared error for one validation house, and read the validation MSE.',
      concepts: ['Validation set'],
      notes: {
        objective: 'Demystify validation error: same formula, different houses.',
        explain: `ŷ = ${f2(wC[0])}×${f1(PR.size)} + ${f2(wC[1])}×${PR.bedrooms} ${f2(wC[2])}×${PR.age} + ${f2(bC)} ≈ ${f2(E.probe.preds[2])} (computed with unrounded weights). Error ${f2(E.probe.preds[2] - PR.price)}; squared ≈ ${f1((E.probe.preds[2] - PR.price) ** 2)}. Averaging 12 such squares gives ${f2(MC.validation)}.`,
        math: `Fitted model C: w = (${wC.map(f2).join(', ')}), b = ${f2(bC)} (the synthetic rule was w = (1.6, 4, −0.3), b = 12; noise σ = 3, so the best possible MSE is about 9).`,
        expect: `ŷ ≈ ${f2(E.probe.preds[2])}; squared error ≈ ${f1((E.probe.preds[2] - PR.price) ** 2)}.`,
        mistakes: 'Refitting the model on the validation houses "to check it" — then they are training houses.',
        next: 'Explore all four models.',
      },
    },
  }));

  /* 10 ─ interactive: split explorer (Layout D) */
  Deck.slide({
    id: 'c68-10', type: 'interactive-calculator', tag: 'Try it', title: 'Training versus validation explorer',
    objective: 'Compare models on predicted-versus-actual plots for training and validation houses.',
    concepts: ['Training set', 'Validation set', 'Generalization'],
    html: `<div class="row" style="gap:36px">
      <div style="flex:1.2"><svg viewBox="0 0 760 560" style="width:100%"></svg></div>
      <div class="col card" style="padding:16px 26px">
        <div class="calc"></div>
        <div class="mname lead b" style="margin-top:4px"></div>
        <div style="margin-top:10px"><div class="label">Prediction for house ${PR.id} (sold ₹${f1(PR.price)} lakh)</div><div class="pp" style="font-size:44px;font-weight:700;color:var(--pred);line-height:1.15"></div></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;column-gap:20px;margin-top:10px">
          <div><div class="label">Training MSE</div><div class="mt" style="font-size:40px;font-weight:700;color:var(--loss)"></div></div>
          <div><div class="label">Validation MSE</div><div class="mv" style="font-size:40px;font-weight:700;color:var(--loss)"></div></div></div>
        <div class="btns" style="margin-top:12px"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [10, 70], y: [10, 70], box: [100, 50, 620, 420], xticks: [10, 30, 50, 70], yticks: [10, 30, 50, 70], xlabel: 'actual price (₹ lakh)', ylabel: 'predicted price (₹ lakh)' });
      G.line(1, 0, { stroke: '#9CA3AF', 'stroke-width': 2, 'stroke-dasharray': '8 6' });
      Plot.el('text', { x: G.sx(69), y: G.sy(12), 'text-anchor': 'end', 'font-size': 20, fill: '#6B7280', text: 'dashed: predicted = actual' }, G.over);
      const tr = E.train.map((r) => Plot.target(G, r.price, r.price, null, 7));
      const va = E.validation.map(() => Plot.el('rect', { width: 16, height: 16, fill: '#fff', stroke: C.grad[0], 'stroke-width': 3 }, G.plot));
      const pr = Plot.pred(G, PR.price, PR.price, G.plot, 13);
      const lg = Plot.el('g', {}, svg);
      Plot.el('circle', { cx: 118, cy: 20, r: 8, fill: C.target[0] }, lg); Plot.el('text', { x: 136, y: 27, 'font-size': 20, fill: '#2B2F36', text: 'training house' }, lg);
      Plot.el('rect', { x: 300, y: 12, width: 16, height: 16, fill: '#fff', stroke: C.grad[0], 'stroke-width': 3 }, lg); Plot.el('text', { x: 326, y: 27, 'font-size': 20, fill: '#2B2F36', text: 'validation house' }, lg);
      Plot.el('path', { d: 'M528,10 L538,20 L528,30 L518,20 Z', fill: '#fff', stroke: C.pred[0], 'stroke-width': 3 }, lg); Plot.el('text', { x: 548, y: 27, 'font-size': 20, fill: '#2B2F36', text: `house ${PR.id}` }, lg);
      UI.controls(body.querySelector('.calc'), [
        { key: 'm', name: 'Model', hint: '0 A · 1 B · 2 C · 3 memoriser', min: 0, max: 3, step: 1, value: 0, color: 'navy', decimals: 0 },
      ], ctx, ({ m }) => {
        const M = E.models[Math.round(m)];
        E.train.forEach((r, i) => { tr[i].setAttribute('cy', G.sy(M.predict(r))); tr[i].setAttribute('cx', G.sx(r.price)); });
        E.validation.forEach((r, i) => { va[i].setAttribute('x', G.sx(r.price) - 8); va[i].setAttribute('y', G.sy(M.predict(r)) - 8); });
        Plot.movePred(pr, G, PR.price, M.predict(PR), 13);
        body.querySelector('.mname').textContent = `${M.id}: ${M.name}`;
        body.querySelector('.pp').textContent = f1(M.predict(PR));
        body.querySelector('.mt').textContent = f2(M.train);
        body.querySelector('.mv').textContent = f2(M.validation);
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'See over-optimism of training error.',
      explain: 'Each house is a point: actual price across, predicted price up. On the dashed diagonal the prediction is perfect. Navy circles: training houses; orange squares: validation houses; green diamond: house 21. Predictions come from the fitted models in NN.ex.p10.ch68 (least squares via NN.part09).',
      experiments: [
        `Model 0 (A, size only): both clouds are wide; training ${f2(Md.A.train)}, validation ${f2(Md.A.validation)}.`,
        `Model 2 (C): both clouds hug the diagonal; validation ${f2(MC.validation)}; house 21 predicted ${f1(E.probe.preds[2])}.`,
        `Model 3 (memoriser): every training circle sits exactly on the diagonal (MSE 0) while the validation squares scatter (MSE ${f2(MM.validation)}). House 21 gets ${f1(E.probe.preds[3])}: the price of the training house closest in size.`,
      ],
      ask: 'Which picture would fool you if you only looked at the circles? (The memoriser.)',
      next: 'Now, and only now, the test set.',
    },
  });

  /* 11 ─ open the test set once */
  Deck.slide({
    id: 'c68-11', type: 'concept', title: 'Open the test set once',
    objective: 'Report the chosen model’s test error as the estimate of its performance on new data.',
    concepts: ['Test set', 'Generalization'],
    html: `<div class="row" style="gap:60px;justify-content:center;margin-top:24px">
      <div class="col card" style="padding:26px 40px;text-align:center"><div class="label">Model ${MC.id} · validation</div>
        <div style="font-size:110px;font-weight:700;color:var(--loss);line-height:1.05">${f2(MC.validation)}</div><div class="small muted">used to choose it</div></div>
      <div class="col card" data-step="1" style="padding:26px 40px;text-align:center"><div class="label">Model ${MC.id} · test</div>
        <div style="font-size:110px;font-weight:700;color:var(--loss);line-height:1.05">${f2(MC.test)}</div><div class="small muted">12 houses never used before</div></div></div>
      <p class="lead" data-step="2" style="text-align:center;margin-top:34px">Report <b>${f2(MC.test)}</b> (RMSE ≈ ₹${S.fmt(Math.sqrt(MC.test), 1)} lakh). Do not go back and change the model.</p>
      <div class="statement" data-step="3" style="margin-top:20px">Test error is honest only if nothing was chosen with it.</div>`,
    notes: {
      objective: 'The final, single use of the test set.',
      explain: `Step 1: test MSE ${f2(MC.test)}, a little above the validation ${f2(MC.validation)}. Step 2: this is the number to report. Step 3: if you now tried another model because ${f2(MC.test)} disappointed you, the test set would become a second validation set.`,
      why: 'The chosen model won the validation contest partly by luck; its validation error is slightly optimistic. The test set has played no part in any choice, so its error is an unbiased estimate (still noisy: only 12 houses).',
      math: `RMSE = √MSE ≈ ${S.fmt(Math.sqrt(MC.test), 2)} lakh, in the units of price. With 12 houses, a different random split could easily move this estimate by a few units — Chapter 72 (cross-validation) addresses that.`,
      ask: 'The test MSE came out higher than validation. Is that a problem? (No — it is expected and honest.)',
      next: 'How test information sneaks in.',
    },
  });

  /* 12 ─ data leakage (comparison) */
  const LK = E.leak;
  Deck.slide(T.compare({
    title: 'Data leakage: when the test sneaks into training',
    cols: ['', 'Leaky', 'Clean'],
    rows: [
      ['Scaling the inputs', `mean size from all ${n} houses (${S.fmt(LK.all.mean, 2)})`, `from the 36 training houses (${S.fmt(LK.train.mean, 2)})`],
      ['Choosing the model', 'try models until the test error looks good', 'choose by validation, test once'],
      ['Duplicates', 'the same house in training and test', 'remove duplicates before splitting'],
      ['Future information', 'a feature known only after the sale', 'only what is known at prediction time'],
    ],
    reveal: true,
    statement: 'Anything learned from test data can make the test score look better than it is.',
    spec: {
      id: 'c68-12', objective: 'Recognise common forms of data leakage and their clean alternatives.',
      concepts: ['Data leakage'],
      notes: {
        objective: 'Name the ways the test set stops being unseen.',
        explain: 'One row per click. Row 1: even a summary statistic computed from test houses carries information about them. Row 4: e.g. "days on market" when predicting the asking price — it is only known after the sale.',
        math: `Here the two means differ only slightly (${S.fmt(LK.all.mean, 3)} vs ${S.fmt(LK.train.mean, 3)}), and for a least-squares linear model a shift of scaling does not even change the predictions. For models that are not invariant (regularised models, networks trained for a fixed number of steps, k-nearest neighbours) and for steps like feature selection, leakage can inflate scores a lot. The rule is the habit: fit every preprocessing step on training rows only, then apply it unchanged to validation and test.`,
        ask: 'Is it leakage to look at the test set’s size and the range of its prices? (Looking is how leakage starts; decisions based on it are leakage.)',
        next: 'A common belief.',
      },
    },
  }));

  /* 13 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Not training on the test set is enough?',
    myth: 'As long as gradient descent never sees the test houses, I can check the test error as often as I like.',
    fact: 'Every decision based on test error leaks it. <b>Choose with validation; test once.</b>',
    why: `Try enough models and one scores well on 12 houses by chance. Picking it by test error makes the reported number a best-of-many, not an estimate.`,
    spec: {
      id: 'c68-13', objective: 'Recognise that model selection on the test set is leakage even without training on it.',
      notes: {
        explain: 'Belief, fact, why.',
        math: 'If you report the minimum of k noisy test errors, its expectation is below the true error of the chosen model: E[min] ≤ min E. The more models tried, the larger the optimism. The validation set absorbs this effect so the test set does not have to.',
        ask: 'Your colleague tuned 50 settings on the test set and reports the best. What do you ask for? (A fresh, untouched test set.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 14 ─ knowledge check */
  Deck.slide(T.check({
    question: `Ravi has 1,000 sales. He standardises the sizes using the mean of all 1,000, splits 60/20/20, tunes on validation and reports test MSE.
      <p style="margin-top:16px">What is wrong, and how many houses go in each set?</p>`,
    answer: `<div class="lead" style="line-height:1.5">Leakage: the mean used test houses.<br>Fix: split first; mean from the <b>600</b> training houses only.<br>Sets: <b>600 / 200 / 200</b>.</div>`,
    spec: {
      id: 'c68-14', objective: 'Detect preprocessing leakage and compute a 60/20/20 split.',
      notes: {
        explain: 'Two parts: the order of operations, and the arithmetic.',
        expect: 'Scaling statistics must come from training rows only; 600 / 200 / 200.',
        mistakes: '"It is only a mean, it does not matter." It is the habit that matters: the same mistake with feature selection can be large.',
        next: 'Words and symbols of this chapter.',
      },
    },
  }));

  /* 15 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['houses it learns from', 'training set', 'D_train', '', 'this chapter'],
      ['houses to choose with', 'validation set', 'D_val', '', 'this chapter'],
      ['houses opened once', 'test set', 'D_test', '', 'this chapter'],
      ['doing well on new houses', 'generalization', 'MSE_test', 'c-pred', 'this chapter'],
      ['test information getting in', 'data leakage', '—', 'c-loss', 'this chapter'],
    ],
    spec: {
      id: 'c68-15', objective: 'Map story words to the terms and symbols of data splitting.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 16 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 68 in four takeaways',
    lines: [
      { h: 'Generalization', d: 'the goal is error on unseen houses', c: 'pred' },
      { h: 'Train · validate · test', d: 'fit, choose, report once', c: 'input' },
      { h: 'Training error misleads', d: `memoriser: 0 → ${f1(MM.validation)}`, c: 'loss' },
      { h: 'No leakage', d: 'nothing learned from the test set', c: 'grad' },
    ],
    next: { num: 69, title: 'Underfitting and overfitting', text: 'Too simple, just right, too flexible: watch training and validation error as a model grows.' },
    spec: {
      id: 'c68-16', objective: 'Consolidate the chapter and preview Chapter 69.',
      notes: {
        explain: 'Same four outcomes as the objectives.',
        ask: '"The memoriser had too much flexibility. Can a model have too little?" — Chapter 69.',
        next: 'Chapter 69: underfitting and overfitting.',
      },
    },
  }));
})();
