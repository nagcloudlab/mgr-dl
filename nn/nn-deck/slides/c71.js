/* ===========================================================
   Chapter 71 — Regularization                 (Part 10 · CORE)
   Story: Ravi's flexible model (10 parameters) fits his 10 training houses perfectly
   and prices the 10 validation houses terribly. A price on large weights fixes it.
   Numbers: NN.ex.p10b.ch71 (stage-7 case study + small worked examples), maths NN.part10b.
   Sequence: why → meaning → visual → manual → formula → experiment → connection.
   Also defines window.U10b: small chart helpers shared by Chapters 71–75 (UI only, no maths).
   =========================================================== */
(function () {
  const S = NN.scalar, P = NN.part10b, E = NN.ex.p10b, X = E.ch71, D = E.stage7;

  /* ---------- shared chart helpers for Chapters 71–75 (UI only) ---------- */
  const U = window.U10b = {
    /** hollow navy square: a validation house (shape-distinct from filled training circles) */
    valMark(G, x, y, parent, r) { const s = r || 9; return Plot.el('rect', { x: G.sx(x) - s, y: G.sy(y) - s, width: 2 * s, height: 2 * s, fill: '#fff', stroke: Plot.C.target[0], 'stroke-width': 3 }, parent || G.plot); },
    /** legend: kinds target | val | pred | line | dash | dot | bar */
    legend(svg, x, y, items, fs) {
      fs = fs || 22;
      const g = Plot.el('g', { class: 'legend', 'data-x': x }, svg);
      items.forEach((it) => {
        const ig = Plot.el('g', { class: 'legend-item' }, g), c = it.color || Plot.C.navy[0];
        let tx = 24;
        if (it.kind === 'target') Plot.el('circle', { cx: 8, cy: y, r: 8, fill: Plot.C.target[0] }, ig);
        else if (it.kind === 'val') Plot.el('rect', { x: 1, y: y - 7, width: 14, height: 14, fill: '#fff', stroke: Plot.C.target[0], 'stroke-width': 2.5 }, ig);
        else if (it.kind === 'pred') Plot.el('path', { d: `M8,${y - 8} L16,${y} L8,${y + 8} L0,${y} Z`, fill: '#fff', stroke: Plot.C.pred[0], 'stroke-width': 2.5 }, ig);
        else if (it.kind === 'bar') Plot.el('rect', { x: 0, y: y - 9, width: 18, height: 18, fill: it.fill || c, stroke: c, 'stroke-width': 2.5 }, ig);
        else if (it.kind === 'dot') Plot.el('circle', { cx: 8, cy: y, r: 8, fill: c }, ig);
        else { Plot.el('line', { x1: 0, x2: 30, y1: y, y2: y, stroke: c, 'stroke-width': it.w || 4, 'stroke-dasharray': it.kind === 'dash' ? (it.dash || '9 6') : null }, ig); tx = 38; }
        Plot.el('text', { x: tx, y: y + 7, 'font-size': fs, fill: Plot.INK, text: it.label }, ig);
      });
      Plot.layoutLegend(g);
      return g;
    },
    /** polyline through (xs[i], ys[i]) inside the clip */
    path(G, xs, ys, attrs, parent) {
      const d = xs.map((x, i) => `${i ? 'L' : 'M'}${G.sx(x).toFixed(2)},${G.sy(ys[i]).toFixed(2)}`).join('');
      return Plot.el('path', Object.assign({ d, fill: 'none', 'stroke-width': 4, 'stroke-linejoin': 'round' }, attrs), parent || G.plot);
    },
    setPath(node, G, xs, ys) { node.setAttribute('d', xs.map((x, i) => `${i ? 'L' : 'M'}${G.sx(x).toFixed(2)},${G.sy(ys[i]).toFixed(2)}`).join('')); },
    /** the stage-7 chart: price against size, training circles + validation squares */
    stage7(svg, box, o) {
      o = o || {};
      const G = Plot.graph(svg, { x: D.plot.x, y: D.plot.y, box, xticks: D.plot.xticks, yticks: D.plot.yticks, xlabel: 'House size (100 sq. ft.)', ylabel: 'Price (₹ lakh)', fs: o.fs || 24 });
      const curveLayer = G.layer();
      const gT = G.layer(), gV = G.layer();
      if (o.train !== false) D.train.forEach((r) => Plot.target(G, r.size, r.price, gT, 9));
      if (o.val !== false) D.val.forEach((r) => U.valMark(G, r.size, r.price, gV, 8));
      return Object.assign(G, { curveLayer, gT, gV });
    },
    fmt: (v, d) => S.fmt(v, d == null ? 1 : d),
    /** replace the x-tick label texts (the graph draws numbers; fn(value) returns the text to show) */
    xTickText(G, fn) {
      const yRow = String(G.T + G.H + 30);
      G.svg.querySelectorAll('text.tick').forEach((t) => {
        if (t.getAttribute('y') !== yRow) return;
        const v = (+t.getAttribute('x') - G.L) / G.W * (G.o.x[1] - G.o.x[0]) + G.o.x[0];
        t.textContent = fn(Math.round(v * 1000) / 1000);
        if (Math.abs(v - G.o.x[0]) < 1e-9 && t.textContent.length > 2) { t.setAttribute('text-anchor', 'start'); t.setAttribute('x', G.L - 6); }
      });
    },
  };

  Deck.chapter({ id: 'c71', part: 10, num: 71, title: 'Regularization', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 71, part: 10, partTitle: 'Generalization and model quality', chapterTitle: 'Regularization', questionStep: 1,
    question: 'Ravi’s most flexible model learned every training house perfectly. Why does it price new houses so badly, and how do we calm it down?',
    spec: {
      id: 'c71-01', objective: 'Pose the chapter question: how can we stop a flexible model from memorising its training data?',
      notes: {
        prereq: 'Chapter 69 (overfitting) and Chapter 70 (bias and variance): an overfitted model has high variance.',
        explain: 'Chapter 70 gave the diagnosis: high variance. This chapter gives the first treatment. We keep the flexible model and change what "good" means during training.',
        ask: '"If a student memorises last year’s exam answers, what would you change about how you mark their practice?"',
        expect: 'Reward simple, general reasoning; penalise answers that only work for the exact questions seen. That is regularization.',
        next: 'What learners will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Add a penalty to the loss', d: 'regularized loss = data loss + λ × weight size', c: 'loss' },
      { h: 'L2 and L1', d: 'sum of squares or sum of absolute values', c: 'weight' },
      { h: 'See the effect on one update', d: 'weights are pulled towards zero', c: 'grad' },
      { h: 'Choose λ with validation data', d: 'too small overfits, too large underfits', c: 'pred' },
    ],
    footnote: 'Data: the stage-7 houses — 10 for training, 10 kept aside for validation.',
    spec: {
      id: 'c71-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them in order.', prereq: 'Loss (Ch 15–16), gradient descent (Ch 21–23), overfitting (Ch 69).', next: 'The problem, on Ravi’s data.' },
    },
  }));

  /* 3 ─ problem: perfect on training, terrible on validation (Layout B) */
  Deck.slide({
    id: 'c71-03', type: 'problem-statement', scene: 'Scene 1', title: 'Perfect on training houses, terrible on new ones',
    subtitle: 'The flexible model: one bias and 9 weights, trained with no penalty.',
    objective: 'See that a model with many free weights can reach zero training loss while validation loss explodes.',
    concepts: ['Why regularization'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.45"><svg viewBox="0 0 900 560" style="width:100%"></svg></div>
      <div class="col">
        <div data-step="1"><div class="label">Training MSE</div><div class="readout"><div class="v" style="color:var(--loss)">${S.fmt(X.noPenalty.train, 1)}</div></div><div class="small muted">lakh² · it passes through all 10 circles</div></div>
        <div data-step="2" style="margin-top:34px"><div class="label">Validation MSE</div><div class="readout"><div class="v" style="color:var(--loss)">${S.fmt(X.noPenalty.val, 0)}</div></div><div class="small muted">lakh² · on the 10 squares it never saw</div></div>
        <div class="statement" data-step="3" style="margin-top:40px">It memorised the noise.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = U.stage7(svg, [96, 52, 770, 410]);
      const f = X.fitAt(null);
      G.curve(f.predict, { stroke: Plot.C.pred[0], 'stroke-width': 4 }, G.curveLayer);
      U.legend(svg, 100, 18, [{ kind: 'target', label: 'training house' }, { kind: 'val', label: 'validation house' }, { kind: 'line', color: Plot.C.pred[0], label: 'model, no penalty' }]);
    },
    notes: {
      objective: 'Feel the problem with real numbers before naming the cure.',
      explain: 'Ten noisy training houses (filled circles) from the stage-7 case study, and ten validation houses (squares) from the same rule. The model has 10 parameters, so it can pass exactly through all ten circles: training MSE 0 (step 1). Between and beyond them it swings wildly; on the squares the MSE is about 1,831 lakh² (step 2).',
      why: 'Training loss alone rewards memorising. We need a training objective that also prefers calm, simple curves.',
      math: 'The model is a single neuron fed nine smooth "shape" features of size (Legendre polynomials P₁…P₉ of the scaled size u = (size − 16)/12): ŷ = b + Σₖ wₖ Pₖ(u). Ten parameters, ten training points → exact interpolation. MSE = (1/n) Σ (ŷᵢ − yᵢ)² with n = 10.',
      ask: 'Would you trust this model to price a house of size 27?',
      expect: 'No: the curve dives far below every nearby house there.',
      next: 'What do the weights of this curve look like?',
    },
  });

  /* 4 ─ why: wild curves need huge weights (Layout A, bar chart) */
  Deck.slide({
    id: 'c71-04', type: 'concept', title: 'Wild curves need huge weights',
    subtitle: 'The nine weights of the flexible model from the last slide, before and after charging for big weights.',
    objective: 'Connect overfitting to large weights: a wiggly curve is built from big, opposing weights.',
    concepts: ['Why regularization', 'Effect on weights and complexity'],
    html: `
    <svg viewBox="0 0 1420 520" style="width:100%"></svg>
    <div class="statement" data-step="2" style="margin-top:8px">Keep the weights small and the curve stays calm.</div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const w0 = X.fitAt(null).weights, w1 = X.fitAt(-0.75).weights;
      const G = Plot.graph(svg, { x: [0.4, 9.6], y: [-50, 20], box: [120, 60, 1260, 380], yticks: [-40, -20, 0, 20], xticks: [], ylabel: 'Weight value', fs: 24 });
      Plot.el('text', { x: G.L + G.W / 2, y: G.T + G.H + 72, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 600, fill: Plot.INK, text: 'the nine weights of the model' }, svg);
      const bw = 0.34;
      const bar = (k, v, off, attrs, step) => { const g = Plot.el("g", step ? { "data-step": step } : {}, G.plot); const x0 = G.sx(k + off - bw / 2), x1 = G.sx(k + off + bw / 2); Plot.el('rect', Object.assign({ x: x0, width: x1 - x0, y: Math.min(G.sy(v), G.sy(0)), height: Math.abs(G.sy(v) - G.sy(0)) }, attrs), g); };
      w0.forEach((v, i) => bar(i + 1, v, -0.19, { fill: '#fff', stroke: Plot.C.weight[0], 'stroke-width': 3 }, 0));
      w1.forEach((v, i) => bar(i + 1, v, 0.19, { fill: Plot.C.weight[0], stroke: Plot.C.weight[0], 'stroke-width': 2 }, 1));
      w0.forEach((_, i) => Plot.el('text', { x: G.sx(i + 1), y: G.T + G.H + 34, 'text-anchor': 'middle', 'font-size': 24, fill: Plot.MUTED, text: `w${'₁₂₃₄₅₆₇₈₉'[i]}` }, svg));
      U.legend(svg, 130, 22, [{ kind: 'bar', color: Plot.C.weight[0], fill: '#fff', label: `no penalty: w₁² + … + w₉² ≈ ${S.fmt(X.noPenalty.sumSq, 0)}` }]);
      const l2 = Plot.el('g', { 'data-step': 1 }, svg);
      U.legend(l2, 700, 22, [{ kind: 'bar', color: Plot.C.weight[0], label: `big weights charged: w₁² + … + w₉² ≈ ${S.fmt(X.fitAt(-0.75).sumSq, 0)}` }]);
    },
    notes: {
      objective: 'Make "complexity" concrete: it is the size of the weights.',
      explain: 'Outlined bars: the nine weights of the memorising model — several are around ±30 to ±40. They cancel each other almost exactly at the ten training sizes, which is how the curve hits every point, and they stop cancelling in between, which is why it swings. Step 1: the same model trained with a penalty (λ = 10^−0.75 ≈ 0.18, chosen later on the validation set): every weight is small.',
      why: 'If big weights are the mechanism of overfitting, charging the model for big weights should prevent it.',
      math: 'Σw² is the sum of the squared weights w₁…w₉ (the bias is not included): about 5,781 without a penalty, about 110 with it.',
      ask: 'What does a weight of −42 on the wiggliest shape P₉ mean?',
      expect: 'The model leans heavily on the most wiggly shape — a sign it is fitting noise.',
      next: 'Write that charge into the loss.',
    },
  });

  /* 5 ─ formula */
  Deck.slide(T.formula({
    title: 'The regularized loss',
    tex: '\\cl{L_{\\text{reg}}} \\;=\\; \\cl{L_{\\text{data}}} \\;+\\; \\lambda \\, \\Omega(\\cw{\\mathbf{w}})',
    legend: [
      { tex: '\\cl{L_{\\text{data}}}', meaning: 'the usual loss on the training data (here: MSE)' },
      { tex: '\\Omega(\\cw{\\mathbf{w}})', meaning: 'the size of the weights — the penalty' },
      { tex: '\\lambda', meaning: 'penalty strength (“lambda”), chosen by us; λ ≥ 0' },
      { tex: '\\cl{L_{\\text{reg}}}', meaning: 'what training now minimises' },
    ],
    reveal: true,
    spec: {
      id: 'c71-05', objective: 'Read the regularized loss as data loss plus λ times a weight penalty.',
      concepts: ['Regularized loss', 'Weight penalties'],
      notes: {
        objective: 'Learners can say each part of L_reg aloud.',
        explain: 'Training now balances two wishes: fit the data (L_data small) and keep the weights small (Ω small). λ sets the exchange rate between them. Reveal one symbol per click.',
        math: 'L_data = (1/n) Σᵢ (ŷᵢ − yᵢ)², mean over the n training samples. Ω(w) is a number computed from the weights only — it does not look at the data. λ is a hyperparameter: it is not learned by gradient descent; we choose it (slide 15). The bias b is normally not in Ω: shifting the whole curve up or down does not make it wiggly.',
        mistakes: 'Adding the penalty to the validation or test loss. We report validation and test loss without the penalty — it is a training device, not a measure of quality.',
        ask: 'What happens when λ = 0?',
        expect: 'L_reg = L_data: ordinary training, the memorising model of slide 3.',
        next: 'Two common choices of Ω.',
      },
    },
  }));

  /* 6 ─ L2 worked (Layout C) */
  const PN = X.penalty, wTex = (w) => w.map((v) => S.paren(v)).join(', ');
  Deck.slide(T.derive({
    title: 'L2 penalty: add up the squared weights',
    intro: `Three weights \\(\\cw{\\mathbf{w}} = (${wTex(PN.w)})\\), data loss ${PN.dataLoss}, \\(\\lambda = ${PN.lam}\\).`,
    rows: [
      { lhs: '\\lambda\\,\\Omega_2', rhs: '\\lambda \\textstyle\\sum_i \\cw{w_i}^2', why: 'L2: square, then add' },
      { lhs: '', rhs: `${PN.lam} \\times (\\cw{${S.paren(PN.w[0])}}^2 + \\cw{${S.paren(PN.w[1])}}^2 + \\cw{${S.paren(PN.w[2])}}^2)`, why: 'substitute' },
      { lhs: '', rhs: `${PN.lam} \\times (${PN.w.map((v) => v * v).join(' + ')}) = ${PN.lam} \\times ${PN.w.reduce((s, v) => s + v * v, 0)}`, why: 'squares are never negative' },
      { lhs: '', rhs: `${S.fmt(PN.L2, 2)}`, why: 'the penalty' },
      { lhs: '\\cl{L_{\\text{reg}}}', rhs: `${PN.dataLoss} + ${S.fmt(PN.L2, 2)} = \\cl{${S.fmt(PN.dataLoss + PN.L2, 2)}}`, why: 'data loss + penalty' },
    ],
    result: 'Big weights cost a lot: the weight 3 costs 9 times as much as −1.',
    spec: {
      id: 'c71-06', objective: 'Compute an L2 penalty and the regularized loss by hand.',
      concepts: ['L2', 'Regularized loss'],
      notes: {
        objective: 'One complete L2 calculation.',
        explain: 'General form, substitution, squares, product, then add to the data loss: 12 + 1.4 = 13.4.',
        math: 'Ω₂(w) = Σᵢ wᵢ² = ‖w‖², the squared length of the weight vector. Also called ridge or Tikhonov regularization, and (in the update rule) weight decay.',
        mistakes: '(−1)² = +1, not −1. Forgetting λ (writing 14 instead of 1.4). Squaring the sum (3 − 1 + 2)² = 16 instead of summing the squares.',
        expect: 'Penalty 1.4; L_reg = 13.4.',
        whiteboard: 'Three columns: w, w², running sum. Then × λ.',
        next: 'The other common penalty uses absolute values.',
      },
    },
  }));

  /* 7 ─ L1 worked (Layout C) */
  Deck.slide(T.derive({
    title: 'L1 penalty: add up the absolute weights',
    intro: `Same weights \\(\\cw{\\mathbf{w}} = (${wTex(PN.w)})\\), data loss ${PN.dataLoss}, \\(\\lambda = ${PN.lam}\\).`,
    rows: [
      { lhs: '\\lambda\\,\\Omega_1', rhs: '\\lambda \\textstyle\\sum_i |\\cw{w_i}|', why: 'L1: drop the signs, then add' },
      { lhs: '', rhs: `${PN.lam} \\times (|\\cw{${PN.w[0]}}| + |\\cw{{${PN.w[1]}}}| + |\\cw{${PN.w[2]}}|)`, why: 'substitute' },
      { lhs: '', rhs: `${PN.lam} \\times (${PN.w.map((v) => Math.abs(v)).join(' + ')}) = ${PN.lam} \\times ${PN.w.reduce((s, v) => s + Math.abs(v), 0)}`, why: 'absolute values' },
      { lhs: '\\cl{L_{\\text{reg}}}', rhs: `${PN.dataLoss} + ${S.fmt(PN.L1, 2)} = \\cl{${S.fmt(PN.dataLoss + PN.L1, 2)}}`, why: 'data loss + penalty' },
    ],
    result: 'L1 charges the same price for every unit of weight, big or small.',
    spec: {
      id: 'c71-07', objective: 'Compute an L1 penalty and the regularized loss by hand.',
      concepts: ['L1', 'Regularized loss'],
      notes: {
        objective: 'One complete L1 calculation, for comparison with L2.',
        explain: '|3| + |−1| + |2| = 6; × 0.1 = 0.6; L_reg = 12.6. Smaller than L2 here because the large weight 3 is not squared.',
        math: 'Ω₁(w) = Σᵢ |wᵢ| = ‖w‖₁. Also called the lasso penalty.',
        mistakes: 'Keeping the minus sign: 3 − 1 + 2 = 4 is wrong; absolute values are never negative.',
        expect: 'Penalty 0.6; L_reg = 12.6.',
        ask: 'Which penalty grows faster if one weight doubles from 3 to 6? (L2: 9 → 36, four times. L1: 3 → 6, twice.)',
        next: 'See both penalties as curves.',
      },
    },
  }));

  /* 8 ─ penalty shapes (graph) */
  const penaltyGraph = (svg, f, color, label, yr, yt) => {
    const G = Plot.graph(svg, { x: [-3, 3], y: yr, box: [110, 40, 546, 380], xticks: [-3, -2, -1, 0, 1, 2, 3], yticks: yt, xlabel: 'weight w', ylabel: 'penalty added to the loss', fs: 24 });
    G.curve(f, { stroke: color, 'stroke-width': 5 });
    Plot.el('text', { x: G.L + G.W / 2, y: 22, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 700, fill: color, text: label }, svg);
    return G;
  };
  Deck.slide({
    id: 'c71-08', type: 'graph-exploration', title: 'Two penalty shapes',
    subtitle: 'The penalty for one weight, with λ = 1. Note the different vertical scales.',
    objective: 'Compare the shapes of the L2 and L1 penalties for one weight.',
    concepts: ['L1', 'L2'],
    html: `
    <div class="row" style="gap:40px">
      <div class="col"><svg class="a" viewBox="0 0 700 500" style="width:100%"></svg></div>
      <div class="col" data-step="1"><svg class="b" viewBox="0 0 700 500" style="width:100%"></svg></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:6px">L2 is gentle near zero and steep far away. L1 is a V: the same slope everywhere.</div>`,
    mount(body) {
      penaltyGraph(body.querySelector('.a'), (w) => P.penalty([w], 'L2', 1), Plot.C.weight[0], 'L2: λw²', [0, 9], [0, 3, 6, 9]);
      penaltyGraph(body.querySelector('.b'), (w) => P.penalty([w], 'L1', 1), Plot.C.weight[0], 'L1: λ|w|', [0, 3], [0, 1, 2, 3]);
    },
    notes: {
      objective: 'See the shapes before their slopes.',
      explain: 'Left: the L2 penalty is a parabola — tiny for small weights (w = 0.5 costs 0.25), huge for big ones (w = 3 costs 9). Step 1: L1 is a V — w = 0.5 costs 0.5, w = 3 costs 3.',
      why: 'The shape decides how hard training pushes each weight back towards zero — the next slide.',
      math: 'Both curves are computed by NN.part10b.penalty with λ = 1. Note the different vertical scales (0–9 and 0–3).',
      ask: 'Where is each penalty smallest? (At w = 0, value 0.) Which one has a sharp corner? (L1 at w = 0.)',
      next: 'Training follows slopes. Plot the slopes.',
    },
  });

  /* 9 ─ penalty gradients (separate graphs, per the reference) */
  Deck.slide({
    id: 'c71-09', type: 'graph-exploration', title: 'The pull towards zero: the penalty’s slope',
    subtitle: 'Derivative of each penalty for one weight, with λ = 1.',
    objective: 'Read the gradient of each penalty: L2 pulls in proportion to the weight, L1 with a constant force.',
    concepts: ['L1', 'L2', 'Effect on weights and complexity'],
    html: `
    <div class="row" style="gap:40px">
      <div class="col"><svg class="a" viewBox="0 0 700 500" style="width:100%"></svg></div>
      <div class="col" data-step="1"><svg class="b" viewBox="0 0 700 500" style="width:100%"></svg></div>
    </div>
    <div class="row" style="gap:40px;margin-top:4px">
      <div class="col math-sm" style="text-align:center">\\(\\dfrac{\\partial}{\\partial \\cw{w}}\\,\\lambda \\cw{w}^2 = \\cg{2\\lambda \\cw{w}}\\)</div>
      <div class="col math-sm" style="text-align:center" data-step="1">\\(\\dfrac{\\partial}{\\partial \\cw{w}}\\,\\lambda |\\cw{w}| = \\cg{\\lambda\\,\\operatorname{sign}(\\cw{w})}\\ \\ (w \\ne 0)\\)
        <div class="small muted" style="margin-top:6px">sign(w) = +1 when w is positive, −1 when w is negative</div></div>
    </div>`,
    mount(body) {
      const G1 = Plot.graph(body.querySelector('.a'), { x: [-3, 3], y: [-6, 6], box: [110, 30, 546, 390], xticks: [-3, -2, -1, 0, 1, 2, 3], yticks: [-6, -3, 0, 3, 6], xlabel: 'weight w', ylabel: 'slope of the penalty', fs: 24 });
      Plot.el('text', { x: G1.sx(0.9), y: G1.sy(4.6), 'text-anchor': 'end', 'font-size': 22, fill: Plot.C.grad[0], 'font-weight': 600, text: 'bigger weight, bigger pull' }, G1.over);
      G1.curve((w) => P.penaltyGrad([w], 'L2', 1)[0], { stroke: Plot.C.grad[0], 'stroke-width': 5 });
      const svgB = body.querySelector('.b');
      const G2 = Plot.graph(svgB, { x: [-3, 3], y: [-1.5, 1.5], box: [110, 30, 546, 390], xticks: [-3, -2, -1, 0, 1, 2, 3], yticks: [-1, 0, 1], xlabel: 'weight w', ylabel: 'slope of the penalty', fs: 24 });
      Plot.el('text', { x: G2.sx(1.5), y: G2.sy(1) - 16, 'text-anchor': 'middle', 'font-size': 22, fill: Plot.C.grad[0], 'font-weight': 600, text: 'same pull for every size' }, G2.over);
      const c = Plot.C.grad[0];
      Plot.el('line', { x1: G2.sx(-3), x2: G2.sx(0), y1: G2.sy(-1), y2: G2.sy(-1), stroke: c, 'stroke-width': 5 }, G2.plot);
      Plot.el('line', { x1: G2.sx(0), x2: G2.sx(3), y1: G2.sy(1), y2: G2.sy(1), stroke: c, 'stroke-width': 5 }, G2.plot);
      [-1, 1].forEach((v) => Plot.el('circle', { cx: G2.sx(0), cy: G2.sy(v), r: 8, fill: '#fff', stroke: c, 'stroke-width': 3 }, G2.over));
      Plot.el('text', { x: G2.sx(0) + 16, y: G2.sy(0) - 12, 'font-size': 22, fill: Plot.MUTED, text: 'no slope at w = 0' }, G2.over);
    },
    notes: {
      objective: 'Turn penalty shapes into update forces.',
      explain: 'Left: the L2 slope 2λw is a straight line — a weight of 3 is pulled back with force 6, a weight of 0.1 with force 0.2. Step 1: the L1 slope is −λ for negative weights and +λ for positive ones — the same force whatever the size.',
      why: 'Gradient descent moves each weight against its gradient. A positive slope for positive w means "move down towards 0"; a negative slope for negative w means "move up towards 0". Either way: towards zero.',
      math: 'd(λw²)/dw = 2λw (power rule). d(λ|w|)/dw = λ·sign(w) for w ≠ 0. At w = 0, |w| has a corner: left slope −λ, right slope +λ, so the derivative does not exist. Implementations use 0 there — a convention, exactly like ReLU at z = 0 (open circles mark the jump).',
      mistakes: 'Saying "the derivative of |w| at 0 is 0". It is undefined; we choose to use 0.',
      ask: 'For L2, how strong is the pull on a weight that is already 0? (Zero.) For L1 on a weight of 0.01? (Still λ — the full force.)',
      expect: 'That difference is why L1 can push weights to exactly zero and L2 only makes them small.',
      next: 'Put the pull into one gradient-descent update.',
    },
  });

  /* 10 ─ one update with L2 (Layout C) */
  const ST = X.step;
  Deck.slide(T.derive({
    title: 'One update with an L2 penalty',
    intro: `Weight \\(\\cw{w} = ${ST.w}\\), data gradient \\(\\cg{g} = ${ST.g}\\), learning rate \\(\\eta = ${ST.eta}\\), \\(\\lambda = ${ST.lam}\\).`,
    rows: [
      { lhs: '\\cw{w_{\\text{new}}}', rhs: '\\cw{w} - \\eta\\,(\\cg{g} + \\cg{2\\lambda \\cw{w}})', why: 'data gradient + penalty gradient' },
      { lhs: '', rhs: `${ST.w} - ${ST.eta}\\,(\\cg{${ST.g}} + \\cg{2 \\times ${ST.lam} \\times ${ST.w}})`, why: 'substitute' },
      { lhs: '', rhs: `${ST.w} - ${ST.eta} \\times \\cg{${S.fmt(ST.g + ST.l2grad, 2)}}`, why: `penalty gradient = ${S.fmt(ST.l2grad, 2)}` },
      { lhs: '', rhs: `\\cw{${S.fmt(ST.L2, 2)}}`, why: `without the penalty: ${ST.w} − ${ST.eta} × ${ST.g} = ${S.fmt(ST.plain, 2)}` },
    ],
    result: `The penalty adds an extra step towards zero: ${S.fmt(ST.L2, 2)} instead of ${S.fmt(ST.plain, 2)}.`,
    spec: {
      id: 'c71-10', objective: 'Compute one gradient-descent update of a weight under an L2 penalty.',
      concepts: ['L2', 'Effect on weights and complexity'],
      notes: {
        objective: 'One complete regularized update by hand.',
        explain: 'The gradient of a sum is the sum of the gradients: ∂L_reg/∂w = ∂L_data/∂w + 2λw. Backpropagation computes g = ∂L_data/∂w exactly as before; the penalty just adds 2λw.',
        math: 'g = ∂L_data/∂w (orange: a gradient value). 2λw = 2 × 0.1 × 5 = 1. Total gradient 3. Update w ← w − η × 3 = 5 − 0.3 = 4.7.',
        mistakes: 'Forgetting the factor 2 (gives 4.75). Subtracting λw from the weight directly without η.',
        expect: '4.7 with the penalty, 4.8 without.',
        whiteboard: 'Two arrows on a number line from 5: one to 4.8 (data), one extra 0.1 to 4.7 (penalty).',
        next: 'Rewrite the same update to see why it is called "weight decay".',
      },
    },
  }));

  /* 11 ─ weight decay form (Layout C) */
  Deck.slide(T.derive({
    title: 'Why L2 is called weight decay',
    intro: 'Collect the terms in \\(\\cw{w}\\):',
    rows: [
      { lhs: '\\cw{w_{\\text{new}}}', rhs: '\\cw{w} - \\eta\\cg{g} - 2\\eta\\lambda\\cw{w}', why: 'multiply out the bracket' },
      { lhs: '', rhs: '(1 - 2\\eta\\lambda)\\,\\cw{w} \\;-\\; \\eta\\cg{g}', why: 'shrink first, then the usual step' },
      { lhs: '', rhs: `(1 - 2 \\times ${ST.eta} \\times ${ST.lam}) \\times ${ST.w} - ${ST.eta} \\times \\cg{${ST.g}}`, why: 'substitute' },
      { lhs: '', rhs: `${S.fmt(ST.decay, 2)} \\times ${ST.w} - ${S.fmt(ST.eta * ST.g, 2)} = \\cw{${S.fmt(ST.L2, 2)}}`, why: 'same answer as before' },
    ],
    result: `Every update first shrinks each weight by a factor ${S.fmt(ST.decay, 2)}: it “decays”.`,
    spec: {
      id: 'c71-11', objective: 'Rewrite the L2 update as a multiplicative shrink followed by the ordinary step.',
      concepts: ['L2'],
      notes: {
        objective: 'Connect the penalty to the name "weight decay".',
        explain: 'Same arithmetic, rearranged: multiply the weight by (1 − 2ηλ) = 0.98, then take the usual data step −ηg = −0.2. 0.98 × 5 − 0.2 = 4.7.',
        math: 'With plain gradient descent, adding λ‖w‖² to the loss and "decaying" weights by (1 − 2ηλ) are identical. With Adam they differ: AdamW (Chapter 57) applies the decay directly to the weights rather than through the adaptive gradient — that is the meaning of "decoupled weight decay".',
        expect: '4.7 again.',
        ask: 'If the data gradient were 0, what would happen to w over many steps? (It shrinks by 2 % each step and approaches 0 but never reaches it.)',
        next: 'Compare L2 and L1 updates side by side.',
      },
    },
  }));

  /* 12 ─ compare one update */
  Deck.slide(T.compare({
    title: 'One update from w = 5, three ways',
    cols: ['Loss being minimised', 'Total gradient', 'New weight'],
    rows: [
      ['data loss only', `\\(\\cg{${ST.g}}\\)`, `<b class="c-weight">${S.fmt(ST.plain, 2)}</b>`],
      ['data loss + L2 penalty', `\\(\\cg{${ST.g} + 2\\lambda w = ${S.fmt(ST.g + ST.l2grad, 2)}}\\)`, `<b class="c-weight">${S.fmt(ST.L2, 2)}</b>`],
      ['data loss + L1 penalty', `\\(\\cg{${ST.g} + \\lambda\\,\\mathrm{sign}(w) = ${S.fmt(ST.g + ST.l1grad, 2)}}\\)`, `<b class="c-weight">${S.fmt(ST.L1, 2)}</b>`],
    ],
    reveal: true,
    statement: 'Both penalties pull the weight towards zero. For a large weight, L2 pulls harder.',
    spec: {
      id: 'c71-12', subtitle: 'Same numbers as before: data gradient g = 2, learning rate η = 0.1, λ = 0.1.', objective: 'Compare the effect of no penalty, L2 and L1 on one weight update.',
      concepts: ['L1', 'L2', 'Effect on weights and complexity'],
      notes: {
        explain: 'η = 0.1, λ = 0.1, g = 2 in every row. L2 adds 2λw = 1; L1 adds λ·sign(5) = 0.1. So L2 moves this large weight further.',
        math: 'New weight = 5 − 0.1 × total gradient: 5 − 0.2 = 4.8; 5 − 0.3 = 4.7; 5 − 0.21 = 4.79.',
        ask: 'Would the order change for a weight of 0.1? (Yes: L2 adds 2 × 0.1 × 0.1 = 0.02, L1 still adds 0.1 — L1 pulls harder on small weights.)',
        next: 'Watch what each penalty does over many steps.',
      },
    },
  }));

  /* 13 ─ shrink path player (graph + exact steps) */
  const SH = X.shrink, steps = Array.from({ length: SH.steps + 1 }, (_, i) => i);
  Deck.slide({
    id: 'c71-13', type: 'animation', title: 'Over many steps: L2 shrinks, L1 reaches zero',
    subtitle: `Only the penalty acts (data gradient 0). Start at w = ${SH.w0}; η = ${SH.eta}, λ = ${SH.lam}.`,
    objective: 'See that L2 shrinks a weight by a constant factor while L1 removes a constant amount and stops at exactly zero.',
    concepts: ['L1', 'L2', 'Effect on weights and complexity'],
    resetOnEnter: false,
    html: `
    <div class="row" style="gap:44px;align-items:center">
      <div style="flex:1.15"><svg viewBox="0 0 900 620" style="width:100%"></svg></div>
      <div class="col">
        <div class="label">After step <span class="t mono">0</span></div>
        <div class="calc-steps" style="font-size:30px">
          <div>L2: <span class="mono">× ${S.fmt(1 - 2 * SH.eta * SH.lam, 2)}</span> → <b class="c-weight l2"></b></div>
          <div>L1: <span class="mono">− ${S.fmt(SH.eta * SH.lam, 2)}</span> → <b class="c-weight l1"></b></div>
        </div>
        <p class="note fb" style="margin-top:18px;min-height:66px"></p>
        <div class="ply" style="margin-top:10px"></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, SH.steps], y: [0, 1], box: [100, 56, 760, 470], xticks: [0, 5, 10, 15, 20], yticks: [0, 0.25, 0.5, 0.75, 1], xlabel: 'update step', ylabel: 'weight w', fs: 24 });
      U.legend(svg, 110, 22, [{ kind: 'line', color: Plot.C.weight[0], label: 'L2 penalty' }, { kind: 'dash', color: Plot.C.weight[0], label: 'L1 penalty' }]);
      const p2 = U.path(G, [0], [SH.w0], { stroke: Plot.C.weight[0] }), p1 = U.path(G, [0], [SH.w0], { stroke: Plot.C.weight[0], 'stroke-dasharray': '10 7' });
      const d2 = Plot.el('circle', { r: 8, fill: Plot.C.weight[0] }, G.plot), d1 = Plot.el('circle', { r: 8, fill: '#fff', stroke: Plot.C.weight[0], 'stroke-width': 3 }, G.plot);
      UI.player(body.querySelector('.ply'), SH.steps, (k) => {
        const xs = steps.slice(0, k + 1);
        U.setPath(p2, G, xs, SH.L2.slice(0, k + 1)); U.setPath(p1, G, xs, SH.L1.slice(0, k + 1));
        d2.setAttribute('cx', G.sx(k)); d2.setAttribute('cy', G.sy(SH.L2[k])); d1.setAttribute('cx', G.sx(k)); d1.setAttribute('cy', G.sy(SH.L1[k]));
        body.querySelector('.t').textContent = k;
        body.querySelector('.l2').textContent = S.fmt(SH.L2[k], 3); body.querySelector('.l1').textContent = S.fmt(SH.L1[k], 3);
        body.querySelector('.fb').textContent = k === 0 ? 'Both start at 1.' : SH.L1[k] === 0 ? 'L1 has reached exactly 0 and stays there. L2 is still above 0.' : k <= 3 ? 'L2 shrinks faster while the weight is big.' : 'L2 slows down as the weight gets small; L1 keeps the same pace.';
      }, ctx);
    },
    notes: {
      objective: 'See the long-run difference between the two penalties.',
      explain: 'Press Next to apply one update at a time, with no data gradient — only the penalty acts. L2: multiply by (1 − 2ηλ) = 0.9 each step: 1, 0.9, 0.81, 0.729, … after 20 steps 0.9²⁰ ≈ 0.122. L1: subtract ηλ = 0.05 each step: 1, 0.95, 0.9, … exactly 0 after 20 steps.',
      why: 'This is why L1 produces sparse models (many weights exactly 0 — features switched off) and L2 produces small but non-zero weights.',
      math: 'L1 here uses the standard "stop at zero" form w ← sign(w)·max(|w| − ηλ, 0) (soft-thresholding, the proximal step). Plain subgradient steps would jitter around 0 instead of stopping.',
      experiments: ['Step to 3: L2 = 0.729, L1 = 0.85 — L2 ahead.', 'Step to 20: L2 ≈ 0.122, L1 = 0.', 'Speed 2× and Play for the whole sequence.'],
      ask: 'Which penalty would you use to find out which features are useless? (L1: their weights become exactly 0.)',
      next: 'Now the real experiment: the penalty on Ravi’s flexible model.',
    },
  });

  /* 14 ─ λ explorer (Layout D) */
  Deck.slide({
    id: 'c71-14', type: 'interactive-calculator', tag: 'Try it', title: 'Turn up the penalty',
    subtitle: 'Ravi’s flexible model, retrained for every penalty strength λ. Watch the validation MSE.',
    objective: 'Explore how the penalty strength λ changes the fitted curve, the training loss and the validation loss.',
    concepts: ['Regularized loss', 'Effect on weights and complexity'],
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.4"><svg viewBox="0 0 900 660" style="width:100%"></svg></div>
      <div class="col">
        <div class="card" style="padding:18px 26px">
          <div class="calc"></div>
          <div class="math-sm lam" style="margin:4px 0 14px"></div>
          <div class="row" style="gap:28px">
            <div class="readout"><div class="label">Training MSE (lakh²)</div><div class="v tr" style="font-size:44px;color:var(--loss)"></div></div>
            <div class="readout"><div class="label">Validation MSE (lakh²)</div><div class="v va" style="font-size:44px;color:var(--loss)"></div></div>
          </div>
          <div class="readout" style="margin-top:10px"><div class="label">Size of the weights: sum of w²</div><div class="v ss" style="font-size:44px;color:var(--weight)"></div></div>
          <div class="btns" style="margin-top:12px"><button class="btn reset">Reset</button></div>
        </div>
        <p class="note fb" style="margin-top:14px"></p>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = U.stage7(svg, [96, 56, 770, 500]);
      U.legend(svg, 100, 20, [{ kind: 'target', label: 'training' }, { kind: 'val', label: 'validation' }, { kind: 'line', color: Plot.C.pred[0], label: 'trained model' }]);
      const curve = Plot.el('path', { fill: 'none', stroke: Plot.C.pred[0], 'stroke-width': 4 }, G.curveLayer);
      UI.controls(body.querySelector('.calc'), [
        { key: 'k', name: 'Penalty strength: power of 10', hint: 'λ = 10 to this power', min: X.slider.min, max: X.slider.max, step: X.slider.step, value: X.slider.value, color: 'navy', decimals: 2 },
      ], ctx, ({ k }) => {
        const f = X.fitAt(k), m = X.evalFit(f);
        curve.setAttribute('d', G.fnPath(f.predict, 300));
        Deck.tex(body.querySelector('.lam'), `\\lambda = 10^{${S.fmt(k, 2)}} \\approx ${S.fmt(10 ** k, 10 ** k < 0.01 ? 5 : 3)}`);
        body.querySelector('.tr').textContent = S.fmt(m.train, 1); body.querySelector('.va').textContent = S.fmt(m.val, 1);
        body.querySelector('.ss').textContent = S.fmt(m.sumSq, 0);
        body.querySelector('.fb').textContent = m.val > 100 ? 'Almost no penalty: the curve still chases the noise.' : m.train > m.val + 20 ? 'Too much penalty: the curve is too flat — underfitting.' : m.val < 25 ? 'Close to the best validation loss.' : 'Getting calmer. Keep watching the validation MSE.';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Experience the trade-off λ controls.',
      explain: 'The slider sets k, and λ = 10ᵏ (λ matters over several orders of magnitude, so we move its exponent). For every value the model is trained to the exact minimum of L_reg = MSE + λΣw² (NN.part10b.ridgeFit — the same point gradient descent would reach). The readouts are the plain MSEs, without the penalty.',
      experiments: [
        'k = −4 (λ = 0.0001): training MSE ≈ 0.1, validation ≈ 900 — still memorising.',
        'k = −2: training ≈ 1.6, validation ≈ 40.7.',
        'k = −0.75 (λ ≈ 0.18): training ≈ 16.6, validation ≈ 24.5 — the best validation loss.',
        'k = 1 (λ = 10): training ≈ 90, validation ≈ 62 — nearly a flat line at the average price: underfitting.',
        'Type −0.5 exactly, or an invalid value such as 3, to see validation.',
      ],
      why: 'Training MSE only ever rises with λ — the penalty stops the model fitting the training data so closely. Validation MSE falls, then rises: a U shape. That is the bias–variance trade-off of Chapter 70 under our control.',
      math: 'Training and validation MSE are means over 10 houses each (lakh²). Σw² excludes the bias.',
      mistakes: 'Picking the λ with the lowest training loss. That is always λ = 0.',
      next: 'Choose λ systematically.',
    },
  });

  /* 15 ─ validation curve vs λ (Layout B) */
  Deck.slide({
    id: 'c71-15', type: 'graph-exploration', title: 'Choose λ with the validation set',
    subtitle: 'Each point is Ravi’s flexible model, fully trained with one value of λ.',
    objective: 'Select the penalty strength at the minimum of the validation loss, never the training loss.',
    concepts: ['Regularized loss'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div style="flex:1.5"><svg viewBox="0 0 920 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Training loss only rises.</p>
        <p class="lead" data-step="2">Validation loss is lowest<br>at <b>λ ≈ ${S.fmt(10 ** -0.75, 2)}</b>.</p>
        <div class="statement" data-step="3" style="margin-top:30px">Pick λ at the validation minimum.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg'), sc = X.scan();
      const G = Plot.graph(svg, { x: [-4, 1], y: [0, 100], box: [110, 60, 770, 400], xticks: [-4, -3, -2, -1, 0, 1], yticks: [0, 25, 50, 75, 100], xlabel: 'penalty strength λ (each step × 10)', ylabel: 'MSE (lakh²)', fs: 24, noZero: true });
      const lamTxt = { '-4': '0.0001', '-3': '0.001', '-2': '0.01', '-1': '0.1', '0': '1', '1': '10' };
      U.xTickText(G, (v) => lamTxt[String(v)] || '');
      U.legend(svg, 120, 22, [{ kind: 'dash', color: Plot.C.op[0], label: 'training MSE' }, { kind: 'line', color: Plot.C.loss[0], label: 'validation MSE' }]);
      const gt = Plot.el('g', { 'data-step': 1 }, G.plot), gv = Plot.el('g', { 'data-step': 2 }, G.plot);
      U.path(G, sc.map((s) => s.k), sc.map((s) => s.train), { stroke: Plot.C.op[0], 'stroke-dasharray': '10 7' }, gt);
      U.path(G, sc.map((s) => s.k), sc.map((s) => s.val), { stroke: Plot.C.loss[0] }, gv);
      const best = sc.reduce((a, b) => (b.val < a.val ? b : a));
      Plot.el('circle', { cx: G.sx(best.k), cy: G.sy(best.val), r: 10, fill: Plot.C.loss[0] }, gv);
      Plot.el('text', { x: G.sx(best.k) - 18, y: G.sy(best.val) + 46, 'text-anchor': 'end', 'font-size': 24, 'font-weight': 700, fill: Plot.C.loss[0], text: `best: ${S.fmt(best.val, 1)}`, 'data-step': 2 }, G.over);
      const off = Plot.el('g', { 'data-step': 2 }, G.over);
      Plot.el('text', { x: G.sx(-3.2), y: G.T + 26, 'font-size': 22, fill: Plot.C.loss[0], text: `↑ ${S.fmt(sc[0].val, 0)} at λ = 0.0001`, 'font-weight': 600 }, off);
    },
    notes: {
      objective: 'Turn the experiment into a procedure.',
      explain: 'Each point is one fully trained model (k from −4 to 1 in steps of 0.25). The horizontal axis shows λ itself, each tick ten times the last. Step 1: training MSE (grey, dashed) rises steadily as λ grows. Step 2: validation MSE (red) falls from about 900 (off the chart at k = −4) to a minimum of about 24.5 at k = −0.75, then rises again.',
      why: 'λ is a hyperparameter: gradient descent cannot choose it, because the training loss always prefers λ = 0. The validation set — data not used for the weights — judges it (Chapter 68).',
      math: 'λ = 10^−0.75 ≈ 0.178. The grid search is: for each candidate λ, train, measure validation MSE, keep the best.',
      mistakes: 'Choosing λ by test loss. Then the test set has been used for a decision and no longer estimates performance on new houses.',
      ask: 'Why is the best validation MSE (24.5) still above 16, the variance of the noise? (Ten noisy validation houses; no model can predict noise.)',
      next: 'A tempting but wrong conclusion.',
    },
  });

  /* 16 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does regularization make the model fit better?',
    myth: 'Regularization lowers the loss, so the model fits the training data better.',
    fact: 'It <b>raises</b> the training loss on purpose. What it lowers is the loss on <b>new</b> houses.',
    why: 'On stage 7: training MSE 0 → 16.6, validation MSE 1,831 → 24.5. We trade a worse fit to the noise for a better guess about the rule.',
    spec: {
      id: 'c71-16', objective: 'Recognise that regularization worsens training fit in order to improve generalization.',
      notes: {
        explain: 'Belief, then fact (step 1), then the numbers from slides 3 and 15 (step 2).',
        misconception: 'A second one: "λ should be as large as possible to be safe". Too much penalty flattens the model into underfitting (k = 1: validation ≈ 62).',
        ask: 'If training loss goes up, how do we know regularization helped? (Validation loss went down.)',
        next: 'Check: compute a regularized loss yourself.',
      },
    },
  }));

  /* 17 ─ knowledge check */
  const CK = X.check;
  Deck.slide(T.check({
    question: `Weights \\(\\cw{w_1} = ${CK.w[0]},\\ \\cw{w_2} = {${CK.w[1]}}\\)<br>Data loss ${CK.dataLoss}, \\(\\lambda = ${CK.lam}\\)<br>What is the L2-regularized loss?`,
    work: `<div class="math-sm">\\(\\text{penalty} = \\lambda\\,(\\cw{w_1}^2 + \\cw{w_2}^2) = \\;?\\)<br>\\(\\cl{L_{\\text{reg}}} = \\text{data loss} + \\text{penalty} = \\;?\\)</div>`,
    answer: `<div class="math-sm" style="line-height:1.7">\\(${CK.lam} \\times (\\cw{${CK.w[0]}}^2 + \\cw{${S.paren(CK.w[1])}}^2)\\)<br>\\(= ${CK.lam} \\times (${CK.w[0] ** 2} + ${CK.w[1] ** 2}) = ${S.fmt(CK.L2, 2)}\\)<br>\\(\\cl{L_{\\text{reg}}} = ${CK.dataLoss} + ${S.fmt(CK.L2, 2)} = \\cl{${S.fmt(CK.total, 2)}}\\)</div>`,
    spec: {
      id: 'c71-17', objective: 'Compute an L2-regularized loss independently.',
      notes: {
        action: 'Give 30 seconds; ask for answers before the reveal.',
        expect: '0.5 × (16 + 4) = 10; 10 + 10 = 20.',
        mistakes: '(−2)² written as −4 (gives 16); forgetting λ (gives 30).',
        ask: 'Follow-up: one update with η = 0.1 and data gradient 0 for w₁ = 4? (4 − 0.1 × 2 × 0.5 × 4 = 3.6.)',
        next: 'Connect the words to the symbols.',
      },
    },
  }));

  /* 18 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['charging the model for big weights', 'regularization', '\\(L_{\\text{reg}} = L_{\\text{data}} + \\lambda\\Omega(\\mathbf{w})\\)', 'c-loss', 'this chapter'],
      ['sum of squared weights', 'L2 penalty (ridge)', '\\(\\sum w^2\\)', 'c-weight', 'this chapter'],
      ['sum of absolute weights', 'L1 penalty (lasso)', '\\(\\sum |w|\\)', 'c-weight', 'this chapter'],
      ['how hard we charge', 'regularization strength', '\\(\\lambda\\)', '', 'this chapter'],
      ['shrink, then step', 'weight decay', '\\((1 - 2\\eta\\lambda)\\,w - \\eta g\\)', 'c-grad', 'this chapter'],
    ],
    spec: {
      id: 'c71-18', objective: 'Map story words to regularization terms and symbols.',
      notes: { explain: 'One row per click. "Weight decay" and "L2 regularization" coincide for plain gradient descent; AdamW decouples them (Chapter 57).', next: 'Summary.' },
    },
  }));

  /* 19 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 71 in four takeaways',
    lines: [
      { h: 'Penalise big weights', d: '\\(L_{\\text{reg}} = L_{\\text{data}} + \\lambda\\,\\Omega(\\mathbf{w})\\)', c: 'loss' },
      { h: 'L2 or L1', d: 'L2 shrinks every weight; L1 sets some to 0', c: 'weight' },
      { h: 'An extra pull to zero', d: 'L2 adds \\(2\\lambda w\\) to the gradient: weight decay', c: 'grad' },
      { h: 'Choose λ on validation', d: 'never on the training loss', c: 'pred' },
    ],
    next: { num: 72, title: 'Dropout', text: 'A regularizer made for networks: switch off random neurons while training.' },
    spec: {
      id: 'c71-19', objective: 'Consolidate the chapter and preview Chapter 72.',
      notes: {
        explain: 'Reveal the four takeaways — the same four outcomes as the objectives.',
        ask: '"In one sentence, why does a penalty on weight size reduce overfitting?" (Wiggly fits need big, opposing weights; making them expensive keeps the curve calm.)',
        next: 'Chapter 72: dropout — instead of charging for big weights, we stop neurons relying on each other.',
      },
    },
  }));
})();
