/* ===========================================================
   Chapter 04 — Understanding functions            (Part 1 · CORE)
   Story: Ravi's rule "price = 2 × size + 10" is a machine: one size in, one price out.
   Mathematics calls that a function. f(x) = x + 2, g(x) = 2x, h(x) = 2x + 10.
   Numbers: NN.ex.p01.ch04. Maths: NN.part01.linear / differences.
   =========================================================== */
(function () {
  const E = NN.ex.p01.ch04, S = NN.scalar, P1 = NN.part01, C = Plot.C, H = E.houses;
  const [F, G2, Hf] = E.fns;
  const fnColors = [C.op[0], C.weight[0], C.pred[0]];

  Deck.chapter({ id: 'c04', part: 1, num: 4, title: 'Understanding functions', complete: true });

  /* 1 ─ opening */
  Deck.slide(T.opener({
    num: 4, part: 1, partTitle: 'The learning problem', chapterTitle: 'Understanding functions', questionStep: 1,
    question: 'Ravi’s rule takes a size and gives back a price. What kind of mathematical object is that?',
    spec: {
      id: 'c04-01', objective: 'Pose the chapter question: what is a rule that turns inputs into outputs?',
      notes: {
        explain: 'Chapter 03 drew trend lines. Every trend line is a rule: give it a size, it gives a price. Today we give such rules their mathematical name and notation.',
        ask: '"What else in daily life works like this — one thing in, one answer out?"',
        expect: 'A calculator key, a currency converter, a recipe scaled by servings, a taxi fare by distance.',
        next: 'What learners will be able to do.',
      },
    },
  }));

  /* 2 ─ objectives */
  Deck.slide(T.objectives({
    items: [
      { h: 'Say what a function is', d: 'each input gives exactly one output', c: 'input' },
      { h: 'Read and write f(x)', d: '“f of x”: the output for input x', c: 'weight' },
      { h: 'Evaluate and graph', d: 'a table of values becomes a line or a curve', c: 'pred' },
      { h: 'Linear or nonlinear', d: 'constant steps or changing steps', c: 'act' },
    ],
    footnote: 'Outcome: you can write Ravi’s rule as a function and evaluate it.',
    spec: {
      id: 'c04-02', objective: 'State what learners will be able to do by the end of the chapter.',
      notes: { explain: 'Four outcomes; the summary returns to them.', prereq: 'Chapter 03: trend lines turn a size into a price. Arithmetic with + and ×.', next: 'Back to Ravi’s rule.' },
    },
  }));

  /* 3 ─ problem: the rule as a machine */
  Deck.slide({
    id: 'c04-03', type: 'problem-statement', scene: 'Scene 1', title: 'Ravi’s rule is a machine',
    subtitle: 'One size goes in. One price comes out. Every time.',
    objective: 'See a prediction rule as a machine that maps each input to one output.',
    concepts: ['What is a function', 'Input, output and mapping'],
    html: `
    <svg viewBox="0 0 1500 300" style="width:100%"></svg>
    <div class="row" style="gap:60px;margin-top:30px">
      <p class="lead col" data-step="1">Same size in → same price out. The machine never hesitates.</p>
      <div class="statement col" data-step="2">A rule that gives exactly one output for each input is a <b>function</b>.</div>
    </div>`,
    mount(body) {
      Plot.flow(body.querySelector('svg'), {
        nodes: [
          { id: 'i', x: 210, y: 170, w: 300, h: 130, label: `size ${E.evalH.x}`, sub: 'input', color: 'input', fs: 40, sfs: 24 },
          { id: 'r', x: 750, y: 170, w: 420, h: 130, label: '2 × size + 10', sub: 'Ravi’s rule', color: 'navy', fs: 40, sfs: 24 },
          { id: 'o', x: 1290, y: 170, w: 300, h: 130, label: `₹${E.evalH.fx} lakh`, sub: 'output', color: 'pred', fs: 40, sfs: 24 },
        ],
        edges: [{ from: 'i', to: 'r' }, { from: 'r', to: 'o' }],
      });
    },
    notes: {
      objective: 'The function idea, before the word.',
      explain: 'Chapter 01’s customer: size 12 → 2 × 12 + 10 = 34. Step 1: repeatable — the same size always gives the same price. Step 2: the name.',
      why: 'A neural network is a (big) function: features in, prediction out. Everything from here on is about building and tuning functions.',
      ask: 'Could Ravi’s rule ever give two different prices for size 12? (No — that is what makes it a function.)',
      next: 'A simpler machine to study the idea.',
    },
  });

  /* 4 ─ a function machine: f(x) = x + 2 */
  Deck.slide(T.concept({
    title: 'A function machine: add 2',
    hero: `<div style="width:100%">${T.compose({ terms: [{ lbl: 'input x', val: E.machine.x, c: 'x' }, { lbl: 'rule: add 2', val: '+ 2', c: 'z', step: 1 }, { lbl: 'output', val: E.machine.fx, c: 'y', step: 2 }], ops: ['→', '='] })}</div>`,
    line: 'Put in 3, get out 5. Put in 3 again: 5 again.', lineStep: 3,
    takeaway: 'One input in, exactly one output out.', takeawayStep: 4,
    spec: {
      id: 'c04-04', objective: 'Describe a function as a rule that turns each input into one output.',
      concepts: ['What is a function'],
      notes: {
        objective: 'The machine picture of a function.',
        explain: 'Step 1: the rule. Step 2: the output. Step 3: repeatability. Step 4: the definition in one line.',
        ask: 'What comes out for 10? For −2? (12; 0.)',
        expect: 'Any number can go in; the rule always answers.',
        mistakes: 'Thinking a function must involve x and a formula. A function is any rule with one output per input — a table can be a function too.',
        next: 'Draw many inputs at once: a mapping.',
      },
    },
  }));

  /* 5 ─ mapping */
  Deck.slide({
    id: 'c04-05', type: 'concept', title: 'A mapping: every input has one arrow',
    objective: 'Represent a function as a mapping from inputs to outputs and recognise a non-function.',
    concepts: ['Input, output and mapping'],
    html: `
    <div class="row" style="gap:50px;align-items:center">
      <div class="col" style="flex:1.1"><div class="label" style="text-align:center;text-transform:none;font-size:26px">\\(f(x) = x + 2\\): a function</div><svg class="m1" viewBox="0 0 640 432" style="width:100%"></svg></div>
      <div class="col" style="flex:1.1" data-step="1"><div class="label c-loss" style="text-align:center;text-transform:none;font-size:26px">Not a function</div><svg class="m2" viewBox="0 0 640 432" style="width:100%"></svg></div>
    </div>
    <div class="statement" data-step="2" style="margin-top:20px">Two outputs for one input: the machine could not decide. Not a function.</div>`,
    mount(body) {
      const map = (svg, ins, outs, arrows, bad) => {
        const ar = Plot.arrowMarker(svg, C.op[0]), arB = Plot.arrowMarker(svg, C.loss[0]);
        const oval = (cx, label, col) => { Plot.el('ellipse', { cx, cy: 210, rx: 110, ry: 178, fill: C[col][1], stroke: C[col][0], 'stroke-width': 2 }, svg); Plot.el('text', { x: cx, y: 424, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: C[col][2], text: label }, svg); };
        oval(130, 'inputs', 'input'); oval(510, 'outputs', 'pred');
        const yi = (k, n) => 210 + (k - (n - 1) / 2) * 105;
        ins.forEach((v, k) => Plot.el('text', { x: 130, y: yi(k, ins.length) + 12, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 700, fill: C.input[0], text: v }, svg));
        outs.forEach((v, k) => Plot.el('text', { x: 510, y: yi(k, outs.length) + 12, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 700, fill: C.pred[0], text: v }, svg));
        arrows.forEach(([a, b]) => { const isBad = bad && bad.includes(a); Plot.el('line', { x1: 175, y1: yi(a, ins.length), x2: 455, y2: yi(b, outs.length), stroke: isBad ? C.loss[0] : C.op[0], 'stroke-width': isBad ? 3.5 : 2.5, 'marker-end': `url(#${isBad ? arB : ar})` }, svg); });
      };
      map(body.querySelector('.m1'), E.mapping.inputs, E.mapping.outputs, [[0, 0], [1, 1], [2, 2]]);
      map(body.querySelector('.m2'), [1, 2, 3], [3, 4, 5, 6], [[0, 0], [1, 1], [1, 3], [2, 2]], [1]);
    },
    notes: {
      objective: 'Mapping picture; the one-output rule.',
      explain: 'Left: 1 → 3, 2 → 4, 3 → 5 — each input has exactly one arrow. Step 1: a rule where 2 goes to both 4 and 6 — two arrows leave one input. Step 2: that is not a function.',
      math: 'Formally: a function assigns to every element of its input set (domain) exactly one element of its output set. Two inputs MAY share an output (that is allowed: e.g. f(x) = x² gives f(2) = f(−2) = 4).',
      ask: 'Is "the price a house sold for, given its size" a function of the data? (Not always — two size-25 houses sold at different prices in the noisy data. A model, however, must be a function.)',
      mistakes: 'Thinking two inputs with the same output break the rule. Only one input with two outputs does.',
      next: 'A short way to write all this: f(x).',
    },
  });

  /* 6 ─ notation */
  Deck.slide(T.formula({
    title: 'Function notation: f(x)',
    tex: 'f(\\cx{x}) = \\cx{x} + 2 \\qquad f(\\cx{3}) = \\cx{3} + 2 = \\cy{5}',
    legend: [
      { tex: 'f', meaning: 'the name of the function (the machine)' },
      { tex: '\\cx{x}', meaning: 'the input — any number we put in' },
      { tex: 'f(\\cx{x})', meaning: 'the output for input x, read “f of x”' },
      { tex: 'f(\\cx{3})', meaning: '“f of 3” \\(= \\cy{5}\\): put in 3, get 5' },
    ],
    reveal: true,
    spec: {
      id: 'c04-06', objective: 'Read and write function notation f(x) and evaluate it at a number.',
      concepts: ['Function notation f(x)'],
      notes: {
        objective: 'Read f(x) aloud correctly.',
        explain: 'Reveal one symbol per click. The brackets mean "apply f to", not multiplication.',
        math: 'Other names are fine: g(x), h(x), price(size). The letter in brackets is a placeholder: f(x) = x + 2 and f(t) = t + 2 are the same function.',
        ask: 'What is f(10)? f(0)? (12; 2.)',
        mistakes: 'Reading f(x) as "f times x". Writing f(3) = x + 2 instead of substituting 3 everywhere x appears.',
        whiteboard: 'Write f(□) = □ + 2 with boxes; put the same number in every box.',
        next: 'Evaluate Ravi’s rule step by step.',
      },
    },
  }));

  /* 7 ─ evaluating h(12) (Layout C) */
  Deck.slide(T.derive({
    title: 'Evaluating a function, one operation at a time',
    intro: `Ravi’s rule as a function: \\(h(\\cx{x}) = 2\\cx{x} + 10\\). The customer’s house: \\(\\cx{x} = ${E.evalH.x}\\).`,
    rows: [
      { lhs: `h(\\cx{x})`, rhs: '2\\cx{x} + 10', why: 'the rule' },
      { lhs: `h(\\cx{${E.evalH.x}})`, rhs: `2 \\times \\cx{${E.evalH.x}} + 10`, why: 'substitute 12 for x' },
      { lhs: '', rhs: `${E.evalH.ax} + 10`, why: 'multiply first' },
      { lhs: '', rhs: `\\cy{${E.evalH.fx}}`, why: 'then add: ₹34 lakh' },
    ],
    result: '2x means 2 × x. Multiply before you add.',
    spec: {
      id: 'c04-07', objective: 'Evaluate h(x) = 2x + 10 at x = 12 by substitution, multiplication and addition.',
      concepts: ['f(x)=x+2, f(x)=2x, f(x)=2x+10', 'Function notation f(x)'],
      notes: {
        objective: 'One complete evaluation, by hand.',
        explain: 'General rule → substitute → multiply → add. The same four lines will become the neuron calculation in Chapter 09.',
        math: '2x is shorthand for 2 × x (multiplication is implied when a number sits next to a letter). Order of operations: multiplication before addition.',
        mistakes: '2 × (12 + 10) = 44 — adding first. Or writing 212 for "2 next to 12".',
        expect: 'h(12) = 34. Also g(4) = 2 × 4 = 8 and f(4) = 6.',
        ask: 'What is h(0)? (10 — the starting price.)',
        next: 'Three functions, many inputs: a table of values.',
      },
    },
  }));

  /* 8 ─ table of values (Layout B) */
  Deck.slide({
    id: 'c04-08', type: 'data-table', title: 'Three functions, one table of values',
    objective: 'Build a table of values for f(x) = x + 2, g(x) = 2x and h(x) = 2x + 10.',
    concepts: ['f(x)=x+2, f(x)=2x, f(x)=2x+10'],
    html: `
    <table class="data" style="width:100%;font-size:42px;margin-top:40px">
      <tr><th style="text-transform:none;font-size:30px">\\(\\cx{x}\\)</th>${E.xs.map((x) => `<th class="c-input" style="font-size:30px">${x}</th>`).join('')}</tr>
      ${E.fns.map((f, k) => `<tr data-step="${k + 1}"><td class="math-md" style="white-space:nowrap;padding:18px 0">\\(${f.tex}\\)</td>${f.values.map((v) => `<td style="color:${fnColors[k]};font-weight:600">${S.fmt(v)}</td>`).join('')}</tr>`).join('')}
    </table>
    <div class="statement" data-step="4" style="margin-top:70px">Same inputs, different rules, different outputs.</div>`,
    notes: {
      objective: 'Tabulate three functions.',
      explain: 'Fill each row by hand with the class before revealing it. f adds 2; g doubles; h doubles then adds 10 — h is Ravi’s rule.',
      expect: 'f: 2, 7, 12, 17, 22, 27. g: 0, 10, 20, 30, 40, 50. h: 10, 20, 30, 40, 50, 60.',
      ask: 'Compare g and h: what is the difference in every column? (Always 10.)',
      mistakes: 'Forgetting x = 0: g(0) = 0 but h(0) = 10.',
      next: 'Plot the table.',
    },
  });

  /* 9 ─ graphs of the three functions */
  Deck.slide({
    id: 'c04-09', type: 'graph-exploration', title: 'The graph of a function',
    objective: 'Plot a function’s table of values and recognise each linear function as a straight line.',
    concepts: ['Function graphs', 'Linear functions'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Each pair (x, f(x)) is one point.</p>
        <p class="lead" data-step="2"><b>× 2</b> makes the line <b>steeper</b>.</p>
        <p class="lead" data-step="3"><b>+ 10</b> <b>lifts</b> the whole line.</p>
        <div class="statement" data-step="4" style="margin-top:20px">Ravi’s rule h goes through all five sales.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 30], y: [0, 70], box: [100, 86, 740, 384], xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [0, 10, 20, 30, 40, 50, 60, 70], xlabel: 'x', ylabel: 'output' });
      E.fns.forEach((f, k) => {
        const g = Plot.el('g', k ? { 'data-step': k + 1 } : {}, G.plot);
        G.line(f.a, f.c, { stroke: fnColors[k], 'stroke-width': 4 }, g);
        E.xs.forEach((x, i) => Plot.el('circle', { cx: G.sx(x), cy: G.sy(f.values[i]), r: 7, fill: '#fff', stroke: fnColors[k], 'stroke-width': 3 }, g));
      });
      const ht = Plot.el('g', { 'data-step': 4 }, G.plot); H.rows.forEach((r) => Plot.target(G, r.size, r.price, ht, 11));
      const lg = Plot.el('g', {}, svg);
      Plot.legend(lg, 110, 24, [{ kind: 'line', color: fnColors[0], label: 'f(x) = x + 2' }], 22);
      Plot.legend(Plot.el('g', { 'data-step': 2 }, svg), 345, 24, [{ kind: 'line', color: fnColors[1], label: 'g(x) = 2x' }], 22);
      Plot.legend(Plot.el('g', { 'data-step': 3 }, svg), 540, 24, [{ kind: 'line', color: fnColors[2], label: 'h(x) = 2x + 10' }], 22);
      Plot.legend(Plot.el('g', { 'data-step': 4 }, svg), 110, 56, [{ kind: 'target', label: 'Ravi’s five sales' }], 22);
    },
    notes: {
      objective: 'Table → graph.',
      explain: 'f first (grey). Step 2: g (purple) — twice as steep. Step 3: h (green) — the same steepness as g, lifted by 10. Step 4: Ravi’s five sales (navy dots) sit exactly on h.',
      math: 'For a linear function a·x + c: the multiplier a sets the steepness (slope), the added c sets where the line crosses the vertical axis (intercept). In the neuron, a becomes the weight w and c the bias b (Chapters 07–08).',
      ask: 'Where does each line cross the vertical axis? (f at 2, g at 0, h at 10.)',
      next: 'Try any function of this form yourself.',
    },
  });

  /* 10 ─ function explorer (Layout D) */
  const X = E.explorer;
  Deck.slide({
    id: 'c04-10', type: 'interactive-calculator', tag: 'Try it', title: 'Function explorer',
    subtitle: 'Choose the multiplier and the added number; the graph, equation and output change together.',
    objective: 'Change the multiplier and constant of f(x) = ax + c and evaluate it at any input.',
    concepts: ['Function graphs', 'Linear functions', 'f(x)=x+2, f(x)=2x, f(x)=2x+10'],
    html: `
    <div class="row" style="gap:44px">
      <div style="flex:1.2"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col card" style="padding:18px 26px">
        <div class="btns no-print" style="margin-bottom:6px"><button class="btn" data-p="0">x + 2</button><button class="btn" data-p="1">2x</button><button class="btn" data-p="2">2x + 10</button><button class="btn reset">Reset</button></div>
        <div class="calc"></div>
        <div class="eqn math-sm" style="margin:8px 0 0"></div>
        <div style="border-top:1px solid var(--rule);padding-top:8px;margin-top:8px">
          <div class="small muted">Output</div>
          <div class="out" style="font-size:60px;font-weight:700;color:var(--pred);line-height:1.1"></div>
        </div>
      </div>
    </div>`,
    mount(body, ctx) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: X.xRange, y: [-40, 80], box: [100, 50, 740, 410], xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [-40, -20, 0, 20, 40, 60, 80], xlabel: 'input x', ylabel: 'output f(x)' });
      Plot.legend(svg, 110, 20, [{ kind: 'line', color: C.pred[0], label: 'f(x) = ax + c' }, { kind: 'pred', label: '(x, f(x))' }, { kind: 'target', label: 'Ravi’s sales' }], 22);
      const ht = G.layer(); H.rows.forEach((r) => Plot.target(G, r.size, r.price, ht, 8));
      const ln = G.line(X.a, X.c, { stroke: C.pred[0], 'stroke-width': 4 });
      const guide = Plot.el('path', { fill: 'none', stroke: C.input[0], 'stroke-width': 2.5, 'stroke-dasharray': '7 6' }, G.plot);
      const pt = Plot.pred(G, X.x, 0, G.plot, 13), offs = G.layer(G.over);
      const api = UI.controls(body.querySelector('.calc'), [
        { key: 'a', name: 'Multiplier a', min: X.aRange[0], max: X.aRange[1], step: 0.1, value: X.a, color: 'weight', decimals: 2 },
        { key: 'c', name: 'Added number c', min: X.cRange[0], max: X.cRange[1], step: 1, value: X.c, color: 'bias', decimals: 2 },
        { key: 'x', name: 'Input x', min: X.xRange[0], max: X.xRange[1], step: 0.5, value: X.x, color: 'input', decimals: 2 },
      ], ctx, ({ a, c, x }) => {
        const r = P1.linear(a, c, x);
        G.setLine(ln, a, c);
        Plot.movePred(pt, G, x, r.fx, 13);
        offs.innerHTML = ''; if (!G.inside(x, r.fx)) Plot.offscreen(G, x, r.fx, offs);
        guide.setAttribute('d', `M${G.sx(x)},${G.sy(0)} L${G.sx(x)},${G.sy(r.fx)}`);
        Deck.tex(body.querySelector('.eqn'), `f(\\cx{${S.fmt(x, 2)}}) = \\cw{${S.paren(a, 2)}} \\times \\cx{${S.fmt(x, 2)}} \\cb{${S.fmtTerm(c, 2)}} = ${S.fmt(r.ax, 2)} \\cb{${S.fmtTerm(c, 2)}}`);
        body.querySelector('.out').textContent = `f(${S.fmt(x, 2)}) = ${S.fmt(r.fx, 2)}`;
      }, { resetButton: body.querySelector('.reset') });
      body.querySelectorAll('[data-p]').forEach((b) => ctx.on(b, 'click', () => { const f = E.fns[+b.dataset.p]; api.set('a', f.a); api.set('c', f.c); }));
    },
    notes: {
      objective: 'Explore a·x + c freely.',
      explain: 'Starts at Ravi’s rule 2x + 10 with x = 12: output 34. The presets jump to the three functions of the chapter.',
      experiments: [
        'Preset x + 2, input 3: output 5 (slide 4).',
        'Change only a: the line pivots around (0, c). Change only c: it slides up and down without turning.',
        'a = 0: a flat line — the output ignores the input completely.',
        'a = −2, c = 40: a falling line, like price against distance (Chapter 03).',
        'a = 4, c = 40, x = 30: output 160 is off the chart; the arrow shows the true value.',
      ],
      math: 'Substitution shown in the card: f(x) = a × x + c with negative values bracketed, e.g. (−2) × 12 + 40 = −24 + 40 = 16.',
      next: 'Not every function draws a straight line.',
    },
  });

  /* 11 ─ linear vs nonlinear: differences (Layout B) */
  const Q = E.nonlinear;
  Deck.slide({
    id: 'c04-11', type: 'numerical-example', title: 'Linear or nonlinear? Look at the steps',
    objective: 'Distinguish linear and nonlinear functions by their successive differences.',
    concepts: ['Linear functions', 'Nonlinear functions'],
    html: `
    <div class="row" style="gap:70px">
      <div class="col">
        <div class="label c-pred">Linear · \\(h(x) = 2x + 10\\)</div>
        <table class="data" style="width:100%"><tr style="text-transform:none"><th style="text-transform:none">x</th><th style="text-transform:none">h(x)</th><th>step</th></tr>
          ${E.xs.map((x, i) => `<tr><td class="c-input">${x}</td><td>${S.fmt(Hf.values[i])}</td><td class="b">${i ? '+' + S.fmt(Hf.diffs[i - 1]) : ''}</td></tr>`).join('')}</table>
      </div>
      <div class="col" data-step="1">
        <div class="label c-act">Nonlinear · \\(${Q.tex}\\)</div>
        <table class="data" style="width:100%"><tr><th style="text-transform:none">x</th><th style="text-transform:none">q(x)</th><th>step</th></tr>
          ${E.xs.map((x, i) => `<tr><td class="c-input">${x}</td><td>${S.fmt(Q.values[i], 1)}</td><td class="b c-act">${i ? '+' + S.fmt(Q.diffs[i - 1], 1) : ''}</td></tr>`).join('')}</table>
      </div>
    </div>
    <div class="statement" data-step="2" style="margin-top:34px">Equal input steps, equal output steps: linear. Changing steps: nonlinear.</div>`,
    notes: {
      objective: 'A numerical test for linearity.',
      explain: 'Left: x rises by 5 each row; h rises by 10 every time. Step 1: q(x) = x²/10 — the steps grow: 2.5, 7.5, 12.5… Step 2: the rule.',
      math: 'x² means x × x. q(15) = 225/10 = 22.5. For a linear function a·x + c, a step of Δx always changes the output by a·Δx — here 2 × 5 = 10. Chapter 03 called this the constant rate of change.',
      ask: 'Is f(x) = x + 2 linear by this test? (Yes, steps of +5.)',
      mistakes: 'Checking only two points — any two points lie on some straight line. You need at least three.',
      next: 'What the two look like.',
    },
  });

  /* 12 ─ graphs: straight line vs curve */
  Deck.slide({
    id: 'c04-12', type: 'graph-exploration', title: 'A straight line and a curve',
    objective: 'Recognise linear functions as straight lines and nonlinear functions as curves.',
    concepts: ['Function graphs', 'Nonlinear functions'],
    html: `
    <div class="row" style="gap:56px;align-items:center">
      <div style="flex:1.35"><svg viewBox="0 0 880 560" style="width:100%"></svg></div>
      <div class="col">
        <p class="lead">Linear: the same steepness everywhere.</p>
        <p class="lead" data-step="1">Nonlinear: the steepness keeps changing.</p>
        <div class="statement" data-step="2" style="margin-top:24px">Chapter 03’s distance–price curve was a nonlinear function.</div>
      </div>
    </div>`,
    mount(body) {
      const svg = body.querySelector('svg');
      const G = Plot.graph(svg, { x: [0, 25], y: [0, 70], box: [100, 60, 740, 410], xticks: E.xs, yticks: [0, 10, 20, 30, 40, 50, 60, 70], xlabel: 'x', ylabel: 'output' });
      G.line(Hf.a, Hf.c, { stroke: C.pred[0], 'stroke-width': 4 });
      E.xs.forEach((x, i) => Plot.el('circle', { cx: G.sx(x), cy: G.sy(Hf.values[i]), r: 7, fill: '#fff', stroke: C.pred[0], 'stroke-width': 3 }, G.plot));
      const g = Plot.el('g', { 'data-step': 1 }, G.plot);
      G.curve(Q.fn, { stroke: C.act[0], 'stroke-width': 4 }, g);
      E.xs.forEach((x, i) => Plot.el('rect', { x: G.sx(x) - 7, y: G.sy(Q.values[i]) - 7, width: 14, height: 14, fill: '#fff', stroke: C.act[0], 'stroke-width': 3 }, g));
      Plot.legend(svg, 110, 24, [{ kind: 'line', color: C.pred[0], label: 'h(x) = 2x + 10 (linear)' }], 22);
      Plot.legend(Plot.el('g', { 'data-step': 1 }, svg), 470, 24, [{ kind: 'line', color: C.act[0], label: 'q(x) = x²/10 (nonlinear)' }], 22);
    },
    notes: {
      objective: 'See the difference.',
      explain: 'Green line h: constant slope. Step 1: q (teal, square markers) starts flat and gets steeper and steeper. Step 2: the distance curve from Chapter 03 bends the other way, but it is just as nonlinear.',
      why: 'One neuron (without an activation) is a linear function of its input — it can only draw straight lines. Part 5 shows how activation functions let networks build curves.',
      ask: 'Where does the curve overtake the line? (Near the right edge, at x ≈ 24.1, where x²/10 = 2x + 10: x = 10 + √200.) Below that, q stays under h.',
      next: 'Ravi’s rule, in function language.',
    },
  });

  /* 13 ─ Ravi's rule as a function */
  Deck.slide(T.concept({
    title: 'Ravi’s rule, written as a function',
    hero: `<div style="width:100%">
      <div class="math-lg" style="text-align:center">\\[\\text{price}(\\cx{x}) = \\cw{2}\\,\\cx{x} + \\cb{10}\\]</div>
      <div data-step="1">${T.compose({ terms: [{ lbl: 'size', val: '12', c: 'x' }, { lbl: 'price(12)', val: '34', c: 'y' }], ops: ['→'], scale: 0.75 })}</div></div>`,
    line: 'The five sales are five input–output pairs of this one function.', lineStep: 2,
    takeaway: 'A prediction model is a function: features in, prediction out.', takeawayStep: 3,
    spec: {
      id: 'c04-13', objective: 'Recognise Ravi’s pricing rule as a linear function of size.',
      concepts: ['What is a function', 'Linear functions'],
      notes: {
        objective: 'Connect the story to the notation.',
        explain: 'The function is named "price"; its input x is the size. Step 1: the customer. Step 2: (5, 20), (10, 30), (15, 40), (20, 50), (25, 60) are its input–output pairs. Step 3: the big idea of the course.',
        math: 'The 2 (purple) and 10 (amber) are coloured as they will be from now on: weight and bias. Chapter 06 turns this function into an artificial neuron.',
        ask: 'Is price(x) linear? How do you know? (Yes: equal size steps give equal price steps.)',
        next: 'A common misreading of the notation.',
      },
    },
  }));

  /* 14 ─ misconception */
  Deck.slide(T.misconception({
    title: 'Does f(x) mean f times x?',
    myth: '\\(f(x)\\) means \\(f \\times x\\), like \\(2(x)\\) means \\(2 \\times x\\).',
    fact: '\\(f\\) is a <b>name</b>, not a number. \\(f(x)\\) is the <b>output</b> of the machine \\(f\\) when its input is \\(x\\).',
    why: 'So \\(f(3) = 5\\) for \\(f(x) = x + 2\\) — not “\\(f \\times 3\\)”. Brackets after a function’s name mean “apply it to”.',
    spec: {
      id: 'c04-14', objective: 'Read f(x) as function application, not multiplication.',
      notes: {
        explain: 'Belief, fact (step 1), example (step 2).',
        ask: 'If f(x) = 2x, what is f(5)? And what is 2(5)? (Both 10 — but for different reasons: f(5) applies f; 2(5) multiplies.)',
        next: 'Check yourself.',
      },
    },
  }));

  /* 15 ─ knowledge check */
  const K = E.check;
  Deck.slide(T.check({
    question: `\\(k(x) = ${K.a}x ${S.fmtTerm(K.c)}\\).<br>1. Find \\(k(${K.x})\\) and \\(k(${K.x2})\\).<br>2. Is \\(k\\) linear?`,
    answer: `1. \\(k(${K.x}) = ${K.a} \\times ${K.x} − ${-K.c} = ${K.a * K.x} − ${-K.c} = \\mathbf{${K.fx}}\\)<br>\\(k(${K.x2}) = ${S.fmt(K.fx2)}\\)<br>2. <b>Linear</b>: every +1 in x adds ${K.a}.`,
    spec: {
      id: 'c04-15', objective: 'Evaluate a linear function at given inputs and classify it as linear.',
      notes: {
        explain: 'Give 45 seconds, then reveal.',
        expect: `k(5) = 15 − 4 = 11; k(0) = −4 (the line crosses the vertical axis below zero).`,
        mistakes: '3 × (5 − 4) = 3; writing k(0) = 0 out of habit.',
        next: 'The vocabulary.',
      },
    },
  }));

  /* 16 ─ terminology bridge */
  Deck.slide(T.bridge({
    title: 'From Ravi’s rule to function language',
    rows: [
      ['a rule with one answer per size', 'function', '\\(f\\)', '', 'this chapter'],
      ['the size we put in', 'input (argument)', '\\(x\\)', 'c-input', 'this chapter'],
      ['the price that comes out', 'output (value)', '\\(f(x)\\)', 'c-pred', 'this chapter'],
      ['steady steps, straight line', 'linear function', '\\(ax + c\\)', '', 'Ch 07–09 as \\(wx + b\\)'],
      ['changing steps, a curve', 'nonlinear function', '\\(x^2/10\\)', 'c-act', 'Part 5'],
    ],
    spec: {
      id: 'c04-16', objective: 'Map everyday rule language to function terminology and symbols.',
      notes: { explain: 'One row per click.', math: 'ax + c is the general linear function of one input. In the neuron we will rename a → w (weight) and c → b (bias).', next: 'Summary.' },
    },
  }));

  /* 17 ─ summary */
  Deck.slide(T.summary({
    title: 'Chapter 04 in four takeaways',
    lines: [
      { h: 'A function: one output per input', d: 'a machine that never hesitates', c: 'input' },
      { h: 'f(x) = the output for x', d: 'substitute, multiply, then add', c: 'weight' },
      { h: 'Tables become graphs', d: 'pairs (x, f(x)) are points', c: 'pred' },
      { h: 'Linear vs nonlinear', d: 'constant steps vs changing steps', c: 'act' },
    ],
    next: { num: 5, title: 'Scalars', text: 'Every number in Ravi’s rule — 12, 2, 10, 34 — is a single number with a job. We name those jobs.' },
    spec: {
      id: 'c04-17', objective: 'Consolidate the chapter and preview Chapter 05.',
      notes: {
        explain: 'Reveal the four takeaways.',
        ask: '"Give me a function from everyday life and evaluate it at one input."',
        next: 'Chapter 05: scalars — the inputs and parameters of a one-input prediction.',
      },
    },
  }));
})();
