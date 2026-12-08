/* ===========================================================
   Part 7 shared drawing helpers (window.BP) — used by Chapters 46–55.
   Drawing only: every number passed in comes from NN.ex.p07 / NN.* (never computed here).
   - BP.boxes : the "label above, value inside" operation chain of the design reference (p13)
   - BP.net   : the 2-2-1 network at FIXED positions, so every Part 7 slide shows it identically
   =========================================================== */
(function () {
  const BP = window.BP = window.BP || {};
  const S = NN.scalar;
  BP.f = (v, d) => S.fmt(v, d == null ? 2 : d);
  BP.col = (c) => (Plot.C[c] || Plot.C.op)[0];
  const HALO = { stroke: '#fff', 'stroke-width': 7, 'paint-order': 'stroke', 'stroke-linejoin': 'round' };
  BP.text = (svg, x, y, text, o = {}) => Plot.el('text', Object.assign({ x, y, 'text-anchor': o.anchor || 'middle', 'font-size': o.fs || 26, 'font-weight': o.fw || 700, fill: BP.col(o.c || 'navy'), text }, o.halo === false ? {} : HALO, o.family ? { 'font-family': o.family } : {}, o.step != null ? { 'data-step': o.step } : {}, o.cls ? { class: o.cls } : {}), o.parent || svg);

  /* nodes: [{ id, x, y, w, h, label, value, c, step, sub, dim }]
     edges: [{ from, to, step, label, lc, side: 'below'|'above', fromSide, toSide, d }]
     notes: [{ at, text, c, dy, step, fs }] — free text relative to a node centre                       */
  BP.boxes = function (svg, spec) {
    const N = {};
    const gE = Plot.el('g', {}, svg), gN = Plot.el('g', {}, svg), gT = Plot.el('g', {}, svg);
    const arrow = Plot.arrowMarker(svg, '#475569');
    spec.nodes.forEach((n) => {
      const w = n.w || 200, h = n.h || 104, c = n.c || 'op';
      const g = Plot.el('g', n.step != null ? { 'data-step': n.step } : {}, gN);
      if (n.dim) g.setAttribute('class', 'dim');
      Plot.el('rect', { x: n.x - w / 2, y: n.y - h / 2, width: w, height: h, rx: 10, fill: '#fff', stroke: BP.col(c), 'stroke-width': n.bold ? 4 : 2 }, g);
      if (n.label) BP.text(g, n.x, n.y - h / 2 - 18, n.label, { c, fs: n.lfs || 26, fw: 700, halo: false });
      if (n.value != null) BP.text(g, n.x, n.y + (n.vfs || 44) * 0.36, n.value, { c, fs: n.vfs || 44, fw: 700, halo: false });
      if (n.sub) BP.text(g, n.x, n.y + h / 2 + 34, n.sub, { c: n.subc || 'op', fs: n.sfs || 24, fw: 600, halo: false });
      N[n.id] = Object.assign({ w, h, g }, n);
    });
    (spec.edges || []).forEach((e) => {
      const a = N[e.from], b = N[e.to];
      let d = e.d, mx, my;
      if (!d) {
        const ax = e.fromSide === 'bottom' || e.fromSide === 'top' ? a.x : a.x + a.w / 2, ay = e.fromSide === 'bottom' ? a.y + a.h / 2 : e.fromSide === 'top' ? a.y - a.h / 2 : a.y;
        const bx = e.toSide === 'top' ? b.x : e.toSide === 'bottom' ? b.x : b.x - b.w / 2 - 4;
        const by = e.toSide === 'top' ? b.y - b.h / 2 - 4 : e.toSide === 'bottom' ? b.y + b.h / 2 + 4 : b.y;
        mx = (ax + bx) / 2; my = (ay + by) / 2;
        d = ay === by || ax === bx || e.straight ? `M${ax},${ay} L${bx},${by}` : `M${ax},${ay} C${mx},${ay} ${mx},${by} ${bx},${by}`;
      }
      const g = Plot.el('g', e.step != null ? { 'data-step': e.step } : {}, gE);
      if (e.dim) g.setAttribute('class', 'dim');
      Plot.el('path', { d, fill: 'none', stroke: '#475569', 'stroke-width': 2, 'marker-end': `url(#${arrow})` }, g);
      if (e.label) BP.text(g, e.lx != null ? e.lx : mx, e.ly != null ? e.ly : my + (e.side === 'above' ? -16 : 36), e.label, { c: e.lc || 'op', fs: e.fs || 24, fw: 600 });
    });
    (spec.notes || []).forEach((t) => {
      const n = N[t.at] || { x: 0, y: 0 };
      const el = BP.text(gT, n.x + (t.dx || 0), n.y + (t.dy || 0), t.text, { c: t.c || 'grad', fs: t.fs || 26, fw: t.fw || 700, anchor: t.anchor, step: t.step });
      if (t.dim) el.setAttribute('class', 'dim');
    });
    return N;
  };

  /** a long orange arrow pointing left (the backward sweep) with a caption under it */
  BP.backArrow = function (svg, x1, x2, y, caption, step) {
    const g = Plot.el('g', step != null ? { 'data-step': step } : {}, svg);
    const m = Plot.arrowMarker(svg, BP.col('grad'));
    Plot.el('line', { x1, x2: x2 + 6, y1: y, y2: y, stroke: BP.col('grad'), 'stroke-width': 3, 'marker-end': `url(#${m})` }, g);
    if (caption) BP.text(g, (x1 + x2) / 2, y + 40, caption, { c: 'grad', fs: 28, fw: 700, halo: false });
    return g;
  };

  /* ── the 2-2-1 network at fixed positions (viewBox 0 0 1200 560) ──
     o.edgeLabel(l, i, j) → { text, c } | null   (weight labels; l = 0 input→hidden, 1 hidden→output)
     o.edgeGrad(l, i, j)  → text | null          (orange gradient labels)
     o.edgeColor(l, i, j) → concept | null       o.nodeAnn: [{ at: 'x1'|'x2'|'h1'|'h2'|'out'|'loss', text, c, dy, dx, anchor }]
     o.dimNodes / o.dimEdges: sets of 'h2' / '0-1-1' keys;  o.loss: { text } draws the loss box.                   */
  BP.POS = { x1: [150, 150], x2: [150, 410], h1: [560, 150], h2: [560, 410], out: [930, 280], loss: [1110, 280] };
  BP.R = 52;
  BP.VB = '20 50 1180 490';   // crop of the network drawing (with the loss box)
  BP.net = function (svg, o = {}) {
    const P = BP.POS, R = BP.R;
    const gE = Plot.el('g', {}, svg), gN = Plot.el('g', {}, svg), gL = Plot.el('g', {}, svg);
    const arrow = Plot.arrowMarker(svg, '#64748B');
    const from = [['x1', 'x2'], ['h1', 'h2']], to = [['h1', 'h2'], ['out']];
    const dimE = o.dimEdges || new Set(), dimN = o.dimNodes || new Set();
    // label anchor points per edge (chosen so no two labels collide)
    const LBL = {
      '0-0-0': [[355, 136], [355, 186]], '0-1-1': [[355, 396], [355, 446]],
      '0-0-1': [[262, 226], [420, 318]], '0-1-0': [[262, 346], [420, 254]],
      '1-0-0': [[745, 186], [800, 260]], '1-1-0': [[745, 392], [800, 316]],
    };
    for (let l = 0; l < 2; l++) from[l].forEach((a, i) => to[l].forEach((b, j) => {
      const key = `${l}-${i}-${j}`, A = P[a], B = P[b];
      const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      const g = Plot.el('g', dimE.has(key) || dimN.has(a) || dimN.has(b) ? { class: 'dim' } : {}, gE);
      const col = o.edgeColor && o.edgeColor(l, i, j);
      Plot.el('line', { x1: A[0] + ux * R, y1: A[1] + uy * R, x2: B[0] - ux * (R + 6), y2: B[1] - uy * (R + 6), stroke: col ? BP.col(col) : '#94A3B8', 'stroke-width': col ? 3.5 : 2.5, 'marker-end': `url(#${arrow})` }, g);
      const lab = o.edgeLabel && o.edgeLabel(l, i, j);
      if (lab) BP.text(g, LBL[key][0][0], LBL[key][0][1], lab.text, { c: lab.c || 'weight', fs: o.efs || 25, fw: 700 });
      const gr = o.edgeGrad && o.edgeGrad(l, i, j);
      if (gr) BP.text(g, LBL[key][1][0], LBL[key][1][1], gr, { c: 'grad', fs: o.efs || 25, fw: 700 });
    }));
    const node = (id, name, c) => {
      const [x, y] = P[id];
      const g = Plot.el('g', dimN.has(id) ? { class: 'dim' } : {}, gN);
      const hl = o.highlight && o.highlight.has(id);
      Plot.el('circle', { cx: x, cy: y, r: R, fill: '#fff', stroke: BP.col(c), 'stroke-width': hl ? 5 : 3 }, g);
      BP.text(g, x, y + 11, name, { c, fs: 32, fw: 700, halo: false });
      return g;
    };
    node('x1', 'x₁', 'input'); node('x2', 'x₂', 'input'); node('h1', 'h₁', 'act'); node('h2', 'h₂', 'act'); node('out', 'ŷ', 'pred');
    if (o.loss) {
      const [x, y] = P.loss, g = Plot.el('g', dimN.has('loss') ? { class: 'dim' } : {}, gN);
      Plot.el('line', { x1: P.out[0] + R, x2: x - 64, y1: y, y2: y, stroke: '#94A3B8', 'stroke-width': 2.5, 'marker-end': `url(#${arrow})` }, g);
      Plot.el('rect', { x: x - 58, y: y - 40, width: 116, height: 80, rx: 10, fill: '#fff', stroke: BP.col('loss'), 'stroke-width': 3 }, g);
      BP.text(g, x, y + 11, o.loss.text || 'ℓ', { c: 'loss', fs: 32, fw: 700, halo: false });
    }
    (o.nodeAnn || []).forEach((t) => {
      const [x, y] = P[t.at];
      const el = BP.text(gL, x + (t.dx || 0), y + (t.dy || 0), t.text, { c: t.c || 'navy', fs: t.fs || 25, fw: 700, anchor: t.anchor });
      if (t.dim) el.setAttribute('class', 'dim');
      if (t.step != null) el.setAttribute('data-step', t.step);
    });
  };
  /** short names used on the diagram */
  BP.wName = (l, i, j) => (l === 0 ? `w${'₁₂'[i]}${'₁₂'[j]}` : `v${'₁₂'[i]}`);
})();

/* ===========================================================
   Chapter 46 — Why backpropagation is required        (Part 7 · CORE)
   Story: Ravi's 2-2-1 network (Chapter 43) predicts ₹14 lakh for a ₹30 lakh house.
   Nine numbers produced that prediction. Which should change, and by how much?
   Numbers: NN.ex.p07.net (the shared 2-2-1 network) and NN.ex.p07.ch46.
   Sequence: wrong prediction → many parameters → credit assignment → influence = gradient →
             measure it by nudging (experiment) → the cost → the backward pass.
   =========================================================== */
(function () {
  const S = NN.scalar, N = NN.ex.p07.net, C = NN.ex.p07.ch46, f = BP.f;
  const W = N.w;
  const TITLE = 'Why backpropagation is required';
  Deck.chapter({ id: 'c46', part: 7, num: 46, title: TITLE, complete: true });

  const wLabel = (l, i, j) => ({ text: `${BP.wName(l, i, j)} = ${f(N.net.layers[l].W[i][j])}` });
  const fwdAnn = [
    { at: 'x1', text: f(N.x[0], 1), c: 'input', dx: -78, dy: 10, anchor: 'end' },
    { at: 'x2', text: f(N.x[1], 1), c: 'input', dx: -78, dy: 10, anchor: 'end' },
    { at: 'h1', text: `a₁ = ${f(N.a[0])}`, c: 'act', dy: -72 },
    { at: 'h2', text: `a₂ = ${f(N.a[1])}`, c: 'act', dy: 92 },
    { at: 'out', text: `ŷ = ${f(N.yhat)}`, c: 'pred', dy: -72 },
  ];

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 46, part: 7, partTitle: 'Backpropagation', chapterTitle: TITLE, questionStep: 1,
    question: 'Ravi’s network missed by ₹16 lakh. Nine numbers made that prediction. Which ones should change — and by how much?',
    spec: {
      id: 'c46-01', objective: 'Pose the chapter question: how do we find what each parameter contributed to an error?',
      notes: {
        explain: 'Part 6 ended with a forward pass: the network turns a house into a price. Today the prediction is wrong and we must decide what to change. This question is the whole of Part 7.',
        prereq: 'Chapter 43 (forward pass of the 2-2-1 network), Chapter 20 (partial derivatives), Chapter 21 (gradient descent).',
        ask: '"If a team of nine people produces a wrong answer, how do you decide who should change what?"',
        expect: 'Ask each person what they did; measure each person’s effect. Both ideas return today.',
        next: 'What you will be able to do by the end.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Name the problem', d: 'credit assignment: who caused the error?', c: 'loss' },
      { h: 'Influence = gradient', d: 'how much the loss moves per unit change', c: 'grad' },
      { h: 'Measure it by nudging', d: 'one parameter at a time, two forward passes each', c: 'weight' },
      { h: 'Why a backward pass', d: 'all gradients for the price of about one more pass', c: 'pred' },
    ],
    footnote: 'No new formulas yet: this chapter is the reason for the next nine.',
    spec: {
      id: 'c46-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them in the same order.', prereq: 'Forward propagation (Ch 43); gradient and gradient descent (Ch 20–21).', next: 'Ravi runs the network on house #2.' },
    },
  }));

  /* 3 ─ the wrong prediction (problem statement) */
  Deck.slide({
    id: 'c46-03', type: 'problem-statement', scene: 'Scene 1', title: 'The network makes a wrong prediction',
    subtitle: 'House #2: 1,000 sq. ft., 2 bedrooms, sold for ₹30 lakh.',
    objective: 'See the forward pass produce a prediction that is far from the target, and its loss.',
    concepts: ['Network makes a wrong prediction', 'Loss at the output'],
    html: `
    <div class="row" style="gap:40px;align-items:center;height:100%">
      <div style="flex:1.9"><svg viewBox="${BP.VB}" style="width:100%"></svg></div>
      <div class="col">
        <div class="label">Prediction vs target</div>
        <div class="math-md">\\(\\cy{\\hat y} = ${f(N.yhat)}\\quad \\ct{y} = ${f(N.y, 1)}\\)</div>
        <p class="small muted" style="margin:6px 0 30px">in ₹10 lakh: ₹14 lakh vs ₹30 lakh</p>
        <div data-step="1"><div class="label">Loss</div>
          <div class="math-md">\\(\\cl{\\ell} = (${f(N.yhat)} - ${f(N.y, 1)})^2 = \\cl{${f(N.loss)}}\\)</div></div>
        <div class="statement" data-step="2" style="margin-top:40px">The loss says <i>how wrong</i>, not <i>who</i> is wrong.</div>
      </div>
    </div>`,
    mount(body) {
      BP.net(body.querySelector('svg'), { edgeLabel: wLabel, nodeAnn: fwdAnn, loss: { text: 'ℓ' } });
    },
    notes: {
      objective: 'Recall the Chapter 43 forward pass and see one number — the loss — summarise the error.',
      prereq: 'Chapter 43: z = [1.2, 0.6], a = [1.2, 0.6], ŷ = 1.4, ℓ = 2.56.',
      explain: 'Units are scaled: x₁ = size in 1,000 sq. ft. (house #2 = 1.0), x₂ = bedrooms (2), price in ₹10 lakh (₹30 lakh = 3.0). The network predicts 1.4, i.e. ₹14 lakh. Step 1: the squared loss of this one sample, ℓ = (1.4 − 3.0)² = 2.56. Step 2: the key limitation.',
      math: 'ℓ is the single-sample squared loss (ŷ − y)². With one training house, the dataset loss L equals ℓ. Hidden layer: ReLU; output: identity.',
      mistakes: 'Squaring −1.6 to get −2.56. A square is never negative.',
      expect: 'ℓ = 2.56.',
      ask: 'The loss is 2.56. Does that number tell you which weight is wrong?',
      next: 'How many numbers could be responsible?',
    },
  });

  /* 4 ─ many parameters contribute */
  Deck.slide({
    id: 'c46-04', type: 'architecture-diagram', scene: 'Scene 2', title: 'Nine numbers made that prediction',
    objective: 'Count the parameters of the 2-2-1 network and see that every one of them affects ŷ.',
    concepts: ['Many parameters contribute'],
    html: `
    <div class="row" style="gap:40px;align-items:center;height:100%">
      <div style="flex:1.9"><svg viewBox="${BP.VB}" style="width:100%"></svg></div>
      <div class="col">
        <div style="font-size:34px;line-height:1.9">
          <div data-step="1"><span class="c-weight b">6 weights</span> \\(\\cw{w_{11}, w_{12}, w_{21}, w_{22}, v_1, v_2}\\)</div>
          <div data-step="2"><span class="c-bias b">3 biases</span> \\(\\cb{b_1, b_2, c}\\)</div>
          <div data-step="3" class="math-md" style="border-top:2px solid var(--navy);margin-top:10px;padding-top:8px">\\((2{\\times}2 + 2) + (2{\\times}1 + 1) = \\mathbf{${C.paramCount}}\\)</div>
        </div>
        <div class="statement" data-step="4" style="margin-top:40px">Change any one, and ŷ changes.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      BP.net(svg, {
        edgeLabel: (l, i, j) => ({ text: BP.wName(l, i, j) }),
        nodeAnn: [{ at: 'h1', text: 'b₁', c: 'bias', dy: -72 }, { at: 'h2', text: 'b₂', c: 'bias', dy: 92 }, { at: 'out', text: 'c', c: 'bias', dy: -72 }],
        loss: { text: 'ℓ' },
      });
    },
    notes: {
      objective: 'Make the number of unknowns concrete.',
      explain: 'Step 1: six weights (four into the hidden layer, two into the output). Step 2: three biases. Step 3: the count. Step 4: every parameter is on some path from input to ŷ, so every one of them influenced the error.',
      math: 'Names: wᵢⱼ connects input i to hidden neuron j (row i, column j of W⁽¹⁾). b₁, b₂ are the hidden biases. v₁, v₂ are the output weights, c the output bias. Count per layer = inputs × neurons + neurons.',
      ask: 'How many parameters would a 3-4-1 network have? ((3×4 + 4) + (4×1 + 1) = 21.)',
      expect: '9 here; 21 for 3-4-1.',
      next: 'Who is to blame?',
    },
  });

  /* 5 ─ credit assignment (Layout A) */
  Deck.slide(T.concept({
    title: 'The credit assignment problem',
    hero: `<div style="width:100%">${T.compose({
      terms: [
        { lbl: 'one loss ℓ', val: `${f(N.loss)}`, c: 'l' },
        { lbl: 'nine parameters', val: `${C.paramCount}`, c: 'z', step: 1 },
        { lbl: 'each one’s share', val: '?', c: 'g', step: 2 },
      ], ops: ['→', '→'],
    })}</div>`,
    line: 'Which parameters caused the error, in which direction, and how strongly?', lineStep: 3,
    takeaway: 'Assigning blame to every parameter is called credit assignment.', takeawayStep: 4,
    spec: {
      id: 'c46-05', objective: 'Define the credit assignment problem.',
      concepts: ['Credit assignment problem'],
      notes: {
        objective: 'Give the problem its name.',
        explain: 'One number (the loss) comes out; nine numbers went in. We must split the responsibility: for each parameter, should it go up or down, and does it matter a lot or a little?',
        why: 'Gradient descent (Ch 21) needs exactly this: one slope per parameter. For a single neuron (Ch 20) we could write each slope by hand. With hidden layers, a parameter acts through other neurons, so its effect is indirect.',
        misconception: '"Blame the output weights only — they touch ŷ directly." Hidden weights affect ŷ too, through the hidden activations.',
        ask: 'Which do you expect to matter more: v₁ or w₁₂? Why?',
        expect: 'Any reasoned answer; we will measure it in three slides.',
        next: 'What does "how strongly" mean in numbers?',
      },
    },
  }));

  /* 6 ─ influence = partial derivative (formula) */
  Deck.slide(T.formula({
    title: 'Influence of one parameter = its gradient',
    tex: '\\cg{\\frac{\\partial \\ell}{\\partial \\theta}} \\;\\approx\\; \\frac{\\text{change in } \\cl{\\ell}}{\\text{small change in } \\theta}',
    legend: [
      { tex: '\\theta', meaning: 'any one parameter: a weight or a bias (Greek “theta”)' },
      { tex: '\\cl{\\ell}', meaning: `loss of this house, here ${f(N.loss)}` },
      { tex: '\\cg{\\partial \\ell / \\partial \\theta}', meaning: 'partial derivative: its sign says which way to move θ, its size how much θ matters' },
      { tex: '\\cg{\\nabla \\ell}', meaning: `all ${C.paramCount} partial derivatives together: the gradient` },
    ],
    reveal: true,
    spec: {
      id: 'c46-06', objective: 'Express the influence of a parameter on the loss as a partial derivative.',
      concepts: ['Influence of each parameter'],
      notes: {
        objective: 'Connect "influence" to the partial derivative from Chapter 20.',
        prereq: 'Ch 20: ∂L/∂w = slope of the loss when only w changes.',
        explain: 'Read the formula: nudge θ a little, hold every other parameter fixed, and divide the change in loss by the nudge. The ≈ becomes = in the limit of tiny nudges.',
        math: 'θ stands for any one of the 9 parameters. ∂ℓ/∂θ is a partial derivative (others held fixed). The gradient ∇ℓ is the list of all 9.',
        mistakes: 'Changing two parameters at once and dividing by one nudge — that mixes two effects.',
        ask: 'If ∂ℓ/∂θ is negative, should θ go up or down to reduce the loss? (Up.)',
        expect: 'Negative slope → increase θ.',
        next: 'Measure one by hand.',
      },
    },
  }));

  /* 7 ─ manual nudge of v₁ (Layout C) */
  const nv = C.nudges[6];
  Deck.slide(T.derive({
    title: 'Measure one influence by nudging v₁',
    intro: `Change only \\(\\cw{v_1}\\), by a small nudge \\(h = ${C.h}\\): ${f(W.v1)} → ${f(W.v1 + C.h)}. Run the forward pass again.`,
    rows: [
      { lhs: '\\cy{\\hat y}', rhs: '\\cw{v_1}\\ca{a_1} + \\cw{v_2}\\ca{a_2} + \\cb{c}', why: 'the output neuron (Chapter 43)' },
      { lhs: '', rhs: `\\cw{${f(W.v1 + C.h)}} \\times \\ca{${f(N.a[0])}} + \\cw{${f(W.v2)}} \\times \\ca{${f(N.a[1])}} + \\cb{${f(W.c)}} = \\cy{${f(N.yhat + C.h * N.a[0], 3)}}`, why: 'forward pass with the new v₁' },
      { lhs: '\\cl{\\ell_{\\text{new}}}', rhs: `(${f(N.yhat + C.h * N.a[0], 3)} - ${f(N.y, 1)})^2 \\approx \\cl{${f(nv.after, 4)}}`, why: 'second forward pass' },
      { lhs: '\\Delta\\cl{\\ell}', rhs: `${f(nv.after, 4)} - ${f(nv.before, 2)} \\approx ${f(nv.change, 4)}`, why: 'Δ = “change in”: the loss went down' },
      { lhs: '\\cg{\\frac{\\partial \\ell}{\\partial v_1}}', rel: '\\approx', rhs: `\\frac{${f(nv.change, 4)}}{${C.h}} \\approx \\cg{${f(nv.slope, 2)}}`, why: 'change in loss ÷ nudge h' },
    ],
    result: `Raising v₁ lowers the loss: about ${f(-nv.slope, 1)} per unit.`,
    spec: {
      id: 'c46-07', objective: 'Estimate one partial derivative by nudging a parameter and re-running the forward pass.',
      concepts: ['Influence of each parameter'],
      notes: {
        objective: 'One finite-difference estimate, by hand.',
        explain: 'Only one term of ŷ changes: v₁·a₁ becomes 0.71 × 1.2 = 0.852 instead of 0.84. New ŷ = 1.412, new loss = 1.588² ≈ 2.5217. Divide the change by the nudge 0.01.',
        math: `Exact values: ŷ = 1.412, ℓ_new = 2.521744, Δℓ = −0.038256, slope = −3.8256. The exact gradient (Chapter 52) is −3.84; the forward difference differs by h·a₁² = 0.0144 because the loss curves.`,
        mistakes: 'Forgetting to keep the other eight parameters at their old values. Dividing by 0.71 instead of by the nudge 0.01.',
        expect: '≈ −3.83.',
        ask: 'Why is the estimate not exactly −3.84? (The nudge is not infinitely small.)',
        whiteboard: 'Write the four terms of ŷ; circle the one that contains v₁.',
        next: 'Do it for all nine.',
      },
    },
  }));

  /* 8 ─ experiment: nudge every parameter (Layout D) */
  Deck.slide({
    id: 'c46-08', type: 'interactive-calculator', tag: 'Try it', title: 'Nudge each parameter, one at a time',
    objective: 'Estimate all nine partial derivatives by nudging and count the forward passes it costs.',
    concepts: ['Influence of each parameter', 'Computing gradients efficiently'],
    resetOnEnter: false,
    html: `
    <style>[data-id="c46-08"] .pbtn{min-width:96px;font-size:24px} [data-id="c46-08"] .pbtn.done{border-color:var(--grad);color:var(--grad-t)}
      [data-id="c46-08"] table.data td,[data-id="c46-08"] table.data th{padding-right:20px}</style>
    <div class="row" style="gap:44px">
      <div class="col" style="flex:1.25">
        <table class="data compact nt" style="width:100%"></table>
      </div>
      <div class="col card">
        <div class="label">Nudge one parameter</div>
        <div class="btns pb" style="margin-bottom:14px"></div>
        <div class="io-in calc ctl-host"></div>
        <div class="row" style="gap:20px;margin-top:16px;align-items:flex-end">
          <div class="readout"><div class="label">Forward passes used</div><div class="v passes">1</div></div>
          <button class="btn all">Nudge all</button><button class="btn reset">Reset</button>
        </div>
      </div>
    </div>`,
    mount(body, ctx) {
      const st = ctx.state; st.done = st.done || [6];
      const pb = body.querySelector('.pb');
      pb.innerHTML = N.names.map((n, k) => `<button class="btn pbtn" data-k="${k}">${n}</button>`).join('');
      let h = C.h;
      const draw = () => {
        const rows = st.done.map((k) => ({ k, r: NN.part07.nudgeNetwork(N.net, [N.x], [[N.y]], k, h) }));
        body.querySelector('.nt').innerHTML = `<tr><th style="text-transform:none">Parameter</th><th style="text-transform:none">Value</th><th style="text-transform:none">Loss after nudge</th><th style="text-transform:none">Change in loss</th><th style="text-transform:none;white-space:nowrap">Slope ≈ ∂ℓ/∂θ</th></tr>` +
          (rows.length ? rows.map(({ k, r }) => `<tr><td class="${N.kinds[k] === 'b' ? 'c-bias' : 'c-weight'} b">${N.names[k]}</td><td>${f(r.param)}</td><td>${f(r.after, 4)}</td><td>${f(r.change, 4)}</td><td class="c-grad b">${f(r.slope, 2)}</td></tr>`).join('')
            : `<tr><td colspan="5" class="muted" style="text-align:left">Press a parameter to nudge it by h.</td></tr>`);
        body.querySelector('.passes').textContent = String(1 + st.done.length);
        pb.querySelectorAll('.pbtn').forEach((b) => b.classList.toggle('done', st.done.includes(+b.dataset.k)));
      };
      const ctl = UI.controls(body.querySelector('.ctl-host'), [{ key: 'h', name: 'Nudge size h', min: 0.001, max: 0.1, step: 0.001, value: C.h, color: 'grad', decimals: 3 }], ctx, (v) => { h = v.h; draw(); });
      ctx.on(pb, 'click', (e) => { const b = e.target.closest('.pbtn'); if (!b) return; const k = +b.dataset.k; if (!st.done.includes(k)) st.done.push(k); draw(); });
      ctx.on(body.querySelector('.all'), 'click', () => { st.done = N.names.map((_, k) => k); draw(); });
      ctx.on(body.querySelector('.reset'), 'click', () => { st.done = [6]; ctl.reset(); });
      if (ctx.print) st.done = N.names.map((_, k) => k);
      draw();
    },
    notes: {
      objective: 'Feel the cost of measuring influence one parameter at a time.',
      explain: 'Each press re-runs the whole forward pass with one parameter changed by h and records the loss change. The counter counts forward passes: 1 for the original loss plus 1 per nudged parameter.',
      math: 'Estimate = (ℓ(θ + h) − ℓ(θ)) / h, a forward difference. Exact gradients (Ch 52): w₁₁ −2.24, w₁₂ −1.92, w₂₁ −4.48, w₂₂ −3.84, b₁ −2.24, b₂ −1.92, v₁ −3.84, v₂ −1.92, c −3.2. Smaller h → closer estimates.',
      experiments: ['Nudge all nine: which parameter has the largest influence? (w₂₁, about −4.5: it multiplies x₂ = 2.)', 'Set h = 0.1, then h = 0.001: watch the estimates approach the exact values.', 'Compare w₁₁ and b₁: identical estimates. Why? (x₁ = 1, so w₁₁ and b₁ shift z₁ equally.)'],
      ask: 'All the estimates are negative. What does that say? (Increasing any parameter would raise ŷ toward 3.0.)',
      expect: '10 forward passes for 9 parameters (forward differences).',
      mistakes: 'Thinking the table shows exact gradients. They are estimates whose accuracy depends on h.',
      next: 'What does this cost for a real network?',
    },
  });

  /* 9 ─ the cost (Layout B) */
  Deck.slide({
    id: 'c46-09', type: 'data-table', title: 'Nudging is accurate enough, but far too slow',
    subtitle: 'A careful estimate nudges each parameter up, then down: 2 forward passes per parameter.',
    objective: 'Compare the number of forward passes needed by finite differences with one backward pass.',
    concepts: ['Computing gradients efficiently'],
    html: `
    <table class="data" style="width:100%">
      <tr><th>Network</th><th>Parameters</th><th>Forward passes<span class="unit">nudging, 2 per parameter</span></th><th>Backpropagation<span class="unit">for all gradients</span></th></tr>
      ${C.costs.map((c, i) => `<tr data-step="${i + 1}"><td>${c.label}</td><td>${c.params.toLocaleString('en-US')}</td><td class="c-loss b">${c.centralDiff.toLocaleString('en-US')}</td><td class="c-pred b">1 forward + 1 backward</td></tr>`).join('')}
    </table>
    <div class="statement" data-step="${C.costs.length + 1}" style="margin-top:56px">Nudging grows with the number of parameters. Backpropagation does not.</div>`,
    notes: {
      objective: 'Quantify why we need a better method.',
      explain: 'A careful numerical estimate nudges each parameter up and down (central difference): 2 forward passes per parameter. The counts are computed from the layer sizes: inputs × neurons + neurons per layer.',
      math: 'Parameters: 2-2-1 → 9; 10-64-64-1 → 704 + 4,160 + 65 = 4,929; 784-256-128-10 → 200,960 + 32,896 + 1,290 = 235,146. A backward pass costs roughly as much as one or two forward passes, whatever the number of parameters.',
      why: 'Training repeats this for every batch, thousands of times. 470,292 forward passes per step would make training impossible; backpropagation makes it routine.',
      ask: 'Roughly how many times faster is backpropagation for the image network? (Hundreds of thousands of passes versus about two or three.)',
      misconception: 'Finite differences are not useless: they are how we CHECK backpropagation (gradient checking, used in this course’s tests).',
      next: 'What is the trick?',
    },
  });

  /* 10 ─ the idea: one backward pass shares the work (Layout A, diagram) */
  Deck.slide({
    id: 'c46-10', type: 'concept', title: 'The idea: start at the loss and walk backwards',
    subtitle: 'Every path from a parameter to the loss passes through ŷ.',
    objective: 'See that all gradients share the part of the path near the output, so one backward sweep can reuse it.',
    concepts: ['Computing gradients efficiently'],
    html: `
    <svg viewBox="20 50 1180 560" style="width:100%;max-height:600px;margin:0 auto"></svg>`,
    mount(body) {
      const svg = body.querySelector('svg');
      BP.net(svg, {
        edgeLabel: (l, i, j) => ({ text: BP.wName(l, i, j) }),
        edgeColor: (l) => (l === 1 ? 'grad' : null),
        loss: { text: 'ℓ' },
        nodeAnn: [{ at: 'out', text: 'computed once: ∂ℓ/∂ŷ', c: 'grad', dy: -78, step: 1 }, { at: 'h1', text: 'reused by w₁₁, w₂₁, b₁', c: 'grad', dy: -78, step: 2 }, { at: 'h2', text: 'reused by w₁₂, w₂₂, b₂', c: 'grad', dy: 96, step: 2 }],
      });
      BP.backArrow(svg, 1150, 120, 560, '', 3);
      BP.text(svg, 640, 596, 'backward pass: one sweep, every gradient', { c: 'grad', fs: 28, step: 3, halo: false });
    },
    notes: {
      objective: 'Plant the idea of reuse.',
      explain: 'Step 1: how the loss reacts to ŷ is needed by every parameter, so compute it once. Step 2: how the loss reacts to h₁’s output is needed by all three parameters of h₁ — compute it once, reuse it. Step 3: sweeping from the loss back to the inputs computes all nine gradients in one pass.',
      why: 'Nudging recomputes the whole network for every parameter; the backward pass shares the common parts. That sharing is the entire efficiency gain.',
      math: 'The tool that lets us split "how ℓ reacts to w₁₁" into "how ℓ reacts to ŷ" × "how ŷ reacts to a₁" × … is the chain rule — Chapter 47.',
      ask: 'Why go backwards instead of forwards? (The loss is at the end; every gradient ends there.)',
      next: 'The order of the sweep.',
    },
  });

  /* 11 ─ the order of the backward sweep (animation / player) */
  const sweep = [
    { t: 'Start at the loss ℓ', on: ['loss'], edges: [] },
    { t: 'Output: ∂ℓ/∂ŷ', on: ['loss', 'out'], edges: [] },
    { t: 'Output parameters: v₁, v₂, c', on: ['loss', 'out'], edges: ['1-0-0', '1-1-0'] },
    { t: 'Hidden outputs a₁, a₂: ∂ℓ/∂a₁, ∂ℓ/∂a₂', on: ['loss', 'out', 'h1', 'h2'], edges: ['1-0-0', '1-1-0'] },
    { t: 'Hidden parameters: w₁₁ … w₂₂, b₁, b₂', on: ['loss', 'out', 'h1', 'h2'], edges: ['1-0-0', '1-1-0', '0-0-0', '0-0-1', '0-1-0', '0-1-1'] },
  ];
  Deck.slide({
    id: 'c46-11', type: 'animation', title: 'The backward pass visits each layer once',
    objective: 'Follow the order in which a backward pass produces gradients, from the loss to the first layer.',
    concepts: ['Computing gradients efficiently'],
    html: `
    <div class="row" style="gap:40px;align-items:center;height:100%">
      <div style="flex:1.9"><svg viewBox="${BP.VB}" style="width:100%"></svg><div class="pl" style="margin-top:10px"></div></div>
      <style>[data-id="c46-11"] .oplist{font-family:var(--font);font-size:28px;line-height:1.5}</style><div class="col"><div class="oplist ol">${sweep.map((s, i) => `<div>${i + 1}. ${s.t}</div>`).join('')}</div>
        <div class="statement" style="margin-top:36px;font-size:32px">Every step reuses the step before it.</div></div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), items = body.querySelectorAll('.ol div');
      const render = (k) => {
        svg.innerHTML = '';
        const s = k ? sweep[k - 1] : { on: [], edges: [] };
        BP.net(svg, {
          edgeLabel: (l, i, j) => ({ text: BP.wName(l, i, j) }),
          edgeColor: (l, i, j) => (s.edges.includes(`${l}-${i}-${j}`) ? 'grad' : null),
          highlight: new Set(s.on), loss: { text: 'ℓ' },
          nodeAnn: s.on.length ? [{ at: 'loss', text: 'start', c: 'grad', dy: -64 }] : [],
        });
        items.forEach((d, i) => { d.className = i < k - 1 ? 'done' : i === k - 1 ? 'cur' : ''; });
      };
      UI.player(body.querySelector('.pl'), sweep.length, render, ctx);
    },
    notes: {
      objective: 'Show the order without numbers; Chapters 49–52 fill in every number.',
      explain: 'Press Next five times. Each step needs only what the step before produced: output parameters need ∂ℓ/∂ŷ; hidden outputs need ∂ℓ/∂ŷ and v; hidden parameters need ∂ℓ/∂a.',
      why: 'This is why the method is called back-propagation: the error signal is propagated backwards, layer by layer.',
      misconception: 'The backward pass does not change any parameter. It only computes gradients; changing parameters is the optimizer’s job (Ch 55).',
      ask: 'At step 4, which parameters’ values are needed? (v₁ and v₂: the hidden outputs reach ŷ through them.)',
      next: 'A tempting belief about this method.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Is backpropagation just a fast approximation?',
    myth: 'Backpropagation estimates gradients, like nudging, only faster.',
    fact: 'Backpropagation computes the <b>exact</b> partial derivatives (up to computer rounding). Nudging only approximates them.',
    why: `Nudging v₁ by 0.01 gave ${f(nv.slope, 4)}; the exact value is ${f(N.dv[0], 2)}. We use nudging to <b>check</b> backpropagation, never the other way round.`,
    spec: {
      id: 'c46-12', objective: 'Recognise that backpropagation is exact differentiation, not an approximation.',
      notes: {
        explain: 'Belief, then fact (step 1), then the evidence from slide 7 (step 2).',
        math: 'Finite-difference error for a forward difference is proportional to h; for central differences to h². Backpropagation applies the chain rule exactly; only floating-point rounding (about 1e-16 relative) remains.',
        ask: 'If the two methods disagree by a lot, which one would you suspect? (The backprop code — that is what gradient checks find.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  Deck.slide(T.check({
    question: 'A network has 1,000 parameters. Nudging one parameter up and then down costs 2 forward passes. How many forward passes to estimate every gradient this way? And with backpropagation?',
    answer: `Nudging up and down: <b>2 × 1,000 = 2,000</b> forward passes.<br>Backpropagation: <b>1 forward + 1 backward</b> pass, for all 1,000 gradients.`,
    spec: {
      id: 'c46-13', objective: 'Compute the cost of numerical gradients and compare it with backpropagation.',
      notes: {
        explain: 'Give 30 seconds. Central difference = one pass with θ + h and one with θ − h, per parameter.',
        expect: '2,000 versus one forward and one backward pass.',
        mistakes: 'Answering 1,000 (forgetting the two passes of a central difference) is a small slip; the point is the scaling with the parameter count.',
        next: 'The new vocabulary.',
      },
    },
  }));

  /* 14 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['who caused the error?', 'credit assignment problem', '—', '', 'this chapter'],
      ['effect of one number on the loss', 'partial derivative', '\\(\\partial\\ell/\\partial\\theta\\)', 'c-grad', 'Chapter 20'],
      ['all nine effects', 'gradient', '\\(\\nabla\\ell\\)', 'c-grad', 'Chapter 20'],
      ['nudge by h and re-run', 'finite differences', '\\(\\dfrac{\\ell(\\theta+h) - \\ell(\\theta)}{h}\\)', '', 'this chapter'],
      ['one sweep from the loss back', 'backward pass, backpropagation', '—', 'c-grad', 'this chapter'],
    ],
    spec: {
      id: 'c46-14', objective: 'Map story words to the terms and symbols of backpropagation.',
      notes: { explain: 'One row per click.', math: 'θ (theta) stands for any single parameter. ∇ is read "nabla" or "grad".', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 46 in four takeaways',
    lines: [
      { h: 'One loss, many causes', d: `${C.paramCount} parameters made ŷ = ${f(N.yhat)}`, c: 'loss' },
      { h: 'Influence = gradient', d: 'sign: direction; size: strength', c: 'grad' },
      { h: 'Nudging works, slowly', d: '2 forward passes per parameter', c: 'weight' },
      { h: 'Backward pass', d: 'all gradients, sharing the work', c: 'pred' },
    ],
    next: { num: 47, title: 'The chain rule', text: 'The one piece of calculus that lets the backward pass split a long path into small local steps.' },
    spec: {
      id: 'c46-15', objective: 'Consolidate the chapter and preview Chapter 47.',
      notes: {
        explain: 'Reveal the four takeaways — the same four outcomes as the objectives.',
        ask: '"In one sentence: why can’t we just nudge every weight?"',
        expect: 'It needs two forward passes per parameter; real networks have millions.',
        next: 'Chapter 47: derivatives through multiplication, addition and squaring, then the chain rule.',
      },
    },
  }));
})();
