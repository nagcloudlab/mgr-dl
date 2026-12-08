/* ===========================================================
   Chapter 77 — Recurrent neural networks       (Part 11 · OPTIONAL)
   Story: Ravi tracks the average sale price in one neighbourhood month by month and wants a model that
   reads the months IN ORDER, carrying a memory forward.
   Scalar RNN h_t = tanh(w_x x_t + w_h h_{t−1} + b), unrolled over three months.
   Numbers: NN.ex.p11.ch77; maths NN.part11.rnnUnroll / bptt.
   =========================================================== */
(function () {
  const S = NN.scalar, P = NN.part11, X = NN.ex.p11.ch77;
  const ST = X.steps, PR = X.p, BP = X.bptt;
  const f3 = (v) => S.fmt(v, 3);
  const sub = (i) => '₀₁₂₃₄₅₆₇₈₉'[i];

  /** the unrolled RNN: inputs below, hidden states in a row, shared weights on the arrows */
  const unrolled = (svg, o) => {
    o = o || {};
    const xs = [380, 760, 1140], y = 150, nodes = [{ id: 'h0', x: 75, y, w: 130, h: 110, label: 'h₀', sub: f3(PR.h0), color: 'act', fs: 30, sfs: 26 }];
    xs.forEach((x, i) => {
      nodes.push({ id: 'h' + (i + 1), x, y, w: 200, h: 110, label: `h${sub(i + 1)}`, sub: '', color: 'act', step: o.steps ? o.steps[i] : null, fs: 30, sfs: 26 });
      nodes.push({ id: 'x' + (i + 1), x, y: 360, w: 200, h: 100, label: `x${sub(i + 1)} · ${X.months[i].slice(0, 3)}`, sub: S.fmt(X.xs[i], 1), color: 'input', step: o.steps ? o.steps[i] : null, fs: 26, sfs: 26 });
    });
    const edges = [];
    xs.forEach((_, i) => {
      edges.push({ from: 'h' + i, to: 'h' + (i + 1), step: o.steps ? o.steps[i] : null, label: `wₕ = ${S.fmt(PR.wh, 1)}`, fs: 22 });
      edges.push({ from: 'x' + (i + 1), to: 'h' + (i + 1), dir: 'v', step: o.steps ? o.steps[i] : null });
    });
    const N = Plot.flow(svg, { nodes, edges });
    xs.forEach((x, i) => Plot.el('text', Object.assign({ x: x + 14, y: 272, 'font-size': 22, 'font-weight': 600, fill: Plot.C.weight[2], text: `wₓ = ${S.fmt(PR.wx, 1)}` }, o.steps ? { 'data-step': o.steps[i] } : {}), svg));
    return {
      N,
      set(steps, upto) { steps.forEach((s, i) => { N['h' + (i + 1)].t2.textContent = i < upto ? f3(s.h) : '?'; N['x' + (i + 1)].t2.textContent = S.fmt(s.x, 2); }); },
    };
  };

  Deck.chapter({ id: 'c77', part: 11, num: 77, title: 'Recurrent neural networks', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 77, part: 11, partTitle: 'Advanced architectures', chapterTitle: 'Recurrent neural networks', questionStep: 1,
    question: 'Ravi has the neighbourhood’s average sale price for January, February and March. Prices were rising. How can a network read the months in order and remember what it has seen?',
    spec: {
      id: 'c77-01', objective: 'Pose the chapter question: how can a network process a sequence while remembering earlier steps?',
      notes: {
        prereq: 'A neuron with tanh (Ch 30), the chain rule (Ch 47), vanishing gradients (Ch 54).',
        explain: 'Sequences are data where order carries meaning: monthly prices, words in a listing, sensor readings. We stay close to Ravi: a short series of monthly prices in ₹ crore (synthetic).',
        ask: '"Are the sequences 0.5, 0.6, 0.8 and 0.8, 0.6, 0.5 the same information?"',
        expect: 'Same numbers, opposite trends: rising versus falling. Order matters.',
        next: 'Objectives.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Hidden state', d: 'a memory passed from step to step', c: 'act' },
      { h: 'Unroll by hand', d: 'three months, three tanh neurons', c: 'input' },
      { h: 'Shared weights', d: 'the same wₓ, wₕ, b at every step', c: 'weight' },
      { h: 'Gradients through time', d: 'and why they vanish', c: 'grad' },
    ],
    footnote: 'Optional chapter. One scalar hidden state, so every number fits on a slide.',
    spec: { id: 'c77-02', objective: 'State what learners will be able to do by the end of the chapter.', notes: { explain: 'Four outcomes.', next: 'The data.' } },
  }));

  /* 3 ─ sequential data */
  Deck.slide({
    id: 'c77-03', type: 'problem-statement', scene: 'Scene 1', title: 'Sequential data: order carries meaning',
    subtitle: 'Average sale price in one neighbourhood, month by month (synthetic numbers).',
    objective: 'Recognise sequential data and why a fixed-size dense input handles it poorly.',
    concepts: ['Sequential data', 'Time steps'],
    html: `
    <div class="row" style="gap:70px;align-items:center">
      <table class="data" style="flex:1;font-size:34px"><tr><th style="text-align:left">Time step t</th><th style="text-align:left">Month</th><th>Average price xₜ<span class="unit">₹ crore</span></th></tr>
        ${X.xs.map((x, i) => `<tr><td style="text-align:left">${i + 1}</td><td style="text-align:left">${X.months[i]}</td><td class="c-input b">${S.fmt(x, 1)}</td></tr>`).join('')}</table>
      <div class="col">
        <p class="lead" data-step="1">Next year: 12 months. A listing: 40 words. The length changes.</p>
        <div class="statement" data-step="2" style="margin-top:26px">Read one step at a time — and keep a memory.</div>
      </div>
    </div>`,
    notes: {
      objective: 'Define the data type of the chapter.',
      explain: 'A synthetic series: average sale price in one neighbourhood, ₹0.5, 0.6 and 0.8 crore (₹50, 60, 80 lakh). Each month is one time step t. Step 1: a dense network needs a fixed number of inputs; sequences vary in length, and the same pattern (a rise) can appear at any position. Step 2: the idea of this chapter.',
      math: 'A sequence x₁, x₂, …, x_T; T is its length.',
      next: 'The memory: the hidden state.',
    },
  });

  /* 4 ─ hidden state and the recurrence (formula) */
  Deck.slide(T.formula({
    title: 'One neuron, applied every month, with a memory',
    tex: '\\ca{h_t} = \\tanh\\big(\\cw{w_x}\\,\\cx{x_t} + \\cw{w_h}\\,\\ca{h_{t-1}} + \\cb{b}\\big)',
    legend: [
      { tex: '\\cx{x_t}', meaning: 'the input at time step t (this month’s price)' },
      { tex: '\\ca{h_{t-1}}', meaning: 'the hidden state from the previous step — the memory; h₀ = 0' },
      { tex: '\\cw{w_x},\\ \\cw{w_h}', meaning: 'input weight and recurrent weight (memory → memory)' },
      { tex: '\\cb{b}', meaning: 'bias' },
      { tex: '\\ca{h_t}', meaning: 'the new hidden state: a summary of x₁ … xₜ' },
    ],
    reveal: true,
    spec: {
      id: 'c77-04', objective: 'Read the recurrent update of the hidden state term by term.',
      concepts: ['Hidden state', 'Recurrent connections'],
      notes: {
        explain: 'This is a single tanh neuron (Chapter 30) with two inputs: today’s x_t and yesterday’s own output h_{t−1}. That feedback is the recurrent connection. Reveal one symbol per click.',
        math: 'Values here: w_x = 0.5, w_h = 0.8, b = 0, h₀ = 0. Real RNNs use vectors: h_t = tanh(W_x x_t + W_h h_{t−1} + b); the scalar case shows every idea.',
        why: 'h_t is bounded in (−1, 1) by tanh, so the memory cannot grow without limit.',
        next: 'Unroll it over the three months.',
      },
    },
  }));

  /* 5 ─ unrolling diagram */
  Deck.slide({
    id: 'c77-05', type: 'architecture-diagram', title: 'Unrolling: the same neuron, three times',
    subtitle: 'Each box hₜ is the same tanh neuron, drawn once per month. “?” = not computed yet.',
    objective: 'Draw an RNN unrolled over time and identify that the same weights are reused at every step.',
    concepts: ['Unrolling', 'Parameter sharing over time', 'Recurrent connections'],
    html: `<svg viewBox="0 0 1300 430" style="width:100%"></svg>
      <div class="statement" data-step="4" style="margin-top:14px">Three copies, <b>one</b> set of weights: wₓ, wₕ, b.</div>`,
    mount(body) { const u = unrolled(body.querySelector('svg'), { steps: [1, 2, 3] }); u.set(ST, 0); },
    notes: {
      objective: 'Unrolling turns a loop into a chain we can compute and differentiate.',
      explain: 'Each click adds one month: the input x_t arrives from below (weight w_x) and the previous hidden state from the left (weight w_h). The arrows labelled w_h are the recurrent connection drawn out in time.',
      why: 'Parameter sharing over time: the same three numbers handle January and March — like a CNN kernel shared across positions (Chapter 76), but across time. The model can read sequences of any length with the same parameters.',
      next: 'Compute the first step.',
    },
  });

  /* 6 ─ step 1 by hand */
  const s1 = ST[0], s2 = ST[1], s3 = ST[2];
  Deck.slide(T.derive({
    title: 'January: the first step',
    intro: `\\(\\cx{x_1} = ${S.fmt(s1.x, 1)}\\), \\(\\ca{h_0} = 0\\), \\(\\cw{w_x} = ${S.fmt(PR.wx, 1)}\\), \\(\\cw{w_h} = ${S.fmt(PR.wh, 1)}\\), \\(\\cb{b} = 0\\).`,
    rows: [
      { lhs: 'z_1', rhs: '\\cw{w_x}\\cx{x_1} + \\cw{w_h}\\ca{h_0} + \\cb{b}', why: 'weighted sum, as in every neuron' },
      { lhs: '', rhs: `(${S.fmt(PR.wx, 1)})(${S.fmt(s1.x, 1)}) + (${S.fmt(PR.wh, 1)})(0) + 0`, why: 'substitute' },
      { lhs: '', rhs: `${S.fmt(PR.wx * s1.x, 2)} + 0 + 0 = ${S.fmt(s1.z, 2)}`, why: 'products first, then the sum' },
      { lhs: '\\ca{h_1}', rhs: `\\tanh(${S.fmt(s1.z, 2)}) \\approx \\ca{${f3(s1.h)}}`, why: 'activation' },
    ],
    result: 'With no memory yet, h₁ depends only on January.',
    spec: {
      id: 'c77-06', objective: 'Compute the first hidden state of an RNN by hand.',
      concepts: ['Hidden state', 'Time steps'],
      notes: { explain: 'z₁ = 0.5 × 0.5 + 0.8 × 0 + 0 = 0.25; h₁ = tanh(0.25) ≈ 0.245.', math: 'tanh(0.25) = 0.24492…', expect: 'h₁ ≈ 0.245.', next: 'February and March use the memory.' },
    },
  }));

  /* 7 ─ steps 2 and 3 */
  Deck.slide(T.derive({
    title: 'February and March: the memory joins in',
    rows: [
      { lhs: 'z_2', rhs: `(${S.fmt(PR.wx, 1)})(\\cx{${S.fmt(s2.x, 1)}}) + (${S.fmt(PR.wh, 1)})(\\ca{${f3(s1.h)}}) = ${S.fmt(PR.wx * s2.x, 2)} + ${f3(PR.wh * s1.h)} = ${f3(s2.z)}`, why: 'h₁ carries January forward' },
      { lhs: '\\ca{h_2}', rhs: `\\tanh(${f3(s2.z)}) \\approx \\ca{${f3(s2.h)}}`, why: '' },
      { lhs: 'z_3', rhs: `(${S.fmt(PR.wx, 1)})(\\cx{${S.fmt(s3.x, 1)}}) + (${S.fmt(PR.wh, 1)})(\\ca{${f3(s2.h)}}) = ${S.fmt(PR.wx * s3.x, 2)} + ${f3(PR.wh * s2.h)} = ${f3(s3.z)}`, why: 'h₂ carries January and February' },
      { lhs: '\\ca{h_3}', rhs: `\\tanh(${f3(s3.z)}) \\approx \\ca{${f3(s3.h)}}`, why: 'a summary of all three months' },
    ],
    result: `h₃ ≈ ${f3(s3.h)} depends on every month — a readout neuron can turn it into a forecast.`,
    spec: {
      id: 'c77-07', objective: 'Compute later hidden states using the previous state as an extra input.',
      concepts: ['Hidden state', 'Recurrent connections', 'Unrolling'],
      notes: {
        explain: 'z₂ = 0.30 + 0.8 × 0.245 = 0.496 → h₂ ≈ 0.459. z₃ = 0.40 + 0.8 × 0.459 = 0.767 → h₃ ≈ 0.645. Carry full precision; the rounded values give the same three decimals.',
        math: 'h₃ = tanh(w_x x₃ + w_h tanh(w_x x₂ + w_h tanh(w_x x₁))) — a nested function of all inputs.',
        why: 'For a forecast, add an output neuron ŷ = v·h₃ + c and train all weights on many past sequences with MSE — exactly Parts 3–8.',
        expect: 'h₂ ≈ 0.459, h₃ ≈ 0.645.',
        next: 'Watch it step by step.',
      },
    },
  }));

  /* 8 ─ RNN sequence stepper (player) */
  Deck.slide({
    id: 'c77-08', type: 'animation', title: 'RNN sequence stepper',
    objective: 'Step through an RNN over time and watch the hidden state accumulate information.',
    concepts: ['Time steps', 'Hidden state', 'Unrolling'],
    html: `<svg viewBox="0 0 1300 430" style="width:100%"></svg>
      <div class="math-md eq" style="text-align:center;min-height:60px;margin-top:6px"></div>
      <div class="ply" style="margin-top:8px"></div>`,
    mount(body, ctx) {
      const u = unrolled(body.querySelector('svg')), eq = body.querySelector('.eq');
      UI.player(body.querySelector('.ply'), 3, (k) => {
        u.set(ST, k);
        [1, 2, 3].forEach((i) => u.N['h' + i].rect.setAttribute('stroke-width', i === k ? 5 : 2));
        if (!k) { eq.innerHTML = ''; return; }
        const s = ST[k - 1];
        Deck.tex(eq, `\\ca{h_${k}} = \\tanh\\big(${S.fmt(PR.wx, 1)} \\cdot \\cx{${S.fmt(s.x, 1)}} + ${S.fmt(PR.wh, 1)} \\cdot \\ca{${f3(s.hPrev)}}\\big) = \\tanh(${f3(s.z)}) \\approx \\ca{${f3(s.h)}}`);
      }, ctx);
    },
    notes: {
      objective: 'The forward pass through time, one month per press.',
      explain: 'Press Next: the current hidden state is outlined and its calculation shown below. The same weights are used every time; only x_t and h_{t−1} change.',
      experiments: ['Ask for the next value before pressing Next.', 'Ask: if February’s price had been 0.9, which hidden states would change? (h₂ and h₃ — never h₁.)'],
      next: 'Change the weights yourself.',
    },
  });

  /* 9 ─ calculator */
  Deck.slide({
    id: 'c77-09', type: 'interactive-calculator', tag: 'Try it', title: 'How much does the memory matter?',
    subtitle: 'Same three months. Change the recurrent weight wₕ and the input weight wₓ.',
    objective: 'Explore how the recurrent weight controls how strongly earlier months influence the final hidden state.',
    concepts: ['Recurrent connections', 'Hidden state'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.4"><svg viewBox="0 0 900 540" style="width:100%"></svg></div>
      <div class="col">
        <div class="card" style="padding:14px 22px"><div class="calc"></div>
          <table class="data compact" style="width:100%;font-size:28px;margin-top:6px"><tr style="text-transform:none"><th style="text-align:left;text-transform:none">t</th><th style="text-transform:none">zₜ</th><th style="text-transform:none">hₜ</th></tr><tbody class="tb"></tbody></table>
          <div class="btns" style="margin-top:8px"><button class="btn reset">Reset</button></div></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 3], y: [-1, 1], box: [110, 40, 740, 410], xticks: [0, 1, 2, 3], yticks: [-1, -0.5, 0, 0.5, 1], xlabel: 'time step t', ylabel: 'hidden state hₜ', fs: 24 });
      const line = Plot.el('path', { fill: 'none', stroke: Plot.C.act[0], 'stroke-width': 4 }, G.plot);
      const dots = [0, 1, 2, 3].map(() => Plot.el('circle', { r: 10, fill: Plot.C.act[0], stroke: '#FFFFFF', 'stroke-width': 3 }, G.over));
      const labs = [0, 1, 2, 3].map(() => Plot.el('text', { 'font-size': 24, 'font-weight': 700, fill: Plot.C.act[2], 'text-anchor': 'middle' }, G.over));
      UI.controls(body.querySelector('.calc'), [
        { key: 'wh', name: 'Recurrent weight wₕ', min: -2, max: 2, step: 0.1, value: PR.wh, color: 'weight', decimals: 1 },
        { key: 'wx', name: 'Input weight wₓ', min: -2, max: 2, step: 0.1, value: PR.wx, color: 'weight', decimals: 1 },
      ], ctx, ({ wh, wx }) => {
        const st = P.rnnUnroll(X.xs, { wx, wh, b: 0, h0: 0 }), hs = [0, ...st.map((s) => s.h)];
        line.setAttribute('d', hs.map((h, t) => `${t ? 'L' : 'M'}${G.sx(t)},${G.sy(h)}`).join(' '));
        hs.forEach((h, t) => { dots[t].setAttribute('cx', G.sx(t)); dots[t].setAttribute('cy', G.sy(h)); labs[t].setAttribute('x', G.sx(t)); labs[t].setAttribute('y', G.sy(h) + (h >= 0 ? -20 : 38)); labs[t].textContent = f3(h); });
        body.querySelector('.tb').innerHTML = st.map((s) => `<tr><td style="text-align:left">${s.t}</td><td>${f3(s.z)}</td><td class="c-act b">${f3(s.h)}</td></tr>`).join('');
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Feel what the recurrent weight does.',
      explain: 'The chart shows h₀ … h₃ for the three months; the table gives z and h. Values are computed live with NN.part11.rnnUnroll.',
      experiments: [
        'Default (w_h 0.8, w_x 0.5): 0.245, 0.459, 0.645.',
        'w_h = 0: no memory — h_t = tanh(0.5 x_t): 0.245, 0.291, 0.380.',
        'w_h = 2: memory dominates; h saturates near 1 (tanh’s flat part).',
        'w_h = −1: the memory pushes the other way; h₂ and h₃ shrink.',
        'w_x = 0: the inputs are ignored; h stays 0.',
      ],
      why: 'Training chooses w_x, w_h and b so that h_T holds what is useful for the prediction.',
      next: 'How does training reach back in time?',
    },
  });

  /* 10 ─ backpropagation through time */
  Deck.slide(T.derive({
    title: 'Backpropagation through time',
    intro: 'To learn from January, the gradient must travel back from h₃ through every step. \\(\\partial h_3 / \\partial h_0\\) = how much h₃ moves when h₀ moves a little.',
    rows: [
      { lhs: '\\dfrac{\\partial \\ca{h_t}}{\\partial \\ca{h_{t-1}}}', rhs: '\\cw{w_h}\\,(1 - \\ca{h_t}^2)', why: 'chain rule through one step (tanh′ = 1 − tanh²)' },
      { lhs: '\\dfrac{\\partial \\ca{h_3}}{\\partial \\ca{h_0}}', rhs: '\\dfrac{\\partial h_3}{\\partial h_2}\\cdot\\dfrac{\\partial h_2}{\\partial h_1}\\cdot\\dfrac{\\partial h_1}{\\partial h_0}', why: 'one factor per step' },
      { lhs: '', rhs: BP.factors.slice().reverse().map((f, i) => `\\underbrace{${f3(f)}}_{t=${3 - i}}`).join(' \\cdot '), why: `0.8 × (1 − hₜ²) for t = 3, 2, 1` },
      { lhs: '', rel: '\\approx', rhs: `\\cg{${f3(BP.grad[0])}}`, why: 'already less than a quarter' },
    ],
    result: 'Every step multiplies the gradient by a factor — usually smaller than 1.',
    spec: {
      id: 'c77-10', objective: 'Compute the gradient of the last hidden state with respect to an early one as a product of per-step factors.',
      concepts: ['Backpropagation through time', 'Vanishing gradients'],
      notes: {
        explain: 'Backpropagation through time (BPTT) is ordinary backpropagation (Chapter 50) on the unrolled chain. Each step contributes w_h × tanh′(z_t) = 0.8 × (1 − h_t²): t = 3: 0.8 × (1 − 0.645²) ≈ 0.467; t = 2: ≈ 0.632; t = 1: ≈ 0.752. Product ≈ 0.222.',
        math: '∂h_T/∂h_k = Π_{t=k+1..T} w_h(1 − h_t²) (NN.part11.bptt). The weight gradient ∂L/∂w_h sums contributions from every step, because w_h is shared — the same rule as for a CNN kernel.',
        why: 'With three steps that is fine; with 30 steps the product becomes tiny. Next slide.',
        next: 'Vanishing gradients over long sequences.',
      },
    },
  }));

  /* 11 ─ vanishing gradient explorer */
  Deck.slide({
    id: 'c77-11', type: 'interactive-calculator', tag: 'Try it', title: 'Vanishing (and exploding) gradients through time',
    subtitle: 'A 30-month sequence with the same price every month. How much of the gradient reaches back k months?',
    objective: 'Explore how the product of per-step factors makes gradients vanish or explode over long sequences.',
    concepts: ['Vanishing gradients', 'Backpropagation through time'],
    html: `
    <div class="row" style="gap:40px">
      <div style="flex:1.4"><svg viewBox="0 0 900 540" style="width:100%"></svg></div>
      <div class="col">
        <div class="card" style="padding:14px 22px"><div class="calc"></div>
          <div class="readout"><div class="label">Gradient reaching back 29 months</div><div class="v g29" style="font-size:44px;color:var(--grad)"></div></div>
          <p class="small muted fb" style="margin:4px 0 0"></p>
          <div class="btns" style="margin-top:6px"><button class="btn reset">Reset</button></div></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), E = X.explorer;
      const G = Plot.graph(svg, { x: [0, E.T - 1], y: [-12, 4], box: [130, 40, 720, 410], xticks: [0, 5, 10, 15, 20, 25, 29], yticks: [], xlabel: 'months back k', fs: 24 });
      const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
      for (let k = -12; k <= 4; k += 4) {
        Plot.el('line', { x1: G.L, x2: G.L + G.W, y1: G.sy(k), y2: G.sy(k), stroke: '#EEF0F3', 'stroke-width': 1.5 }, G.plot);
        Plot.el('text', { x: G.L - 12, y: G.sy(k) + 8, 'text-anchor': 'end', 'font-size': 24, fill: Plot.MUTED, text: '10' + String(k).split('').map((c) => SUP[c]).join('') }, svg);
      }
      Plot.el('text', { x: 40, y: G.T + G.H / 2, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 600, fill: Plot.INK, transform: `rotate(-90 40 ${G.T + G.H / 2})`, text: 'gradient reaching back (log scale)' }, svg);
      Plot.el('line', { x1: G.L, x2: G.L + G.W, y1: G.sy(0), y2: G.sy(0), stroke: Plot.MUTED, 'stroke-width': 2, 'stroke-dasharray': '6 6' }, G.plot);
      Plot.el('text', { x: G.L + G.W - 8, y: G.sy(0) - 12, 'text-anchor': 'end', 'font-size': 22, fill: Plot.MUTED, text: '1 = full signal' }, G.over);
      const line = Plot.el('path', { fill: 'none', stroke: Plot.C.grad[0], 'stroke-width': 4 }, G.plot);
      UI.controls(body.querySelector('.calc'), [
        { key: 'wh', name: 'Recurrent weight wₕ', min: E.wh[0], max: E.wh[1], step: E.wh[2], value: E.wh[3], color: 'weight', decimals: 2 },
        { key: 'x', name: 'Monthly input x', min: E.x[0], max: E.x[1], step: E.x[2], value: E.x[3], color: 'input', decimals: 2 },
      ], ctx, ({ wh, x }) => {
        const g = X.decay(wh, x, E.T), clip = (v) => Math.max(-12, Math.min(4, Math.log10(Math.max(Math.abs(v), 1e-300))));
        line.setAttribute('d', g.map((v, k) => `${k ? 'L' : 'M'}${G.sx(k)},${G.sy(clip(v))}`).join(' '));
        const last = g[E.T - 1];
        body.querySelector('.g29').textContent = Math.abs(last) < 1e-3 || Math.abs(last) >= 1e4 ? (([m, e]) => `${m} × 10${String(+e).split('').map((c) => SUP[c]).join('')}`)(last.toExponential(1).split('e')) : S.fmt(last, 4);
        body.querySelector('.fb').textContent = Math.abs(last) < 1e-3 ? 'Vanishing: the first month gets almost no learning signal.' : Math.abs(last) > 1e3 ? 'Exploding: one early month dominates the update.' : 'In between: the signal survives.';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Long memories are hard to learn with a plain RNN.',
      explain: 'Thirty months, all with input x; the curve shows |∂h₃₀/∂h₃₀₋ₖ| for k = 0 … 29 on a log scale (each gridline is ×10 000). Dashed line = 1.',
      experiments: [
        'Default (w_h 0.8, x 0.5): about 6 × 10⁻¹⁰ after 29 months — vanished.',
        'x = 0, w_h = 1.5: h stays 0, every factor is 1.5: the gradient explodes (≈ 1.3 × 10⁵).',
        'x = 0, w_h = 1: every factor is exactly 1 — the only perfectly stable case, and it is fragile.',
        'w_h = 2, x = 0.5: h saturates near 1, tanh′ ≈ 0 — vanishing again.',
      ],
      math: 'Each factor w_h(1 − h_t²): |w_h| < 1 or saturated tanh → product → 0; |w_h| > 1 with h ≈ 0 → product grows like |w_h|^k.',
      why: 'Remedies: gradient clipping (Chapter 62) for explosion; gated cells (LSTM, GRU, Chapter 78) for vanishing.',
      next: 'A common misunderstanding.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does unrolling add parameters?',
    myth: 'Unrolled over 12 months, the RNN has 12 different sets of weights — one per month.',
    fact: 'There is <b>one</b> set: wₓ, wₕ, b. Unrolling only <b>draws</b> the same neuron once per step.',
    why: 'That is why an RNN trained on 12-month sequences can still read a 24-month sequence. During training, each shared weight’s gradient is the sum of its gradients at every step.',
    spec: {
      id: 'c77-12', objective: 'Recognise that unrolled RNN steps share one set of parameters.',
      notes: { explain: 'Belief, fact, reason. Connect to CNN weight sharing across positions.', next: 'Check.' },
    },
  }));

  /* 13 ─ knowledge check */
  const CK = X.check;
  Deck.slide(T.check({
    question: `An RNN step with xₜ = ${CK.x}, hₜ₋₁ = ${CK.hPrev}, wₓ = ${CK.wx}, wₕ = ${CK.wh}, b = −${Math.abs(CK.b)}.<br>Compute hₜ.`,
    prompt: 'Use hₜ = tanh(wₓ xₜ + wₕ hₜ₋₁ + b): products first, then the sum, then tanh.',
    answer: `<div class="math-sm" style="line-height:1.8">\\(z = ${CK.wx} \\times ${CK.x} + ${CK.wh} \\times ${CK.hPrev} - ${Math.abs(CK.b)}\\)<br>\\(\\phantom{z} = ${S.fmt(CK.wx * CK.x, 1)} + ${S.fmt(CK.wh * CK.hPrev, 1)} - ${Math.abs(CK.b)} = \\mathbf{0}\\)<br>\\(\\ca{h_t} = \\tanh(0) = \\ca{\\mathbf{${S.fmt(CK.h, 0)}}}\\)</div>`,
    spec: {
      id: 'c77-13', objective: 'Compute one RNN step independently.',
      notes: { expect: 'h_t = 0.', mistakes: 'Forgetting the bias, or applying tanh to x before weighting.', next: 'Vocabulary.' },
    },
  }));

  /* 14 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['month number', 'time step', '\\(t\\)', '', 'this chapter'],
      ['the memory', 'hidden state', '\\(h_t\\)', 'c-act', 'this chapter'],
      ['memory feeding itself', 'recurrent connection', '\\(w_h\\,h_{t-1}\\)', 'c-weight', 'this chapter'],
      ['draw one copy per month', 'unrolling', '\\(h_1 \\to h_2 \\to h_3\\)', '', 'this chapter'],
      ['learning back through months', 'backpropagation through time', '\\(\\prod w_h\\,(1 - h_t^2)\\)', 'c-grad', 'this chapter'],
    ],
    spec: { id: 'c77-14', objective: 'Map story words to RNN terminology and symbols.', notes: { explain: 'One row per click.', next: 'Summary.' } },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 77 in four takeaways',
    lines: [
      { h: 'A memory hₜ', d: 'carried from month to month', c: 'act' },
      { h: 'Same weights each step', d: `h₃ ≈ ${f3(s3.h)} from three months`, c: 'weight' },
      { h: 'Unroll to train', d: 'backpropagation through time', c: 'input' },
      { h: 'Products of factors', d: 'gradients vanish or explode', c: 'grad' },
    ],
    next: { num: 78, title: 'LSTM and GRU', text: 'Gates: small sigmoid valves that decide what to forget, what to write and what to show.' },
    spec: {
      id: 'c77-15', objective: 'Consolidate the chapter and preview Chapter 78.',
      notes: { explain: 'Reveal the takeaways.', ask: '"Why can a plain RNN not learn that a price trend 30 months ago matters?" (The gradient from 30 steps back has vanished.)', next: 'Chapter 78: gated memory cells.' },
    },
  }));
})();
