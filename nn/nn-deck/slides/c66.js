/* ===========================================================
   Chapter 66 — Cross-entropy mathematics        (Part 9 · DEEP_DIVE)
   Story: Ravi asks the obvious question — why −ln p? We score a whole set of predictions by the
   probability the model gave to what actually happened (likelihood), take logs to turn a product into
   a sum, and meet information, entropy and cross-entropy. Then: why not MSE on probabilities, and why
   log-softmax must be computed from shifted logits.
   Numbers: NN.ex.p09.ch66.
   =========================================================== */
(function () {
  const E = NN.ex.p09.ch66, S = NN.scalar, P9 = NN.part09, Act = NN.activation, C = Plot.C;
  const f3 = (v) => S.fmt(v, 3), f2 = (v) => S.fmt(v, 2), f4 = (v) => S.fmt(v, 4);
  const L = E.lik, CL = E.classes;

  Deck.chapter({ id: 'c66', part: 9, num: 66, title: 'Cross-entropy mathematics', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 66, part: 9, partTitle: 'Output layers and loss selection', chapterTitle: 'Cross-entropy mathematics', questionStep: 1,
    question: 'Why is the classification loss −ln p, and not something simpler?',
    spec: {
      id: 'c66-01', objective: 'Pose the chapter question: where does the −ln p in cross-entropy come from?',
      notes: {
        explain: 'Chapters 64–65 used −ln p and its gradient p − y. This deep-dive explains the form from three directions: likelihood, information, and gradients. It is DEEP_DIVE: the essential path can skip to Chapter 67 after slide 7.',
        prereq: 'Logarithms (ln, log₂), probabilities that sum to 1; Chapters 64–65.',
        ask: '"If you had to score a weather forecaster who says 70 % rain, how would you do it?"',
        next: 'Outcomes.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Likelihood → −ln', d: 'a product of probabilities becomes a sum of logs', c: 'pred' },
      { h: 'Information', d: 'surprise −log p, in bits or nats', c: 'input' },
      { h: 'Entropy vs cross-entropy', d: 'H(t) ≤ H(t, p); the gap is KL', c: 'loss' },
      { h: 'Why not MSE; stability', d: 'gradients that do not vanish; log-softmax', c: 'grad' },
    ],
    footnote: 'Outcome: you can compute entropy and cross-entropy and explain the difference.',
    spec: {
      id: 'c66-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes.', prereq: 'Logarithm rules: ln(ab) = ln a + ln b, ln 1 = 0, ln of a number in (0, 1) is negative.', next: 'Ravi’s four predictions.' },
    },
  }));

  /* 3 ─ problem: score a set of predictions */
  Deck.slide({
    id: 'c66-03', type: 'problem-statement', scene: 'Scene 1', title: 'One score for four predictions',
    subtitle: 'For each house, the probability the model gave to what actually happened.',
    objective: 'Frame the need for one number that scores a whole set of probabilistic predictions.',
    concepts: ['Probability'],
    html: `<div class="row" style="justify-content:center;gap:90px;margin-top:30px">
      ${L.probs.map((p, i) => `<div style="text-align:center" data-step="${i ? 1 : 0}"><div class="label">House ${i + 1}</div><div style="font-size:110px;font-weight:700;color:var(--pred);line-height:1.05">${S.fmt(p)}</div></div>`).join('')}
      </div>
      <p class="lead" data-step="2" style="text-align:center;margin-top:40px">How probable was <b>everything that happened</b>, according to the model?</p>
      <div class="statement" data-step="3" style="margin-top:24px">The houses are independent, so the probabilities multiply.</div>`,
    notes: {
      objective: 'Build the likelihood idea from a concrete set.',
      explain: 'Each number is p of the actual outcome (sold or not; the true type). Step 1: all four. Step 2: the question. Step 3: independence lets us multiply.',
      why: 'A good model gives high probability to what really happens — across all samples at once.',
      math: 'For independent events, P(A and B) = P(A)·P(B). The samples are assumed independent given the model.',
      ask: 'Which house was the model least sure about? (House 3, 0.6.)',
      next: 'Multiply them.',
    },
  });

  /* 4 ─ likelihood (Layout A) */
  Deck.slide(T.concept({
    title: 'Likelihood: the probability of all the outcomes',
    hero: `<div style="text-align:center">
      <div style="display:flex;justify-content:center;align-items:baseline;gap:26px;font-size:92px;font-weight:700;line-height:1.1">
        ${L.probs.map((p) => `<span style="color:var(--pred)">${S.fmt(p)}</span>`).join('<span style="color:var(--muted);font-weight:400">×</span>')}
        <span data-step="1" style="color:var(--muted);font-weight:400">=</span><span data-step="1" style="color:var(--navy)">${f4(L.product)}</span></div>
      <div data-step="2" style="margin-top:30px"><div class="lead b">Higher likelihood = a better model of what happened</div><div class="math-md" style="margin-top:10px">\\(\\mathcal{L} = \\prod_{i=1}^{n} \\cy{p_i}\\)</div><div class="small muted" style="margin-top:6px">\\(\\prod\\) means: multiply them all, for houses 1 to n</div></div>
    </div>`,
    takeaway: 'Training should make this product as large as possible.', takeawayStep: 3,
    spec: {
      id: 'c66-04', objective: 'Compute the likelihood of a set of outcomes as the product of the probabilities the model gave them.',
      concepts: ['Probability', 'Relationship to likelihood'],
      notes: {
        objective: 'Name the quantity we really want to maximise.',
        explain: `0.9 × 0.8 = 0.72; × 0.6 = 0.432; × 0.7 = ${f4(L.product)}. Step 2: Π (capital pi) means "multiply over all samples". Step 3: maximum likelihood.`,
        math: 'pᵢ = model probability of the observed outcome of sample i. 𝓛 (script L) is the likelihood — not the loss L. Maximum likelihood estimation chooses the parameters that maximise 𝓛.',
        expect: `${f4(L.product)}.`,
        mistakes: 'Confusing 𝓛 (likelihood, bigger is better) with L (loss, smaller is better).',
        next: 'Products have a practical problem.',
      },
    },
  }));

  /* 5 ─ products underflow; logs turn them into sums */
  const TI = E.tiny;
  Deck.slide({
    id: 'c66-05', type: 'concept', title: 'Products vanish; logarithms rescue them',
    subtitle: `${TI.n.toLocaleString('en-IN')} houses, each predicted with probability ${TI.p}.`,
    objective: 'Explain why we take logarithms of the likelihood: products underflow, sums of logs do not.',
    concepts: ['Logarithms'],
    html: `<div class="row" style="gap:60px;align-items:flex-start;margin-top:20px">
      <div class="col card" style="padding:28px 34px">
        <div class="label">Multiply</div>
        <div class="math-md">\\(${TI.p}^{${TI.n}} \\approx 10^{-485}\\)</div>
        <p class="lead" style="margin-top:20px">The computer stores <b class="c-loss">${S.fmt(TI.product)}</b>.</p>
      </div>
      <div class="col card" data-step="1" style="padding:28px 34px">
        <div class="label">Add logarithms</div>
        <div class="math-md">\\(\\ln(a\\,b) = \\ln a + \\ln b\\)</div>
        <div class="math-md" style="margin-top:14px">\\(${TI.n} \\times \\ln ${TI.p} \\approx ${S.fmt(TI.logSum, 1)}\\)</div>
      </div></div>
      <div class="statement" data-step="2" style="margin-top:50px">The log of a product is a sum: nothing vanishes to 0, and the best model stays the best.</div>`,
    notes: {
      objective: 'A practical and a mathematical reason for the log.',
      explain: `Left: 0.8^5000 ≈ 10^(−484.5), far below the smallest double (≈ 5 × 10^(−324)), so it is stored as 0 and every model looks equally bad. Step 1: ln turns the product into a sum: 5000 × (−0.2231) ≈ ${S.fmt(TI.logSum, 1)}, perfectly representable. Step 2: ln is increasing, so the parameters that maximise 𝓛 also maximise ln 𝓛.`,
      math: 'ln Π pᵢ = Σ ln pᵢ. Monotonic: a < b ⇔ ln a < ln b. Sums also have simpler derivatives than products.',
      ask: 'Why is every ln pᵢ negative? (0 < pᵢ < 1.)',
      next: 'Turn "maximise a sum of negative numbers" into a loss.',
    },
  });

  /* 6 ─ derive the cross-entropy loss (Layout C) */
  Deck.slide(T.derive({
    title: 'From likelihood to the cross-entropy loss',
    rows: [
      { lhs: '-\\ln \\mathcal{L}', rhs: '-\\ln \\prod_i \\cy{p_i} = -\\sum_i \\ln \\cy{p_i}', why: 'negative log-likelihood (NLL)' },
      { lhs: '', rhs: `${L.logs.map((v) => f3(-v)).join(' + ')}`, why: '−ln 0.9, −ln 0.8, −ln 0.6, −ln 0.7' },
      { lhs: '', rhs: `${f3(L.nll)}`, why: `= −ln ${f4(L.product)}` },
      { lhs: '\\cl{L}', rhs: `\\dfrac{1}{n}\\textstyle\\sum_i (-\\ln \\cy{p_i}) = \\dfrac{${f3(L.nll)}}{${L.probs.length}} \\approx \\cl{${f3(L.meanNll)}}`, why: 'mean over samples' },
    ],
    result: 'Minimising mean cross-entropy = maximising likelihood.',
    spec: {
      id: 'c66-06', objective: 'Derive the cross-entropy loss as the mean negative log-likelihood and evaluate it.',
      concepts: ['Relationship to likelihood', 'Cross-entropy'],
      notes: {
        objective: 'The central derivation of the chapter.',
        explain: `Flip the sign so that smaller is better (a loss), then average over samples so the loss does not grow with n. Values: ${L.logs.map((v) => f3(-v)).join(', ')} sum to ${f3(L.nll)}; mean ${f3(L.meanNll)}.`,
        math: 'Each term −ln pᵢ is exactly the per-sample BCE (Ch 64) or CCE (Ch 65) loss. So the losses we have been using ARE the negative log-likelihood of a Bernoulli / categorical model. Reduction: mean over samples, as in NN.network.',
        why: 'This is the deepest reason for −ln p: it is what maximum likelihood gives, the standard principle for fitting probabilistic models. (For regression with Gaussian noise the same principle gives MSE.)',
        expect: `NLL ≈ ${f3(L.nll)}; mean ≈ ${f3(L.meanNll)}.`,
        mistakes: 'Averaging the probabilities first and taking one log: −ln(mean p) ≠ mean(−ln p).',
        whiteboard: 'Three columns: p, ln p, −ln p. Sum the last column; divide by 4.',
        next: 'A second view of −log p: surprise.',
      },
    },
  }));

  /* 7 ─ information content (Layout B) */
  Deck.slide({
    id: 'c66-07', type: 'numerical-example', title: 'Information: how surprising is an outcome?',
    objective: 'Compute the information content −log₂ p of an outcome in bits.',
    concepts: ['Information content', 'Logarithms'],
    html: `<div class="row" style="gap:80px;align-items:center">
      <div class="col">
        <div class="math-lg">\\(I(p) = -\\log_2 p\\)</div>
        <p class="lead" style="margin-top:26px">Rare outcomes carry more information.</p>
        <p class="lead" style="margin-top:14px">1 bit = the surprise of one fair coin flip.</p>
      </div>
      <table class="data" style="flex:1.1;font-size:34px"><tr><th>Probability p</th><th>Surprise<span class="unit">bits</span></th><th>Like…</th></tr>
        ${E.info.map((r, i) => `<tr data-step="${i + 1}"><td>${r.p === 1 ? '1' : '1/' + Math.round(1 / r.p)}</td><td class="c-loss b">${S.fmt(r.bits)}</td><td style="text-align:left;padding-left:30px" class="small">${r.p === 1 ? 'a certainty' : `${S.fmt(r.bits)} coin flip${r.bits > 1 ? 's' : ''} all heads`}</td></tr>`).join('')}</table>
      </div>
      <div class="statement" data-step="${E.info.length + 1}" style="margin-top:40px">Cross-entropy loss = the surprise of what actually happened.</div>`,
    notes: {
      objective: 'Interpret −log p as surprise (Shannon information).',
      explain: 'One row per click. Halving the probability adds one bit. A certain event carries no information.',
      math: `Bits use log₂; nats use ln. I_nats = I_bits × ln 2: p = 1/4 → 2 bits = ${f3(E.info[1].nats)} nats. Training uses nats (ln); the choice only rescales the loss and the gradient by a constant.`,
      why: 'A model that is rarely surprised by the truth has learned the pattern. Minimising average surprise = minimising cross-entropy.',
      ask: 'How many bits for p = 1/1024? (10.)',
      next: 'Average surprise of a whole distribution: entropy.',
    },
  });

  /* 8 ─ entropy (Layout C) */
  Deck.slide(T.derive({
    title: 'Entropy: the average surprise of the truth',
    intro: `In Ravi’s market, new listings are flat, villa or plot with probabilities \\(\\ct{\\mathbf{t}} = (${E.t.join(',\\ ')})\\).`,
    rows: [
      { lhs: 'H(\\ct{\\mathbf{t}})', rhs: '-\\textstyle\\sum_k \\ct{t_k} \\log_2 \\ct{t_k}', why: 'average of −log t, weighted by t' },
      { lhs: '', rhs: '0.5 \\times 1 + 0.25 \\times 2 + 0.25 \\times 2', why: '−log₂ 0.5 = 1, −log₂ 0.25 = 2' },
      { lhs: '', rhs: `${S.fmt(E.H)}\\ \\text{bits}`, why: 'entropy of the market mix' },
    ],
    result: 'Entropy measures how uncertain the truth itself is. A one-hot target has entropy 0.',
    spec: {
      id: 'c66-08', objective: 'Compute the entropy of a discrete distribution.',
      concepts: ['Entropy'],
      notes: {
        objective: 'Entropy as a property of ONE distribution.',
        explain: `Weighted average of surprise: 0.5·1 + 0.25·2 + 0.25·2 = ${S.fmt(E.H)} bits. For the one-hot target (0, 1, 0): only one term, 1·log 1 = 0, so H = ${S.fmt(E.oneHot.H)}.`,
        math: 'H(t) = −Σ tₖ log tₖ, with 0·log 0 taken as 0. Maximum log₂ K for the uniform distribution (log₂ 3 ≈ 1.585 bits here); minimum 0 for a certainty.',
        ask: 'Which mix has more entropy: (0.5, 0.25, 0.25) or (1/3, 1/3, 1/3)? (The uniform one, 1.585 bits.)',
        next: 'Now measure surprise with the WRONG distribution.',
      },
    },
  }));

  /* 9 ─ cross-entropy (Layout C) */
  Deck.slide(T.derive({
    title: 'Cross-entropy: surprise when you believe p but the truth is t',
    intro: `A model believes \\(\\cy{\\mathbf{p}} = (${E.p.join(',\\ ')})\\); the truth is \\(\\ct{\\mathbf{t}} = (${E.t.join(',\\ ')})\\).`,
    rows: [
      { lhs: 'H(\\ct{\\mathbf{t}}, \\cy{\\mathbf{p}})', rhs: '-\\textstyle\\sum_k \\ct{t_k} \\log_2 \\cy{p_k}', why: 'weights from the truth, surprise from the model' },
      { lhs: '', rhs: '0.5 \\times 2 + 0.25 \\times 2 + 0.25 \\times 1', why: '−log₂ 0.25 = 2, −log₂ 0.5 = 1' },
      { lhs: '', rhs: `\\cl{${S.fmt(E.CE)}}\\ \\text{bits} \\;>\\; H(\\ct{\\mathbf t}) = ${S.fmt(E.H)}`, why: `the extra ${S.fmt(E.KL)} bits is called the KL divergence` },
    ],
    result: 'Believing the wrong distribution always costs extra surprise.',
    spec: {
      id: 'c66-09', objective: 'Compute the cross-entropy between a true and a predicted distribution, and its gap to the entropy.',
      concepts: ['Cross-entropy', 'Entropy versus cross-entropy'],
      notes: {
        objective: 'Cross-entropy involves TWO distributions.',
        explain: `The model thinks plots are most common (0.5) when flats are (0.5). Average surprise under the truth: 0.5·2 + 0.25·2 + 0.25·1 = ${S.fmt(E.CE)} bits, ${S.fmt(E.KL)} more than the entropy.`,
        math: 'H(t, p) = H(t) + KL(t ‖ p), with KL(t ‖ p) = Σ tₖ log(tₖ/pₖ) ≥ 0 (Gibbs’ inequality), equal to 0 only when p = t. Cross-entropy is not symmetric: H(t, p) ≠ H(p, t) in general.',
        expect: `H(t, p) = ${S.fmt(E.CE)} bits; KL = ${S.fmt(E.KL)} bits.`,
        mistakes: 'Swapping the roles: the weights tₖ come from the truth, the logs from the model.',
        next: 'Put entropy and cross-entropy side by side.',
      },
    },
  }));

  /* 10 ─ entropy vs cross-entropy (comparison) */
  Deck.slide(T.compare({
    title: 'Entropy versus cross-entropy',
    cols: ['', 'Entropy H(t)', 'Cross-entropy H(t, p)'],
    rows: [
      ['Distributions', 'one: the truth t', 'two: truth t, model p'],
      ['Meaning', 'uncertainty in the data', 'surprise of the model at the data'],
      ['Depends on the model?', 'no', 'yes: it is the loss we minimise'],
      ['One-hot target', '0', '−ln p_true (BCE, CCE)'],
      ['Relationship', 'lower bound', 'H(t) + KL(t ‖ p) ≥ H(t)'],
    ],
    reveal: true,
    statement: 'Training cannot lower H(t). It lowers the KL gap by moving p towards t.',
    spec: {
      id: 'c66-10', objective: 'Distinguish entropy (one distribution) from cross-entropy (two) and relate them through KL divergence.',
      concepts: ['Entropy versus cross-entropy'],
      notes: {
        objective: 'Settle the vocabulary.',
        explain: 'One row per click. With one-hot training labels, H(t) = 0, so cross-entropy equals the KL divergence and its minimum is 0 (p_true = 1).',
        why: 'With soft labels (e.g. label smoothing, t = (0.05, 0.9, 0.05)), the minimum cross-entropy is H(t) > 0: a loss that never reaches zero is not a bug.',
        math: 'KL(t ‖ p) = H(t, p) − H(t). Gradient with respect to the logits is still p − t for any target distribution t.',
        ask: 'Can the cross-entropy ever be below the entropy? (No — Gibbs’ inequality.)',
        next: 'Experiment.',
      },
    },
  }));

  /* 11 ─ cross-entropy explorer (Layout D) */
  Deck.slide({
    id: 'c66-11', type: 'interactive-calculator', tag: 'Try it', title: 'Cross-entropy explorer',
    subtitle: `Truth t = (${E.t.join(', ')}) for flat, villa, plot. Move the model’s logits; p = softmax(z).`,
    objective: 'Observe that cross-entropy is minimised, and equals the entropy, exactly when p = t.',
    concepts: ['Cross-entropy', 'Entropy', 'Entropy versus cross-entropy'],
    html: `<div class="row" style="gap:36px">
      <div style="flex:1.25"><svg viewBox="0 0 800 520" style="width:100%"></svg></div>
      <div class="col card" style="padding:16px 24px">
        <div class="calc"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;column-gap:16px;margin-top:10px">
          <div><div class="label">H(t)</div><div class="hh" style="font-size:36px;font-weight:700;color:var(--navy)"></div></div>
          <div><div class="label">H(t, p)</div><div class="ce" style="font-size:36px;font-weight:700;color:var(--loss)"></div></div>
          <div><div class="label">KL gap</div><div class="kl" style="font-size:36px;font-weight:700;color:var(--loss)"></div></div></div>
        <p class="note" style="margin:4px 0 0">in bits</p>
        <div class="btns" style="margin-top:6px"><button class="btn reset">Reset</button></div>
      </div></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 3], y: [0, 1], box: [100, 60, 670, 370], yticks: [0, 0.25, 0.5, 0.75, 1], ylabel: 'probability' });
      const bars = CL.map((c, k) => {
        const g = Plot.el('g', {}, svg);
        const t = Plot.el('rect', { x: G.sx(k + 0.12), width: G.sx(k + 0.46) - G.sx(k + 0.12), y: G.sy(E.t[k]), height: G.sy(0) - G.sy(E.t[k]), fill: C.target[1], stroke: C.target[0], 'stroke-width': 3 }, g);
        const r = Plot.el('rect', { x: G.sx(k + 0.54), width: G.sx(k + 0.88) - G.sx(k + 0.54), fill: C.pred[1], stroke: C.pred[0], 'stroke-width': 3 }, g);
        const v = Plot.el('text', { x: G.sx(k + 0.71), 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: C.pred[2] }, g);
        Plot.el('text', { x: G.sx(k + 0.29), y: G.sy(E.t[k]) - 10, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: C.target[0], text: S.fmt(E.t[k]) }, g);
        Plot.el('text', { x: G.sx(k + 0.5), y: G.T + G.H + 34, 'text-anchor': 'middle', 'font-size': 26, fill: '#2B2F36', 'font-weight': 600, text: c }, g);
        void t; return { r, v };
      });
      Plot.legend(svg, 110, 24, [{ kind: 'line', color: C.target[0], label: 'truth t' }, { kind: 'line', color: C.pred[0], label: 'model p = softmax(z)' }], 20);
      UI.controls(body.querySelector('.calc'), [
        { key: 'z0', name: 'Logit z (Flat)', min: -4, max: 4, step: 0.1, value: 0, color: 'op', decimals: 2 },
        { key: 'z1', name: 'Logit z (Villa)', min: -4, max: 4, step: 0.1, value: 0, color: 'op', decimals: 2 },
        { key: 'z2', name: 'Logit z (Plot)', min: -4, max: 4, step: 0.1, value: 0.7, color: 'op', decimals: 2 },
      ], ctx, ({ z0, z1, z2 }) => {
        const p = Act.softmax([z0, z1, z2]);
        bars.forEach((b, k) => { b.r.setAttribute('y', G.sy(p[k])); b.r.setAttribute('height', G.sy(0) - G.sy(p[k])); b.v.setAttribute('y', G.sy(p[k]) - 10); b.v.textContent = f3(p[k]); });
        body.querySelector('.hh').textContent = f3(P9.entropy(E.t, 2));
        body.querySelector('.ce').textContent = f3(P9.crossEntropy(E.t, p, 2));
        body.querySelector('.kl').textContent = f3(P9.kl(E.t, p, 2));
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'See H(t, p) ≥ H(t), with equality at p = t.',
      explain: 'Navy bars: the truth (fixed). Green bars: the model’s softmax probabilities. The card shows the entropy (constant 1.5 bits), the cross-entropy, and their difference (KL). All in bits (log₂); multiply by ln 2 ≈ 0.693 for nats.',
      experiments: [
        'Start z = (0, 0, 0.7): p ≈ (0.249, 0.249, 0.502) — almost the slide-9 model; H(t, p) ≈ 1.75, KL ≈ 0.25.',
        'Set z = (0.7, 0, 0): p ≈ (0.502, 0.249, 0.249) ≈ t; KL ≈ 0.000, H(t, p) ≈ 1.5 — as low as it can go.',
        'Set z = (0, 0, 0): uniform p; H(t, p) = log₂ 3 ≈ 1.585, KL ≈ 0.085.',
        'Set z = (−4, 4, −4): the model is sure of “villa”; H(t, p) ≈ 5.8 bits — huge, because half the truth is “flat”.',
      ],
      ask: 'Why can the cross-entropy never drop below 1.5 here? (That is the entropy of the truth: the market itself is uncertain.)',
      next: 'Why not simply use squared error on probabilities?',
    },
  });

  /* 12 ─ why not MSE: gradients (graph) */
  const MB = E.mseVsBce;
  Deck.slide({
    id: 'c66-12', type: 'graph-exploration', title: 'Why not MSE on probabilities? The gradient vanishes',
    subtitle: 'Target y = 1, sigmoid output p = σ(z). Size of the gradient reaching the logit z.',
    objective: 'Compare the gradients of MSE-on-sigmoid and BCE at the logit, and explain why BCE learns from confident mistakes.',
    concepts: ['Cross-entropy'],
    html: `<div class="row" style="gap:44px;align-items:center">
      <div style="flex:1.45"><svg viewBox="0 0 860 520" style="width:100%"></svg></div>
      <div class="col">
        <div class="label">At z = ${MB.z} (p ≈ ${S.fmt(MB.p, 4)})</div>
        <div class="math-sm" data-step="1" style="margin-top:6px">\\(\\text{BCE: } \\cy{p} - \\ct{y} \\approx \\cg{${f3(MB.bceGrad)}}\\)</div>
        <div class="math-sm" data-step="2" style="margin-top:16px">\\(\\text{MSE: } 2(\\cy{p}-\\ct{y})\\,\\cy{p}(1-\\cy{p}) \\approx \\cg{${f4(MB.mseGrad)}}\\)</div>
        <p class="small" data-step="2" style="margin-top:16px">About ${Math.round(MB.bceGrad / MB.mseGrad)} times smaller.</p>
      </div></div>
      <div class="statement" data-step="3" style="margin-top:8px">BCE cancels the sigmoid’s flat tails; MSE multiplies by them.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [-8, 4], y: [0, 1.05], box: [100, 50, 720, 380], xticks: [-8, -6, -4, -2, 0, 2, 4], yticks: [0, 0.25, 0.5, 0.75, 1], xlabel: 'logit z (true class y = 1)', ylabel: 'gradient size |∂ℓ/∂z|' });
      const b = G.curve((z) => Math.abs(NN.loss.dBceWithLogits(1, z)), { stroke: C.loss[0] }); b.setAttribute('data-step', 1);
      const m = G.curve((z) => Math.abs(P9.sigmoidMseGrad(1, z)), { stroke: C.op[0], 'stroke-dasharray': '10 7' }); m.setAttribute('data-step', 2);
      Plot.el('line', { x1: G.sx(MB.z), x2: G.sx(MB.z), y1: G.sy(0), y2: G.sy(1.05), stroke: C.grad[0], 'stroke-width': 2, 'stroke-dasharray': '4 5' }, G.plot);
      Plot.el('text', { x: G.sx(MB.z) + 10, y: G.sy(0.62), 'font-size': 22, 'font-weight': 700, fill: C.grad[2], text: `z = ${S.fmt(MB.z)}` }, G.over);
      Plot.legend(svg, 110, 22, [{ kind: 'line', color: C.loss[0], label: 'cross-entropy (BCE)' }, { kind: 'line', color: C.op[0], dash: '10 7', label: 'squared error on σ(z)' }], 20);
    },
    notes: {
      objective: 'The practical reason cross-entropy wins for classification.',
      explain: `The model is confidently wrong: z = ${MB.z}, p ≈ ${S.fmt(MB.p, 4)} for a true "yes". Step 1: BCE gradient p − y ≈ ${f3(MB.bceGrad)} — nearly the maximum. Step 2: MSE on σ(z) multiplies by σ′(z) = p(1 − p) ≈ 0.0025, giving ≈ ${f4(MB.mseGrad)}. Step 3: the sigmoid’s flat tail kills the MSE gradient exactly when the error is worst.`,
      math: `ℓ_MSE = (σ(z) − y)², dℓ/dz = 2(σ − y)σ(1 − σ). ℓ_BCE = −ln σ(z) for y = 1, dℓ/dz = σ − 1. Losses at z = −6: MSE ≈ ${f3(MB.mse)} (bounded by 1), BCE ≈ ${f3(MB.bce)}. Both gradients verified by finite differences (tests/part09). Also: BCE with a linear logit is convex in the weights; MSE on a sigmoid is not.`,
      ask: 'Where do the two curves agree in shape? (Near z = 0 both are moderate; they differ most in the tails.)',
      mistakes: 'Concluding "MSE never works for classification". It can train, slowly; the issue is vanishing gradients on confident mistakes and the lack of a likelihood interpretation.',
      next: 'One more practical detail: computing log-softmax.',
    },
  });

  /* 13 ─ log-softmax stability (Layout C) */
  const SB = E.stab;
  Deck.slide(T.derive({
    title: 'Log-softmax must start from shifted logits', size: 34,
    intro: `Large logits \\(z = (${SB.z.join(',\\ ')})\\): the order and the gaps are what matter.`,
    rows: [
      { lhs: 'e^{1000}', rhs: '\\infty \\;\\Rightarrow\\; \\tfrac{\\infty}{\\infty} = \\text{NaN}', why: 'naive: e¹⁰⁰⁰ is too big; NaN = “not a number”' },
      { lhs: 'z - \\max z', rhs: '(0,\\ -1,\\ -2)', why: 'subtract the largest logit' },
      { lhs: '\\ln \\textstyle\\sum_j e^{z_j - m}', rhs: '\\ln(1 + e^{-1} + e^{-2}) \\approx 0.408', why: 'm = max z: only small powers of e' },
      { lhs: '\\log\\mathrm{softmax}(z)', rhs: `(z - m) - 0.408 = (${SB.stable.map(f3).join(',\\ ')})`, why: 'never adds 1000 back' },
    ],
    result: 'The same rule makes [10¹⁶, 10¹⁶] give exactly (−ln 2, −ln 2).',
    spec: {
      id: 'c66-13', objective: 'Compute log-softmax stably from shifted logits and explain the naive failure.',
      concepts: ['Logarithms', 'Cross-entropy'],
      notes: {
        objective: 'Stability is part of the definition the course uses (MATHEMATICS-STANDARDS, numerical stability).',
        explain: `e^1000 overflows to ∞ (the largest double is ≈ 1.8 × 10^308 ≈ e^709.8), so the naive route returns NaN for every entry (our naiveLogSoftmax returns ${SB.naive.map((v) => (Number.isNaN(v) ? 'NaN' : v)).join(', ')}). Shifted: (0, −1, −2); log-sum-exp of the shifted values ≈ 0.4076; subtract: (${SB.stable.map(f4).join(', ')}).`,
        math: `log softmax(z)ₖ = (zₖ − m) − ln Σⱼ e^(zⱼ − m), m = max z. Adding m back and subtracting it again would lose everything for huge m: [10¹⁶, 10¹⁶] → NN.activation.logSoftmax gives (${SB.huge.map((v) => S.fmt(v, 6)).join(', ')}) = (−ln 2, −ln 2), as the standards require.`,
        why: 'CCE from logits is ℓ = −log softmax(z)_true, so a stable log-softmax is a stable loss.',
        expect: `(${SB.stable.map(f3).join(', ')}); the same as for z = (1, 0, −1) or (2, 1, 0): softmax only sees differences.`,
        mistakes: 'Computing log(softmax(z)) with a softmax that underflows: probabilities of 0 give −∞.',
        next: 'A common belief about the loss of a correct prediction.',
      },
    },
  }));

  /* 14 ─ misconception */
  const CB = E.correctButCostly;
  Deck.slide(T.misconception({
    title: 'A correct prediction has zero loss?',
    myth: 'If the predicted class is right, the cross-entropy is 0.',
    fact: `The loss is 0 only when \\(\\cy{p_{\\text{true}}} = 1\\). Right with \\(\\cy{p} = ${CB.p}\\): \\(\\cl{\\ell} = -\\ln ${CB.p} \\approx \\cl{${f3(CB.loss)}}\\).`,
    why: 'Cross-entropy rewards confidence in the truth, not just being on the right side of a threshold. That keeps training useful after accuracy stops changing.',
    spec: {
      id: 'c66-14', objective: 'Distinguish a correct decision from zero cross-entropy.',
      notes: {
        explain: 'Belief, fact, why.',
        math: 'ℓ = −ln p_true > 0 for every p_true < 1; ℓ → 0 only as p_true → 1 (z_true − others → ∞). This is also why unregularised logits keep growing on separable data (Chapter 71 adds weight penalties).',
        ask: 'Model A says villa 0.51, model B says villa 0.95; both right. Which has the lower loss? (B: 0.051 vs 0.673.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 15 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `A model gives the true class probability \\(\\cy{p} = ${K.p}\\).
      <p style="margin-top:16px">How surprising is that outcome in <b>bits</b>, and what is the cross-entropy loss in <b>nats</b>?</p>
      <p class="small muted" style="margin-top:12px">Bits use \\(\\log_2\\); nats use \\(\\ln\\), as the loss does.</p>`,
    answer: `<div class="math-md" style="line-height:2">\\(-\\log_2 0.25 = \\log_2 4 = \\cl{${S.fmt(K.bits)}}\\) bits<br><span class="small muted">0.25 = ½ × ½: two coin flips</span><br>\\(-\\ln 0.25 = \\ln 4 \\approx \\cl{${f3(K.nats)}}\\) nats<br><span class="small muted">nats = bits × ln 2 = 2 × 0.693</span></div>`,
    spec: {
      id: 'c66-15', objective: 'Compute information in bits and the cross-entropy loss in nats for one probability.',
      notes: {
        explain: 'Same quantity, two units.',
        expect: `2 bits; ≈ ${f3(K.nats)} nats (= 2 × 0.693).`,
        mistakes: 'Using log₁₀ (0.602); forgetting the minus sign.',
        next: 'Words and symbols of this chapter.',
      },
    },
  }));

  /* 16 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['how probable all the outcomes were', 'likelihood', '𝓛 = Π pᵢ', 'c-pred', 'this chapter'],
      ['the loss we minimise', 'negative log-likelihood', '−Σ ln pᵢ', 'c-loss', 'this chapter'],
      ['how surprising an outcome is', 'information content', '−log₂ p (bits)', '', 'this chapter'],
      ['uncertainty of the truth', 'entropy', 'H(t)', '', 'this chapter'],
      ['surprise of the model at the truth', 'cross-entropy', 'H(t, p)', 'c-loss', 'Chapters 64–65'],
      ['the extra surprise', 'KL divergence', 'H(t, p) − H(t)', 'c-loss', 'this chapter'],
    ],
    spec: {
      id: 'c66-16', objective: 'Map story words to information-theory terms and symbols.',
      notes: { explain: 'One row per click. Note 𝓛 (likelihood) versus L (loss).', next: 'Summary.' },
    },
  }));

  /* 17 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 66 in four takeaways',
    lines: [
      { h: 'Likelihood → −ln', d: 'mean NLL is the cross-entropy loss', c: 'pred' },
      { h: 'Surprise', d: '−log p: rare outcomes carry more', c: 'input' },
      { h: 'H(t) ≤ H(t, p)', d: 'the gap is the KL divergence', c: 'loss' },
      { h: 'Gradients and stability', d: 'p − t never fades; shift logits first', c: 'grad' },
    ],
    next: { num: 67, title: 'Output activation and loss selection', text: 'Regression, binary, multiclass, multilabel: one decision table for the output layer and its loss.' },
    spec: {
      id: 'c66-17', objective: 'Consolidate the chapter and preview Chapter 67.',
      notes: {
        explain: 'Same four outcomes as the objectives.',
        ask: '"Which loss would maximum likelihood give for Gaussian noise on a price?" (Squared error — regression closes the loop.)',
        next: 'Chapter 67: the decision table.',
      },
    },
  }));
})();
