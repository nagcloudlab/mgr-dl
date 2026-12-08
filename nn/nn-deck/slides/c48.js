/* ===========================================================
   Chapter 48 — Computational graphs                       (Part 7 · CORE)
   Story: in the 2-2-1 network the size x₁ feeds BOTH hidden neurons, so its influence reaches the
   loss along two paths. A chain is not enough; we need graphs, and a rule for paths that join.
   Main example (NN.ex.p07.ch48.branch): x = 2 feeds p₁ = w₁·x (w₁ = 3) and p₂ = w₂·x (w₂ = 4); s = p₁ + p₂.
   Bridge: Ravi's neuron drawn as a graph (NN.ex.p07.oneGraph), ready for Chapter 49.
   =========================================================== */
(function () {
  const S = NN.scalar, B = NN.ex.p07.ch48.branch, BG = B.G, O = NN.ex.p07.one, OG = NN.ex.p07.oneG, f = BP.f;
  const TITLE = 'Computational graphs';
  Deck.chapter({ id: 'c48', part: 7, num: 48, title: TITLE, complete: true });
  const V = BG.values;

  /* the branching graph at fixed positions; o: { values, locals, grads: {id: text}, bold, step: {...} } */
  const SPOT = { w1: [250, 90], x: [250, 250], w2: [250, 410], p1: [640, 130], p2: [640, 370], s: [1060, 250] };
  const LOC = { 'w1-p1': ['× x = ' + f(V.x), 440, 80], 'x-p1': ['× w₁ = ' + f(V.w1), 440, 170], 'x-p2': ['× w₂ = ' + f(V.w2), 440, 344], 'w2-p2': ['× x = ' + f(V.x), 440, 436], 'p1-s': ['× 1', 880, 160], 'p2-s': ['× 1', 880, 360] };
  const drawBranch = (svg, o = {}) => {
    const st = o.step || {};
    const node = (id, label, c, w) => ({ id, x: SPOT[id][0], y: SPOT[id][1], w: w || 170, h: 96, label, c, vfs: 46, lfs: 30,
      value: o.values === false || (o.hideValues && o.hideValues.includes(id)) ? '' : f(V[id]), step: st[id], bold: o.bold === id });
    BP.boxes(svg, {
      nodes: [node('w1', '', 'weight'), node('x', '', 'input'), node('w2', '', 'weight'),
        node('p1', 'Multiply p₁', 'op'), node('p2', 'Multiply p₂', 'op'), node('s', 'Add s', 'op')],
      edges: [['w1', 'p1'], ['x', 'p1'], ['x', 'p2'], ['w2', 'p2'], ['p1', 's'], ['p2', 's']].map(([a, b]) => ({ from: a, to: b, step: st[a + '-' + b] })),
    });
    [['w1', 'w₁', 'weight'], ['x', 'x', 'input'], ['w2', 'w₂', 'weight']].forEach(([id, t, c]) => BP.text(svg, SPOT[id][0] - 104, SPOT[id][1] + 11, t, { c, fs: 34, anchor: 'end', halo: false, step: (o.step || {})[id] }));
    if (o.locals) Object.keys(LOC).forEach((k) => { const [t, x, y] = LOC[k]; BP.text(svg, x, y, t, { c: 'op', fs: 27, fw: 700, step: typeof o.locals === 'object' ? o.locals[k] : null }); });
    if (o.grads) Object.keys(o.grads).forEach((id) => { const g = o.grads[id]; if (g == null) return; BP.text(svg, SPOT[id][0], SPOT[id][1] + 86, g.text || g, { c: 'grad', fs: 30, step: g.step }); });
  };
  const VB = '80 -30 1110 550';

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 48, part: 7, partTitle: 'Backpropagation', chapterTitle: TITLE, questionStep: 1,
    question: 'In a network, one value can feed several neurons. When paths split and join again, how does the chain rule keep count?',
    spec: {
      id: 'c48-01', objective: 'Pose the chapter question: how do we apply the chain rule when a calculation branches?',
      notes: {
        explain: 'Chapter 47 handled a straight chain. Networks are webs: every input feeds every hidden neuron. Today we draw calculations as graphs and learn the one extra rule that branching needs.',
        prereq: 'Chapter 47: local derivatives, chain rule, forward then backward.',
        ask: '"If a road splits into two routes that both reach the city, how much traffic reaches the city?"',
        expect: 'The sum of both routes. Gradients behave the same way.',
        next: 'What you will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Draw the graph', d: 'operations as nodes, dependencies as arrows', c: 'op' },
      { h: 'Run it forward', d: 'every node computes once its inputs are ready', c: 'pred' },
      { h: 'Run it backward', d: 'multiply local derivatives from the output', c: 'grad' },
      { h: 'Add where paths join', d: 'gradient accumulation', c: 'loss' },
    ],
    footnote: 'After this chapter, backpropagation is a mechanical procedure.',
    spec: {
      id: 'c48-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary repeats them.', prereq: 'Chain rule (Ch 47).', next: 'Why a chain is not enough.' },
    },
  }));

  /* 3 ─ problem: x₁ has two paths in the 2-2-1 network */
  Deck.slide({
    id: 'c48-03', type: 'problem-statement', scene: 'Scene 1', title: 'In a network, one input takes two paths',
    subtitle: 'House size x₁ feeds both hidden neurons.',
    objective: 'See that in the 2-2-1 network an input reaches the loss along more than one path.',
    concepts: ['Dependencies', 'Directed graphs'],
    html: `
    <div class="row" style="gap:40px;align-items:center;height:100%">
      <div style="flex:1.9"><svg viewBox="${BP.VB}" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Path 1: x₁ → h₁ → ŷ → ℓ</p>
        <p class="lead" data-step="2">Path 2: x₁ → h₂ → ŷ → ℓ</p>
        <div class="statement" data-step="3" style="margin-top:36px">A straight chain cannot describe this. A graph can.</div>
      </div>
    </div>`,
    mount(body) {
      BP.net(body.querySelector('svg'), {
        edgeLabel: (l, i, j) => ({ text: BP.wName(l, i, j) }),
        edgeColor: (l, i, j) => ((l === 0 && i === 0) || (l === 1) ? 'input' : null),
        dimNodes: new Set(['x2']), loss: { text: 'ℓ' },
      });
    },
    notes: {
      objective: 'Motivate graphs (branching) from the network learners know.',
      explain: 'Blue edges: every route from x₁ to the loss. Step 1 and 2 name the two paths. They meet again at ŷ. Step 3: chains have one path; networks have many.',
      why: 'The same happens to every hidden activation in deeper networks: each feeds every neuron of the next layer. The backward pass must collect all paths.',
      ask: 'How many paths lead from x₂ to ℓ? (Also two.) From w₁₁? (One: w₁₁ → h₁ → ŷ → ℓ.)',
      next: 'A small graph with the same shape.',
    },
  });

  /* 4 ─ nodes and edges (concept) */
  Deck.slide({
    id: 'c48-04', type: 'architecture-diagram', valign: 'center', title: 'A computational graph: nodes and arrows',
    subtitle: 'The same shape, small enough to compute by hand: x feeds two products, as x₁ feeds h₁ and h₂.',
    objective: 'Identify the nodes, directed edges and dependencies of a computational graph.',
    concepts: ['Nodes and operations', 'Dependencies', 'Directed graphs'],
    html: `
    <div class="row" style="gap:40px;align-items:center">
      <div style="flex:2.2"><svg viewBox="${VB}" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1"><b>Node</b>: one value or one operation.</p>
        <p class="lead" data-step="2"><b>Arrow</b>: “is used by”. It points forward.</p>
        <p class="lead" data-step="3"><b>Dependency</b>: s needs p₁ and p₂; both need x.</p>
      </div>
    </div>`,
    mount(body) { drawBranch(body.querySelector('svg'), { values: false }); },
    notes: {
      objective: 'Vocabulary: node, edge (arrow), directed, dependency.',
      explain: 'Left column: the three input nodes (x and two weights). Middle: two multiplications. Right: one addition. Arrows always point from a value to the operation that uses it, so the graph is directed and has no loops (a directed acyclic graph).',
      math: 'p₁ = w₁·x, p₂ = w₂·x, s = p₁ + p₂. Think of x as house size, w₁ and w₂ as the weights of two hidden neurons (like w₁₁ and w₁₂).',
      ask: 'Which node has two outgoing arrows? (x — it is used twice.)',
      expect: 'x.',
      next: 'Fill it with numbers.',
    },
  });

  /* 5 ─ forward computation */
  Deck.slide({
    id: 'c48-05', type: 'step-calculation', valign: 'center', title: 'Forward computation: follow the arrows',
    objective: 'Compute every intermediate value of a graph in dependency order.',
    concepts: ['Forward computation', 'Intermediate values'],
    html: `
    <div class="row" style="gap:40px;align-items:center">
      <div style="flex:2.2"><svg viewBox="${VB}" style="width:100%"></svg></div>
      <div class="col">
        <div class="math-md" data-step="1">\\(p_1 = ${f(V.w1)} \\times \\cx{${f(V.x)}} = ${f(V.p1)}\\)</div>
        <div class="math-md" data-step="2" style="margin-top:16px">\\(p_2 = ${f(V.w2)} \\times \\cx{${f(V.x)}} = ${f(V.p2)}\\)</div>
        <div class="math-md" data-step="3" style="margin-top:16px">\\(s = ${f(V.p1)} + ${f(V.p2)} = ${f(V.s)}\\)</div>
        <div class="statement" data-step="4" style="margin-top:36px;font-size:32px">A node runs only when all its inputs are ready.</div>
      </div>
    </div>`,
    mount(body) { drawBranch(body.querySelector('svg'), { step: { p1: 1, 'w1-p1': 1, 'x-p1': 1, p2: 2, 'x-p2': 2, 'w2-p2': 2, s: 3, 'p1-s': 3, 'p2-s': 3 } }); },
    notes: {
      objective: 'Forward pass on a graph.',
      explain: 'One node per click. p₁ and p₂ can be computed in either order (neither needs the other); s must wait for both.',
      math: 'The values 6, 8 and 14 are the intermediate values. They are stored, because the backward pass needs them (local derivatives use them).',
      ask: 'Could we compute s before p₂? (No — s depends on p₂.)',
      expect: 'p₁ = 6, p₂ = 8, s = 14.',
      next: 'Write the local derivative on every arrow.',
    },
  });

  /* 6 ─ local derivatives on the edges */
  Deck.slide({
    id: 'c48-06', type: 'concept', valign: 'center', title: 'Each arrow carries one local derivative',
    objective: 'Label every edge of a computational graph with the local derivative of its operation.',
    concepts: ['Local derivatives'],
    html: `
    <div class="row" style="gap:40px;align-items:center">
      <div style="flex:2.2"><svg viewBox="${VB}" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead" data-step="1">Into ×: the <b>other</b> input.</p>
        <p class="lead" data-step="3">Into +: always 1.</p>
        <div class="statement" data-step="4" style="margin-top:36px;font-size:32px">Local derivatives use the forward values.</div>
      </div>
    </div>`,
    mount(body) { drawBranch(body.querySelector('svg'), { locals: { 'w1-p1': 1, 'x-p1': 2, 'x-p2': 2, 'w2-p2': 1, 'p1-s': 3, 'p2-s': 3 } }); },
    notes: {
      objective: 'Rules 1 and 2 from Chapter 47, placed on the arrows.',
      explain: 'Step 1: arrows from the weights into the products carry x = 2. Step 2: arrows from x carry w₁ = 3 and w₂ = 4. Step 3: arrows into the sum carry 1.',
      math: '∂p₁/∂w₁ = x = 2, ∂p₁/∂x = w₁ = 3, ∂p₂/∂x = w₂ = 4, ∂p₂/∂w₂ = x = 2, ∂s/∂p₁ = ∂s/∂p₂ = 1.',
      mistakes: 'Putting w₁ on the arrow from w₁. The arrow from a factor carries the OTHER factor.',
      expect: '2, 3, 4, 2, 1, 1.',
      next: 'Run it backwards, one node at a time.',
    },
  });

  /* 7 ─ backward computation (stepper) */
  const g = BG.grads, px = BG.paths.x;
  const fromP1 = px.find((p) => p.via === 'p1').amount, fromP2 = px.find((p) => p.via === 'p2').amount;
  const back = [
    { t: 'Start at the output: ∂s/∂s = 1 (s moves one-for-one with itself)', grads: { s: 1 }, bold: 's' },
    { t: `p₁ gets 1 × 1 = ${f(g.p1)};  p₂ gets 1 × 1 = ${f(g.p2)}`, grads: { s: 1, p1: g.p1, p2: g.p2 }, bold: 's' },
    { t: `w₁ gets ${f(g.p1)} × x = ${f(g.w1)}`, grads: { s: 1, p1: g.p1, p2: g.p2, w1: g.w1 }, bold: 'p1' },
    { t: `x gets ${f(g.p1)} × w₁ = ${f(fromP1)} from p₁`, grads: { s: 1, p1: g.p1, p2: g.p2, w1: g.w1, x: `∂s/∂x = ${f(fromP1)}` }, bold: 'p1' },
    { t: `w₂ gets ${f(g.p2)} × x = ${f(g.w2)}`, grads: { s: 1, p1: g.p1, p2: g.p2, w1: g.w1, w2: g.w2, x: `∂s/∂x = ${f(fromP1)}` }, bold: 'p2' },
    { t: `x gets ${f(fromP2)} more from p₂: ${f(fromP1)} + ${f(fromP2)} = ${f(g.x)}`, grads: { s: 1, p1: g.p1, p2: g.p2, w1: g.w1, w2: g.w2, x: `∂s/∂x = ${f(fromP1)} + ${f(fromP2)} = ${f(g.x)}` }, bold: 'p2' },
  ];
  const gname = { s: 's', p1: 'p₁', p2: 'p₂', w1: 'w₁', w2: 'w₂' };
  Deck.slide({
    id: 'c48-07', type: 'animation', title: 'Backward computation, node by node',
    objective: 'Propagate gradients backward through a graph by multiplying local derivatives, adding where paths join.',
    concepts: ['Backward computation', 'Gradient accumulation'],
    html: `
    <svg viewBox="${VB}" style="width:100%;max-height:560px"></svg>
    <div class="row" style="gap:40px;align-items:center;margin-top:10px"><div class="pl"></div><p class="lead now" style="margin:0;flex:1;font-size:30px"></p></div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg'), now = body.querySelector('.now');
      const render = (k) => {
        svg.innerHTML = '';
        const st = k ? back[k - 1] : { grads: {} };
        const gr = {};
        Object.keys(st.grads).forEach((id) => { const v = st.grads[id]; gr[id] = typeof v === 'string' ? v : `∂s/∂${gname[id]} = ${f(v)}`; });
        drawBranch(svg, { locals: true, grads: gr, bold: st.bold });
        now.textContent = k ? `${k}. ${st.t}` : 'Forward values and local derivatives are ready. Press Next.';
      };
      UI.player(body.querySelector('.pl'), back.length, render, ctx);
    },
    notes: {
      objective: 'The Computational graph stepper: the backward pass as an exact sequence.',
      explain: 'Each node receives "how s reacts to me" (orange) and passes it to its inputs, multiplied by the local derivative on each arrow. Step 6 is the new idea: x receives a contribution from p₁ (3) AND from p₂ (4); they are added.',
      math: 'Gradient arriving at a node = Σ over its outgoing arrows of (gradient of the receiving node × local derivative of that arrow). For x: 1·3 + 1·4 = 7.',
      why: 'Adding is exactly right: nudging x moves s through both products at once.',
      mistakes: 'Overwriting the first contribution with the second (x = 4) instead of adding (x = 7).',
      expect: 's 1; p₁ 1; p₂ 1; w₁ 2; w₂ 2; x 7.',
      ask: 'Before step 6: what will x end up with?',
      next: 'Why adding is right — and a check.',
    },
  });

  /* 8 ─ gradient accumulation (Layout C) */
  Deck.slide(T.derive({
    title: 'Where paths join, gradients add',
    intro: `\\(\\cx{x}\\) reaches \\(s\\) along two paths. Collect both:`,
    rows: [
      { lhs: '\\dfrac{\\partial s}{\\partial \\cx{x}}', rhs: '\\dfrac{\\partial s}{\\partial p_1}\\dfrac{\\partial p_1}{\\partial \\cx{x}} + \\dfrac{\\partial s}{\\partial p_2}\\dfrac{\\partial p_2}{\\partial \\cx{x}}', why: 'one product per path, then add' },
      { lhs: '', rhs: `1 \\times ${f(V.w1)} + 1 \\times ${f(V.w2)}`, why: 'local derivatives from the arrows' },
      { lhs: '', rhs: `\\cg{${f(g.x)}}`, why: 'gradient accumulation' },
    ],
    result: `Multiply along each path; add across paths. Check by nudging x to 2.01: s = ${f((V.w1 + V.w2) * (V.x + 0.01), 2)}, slope \\((${f((V.w1 + V.w2) * (V.x + 0.01), 2)} - ${f(V.s)}) / 0.01 = ${f(((V.w1 + V.w2) * (V.x + 0.01) - V.s) / 0.01, 2)}\\).`,
    spec: {
      id: 'c48-08', objective: 'Compute a gradient that accumulates over two paths and verify it by nudging.',
      concepts: ['Gradient accumulation'],
      notes: {
        objective: 'The multivariable chain rule, in its simplest form.',
        explain: 'Row 1: the general rule — one chain-rule product per path. Row 2: the arrow values. Row 3: 7. Row 4: nudging x by 0.01 moves s from 14 to 14.07, a slope of 7.',
        math: 'Directly: s = w₁x + w₂x = (w₁ + w₂)x, so ∂s/∂x = w₁ + w₂ = 7. The graph method gets this without rewriting the formula.',
        why: 'In the 2-2-1 network, ∂ℓ/∂x₁ collects one term through h₁ and one through h₂. Hidden layers of deeper networks accumulate the same way (Ch 52).',
        mistakes: 'Multiplying the two path products (3 × 4 = 12). Multiply ALONG a path, add ACROSS paths.',
        expect: '7.',
        next: 'Three backward patterns worth memorising.',
      },
    },
  }));

  /* 9 ─ backward patterns (comparison) */
  Deck.slide(T.compare({
    title: 'Three backward patterns',
    cols: ['Node', 'Forward', 'Backward: what each input receives', 'In our graph'],
    rows: [
      ['Add', 's = p₁ + p₂', 'the incoming gradient, <b>unchanged</b>, to every input', `p₁ and p₂ both get ${f(g.p1)}`],
      ['Multiply', 'p = w · x', 'the incoming gradient × the <b>other</b> input', `w₁ gets 1 × ${f(V.x)} = ${f(g.w1)}`],
      ['Branch (copy)', 'x used twice', 'the <b>sum</b> of the gradients from every use', `x gets 3 + 4 = ${f(g.x)}`],
    ],
    reveal: true,
    statement: 'Add passes it on, multiply uses the other input, a branch adds up.',
    spec: {
      id: 'c48-09', objective: 'Recognise the backward behaviour of addition, multiplication and branching nodes.',
      concepts: ['Backward computation', 'Gradient accumulation'],
      notes: {
        explain: 'One row per click. These three patterns are enough to read most backward passes at a glance.',
        math: 'Square node (Ch 47): input receives incoming × 2·input. Activation node (Ch 50): incoming × f′(z).',
        ask: 'A node computes s = a − b. What do a and b receive? (a: the incoming gradient; b: its negative.)',
        next: 'Try any numbers.',
      },
    },
  }));

  /* 10 ─ experiment: live graph (Layout D) */
  Deck.slide({
    id: 'c48-10', type: 'interactive-calculator', tag: 'Try it', title: 'Computational graph calculator',
    objective: 'Change the inputs of a branching graph and watch forward values and accumulated gradients update together.',
    concepts: ['Forward computation', 'Backward computation', 'Gradient accumulation'],
    html: `
    <div class="row" style="gap:36px;align-items:center;height:100%">
      <div style="flex:2.3"><svg viewBox="${VB}" style="width:100%"></svg></div>
      <div class="col card">
        <div class="io-in calc ctl-host"></div>
        <div class="io-out" style="margin-top:12px"><div class="label">Gradient of the input (two paths added)</div><div class="readout"><div class="v gx" style="color:var(--grad-t);font-size:44px"></div></div>
          <div class="small muted chk"></div></div>
        <div class="btns" style="margin-top:12px"><button class="btn reset">Reset</button></div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const draw = (v) => {
        const nodes = B.nodes.map((n) => (n.op === 'input' ? Object.assign({}, n, { value: v[n.id] }) : n));
        const R = NN.part07.graph(nodes);
        svg.innerHTML = '';
        const save = Object.assign({}, V); Object.assign(V, R.values);
        LOC['w1-p1'][0] = '× x = ' + f(v.x); LOC['w2-p2'][0] = '× x = ' + f(v.x); LOC['x-p1'][0] = '× w₁ = ' + f(v.w1); LOC['x-p2'][0] = '× w₂ = ' + f(v.w2);
        drawBranch(svg, { locals: true, grads: { s: '∂s/∂s = 1', p1: `∂s/∂p₁ = ${f(R.grads.p1)}`, p2: `∂s/∂p₂ = ${f(R.grads.p2)}`, w1: `∂s/∂w₁ = ${f(R.grads.w1)}`, w2: `∂s/∂w₂ = ${f(R.grads.w2)}`, x: `∂s/∂x = ${f(R.grads.x)}` } });
        Object.assign(V, save);
        LOC['w1-p1'][0] = '× x = ' + f(V.x); LOC['w2-p2'][0] = '× x = ' + f(V.x); LOC['x-p1'][0] = '× w₁ = ' + f(V.w1); LOC['x-p2'][0] = '× w₂ = ' + f(V.w2);
        const parts = R.paths.x.slice().reverse().map((p) => f(p.amount)).join(' + ');
        body.querySelector('.gx').textContent = `${parts} = ${f(R.grads.x)}`;
        const sOf = (x) => NN.part07.graph(B.nodes.map((n) => (n.op === 'input' ? Object.assign({}, n, { value: n.id === 'x' ? x : v[n.id] }) : n))).values.s;
        body.querySelector('.chk').textContent = `nudge check (h = 0.001): ${f(NN.derivative.numeric(sOf, v.x, 1e-3), 3)}`;
      };
      const ctl = UI.controls(body.querySelector('.ctl-host'), [
        { key: 'x', name: 'Input x', min: -5, max: 5, step: 0.5, value: V.x, color: 'input', decimals: 2 },
        { key: 'w1', name: 'Weight w₁', min: -5, max: 5, step: 0.5, value: V.w1, color: 'weight', decimals: 2 },
        { key: 'w2', name: 'Weight w₂', min: -5, max: 5, step: 0.5, value: V.w2, color: 'weight', decimals: 2 },
      ], ctx, draw);
      ctx.on(body.querySelector('.reset'), 'click', () => ctl.reset());
    },
    notes: {
      objective: 'Experiment with forward values, local derivatives and accumulation on a live graph.',
      explain: 'Every number is computed by NN.part07.graph: forward values, local derivatives on the arrows, and backward gradients with accumulation. The card shows the two contributions that add up at x, and a finite-difference check.',
      experiments: ['Set w₂ = −3: the two paths nearly cancel (3 − 3 = 0) — x has no influence on s even though it is used twice.', 'Change x only: ∂s/∂x does not change. Why? (It equals w₁ + w₂; x appears only in the weights’ gradients.)', 'Set x = 0: the weights’ gradients become 0 — a zero input gives its weights nothing to learn from.'],
      ask: 'Which gradients change when you move w₁? (∂s/∂x — through the arrow labelled w₁.)',
      expect: 'Default: 3 + 4 = 7; weights 2 and 2.',
      next: 'Back to Ravi: his neuron as a graph.',
    },
  });

  /* 11 ─ Ravi's neuron as a computational graph (bridge to Ch 49) */
  Deck.slide({
    id: 'c48-11', type: 'architecture-diagram', valign: 'center', title: 'Ravi’s neuron as a computational graph',
    subtitle: `x = ${f(O.x)}, w = ${f(O.w)}, b = ${f(O.b)}, y = ${f(O.y)}: every input and every operation is a node.`,
    objective: 'Draw the one-neuron forward pass with squared loss as a computational graph with its forward values.',
    concepts: ['Nodes and operations', 'Intermediate values', 'Forward computation'],
    html: `
    <svg viewBox="0 -20 1400 520" style="width:100%"></svg>
    <div class="statement" data-step="3" style="margin-top:26px">Next chapter: run this graph backwards to get ∂ℓ/∂w and ∂ℓ/∂b.</div>`,
    mount(body) {
      const v = OG.values;
      BP.boxes(body.querySelector('svg'), {
        nodes: [
          { id: 'w', x: 120, y: 90, w: 180, h: 96, label: 'Weight w', value: f(v.w), c: 'weight', vfs: 40 },
          { id: 'x', x: 120, y: 300, w: 180, h: 96, label: 'Input x', value: f(v.x), c: 'input', vfs: 40 },
          { id: 'p', x: 430, y: 195, w: 190, h: 96, label: 'Multiply', value: f(v.p), c: 'weight', vfs: 40, step: 1 },
          { id: 'yhat', x: 720, y: 195, w: 190, h: 96, label: 'Add bias', value: f(v.yhat), c: 'bias', vfs: 40, step: 1 },
          { id: 'b', x: 720, y: 410, w: 170, h: 90, label: '', value: `b = ${f(v.b)}`, c: 'bias', vfs: 34, step: 1 },
          { id: 'e', x: 1010, y: 195, w: 190, h: 96, label: 'Error', value: f(v.e), c: 'loss', vfs: 40, step: 2 },
          { id: 'y', x: 1010, y: 410, w: 170, h: 90, label: '', value: `y = ${f(v.y)}`, c: 'target', vfs: 34, step: 2 },
          { id: 'l', x: 1290, y: 195, w: 190, h: 96, label: 'Square', value: f(v.l), c: 'loss', vfs: 40, step: 2 },
        ],
        edges: [{ from: 'w', to: 'p', step: 1 }, { from: 'x', to: 'p', step: 1 }, { from: 'p', to: 'yhat', step: 1 }, { from: 'b', to: 'yhat', fromSide: 'top', toSide: 'bottom', step: 1 },
          { from: 'yhat', to: 'e', step: 2 }, { from: 'y', to: 'e', fromSide: 'top', toSide: 'bottom', step: 2 }, { from: 'e', to: 'l', step: 2 }],
      });
    },
    notes: {
      objective: 'Same neuron as Chapter 47, now as a graph with every input visible.',
      explain: 'Step 1: the neuron itself (multiply, add bias). Step 2: the loss part (error against the target, square). Leaves: w, x, b, y. Each will receive a gradient in the backward pass; we care about the parameters w and b.',
      math: 'p = w·x = 6, ŷ = p + b = 7, e = ŷ − y = −2, ℓ = e² = 4. Identity activation: ŷ = z.',
      ask: 'Which arrows will carry the local derivative 1? (p → Add, b → Add, ŷ → Error.) Which carries −1? (y → Error.)',
      next: 'A tempting shortcut with branching.',
    },
  });

  /* 12 ─ misconception */
  Deck.slide(T.misconception({
    title: 'When a value is used twice…',
    myth: 'Keep one path’s gradient — the later one overwrites the earlier one.',
    fact: `Gradients from every use are <b>added</b>: ∂s/∂x = 3 + 4 = ${f(g.x)}, not 4.`,
    why: 'Nudging x moves both products at the same time, so both effects reach s. Code that “sets” a gradient instead of adding to it is a classic backpropagation bug.',
    spec: {
      id: 'c48-12', objective: 'Recognise that gradients from multiple uses of a value accumulate by addition.',
      notes: {
        explain: 'Belief, fact, why. The nudge check (slide 8) shows 7.',
        math: 'This is why implementations start every gradient at 0 and add (+=) each contribution.',
        ask: 'In the 2-2-1 network, which values are used more than once? (x₁ and x₂, each by both hidden neurons.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 13 ─ knowledge check */
  Deck.slide(T.check({
    question: 'Draw the graph of \\(q = x\\cdot y + x\\) and find \\(\\partial q/\\partial x\\) and \\(\\partial q/\\partial y\\) at \\(x = 3,\\ y = 2\\).',
    answer: 'Forward: \\(m = 3 \\times 2 = 6\\), then \\(q = 6 + 3 = 9\\).<br>x is used twice, so add its two paths:<br>\\(\\partial q/\\partial x = \\underbrace{y \\times 1}_{\\text{via } m} + \\underbrace{1}_{\\text{direct}} = 2 + 1 = \\mathbf{3}\\)<br>\\(\\partial q/\\partial y = x \\times 1 = \\mathbf{3}\\)',
    work: '<div class="label" style="font-family:var(--font)">Hint: name the product</div><div>\\(m = x \\cdot y,\\qquad q = m + x\\)</div>',
    spec: {
      id: 'c48-13', objective: 'Build a small branching graph and compute its gradients with accumulation.',
      notes: {
        explain: 'Two nodes: a product m = x·y and a sum q = m + x. x feeds both.',
        expect: 'q = 9; ∂q/∂x = 2 + 1 = 3; ∂q/∂y = 3.',
        mistakes: 'Forgetting the direct path x → q (answer 2), or forgetting the path through m (answer 1).',
        next: 'The new vocabulary.',
      },
    },
  }));

  /* 14 ─ bridge */
  Deck.slide(T.bridge({
    title: 'From the picture to the terms',
    rows: [
      ['a box with a value or operation', 'node', '—', '', 'this chapter'],
      ['“is used by”', 'directed edge', '→', '', 'this chapter'],
      ['values computed on the way', 'intermediate values', '\\(p_1,\\ p_2,\\ s\\)', '', 'this chapter'],
      ['one value, several uses', 'gradient accumulation', '\\(\\text{add over paths: } 3 + 4\\)', 'c-grad', 'this chapter'],
      ['boxes and arrows for a calculation', 'computational graph', '—', '', 'this chapter'],
    ],
    spec: {
      id: 'c48-14', objective: 'Map the parts of a computational graph to their names.',
      notes: { explain: 'One row per click.', math: 'Formally a directed acyclic graph (DAG): arrows have a direction and never loop back.', next: 'Summary.' },
    },
  }));

  /* 15 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 48 in four takeaways',
    lines: [
      { h: 'Nodes and arrows', d: 'operations and “is used by”', c: 'op' },
      { h: 'Forward', d: 'in dependency order; keep every value', c: 'pred' },
      { h: 'Backward', d: 'incoming gradient × local derivative', c: 'grad' },
      { h: 'Paths join → add', d: `∂s/∂x = 3 + 4 = ${f(g.x)}`, c: 'loss' },
    ],
    next: { num: 49, title: 'Backpropagation through one neuron', text: 'Run Ravi’s neuron graph backwards: the gradient of one weight, of one bias, and a first update.' },
    spec: {
      id: 'c48-15', objective: 'Consolidate the chapter and preview Chapter 49.',
      notes: { explain: 'Reveal the four takeaways.', ask: '"Which node in Ravi’s neuron graph will receive the gradient first?" (The loss, with 1.)', next: 'Chapter 49.' },
    },
  }));
})();
