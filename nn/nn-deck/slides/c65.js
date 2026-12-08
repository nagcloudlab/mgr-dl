/* ===========================================================
   Chapter 65 — Multiclass classification        (Part 9 · CORE)
   Story: Ravi's agency sorts every new listing into flat, villa or plot. Three answers, exactly one true.
   One logit per class → softmax (a VECTOR function) → categorical cross-entropy from logits; gradient p − t.
   Numbers: NN.ex.p09.ch65 (synthetic listings; logits z = (1, 2, 0) for listing L2, a villa).
   =========================================================== */
(function () {
  const E = NN.ex.p09.ch65, S = NN.scalar, P9 = NN.part09, C = Plot.C;
  const f3 = (v) => S.fmt(v, 3), f2 = (v) => S.fmt(v, 2);
  const CL = E.classes, Mn = E.main, St = Mn.steps, z = E.z;
  const vec = (a, f = f3) => `(${a.map(f).join(',\\ ')})`;

  Deck.chapter({ id: 'c65', part: 9, num: 65, title: 'Multiclass classification', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 65, part: 9, partTitle: 'Output layers and loss selection', chapterTitle: 'Multiclass classification', questionStep: 1,
    question: 'Flat, villa or plot? How does a network choose one answer out of three — and say how sure it is?',
    spec: {
      id: 'c65-01', objective: 'Pose the chapter question: what output and loss does a choice among K classes need?',
      notes: {
        explain: 'Chapter 64 had two answers and one probability. Now there are three answers, and the probabilities must share 100 %.',
        prereq: 'Chapter 33 (softmax), Chapter 64 (logits, BCE, p − y).',
        ask: '"Could we use three separate yes/no outputs?" Keep the answer for the misconception in Chapter 67.',
        next: 'What learners will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Classes as labels', d: 'index 0…K−1 or a one-hot vector', c: 'input' },
      { h: 'K logits → softmax', d: 'probabilities that sum to 1', c: 'act' },
      { h: 'Categorical cross-entropy', d: 'ℓ = −ln p of the true class', c: 'loss' },
      { h: 'Gradient p − t', d: 'and the predicted class, argmax', c: 'grad' },
    ],
    footnote: 'Outcome: you can compute categorical cross-entropy for a three-class example.',
    spec: {
      id: 'c65-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Chapter 33 softmax; Chapter 64 BCE.', next: 'Ravi’s listings.' },
    },
  }));

  /* 3 ─ problem */
  Deck.slide({
    id: 'c65-03', type: 'problem-statement', scene: 'Scene 1', title: 'Every listing is exactly one type',
    subtitle: 'Synthetic listings: built area and land area in 100 sq. ft., number of floors.',
    objective: 'Recognise a multiclass problem: one label from a fixed set of K classes.',
    concepts: ['Classes and labels'],
    html: `<div class="row" style="gap:70px;align-items:center">
      <div style="flex:1.3"><table class="data" style="width:100%"><tr><th>Listing</th><th>Built<span class="unit">100 sq. ft.</span></th><th>Land<span class="unit">100 sq. ft.</span></th><th>Floors</th><th>Type</th></tr>
        ${E.listings.map((r) => `<tr><td>${r.id}</td><td class="c-input">${S.fmt(r.built, 1)}</td><td class="c-input">${r.land}</td><td class="c-input">${r.floors}</td><td class="b">${CL[r.cls]}</td></tr>`).join('')}</table></div>
      <div class="col">
        <p class="lead" data-step="1"><b>K = 3</b> classes.</p>
        <p class="lead" data-step="2">Exactly <b>one</b> is true for each listing.</p>
      </div></div>
      <div class="statement" data-step="3" style="margin-top:30px">One probability per class, and together they must make 100 %.</div>`,
    notes: {
      objective: 'Frame the task.',
      explain: 'Four synthetic listings with three features each. Step 1: three classes. Step 2: the classes are mutually exclusive — a listing is never both a villa and a plot. Step 3: the requirement this puts on the output.',
      why: 'Mutual exclusivity is what makes softmax (shared 100 %) the right head. Chapter 67 contrasts it with multilabel tasks, where several answers can be true.',
      ask: 'Is "number of floors" a class? (No, here it is a feature — a count used as input.)',
      next: 'How do we write the label down as numbers?',
    },
  });

  /* 4 ─ class indices */
  Deck.slide({
    id: 'c65-04', type: 'concept', title: 'Class labels as indices',
    objective: 'Encode class labels as integer indices 0…K−1 and understand that the numbers carry no order.',
    concepts: ['Classes and labels', 'Sparse labels'],
    html: `<div class="row" style="gap:90px;align-items:center;justify-content:center;margin-top:20px">
      ${CL.map((c, k) => `<div style="text-align:center" ${k ? `data-step="${k}"` : ''}><div style="font-size:150px;font-weight:700;color:var(--navy);line-height:1">${k}</div><div class="lead">${c}</div></div>`).join('')}
      </div>
      <p class="lead" data-step="3" style="text-align:center;margin-top:44px">L2 is a villa: its label is the <b>index 1</b>: one number, called a “sparse label”.</p>
      <div class="statement" data-step="4" style="margin-top:30px">An index is a name tag. “Plot = 2” is not twice a villa.</div>`,
    notes: {
      objective: 'Name the compact encoding of a class label.',
      explain: 'Steps 0–2: one index per class. Step 3: listing L2 → 1. Step 4: the warning — order and distance between indices mean nothing.',
      math: 'Class index t ∈ {0, 1, …, K−1}. NN.validate checks that it is an integer in range: index 3 or 1.5 throws an error (a target bug the engine used to miss).',
      ask: 'Is the average of flat (0) and plot (2) a villa (1)? (Meaningless — which is exactly why we never regress on indices.)',
      mistakes: 'Counting classes from 1 in one place and from 0 in another: an off-by-one error that silently trains the wrong labels.',
      next: 'A second encoding that is easier to compare with probabilities.',
    },
  });

  /* 5 ─ one-hot (Layout B) */
  Deck.slide({
    id: 'c65-05', type: 'data-table', title: 'One-hot vectors: one slot per class',
    objective: 'Convert a class index into a one-hot target vector and back.',
    concepts: ['One-hot encoding', 'Sparse labels'],
    html: `<div class="row" style="gap:80px;align-items:center">
      <table class="data" style="flex:1.2;font-size:38px"><tr><th>Type</th><th>Index</th><th>t (Flat)</th><th>t (Villa)</th><th>t (Plot)</th></tr>
        ${CL.map((c, k) => `<tr data-step="${k + 1}"><td>${c}</td><td>${k}</td>${CL.map((_, j) => `<td class="${j === k ? 'b c-target' : 'muted'}">${j === k ? 1 : 0}</td>`).join('')}</tr>`).join('')}</table>
      <div class="col" data-step="4">
        <div class="label">Target vector for L2 (a villa)</div>
        <div class="math-md">\\(\\ct{\\mathbf{t}}_{\\text{L2}} = (0,\\ 1,\\ 0)\\)</div>
        <p class="lead" style="margin-top:24px">A probability distribution that is <b>certain</b>: 100 % on the true class.</p>
      </div></div>
      <div class="statement" data-step="5" style="margin-top:70px">Index 1 and one-hot (0, 1, 0) carry the same information.</div>`,
    notes: {
      objective: 'Two equivalent encodings of the same label.',
      explain: 'One row per click: each class becomes a vector with a single 1. Step 4: L2’s target vector. Step 5: equivalence — libraries accept either.',
      math: 'tₖ = 1 if k is the true class, else 0. Σₖ tₖ = 1, so t is a valid probability distribution. Index → one-hot: put 1 at position t. One-hot → index: the position of the 1.',
      why: 'The one-hot vector lives in the same space as the predicted probabilities p, so loss and gradient can compare them slot by slot.',
      ask: 'How long is a one-hot vector with 10 classes? (10, with nine zeros.)',
      mistakes: 'Writing (1, 0, 0) for index 1 by counting from 1.',
      next: 'Now the network’s side: one logit per class.',
    },
  });

  /* 6 ─ output layer: K logits → softmax */
  Deck.slide({
    id: 'c65-06', type: 'architecture-diagram', title: 'Three logits, one softmax, three probabilities',
    subtitle: 'Listing L2, with illustrative logits. One identity output unit per class; softmax acts on all three at once.',
    objective: 'Describe a multiclass output layer: K identity units producing logits, followed by a vector softmax.',
    concepts: ['Logits and softmax'],
    html: `<svg viewBox="0 0 1420 470" style="width:100%"></svg>
      <div class="statement" data-step="3" style="margin-top:4px">Softmax is one vector function: every p depends on every z.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const ys = [90, 235, 380];
      const nodes = [], edges = [];
      CL.forEach((c, k) => {
        nodes.push({ id: 'z' + k, x: 230, y: ys[k], w: 260, h: 96, label: `z = ${S.fmt(z[k])}`, sub: `logit · ${c}`, color: 'op', fs: 32 });
        nodes.push({ id: 'p' + k, x: 1180, y: ys[k], w: 280, h: 96, label: `p ≈ ${f3(Mn.probs[k])}`, sub: c, color: 'pred', step: 2, fs: 32 });
        edges.push({ from: 'z' + k, to: 'sm', step: 1 }); edges.push({ from: 'sm', to: 'p' + k, step: 2 });
      });
      nodes.push({ id: 'sm', x: 705, y: 235, w: 250, h: 150, label: 'softmax', sub: 'one vector function', color: 'act', step: 1, fs: 34 });
      Plot.flow(svg, { nodes, edges });
    },
    notes: {
      objective: 'See the head as one block, not three independent neurons.',
      explain: `The logits for listing L2 are z = (${z.join(', ')}). Step 1: all three enter one softmax. Step 2: three probabilities come out, summing to 1. Step 3: the vector nature.`,
      why: 'If we applied a squashing function to each logit separately, the three numbers would not sum to 1 and would not compete. Softmax makes them compete for the same 100 %.',
      math: 'z ∈ ℝ^K (identity output units: logits). p = softmax(z) ∈ (0, 1)^K with Σₖ pₖ = 1. Its Jacobian has off-diagonal entries −pᵢpⱼ: changing one logit moves all probabilities (Chapter 33).',
      mistakes: 'Putting softmax inside the output layer AND using a from-logits loss — softmax twice. NN.network with loss "cce" requires an identity output for this reason.',
      next: 'Compute the three probabilities by hand.',
    },
  });

  /* 7 ─ softmax by hand (Layout C) */
  Deck.slide(T.derive({
    title: 'Softmax by hand',
    intro: `Logits for listing L2: \\(z = (${z.join(',\\ ')})\\) for flat, villa, plot.`,
    rows: [
      { lhs: '\\cy{p_k}', rhs: '\\dfrac{e^{z_k}}{\\sum_j e^{z_j}}', why: 'e to the power of each logit, then divide by the total' },
      { lhs: '', rhs: `\\dfrac{(e^{${z[0]}},\\ e^{${z[1]}},\\ e^{${z[2]}})}{e^{${z[0]}} + e^{${z[1]}} + e^{${z[2]}}} \\approx \\dfrac{(2.718,\\ 7.389,\\ 1)}{11.107}`, why: 'every term positive' },
      { lhs: '', rhs: `\\cy{${vec(Mn.probs)}}`, why: 'divide' },
      { lhs: '\\textstyle\\sum_k \\cy{p_k}', rhs: `${f3(Mn.probs[0])} + ${f3(Mn.probs[1])} + ${f3(Mn.probs[2])} = 1`, why: 'a probability distribution' },
    ],
    result: `The model gives the villa ${Math.round(Mn.probs[1] * 100)} %.`,
    spec: {
      id: 'c65-07', objective: 'Compute softmax probabilities of three logits by hand.',
      concepts: ['Logits and softmax'],
      notes: {
        objective: 'A complete softmax calculation (recap of Chapter 33, now as an output layer).',
        explain: `e¹ ≈ 2.718, e² ≈ 7.389, e⁰ = 1; sum ≈ 11.107; divide: ${Mn.probs.map(f3).join(', ')}.`,
        math: `The engine first subtracts the largest logit (2): shifted (${St.shifted.map(S.fmt).join(', ')}), exponentials (${St.exps.map(f3).join(', ')}), sum ${f3(St.total)} — the same probabilities, without overflow for large logits (Chapter 66).`,
        expect: `p ≈ (${Mn.probs.map(f3).join(', ')}).`,
        mistakes: 'Normalising the logits directly (1/3, 2/3, 0): that is not softmax and breaks for negative logits.',
        next: 'How much loss for this answer?',
      },
    },
  }));

  /* 8 ─ CCE formula */
  Deck.slide(T.formula({
    title: 'Categorical cross-entropy (CCE)',
    tex: '\\cl{\\ell} = -\\sum_{k=1}^{K} \\ct{t_k}\\, \\ln \\cy{p_k}',
    legend: [
      { tex: '\\ct{t_k}', meaning: 'one-hot target: 1 for the true class, 0 otherwise' },
      { tex: '\\cy{p_k}', meaning: 'the model’s probability for class k, from softmax' },
      { tex: '\\cl{\\ell}', meaning: 'with a one-hot target every other term is × 0: \\(\\cl{\\ell} = -\\ln \\cy{p_{\\text{true}}}\\)' },
      { tex: 'K = 2', meaning: 'reduces to binary cross-entropy (Chapter 64)' },
    ],
    reveal: true,
    spec: {
      id: 'c65-08', objective: 'Read the categorical cross-entropy formula and reduce it to −ln p of the true class.',
      concepts: ['Categorical cross-entropy'],
      notes: {
        objective: 'One formula for any number of classes.',
        explain: 'Reveal one row per click. With one-hot targets only the true class contributes. With K = 2 and t = (y, 1 − y), p = (p, 1 − p) it is exactly BCE.',
        math: 'ln: natural log. Over n samples, L = (1/n) Σᵢ ℓᵢ (mean over samples) — NN.network loss "cce". The formula also accepts soft targets (any distribution t), which Chapter 66 uses.',
        mistakes: 'Summing −ln pₖ over all classes. Only classes with tₖ > 0 count.',
        next: 'Compute it for L2.',
      },
    },
  }));

  /* 9 ─ CCE by hand (Layout C) */
  const W = E.wrong;
  Deck.slide(T.derive({
    title: 'Cross-entropy for listing L2',
    rows: [
      { lhs: '\\cl{\\ell}', rhs: `-\\big(0\\cdot\\ln ${f3(Mn.probs[0])} + 1\\cdot\\ln ${f3(Mn.probs[1])} + 0\\cdot\\ln ${f3(Mn.probs[2])}\\big)`, why: 'target t = (0, 1, 0): a villa' },
      { lhs: '', rhs: `-\\ln \\cy{${f3(Mn.probs[1])}} \\approx \\cl{${f3(Mn.loss)}}`, why: 'only the villa term survives' },
      { lhs: '\\cl{\\ell}_{\\text{if plot}}', rhs: `-\\ln \\cy{${f3(Mn.probs[2])}} \\approx \\cl{${f3(W.loss)}}`, why: 'same logits, if L2 were a plot' },
    ],
    result: 'Low probability on the true class means high loss.',
    spec: {
      id: 'c65-09', objective: 'Compute categorical cross-entropy with a one-hot target.',
      concepts: ['Categorical cross-entropy'],
      notes: {
        objective: 'One complete CCE calculation, plus the contrast.',
        explain: `For the villa: −ln ${f3(Mn.probs[1])} ≈ ${f3(Mn.loss)}. Had L2 been a plot, the same logits would cost −ln ${f3(Mn.probs[2])} ≈ ${f3(W.loss)} — the model gave the plot only ${Math.round(Mn.probs[2] * 100)} %.`,
        math: `The difference ${f3(W.loss)} − ${f3(Mn.loss)} = 2 is exactly z_villa − z_plot: in CCE from logits, ℓ = log-sum-exp(z) − z_true (next slide).`,
        expect: `${f3(Mn.loss)} and ${f3(W.loss)}.`,
        mistakes: 'Taking the largest probability instead of the true class’s probability.',
        next: 'Compute it without forming probabilities at all.',
      },
    },
  }));

  /* 10 ─ from logits; sparse = one-hot (Layout C) */
  Deck.slide(T.derive({
    title: 'From logits directly: log-sum-exp minus the true logit',
    intro: `log-sum-exp \\(= \\ln(e^{z_1} + e^{z_2} + e^{z_3})\\): the log of the softmax denominator.`,
    rows: [
      { lhs: '\\cl{\\ell}', rhs: '-\\ln \\dfrac{e^{z_{\\text{true}}}}{\\sum_j e^{z_j}} = \\ln\\textstyle\\sum_j e^{z_j} - z_{\\text{true}}', why: 'log of a quotient' },
      { lhs: '', rhs: `\\ln(${f3(Math.exp(z[0]) + Math.exp(z[1]) + Math.exp(z[2]))}) - ${z[1]}`, why: 'index 1 picks z = 2' },
      { lhs: '', rhs: `${f3(Mn.logSumExp)} - ${z[1]} = \\cl{${f3(Mn.loss)}}`, why: 'same as before' },
    ],
    result: 'Sparse label 1 or one-hot (0, 1, 0): the same loss, computed stably from logits.',
    spec: {
      id: 'c65-10', objective: 'Compute categorical cross-entropy from logits with log-sum-exp, for sparse or one-hot labels.',
      concepts: ['Categorical cross-entropy', 'Sparse labels'],
      notes: {
        objective: 'The form libraries actually compute.',
        explain: `ln Σ e^{z} ≈ ln 11.107 ≈ ${f3(Mn.logSumExp)}; minus z_villa = 2 gives ${f3(Mn.loss)}. NN.loss.cceWithLogits(1, z) and cceWithLogits([0, 1, 0], z) both return ${S.fmt(E.sparseEqualsOneHot[0], 4)} (tested).`,
        why: 'No division and no ln of a tiny number: with the max subtracted inside the log-sum-exp, nothing overflows. Chapter 66 shows a case where the naive route returns NaN.',
        math: 'log-sum-exp: LSE(z) = ln Σⱼ e^{zⱼ} = m + ln Σⱼ e^{zⱼ − m}, m = max z. ℓ = LSE(z) − z_t for a class index t; ℓ = LSE(z) − Σₖ tₖzₖ for a target distribution.',
        mistakes: 'Converting a sparse label to one-hot with the wrong K, or passing an index ≥ K — the engine throws "class index … is out of range".',
        next: 'The gradient.',
      },
    },
  }));

  /* 11 ─ gradient p − t (Layout C) */
  Deck.slide(T.derive({
    title: 'The gradient at the logits is p − t',
    rows: [
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial z_k}', rhs: '\\cy{p_k} - \\ct{t_k}', why: 'softmax + CCE, combined' },
      { lhs: '', rhs: `${vec(Mn.probs)} - (0,\\ 1,\\ 0)`, why: 'L2, a villa' },
      { lhs: '', rhs: `\\cg{${vec(Mn.grad)}}`, why: 'sums to 0' },
    ],
    result: 'Gradient descent raises the villa’s logit and lowers the others.',
    spec: {
      id: 'c65-11', objective: 'Compute the gradient of categorical cross-entropy with respect to the logits, p − t.',
      concepts: ['Categorical cross-entropy', 'Logits and softmax'],
      notes: {
        objective: 'The multiclass twin of p − y.',
        explain: `p − t = (${Mn.grad.map(f3).join(', ')}). A step z ← z − η(p − t) adds ${f3(-Mn.grad[1])}·η to the villa logit and subtracts from flat and plot.`,
        math: 'Derivation: ℓ = LSE(z) − Σₖ tₖzₖ, and ∂LSE/∂zₖ = softmax(z)ₖ = pₖ, so ∂ℓ/∂zₖ = pₖ − tₖ. Equivalently: softmax Jacobian-vector product sᵢ(gᵢ − Σⱼ gⱼsⱼ) with g = −t/p simplifies to p − t. Over n samples: (pᵢ − tᵢ)/n. Checked against finite differences in tests/part09.',
        expect: `(${Mn.grad.map(f3).join(', ')}); sum = 0 because Σp = Σt = 1.`,
        mistakes: 'Backpropagating through softmax with an element-wise derivative pₖ(1 − pₖ): that ignores the cross terms. Use p − t from the combined head.',
        next: 'From probabilities to the predicted class.',
      },
    },
  }));

  /* 12 ─ predicted class (Layout A) */
  Deck.slide(T.concept({
    title: 'The predicted class: the largest probability',
    hero: `<div>${T.compose({
      terms: CL.map((c, k) => ({ lbl: c, val: f2(Mn.probs[k]), c: k === Mn.pred ? 'y' : 'z', step: k === Mn.pred ? 1 : undefined })),
      ops: ['', ''], name: `predicted class = ${CL[Mn.pred]} (index ${Mn.pred})`, tex: '\\hat k = \\arg\\max_k \\cy{p_k} = \\arg\\max_k z_k', capStep: 2,
    })}</div>`,
    line: '<b>argmax</b>: the position of the largest value.', lineStep: 2,
    takeaway: 'Softmax keeps the order of the logits: the largest logit wins.', takeawayStep: 3,
    spec: {
      id: 'c65-12', objective: 'Read the predicted class as the argmax of the probabilities (equivalently, of the logits).',
      concepts: ['Predicted class'],
      notes: {
        objective: 'Decision for K classes.',
        explain: `Probabilities ${Mn.probs.map(f2).join(', ')}. Step 1: the villa is largest. Step 2: argmax — the index of the largest value. Step 3: because eᶻ is increasing, argmax p = argmax z, so at prediction time softmax can even be skipped.`,
        math: 'argmax returns an index, not a value. Ties are broken by a convention (the first index).',
        ask: 'The model says flat 0.40, villa 0.35, plot 0.25. Predicted class? (Flat — but only 40 % sure; Ravi may want a human to check.)',
        mistakes: 'Reporting "villa, 66.5 % accuracy". 0.665 is the model’s confidence for one listing, not accuracy (Chapter 74).',
        next: 'Experiment with logits and the true class.',
      },
    },
  }));

  /* 13 ─ softmax calculator (Layout D) */
  Deck.slide({
    id: 'c65-13', type: 'interactive-calculator', tag: 'Try it', title: 'Softmax and cross-entropy calculator',
    objective: 'Explore how each logit changes all probabilities, the categorical cross-entropy and its gradient.',
    concepts: ['Logits and softmax', 'Categorical cross-entropy', 'Predicted class'],
    html: `<div class="row" style="gap:36px">
      <div style="flex:1.25"><svg viewBox="0 0 800 560" style="width:100%"></svg></div>
      <div class="col card" style="padding:16px 24px">
        <div class="calc"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;column-gap:20px;margin-top:10px">
          <div><div class="label">Predicted class</div><div class="pc" style="font-size:38px;font-weight:700;color:var(--pred);line-height:1.15"></div></div>
          <div><div class="label">CCE ℓ</div><div class="ll" style="font-size:38px;font-weight:700;color:var(--loss);line-height:1.15"></div></div></div>
        <div style="margin-top:8px"><div class="label">∂ℓ/∂z = p − t</div><div class="gg mono" style="font-size:28px;font-weight:700;color:var(--grad-t)"></div></div>
        <div class="btns" style="margin-top:8px"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 3], y: [0, 1], box: [100, 60, 670, 400], yticks: [0, 0.25, 0.5, 0.75, 1], ylabel: 'probability' });
      const bars = CL.map((c, k) => {
        const g = Plot.el('g', {}, svg);
        const t = Plot.el('rect', { x: G.sx(k + 0.2), width: G.sx(k + 0.8) - G.sx(k + 0.2), y: G.sy(1), height: G.sy(0) - G.sy(1), fill: 'none', stroke: C.target[0], 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g);
        const r = Plot.el('rect', { x: G.sx(k + 0.27), width: G.sx(k + 0.73) - G.sx(k + 0.27), fill: C.pred[1], stroke: C.pred[0], 'stroke-width': 3 }, g);
        const v = Plot.el('text', { x: G.sx(k + 0.5), 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: C.pred[2] }, g);
        Plot.el('text', { x: G.sx(k + 0.5), y: G.T + G.H + 34, 'text-anchor': 'middle', 'font-size': 26, fill: '#2B2F36', 'font-weight': 600, text: c }, g);
        return { t, r, v };
      });
      Plot.legend(svg, 110, 24, [{ kind: 'line', color: C.pred[0], label: 'softmax probability p' }, { kind: 'line', color: C.target[0], dash: '8 6', label: 'target t (true class)' }], 20);
      UI.controls(body.querySelector('.calc'), [
        { key: 'z0', name: 'Logit z (Flat)', min: -5, max: 5, step: 0.1, value: z[0], color: 'op', decimals: 2 },
        { key: 'z1', name: 'Logit z (Villa)', min: -5, max: 5, step: 0.1, value: z[1], color: 'op', decimals: 2 },
        { key: 'z2', name: 'Logit z (Plot)', min: -5, max: 5, step: 0.1, value: z[2], color: 'op', decimals: 2 },
        { key: 't', name: 'True class', hint: '0 flat · 1 villa · 2 plot', min: 0, max: 2, step: 1, value: E.target, color: 'navy', decimals: 0 },
      ], ctx, ({ z0, z1, z2, t }) => {
        const k = Math.round(t), r = P9.multiclassCase([z0, z1, z2], k);
        bars.forEach((b, j) => {
          b.r.setAttribute('y', G.sy(r.probs[j])); b.r.setAttribute('height', G.sy(0) - G.sy(r.probs[j]));
          b.v.setAttribute('y', G.sy(r.probs[j]) - 12); b.v.textContent = f3(r.probs[j]);
          b.t.style.display = j === k ? '' : 'none';
        });
        body.querySelector('.pc').textContent = CL[r.pred];
        body.querySelector('.ll').textContent = f3(r.loss);
        body.querySelector('.gg').textContent = '(' + r.grad.map(f3).join(', ') + ')';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Feel the competition between classes.',
      explain: 'Green bars: softmax probabilities (always summing to 1). Dashed navy outline: the one-hot target. The card: predicted class (argmax), CCE from logits, and the gradient p − t. Computed by NN.part09.multiclassCase.',
      experiments: [
        `Start z = (1, 2, 0), true class villa: p ≈ (${Mn.probs.map(f3).join(', ')}), ℓ ≈ ${f3(Mn.loss)}.`,
        'Raise only the plot logit to 2: the villa’s probability falls too — every probability depends on every logit.',
        'Add 3 to every logit (4, 5, 3): nothing changes. Softmax only sees differences between logits.',
        `Set the true class to 2 (plot): ℓ ≈ ${f3(W.loss)} and the gradient is large and positive for the villa.`,
        'Set z = (0, 0, 0): p = 1/3 each, ℓ = ln 3 ≈ 1.099 for any true class.',
        'Set z = (−5, 5, −5), true villa: p ≈ 0.99991, ℓ ≈ 0.00009 — confident and right.',
      ],
      ask: 'Why does adding the same number to every logit change nothing? (e^(z+c) = e^c·e^z, and e^c cancels in the fraction.)',
      next: 'A tempting shortcut with class indices.',
    },
  });

  /* 14 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Can one output just predict 0, 1 or 2?',
    myth: 'Use one regression output and train it towards the class index: 0 flat, 1 villa, 2 plot.',
    fact: 'Use <b>K logits + softmax + cross-entropy</b>. Class indices are labels, not quantities.',
    why: 'A regression output that hesitates between flat and plot predicts 1, “villa” — the one answer it never considered. MSE also punishes “plot for flat” more than “villa for flat”, an order that does not exist.',
    spec: {
      id: 'c65-14', objective: 'Reject regression on class indices; use a softmax head with cross-entropy.',
      notes: {
        explain: 'Belief, fact, why.',
        math: 'With indices as numbers, the squared error of predicting 2 for a true 0 is 4, of predicting 1 is 1 — an invented metric on categories. With softmax CCE every wrong class is treated symmetrically; only p_true matters.',
        ask: 'When IS an ordered label fine for regression? (When the classes are genuinely ordered and evenly spaced, e.g. a 1–5 rating — even then, ordinal methods are often better.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 15 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `A new listing gets logits \\(z = (${K.z.join(',\\ ')})\\). It is a plot (index ${K.target}).
      <p style="margin-top:16px">Find the probabilities, the cross-entropy \\(\\cl{\\ell}\\) and the gradient \\(\\cy{\\mathbf{p}} - \\ct{\\mathbf{t}}\\).</p>`,
    answer: `<div class="math-md"><div style="margin-bottom:18px">\\(\\cy{p_k} = \\dfrac{e^0}{e^0 + e^0 + e^0} = \\dfrac{1}{3}\\)</div><div style="margin-bottom:18px">\\(\\cl{\\ell} = -\\ln \\dfrac{1}{3} = \\ln 3 \\approx \\cl{${f3(K.res.loss)}}\\)</div><div>\\(\\cy{\\mathbf p} - \\ct{\\mathbf t} \\approx \\cg{(${K.res.grad.map(f2).join(',\\ ')})}\\)</div><div class="small muted">subtract 1 only at the true class, plot</div></div>`,
    spec: {
      id: 'c65-15', objective: 'Compute softmax, CCE and its gradient for equal logits.',
      notes: {
        explain: 'Equal logits → uniform probabilities: the model knows nothing yet.',
        expect: `p = 1/3 each; ℓ = ln 3 ≈ ${f3(K.res.loss)}; gradient (0.33, 0.33, −0.67). ln K is the loss of a uninformed K-class model — a useful sanity check at the start of training.`,
        mistakes: 'Answering ℓ = 0 because "all logits are 0".',
        next: 'Words and symbols of this chapter.',
      },
    },
  }));

  /* 16 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['flat, villa or plot', 'class; K classes', 'k = 0…K−1', '', 'this chapter'],
      ['“it is a villa” as a number', 'sparse label (class index)', 't = 1', '', 'this chapter'],
      ['“it is a villa” as a vector', 'one-hot target', 't = (0, 1, 0)', '', 'this chapter'],
      ['how likely each type is', 'softmax probabilities', 'p = softmax(z)', 'c-pred', 'Chapter 33'],
      ['surprise at the true type', 'categorical cross-entropy', 'ℓ = −ln p_true', 'c-loss', 'this chapter'],
      ['the model’s answer', 'predicted class', 'argmax p', 'c-pred', 'this chapter'],
    ],
    spec: {
      id: 'c65-16', objective: 'Map story words to multiclass terms and symbols.',
      notes: { explain: 'One row per click.', next: 'Summary.' },
    },
  }));

  /* 17 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 65 in four takeaways',
    lines: [
      { h: 'Index or one-hot', d: '1 ⇔ (0, 1, 0): same label', c: 'input' },
      { h: 'K logits → softmax', d: 'probabilities share 100 %', c: 'act' },
      { h: 'CCE = −ln p_true', d: '= log-sum-exp − true logit', c: 'loss' },
      { h: 'Gradient p − t', d: 'predicted class = argmax', c: 'grad' },
    ],
    next: { num: 66, title: 'Cross-entropy mathematics', text: 'Why −ln p? Likelihood, information and entropy explain the loss we have been using.' },
    spec: {
      id: 'c65-17', objective: 'Consolidate the chapter and preview Chapter 66.',
      notes: {
        explain: 'Same four outcomes as the objectives.',
        ask: '"Where did −ln come from?" Let the question hang: Chapter 66 answers it.',
        next: 'Chapter 66: the mathematics behind cross-entropy.',
      },
    },
  }));
})();
