/* ===========================================================
   Chapter 78 — LSTM and GRU                    (Part 11 · OPTIONAL)
   Story: Ravi asks whether a price surge two years ago still matters today. A plain RNN forgets;
   an LSTM keeps a separate memory line (the cell state) guarded by sigmoid "valves" (gates).
   One scalar LSTM step and one scalar GRU step by hand: x = 1, h₍ₜ₋₁₎ = 0.5, c₍ₜ₋₁₎ = 2.
   Numbers: NN.ex.p11.ch78; maths NN.part11.lstmStep / gruStep.
   =========================================================== */
(function () {
  const S = NN.scalar, P = NN.part11, X = NN.ex.p11.ch78;
  const L = X.lstm, ST = X.step, GR = X.gru, GS = X.gstep;
  const f3 = (v) => S.fmt(v, 3), n = (v) => S.fmt(v, 2);
    const sg = (v) => (v < 0 ? ` - ${n(-v)}` : ` + ${n(v)}`);          // sign-aware term: "+ 2" or "− 2"
  const zrow = (name, p, z) => `${n(p.w)} \\cdot \\cx{${X.x}}${sg(p.u)} \\cdot \\ca{${X.hPrev}}${p.b ? sg(p.b) : ''} = ${n(z)}`;

  Deck.chapter({ id: 'c78', part: 11, num: 78, title: 'LSTM and GRU', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 78, part: 11, partTitle: 'Advanced architectures', chapterTitle: 'LSTM and GRU', questionStep: 1,
    question: 'Two years ago a new metro line made prices jump. Ravi’s RNN reads 24 months — and has forgotten the jump by the end. How can a network decide what to remember?',
    spec: {
      id: 'c78-01', objective: 'Pose the chapter question: how can a recurrent network keep information over many steps?',
      notes: {
        prereq: 'RNN hidden state and backpropagation through time (Ch 77), sigmoid as a number between 0 and 1 (Ch 29), tanh (Ch 30).',
        explain: 'Chapter 77 ended with vanishing gradients: the learning signal from 20+ steps back is tiny. LSTM (long short-term memory, 1997) and GRU (gated recurrent unit, 2014) fix this with gates.',
        ask: '"When you remember something for years, do you rehearse it every day, or just not overwrite it?"',
        expect: 'Not overwriting it: an LSTM’s cell state can pass information along almost unchanged.',
        next: 'Objectives.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Gates as valves', d: 'σ(z) between 0 and 1, multiplied in', c: 'act' },
      { h: 'Cell state', d: 'a separate, protected memory line', c: 'input' },
      { h: 'One LSTM step', d: 'forget, input, output gates by hand', c: 'weight' },
      { h: 'GRU', d: 'two gates, one state', c: 'pred' },
    ],
    footnote: 'Optional chapter. Scalar cell, so every gate is one number.',
    spec: { id: 'c78-02', objective: 'State what learners will be able to do by the end of the chapter.', notes: { explain: 'Four outcomes.', next: 'The problem.' } },
  }));

  /* 3 ─ long-term dependencies */
  const PA = X.path;
  Deck.slide({
    id: 'c78-03', type: 'problem-statement', scene: 'Scene 1', title: 'Long-term dependencies: the signal fades',
    subtitle: 'Share of the gradient that reaches k months back, if each step multiplies it by 0.5 (Chapter 77).',
    objective: 'Quantify how quickly a plain RNN loses the gradient from distant time steps.',
    concepts: ['Long-term dependencies'],
    html: `
    <div class="row" style="gap:70px;align-items:center">
      <table class="data" style="flex:1;font-size:32px"><tr><th style="text-align:left">Months back k</th><th>Share left: ${PA.rnn}<sup>k</sup></th></tr>
        ${PA.steps.map((k, i) => `<tr ${i ? `data-step="${Math.min(i, 2)}"` : ''}><td style="text-align:left">${k}</td><td class="c-grad b">${PA.rnnv[i] < 1e-3 ? PA.rnnv[i].toExponential(1).replace('e-', ' × 10⁻').replace(/(\d+)$/, (d) => d.split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')) : S.fmt(PA.rnnv[i], 4)}</td></tr>`).join('')}
      </table>
      <div class="col">
        <p class="lead" data-step="2">After 20 months: one millionth of the learning signal.</p>
        <div class="statement" data-step="3" style="margin-top:24px">We need a path where the factor can stay close to 1.</div>
      </div>
    </div>`,
    notes: {
      objective: 'Restate the problem with numbers.',
      explain: 'Each step back multiplies the gradient by w_h(1 − h²), here taken as 0.5 (Chapter 77). 0.5²⁰ ≈ 9.5 × 10⁻⁷. The metro jump 24 months ago cannot influence the weights.',
      math: 'Product of per-step factors: Πₜ ∂hₜ/∂hₜ₋₁.',
      next: 'The tool: a gate.',
    },
  });

  /* 4 ─ gates as valves */
  Deck.slide({
    id: 'c78-04', type: 'concept', title: 'A gate is a sigmoid valve',
    subtitle: 'σ = sigmoid (Chapter 29). w, u, b: the gate’s own weights and bias.',
    objective: 'Explain a gate as a sigmoid output between 0 and 1 that scales a signal by multiplication.',
    concepts: ['Forget gate', 'Input gate', 'Output gate'],
    html: `
    <div class="math-lg" style="text-align:center;margin:6px 0 26px">\\(\\text{gate} = \\ca{\\sigma}(\\cw{w}\\cx{x} + \\cw{u}\\ca{h_{t-1}} + \\cb{b})\\ \\in (0, 1)\\)</div>
    <table class="data" style="width:100%;font-size:32px"><tr><th style="text-align:left">Gate value</th><th>Gate × a signal of 2.0</th><th style="text-align:left">Valve</th></tr>
      ${[[0.05, 'almost closed: blocks'], [0.5, 'half open: halves'], [0.95, 'almost open: passes']].map(([v, t], i) => `<tr data-step="${i + 1}"><td style="text-align:left" class="c-act b">${n(v)}</td><td class="b">${S.fmt(2 * v, 2)}</td><td style="text-align:left">${t}</td></tr>`).join('')}
    </table>
    <div class="statement" data-step="4" style="margin-top:30px">The network <b>learns</b> when to open each valve — from xₜ and hₜ₋₁.</div>`,
    notes: {
      objective: 'The single idea behind LSTM and GRU.',
      explain: 'A gate is a sigmoid neuron (Chapter 29) whose output multiplies another signal element by element. Close to 0: blocks it; close to 1: lets it through. Each gate has its own weights w, u, b, learned by backpropagation like any other.',
      why: 'Because σ is smooth, the gate is never exactly closed or open, so gradients can flow through it and training can adjust it.',
      next: 'Three valves around one memory line: the LSTM cell.',
    },
  });

  /* 5 ─ LSTM cell diagram */
  Deck.slide({
    id: 'c78-05', type: 'architecture-diagram', title: 'The LSTM cell: a memory line with three valves',
    subtitle: 'σ = sigmoid, a valve between 0 and 1. × multiplies, + adds.',
    objective: 'Identify the cell state, the forget, input and output gates and the candidate in an LSTM diagram.',
    concepts: ['Cell (memory) state', 'Forget gate', 'Input gate', 'Output gate'],
    html: `<svg viewBox="0 0 1500 520" style="width:100%"></svg>`,
    mount(body) {
      const svg = body.querySelector('svg'), y = 110;
      const nodes = [
        { id: 'c0', x: 110, y, w: 160, h: 90, label: 'cₜ₋₁', sub: 'old memory', color: 'input' },
        { id: 'mf', x: 400, y, w: 110, h: 90, label: '×', color: 'act', step: 1, fs: 40 },
        { id: 'ad', x: 760, y, w: 110, h: 90, label: '+', color: 'act', step: 2, fs: 40 },
        { id: 'c1', x: 1340, y, w: 180, h: 90, label: 'cₜ', sub: 'new memory', color: 'input', step: 2 },
        { id: 'f', x: 400, y: 320, w: 250, h: 100, sfs: 20, label: 'forget  f', sub: 'σ: keep how much?', color: 'act', step: 1 },
        { id: 'mi', x: 760, y: 320, w: 110, h: 90, label: '×', color: 'act', step: 2, fs: 40 },
        { id: 'i', x: 615, y: 455, w: 250, h: 100, sfs: 20, label: 'input  i', sub: 'σ: write how much?', color: 'act', step: 2 },
        { id: 'g', x: 905, y: 455, w: 250, h: 100, sfs: 20, label: 'candidate  g', sub: 'tanh: what to write', color: 'weight', step: 2 },
        { id: 'th', x: 1110, y: 250, w: 130, h: 80, label: 'tanh', color: 'act', step: 3 },
        { id: 'mo', x: 1110, y: 400, w: 110, h: 80, label: '×', color: 'act', step: 3, fs: 40 },
        { id: 'o', x: 1340, y: 300, w: 250, h: 100, sfs: 20, label: 'output  o', sub: 'σ: show how much?', color: 'act', step: 3 },
        { id: 'h1', x: 1340, y: 460, w: 180, h: 90, label: 'hₜ', sub: 'output', color: 'pred', step: 3 },
      ];
      Plot.flow(svg, {
        nodes,
        edges: [
          { from: 'c0', to: 'mf', step: 1 }, { from: 'f', to: 'mf', step: 1 }, { from: 'mf', to: 'ad', step: 2 }, { from: 'ad', to: 'c1', step: 2 },
          { from: 'i', to: 'mi', step: 2, d: 'M615,405 C615,360 690,320 702,320' }, { from: 'g', to: 'mi', step: 2, d: 'M905,405 C905,360 830,320 818,320' }, { from: 'mi', to: 'ad', step: 2 },
          { from: 'ad', to: 'th', step: 3, d: 'M815,110 C1000,110 1110,150 1110,207' }, { from: 'th', to: 'mo', step: 3 }, { from: 'o', to: 'mo', step: 3, d: 'M1215,330 C1190,360 1180,400 1168,400' }, { from: 'mo', to: 'h1', step: 3, d: 'M1165,420 C1220,460 1240,460 1247,460' },
        ],
      });
      Plot.el('text', { x: 750, y: 40, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: Plot.C.input[2], text: 'cell state: the memory line' }, svg);
    },
    notes: {
      objective: 'Read the picture left to right.',
      explain: 'Top: the cell state c flows from left to right. Step 1: the forget gate f multiplies the old memory — keep or erase. Step 2: the input gate i decides how much of the candidate g (a tanh of the input and previous output) is added. Step 3: the output gate o decides how much of tanh(c) becomes the visible output hₜ.',
      why: 'The memory line has only a multiplication by f and an addition — no squashing activation and no weight matrix. That is the "gradient highway" of slide 10.',
      next: 'The formulas.',
    },
  });

  /* 6 ─ formulas */
  Deck.slide(T.formula({
    title: 'The LSTM equations',
    tex: '\\begin{aligned} \\ca{f},\\ \\ca{i},\\ \\ca{o} &= \\sigma(\\cw{w}\\cx{x_t} + \\cw{u}\\ca{h_{t-1}} + \\cb{b}) \\quad\\text{(each with its own } w, u, b) \\\\ \\cw{g} &= \\tanh(\\cw{w_g}\\cx{x_t} + \\cw{u_g}\\ca{h_{t-1}} + \\cb{b_g}) \\\\ c_t &= \\ca{f}\\,c_{t-1} + \\ca{i}\\,\\cw{g} \\\\ \\ca{h_t} &= \\ca{o}\\,\\tanh(c_t) \\end{aligned}',
    legend: [
      { tex: '\\ca{f}', meaning: 'forget gate: share of the old memory cₜ₋₁ kept' },
      { tex: '\\ca{i}', meaning: 'input gate: share of the candidate written' },
      { tex: '\\cw{g}', meaning: 'candidate: new content, between −1 and 1' },
      { tex: '\\ca{o}', meaning: 'output gate: share of the memory cₜ shown as hₜ' },
    ],
    reveal: true,
    spec: {
      id: 'c78-06', objective: 'Read the LSTM update equations and the role of each gate.',
      concepts: ['Cell (memory) state', 'Forget gate', 'Input gate', 'Output gate'],
      notes: {
        explain: 'Four small neurons (three sigmoid gates and one tanh candidate) all see the same two inputs, xₜ and hₜ₋₁. Then two lines of arithmetic: update the memory, compute the output.',
        math: 'Vector form: each of f, i, g, o is a vector and the products are element-wise (Hadamard). Our numbers: w, u, b for f = (1, 2, 0), i = (1, −2, 0), g = (0.5, 1, 0), o = (1, 2, −2).',
        next: 'Compute one step.',
      },
    },
  }));

  /* 7 ─ the gates by hand */
  Deck.slide(T.derive({
    title: 'One LSTM step, part 1: the four gate values',
    intro: `\\(\\cx{x_t} = ${X.x}\\), \\(\\ca{h_{t-1}} = ${X.hPrev}\\), \\(c_{t-1} = ${X.cPrev}\\). Each row: \\(\\cw{w}\\cx{x} + \\cw{u}\\ca{h} + \\cb{b}\\), then the activation.`,
    rows: [
      { lhs: '\\ca{f}', rhs: `\\sigma(${zrow('f', L.f, ST.z.f)}) \\approx \\ca{${f3(ST.f)}}`, why: 'keep most of the memory' },
      { lhs: '\\ca{i}', rhs: `\\sigma(${zrow('i', L.i, ST.z.i)}) = \\ca{${f3(ST.i)}}`, why: 'write half of the candidate' },
      { lhs: '\\cw{g}', rhs: `\\tanh(${zrow('g', L.g, ST.z.g)}) \\approx \\cw{${f3(ST.g)}}`, why: 'the candidate content' },
      { lhs: '\\ca{o}', rhs: `\\sigma(${zrow('o', L.o, ST.z.o)}) = \\ca{${f3(ST.o)}}`, why: 'show half' },
    ],
    spec: {
      id: 'c78-07', objective: 'Compute the forget, input and output gates and the candidate of one LSTM step by hand.',
      concepts: ['Forget gate', 'Input gate', 'Output gate'],
      notes: {
        explain: 'f: 1·1 + 2·0.5 + 0 = 2 → σ(2) ≈ 0.881. i: 1·1 + (−2)·0.5 + 0 = 0 → σ(0) = 0.5. g: 0.5·1 + 1·0.5 + 0 = 1 → tanh(1) ≈ 0.762. o: 1·1 + 2·0.5 − 2 = 0 → 0.5.',
        math: 'σ(2) = 1/(1 + e⁻²) = 0.88080; tanh(1) = 0.76159.',
        expect: 'f ≈ 0.881, i = 0.5, g ≈ 0.762, o = 0.5.',
        next: 'Use them to update the memory.',
      },
    },
  }));

  /* 8 ─ memory update (products before the sum) */
  Deck.slide(T.derive({
    title: 'One LSTM step, part 2: update the memory, then the output',
    rows: [
      { lhs: '\\text{keep}', rhs: `\\ca{f}\\,c_{t-1} = ${f3(ST.f)} \\times ${X.cPrev} = ${f3(ST.keep)}`, why: 'product 1: the old memory, mostly kept' },
      { lhs: '\\text{write}', rhs: `\\ca{i}\\,\\cw{g} = ${f3(ST.i)} \\times ${f3(ST.g)} = ${f3(ST.add)}`, why: 'product 2: new content, half written' },
      { lhs: 'c_t', rhs: `${f3(ST.keep)} + ${f3(ST.add)} = \\cx{${f3(ST.c)}}`, why: 'then the sum: the new memory' },
      { lhs: '\\tanh(c_t)', rhs: `\\tanh(${f3(ST.c)}) \\approx ${f3(ST.tanhC)}`, why: 'squash for output' },
      { lhs: '\\ca{h_t}', rhs: `\\ca{o}\\,\\tanh(c_t) = ${f3(ST.o)} \\times ${f3(ST.tanhC)} \\approx \\cy{${f3(ST.h)}}`, why: 'what the cell shows' },
    ],
    result: `The memory barely shrank (2 → ${S.fmt(ST.c, 2)}); the output shows a squashed half of it.`,
    spec: {
      id: 'c78-08', objective: 'Compute the new cell state and hidden state from the gate values.',
      concepts: ['Cell (memory) state', 'Forget gate', 'Input gate', 'Output gate'],
      notes: {
        objective: 'The two lines of arithmetic, with the products shown before the sum.',
        explain: 'Keep: 0.881 × 2 = 1.762. Write: 0.5 × 0.762 = 0.381. New memory c = 1.762 + 0.381 = 2.142. Output: tanh(2.142) ≈ 0.973; × 0.5 = 0.486.',
        math: 'cₜ = f·cₜ₋₁ + i·g; hₜ = o·tanh(cₜ) (NN.part11.lstmStep). Note that c is not bounded: it can grow beyond 1; h is bounded in (−1, 1).',
        expect: 'c ≈ 2.142, h ≈ 0.486.',
        next: 'Turn the valves yourself.',
      },
    },
  }));

  /* 9 ─ LSTM cell calculator */
  Deck.slide({
    id: 'c78-09', type: 'interactive-calculator', tag: 'Try it', title: 'LSTM cell calculator',
    subtitle: `Old memory cₜ₋₁ = ${X.cPrev}. Set the gates directly and watch the memory and the output.`,
    objective: 'Explore how forget, input and output gate values change the cell state and output of an LSTM step.',
    concepts: ['Forget gate', 'Input gate', 'Output gate', 'Cell (memory) state'],
    html: `
    <div class="row" style="gap:40px">
      <div class="col" style="flex:1.2">
        <table class="data" style="width:100%;font-size:32px"><tr><th style="text-align:left">Quantity</th><th>Formula</th><th>Value</th></tr>
          <tr><td style="text-align:left">keep</td><td>f × cₜ₋₁</td><td class="kp b c-input"></td></tr>
          <tr><td style="text-align:left">write</td><td>i × g</td><td class="wr b c-weight"></td></tr>
          <tr><td style="text-align:left">new memory cₜ</td><td>keep + write</td><td class="cc b c-input"></td></tr>
          <tr><td style="text-align:left">output hₜ</td><td>o × tanh(cₜ)</td><td class="hh b c-pred"></td></tr></table>
        <p class="lead fb" style="margin-top:20px"></p>
      </div>
      <div class="col">
        <div class="card" style="padding:14px 22px"><div class="calc"></div><div class="btns" style="margin-top:6px"><button class="btn reset">Reset</button></div></div>
      </div>
    </div>`,
    mount(body, ctx) {
      UI.controls(body.querySelector('.calc'), [
        { key: 'f', name: 'Forget gate f', min: 0, max: 1, step: 0.01, value: Number(ST.f.toFixed(2)), color: 'act', decimals: 2 },
        { key: 'i', name: 'Input gate i', min: 0, max: 1, step: 0.01, value: ST.i, color: 'act', decimals: 2 },
        { key: 'g', name: 'Candidate g', min: -1, max: 1, step: 0.01, value: Number(ST.g.toFixed(2)), color: 'weight', decimals: 2 },
        { key: 'o', name: 'Output gate o', min: 0, max: 1, step: 0.01, value: ST.o, color: 'act', decimals: 2 },
      ], ctx, ({ f, i, g, o }) => {
        const keep = f * X.cPrev, wr = i * g, c = keep + wr, h = o * Math.tanh(c);
        body.querySelector('.kp').textContent = f3(keep); body.querySelector('.wr').textContent = f3(wr);
        body.querySelector('.cc').textContent = f3(c); body.querySelector('.hh').textContent = f3(h);
        body.querySelector('.fb').textContent = f < 0.1 ? 'Forget gate closed: the old memory is erased.' : f > 0.95 && i < 0.05 ? 'Memory passed on almost untouched.' : o < 0.05 ? 'Output gate closed: the memory is kept but hidden.' : 'Partly kept, partly rewritten.';
      }, { resetButton: body.querySelector('.reset') });
    },
    notes: {
      objective: 'Each gate in isolation.',
      explain: 'In a real LSTM the gates are computed from xₜ and hₜ₋₁; here we set them directly to see their effect.',
      experiments: [
        'f = 1, i = 0: c stays 2.000 — perfect memory.',
        'f = 0, i = 1, g = 0.6: memory replaced: c = 0.6 (this is the check question).',
        'o = 0: h = 0 although c is large: remembered but not shown.',
        'f = 0.5 for many steps would halve the memory each step — so the network learns f close to 1 for things worth keeping.',
      ],
      next: 'Why this fixes vanishing gradients.',
    },
  });

  /* 10 ─ the gradient highway */
  Deck.slide({
    id: 'c78-10', type: 'numerical-example', title: 'The cell state is a gradient highway',
    subtitle: 'Share of the gradient left k months back: plain RNN versus the LSTM memory line.',
    objective: 'Compare gradient decay along the LSTM cell state with a plain RNN.',
    concepts: ['Long-term dependencies', 'Cell (memory) state', 'Forget gate'],
    html: `
    <div class="row" style="gap:60px;align-items:center">
      <table class="data" style="flex:1.2;font-size:32px"><tr><th style="text-align:left">Months back k</th><th>Plain RNN: 0.5<sup>k</sup></th><th>LSTM: ${PA.f}<sup>k</sup></th></tr>
        ${PA.steps.map((k, i) => `<tr ${i ? `data-step="${Math.min(i, 2)}"` : ''}><td style="text-align:left">${k}</td><td class="c-grad">${PA.rnnv[i] < 1e-3 ? PA.rnnv[i].toExponential(1).replace('e-', ' × 10⁻').replace(/(\d+)$/, (d) => d.split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')) : S.fmt(PA.rnnv[i], 4)}</td><td class="c-pred b">${S.fmt(PA.lstm[i], 3)}</td></tr>`).join('')}
      </table>
      <div class="col">
        <div class="math-md">\\(\\dfrac{\\partial c_t}{\\partial c_{t-1}} = \\ca{f}\\)</div>
        <p class="lead" data-step="2" style="margin-top:20px">No squashing, no weight on the line — just f.</p>
        <div class="statement" data-step="3" style="margin-top:20px">When f ≈ 1, 20 months back still gets a third of the signal.</div>
      </div>
    </div>`,
    notes: {
      objective: 'The reason LSTMs work.',
      explain: 'Along the memory line cₜ = f·cₜ₋₁ + (something not depending on cₜ₋₁ directly), so the local derivative is just f (treating the gates as given). With f = 0.95: 0.95²⁰ ≈ 0.358 versus 0.5²⁰ ≈ 9.5 × 10⁻⁷.',
      math: 'Exact derivative also has terms through the gates’ dependence on hₜ₋₁; the direct path f is the one that does not vanish.',
      why: 'The network can learn f ≈ 1 for information worth keeping and f ≈ 0 to clear the memory when it should (e.g. a new neighbourhood in the sequence).',
      next: 'A lighter version: GRU.',
    },
  });

  /* 11 ─ GRU */
  Deck.slide(T.derive({
    title: 'GRU: two gates, one state',
    intro: `Same input: \\(\\cx{x_t} = ${X.x}\\), \\(\\ca{h_{t-1}} = ${X.hPrev}\\). Each gate: \\(\\sigma(\\cw{w}\\cx{x} + \\cw{u}\\ca{h} + \\cb{b})\\) with its own numbers. \\(\\tilde h\\) = candidate state.`,
    rows: [
      { lhs: '\\ca{z}', rhs: `\\sigma(${zrow('z', GR.z, GS.zz)}) = \\ca{${f3(GS.z)}}`, why: 'how much to update' },
      { lhs: '\\ca{r}', rhs: `\\sigma(${zrow('r', GR.r, GS.zr)}) \\approx \\ca{${f3(GS.r)}}`, why: 'how much past to use' },
      { lhs: '\\tilde h', rhs: `\\tanh(${n(GR.h.w)} \\cdot \\cx{${X.x}}${sg(GR.h.u)} \\cdot (\\ca{${f3(GS.r)}} \\cdot \\ca{${X.hPrev}})${sg(GR.h.b)}) \\approx ${f3(GS.cand)}`, why: 'candidate state' },
      { lhs: '\\ca{h_t}', rhs: `(1 - \\ca{z})\\,\\ca{h_{t-1}} + \\ca{z}\\,\\tilde h = ${f3(1 - GS.z)} \\cdot ${X.hPrev} + ${f3(GS.z)} \\cdot ${f3(GS.cand)} \\approx \\ca{${f3(GS.h)}}`, why: 'blend old and new' },
    ],
    result: 'One gate (z) does the job of forget and input together.',
    spec: {
      id: 'c78-11', objective: 'Compute one GRU step and explain the update and reset gates.',
      concepts: ['Update and reset gates'],
      notes: {
        explain: 'z: 1 − 1 + 0 = 0 → 0.5. r: 1 + 1 − 1 = 1 → σ(1) ≈ 0.731. Candidate: tanh(1 + 0.731 × 0.5 − 0.5) = tanh(0.866) ≈ 0.699. New state: 0.5 × 0.5 + 0.5 × 0.699 ≈ 0.600.',
        math: 'GRU: hₜ = (1 − z)hₜ₋₁ + z h̃ — a weighted average of old and new, so "keep" and "write" add up to 1. Some libraries (e.g. PyTorch) swap the roles of z and 1 − z; the idea is identical (NN.part11.gruStep documents our convention).',
        why: 'Fewer parameters than LSTM (three blocks instead of four) and no separate cell state; often similar accuracy.',
        expect: 'hₜ ≈ 0.600.',
        next: 'Compare the three.',
      },
    },
  }));

  /* 12 ─ compare */
  Deck.slide(T.compare({
    title: 'RNN, LSTM and GRU side by side',
    cols: ['', 'Plain RNN', 'LSTM', 'GRU'],
    rows: [
      ['state', 'hₜ', 'hₜ and cell cₜ', 'hₜ'],
      ['gates', 'none', 'forget, input, output', 'update, reset'],
      ['weight blocks (w, u, b)', '1', '4', '3'],
      ['long memory', 'weak (vanishing)', 'strong (f ≈ 1 highway)', 'strong'],
    ],
    reveal: true,
    statement: 'Gates are learned valves; the memory survives because nothing forces it to shrink.',
    spec: {
      id: 'c78-12', objective: 'Compare plain RNN, LSTM and GRU cells by state, gates and parameter count.',
      concepts: ['Long-term dependencies', 'Update and reset gates', 'Cell (memory) state'],
      notes: { explain: 'One row per click. With hidden size H and input size D, each block has H·D + H·H + H parameters, so LSTM ≈ 4× and GRU ≈ 3× a plain RNN.', next: 'A misconception.' },
    },
  }));

  /* 13 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Are gates on/off switches?',
    myth: 'A gate is either open or closed, like a switch with an if-statement.',
    fact: 'A gate is a <b>number between 0 and 1</b> from a sigmoid, multiplied in — partly open is normal.',
    why: 'If gates were hard 0/1 switches, their derivative would be 0 almost everywhere and backpropagation could not learn them. Smooth valves are what make LSTMs trainable.',
    spec: { id: 'c78-13', objective: 'Recognise gates as continuous, differentiable multipliers.', notes: { explain: 'Belief, fact, reason (same argument as the step function in Chapter 28).', next: 'Check.' } },
  }));

  /* 14 ─ check */
  const CK = X.check;
  Deck.slide(T.check({
    question: `An LSTM step with old memory cₜ₋₁ = ${CK.cPrev}, forget gate f = ${CK.f}, input gate i = ${CK.i} and candidate g = ${CK.g}.<br>What is the new memory? What did the cell do?`,
    prompt: 'Use cₜ = f × cₜ₋₁ + i × g: two products, then the sum.',
    answer: `<div class="math-sm">\\(c_t = ${CK.f} \\times ${CK.cPrev} + ${CK.i} \\times ${CK.g} = \\mathbf{${S.fmt(CK.c, 1)}}\\)</div><div style="margin-top:8px">It <b>erased</b> the old memory and <b>wrote</b> the new content.</div>`,
    spec: {
      id: 'c78-14', objective: 'Compute an LSTM cell-state update independently and interpret the gates.',
      notes: { expect: '0.6: forget everything, write the candidate.', mistakes: 'Adding f and i instead of multiplying them with their signals.', next: 'Vocabulary.' },
    },
  }));

  /* 15 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the story to the symbols',
    rows: [
      ['the long-term notebook', 'cell state', '\\(c_t\\)', 'c-input', 'this chapter'],
      ['erase or keep', 'forget gate', '\\(f = \\sigma(\\dots)\\)', 'c-act', 'this chapter'],
      ['how much to write', 'input gate', '\\(i = \\sigma(\\dots)\\)', 'c-act', 'this chapter'],
      ['how much to say', 'output gate', '\\(o = \\sigma(\\dots)\\)', 'c-act', 'this chapter'],
      ['blend old and new', 'update / reset gates (GRU)', '\\(z,\\ r\\)', 'c-act', 'this chapter'],
    ],
    spec: { id: 'c78-15', objective: 'Map story words to LSTM and GRU terminology.', notes: { explain: 'One row per click.', next: 'Summary.' } },
  }));

  /* 16 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 78 in four takeaways',
    lines: [
      { h: 'Gates are valves', d: 'σ between 0 and 1, multiplied in', c: 'act' },
      { h: 'cₜ = f·cₜ₋₁ + i·g', d: `2 → ${S.fmt(ST.c, 2)} in our step`, c: 'input' },
      { h: 'hₜ = o·tanh(cₜ)', d: `≈ ${S.fmt(ST.h, 3)}`, c: 'pred' },
      { h: 'f ≈ 1 keeps gradients', d: '0.95²⁰ ≈ 0.36 vs 0.5²⁰ ≈ 10⁻⁶', c: 'grad' },
    ],
    next: { num: 79, title: 'Attention and Transformers', text: 'Drop recurrence altogether: every word looks at every other word at once, using dot products and softmax.' },
    spec: {
      id: 'c78-16', objective: 'Consolidate the chapter and preview Chapter 79.',
      notes: { explain: 'Reveal the takeaways.', ask: '"Which gate would you expect to be close to 1 when the metro jump must be remembered for two years?" (The forget gate.)', next: 'Chapter 79: attention.' },
    },
  }));
})();
