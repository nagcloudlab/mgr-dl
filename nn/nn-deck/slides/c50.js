/* ===========================================================
   Chapter 50 — Backpropagation through activation functions   (Part 7 · CORE)
   Same neuron as Ch 49 (x = 2, w = 3, b = 1, y = 9), now with an activation a = f(z).
   One more box in the chain, one more local derivative f′(z).
   Linear → ReLU active (z = 7) → dead ReLU (b = −7) → sigmoid (sell-in-30-days, z = 0) → saturated sigmoid.
   Numbers: NN.ex.p07.one, ch50.
   =========================================================== */
(function () {
  const O = NN.ex.p07.one, R = O.r, C = NN.ex.p07.ch50, f = BP.f, P7 = NN.part07;
  const TITLE = 'Backpropagation through activation functions';
  Deck.chapter({ id: 'c50', part: 7, num: 50, title: TITLE, complete: true });

  const ACT = {
    identity: { name: 'Identity', f: (z) => z, d: () => 1, dtex: '1' },
    relu: { name: 'ReLU', f: (z) => Math.max(0, z), d: (z) => (z > 0 ? 1 : 0), dtex: '1 \\text{ if } z>0,\\ 0 \\text{ if } z<0' },
    sigmoid: { name: 'Sigmoid', f: (z) => 1 / (1 + Math.exp(-z)), d: (z) => { const s = 1 / (1 + Math.exp(-z)); return s * (1 - s); }, dtex: '\\sigma(z)(1-\\sigma(z))' },
    tanh: { name: 'Tanh', f: Math.tanh, d: (z) => 1 - Math.tanh(z) ** 2, dtex: '1-\\tanh^2 z' },
  };

  /* six-box chain: Weight → Multiply → Add bias (z) → Activation (a) → Error → Square */
  BP.AX = [110, 340, 570, 800, 1030, 1260];
  BP.actChain = function (svg, r, o = {}) {
    const ids = ['w', 'p', 'z', 'a', 'e', 'l'], flag = (a, i) => (Array.isArray(a) ? a[i] : a);
    const lab = ['Weight', 'Multiply', 'Add bias', o.actName || 'Activation', 'Error', 'Square'];
    const col = ['weight', 'weight', 'bias', 'act', 'loss', 'loss'];
    const val = { w: o.w != null ? o.w : O.w, p: r.wx, z: r.z, a: r.a, e: r.error, l: r.loss };
    const dg = o.digits || 2;
    const nodes = ids.map((id, i) => ({ id, x: BP.AX[i], y: 120, w: 184, h: 100, label: lab[i], value: f(val[id], dg), c: col[i], lfs: 26, vfs: 40,
      sub: o.subs ? o.subs[i] : null, sfs: 21, step: flag(o.boxes, i) === true || o.boxes == null ? null : flag(o.boxes, i), bold: o.bold === i }));
    const edges = ids.slice(1).map((id, i) => ({ from: ids[i], to: id }));
    BP.boxes(svg, { nodes, edges });
    const dy = o.subs ? 40 : 0;
    if (o.locals) {
      const loc = [o.x != null ? o.x : O.x, 1, r.da_dz, 1, 2 * r.error];
      const nm = ['∂p/∂w', '∂z/∂p', 'f′(z)', '∂e/∂a', '∂ℓ/∂e'];
      loc.forEach((d, i) => {
        const s = flag(o.locals, i); if (s === false) return;
        const mid = (BP.AX[i] + BP.AX[i + 1]) / 2, st = s === true ? null : s, hot = i === 2;
        BP.text(svg, mid, 236 + dy, nm[i], { c: hot ? 'act' : 'op', fs: 22, fw: 600, step: st });
        BP.text(svg, mid, 270 + dy, `× ${f(d, dg)}`.replace('× −', '× (−') + (d < 0 ? ')' : ''), { c: hot ? 'act' : 'op', fs: 27, fw: 700, step: st });
      });
    }
    if (o.grads) {
      const nm = ['∂ℓ/∂w', '∂ℓ/∂p', '∂ℓ/∂z', '∂ℓ/∂a', '∂ℓ/∂e', '∂ℓ/∂ℓ'];
      const g = { w: r.dw, p: r.dl_dz, z: r.dl_dz, a: r.dl_da, e: r.dl_da, l: 1 };
      ids.forEach((id, i) => {
        const s = flag(o.grads, i); if (s === false) return;
        BP.text(svg, BP.AX[i], 330 + dy, nm[i], { c: 'grad', fs: 22, fw: 600, step: s === true ? null : s });
        BP.text(svg, BP.AX[i], 364 + dy, f(g[id], dg), { c: 'grad', fs: 28, fw: 700, step: s === true ? null : s });
      });
    }
  };

  /* function graph + derivative graph, separate (design reference) */
  const fnPair = (svgF, svgD, key, marks, o = {}) => {
    const A = ACT[key], xr = o.x || [-6, 6], xt = o.xt || [-6, -3, 0, 3, 6];
    const box = [86, 30, 520, 330];
    const GF = Plot.graph(svgF, { x: xr, y: o.fy || [-0.25, 1.25], box, xticks: xt, yticks: o.fyt || [0, 0.5, 1], xlabel: 'z', ylabel: `a = ${o.fl || 'f(z)'}`, fs: 22 });
    GF.curve(A.f, { stroke: Plot.C.act[0] });
    const GD = Plot.graph(svgD, { x: xr, y: o.dy || [-0.1, 1.2], box, xticks: xt, yticks: o.dyt || [0, 0.5, 1], xlabel: 'z', ylabel: `${o.dl || 'f′(z)'}`, fs: 22 });
    if (key === 'relu') {
      Plot.el('line', { x1: GD.sx(xr[0]), y1: GD.sy(0), x2: GD.sx(0), y2: GD.sy(0), stroke: Plot.C.grad[0], 'stroke-width': 4 }, GD.plot);
      Plot.el('line', { x1: GD.sx(0), y1: GD.sy(1), x2: GD.sx(xr[1]), y2: GD.sy(1), stroke: Plot.C.grad[0], 'stroke-width': 4 }, GD.plot);
      Plot.el('circle', { cx: GD.sx(0), cy: GD.sy(0), r: 6, fill: '#fff', stroke: Plot.C.grad[0], 'stroke-width': 3 }, GD.plot);
      Plot.el('circle', { cx: GD.sx(0), cy: GD.sy(1), r: 6, fill: '#fff', stroke: Plot.C.grad[0], 'stroke-width': 3 }, GD.plot);
    } else GD.curve(A.d, { stroke: Plot.C.grad[0] });
    (marks || []).forEach((m) => {
      const g1 = Plot.el('g', m.step ? { 'data-step': m.step } : {}, GF.plot), g2 = Plot.el('g', m.step ? { 'data-step': m.step } : {}, GD.plot);
      Plot.el('circle', { cx: GF.sx(m.z), cy: GF.sy(A.f(m.z)), r: 9, fill: Plot.C.act[0], stroke: '#fff', 'stroke-width': 2.5 }, g1);
      Plot.el('circle', { cx: GD.sx(m.z), cy: GD.sy(A.d(m.z)), r: 9, fill: Plot.C.grad[0], stroke: '#fff', 'stroke-width': 2.5 }, g2);
      Plot.el('text', { x: GD.sx(m.z) + (m.dx || 0), y: GD.sy(A.d(m.z)) + (m.dy || -18), 'font-size': 22, 'font-weight': 700, 'text-anchor': m.anchor || 'middle', fill: Plot.C.grad[2], text: m.text }, g2);
    });
    return { GF, GD };
  };

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 50, part: 7, partTitle: 'Backpropagation', chapterTitle: TITLE, questionStep: 1,
    question: 'Real neurons pass z through an activation before predicting. Does the gradient still get through — and can the activation block it?',
    spec: {
      id: 'c50-01', objective: 'Pose the chapter question: how an activation function changes a neuron’s gradients.',
      notes: {
        explain: 'Chapter 49 used an identity activation. Real networks use ReLU, sigmoid or tanh (Part 5). Today the chain gets one more box.',
        prereq: 'Ch 49 (one-neuron backprop), Part 5 activations (ReLU, sigmoid, tanh and their shapes).',
        ask: '"Which box would you add to the chain from Chapter 49, and where?"',
        expect: 'Between z and the prediction.',
        next: 'What you will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Add one link', d: 'f′(z) joins the chain', c: 'act' },
      { h: 'ReLU', d: 'passes or blocks the gradient', c: 'act' },
      { h: 'Sigmoid', d: 'shrinks it, at most × 0.25', c: 'act' },
      { h: 'Diagnose', d: 'dead and saturated neurons', c: 'grad' },
    ],
    footnote: `Starting point: Ravi’s neuron from Chapter 49 (x = ${f(O.x)}, w = ${f(O.w)}, b = ${f(O.b)}, y = ${f(O.y)}).`,
    spec: {
      id: 'c50-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes.', prereq: 'Ch 49.', next: 'The longer chain.' },
    },
  }));

  /* 3 ─ problem: one more box */
  Deck.slide({
    id: 'c50-03', type: 'problem-statement', valign: 'center', title: 'One more box between z and the prediction',
    subtitle: 'Same neuron as Chapter 49, now with ReLU. The prediction is the activation a = ReLU(z).',
    objective: 'See where the activation sits in the neuron’s computational graph.',
    concepts: ['a = f(z)', 'L = (a − y)²'],
    html: `
    <svg viewBox="0 40 1370 260" style="width:100%"></svg>
    <div class="row" style="gap:60px;margin-top:40px;align-items:baseline">
      <div class="math-md" data-step="1">\\(z = \\cw{w}\\cx{x} + \\cb{b} = ${f(C.relu.z)}\\)</div>
      <div class="math-md" data-step="1">\\(\\ca{a} = \\ca{f}(z) = ${f(C.relu.a)}\\)</div>
      <div class="math-md" data-step="1">\\(\\cl{\\ell} = (\\ca{a} - \\ct{y})^2 = \\cl{${f(C.relu.loss)}}\\)</div>
    </div>
    <div class="statement" data-step="2" style="margin-top:40px">Going backwards, we must also cross the activation.</div>`,
    mount(body) { BP.actChain(body.querySelector('svg'), C.relu, { actName: 'ReLU', subs: ['w', 'p = w·x', 'z = p + b', 'a = f(z)', 'e = a − y', 'ℓ = e²'] }); },
    notes: {
      objective: 'Locate the new box.',
      explain: 'The prediction is now a = f(z), the activation output. For z = 7, ReLU(7) = 7, so every forward number is the same as in Chapter 49.',
      math: 'ℓ = (a − y)² with a = f(wx + b). The course writes the output-neuron prediction ŷ = a.',
      ask: 'What is the local derivative of the new box? (da/dz = f′(z) — it depends on which f.)',
      next: 'The general formula.',
    },
  });

  /* 4 ─ the general formula */
  Deck.slide(T.formula({
    title: 'The activation adds one factor: f′(z)',
    tex: '\\frac{\\partial \\cl{\\ell}}{\\partial \\cw{w}} = \\underbrace{\\frac{\\partial \\cl{\\ell}}{\\partial \\ca{a}}}_{2(a-y)}\\cdot \\underbrace{\\ca{f^{\\prime}(z)}}_{\\text{new}}\\cdot \\underbrace{\\frac{\\partial z}{\\partial \\cw{w}}}_{\\cx{x}} \\qquad \\cg{\\delta} = 2(\\ca{a}-\\ct{y})\\,\\ca{f^{\\prime}(z)}',
    legend: [
      { tex: '\\ca{f^{\\prime}(z)}', meaning: 'slope of the activation at this neuron’s z (local derivative)' },
      { tex: '\\cg{\\delta}', meaning: 'error signal at z, now including the activation' },
      { tex: '\\cg{\\delta}\\,\\cx{x}', meaning: 'weight gradient ∂ℓ/∂w, as in Chapter 49' },
      { tex: '\\cg{\\delta}\\cdot 1', meaning: 'bias gradient ∂ℓ/∂b, as in Chapter 49' },
    ],
    reveal: true,
    spec: {
      id: 'c50-04', objective: 'Write a neuron’s gradient with the activation derivative as an extra chain-rule factor.',
      concepts: ['Activation derivative in the chain'],
      notes: {
        objective: 'One formula for every activation.',
        explain: 'Only the middle factor is new. Everything else is Chapter 49. δ now means ∂ℓ/∂z, which includes f′(z).',
        math: 'δ = ∂ℓ/∂z = ∂ℓ/∂a · da/dz = 2(a − y)·f′(z). Identity: f′ = 1, so δ = 2(a − y) — Chapter 49 exactly.',
        why: 'f′(z) acts like a valve on the gradient: 1 lets it all through, 0 blocks it, 0.25 lets a quarter through.',
        mistakes: 'Using f′(a) instead of f′(z): the slope is taken at the activation’s input.',
        ask: 'Which f has f′ = 1 everywhere? (Identity — the linear neuron.)',
        next: 'ReLU and its derivative.',
      },
    },
  }));

  /* 5 ─ ReLU and ReLU′ (Layout B: two graphs) */
  Deck.slide({
    id: 'c50-05', type: 'graph', title: 'ReLU and its derivative',
    subtitle: 'Left: the activation. Right: its slope, the local derivative.',
    objective: 'Read the ReLU derivative from its graph: 1 for positive z, 0 for negative z.',
    concepts: ['ReLU example', 'Activation derivative in the chain'],
    html: `
    <div class="row" style="gap:40px;align-items:center;margin:10px 0 18px">
      <div style="flex:1"><svg class="gf" viewBox="0 0 560 410" style="width:100%;height:500px"></svg></div>
      <div style="flex:1"><svg class="gd" viewBox="0 0 560 410" style="width:100%;height:500px"></svg></div>
    </div>
    <div class="statement" data-step="3">Positive z: gradient passes (× 1). Negative z: gradient blocked (× 0).</div>`,
    mount(body) {
      fnPair(body.querySelector('.gf'), body.querySelector('.gd'), 'relu', [
        { z: 4, text: 'z > 0: slope 1', dy: -22, step: 1 },
        { z: -1, text: 'z = −1: slope 0', dx: -40, dy: -22, step: 2 },
      ], { fy: [-0.5, 6.5], fyt: [0, 2, 4, 6], fl: 'ReLU(z)', dl: 'ReLU′(z)' });
    },
    notes: {
      objective: 'Function and derivative on separate graphs.',
      explain: 'Left: ReLU(z) = max(0, z). Right: its slope — 1 to the right of 0, 0 to the left. Step 1 marks a positive z = 4 (slope 1; Ravi’s z = 7 is further right, off the plot). Step 2 marks z = −1 (slope 0).',
      math: 'ReLU′(z) = 1 for z > 0, 0 for z < 0. At exactly z = 0 the derivative does not exist; frameworks (and this course’s code) use 0 by convention.',
      mistakes: 'Thinking ReLU′(z) = z for positive z. The slope of a 45° line is 1.',
      ask: 'What is ReLU′(3)? ReLU′(−3)? (1, 0.)',
      next: 'Use it in Ravi’s neuron.',
    },
  });

  /* 6 ─ ReLU active (Layout C) */
  const RL = C.relu;
  Deck.slide(T.derive({
    title: 'ReLU with z = 7: the gradient passes unchanged',
    rows: [
      { lhs: '\\cg{\\delta}', rhs: `2(\\ca{a} - \\ct{y})\\cdot \\ca{\\text{ReLU}^{\\prime}(z)} = 2(${f(RL.a)} - ${f(O.y)}) \\times \\ca{${f(RL.da_dz)}}`, why: `z = ${f(RL.z)} > 0 → slope 1` },
      { lhs: '', rhs: `\\cg{${f(RL.dl_dz)}}`, why: 'same as identity' },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cw{w}}', rhs: `\\cg{\\delta}\\,\\cx{x} = ${f(RL.dl_dz)} \\times ${f(O.x)} = \\cg{${f(RL.dw)}}`, why: 'weight' },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cb{b}}', rhs: `\\cg{\\delta} = \\cg{${f(RL.db)}}`, why: 'bias' },
    ],
    result: 'An active ReLU behaves exactly like the linear neuron of Chapter 49.',
    spec: {
      id: 'c50-06', objective: 'Compute the gradients of a ReLU neuron whose input z is positive.',
      concepts: ['ReLU example', 'Linear example'],
      notes: {
        explain: 'z = 7, ReLU(7) = 7, ReLU′(7) = 1. Multiplying by 1 changes nothing: −8 and −4 again.',
        math: 'δ = 2(7 − 9) × 1 = −4; ∂ℓ/∂w = −4 × 2 = −8; ∂ℓ/∂b = −4.',
        why: 'This is why ReLU networks train well: active units pass gradients at full strength.',
        expect: '−4, −8, −4.',
        next: 'What if z is negative?',
      },
    },
  }));

  /* 7 ─ dead ReLU */
  const D = C.dead.r;
  Deck.slide({
    id: 'c50-07', type: 'worked-example', title: 'ReLU with z < 0: the gradient is blocked',
    subtitle: `Same neuron with bias b = ${f(C.dead.b)}.`,
    objective: 'Show that a ReLU neuron with negative z receives zero gradient even when its loss is large.',
    concepts: ['ReLU example', 'Activation derivative in the chain'],
    html: `
    <svg viewBox="0 40 1370 400" style="width:100%"></svg>
    <div class="row" style="gap:50px;margin-top:20px;justify-content:center;align-items:baseline">
      <div class="math-md" data-step="3">\\(\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cw{w}} = (${f(D.dl_da)}) \\times \\ca{0} \\times ${f(O.x)} = \\cg{0}\\)</div>
    </div>
    <div class="statement" data-step="4" style="margin-top:24px">Loss ${f(D.loss)}, gradient 0: this neuron cannot learn from this example.</div>`,
    mount(body) { BP.actChain(body.querySelector('svg'), D, { actName: 'ReLU', locals: [2, 2, 1, 1, 1], grads: [2, 2, 1, 1, 1, 1], bold: 3 }); },
    notes: {
      objective: 'The "dead ReLU" in numbers.',
      explain: 'z = 3 × 2 − 7 = −1, so a = ReLU(−1) = 0. The error is 0 − 9 = −9 and the loss 81 — much worse than before. Step 1: gradients down to ∂ℓ/∂a = −18. Step 2: the ReLU box multiplies by 0, and everything to its left is 0. Step 3: the formula. Step 4: the consequence.',
      math: 'δ = 2(0 − 9) × ReLU′(−1) = −18 × 0 = 0. ∂ℓ/∂w = 0, ∂ℓ/∂b = 0. Gradient descent leaves w and b unchanged.',
      why: 'If z is negative for EVERY training example, the neuron never updates again: a "dead" neuron. Common causes: large learning rates, a big negative bias. Remedies: Leaky ReLU (small slope for z < 0), careful initialization (Ch 58).',
      mistakes: 'Concluding that zero gradient means zero error. Here the loss is 81.',
      expect: 'Every gradient to the left of the ReLU box is 0.',
      ask: 'Would a different example (larger x) wake the neuron up? (Yes, if it makes z = 3x − 7 positive: x > 7/3.)',
      next: 'Sigmoid.',
    },
  });

  /* 8 ─ sigmoid and σ′ (two graphs) */
  Deck.slide({
    id: 'c50-08', type: 'graph', title: 'Sigmoid and its derivative',
    subtitle: 'The slope is largest at z = 0, and only 0.25 even there.',
    objective: 'Read the sigmoid derivative from its graph: at most 0.25, near 0 for large |z|.',
    concepts: ['Sigmoid example', 'Activation derivative in the chain'],
    html: `
    <div class="row" style="gap:40px;align-items:center;margin:10px 0 18px">
      <div style="flex:1"><svg class="gf" viewBox="0 0 560 410" style="width:100%;height:500px"></svg></div>
      <div style="flex:1"><svg class="gd" viewBox="0 0 560 410" style="width:100%;height:500px"></svg></div>
    </div>
    <div class="statement" data-step="3">Sigmoid never passes more than a quarter of the gradient.</div>`,
    mount(body) {
      fnPair(body.querySelector('.gf'), body.querySelector('.gd'), 'sigmoid', [
        { z: 0, text: 'z = 0: 0.25', anchor: 'start', dx: 16, dy: -10, step: 1 },
        { z: 6, text: 'z = 6: 0.0025', anchor: 'end', dx: 40, dy: -110, step: 2 },
      ], { x: [-8, 8], xt: [-8, -4, 0, 4, 8], fy: [-0.1, 1.1], dy: [-0.02, 0.3], dyt: [0, 0.1, 0.2, 0.3], fl: 'σ(z)', dl: 'σ′(z)' });
    },
    notes: {
      objective: 'Function and derivative, separately.',
      explain: 'σ(z) = 1/(1 + e^−z) squashes z into (0, 1). Its slope σ′(z) = σ(z)(1 − σ(z)) peaks at z = 0 with σ = 0.5: 0.5 × 0.5 = 0.25. At z = 6, σ ≈ 0.9975 and σ′ ≈ 0.0025.',
      math: 'σ′(z) = σ(z)(1 − σ(z)) ≤ 0.25. Note the different y-scales of the two graphs: the derivative axis stops at 0.3.',
      why: 'A sigmoid always shrinks the gradient by at least 4×. Stack ten of them and the gradient shrinks by at least 4¹⁰ ≈ a million (Chapter 54).',
      ask: 'Where is σ′ largest? Where is it nearly zero? (z = 0; |z| large — "saturated".)',
      next: 'A sigmoid neuron with numbers.',
    },
  });

  /* 9 ─ sigmoid worked example */
  const SG = C.sig, SR = SG.r;
  Deck.slide(T.derive({
    title: 'Sigmoid neuron: will the house sell within 30 days?',
    intro: `x = ${f(SG.x)} (1,000 sq. ft.), w = ${f(SG.w)}, b = ${f(SG.b)} → z = ${f(SR.z)}, a = σ(0) = ${f(SR.a)}. It sold: y = ${f(SG.y)}. Loss (${f(SR.a)} − 1)² = ${f(SR.loss)}.`,
    rows: [
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\ca{a}}', rhs: `2(${f(SR.a)} - ${f(SG.y)}) = ${f(SR.dl_da)}`, why: 'loss → activation' },
      { lhs: '\\ca{\\sigma^{\\prime}(z)}', rhs: `${f(SR.a)} \\times (1 - ${f(SR.a)}) = \\ca{${f(SR.da_dz)}}`, why: 'σ(1 − σ) at z = 0' },
      { lhs: '\\cg{\\delta}', rhs: `${f(SR.dl_da)} \\times ${f(SR.da_dz)} = \\cg{${f(SR.dl_dz)}}`, why: 'cross the activation' },
      { lhs: '\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cw{w}},\\ \\dfrac{\\partial \\cl{\\ell}}{\\partial \\cb{b}}', rhs: `${f(SR.dl_dz)} \\times ${f(SG.x)} = \\cg{${f(SR.dw)}},\\quad \\cg{${f(SR.db)}}`, why: 'x = 1, so equal' },
    ],
    result: 'The sigmoid passed only a quarter of the gradient that reached it.',
    spec: {
      id: 'c50-09', objective: 'Compute the weight and bias gradients of a sigmoid neuron by hand.',
      concepts: ['Sigmoid example'],
      notes: {
        objective: 'A full sigmoid calculation with easy numbers.',
        explain: 'z = 2 × 1 − 2 = 0, a = σ(0) = 0.5. ∂ℓ/∂a = 2(0.5 − 1) = −1. σ′(0) = 0.25. δ = −0.25. ∂ℓ/∂w = −0.25 × 1 = −0.25, ∂ℓ/∂b = −0.25.',
        math: 'Squared loss with a sigmoid output is used here to keep one loss throughout Part 7. For classification, Part 9’s cross-entropy is usual; with it, the σ′ factor cancels (δ = a − y).',
        mistakes: 'Using σ′(z) = σ(z) or computing σ′ at a instead of at z.',
        expect: '−1, 0.25, −0.25, −0.25.',
        ask: 'Both gradients are negative. Which way do w and b move? (Up, raising z and the predicted probability.)',
        next: 'What if the neuron is confidently wrong?',
      },
    },
  }));

  /* 10 ─ saturated sigmoid */
  const SW = C.sigWrong, WR = SW.r;
  Deck.slide({
    id: 'c50-10', type: 'worked-example', title: 'Saturated sigmoid: badly wrong, tiny gradient',
    subtitle: `b = ${f(SW.b)} → z = ${f(WR.z)}; the neuron says “sells” (a ≈ ${f(WR.a, 4)}) but the house did not sell (y = 0).`,
    objective: 'Show that a saturated sigmoid neuron receives a tiny gradient even when it is confidently wrong.',
    concepts: ['Sigmoid example', 'Activation derivative in the chain'],
    html: `
    <svg viewBox="0 40 1370 400" style="width:100%"></svg>
    <div class="math-md" data-step="3" style="text-align:center;margin-top:16px">\\(\\dfrac{\\partial \\cl{\\ell}}{\\partial \\cw{w}} = ${f(WR.dl_da, 4)} \\times \\ca{${f(WR.da_dz, 4)}} \\times ${f(SW.x)} \\approx \\cg{${f(WR.dw, 4)}}\\)</div>
    <div class="statement" data-step="4" style="margin-top:24px">Loss ≈ ${f(WR.loss, 2)}, yet σ′ passes only 1% of what it passed at z = 0.</div>`,
    mount(body) { BP.actChain(body.querySelector('svg'), WR, { w: SW.w, x: SW.x, actName: 'Sigmoid', digits: 4, locals: [2, 2, 1, 1, 1], grads: [2, 2, 1, 1, 1, 1], bold: 3 }); },
    notes: {
      objective: 'Saturation in numbers.',
      explain: 'z = 2 + 4 = 6, a = σ(6) ≈ 0.9975. Target 0: the error is ≈ 0.9975, the loss ≈ 0.995 — almost the worst possible. ∂ℓ/∂a ≈ 1.995 is large. But σ′(6) ≈ 0.0025 shrinks it: δ ≈ 0.0049. Gradients ≈ 0.0049 each.',
      math: 'σ′(6) = σ(6)(1 − σ(6)) ≈ 0.9975 × 0.0025 ≈ 0.00247, about 1% of σ′(0) = 0.25 (ratio ≈ 101). Compare: on slide 9 the error was 0.5 and the gradient 0.25; here the error is twice as large (≈ 1) but the gradient is ≈ 50× smaller (0.0049).',
      why: 'Saturated sigmoids learn very slowly exactly when they are most wrong. One reason ReLU replaced sigmoid in hidden layers, and cross-entropy (which cancels σ′) is used for sigmoid outputs.',
      ask: 'Compare with the dead ReLU: blocked completely vs. shrunk 400×. Which is worse? (Dead ReLU, but both stall learning.)',
      next: 'All activations side by side.',
    },
  });

  /* 11 ─ comparison table */
  Deck.slide(T.compare({
    title: 'How each activation scales the gradient',
    cols: ['Activation', 'Local derivative', 'Largest value', 'Our example'],
    rows: [
      ['Identity', '1', '1', `δ = ${f(R.dl_dz)}`],
      ['ReLU, z > 0', '1', '1', `z = 7: δ = ${f(RL.dl_dz)}`],
      ['ReLU, z < 0', '0', '—', `z = −1: δ = <b class="c-grad">0</b>`],
      ['Sigmoid', 'σ(1 − σ)', '0.25 (z = 0)', `z = 0: δ = ${f(SR.dl_dz)}`],
      ['Tanh', '1 − tanh²z', '1 (z = 0)', 'saturates like sigmoid'],
    ],
    reveal: true,
    statement: 'The activation’s slope decides how much gradient flows back.',
    spec: {
      id: 'c50-11', objective: 'Compare how identity, ReLU, sigmoid and tanh scale the gradient through a neuron.',
      concepts: ['Activation derivative in the chain', 'Linear example', 'Sigmoid example', 'ReLU example'],
      notes: {
        explain: 'One row per click. Identity and active ReLU pass everything; inactive ReLU blocks; sigmoid passes at most a quarter; tanh passes up to all of it near 0 but saturates for large |z|.',
        math: 'tanh′(z) = 1 − tanh²(z), maximum 1 at z = 0.',
        ask: 'Which activations make deep networks hard to train, and why? (Sigmoid/tanh: repeated factors < 1 — Chapter 54.)',
        next: 'Try every activation yourself.',
      },
    },
  }));

  /* 12 ─ calculator (Layout D) */
  Deck.slide({
    id: 'c50-12', type: 'interactive-calculator', tag: 'Try it', title: 'Activation backpropagation calculator',
    objective: 'Switch the activation and move z to see how the local derivative f′(z) scales the neuron’s gradients.',
    concepts: ['Activation derivative in the chain'],
    html: `
    <style>[data-id="c50-12"] .abtn{min-width:0;padding-left:14px;padding-right:14px;font-size:21px} [data-id="c50-12"] .abtn.on{border-color:var(--act);color:var(--act-t, #087477);font-weight:700}</style>
    <div class="row" style="gap:30px;align-items:center;height:100%">
      <div style="flex:2.4"><svg viewBox="0 40 1370 380" style="width:100%"></svg>
        <div class="row" style="gap:36px;margin-top:10px;justify-content:center">
          <div class="readout"><div class="label">Activation slope</div><div class="v fp" style="color:#087477"></div></div>
          <div class="readout"><div class="label">Weight gradient</div><div class="v gw" style="color:var(--grad-t)"></div></div>
          <div class="readout"><div class="label">Bias gradient</div><div class="v gb" style="color:var(--grad-t)"></div></div>
          <div class="readout"><div class="label">Loss</div><div class="v ll" style="color:var(--loss-t)"></div></div>
        </div></div>
      <div class="col card" style="flex:.85">
        <div class="btns ab" style="margin-bottom:10px"></div>
        <div class="io-in calc ctl-host"></div>
        <div class="btns" style="margin-top:10px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), ab = body.querySelector('.ab');
      const st = { act: 'relu' };
      ab.innerHTML = Object.keys(ACT).map((k) => `<button class="btn abtn" data-k="${k}">${ACT[k].name}</button>`).join('');
      let vals = null;
      const draw = (v) => {
        vals = v || vals;
        const r = P7.neuron({ x: vals.x, w: vals.w, b: vals.b, y: vals.y, act: st.act });
        svg.innerHTML = '';
        BP.actChain(svg, r, { w: vals.w, x: vals.x, actName: ACT[st.act].name, locals: true, grads: true, digits: 3 });
        ab.querySelectorAll('.abtn').forEach((b) => b.classList.toggle('on', b.dataset.k === st.act));
        body.querySelector('.fp').textContent = f(r.da_dz, 3); body.querySelector('.gw').textContent = f(r.dw, 3);
        body.querySelector('.gb').textContent = f(r.db, 3); body.querySelector('.ll').textContent = f(r.loss, 3);
      };
      const ctl = UI.controls(body.querySelector('.ctl-host'), [
        { key: 'b', name: 'Bias b', min: -10, max: 6, step: 0.1, value: O.b, color: 'bias', decimals: 2 },
        { key: 'w', name: 'Weight w', min: -4, max: 6, step: 0.1, value: O.w, color: 'weight', decimals: 2 },
        { key: 'x', name: 'Input x', min: 0, max: 4, step: 0.1, value: O.x, color: 'input', decimals: 2, unit: '1,000 sq. ft.' },
        { key: 'y', name: 'Target y', min: 0, max: 12, step: 0.1, value: O.y, color: 'navy', decimals: 2, unit: '₹10 lakh' },
      ], ctx, draw);
      ctx.on(ab, 'click', (e) => { const b = e.target.closest('.abtn'); if (!b) return; st.act = b.dataset.k; draw(); });
      ctx.on(body.querySelector('.reset'), 'click', () => { st.act = 'relu'; ctl.reset(); });
    },
    notes: {
      objective: 'Experiment: the activation slope as a valve.',
      explain: 'All numbers come from NN.part07.neuron. The teal factor under the activation box is f′(z).',
      experiments: ['ReLU: lower b below −6 — z turns negative and every gradient left of the activation becomes 0.', 'Sigmoid: set y = 1 and b = −6, then raise b — watch f′(z) peak at 0.25 when z = 0 (b = −6 with w = 3, x = 2).', 'Sigmoid with y = 0 and b = 6: loss near 1, gradients near 0 (saturation).', 'Tanh vs sigmoid at z = 0: f′ = 1 vs 0.25.'],
      ask: 'Find a setting where ReLU and identity give different gradients. (Any with z < 0.)',
      expect: 'Default ReLU: f′ = 1, −8, −4, loss 4.',
      next: 'A common misconception.',
    },
  });

  /* 13 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Zero gradient means the neuron is right?',
    myth: 'If ∂ℓ/∂w = 0, the neuron has nothing left to learn — its prediction must be good.',
    fact: `A dead ReLU has gradient <b>0</b> with loss <b>${f(D.loss)}</b>. The activation slope f′(z) = 0 blocked the signal; the error is still there.`,
    why: 'Always check the loss, not just the gradient. A near-zero gradient can mean “at a minimum” or “blocked/saturated”.',
    spec: {
      id: 'c50-13', objective: 'Distinguish a zero gradient caused by a correct prediction from one caused by a blocking activation.',
      notes: {
        explain: 'Two very different reasons for zero gradient: e = 0 (perfect prediction, Chapter 49 calculator with w = 4), or f′(z) = 0 (dead ReLU). Same symptom in the gradient, opposite situations in the loss.',
        math: 'δ = 2e·f′(z). The product is 0 if EITHER factor is 0.',
        ask: 'Which factor is zero in each case? (e for the perfect neuron, f′ for the dead one.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 14 ─ check: tanh */
  const TQ = C.tanhQ, TR = TQ.r;
  Deck.slide(T.check({
    question: `A tanh neuron: \\(x = ${f(TQ.x)},\\ w = ${f(TQ.w)},\\ b = ${f(TQ.b)}\\), target \\(y = ${f(TQ.y)}\\), loss \\(\\ell = (a - y)^2\\). Find \\(z\\), \\(a\\), \\(\\tanh'(z)\\), \\(\\delta\\), \\(\\partial\\ell/\\partial w\\) and \\(\\partial\\ell/\\partial b\\).`,
    work: '<div class="label" style="font-family:var(--font)">Hint</div><div>\\(\\tanh 0 = 0,\\qquad \\tanh\'(z) = 1 - \\tanh^2 z\\)</div>',
    answer: `\\(z = ${f(TQ.w)} \\times ${f(TQ.x)} + (${f(TQ.b)}) = ${f(TR.z)}\\)<br>\\(a = \\tanh 0 = \\mathbf{${f(TR.a)}}\\)<br>\\(\\partial\\ell/\\partial a = 2(0 - 0.5) = ${f(TR.dl_da)}\\)<br>\\(\\tanh'(0) = 1 - 0^2 = \\mathbf{${f(TR.da_dz)}}\\)<br>\\(\\delta = ${f(TR.dl_da)} \\times ${f(TR.da_dz)} = \\mathbf{${f(TR.dl_dz)}}\\)<br>\\(\\partial\\ell/\\partial w = \\delta x = \\mathbf{${f(TR.dw)}}\\)<br>\\(\\partial\\ell/\\partial b = \\delta = \\mathbf{${f(TR.db)}}\\)`,
    spec: {
      id: 'c50-14', objective: 'Compute the gradients of a tanh neuron, including the activation derivative.',
      notes: {
        explain: 'tanh(0) = 0 and tanh′(0) = 1: the gradient passes in full at z = 0 — unlike sigmoid, which would pass only 0.25.',
        expect: 'z = 0, a = 0, tanh′ = 1, δ = −1, ∂ℓ/∂w = −1, ∂ℓ/∂b = −1.',
        mistakes: 'Using the sigmoid derivative formula for tanh.',
        next: 'Vocabulary.',
      },
    },
  }));

  /* 15 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the terms',
    rows: [
      ['the valve on the gradient', 'activation derivative', '\\(f\'(z)\\)', 'c-act', 'this chapter'],
      ['error signal after the valve', 'delta', '\\(\\delta = 2(a - y)\\, f\'(z)\\)', 'c-grad', 'Chapter 49'],
      ['a neuron that never updates', 'dead ReLU', '\\(z < 0 \\Rightarrow f\' = 0\\)', '', 'this chapter'],
      ['stuck at the flat ends', 'saturation', '\\(\\sigma\'(z) \\approx 0\\)', '', 'this chapter'],
    ],
    spec: {
      id: 'c50-15', objective: 'Map story words to the terms of activation backpropagation.',
      notes: { explain: 'One row per click. Dead ReLU and saturation return in Chapter 54 (gradient flow) and Chapter 58 (initialization).', next: 'Summary.' },
    },
  }));

  /* 16 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 50 in four takeaways',
    lines: [
      { h: 'One more factor', d: 'δ = 2(a − y) · f′(z)', c: 'act' },
      { h: 'ReLU passes or blocks', d: '× 1 for z > 0, × 0 for z < 0', c: 'act' },
      { h: 'Sigmoid shrinks', d: 'at most × 0.25; ≈ 0 when saturated', c: 'act' },
      { h: 'Zero gradient ≠ correct', d: `dead ReLU: loss ${f(D.loss)}, gradient 0`, c: 'grad' },
    ],
    next: { num: 51, title: 'Backpropagation through two connected neurons', text: 'One neuron feeds another: the gradient reaching the first neuron passes through the second neuron’s weight.' },
    spec: {
      id: 'c50-16', objective: 'Consolidate the chapter and preview Chapter 51.',
      notes: { explain: 'Reveal the four takeaways.', ask: '"If neuron 1 feeds neuron 2 through a weight v, what local derivative connects them?" (v.)', next: 'Chapter 51.' },
    },
  }));
})();
